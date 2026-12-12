import { describe, expect, it, vi } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { ScreenRegistrationSnapshot } from '../models/screen-registration.models';
import { ScreenRegistrationApiService } from './screen-registration-api.service';
import { ScreenRegistrationFlow } from './screen-registration-flow';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';
const applicationId = '00000000-0000-4000-8000-000000000004';

function snapshot(changes: Partial<ScreenRegistrationSnapshot> = {}): ScreenRegistrationSnapshot {
  return {
    version: 1, conversationId, viewId, operationId, revision: 1, status: 'PENDING', currentStep: 'APPLICATION',
    targetApplicationId: null, code: null, route: null, title: null, sortOrder: null, resultScreenId: null,
    canConfirm: false, message: '¿En qué aplicación?', ...changes,
  };
}

describe('SPEC010 ScreenRegistrationFlow', () => {
  it('conserva la revisión y recorre los pasos por el endpoint dedicado', async () => {
    const api = {
      open: vi.fn().mockResolvedValue(snapshot()),
      capture: vi.fn()
        .mockResolvedValueOnce(snapshot({ revision: 2, currentStep: 'CODE', targetApplicationId: applicationId, message: 'Código' }))
        .mockResolvedValueOnce(snapshot({ revision: 3, currentStep: 'ROUTE', code: 'MENU', message: 'Ruta' }))
        .mockResolvedValueOnce(snapshot({ revision: 4, currentStep: 'REVIEW', code: 'MENU', route: '/menu', message: 'Revisa el resumen.' })),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);

    expect(await flow.open('00000000-0000-4000-8000-000000000005')).toMatchObject({ revision: 1, currentStep: 'APPLICATION' });
    await flow.capture('APPLICATION', applicationId);
    await flow.capture('CODE', 'MENU');
    const review = await flow.capture('ROUTE', '/menu');

    expect(api.capture).toHaveBeenNthCalledWith(1, expect.objectContaining({ revision: 1 }), 'APPLICATION', applicationId);
    expect(api.capture).toHaveBeenNthCalledWith(2, expect.objectContaining({ revision: 2 }), 'CODE', 'MENU');
    expect(review).toMatchObject({ revision: 4, currentStep: 'REVIEW', canConfirm: false });
  });

  it('recupera automáticamente una captura cuya respuesta se perdió, sin reenviar el dato', async () => {
    const advanced = snapshot({
      revision: 2, currentStep: 'CODE', targetApplicationId: applicationId,
      message: '¿Cuál es el código de la pantalla?',
    });
    const api = {
      open: vi.fn().mockResolvedValue(snapshot()),
      capture: vi.fn().mockRejectedValue(new Error('transport lost')),
      view: vi.fn().mockResolvedValue(advanced),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    await flow.open('00000000-0000-4000-8000-000000000005');

    const recovered = await flow.capture('APPLICATION', applicationId);

    expect(api.capture).toHaveBeenCalledOnce();
    expect(api.view).toHaveBeenCalledOnce();
    expect(api.view).toHaveBeenCalledWith(conversationId, viewId, operationId);
    expect(recovered).toMatchObject({ revision: 2, currentStep: 'CODE', targetApplicationId: applicationId });
    expect(flow.captureUncertain()).toBe(false);
  });

  it('desbloquea un reintento solo después de confirmar por lectura que el paso no avanzó', async () => {
    const unchanged = snapshot();
    const api = {
      open: vi.fn().mockResolvedValue(unchanged),
      capture: vi.fn().mockRejectedValue(new Error('transport lost')),
      view: vi.fn().mockResolvedValue(unchanged),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    await flow.open('00000000-0000-4000-8000-000000000005');

    const recovered = await flow.capture('APPLICATION', applicationId);

    expect(api.capture).toHaveBeenCalledOnce();
    expect(recovered).toEqual(unchanged);
    expect(flow.captureUncertain()).toBe(false);
    expect(flow.notice()).toContain('no avanzó');
  });

  it('mantiene el bloqueo de captura si falla también la lectura de recuperación', async () => {
    const api = {
      open: vi.fn().mockResolvedValue(snapshot()),
      capture: vi.fn().mockRejectedValue(new Error('transport lost')),
      view: vi.fn().mockRejectedValue(new Error('view unavailable')),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    await flow.open('00000000-0000-4000-8000-000000000005');

    expect(await flow.capture('APPLICATION', applicationId)).toBeNull();
    expect(api.capture).toHaveBeenCalledOnce();
    expect(api.view).toHaveBeenCalledOnce();
    expect(flow.captureUncertain()).toBe(true);
  });

  it('no presume éxito si Confirm pierde respuesta y Status aún dice PENDING', async () => {
    const api = {
      confirm: vi.fn().mockRejectedValue(new Error('transport lost')),
      status: vi.fn().mockResolvedValue(snapshot({ currentStep: 'REVIEW', code: 'MENU', route: '/menu', canConfirm: true })),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    flow.snapshot.set(snapshot({ currentStep: 'REVIEW', code: 'MENU', route: '/menu', canConfirm: true }));

    expect(await flow.confirm()).toBeNull();
    expect(flow.uncertain()).toBe(true);
    const state = await flow.recoverStatus();

    expect(state?.status).toBe('PENDING');
    expect(flow.uncertain()).toBe(false);
    expect(flow.canConfirm()).toBe(true);
  });

  it('recupera COMMITTED por Status tras perder Confirm y no vuelve a enviar Confirm', async () => {
    const committed = snapshot({ status: 'COMMITTED', currentStep: 'DONE', revision: null,
      code: 'MENU', route: '/menu', resultScreenId: 81, canConfirm: false });
    const api = {
      confirm: vi.fn().mockRejectedValue(new Error('transport lost')),
      status: vi.fn().mockResolvedValue(committed),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    flow.snapshot.set(snapshot({ currentStep: 'REVIEW', code: 'MENU', route: '/menu', canConfirm: true }));

    expect(await flow.confirm()).toBeNull();
    expect(flow.uncertain()).toBe(true);
    expect(await flow.confirm()).toBeNull();
    expect(api.confirm).toHaveBeenCalledOnce();

    const recovered = await flow.recoverStatus();

    expect(api.status).toHaveBeenCalledOnce();
    expect(api.status).toHaveBeenCalledWith(operationId);
    expect(recovered).toMatchObject({ status: 'COMMITTED', resultScreenId: 81 });
    expect(flow.snapshot()).toEqual(committed);
    expect(flow.uncertain()).toBe(false);
    expect(flow.canConfirm()).toBe(false);
    expect(api.confirm).toHaveBeenCalledOnce();
  });

  it('acepta éxito solo con respuesta COMMITTED y ResultScreenId', async () => {
    const committed = snapshot({ status: 'COMMITTED', currentStep: 'DONE', revision: 5, code: 'MENU', route: '/menu', resultScreenId: 81 });
    const api = { confirm: vi.fn().mockResolvedValue(committed) } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    flow.snapshot.set(snapshot({ currentStep: 'REVIEW', code: 'MENU', route: '/menu', canConfirm: true }));

    expect(await flow.confirm()).toMatchObject({ status: 'COMMITTED', resultScreenId: 81 });
  });

  it('conserva la propuesta revisable al recibir CODE_ALREADY_EXISTS en Confirm', async () => {
    const review = snapshot({ currentStep: 'REVIEW', revision: 4, targetApplicationId: applicationId,
      code: 'DUPLICADO', route: '/ruta', title: 'Título', sortOrder: 7, canConfirm: true });
    const conflictSnapshot = snapshot({ ...review, revision: 5, status: 'PENDING', currentStep: 'REVIEW',
      message: 'Ya existe una pantalla con ese código. Corrige el código para continuar.', canConfirm: false });
    const api = {
      confirm: vi.fn().mockRejectedValue(new HttpErrorResponse({
        status: 409,
        error: { code: 'CODE_ALREADY_EXISTS', message: 'Ya existe una pantalla con ese código.', field: 'code', snapshot: conflictSnapshot },
      })),
    } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    flow.snapshot.set(review);

    const result = await flow.confirm();

    expect(api.confirm).toHaveBeenCalledOnce();
    expect(result).toEqual(conflictSnapshot);
    expect(result?.message).toContain('Corrige el código');
    expect(result).toMatchObject({ status: 'PENDING', currentStep: 'REVIEW', revision: 5,
      targetApplicationId: applicationId, code: 'DUPLICADO', route: '/ruta', title: 'Título', sortOrder: 7,
      canConfirm: false });
    expect(flow.snapshot()).toEqual(conflictSnapshot);
    expect(flow.notice()).toContain('Corrige el código');
    expect(flow.uncertain()).toBe(false);
  });

  it('acepta Cancel terminal con revisión y paso nulos y actualiza el snapshot', async () => {
    const cancelled = snapshot({ status: 'CANCELLED', revision: null, currentStep: null, canConfirm: false, message: 'Captura cancelada.' });
    const api = { cancel: vi.fn().mockResolvedValue(cancelled) } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    const pending = snapshot({ currentStep: 'REVIEW', revision: 4, canConfirm: true });
    flow.snapshot.set(pending);

    const result = await flow.cancel();

    expect(api.cancel).toHaveBeenCalledWith(pending);
    expect(result).toBe('CANCELLED');
    expect(flow.snapshot()).toEqual(cancelled);
  });

  it('permite corregir un campo en REVIEW con la revisión vigente sin salir del resumen', async () => {
    const review = snapshot({ currentStep: 'REVIEW', revision: 7, targetApplicationId: applicationId,
      code: 'MENU', route: '/menu', canConfirm: true });
    const corrected = snapshot({ ...review, revision: 8, code: 'NAV', message: 'Revisa el resumen.' });
    const api = { capture: vi.fn().mockResolvedValue(corrected) } as unknown as ScreenRegistrationApiService;
    const flow = new ScreenRegistrationFlow(api);
    flow.snapshot.set(review);

    const result = await flow.capture('CODE', 'NAV');

    expect(api.capture).toHaveBeenCalledWith(review, 'CODE', 'NAV');
    expect(result).toMatchObject({ currentStep: 'REVIEW', revision: 8, code: 'NAV' });
  });
});
