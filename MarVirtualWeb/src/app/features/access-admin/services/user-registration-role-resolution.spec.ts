import { describe, expect, it } from 'vitest';
import { resolveUserRegistrationRole } from './user-registration-role-resolution';

const app = { applicationId: '00000000-0000-4000-8000-000000000010', name: 'RUTTOAPP', code: 'RUTTOAPP' };
const role = { roleId: 7, name: 'Operador', description: null, screens: [] };
const reference = { entityType: 'ROLE' as const, entityId: '7', displayLabel: 'Operador-RUTTOAPP', insertionText: 'Operador-RUTTOAPP' };
describe('Selección de rol del alta', () => {
  it('reconoce la selección superior únicamente si el ID está entre los roles elegibles', () => {
    expect(resolveUserRegistrationRole([role], app, reference.insertionText, reference)).toBe(role);
    expect(resolveUserRegistrationRole([], app, reference.insertionText, reference)).toBeNull();
  });
  it('acepta el nombre con la aplicación seleccionada y rechaza otra aplicación', () => {
    expect(resolveUserRegistrationRole([role], app, 'Operador-RUTTOAPP')).toBe(role);
    expect(resolveUserRegistrationRole([role], app, 'Operador-OTRA')).toBeNull();
  });
  it('no elige un nombre ambiguo ni sustituye un ID desconocido por el nombre', () => {
    expect(resolveUserRegistrationRole([role, { ...role, roleId: 8 }], app, 'Operador')).toBeNull();
    expect(resolveUserRegistrationRole([role], app, 'Operador', { ...reference, entityId: '99' })).toBeNull();
  });
});
