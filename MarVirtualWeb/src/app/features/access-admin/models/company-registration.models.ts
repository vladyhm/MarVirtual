/** SPEC007 v1: GUIDs identify flow state, never grant authorization. */
export type CompanyRegistrationState = 'CAPTURING' | 'READY' | 'CANCELLED' | 'COMMITTED' | 'EXPIRED';

export interface CompanyRegistrationFieldError {
  field: 'code' | 'name';
  code: string;
  message: string;
}

export interface CompanyRegistrationSnapshot {
  version: 1;
  conversationId: string;
  viewId: string;
  operationId: string | null;
  revision: number | null;
  state: CompanyRegistrationState | null;
  code: string | null;
  name: string | null;
  expiresAtUtc: string | null;
  errors: CompanyRegistrationFieldError[];
  canConfirm: boolean;
  canReject: boolean;
  replayed: boolean;
  isCurrent?: boolean;
  message: string;
}

export interface CompanyRegistrationChatMetadata {
  version: 1;
  clientViewNonce: string;
  clientRequestId: string;
  viewId?: string;
  operationId?: string;
  revision?: number;
}

export interface CompanyRegistrationViewRequest {
  conversationId: string;
  clientViewNonce: string;
}

/** SPEC008 T016 capture avoids the chat query/history endpoint. */
interface CompanyRegistrationCaptureBase {
  conversationId: string;
  clientViewNonce: string;
  clientRequestId: string;
  viewId: string;
  value: string;
}

export type CompanyRegistrationCaptureRequest = CompanyRegistrationCaptureBase & (
  | { operationId?: never; revision?: never; field: 'name' }
  | { operationId: string; revision: number; field: 'name' | 'code' }
);

export interface CompanyRegistrationStatusRequest {
  conversationId: string;
  viewId: string;
  operationId: string;
}

export interface CompanyRegistrationActionRequest extends CompanyRegistrationStatusRequest {
  revision: number;
}

/** Fail closed for malformed/unknown response shapes, including model text. */
export function companyRegistrationSnapshot(value: unknown): CompanyRegistrationSnapshot | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const uuid = (item: unknown): item is string => typeof item === 'string' && guid.test(item);
  const textOrNull = (item: unknown): item is string | null => item === null || typeof item === 'string';
  const states: readonly unknown[] = [null, 'CAPTURING', 'READY', 'CANCELLED', 'COMMITTED', 'EXPIRED'];
  if (raw['version'] !== 1 || !uuid(raw['conversationId']) || !uuid(raw['viewId']) ||
      !states.includes(raw['state']) || !textOrNull(raw['code']) || !textOrNull(raw['name']) ||
      !textOrNull(raw['expiresAtUtc']) || typeof raw['message'] !== 'string' ||
      typeof raw['canConfirm'] !== 'boolean' || typeof raw['canReject'] !== 'boolean' ||
      typeof raw['replayed'] !== 'boolean' || !Array.isArray(raw['errors'])) return null;
  if (raw['operationId'] === null) {
    if (raw['state'] !== null || raw['revision'] !== null || raw['canConfirm'] || raw['canReject']) return null;
  } else if (!uuid(raw['operationId']) || !Number.isInteger(raw['revision']) ||
      (raw['revision'] as number) < 1 || raw['state'] === null) return null;
  if (raw['expiresAtUtc'] !== null && !Number.isFinite(Date.parse(raw['expiresAtUtc'] as string))) return null;
  if ((typeof raw['code'] === 'string' && raw['code'].length > 50) ||
      (typeof raw['name'] === 'string' && raw['name'].length > 100)) return null;
  if (raw['state'] === 'READY' && (!raw['code'] || !raw['name'])) return null;
  if (raw['state'] === 'READY' && raw['errors'].length > 0) return null;
  if (raw['state'] === 'COMMITTED' && (!raw['code'] || !raw['name'] || raw['canConfirm'] || raw['canReject'])) return null;
  if (raw['canConfirm'] && raw['state'] !== 'READY') return null;
  if (raw['isCurrent'] !== undefined && typeof raw['isCurrent'] !== 'boolean') return null;
  if (raw['isCurrent'] === false && (raw['canConfirm'] || raw['canReject'])) return null;
  if (raw['canReject'] && raw['state'] !== 'READY' && raw['state'] !== 'CAPTURING') return null;
  for (const item of raw['errors']) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const error = item as Record<string, unknown>;
    if (!['code', 'name'].includes(error['field'] as string) ||
        typeof error['code'] !== 'string' || typeof error['message'] !== 'string') return null;
  }
  return value as CompanyRegistrationSnapshot;
}
