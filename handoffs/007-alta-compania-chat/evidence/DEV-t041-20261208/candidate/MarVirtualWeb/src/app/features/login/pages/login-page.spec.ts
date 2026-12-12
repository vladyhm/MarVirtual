import { HttpClient, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firstValueFrom } from 'rxjs';
import { AuthSessionService, FaroSessionResponse } from '../../../core/auth/auth-session.service';
import { authTokenInterceptor } from '../../../core/auth/auth-token.interceptor';
import { faroAccessGuard } from '../../../core/guards/faro-access.guard';
import { devLoginDeadlineInterceptor } from '../services/dev-login-deadline.interceptor';
import { DevLoginSessionService, DevLoginStageError } from '../services/dev-login-session.service';
import { LoginPage } from './login-page';

describe('SPEC007 T041 etapas cancelables del login DEV', () => {
  let http: HttpTestingController;
  let session: AuthSessionService;
  let flow: DevLoginSessionService;
  let fixture: ReturnType<typeof TestBed.createComponent<LoginPage>>;
  let requests: string[];
  let router: { url: string; createUrlTree: ReturnType<typeof vi.fn>; navigateByUrl: ReturnType<typeof vi.fn> };
  const response = (): FaroSessionResponse => {
    const token = `synthetic.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.synthetic`;
    return { token, accessToken: token, refreshToken: 'synthetic-only', applicationCode: 'ELFARO', roles: [],
      user: { id: 'synthetic', userName: 'synthetic', email: 'synthetic@example.test' } };
  };
  const allowed = { userId: 'synthetic', applicationId: 'synthetic', screens: [
    { Id: 'synthetic', Code: 'ACCESOS_SISTEMAS', Route: '/administracion-accesos', Title: 'Sintética', SortOrder: 0 },
  ] };

  beforeEach(() => {
    TestBed.resetTestingModule();
    vi.useFakeTimers();
    requests = [];
    const count: HttpInterceptorFn = (request, next) => { requests.push(`${request.method} ${request.url}`); return next(request); };
    router = { url: '/login', createUrlTree: vi.fn(() => ({ syntheticRedirect: true })), navigateByUrl: vi.fn() };
    router.navigateByUrl.mockImplementation(async (url: string) => {
      if (url === '/administracion-accesos') {
        const result = await TestBed.runInInjectionContext(() => faroAccessGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
        router.url = result === true ? url : '/login';
      } else router.url = url;
      return true;
    });
    TestBed.configureTestingModule({ imports: [LoginPage], providers: [
      { provide: Router, useValue: router },
      provideHttpClient(withInterceptors([authTokenInterceptor, devLoginDeadlineInterceptor, count])),
      provideHttpClientTesting(),
    ] });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(AuthSessionService);
    flow = TestBed.inject(DevLoginSessionService);
    fixture = TestBed.createComponent(LoginPage);
    Object.defineProperty(fixture.componentInstance, 'isDevLogin', { value: true });
    fixture.componentInstance.userName.set('synthetic');
    fixture.componentInstance.password.set('synthetic-only');
    fixture.detectChanges();
  });
  afterEach(() => {
    session.clearLocalSession();
    try { http.verify({ ignoreCancelled: true }); }
    finally { fixture.destroy(); TestBed.resetTestingModule(); vi.clearAllTimers(); vi.useRealTimers(); }
  });
  const settle = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); fixture.detectChanges(); };
  const button = () => fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement;
  const recovered = () => {
    fixture.detectChanges();
    expect(fixture.componentInstance.password()).toBe('');
    expect(button().getAttribute('aria-busy')).toBe('false');
    expect(button().textContent).toContain('Iniciar sesión');
    expect(session.accessToken()).toBeNull();
  };
  async function reachVerification() {
    const pending = fixture.componentInstance.signInDev();
    http.expectOne('/api/auth/login').flush(response());
    await settle();
    return { pending, request: http.expectOne('/api/auth/my-screens') };
  }

  it('expira POST a 15 s, cancela su suscripción, limpia y no reenvía', async () => {
    const pending = fixture.componentInstance.signInDev();
    await fixture.componentInstance.signInDev();
    const request = http.expectOne('/api/auth/login');
    fixture.detectChanges();
    expect(button().textContent).toContain('Iniciando sesión…');
    await vi.advanceTimersByTimeAsync(14_999);
    expect(request.cancelled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    recovered();
    expect(request.cancelled).toBe(true);
    expect(flow.diagnostics()).toEqual([{ stage: 'sign-in', outcome: 'timed-out' }]);
    expect(fixture.nativeElement.textContent).toContain('Inicio de sesión: tiempo agotado.');
    await vi.advanceTimersByTimeAsync(30_000);
    expect(requests).toEqual(['POST /api/auth/login']);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('expira verificación a 15 s y cancela GET del guard canónico sin otro POST/GET', async () => {
    const { pending, request } = await reachVerification();
    expect(button().textContent).toContain('Verificando acceso…');
    await vi.advanceTimersByTimeAsync(14_999);
    expect(request.cancelled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    recovered();
    expect(request.cancelled).toBe(true);
    expect(router.url).toBe('/login');
    expect(flow.diagnostics()).toEqual([{ stage: 'sign-in', outcome: 'completed' }, { stage: 'verify-access', outcome: 'timed-out' }]);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(requests).toEqual(['POST /api/auth/login', 'GET /api/auth/my-screens']);
    expect(router.navigateByUrl.mock.calls.filter(([url]) => url === '/login')).toHaveLength(1);
  });

  it('acota navegación pendiente aunque el GET todavía no comenzó', async () => {
    router.navigateByUrl.mockImplementationOnce(() => new Promise<boolean>(() => undefined));
    const pending = fixture.componentInstance.signInDev();
    http.expectOne('/api/auth/login').flush(response());
    await settle();
    await vi.advanceTimersByTimeAsync(15_000);
    await pending;
    recovered();
    expect(flow.diagnostics().at(-1)).toEqual({ stage: 'verify-access', outcome: 'timed-out' });
    expect(requests).toEqual(['POST /api/auth/login']);
  });

  it.each([401, 503])('recupera error POST %s con diagnóstico saneado y ningún GET', async (status) => {
    const pending = fixture.componentInstance.signInDev();
    http.expectOne('/api/auth/login').flush({ message: 'DO_NOT_RENDER_SERVER_BODY' }, { status, statusText: 'Synthetic error' });
    await pending;
    recovered();
    expect(flow.diagnostics()).toEqual([{ stage: 'sign-in', outcome: 'failed' }]);
    expect(fixture.nativeElement.textContent).not.toContain('DO_NOT_RENDER_SERVER_BODY');
    await vi.advanceTimersByTimeAsync(30_000);
    expect(requests).toEqual(['POST /api/auth/login']);
  });

  it.each([403, 500])('conserva rechazo/error GET %s por guard normal sin repetir', async (status) => {
    const { pending, request } = await reachVerification();
    request.flush({ message: 'DO_NOT_RENDER_SERVER_BODY' }, { status, statusText: 'Synthetic error' });
    await pending;
    recovered();
    expect(flow.diagnostics()).toEqual([{ stage: 'sign-in', outcome: 'completed' }, { stage: 'verify-access', outcome: 'failed' }]);
    expect(fixture.nativeElement.textContent).not.toContain('DO_NOT_RENDER_SERVER_BODY');
    await vi.advanceTimersByTimeAsync(30_000);
    expect(requests).toEqual(['POST /api/auth/login', 'GET /api/auth/my-screens']);
  });

  it('conserva política: autenticación correcta sin pantalla requerida no concede acceso', async () => {
    const { pending, request } = await reachVerification();
    request.flush({ ...allowed, screens: [] });
    await pending;
    recovered();
    expect(router.url).toBe('/login');
    expect(flow.diagnostics().at(-1)).toEqual({ stage: 'verify-access', outcome: 'failed' });
    expect(requests).toEqual(['POST /api/auth/login', 'GET /api/auth/my-screens']);
  });

  it('completa dos etapas con una petición de cada tipo y limpia contraseña', async () => {
    const { pending, request } = await reachVerification();
    request.flush(allowed);
    await pending;
    fixture.detectChanges();
    expect(router.url).toBe('/administracion-accesos');
    expect(fixture.componentInstance.password()).toBe('');
    expect(session.accessToken()).not.toBeNull();
    expect(flow.diagnostics()).toEqual([{ stage: 'sign-in', outcome: 'completed' }, { stage: 'verify-access', outcome: 'completed' }]);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(requests).toEqual(['POST /api/auth/login', 'GET /api/auth/my-screens']);
  });

  it('cancela también el transporte refresh normal durante la verificación, sin reintentar', async () => {
    session.acceptLoginResponse(response());
    const cancel = vi.fn().mockResolvedValue(true);
    const pending = flow.verifyAccess(() => session.renewSession().then(() => true), cancel);
    const checked = pending.catch((error) => error);
    const request = http.expectOne('/api/auth/refresh');
    await vi.advanceTimersByTimeAsync(15_000);
    const error = await checked;
    expect(error).toBeInstanceOf(DevLoginStageError);
    expect(error.outcome).toBe('timed-out');
    expect(request.cancelled).toBe(true);
    expect(cancel).toHaveBeenCalledOnce();
    expect(requests).toEqual(['POST /api/auth/refresh']);
  });

  it('una continuación tardía del guard cancelado no inicia GET después del timeout', async () => {
    let release!: (value: boolean) => void;
    vi.spyOn(session, 'restoreSession').mockReturnValueOnce(new Promise((resolve) => { release = resolve; }));
    const pending = fixture.componentInstance.signInDev();
    http.expectOne('/api/auth/login').flush(response());
    await settle();
    await vi.advanceTimersByTimeAsync(15_000);
    await pending;
    recovered();
    release(true);
    await settle();
    expect(router.url).toBe('/login');
    expect(requests).toEqual(['POST /api/auth/login']);
    http.expectNone('/api/auth/my-screens');
  });

  it('permite un nuevo intento solo al volver a enviar explícitamente el formulario', async () => {
    const first = await reachVerification();
    await vi.advanceTimersByTimeAsync(15_000);
    await first.pending;
    recovered();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(requests).toEqual(['POST /api/auth/login', 'GET /api/auth/my-screens']);
    fixture.componentInstance.password.set('synthetic-only');
    const next = await reachVerification();
    next.request.flush(allowed);
    await next.pending;
    expect(router.url).toBe('/administracion-accesos');
    expect(requests).toEqual(['POST /api/auth/login', 'GET /api/auth/my-screens', 'POST /api/auth/login', 'GET /api/auth/my-screens']);
    expect(flow.diagnostics()).toEqual([{ stage: 'sign-in', outcome: 'completed' }, { stage: 'verify-access', outcome: 'completed' }]);
  });

  it('no cambia la espera de my-screens fuera de un intento de login DEV', async () => {
    const pending = firstValueFrom(TestBed.inject(HttpClient).get('/api/auth/my-screens'));
    const request = http.expectOne('/api/auth/my-screens');
    await vi.advanceTimersByTimeAsync(15_000);
    expect(request.cancelled).toBe(false);
    request.flush(allowed);
    await pending;
    expect(flow.diagnostics()).toEqual([]);
    expect(requests).toEqual(['GET /api/auth/my-screens']);
  });
});
