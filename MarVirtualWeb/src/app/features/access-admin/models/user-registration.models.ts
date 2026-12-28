export type UserRegistrationStatus = 'PENDING' | 'COMMITTED' | 'CANCELLED' | 'EXPIRED';
export type UserRegistrationStep = 'EMAIL' | 'APPLICATION' | 'ROLE' | 'NAME' | 'PHONE' | 'REVIEW' | 'DONE';
export type UserRegistrationField = 'EMAIL' | 'APPLICATION' | 'ROLE' | 'NAME' | 'PHONE';

export interface UserRegistrationSnapshot {
  readonly version: 1;
  readonly conversationId: string;
  readonly viewId: string;
  readonly operationId: string;
  readonly revision: number | null;
  readonly status: UserRegistrationStatus;
  readonly currentStep: UserRegistrationStep | null;
  readonly email: string | null;
  readonly existingUser: boolean | null;
  readonly targetApplicationId: string | null;
  readonly applicationName: string | null;
  readonly applicationCode: string | null;
  readonly targetRoleId: number | null;
  readonly roleName: string | null;
  readonly name: string | null;
  readonly phone: string | null;
  readonly screens: readonly UserRegistrationScreen[];
  readonly resultUserId: string | null;
  readonly expiresAtUtc: string | null;
  readonly canConfirm: boolean;
  readonly message: string;
}

export interface UserRegistrationScreen { readonly screenId: number; readonly code: string; readonly title: string | null; readonly route: string; }
export interface UserRegistrationApplication { readonly applicationId: string; readonly name: string; readonly code: string; }
export interface UserRegistrationRole { readonly roleId: number; readonly name: string; readonly description: string | null; readonly screens: readonly UserRegistrationScreen[]; }

const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses: readonly unknown[] = ['PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED'];
const steps: readonly unknown[] = ['EMAIL', 'APPLICATION', 'ROLE', 'NAME', 'PHONE', 'REVIEW', 'DONE'];

export function userRegistrationSnapshot(value: unknown): UserRegistrationSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (raw['version'] !== 1 || typeof raw['conversationId'] !== 'string' || !guid.test(raw['conversationId']) ||
      typeof raw['viewId'] !== 'string' || !guid.test(raw['viewId']) || typeof raw['operationId'] !== 'string' || !guid.test(raw['operationId']) ||
      (raw['revision'] !== null && (!Number.isInteger(raw['revision']) || (raw['revision'] as number) < 1)) ||
      !statuses.includes(raw['status']) || (raw['currentStep'] !== null && !steps.includes(raw['currentStep'])) ||
      (raw['email'] !== null && typeof raw['email'] !== 'string') || (raw['existingUser'] !== null && typeof raw['existingUser'] !== 'boolean') ||
      (raw['targetApplicationId'] !== null && (typeof raw['targetApplicationId'] !== 'string' || !guid.test(raw['targetApplicationId'])) ) ||
      (raw['applicationName'] !== null && typeof raw['applicationName'] !== 'string') || (raw['applicationCode'] !== null && typeof raw['applicationCode'] !== 'string') ||
      (raw['targetRoleId'] !== null && (!Number.isSafeInteger(raw['targetRoleId']) || (raw['targetRoleId'] as number) < 1)) ||
      (raw['roleName'] !== null && typeof raw['roleName'] !== 'string') || (raw['name'] !== null && typeof raw['name'] !== 'string') ||
      (raw['phone'] !== null && typeof raw['phone'] !== 'string') || !Array.isArray(raw['screens']) ||
      (raw['resultUserId'] !== null && (typeof raw['resultUserId'] !== 'string' || !guid.test(raw['resultUserId']))) ||
      (raw['expiresAtUtc'] !== null && typeof raw['expiresAtUtc'] !== 'string') || typeof raw['canConfirm'] !== 'boolean' || typeof raw['message'] !== 'string') return null;
  if (raw['status'] === 'PENDING' && (raw['revision'] === null || raw['currentStep'] === null)) return null;
  if (raw['canConfirm'] && (raw['status'] !== 'PENDING' || raw['currentStep'] !== 'REVIEW')) return null;
  if (raw['status'] === 'COMMITTED' && raw['resultUserId'] === null) return null;
  for (const screen of raw['screens']) {
    if (typeof screen !== 'object' || screen === null || Array.isArray(screen)) return null;
    const item = screen as Record<string, unknown>;
    if (!Number.isSafeInteger(item['screenId']) || typeof item['code'] !== 'string' ||
        (item['title'] !== null && typeof item['title'] !== 'string') || typeof item['route'] !== 'string') return null;
  }
  return value as UserRegistrationSnapshot;
}

export function userRegistrationApplications(value: unknown): readonly UserRegistrationApplication[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const items = (value as Record<string, unknown>)['items'];
  if (!Array.isArray(items)) return null;
  const parsed: UserRegistrationApplication[] = [];
  for (const entry of items) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return null;
    const item = entry as Record<string, unknown>;
    if (typeof item['applicationId'] !== 'string' || !guid.test(item['applicationId']) || typeof item['name'] !== 'string' || typeof item['code'] !== 'string') return null;
    parsed.push({ applicationId: item['applicationId'], name: item['name'], code: item['code'] });
  }
  return parsed;
}

export function userRegistrationRoles(value: unknown): readonly UserRegistrationRole[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const items = (value as Record<string, unknown>)['items'];
  if (!Array.isArray(items)) return null;
  const parsed: UserRegistrationRole[] = [];
  for (const entry of items) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return null;
    const item = entry as Record<string, unknown>;
    if (!Number.isSafeInteger(item['roleId']) || typeof item['name'] !== 'string' ||
        (item['description'] !== null && typeof item['description'] !== 'string') || !Array.isArray(item['screens'])) return null;
    parsed.push({ roleId: item['roleId'] as number, name: item['name'], description: item['description'] as string | null, screens: item['screens'] as UserRegistrationScreen[] });
  }
  return parsed;
}
