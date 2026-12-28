import { describe, expect, it, vi } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { RoleRegistrationSnapshot } from '../models/role-registration.models';
import { RoleRegistrationApiService } from './role-registration-api.service';
import { RoleRegistrationFlow } from './role-registration-flow';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';
const applicationId = '00000000-0000-4000-8000-000000000004';

function snapshot(changes: Partial<RoleRegistrationSnapshot> = {}): RoleRegistrationSnapshot {
  return { version: 1, conversationId, viewId, operationId, revision: 1, status: 'PENDING', currentStep: 'APPLICATION',
    targetApplicationId: null, name: null, description: null, resultRoleId: null, expiresAtUtc: null,
    canConfirm: false, message: '¿En qué aplicación?', ...changes };
}

describe('SPEC011 RoleRegistrationFlow', () => {
  it('captura ApplicationId, nombre y descripción opcional, y solo confirma desde el resumen', async () => {
    const api = {
      open: vi.fn().mockResolvedValue(snapshot()),
      capture: vi.fn()
        .mockResolvedValueOnce(snapshot({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId, message: '¿Cuál es el nombre del rol?' }))
        .mockResolvedValueOnce(snapshot({ revision: 3, currentStep: 'DESCRIPTION', targetApplicationId: applicationId, name: 'Operador', message: 'Descripción opcional.' }))
        .mockResolvedValueOnce(snapshot({ revision: 4, currentStep: 'REVIEW', targetApplicationId: applicationId, name: 'Operador', description: 'Acceso básico', canConfirm: true, message: 'Revisa el resumen.' })),
      confirm: vi.fn().mockResolvedValue(snapshot({ revision: null, status: 'COMMITTED', currentStep: 'DONE', targetApplicationId: applicationId, name: 'Operador', description: 'Acceso básico', resultRoleId: 501, message: 'Rol registrado.' })),
    } as unknown as RoleRegistrationApiService;
    const flow = new RoleRegistrationFlow(api);
    await flow.open('00000000-0000-4000-8000-000000000005');
    await flow.capture('APPLICATION', applicationId);
    await flow.capture('NAME', 'Operador');
    expect(flow.canConfirm()).toBe(false);
    await flow.capture('DESCRIPTION', 'Acceso básico');
    expect(flow.canConfirm()).toBe(true);
    const committed = await flow.confirm();
    expect(api.capture).toHaveBeenNthCalledWith(1, expect.objectContaining({ revision: 1 }), 'APPLICATION', applicationId);
    expect(api.confirm).toHaveBeenCalledOnce();
    expect(committed).toMatchObject({ status: 'COMMITTED', resultRoleId: 501 });
  });

  it('recupera captura incierta con una lectura antes de permitir reenvío', async () => {
    const api = { open: vi.fn().mockResolvedValue(snapshot()),
      capture: vi.fn().mockRejectedValue(new Error('transport lost')),
      view: vi.fn().mockResolvedValue(snapshot({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId })) } as unknown as RoleRegistrationApiService;
    const flow = new RoleRegistrationFlow(api);
    await flow.open('00000000-0000-4000-8000-000000000005');
    const recovered = await flow.capture('APPLICATION', applicationId);
    expect(api.capture).toHaveBeenCalledOnce();
    expect(api.view).toHaveBeenCalledOnce();
    expect(recovered).toMatchObject({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId });
    expect(flow.captureUncertain()).toBe(false);
  });

  it('no duplica Guardar y recupera COMMITTED con la misma OperationId', async () => {
    const committed = snapshot({ revision: null, status: 'COMMITTED', currentStep: 'DONE', targetApplicationId: applicationId, name: 'Operador', resultRoleId: 501 });
    const api = { confirm: vi.fn().mockRejectedValue(new Error('transport lost')), status: vi.fn().mockResolvedValue(committed) } as unknown as RoleRegistrationApiService;
    const flow = new RoleRegistrationFlow(api);
    flow.snapshot.set(snapshot({ revision: 4, currentStep: 'REVIEW', targetApplicationId: applicationId, name: 'Operador', canConfirm: true }));
    expect(await flow.confirm()).toBeNull();
    expect(flow.uncertain()).toBe(true);
    expect(await flow.confirm()).toBeNull();
    expect(api.confirm).toHaveBeenCalledOnce();
    expect(await flow.status()).toMatchObject({ status: 'COMMITTED', resultRoleId: 501 });
    expect(api.status).toHaveBeenCalledWith(operationId);
  });

  it('no permite cancelar una operación cuyo estado verificado ya es terminal', async () => {
    const api = { status: vi.fn().mockResolvedValue(snapshot({ revision: null, status: 'EXPIRED', currentStep: null })), cancel: vi.fn() } as unknown as RoleRegistrationApiService;
    const flow = new RoleRegistrationFlow(api);
    flow.snapshot.set(snapshot({ currentStep: 'REVIEW', canConfirm: true }));
    flow.uncertain.set(true);
    expect(await flow.cancel()).toMatchObject({ status: 'EXPIRED' });
    expect(api.cancel).not.toHaveBeenCalled();
  });

  it('usa snapshot estructurado de 409 para corregir duplicidad sin perder los datos', async () => {
    const review = snapshot({ revision: 4, currentStep: 'REVIEW', targetApplicationId: applicationId, name: 'Operador', canConfirm: true });
    const conflict = snapshot({ ...review, revision: 5, message: 'Ese nombre ya existe en la aplicación. Corrige el nombre.' });
    const api = { confirm: vi.fn().mockRejectedValue(new HttpErrorResponse({ status: 409, error: { snapshot: conflict } })) } as unknown as RoleRegistrationApiService;
    const flow = new RoleRegistrationFlow(api); flow.snapshot.set(review);
    expect(await flow.confirm()).toEqual(conflict);
    expect(flow.snapshot()).toEqual(conflict);
    expect(flow.uncertain()).toBe(false);
  });
});
