export interface CompanyApplicationLinkEntity {
  readonly id: string;
  readonly name: string;
  readonly code: string;
}

export interface CompanyApplicationLinkSnapshot {
  readonly state: 'MISSING' | 'ACTIVE' | 'INACTIVE' | 'CREATED' | 'ALREADY_ACTIVE';
  readonly companyId: string;
  readonly applicationId: string;
}

const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function companyApplicationLinkEntities(value: unknown, idProperty: 'companyId' | 'applicationId'): readonly CompanyApplicationLinkEntity[] | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const items = (value as Record<string, unknown>)['items'];
  if (!Array.isArray(items)) return null;
  const result: CompanyApplicationLinkEntity[] = [];
  for (const item of items) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return null;
    const row = item as Record<string, unknown>;
    const id = row[idProperty];
    if (typeof id !== 'string' || !guid.test(id) || typeof row['name'] !== 'string' || typeof row['code'] !== 'string') return null;
    result.push({ id, name: row['name'], code: row['code'] });
  }
  return result;
}

export function companyApplicationLinkSnapshot(value: unknown): CompanyApplicationLinkSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const states = ['MISSING', 'ACTIVE', 'INACTIVE', 'CREATED', 'ALREADY_ACTIVE'];
  if (typeof row['state'] !== 'string' || !states.includes(row['state']) ||
      typeof row['companyId'] !== 'string' || !guid.test(row['companyId']) ||
      typeof row['applicationId'] !== 'string' || !guid.test(row['applicationId'])) return null;
  return value as CompanyApplicationLinkSnapshot;
}
