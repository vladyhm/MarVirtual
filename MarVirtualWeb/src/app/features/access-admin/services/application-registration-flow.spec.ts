import '@angular/compiler';
import { HttpErrorResponse } from '@angular/common/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApplicationRegistrationSnapshot, TemporaryGuidedConversationResult } from '../models/application-registration.models';
import { ApplicationRegistrationApiService } from './application-registration-api.service';
import { ApplicationRegistrationFlow } from './application-registration-flow';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';
const guidedFlowId = '00000000-0000-4000-8000-000000000004';

function snapshot(changes: Partial<ApplicationRegistrationSnapshot> = {}): ApplicationRegistrationSnapshot {
  return {
    version: 1, conversationId, viewId, operationId, revision: 2, state: 'READY',
    name: 'Aplicación Norte', code: 'NORTE', errors: [], canConfirm: true, isCurrent: true,
    replayed: false, message: 'Revisa el resumen.', ...changes,
  };
}

function guidedOpen(changes: Partial<TemporaryGuidedConversationResult> = {}): TemporaryGuidedConversationResult {
  return {
    conversationId, guidedFlowId, flowKind: 'APPLICATION_REGISTRATION', state: 'OPEN', activeStep: 'NAME', revision: 1,
    command: { id: 101, text: 'Dar de alta una aplicación' },
    firstQuestion: { id: 102, text: '¿Cómo se llama la aplicación?' },
    panel: {
      viewId, operationId: null, revision: 1, state: 'CAPTURING', name: null, code: null,
      canConfirm: false, isCurrent: true,
    },
    replayed: false,
    ...changes,
  };
}

describe('SPEC009 ApplicationRegistrationFlow', () => {
  const api = {
    openTemporaryConversation: vi.fn(), openView: vi.fn(), capture: vi.fn(), status: vi.fn(), confirm: vi.fn(), cancel: vi.fn(),
  };
  let flow: ApplicationRegistrationFlow;

  beforeEach(() => {
    vi.resetAllMocks();
    api.openView.mockResolvedValue(snapshot({
      operationId: null, revision: null, state: null, name: null, code: null, canConfirm: false,
    }));
    api.capture.mockImplementation(async (request: { field: 'name' | 'code'; value: string }) => snapshot({
      state: request.field === 'name' ? 'CAPTURING' : 'READY',
      revision: request.field === 'name' ? 1 : 2,
      name: request.field === 'name' ? request.value : 'Aplicación Norte',
      code: request.field === 'code' ? request.value : null,
      canConfirm: request.field === 'code',
    }));
    api.confirm.mockResolvedValue(snapshot({ state: 'COMMITTED', canConfirm: false }));
    api.cancel.mockResolvedValue({ state: 'CANCELLED_AND_DELETED' });
    flow = new ApplicationRegistrationFlow(api as unknown as ApplicationRegistrationApiService);
  });

  afterEach(() => flow.reset());

  it('captura Nombre y Código por sus respuestas, sin buscar duplicados antes del resumen', async () => {
    await flow.open(conversationId);
    expect(await flow.capture('name', 'Aplicación Norte')).toMatchObject({ state: 'CAPTURING', name: 'Aplicación Norte' });
    expect(await flow.capture('code', 'NORTE')).toMatchObject({ state: 'READY', code: 'NORTE' });
    expect(api.capture).toHaveBeenCalledTimes(2);
    expect(api.confirm).not.toHaveBeenCalled();
    expect(api.status).not.toHaveBeenCalled();
    expect(flow.canConfirm()).toBe(true);
  });

  it('inicializa desde /open y aplica el estado vigente del replay sin llamar /view', async () => {
    const initial = flow.initializeFromOpen(guidedOpen());
    expect(initial).toMatchObject({ conversationId, viewId, state: 'CAPTURING', name: null, replayed: false });
    expect(flow.activeStep()).toBe('name');
    expect(api.openView).not.toHaveBeenCalled();

    expect(await flow.capture('name', 'Aplicación Norte')).toMatchObject({ state: 'CAPTURING', name: 'Aplicación Norte' });
    const replay = guidedOpen({
      activeStep: 'CODE', revision: 2, replayed: true,
      panel: {
        viewId, operationId, revision: 1, state: 'CAPTURING', name: 'Aplicación Norte', code: null,
        canConfirm: false, isCurrent: true,
      },
    });
    const current = flow.initializeFromOpen(replay);

    expect(current).toMatchObject({ conversationId, name: 'Aplicación Norte', code: null, replayed: true });
    expect(flow.activeStep()).toBe('code');
    expect(api.openView).not.toHaveBeenCalled();
  });

  it('reintenta una captura incierta con el mismo id y el mismo dato', async () => {
    await flow.open(conversationId);
    api.capture.mockRejectedValueOnce(new HttpErrorResponse({ status: 503 }));

    expect(await flow.capture('name', 'Aplicación Norte')).toBeNull();
    expect(flow.captureUncertain()).toBe(true);
    expect(await flow.retryCapture()).toMatchObject({ state: 'CAPTURING', name: 'Aplicación Norte' });

    expect(api.capture).toHaveBeenCalledTimes(2);
    expect(api.capture.mock.calls[1][0]).toEqual(api.capture.mock.calls[0][0]);
  });

  it('conserva la propuesta ante conflicto Code al Guardar y permite corregirlo', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    await flow.capture('code', 'NORTE');
    const conflict = snapshot({ errors: [{ field: 'code', code: 'CODE_ALREADY_EXISTS', message: 'El código ya existe.' }], canConfirm: false });
    api.confirm.mockRejectedValueOnce(new HttpErrorResponse({
      status: 409, error: { code: 'CODE_ALREADY_EXISTS', field: 'code', snapshot: conflict },
    }));
    const result = await flow.confirm();
    expect(result).toMatchObject({ name: 'Aplicación Norte', code: 'NORTE', state: 'READY' });
    expect(flow.activeStep()).toBe('code');
    expect(api.capture).toHaveBeenCalledTimes(2);
  });

  it('T019 conserva el Nombre aceptado cuando el servidor rechaza el Código', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    const rejected = snapshot({
      state: 'CAPTURING', revision: 2, name: 'Aplicación Norte', code: null,
      errors: [{ field: 'code', code: 'FIELD_FORMAT_INVALID', message: 'El formato del código no es válido.' }],
      canConfirm: false,
    });
    api.capture.mockRejectedValueOnce(new HttpErrorResponse({
      status: 422,
      error: { field: 'code', message: 'Corrige el código.', snapshot: rejected },
    }));

    const result = await flow.capture('code', 'Código inválido');

    expect(result).toMatchObject({ state: 'CAPTURING', name: 'Aplicación Norte', code: null });
    expect(flow.snapshot()?.errors[0]).toMatchObject({ field: 'code', code: 'FIELD_FORMAT_INVALID' });
    expect(flow.activeStep()).toBe('code');
    expect(flow.captureUncertain()).toBe(false);
    expect(flow.canConfirm()).toBe(false);
    expect(api.confirm).not.toHaveBeenCalled();
  });

  it('consulta el estado con el mismo operationId antes de reintentar un Guardar ambiguo', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    await flow.capture('code', 'NORTE');
    api.confirm.mockRejectedValueOnce(new HttpErrorResponse({ status: 503 }));

    expect(await flow.confirm()).toBeNull();
    expect(flow.uncertain()).toBe(true);
    expect(api.confirm).toHaveBeenCalledTimes(1);

    api.status.mockResolvedValueOnce(snapshot({ state: 'READY', canConfirm: true }));
    expect(await flow.recoverStatus()).toMatchObject({ state: 'READY', operationId });
    expect(api.status).toHaveBeenCalledWith({ conversationId, viewId, operationId });
    expect(flow.canConfirm()).toBe(true);

    expect(await flow.confirm()).toMatchObject({ state: 'COMMITTED' });
    expect(api.confirm).toHaveBeenCalledTimes(2);
    expect(api.confirm.mock.calls[0][0]).toEqual(api.confirm.mock.calls[1][0]);
  });

  it('T025 Cancel ganador: STATUS terminal cierra la incertidumbre sin volver a Guardar ni cancelar', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    await flow.capture('code', 'NORTE');
    api.confirm.mockRejectedValueOnce(new HttpErrorResponse({ status: 503, error: { code: 'OPERATION_UNKNOWN' } }));

    expect(await flow.confirm()).toBeNull();
    api.status.mockResolvedValueOnce(snapshot({
      state: 'CANCELLED', revision: null, name: null, code: null, canConfirm: false, isCurrent: false,
      message: 'Se canceló el alta de aplicación.',
    }));

    expect(await flow.cancel()).toBe('CANCELLED');
    expect(flow.snapshot()?.state).toBe('CANCELLED');
    expect(flow.uncertain()).toBe(false);
    expect(api.confirm).toHaveBeenCalledTimes(1);
    expect(api.cancel).not.toHaveBeenCalled();
  });

  it('T025 Confirm ganador: ALREADY_COMMITTED conserva el chat y STATUS confirma COMMITTED', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    await flow.capture('code', 'NORTE');
    api.cancel.mockRejectedValueOnce(new HttpErrorResponse({
      status: 409, error: { code: 'ALREADY_COMMITTED', message: 'El registro ya fue confirmado.' },
    }));

    expect(await flow.cancel()).toBe('ALREADY_COMMITTED');
    expect(flow.uncertain()).toBe(true);
    api.status.mockResolvedValueOnce(snapshot({ state: 'COMMITTED', canConfirm: false, message: 'Aplicación registrada.' }));
    expect(await flow.recoverStatus()).toMatchObject({ state: 'COMMITTED', operationId });
    expect(flow.snapshot()?.state).toBe('COMMITTED');
    expect(api.cancel).toHaveBeenCalledOnce();
    expect(api.confirm).not.toHaveBeenCalled();
  });

  it('usa el coordinador compartido al cancelar y conserva el contexto seleccionado', async () => {
    await flow.open(conversationId);
    expect(await flow.cancel()).toBe('CANCELLED_AND_DELETED');
    expect(api.cancel).toHaveBeenCalledWith(conversationId, expect.any(String));
    expect(flow.snapshot()?.state).toBe('CANCELLED');
  });

  it('T019 no envía Cancelar ni borra contexto mientras Guardar está en curso', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    await flow.capture('code', 'NORTE');
    let finishConfirm!: (value: ApplicationRegistrationSnapshot) => void;
    api.confirm.mockReturnValueOnce(new Promise((resolve) => { finishConfirm = resolve; }));

    const saving = flow.confirm();
    expect(flow.busy()).toBe(true);
    expect(await flow.cancel()).toBeNull();
    expect(api.cancel).not.toHaveBeenCalled();

    finishConfirm(snapshot({ state: 'COMMITTED', canConfirm: false }));
    expect(await saving).toMatchObject({ state: 'COMMITTED' });
    expect(api.confirm).toHaveBeenCalledOnce();
    expect(api.cancel).not.toHaveBeenCalled();
    expect(flow.snapshot()?.state).toBe('COMMITTED');
  });

  it('T019 no envía Guardar cuando Cancelar ya está en curso', async () => {
    await flow.open(conversationId);
    await flow.capture('name', 'Aplicación Norte');
    await flow.capture('code', 'NORTE');
    let finishCancel!: (value: { state: 'CANCELLED_PRESERVED' }) => void;
    api.cancel.mockReturnValueOnce(new Promise((resolve) => { finishCancel = resolve; }));

    const cancelling = flow.cancel();
    expect(flow.busy()).toBe(true);
    expect(await flow.confirm()).toBeNull();
    expect(api.confirm).not.toHaveBeenCalled();

    finishCancel({ state: 'CANCELLED_PRESERVED' });
    expect(await cancelling).toBe('CANCELLED_PRESERVED');
    expect(api.cancel).toHaveBeenCalledOnce();
    expect(api.confirm).not.toHaveBeenCalled();
    expect(flow.snapshot()?.state).toBe('CANCELLED');
  });
});
