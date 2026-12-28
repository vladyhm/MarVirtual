import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it, vi } from 'vitest';
import { UserRegistrationSnapshot } from '../models/user-registration.models';
import { UserRegistrationApiService } from './user-registration-api.service';
import { UserRegistrationFlow } from './user-registration-flow';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';
const appId = '00000000-0000-4000-8000-000000000004';
const screenId = 125;

function snapshot(changes: Partial<UserRegistrationSnapshot> = {}): UserRegistrationSnapshot {
  return { version: 1, conversationId, viewId, operationId, revision: 1, status: 'PENDING', currentStep: 'EMAIL',
    email: null, existingUser: null, targetApplicationId: null, applicationName: null, applicationCode: null,
    targetRoleId: null, roleName: null, name: null, phone: null, screens: [], resultUserId: null,
    expiresAtUtc: null, canConfirm: false, message: '¿Cuál es el correo?', ...changes };
}

describe('SPEC012 UserRegistrationFlow', () => {
  it('captura cuenta nueva y envía password solo al confirmar; conserva flujo idempotente', async () => {
    const api = {
      open: vi.fn().mockResolvedValue(snapshot()),
      capture: vi.fn()
        .mockResolvedValueOnce(snapshot({ revision: 2, currentStep: 'APPLICATION', email: 'synthetic@example.invalid', existingUser: false }))
        .mockResolvedValueOnce(snapshot({ revision: 3, currentStep: 'ROLE', email: 'synthetic@example.invalid', existingUser: false, targetApplicationId: appId, applicationName: 'Synthetic App', applicationCode: 'SYN' }))
        .mockResolvedValueOnce(snapshot({ revision: 4, currentStep: 'NAME', email: 'synthetic@example.invalid', existingUser: false, targetApplicationId: appId, applicationName: 'Synthetic App', applicationCode: 'SYN', targetRoleId: 30, roleName: 'Reader' }))
        .mockResolvedValueOnce(snapshot({ revision: 5, currentStep: 'PHONE', email: 'synthetic@example.invalid', existingUser: false, targetApplicationId: appId, applicationName: 'Synthetic App', applicationCode: 'SYN', targetRoleId: 30, roleName: 'Reader', name: 'Synthetic' }))
        .mockResolvedValueOnce(snapshot({ revision: 6, currentStep: 'REVIEW', email: 'synthetic@example.invalid', existingUser: false, targetApplicationId: appId, applicationName: 'Synthetic App', applicationCode: 'SYN', targetRoleId: 30, roleName: 'Reader', name: 'Synthetic', phone: '5550000000', canConfirm: true })),
      confirm: vi.fn().mockResolvedValue(snapshot({ revision: null, status: 'COMMITTED', currentStep: 'DONE', existingUser: null, email: null, resultUserId: conversationId, message: 'Usuario registrado.' })),
    } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    await flow.open('00000000-0000-4000-8000-000000000005');
    await flow.capture('EMAIL', 'synthetic@example.invalid');
    await flow.capture('APPLICATION', appId);
    await flow.capture('ROLE', '30');
    await flow.capture('NAME', 'Synthetic');
    await flow.capture('PHONE', '5550000000');
    expect(flow.canConfirm()).toBe(true);
    const committed = await flow.confirm('transient-secret');
    expect(api.capture).toHaveBeenCalledTimes(5);
    expect(api.confirm).toHaveBeenCalledOnce();
    expect(api.confirm).toHaveBeenCalledWith(expect.objectContaining({ operationId }), 'transient-secret');
    expect(committed).toMatchObject({ status: 'COMMITTED', resultUserId: conversationId });
  });

  it('reutiliza cuenta existente sin solicitar ni enviar password', async () => {
    const api = {
      confirm: vi.fn().mockResolvedValue(snapshot({ revision: null, status: 'COMMITTED', currentStep: 'DONE', existingUser: null, resultUserId: conversationId })),
    } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    flow.snapshot.set(snapshot({ revision: 3, currentStep: 'REVIEW', email: 'existing@example.invalid', existingUser: true,
      targetApplicationId: appId, applicationName: 'Existing App', applicationCode: 'EX', targetRoleId: 31, roleName: 'Viewer', canConfirm: true }));
    expect(await flow.confirm(null)).toMatchObject({ status: 'COMMITTED' });
    expect(api.confirm).toHaveBeenCalledWith(expect.objectContaining({ operationId }), null);
  });

  it('bloquea una segunda escritura ciega hasta recuperar el estado', async () => {
    const api = { confirm: vi.fn().mockRejectedValue(new Error('connection lost')), status: vi.fn().mockResolvedValue(snapshot({ revision: null, status: 'COMMITTED', currentStep: 'DONE', resultUserId: conversationId })) } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    flow.snapshot.set(snapshot({ revision: 7, currentStep: 'REVIEW', email: 'synthetic@example.invalid', existingUser: false, targetApplicationId: appId, targetRoleId: 31, name: 'Synthetic', phone: '5550000000', canConfirm: true }));
    expect(await flow.confirm('transient-secret')).toBeNull();
    expect(flow.uncertain()).toBe(true);
    expect(await flow.confirm('transient-secret')).toBeNull();
    expect(api.confirm).toHaveBeenCalledOnce();
    expect(await flow.status()).toMatchObject({ status: 'COMMITTED', resultUserId: conversationId });
  });

  it('muestra el mensaje seguro para INVALID_EMAIL aunque el API serialice Code/Message en PascalCase', async () => {
    const api = { capture: vi.fn().mockRejectedValue(new HttpErrorResponse({ status: 400, error: { Code: 'INVALID_EMAIL', Message: 'Escribe un correo válido de hasta 256 caracteres.' } })) } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    flow.snapshot.set(snapshot());
    expect(await flow.capture('EMAIL', 'not-an-email')).toBeNull();
    expect(flow.notice()).toBe('Escribe un correo válido de hasta 256 caracteres.');
    expect(flow.snapshot()).toMatchObject({ currentStep: 'EMAIL', email: null });
  });

  it('prioriza USERNAME_TOO_LONG de la API sobre el fallback genérico de Email HTTP 400', async () => {
    const api = { capture: vi.fn().mockRejectedValue(new HttpErrorResponse({ status: 400, error: {
      Code: 'USERNAME_TOO_LONG', Message: 'mensaje de servidor no confiable',
    } })) } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    flow.snapshot.set(snapshot());
    expect(await flow.capture('EMAIL', 'synthetic@example.invalid')).toBeNull();
    expect(flow.notice()).toBe('El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.');
    expect(flow.notice()).not.toContain('mensaje de servidor');
    expect(flow.snapshot()).toMatchObject({ currentStep: 'EMAIL', email: null });
  });

  it('mapea HTTP 400 ProblemDetails de Email a texto revisado sin mostrar sus detalles', async () => {
    const api = { capture: vi.fn().mockRejectedValue(new HttpErrorResponse({ status: 400, error: {
      type: 'https://example.invalid/problem', title: 'One or more validation errors occurred.', status: 400,
      errors: { Value: ['The submitted value is invalid.'] }, traceId: 'private-trace',
    } })) } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    flow.snapshot.set(snapshot());
    expect(await flow.capture('EMAIL', 'synthetic')).toBeNull();
    expect(flow.notice()).toBe('Escribe un correo válido de hasta 256 caracteres.');
    expect(flow.notice()).not.toContain('private-trace');
    expect(flow.notice()).not.toContain('submitted value');
  });

  it('no muestra el payload de un error API desconocido', async () => {
    const api = { capture: vi.fn().mockRejectedValue(new HttpErrorResponse({ status: 400, error: { code: 'UNRECOGNIZED', message: 'synthetic-private-payload' } })) } as unknown as UserRegistrationApiService;
    const flow = new UserRegistrationFlow(api);
    flow.snapshot.set(snapshot({ currentStep: 'APPLICATION' }));
    expect(await flow.capture('APPLICATION', 'synthetic-private-payload')).toBeNull();
    expect(flow.notice()).toBe('El servidor rechazó el dato. Corrígelo antes de continuar.');
    expect(flow.notice()).not.toContain('synthetic-private-payload');
  });
});
