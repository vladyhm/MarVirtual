import '@angular/compiler';
import { HttpErrorResponse } from '@angular/common/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CompanyRegistrationSnapshot, companyRegistrationSnapshot } from '../models/company-registration.models';
import { AccessAdminChatService } from './access-admin-chat.service';
import { COMPANY_REGISTRATION_COMMAND, CompanyRegistrationFlow } from './company-registration-flow';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';

function snapshot(changes: Partial<CompanyRegistrationSnapshot> = {}): CompanyRegistrationSnapshot {
  return {
    version: 1, conversationId, viewId, operationId, revision: 2, state: 'READY',
    code: 'NORTE', name: 'Logística del Norte', expiresAtUtc: new Date(Date.now() + 900_000).toISOString(),
    errors: [], canConfirm: true, canReject: true, replayed: false, message: 'Confirma el alta.',
    isCurrent: true, ...changes,
  };
}

describe('SPEC007 capacidades de captura y aceptación', () => {
  const api = {
    openCompanyRegistrationView: vi.fn(), companyRegistrationStatus: vi.fn(),
    captureCompanyRegistration: vi.fn(), confirmCompanyRegistration: vi.fn(), rejectCompanyRegistration: vi.fn(), cancelGuidedConversation: vi.fn(),
  };
  let flow: CompanyRegistrationFlow;

  beforeEach(() => {
    vi.resetAllMocks();
    api.openCompanyRegistrationView.mockResolvedValue(snapshot({
      operationId: null, state: null, revision: null, code: null, name: null,
      canConfirm: false, canReject: false, expiresAtUtc: null, isCurrent: true,
    }));
    api.cancelGuidedConversation.mockResolvedValue({ state: 'CANCELLED_PRESERVED', replayed: false });
    api.captureCompanyRegistration.mockResolvedValue(snapshot({ state: 'CAPTURING', revision: 1,
      code: null, canConfirm: false, canReject: true,
      errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'El código es obligatorio.' }] }));
    flow = new CompanyRegistrationFlow(api as unknown as AccessAdminChatService);
  });
  afterEach(() => { flow.reset(); vi.useRealTimers(); });

  it('T016 conserva la consulta ordinaria sin extensión ni llamadas de alta', async () => {
    expect(await flow.metadata('dime las pantallas de TURNNO', null)).toBeUndefined();
    expect(api.openCompanyRegistrationView).not.toHaveBeenCalled();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T020 conserva nonce/requestId cuando se reintenta el mismo inicio perdido', async () => {
    const first = await flow.metadata(COMPANY_REGISTRATION_COMMAND, null);
    const retry = await flow.metadata(COMPANY_REGISTRATION_COMMAND, null);
    expect(retry).toEqual(first);
    expect(first).toMatchObject({ version: 1 });
    expect(first).not.toHaveProperty('operationId');
    expect(api.openCompanyRegistrationView).not.toHaveBeenCalled();
  });

  it('T020 abre una vista tipada para iniciar en conversación existente, sin pregunta fabricada', async () => {
    const request = await flow.metadata(COMPANY_REGISTRATION_COMMAND, conversationId);
    expect(api.openCompanyRegistrationView).toHaveBeenCalledOnce();
    expect(request).toMatchObject({ version: 1, viewId });
    expect(request!.clientViewNonce).toBe(api.openCompanyRegistrationView.mock.calls[0][0].clientViewNonce);
  });

  it('SPEC008 captura primero Nombre con la ruta tipada y nunca por /chat', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Logística del Norte');
    expect(api.captureCompanyRegistration).toHaveBeenCalledOnce();
    const request = api.captureCompanyRegistration.mock.calls[0][0];
    expect(request).toMatchObject({ conversationId, viewId, field: 'name', value: 'Logística del Norte' });
    expect(request).not.toHaveProperty('operationId');
    expect(request).not.toHaveProperty('revision');
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('SPEC008 no reenvía una captura ambigua; una verificación manual reutiliza la misma clave', async () => {
    await flow.open(conversationId);
    api.captureCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }));
    expect(await flow.capture('name', 'Logística del Norte')).toBeNull();
    expect(flow.captureUncertain()).toBe(true);
    expect(api.captureCompanyRegistration).toHaveBeenCalledOnce();
    const firstRequest = api.captureCompanyRegistration.mock.calls[0][0];
    api.openCompanyRegistrationView.mockResolvedValueOnce(snapshot({
      operationId: null, state: null, revision: null, code: null, name: null,
      canConfirm: false, canReject: false, expiresAtUtc: null,
    }));
    api.captureCompanyRegistration.mockResolvedValueOnce(snapshot({
      state: 'CAPTURING', revision: 1, operationId,
      code: null, name: 'Logística del Norte', canConfirm: false, canReject: true,
      errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'El código es obligatorio.' }],
    }));
    await flow.retryCapture();
    expect(api.captureCompanyRegistration).toHaveBeenCalledTimes(2);
    expect(api.captureCompanyRegistration.mock.calls[1][0].clientRequestId).toBe(firstRequest.clientRequestId);
    expect(api.openCompanyRegistrationView).toHaveBeenCalledOnce();
    expect(flow.captureUncertain()).toBe(false);
  });

  it('SPEC008 una captura duplicada conserva los datos válidos y vuelve al campo señalado por API', async () => {
    await flow.open(conversationId);
    api.captureCompanyRegistration.mockResolvedValueOnce(snapshot({
      state: 'CAPTURING', revision: 1, operationId, code: null, name: 'Logística del Norte',
      canConfirm: false, canReject: true,
      errors: [{ field: 'name', code: 'NAME_EXISTS', message: 'El nombre ya está registrado.' }],
    }));
    const result = await flow.capture('name', 'Logística del Norte');
    expect(result?.errors).toEqual([{ field: 'name', code: 'NAME_EXISTS', message: 'El nombre ya está registrado.' }]);
    expect(flow.snapshot()?.name).toBe('Logística del Norte');
    expect(flow.snapshot()?.code).toBeNull();
    expect(flow.canConfirm()).toBe(false);
    expect(api.captureCompanyRegistration.mock.calls[0][0]).toMatchObject({ field: 'name', value: 'Logística del Norte' });
  });

  it('SPEC008 error de autorización al capturar se informa sin éxito ni reenvío', async () => {
    await flow.open(conversationId);
    api.captureCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({
      status: 403, error: { message: 'El chat no está autorizado.' },
    }));
    expect(await flow.capture('name', 'Logística del Norte')).toBeNull();
    expect(flow.notice()).toBe('El chat no está autorizado.');
    expect(flow.canConfirm()).toBe(false);
    expect(flow.canReject()).toBe(false);
    expect(flow.captureUncertain()).toBe(false);
    expect(api.captureCompanyRegistration).toHaveBeenCalledOnce();
    expect(api.companyRegistrationStatus).not.toHaveBeenCalled();
  });

  it('SPEC008 doble envío mientras la primera captura está pendiente comparte una solicitud', async () => {
    await flow.open(conversationId);
    let finish!: (value: CompanyRegistrationSnapshot) => void;
    api.captureCompanyRegistration.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const first = flow.capture('name', 'Logística del Norte');
    expect(flow.busy()).toBe(true);
    expect(await flow.capture('name', 'Logística del Norte')).toBeNull();
    expect(api.captureCompanyRegistration).toHaveBeenCalledOnce();
    finish(snapshot({ state: 'CAPTURING', revision: 1, operationId, code: null,
      name: 'Logística del Norte', canConfirm: false, canReject: true,
      errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'El código es obligatorio.' }] }));
    expect((await first)?.name).toBe('Logística del Norte');
    expect(flow.busy()).toBe(false);
  });

  it('SPEC008 reintento manual de una actualización comprueba estado y conserva requestId', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.captureCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }));
    expect(await flow.capture('code', 'NORTE-2')).toBeNull();
    const firstRequest = api.captureCompanyRegistration.mock.calls[0][0];
    expect(flow.captureUncertain()).toBe(true);
    api.companyRegistrationStatus.mockResolvedValueOnce(snapshot());
    api.captureCompanyRegistration.mockResolvedValueOnce(snapshot({ revision: 3, code: 'NORTE-2' }));
    const result = await flow.retryCapture();
    expect(api.companyRegistrationStatus).toHaveBeenCalledOnce();
    expect(api.captureCompanyRegistration).toHaveBeenCalledTimes(2);
    expect(api.captureCompanyRegistration.mock.calls[1][0].clientRequestId).toBe(firstRequest.clientRequestId);
    expect(api.captureCompanyRegistration.mock.calls[1][0]).toMatchObject({ operationId, revision: 2, field: 'code', value: 'NORTE-2' });
    expect(result?.revision).toBe(3);
    expect(result?.code).toBe('NORTE-2');
    expect(flow.captureUncertain()).toBe(false);
  });

  it('T024 cancelar antes de crear operación cierra localmente y no invoca endpoints de cancelación', async () => {
    await flow.open(conversationId);
    api.captureCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }));
    await flow.capture('name', 'Logística del Norte');
    expect(flow.captureUncertain()).toBe(true);
    const state = await flow.cancel();
    expect(state?.operationId).toBeNull();
    expect(state?.state).toBeNull();
    expect(api.openCompanyRegistrationView).toHaveBeenCalledTimes(2);
    expect(api.captureCompanyRegistration).toHaveBeenCalledOnce();
    expect(api.cancelGuidedConversation).not.toHaveBeenCalled();
    expect(api.rejectCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T024 Cancelar descarta la propuesta mediante el coordinador y conserva el snapshot CANCELLED', async () => {
    const capturing = snapshot({ state: 'CAPTURING', revision: 1, code: null, canConfirm: false,
      canReject: true, errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'Falta el código.' }] });
    flow.chatReceived(capturing, conversationId);
    api.cancelGuidedConversation.mockResolvedValueOnce({ state: 'CANCELLED_PRESERVED' });
    const cancelled = await flow.cancel();

    expect(cancelled?.state).toBe('CANCELLED');
    expect(cancelled?.name).toBe('Logística del Norte');
    expect(api.cancelGuidedConversation).toHaveBeenCalledOnce();
    expect(api.cancelGuidedConversation.mock.calls[0][0]).toBe(conversationId);
    expect(api.cancelGuidedConversation.mock.calls[0][1]).toMatch(/^[0-9a-f-]{36}$/i);
    expect(api.rejectCompanyRegistration).not.toHaveBeenCalled();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T024 si la cancelación del coordinador falla conserva el flujo abierto y no confirma', async () => {
    flow.chatReceived(snapshot({ state: 'CAPTURING', revision: 1, code: null, canConfirm: false,
      canReject: true, errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'Falta el código.' }] }), conversationId);
    api.cancelGuidedConversation.mockRejectedValueOnce(new HttpErrorResponse({ status: 404 }));

    expect(await flow.cancel()).toBeNull();
    expect(flow.snapshot()?.state).toBe('CAPTURING');
    expect(flow.notice()).toContain('cancelación');
    expect(api.cancelGuidedConversation).toHaveBeenCalledOnce();
    expect(api.rejectCompanyRegistration).not.toHaveBeenCalled();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T018 conserva valores y errores que devolvió servidor, sin validar unicidad en cliente', () => {
    flow.chatReceived(snapshot({ state: 'CAPTURING', code: null, canConfirm: false,
      errors: [{ field: 'code', code: 'CODE_EXISTS', message: 'El código ya existe.' }] }), conversationId);
    expect(flow.snapshot()?.name).toBe('Logística del Norte');
    expect(flow.snapshot()?.code).toBeNull();
    expect(flow.snapshot()?.errors[0].code).toBe('CODE_EXISTS');
    expect(flow.canConfirm()).toBe(false);
  });

  it('T019 editar datos invalida la aceptación anterior antes del siguiente envío', async () => {
    flow.chatReceived(snapshot(), conversationId);
    expect(flow.canConfirm()).toBe(true);
    flow.draftChanged('Nombre: Nombre nuevo');
    expect(flow.canConfirm()).toBe(false);
    expect(await flow.confirm()).toBeNull();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
    flow.chatReceived(snapshot({ revision: 3, name: 'Nombre nuevo' }), conversationId);
    expect(flow.canConfirm()).toBe(true);
  });

  it('SPEC008 editar y recapturar crea revisión vigente distinta sin reutilizar el resumen aceptable anterior', async () => {
    flow.chatReceived(snapshot(), conversationId);
    const oldSummary = { conversationId, viewId, operationId, revision: 2 };
    flow.draftChanged('Código: NORTE-2');
    expect(flow.canConfirm()).toBe(false);
    api.captureCompanyRegistration.mockResolvedValueOnce(snapshot({ revision: 3, code: 'NORTE-2' }));
    expect((await flow.capture('code', 'NORTE-2'))?.revision).toBe(3);
    const sent = api.captureCompanyRegistration.mock.calls[0][0];
    expect(sent).toMatchObject({ field: 'code', value: 'NORTE-2', operationId, revision: 2 });
    expect(sent.clientRequestId).not.toBeUndefined();
    expect(flow.canConfirm()).toBe(true);
    expect(await flow.confirm(oldSummary)).toBeNull();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T021 envía únicamente identidad de resumen/revisión; un doble clic tiene una solicitud activa', async () => {
    flow.chatReceived(snapshot(), conversationId);
    let finish!: (value: CompanyRegistrationSnapshot) => void;
    api.confirmCompanyRegistration.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const first = flow.confirm();
    expect(flow.busy()).toBe(true);
    expect(await flow.confirm()).toBeNull();
    expect(api.confirmCompanyRegistration).toHaveBeenCalledExactlyOnceWith({ conversationId, viewId, operationId, revision: 2 });
    finish(snapshot({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    expect((await first)?.state).toBe('COMMITTED');
    expect(flow.busy()).toBe(false);
    expect(await flow.confirm()).toBeNull();
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
  });

  it('SPEC008 cancelar una actualización ambigua verifica estado antes del coordinador y no reenvía captura', async () => {
    flow.chatReceived(snapshot({ state: 'CAPTURING', revision: 1, code: null, canConfirm: false,
      errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'Falta el código.' }] }), conversationId);
    api.captureCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }));
    expect(await flow.capture('code', 'NORTE-2')).toBeNull();
    expect(flow.captureUncertain()).toBe(true);
    api.companyRegistrationStatus.mockResolvedValueOnce(snapshot({ state: 'CAPTURING', revision: 1,
      code: null, canConfirm: false, errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'Falta el código.' }] }));
    api.cancelGuidedConversation.mockResolvedValueOnce({ state: 'CANCELLED_PRESERVED' });
    expect((await flow.cancel())?.state).toBe('CANCELLED');
    expect(api.companyRegistrationStatus).toHaveBeenCalledOnce();
    expect(api.captureCompanyRegistration).toHaveBeenCalledOnce();
    expect(api.cancelGuidedConversation).toHaveBeenCalledOnce();
    expect(api.cancelGuidedConversation.mock.calls[0][0]).toBe(conversationId);
    expect(api.rejectCompanyRegistration).not.toHaveBeenCalled();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T019/21 un click de un resumen renderizado viejo no acepta ni rechaza la revisión actual', async () => {
    flow.chatReceived(snapshot({ revision: 3 }), conversationId);
    const oldButton = { conversationId, viewId, operationId, revision: 2 };
    expect(await flow.confirm(oldButton)).toBeNull();
    expect(await flow.reject(oldButton)).toBeNull();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
    expect(api.rejectCompanyRegistration).not.toHaveBeenCalled();
    expect(flow.notice()).toContain('ya no está vigente');
  });

  it('T024 respuesta perdida después de commit recupera resultado sin un segundo confirm ni BEGIN', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValue(new HttpErrorResponse({ status: 0 }));
    api.companyRegistrationStatus.mockResolvedValue(snapshot({ state: 'COMMITTED', canConfirm: false, canReject: false, replayed: true }));
    expect((await flow.confirm())?.state).toBe('COMMITTED');
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
    expect(api.companyRegistrationStatus).toHaveBeenCalledExactlyOnceWith({ conversationId, viewId, operationId });
    expect(api.openCompanyRegistrationView).not.toHaveBeenCalled();
    expect(flow.notice()).toBeNull();
  });

  it('T024 fallo de persistencia seguido de READY conserva el motivo y permite reintentar la misma operación', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 503,
      error: { code: 'PERSISTENCE_UNAVAILABLE', message: 'Detalle interno que no debe mostrarse.' } }))
      .mockResolvedValueOnce(snapshot({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    api.companyRegistrationStatus.mockResolvedValue(snapshot());
    expect((await flow.confirm())?.state).toBe('READY');
    expect(flow.notice()).toBe('El servicio de guardado no está disponible. No se confirmó el alta. Puedes reintentar la misma operación.');
    expect(flow.notice()).not.toContain('Detalle interno');
    expect(flow.canConfirm()).toBe(true);
    expect(flow.canReject()).toBe(true);
    expect(flow.busy()).toBe(false);
    expect(flow.uncertain()).toBe(false);
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
    expect(api.companyRegistrationStatus).toHaveBeenCalledExactlyOnceWith({ conversationId, viewId, operationId });
    expect((await flow.confirm())?.state).toBe('COMMITTED');
    expect(api.confirmCompanyRegistration.mock.calls[1][0]).toEqual(api.confirmCompanyRegistration.mock.calls[0][0]);
    expect(flow.notice()).toBeNull();
    expect(api.openCompanyRegistrationView).not.toHaveBeenCalled();
  });

  it('T024 fallo de red seguido de READY conserva el aviso de resultado no confirmado', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValue(new HttpErrorResponse({ status: 0 }));
    api.companyRegistrationStatus.mockResolvedValue(snapshot());
    expect((await flow.confirm())?.state).toBe('READY');
    expect(flow.notice()).toBe('No se pudo confirmar el resultado del guardado. Al reintentar se comprobará la misma operación.');
    expect(flow.canConfirm()).toBe(true);
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
  });

  it('T024 recuperación de READY ya vencido conserva el aviso de expiración', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValue(new HttpErrorResponse({ status: 503,
      error: { code: 'PERSISTENCE_UNAVAILABLE' } }));
    api.companyRegistrationStatus.mockResolvedValue(snapshot({ expiresAtUtc: new Date(Date.now() - 1).toISOString() }));
    expect((await flow.confirm())?.state).toBe('READY');
    expect(flow.notice()).toBe('La propuesta venció. Inicia otra alta para revisar y confirmar un resumen nuevo.');
    expect(flow.canConfirm()).toBe(false);
  });

  it('T024 resultado aún incierto conserva la misma aceptación al reintentar', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 503 }))
      .mockResolvedValueOnce(snapshot({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    api.companyRegistrationStatus.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }))
      .mockResolvedValueOnce(snapshot());
    expect(await flow.confirm()).toBeNull();
    expect(flow.uncertain()).toBe(true);
    expect((await flow.confirm())?.state).toBe('COMMITTED');
    expect(api.confirmCompanyRegistration.mock.calls[1][0]).toEqual(api.confirmCompanyRegistration.mock.calls[0][0]);
  });

  it('T019 recuperación con revisión nueva exige otro clic sobre el nuevo resumen', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValue(new HttpErrorResponse({ status: 0 }));
    api.companyRegistrationStatus.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }))
      .mockResolvedValueOnce(snapshot({ revision: 3 }));
    await flow.confirm();
    expect((await flow.confirm())?.revision).toBe(3);
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
    expect(flow.canConfirm()).toBe(true);
  });

  it('T021 rechazo usa contrato tipado y no invoca aceptación', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.rejectCompanyRegistration.mockResolvedValue(snapshot({ state: 'CANCELLED', canConfirm: false, canReject: false }));
    expect((await flow.reject())?.state).toBe('CANCELLED');
    expect(api.rejectCompanyRegistration).toHaveBeenCalledExactlyOnceWith({ conversationId, viewId, operationId, revision: 2 });
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
  });

  it('T019 rechazar después de commit conserva resultado COMMITTED en vez de inventar cancelación', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.rejectCompanyRegistration.mockResolvedValue(snapshot({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    expect((await flow.reject())?.state).toBe('COMMITTED');
  });

  it('T024 una denegación de servidor revoca controles y no se presenta como éxito ni recuperación', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValue(new HttpErrorResponse({ status: 403, error: { message: 'Sin acceso al chat.' } }));
    await flow.confirm();
    expect(flow.canConfirm()).toBe(false);
    expect(flow.canReject()).toBe(false);
    expect(flow.uncertain()).toBe(false);
    expect(flow.notice()).toBe('Sin acceso al chat.');
    expect(api.companyRegistrationStatus).not.toHaveBeenCalled();
  });

  it('T018/24 colisión409 aplica snapshot oficial y conserva el campo válido, sin mostrar éxito', async () => {
    flow.chatReceived(snapshot(), conversationId);
    api.confirmCompanyRegistration.mockRejectedValue(new HttpErrorResponse({ status: 409, error: {
      code: 'NAME_EXISTS', message: 'El nombre ya existe.', snapshot: snapshot({ state: 'CAPTURING', revision: 3,
        name: null, canConfirm: false, errors: [{ field: 'name', code: 'NAME_EXISTS', message: 'El nombre ya existe.' }] }),
    } }));
    expect((await flow.confirm())?.state).toBe('CAPTURING');
    expect(flow.snapshot()?.code).toBe('NORTE');
    expect(flow.snapshot()?.name).toBeNull();
    expect(flow.canConfirm()).toBe(false);
    expect(api.companyRegistrationStatus).not.toHaveBeenCalled();
  });

  it('T018 una validación respondida usa revisión nueva, mientras solo la respuesta perdida conserva requestId', async () => {
    flow.chatReceived(snapshot({ state: 'CAPTURING', code: null, canConfirm: false }), conversationId);
    const first = await flow.metadata('Código: DUPLICADO', conversationId);
    flow.chatFailed(new HttpErrorResponse({ status: 409, error: { snapshot: snapshot({
      state: 'CAPTURING', code: null, revision: 3, canConfirm: false,
      errors: [{ field: 'code', code: 'CODE_EXISTS', message: 'El código ya existe.' }],
    }) } }));
    const retry = await flow.metadata('Código: DUPLICADO', conversationId);
    expect(retry?.revision).toBe(3);
    expect(retry?.clientRequestId).not.toBe(first?.clientRequestId);
  });

  it('T019 reset al salir elimina capacidades, cambia nonce y descarta una respuesta de otra vista', async () => {
    flow.chatReceived(snapshot(), conversationId);
    let finish!: (value: CompanyRegistrationSnapshot) => void;
    api.confirmCompanyRegistration.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const request = flow.confirm();
    flow.reset();
    finish(snapshot({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    expect(await request).toBeNull();
    expect(flow.snapshot()).toBeNull();
    expect(flow.canConfirm()).toBe(false);
  });

  it('T019 expira según expiresAtUtc sin renovar los quince minutos', () => {
    vi.useFakeTimers();
    flow.chatReceived(snapshot({ expiresAtUtc: new Date(Date.now() + 1000).toISOString() }), conversationId);
    vi.advanceTimersByTime(1001);
    expect(flow.expired()).toBe(true);
    expect(flow.canConfirm()).toBe(false);
  });

  it('T015 no fabrica un resumen desde texto libre ni acepta estados/versiones malformados', () => {
    expect(companyRegistrationSnapshot({ answer: '[Aceptar alta]', state: 'READY' })).toBeNull();
    expect(companyRegistrationSnapshot(snapshot({ version: 2 as 1 }))).toBeNull();
    expect(companyRegistrationSnapshot(snapshot({ revision: -1 }))).toBeNull();
    expect(companyRegistrationSnapshot(snapshot({ state: 'COMMITTED', canConfirm: true }))).toBeNull();
    expect(flow.chatReceived(snapshot({ conversationId: '00000000-0000-4000-8000-000000000099' }), conversationId)).toBeNull();
    expect(flow.canConfirm()).toBe(false);
  });
});
