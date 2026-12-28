export type RoleRegistrationStatus = 'PENDING' | 'COMMITTED' | 'CANCELLED' | 'EXPIRED';
export type RoleRegistrationStep = 'APPLICATION' | 'NAME' | 'DESCRIPTION' | 'REVIEW' | 'DONE';
export type RoleRegistrationField = 'APPLICATION' | 'NAME' | 'DESCRIPTION';

export interface RoleRegistrationSnapshot {
  readonly version: 1;
  readonly conversationId: string;
  readonly viewId: string;
  readonly operationId: string;
  readonly revision: number | null;
  readonly status: RoleRegistrationStatus;
  readonly currentStep: RoleRegistrationStep | null;
  readonly targetApplicationId: string | null;
  readonly name: string | null;
  readonly description: string | null;
  readonly resultRoleId: number | null;
  readonly expiresAtUtc: string | null;
  readonly canConfirm: boolean;
  readonly message: string;
}

export interface RoleApplicationOption { readonly applicationId: string; readonly name: string; readonly code: string; }
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses: readonly unknown[] = ['PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED'];
const steps: readonly unknown[] = ['APPLICATION', 'NAME', 'DESCRIPTION', 'REVIEW', 'DONE'];

export function roleRegistrationSnapshot(value: unknown): RoleRegistrationSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (raw['version'] !== 1 || typeof raw['conversationId'] !== 'string' || !guid.test(raw['conversationId']) ||
      typeof raw['viewId'] !== 'string' || !guid.test(raw['viewId']) || typeof raw['operationId'] !== 'string' || !guid.test(raw['operationId']) ||
      (raw['revision'] !== null && (!Number.isInteger(raw['revision']) || (raw['revision'] as number) < 1)) ||
      !statuses.includes(raw['status']) || (raw['currentStep'] !== null && !steps.includes(raw['currentStep'])) ||
      (raw['targetApplicationId'] !== null && (typeof raw['targetApplicationId'] !== 'string' || !guid.test(raw['targetApplicationId']))) ||
      (raw['name'] !== null && typeof raw['name'] !== 'string') || (raw['description'] !== null && typeof raw['description'] !== 'string') ||
      (raw['resultRoleId'] !== null && (!Number.isSafeInteger(raw['resultRoleId']) || (raw['resultRoleId'] as number) < 1)) ||
      (raw['expiresAtUtc'] !== null && typeof raw['expiresAtUtc'] !== 'string') || typeof raw['canConfirm'] !== 'boolean' || typeof raw['message'] !== 'string') return null;
  if (raw['status'] === 'PENDING' && (raw['revision'] === null || raw['currentStep'] === null)) return null;
  if (raw['canConfirm'] && (raw['status'] !== 'PENDING' || raw['currentStep'] !== 'REVIEW')) return null;
  if (raw['status'] === 'COMMITTED' && raw['resultRoleId'] === null) return null;
  return value as RoleRegistrationSnapshot;
}

export function roleApplicationOptions(value: unknown): readonly RoleApplicationOption[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const items = (value as Record<string, unknown>)['items'];
  if (!Array.isArray(items)) return null;
  const parsed: RoleApplicationOption[] = [];
  for (const value of items) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
    const item = value as Record<string, unknown>;
    if (typeof item['applicationId'] !== 'string' || !guid.test(item['applicationId']) || typeof item['name'] !== 'string' || typeof item['code'] !== 'string') return null;
    parsed.push({ applicationId: item['applicationId'], name: item['name'], code: item['code'] });
  }
  return parsed;
}
