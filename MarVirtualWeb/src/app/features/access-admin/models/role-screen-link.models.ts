export interface RoleScreenLinkRole {
  readonly roleId: number;
  readonly name: string;
  readonly description: string | null;
  readonly applicationId: string;
  readonly applicationName: string;
  readonly applicationCode: string;
}

export interface RoleScreenLinkScreen {
  readonly screenId: number;
  readonly code: string;
  readonly title: string | null;
  readonly route: string;
  readonly applicationId: string;
  readonly applicationName: string;
  readonly applicationCode: string;
}

export interface RoleScreenLinkSnapshot {
  readonly state: 'MISSING' | 'LINKED' | 'CREATED' | 'ALREADY_LINKED';
  readonly roleId: number;
  readonly screenId: number;
  readonly applicationId: string;
}

const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function rows<T>(value: unknown, key: 'roleId' | 'screenId', fields: readonly string[]): readonly T[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const items = (value as Record<string, unknown>)['items'];
  if (!Array.isArray(items)) return null;
  const result: T[] = [];
  for (const item of items) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return null;
    const row = item as Record<string, unknown>;
    if (!Number.isInteger(row[key]) || Number(row[key]) <= 0 || typeof row['applicationId'] !== 'string' || !guid.test(row['applicationId']) ||
      typeof row['applicationName'] !== 'string' || typeof row['applicationCode'] !== 'string') return null;
    if (fields.some((field) => row[field] !== null && typeof row[field] !== 'string')) return null;
    result.push(item as T);
  }
  return result;
}

export function roleScreenLinkRoles(value: unknown): readonly RoleScreenLinkRole[] | null {
  return rows<RoleScreenLinkRole>(value, 'roleId', ['name', 'description']);
}

export function roleScreenLinkScreens(value: unknown): readonly RoleScreenLinkScreen[] | null {
  return rows<RoleScreenLinkScreen>(value, 'screenId', ['code', 'title', 'route']);
}

export function roleScreenLinkSnapshot(value: unknown): RoleScreenLinkSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const states = ['MISSING', 'LINKED', 'CREATED', 'ALREADY_LINKED'];
  if (typeof row['state'] !== 'string' || !states.includes(row['state']) || !Number.isInteger(row['roleId']) || Number(row['roleId']) <= 0 ||
    !Number.isInteger(row['screenId']) || Number(row['screenId']) <= 0 || typeof row['applicationId'] !== 'string' || !guid.test(row['applicationId'])) return null;
  return value as RoleScreenLinkSnapshot;
}
