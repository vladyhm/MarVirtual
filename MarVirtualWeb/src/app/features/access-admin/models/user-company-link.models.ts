export type CompanyLinkField = 'COMPANY' | 'APPLICATION' | 'USER';
export interface CompanyLinkOption { readonly id: string; readonly name: string; readonly code: string; }
export interface CompanyLinkSnapshot {
  readonly state: 'MISSING' | 'ACTIVE' | 'INACTIVE' | 'CREATED' | 'ALREADY_LINKED';
  readonly generalCompanyId: string; readonly applicationId: string; readonly userId: string;
}
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function companyLinkOptions(value: unknown): readonly CompanyLinkOption[] {
  const items = (value as { items?: unknown } | null)?.items;
  if (!Array.isArray(items) || !items.every(x => x && guid.test(x.id) && typeof x.name === 'string' && typeof x.code === 'string')) throw new Error('Respuesta de catálogo inválida.');
  return items as CompanyLinkOption[];
}
export function companyLinkSnapshot(value: unknown): CompanyLinkSnapshot {
  const x = value as CompanyLinkSnapshot | null;
  if (!x || !['MISSING','ACTIVE','INACTIVE','CREATED','ALREADY_LINKED'].includes(x.state) ||
      !guid.test(x.generalCompanyId) || !guid.test(x.applicationId) || !guid.test(x.userId)) throw new Error('Respuesta de vínculo inválida.');
  return x;
}
