export type ScreenRegistrationStatus = 'PENDING' | 'COMMITTED' | 'CANCELLED' | 'EXPIRED';
export type ScreenRegistrationStep = 'APPLICATION' | 'CODE' | 'ROUTE' | 'TITLE_OPTIONAL' | 'SORT_ORDER_OPTIONAL' | 'REVIEW' | 'DONE';
export type ScreenRegistrationField = 'APPLICATION' | 'CODE' | 'ROUTE' | 'TITLE' | 'SORT_ORDER' | 'SKIP_TITLE' | 'SKIP_SORT_ORDER';

export interface ScreenRegistrationSnapshot {
  readonly version: 1;
  readonly conversationId: string;
  readonly viewId: string;
  readonly operationId: string;
  readonly revision: number | null;
  readonly status: ScreenRegistrationStatus;
  readonly currentStep: ScreenRegistrationStep | null;
  readonly targetApplicationId: string | null;
  readonly code: string | null;
  readonly route: string | null;
  readonly title: string | null;
  readonly sortOrder: number | null;
  readonly resultScreenId: number | null;
  readonly canConfirm: boolean;
  readonly message: string;
}

export interface ScreenApplicationOption {
  readonly applicationId: string;
  readonly name: string;
  readonly code: string;
}

// SQL Server uniqueidentifier / .NET Guid accepts any canonical 8-4-4-4-12
// hexadecimal value; RFC UUID version/variant bits are not a contract constraint.
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses: readonly unknown[] = ['PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED'];
const steps: readonly unknown[] = ['APPLICATION', 'CODE', 'ROUTE', 'TITLE_OPTIONAL', 'SORT_ORDER_OPTIONAL', 'REVIEW', 'DONE'];

export function screenRegistrationSnapshot(value: unknown): ScreenRegistrationSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (raw['version'] !== 1 || typeof raw['conversationId'] !== 'string' || !guid.test(raw['conversationId']) ||
      typeof raw['viewId'] !== 'string' || !guid.test(raw['viewId']) ||
      typeof raw['operationId'] !== 'string' || !guid.test(raw['operationId']) ||
      (raw['revision'] !== null && (!Number.isInteger(raw['revision']) || (raw['revision'] as number) < 1)) ||
      !statuses.includes(raw['status']) || (raw['currentStep'] !== null && !steps.includes(raw['currentStep'])) ||
      (raw['targetApplicationId'] !== null && (typeof raw['targetApplicationId'] !== 'string' || !guid.test(raw['targetApplicationId']))) ||
      (raw['code'] !== null && typeof raw['code'] !== 'string') ||
      (raw['route'] !== null && typeof raw['route'] !== 'string') ||
      (raw['title'] !== null && typeof raw['title'] !== 'string') ||
      (raw['sortOrder'] !== null && !Number.isSafeInteger(raw['sortOrder'])) ||
      (raw['resultScreenId'] !== null && (!Number.isSafeInteger(raw['resultScreenId']) || (raw['resultScreenId'] as number) < 1)) ||
      typeof raw['canConfirm'] !== 'boolean' || typeof raw['message'] !== 'string') return null;
  if (raw['status'] === 'PENDING' && (raw['revision'] === null || raw['currentStep'] === null)) return null;
  if (raw['canConfirm'] && (raw['status'] !== 'PENDING' || raw['currentStep'] !== 'REVIEW')) return null;
  if (raw['status'] === 'COMMITTED' && raw['resultScreenId'] === null) return null;
  return value as ScreenRegistrationSnapshot;
}

export function screenApplicationOptions(value: unknown): readonly ScreenApplicationOption[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const items = (value as Record<string, unknown>)['items'];
  if (!Array.isArray(items)) return null;
  const parsed: ScreenApplicationOption[] = [];
  for (const value of items) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
    const item = value as Record<string, unknown>;
    if (typeof item['applicationId'] !== 'string' || !guid.test(item['applicationId']) ||
        typeof item['name'] !== 'string' || typeof item['code'] !== 'string') return null;
    parsed.push({ applicationId: item['applicationId'], name: item['name'], code: item['code'] });
  }
  return parsed;
}
