import { HttpClient, HttpErrorResponse, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authTokenInterceptor } from '../../app/core/auth/auth-token.interceptor';
import { AuthSessionService } from '../../app/core/auth/auth-session.service';
import { faroAccessGuard } from '../../app/core/guards/faro-access.guard';
import { CompanyRegistrationSnapshot } from '../../app/features/access-admin/models/company-registration.models';
import { AccessAdminChatService } from '../../app/features/access-admin/services/access-admin-chat.service';
import { CompanyRegistrationFlow } from '../../app/features/access-admin/services/company-registration-flow';
import { routes as normalRoutes } from '../../app/app.routes';
import { routes as productionRoutes } from '../../app/app.routes.production';
import { IntegrationProbe } from './integration-probe';
import { INTEGRATION_PROVIDERS, integrationEnvironmentAllowed } from './integration.routes';

const action = { conversationId: '00000000-0000-4000-8000-000000000001', viewId: '00000000-0000-4000-8000-000000000002',
  operationId: '00000000-0000-4000-8000-000000000003', revision: 2 };
const ready: CompanyRegistrationSnapshot = { ...action, version: 1, state: 'READY', replayed: false, canConfirm: true, canReject: true,
  code: 'SPEC007_QA', name: 'Compañía sintética', errors: [], expiresAtUtc: '2099-01-01T00:00:00Z', message: 'Resumen sintético.' };
const committed: CompanyRegistrationSnapshot = { ...ready, state: 'COMMITTED', canConfirm: false, canReject: false };
const confirmUrl = '/api/RAG-MarVirtual/company-registration/v1/confirm';

describe('SPEC007 proveedor DEV — scope real y one-shot con backend de pruebas', () => {
  let child: EnvironmentInjector;
  let backend: HttpTestingController;
  let http: HttpClient;
  let probe: IntegrationProbe;
  const auth = { accessToken: vi.fn(() => 'AUTHORIZATION_SYNTHETIC_CANARY') };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(withInterceptors([authTokenInterceptor])), provideHttpClientTesting(),
      { provide: AuthSessionService, useValue: auth },
    ] });
    child = createEnvironmentInjector(INTEGRATION_PROVIDERS, TestBed.inject(EnvironmentInjector));
    backend = TestBed.inject(HttpTestingController); http = child.get(HttpClient); probe = child.get(IntegrationProbe);
  });
  afterEach(() => { backend.verify(); child.destroy(); });

  it('delegación child→padre conserva autorización normal una vez, body y respuesta; traza no contiene header ni filas', async () => {
    const body = { question: 'dime las pantallas de HINEBA', conversationId: null };
    const result = firstValueFrom(http.post('/api/RAG-MarVirtual/chat', body));
    const request = backend.expectOne('/api/RAG-MarVirtual/chat');
    expect(request.request.body).toBe(body);
    expect(request.request.headers.get('Authorization')).toBe('Bearer AUTHORIZATION_SYNTHETIC_CANARY');
    expect(auth.accessToken).toHaveBeenCalledOnce();
    const response = { intent: 'APPLICATION_SCREEN', answer: 'ANSWER_CANARY', users: [{ email: 'ROW_CANARY' }] };
    request.flush(response, { headers: new HttpHeaders({ 'X-Faro-Agent-Calls': '0', Authorization: 'RESPONSE_CANARY' }) });
    expect(await result).toEqual(response);
    expect(probe.observations()[0]).toMatchObject({ serverHttpStatus: 200, intent: 'APPLICATION_SCREEN', agentCalls: 0,
      requestedFilters: { applicationCode: 'HINEBA' }, effectiveFilters: 'NO_DISPONIBLE' });
    expect(probe.serialized()).not.toMatch(/CANARY|Authorization|users|answer/u);
  });

  it('el servicio real tiene instancia local y la ruta/servicio raíz no quedan interceptados', async () => {
    const api = child.get(AccessAdminChatService);
    expect(api).not.toBe(TestBed.inject(AccessAdminChatService));
    const sent = api.sendMessage({ question: 'dime las pantallas de TURNNO', conversationId: null });
    const request = backend.expectOne(request => request.url.endsWith('/RAG-MarVirtual/chat'));
    request.flush({ intent: 'APPLICATION_SCREEN' }, { headers: { 'X-Faro-Agent-Calls': '0' } });
    await sent; expect(probe.observations()).toHaveLength(1);
    const normal = firstValueFrom(TestBed.inject(HttpClient).post('/api/RAG-MarVirtual/chat', {}));
    backend.expectOne('/api/RAG-MarVirtual/chat').flush({ intent: 'clarify' }); await normal;
    expect(probe.observations()).toHaveLength(1);
  });

  it('Auth queda fuera del observador y conserva su recorrido padre', async () => {
    const result = firstValueFrom(http.post('/api/Auth/my-screens', {}));
    const request = backend.expectOne('/api/Auth/my-screens');
    expect(request.request.headers.get('Authorization')).toContain('AUTHORIZATION_SYNTHETIC_CANARY');
    request.flush({ screens: ['PRIVATE_CANARY'] }); await result;
    expect(probe.observations()).toEqual([]);
  });

  it('sin armar entrega COMMITTED sin pérdida ni requests adicionales', async () => {
    const result = firstValueFrom(http.post(confirmUrl, action));
    backend.expectOne(confirmUrl).flush(committed);
    expect(await result).toEqual(committed);
    expect(probe.faultState()).toBe('DISARMED');
    expect(probe.observations()[0]).toMatchObject({ serverHttpStatus: 200, clientHttpStatus: 200 });
  });

  it('omite una confirmación COMMITTED nueva y deja pasar Status y el siguiente confirm', async () => {
    probe.arm();
    const result = firstValueFrom(http.post(confirmUrl, action)).catch(error => error as HttpErrorResponse);
    const request = backend.expectOne(confirmUrl); expect(request.request.body).toBe(action); request.flush(committed);
    const lost = await result; expect(lost).toBeInstanceOf(HttpErrorResponse); expect((lost as HttpErrorResponse).status).toBe(0);
    expect(probe.faultState()).toBe('DROPPED');
    expect(probe.observations()[0]).toMatchObject({ serverHttpStatus: 200, clientHttpStatus: 0, phase: 'response_lost',
      fault: { claimed: true, committed200Observed: true, dropped: true } });
    const status = firstValueFrom(http.post('/api/RAG-MarVirtual/company-registration/v1/status', action));
    backend.expectOne('/api/RAG-MarVirtual/company-registration/v1/status').flush(committed); expect(await status).toEqual(committed);
    const again = firstValueFrom(http.post(confirmUrl, action));
    backend.expectOne(confirmUrl).flush({ ...committed, replayed: true }); expect(await again).toMatchObject({ replayed: true });
    expect(probe.observations().filter(row => row.phase === 'response_lost')).toHaveLength(1);
  });

  it('una reserva no afecta un confirm concurrente distinto mientras el primero está en vuelo', async () => {
    probe.arm();
    const first = firstValueFrom(http.post(confirmUrl, action)).catch(error => error as HttpErrorResponse);
    const second = firstValueFrom(http.post(confirmUrl, action));
    const requests = backend.match(confirmUrl); expect(requests).toHaveLength(2);
    requests[1].flush(committed); expect(await second).toEqual(committed);
    requests[0].flush(committed); expect((await first as HttpErrorResponse).status).toBe(0);
    expect(probe.observations().filter(row => row.phase === 'response_lost')).toHaveLength(1);
  });

  it.each([
    ['no COMMITTED', ready], ['replay', { ...committed, replayed: true }],
    ['otra operación', { ...committed, operationId: action.viewId }],
  ])('armado no pierde respuesta %s y consume la reserva sin afirmar fallo aplicado', async (_label, body) => {
    probe.arm(); const result = firstValueFrom(http.post(confirmUrl, action));
    backend.expectOne(confirmUrl).flush(body); expect(await result).toEqual(body);
    expect(probe.faultState()).toBe('NOT_APPLIED'); expect(probe.observations()[0].fault.dropped).toBe(false);
  });

  it('un 503 real conserva HTTP sin copiar su cuerpo y no se etiqueta como respuesta perdida postcommit', async () => {
    probe.arm(); const result = firstValueFrom(http.post(confirmUrl, action)).catch(error => error as HttpErrorResponse);
    backend.expectOne(confirmUrl).flush({ message: 'PRIVATE_ERROR_CANARY' }, { status: 503, statusText: 'Unavailable' });
    expect((await result as HttpErrorResponse).status).toBe(503);
    expect(probe.faultState()).toBe('NOT_APPLIED'); expect(probe.observations()[0].serverHttpStatus).toBe(503);
    expect(probe.serialized()).not.toContain('PRIVATE_ERROR_CANARY');
  });

  it('desarmar antes de recibir cancela la omisión de la reserva en vuelo', async () => {
    probe.arm(); const result = firstValueFrom(http.post(confirmUrl, action));
    const request = backend.expectOne(confirmUrl); probe.disarm(); request.flush(committed);
    expect(await result).toEqual(committed); expect(probe.faultState()).toBe('DISARMED');
  });

  it('el flujo real recupera por Status después de la omisión, con un solo confirm y sin aviso de error', async () => {
    const flow = new CompanyRegistrationFlow(child.get(AccessAdminChatService));
    flow.chatReceived(ready, action.conversationId); probe.arm();
    const result = flow.confirm();
    backend.expectOne(request => request.url.endsWith('/company-registration/v1/confirm')).flush(committed);
    await vi.waitFor(() => expect(probe.observations().some(row => row.route === 'status')).toBe(true));
    backend.expectOne(request => request.url.endsWith('/company-registration/v1/status')).flush({ ...committed, replayed: true });
    expect((await result)?.state).toBe('COMMITTED'); expect(flow.notice()).toBeNull();
    expect(probe.observations().map(row => row.route)).toEqual(['confirm', 'status']);
    expect(probe.observations()[0].fault.dropped).toBe(true); flow.reset();
  });
});

describe('SPEC007 proveedor DEV — puertas de configuración', () => {
  it('falla cerrado en producción o fuera de loopback', () => {
    expect(integrationEnvironmentAllowed(false, 'localhost')).toBe(true);
    expect(integrationEnvironmentAllowed(false, '127.0.0.1')).toBe(true);
    expect(integrationEnvironmentAllowed(true, 'localhost')).toBe(false);
    expect(integrationEnvironmentAllowed(false, 'public.example.test')).toBe(false);
  });
  it('la ruta DEV comparte el guard normal y no está definida por rutas de producción', () => {
    expect(normalRoutes.find(route => route.path === 'spec007-integration')?.canActivate).toContain(faroAccessGuard);
    expect(productionRoutes.some(route => route.path === 'spec007-integration')).toBe(false);
  });
});
