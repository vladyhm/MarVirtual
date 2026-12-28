export interface UserRoleLinkUser {
  readonly userId: string;
  readonly name: string;
  readonly userName: string;
  readonly email: string;
}

export interface UserRoleLinkRole {
  readonly roleId: number;
  readonly name: string;
  readonly description: string | null;
  readonly applicationId: string;
  readonly applicationName: string;
  readonly applicationCode: string;
  readonly activeScreenCount: number;
}

export interface UserRoleLinkSnapshot {
  readonly state: 'MISSING' | 'ASSIGNED' | 'CREATED' | 'ALREADY_ASSIGNED' | 'INTEGRITY_CONFLICT';
  readonly membershipState: 'ACTIVE' | 'MISSING' | 'INACTIVE';
  readonly userId: string;
  readonly roleId: number;
  readonly applicationId: string;
  readonly applicationName: string;
  readonly applicationCode: string;
  readonly activeScreenCount: number;
}

const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function userRoleLinkUsers(value: unknown): readonly UserRoleLinkUser[] | null {
  if (!isRecord(value) || !Array.isArray(value['items'])) return null;
  const result: UserRoleLinkUser[] = [];
  for (const item of value['items']) {
    if (!isRecord(item) || typeof item['userId'] !== 'string' || !guid.test(item['userId']) ||
      typeof item['name'] !== 'string' || typeof item['userName'] !== 'string' || typeof item['email'] !== 'string') return null;
    result.push(item as unknown as UserRoleLinkUser);
  }
  return result;
}

export function userRoleLinkRoles(value: unknown): readonly UserRoleLinkRole[] | null {
  if (!isRecord(value) || !Array.isArray(value['items'])) return null;
  const result: UserRoleLinkRole[] = [];
  for (const item of value['items']) {
    if (!isRecord(item) || !Number.isSafeInteger(item['roleId']) || Number(item['roleId']) <= 0 ||
      typeof item['name'] !== 'string' || !(item['description'] === null || typeof item['description'] === 'string') ||
      typeof item['applicationId'] !== 'string' || !guid.test(item['applicationId']) ||
      typeof item['applicationName'] !== 'string' || typeof item['applicationCode'] !== 'string' ||
      !Number.isSafeInteger(item['activeScreenCount']) || Number(item['activeScreenCount']) < 1) return null;
    result.push(item as unknown as UserRoleLinkRole);
  }
  return result;
}

export function userRoleLinkSnapshot(value: unknown): UserRoleLinkSnapshot | null {
  if (!isRecord(value) || typeof value['state'] !== 'string' ||
    !['MISSING', 'ASSIGNED', 'CREATED', 'ALREADY_ASSIGNED', 'INTEGRITY_CONFLICT'].includes(value['state']) ||
    typeof value['membershipState'] !== 'string' || !['ACTIVE', 'MISSING', 'INACTIVE'].includes(value['membershipState']) ||
    typeof value['userId'] !== 'string' || !guid.test(value['userId']) ||
    !Number.isSafeInteger(value['roleId']) || Number(value['roleId']) <= 0 ||
    typeof value['applicationId'] !== 'string' || !guid.test(value['applicationId']) ||
    typeof value['applicationName'] !== 'string' || typeof value['applicationCode'] !== 'string' ||
    !Number.isSafeInteger(value['activeScreenCount']) || Number(value['activeScreenCount']) < 0) return null;
  return value as unknown as UserRoleLinkSnapshot;
}
