import { ClipboardEntityReference } from '../models/access-admin-chat.models';
import { UserRegistrationApplication, UserRegistrationRole } from '../models/user-registration.models';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();

/** Resolve only against the eligible roles returned for the selected application. */
export function resolveUserRegistrationRole(
  roles: readonly UserRegistrationRole[], application: UserRegistrationApplication,
  value: string, reference?: ClipboardEntityReference | null,
): UserRegistrationRole | null {
  const unique = (items: readonly UserRegistrationRole[]) => items.length === 1 ? items[0] : null;
  if (reference?.entityType === 'ROLE' && /^\d+$/.test(reference.entityId)) {
    return unique(roles.filter(role => role.roleId === Number(reference.entityId)));
  }
  const text = normalize(value);
  if (!text) return null;
  return unique(roles.filter(role => {
    const variants = [role.name, `${role.name}-${application.code}`, `${role.name}-${application.name}`,
      `${role.name} · ${application.code}`, `${role.name} · ${application.name} (${application.code})`];
    if (role.description) variants.push(`${role.name} · Definido · Descripción: ${role.description}`);
    return variants.some(label => normalize(label) === text);
  }));
}
