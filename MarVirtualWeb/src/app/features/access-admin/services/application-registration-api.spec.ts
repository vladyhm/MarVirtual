import '@angular/compiler';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../core/config/environment';
import { ApplicationRegistrationApiService } from './application-registration-api.service';

describe('SPEC009 ApplicationRegistrationApiService', () => {
  let service: ApplicationRegistrationApiService;
  let http: HttpTestingController;
  const base = `${environment.apiBaseUrl}/RAG-MarVirtual`;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), ApplicationRegistrationApiService] });
    service = TestBed.inject(ApplicationRegistrationApiService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('abre temporal idempotentemente con flujo y clave de creación únicamente', async () => {
    const pending = service.openTemporaryConversation({ flowKind: 'APPLICATION_REGISTRATION', creationRequestId: 'creation' });
    const request = http.expectOne(`${base}/guided-conversation/v1/open`);
    expect(request.request.method).toBe('POST');
    expect(request.request.params.keys()).toEqual([]);
    expect(request.request.body).toEqual({ flowKind: 'APPLICATION_REGISTRATION', creationRequestId: 'creation' });
    request.flush({
      conversationId: '00000000-0000-4000-8000-000000000001',
      guidedFlowId: '00000000-0000-4000-8000-000000000002',
      flowKind: 'APPLICATION_REGISTRATION', state: 'OPEN', activeStep: 'NAME', revision: 1,
      command: { id: 101, text: 'Dar de alta una aplicación' },
      firstQuestion: { id: 102, text: '¿Cómo se llama la aplicación?' },
      panel: {
        viewId: '00000000-0000-4000-8000-000000000003', operationId: '00000000-0000-4000-8000-000000000004',
        revision: 1, state: 'CAPTURING', name: null, code: null, canConfirm: false, isCurrent: true,
      },
      replayed: false,
    });
    const opened = await pending;
    expect(opened).toMatchObject({
      conversationId: '00000000-0000-4000-8000-000000000001',
      activeStep: 'NAME', command: { text: 'Dar de alta una aplicación' },
      firstQuestion: { text: '¿Cómo se llama la aplicación?' }, panel: { state: 'CAPTURING' }, replayed: false,
    });
  });

  it('rechaza una respuesta open incompleta en vez de aceptar campos indefinidos', async () => {
    const pending = service.openTemporaryConversation({ flowKind: 'APPLICATION_REGISTRATION', creationRequestId: 'creation' });
    const request = http.expectOne(`${base}/guided-conversation/v1/open`);
    request.flush({ conversationId: '00000000-0000-4000-8000-000000000001', flowKind: 'APPLICATION_REGISTRATION', state: 'OPEN' });
    await expect(pending).rejects.toThrow('GUIDED_CONVERSATION_OPEN_RESPONSE_INVALID');
  });

  it('consume el replay vigente y solo compara IDs de mensajes no nulos', async () => {
    const creation = { flowKind: 'APPLICATION_REGISTRATION' as const, creationRequestId: 'same-creation-id' };
    const initialPending = service.openTemporaryConversation(creation);
    const initialRequest = http.expectOne(`${base}/guided-conversation/v1/open`);
    initialRequest.flush({
      conversationId: '00000000-0000-4000-8000-000000000001', guidedFlowId: '00000000-0000-4000-8000-000000000002',
      flowKind: 'APPLICATION_REGISTRATION', state: 'OPEN', activeStep: 'NAME', revision: 1,
      command: { id: 201, text: 'Dar de alta una aplicación' },
      firstQuestion: { id: 202, text: '¿Cómo se llama la aplicación?' },
      panel: { viewId: '00000000-0000-4000-8000-000000000003', operationId: '00000000-0000-4000-8000-000000000004', revision: 1,
        state: 'CAPTURING', name: null, code: null, canConfirm: false, isCurrent: true },
      replayed: false,
    });
    const initial = await initialPending;

    const replayPending = service.openTemporaryConversation(creation);
    const replayRequest = http.expectOne(`${base}/guided-conversation/v1/open`);
    expect(replayRequest.request.body).toEqual({ flowKind: creation.flowKind, creationRequestId: creation.creationRequestId });
    replayRequest.flush({
      conversationId: '00000000-0000-4000-8000-000000000001', guidedFlowId: '00000000-0000-4000-8000-000000000002',
      flowKind: 'APPLICATION_REGISTRATION', state: 'OPEN', activeStep: 'CODE', revision: 2,
      command: { id: 201, text: 'Dar de alta una aplicación' },
      firstQuestion: { id: 202, text: '¿Cómo se llama la aplicación?' },
      panel: { viewId: '00000000-0000-4000-8000-000000000003', operationId: '00000000-0000-4000-8000-000000000004', revision: 1,
        state: 'CAPTURING', name: 'Aplicación Norte', code: null, canConfirm: false, isCurrent: true },
      replayed: true,
    });
    const replay = await replayPending;

    expect(initial.command.id).toBeGreaterThan(0);
    expect(initial.firstQuestion.id).toBeGreaterThan(0);
    expect(replay.command.id).toBe(initial.command.id);
    expect(replay.firstQuestion.id).toBe(initial.firstQuestion.id);
    expect(replay.activeStep).toBe('CODE');
    expect(replay.panel.name).toBe('Aplicación Norte');
    expect(replay.replayed).toBe(true);
  });

  it('captura valor por la versión explícita y filtra campos ajenos', async () => {
    const payload = { conversationId: 'conversation', viewId: 'view', clientRequestId: 'request', field: 'code' as const, value: ' NORTE ', operationId: 'operation', revision: 1, actor: 'forbidden' };
    const pending = service.capture(payload);
    const request = http.expectOne(`${base}/application-registration/v1/capture`);
    expect(request.request.method).toBe('POST');
    expect(request.request.params.keys()).toEqual([]);
    expect(request.request.body).toEqual({ conversationId: 'conversation', viewId: 'view', clientRequestId: 'request', field: 'code', value: ' NORTE ', operationId: 'operation', revision: 1 });
    request.flush({ state: 'READY' });
    expect((await pending).state).toBe('READY');
  });

  it('consulta estado y confirma por rutas separadas con el identificador de operación', async () => {
    const status = service.status({ conversationId: 'conversation', viewId: 'view', operationId: 'operation' });
    const statusRequest = http.expectOne(`${base}/application-registration/v1/status`);
    expect(statusRequest.request.body).toEqual({ conversationId: 'conversation', viewId: 'view', operationId: 'operation' });
    statusRequest.flush({ state: 'READY' });
    expect((await status).state).toBe('READY');

    const confirm = service.confirm({ conversationId: 'conversation', viewId: 'view', operationId: 'operation', revision: 2 });
    const confirmRequest = http.expectOne(`${base}/application-registration/v1/confirm`);
    expect(confirmRequest.request.method).toBe('POST');
    expect(confirmRequest.request.body).toEqual({ conversationId: 'conversation', viewId: 'view', operationId: 'operation', revision: 2 });
    confirmRequest.flush({ state: 'COMMITTED' });
    expect((await confirm).state).toBe('COMMITTED');
  });

  it('usa el mismo contrato de cancelación para el flujo guiado', async () => {
    const pending = service.cancel('conversation', 'cancel-request');
    const request = http.expectOne(`${base}/guided-conversation/v1/cancel`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ conversationId: 'conversation', cancelRequestId: 'cancel-request' });
    request.flush({ state: 'CANCELLED_AND_DELETED', replayed: false });
    expect((await pending).state).toBe('CANCELLED_AND_DELETED');
  });
});
