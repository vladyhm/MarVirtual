import { describe, expect, it, vi } from 'vitest';
import { UserCompanyLinkFlow } from './user-company-link-flow';
import { UserCompanyLinkApiService } from './user-company-link-api.service';

const company = { id: '00000000-0000-4000-8000-000000000001', name: 'Empresa QA', code: 'QA' };
const app = { id: '00000000-0000-4000-8000-000000000002', name: 'Aplicación QA', code: 'APP' };
const user = { id: '00000000-0000-4000-8000-000000000003', name: 'Usuario QA', code: 'qa@example.test' };
const ids = { generalCompanyId: company.id, applicationId: app.id, userId: user.id };
const slots = Object.fromEntries(['COMPANY', 'APPLICATION', 'SCREEN', 'ROLE', 'USER', 'DEVICE'].map(k => [k, null])) as any;
function api() {
  return {
    search: vi.fn(async field => field === 'COMPANY' ? [company] : field === 'APPLICATION' ? [app] : [user]),
    status: vi.fn(async () => ({ state: 'MISSING', ...ids })),
    save: vi.fn(async () => ({ state: 'CREATED', ...ids })),
  };
}
describe('SPEC017 vínculo de compañía, aplicación y usuario', () => {
  it('requiere revisión y Guardar explícito; editar la compañía limpia dependientes', async () => {
    const service = api(); const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    await flow.start(slots);
    await flow.select(company); await flow.select(app); await flow.select(user);
    expect(flow.step()).toBe('REVIEW'); expect(service.save).not.toHaveBeenCalled();
    flow.edit('COMPANY');
    expect(flow.selected()).toEqual({ COMPANY: null, APPLICATION: null, USER: null });
    expect(service.save).not.toHaveBeenCalled();
  });
  it('guarda el triple una sola vez tras confirmar', async () => {
    const service = api(); const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    await flow.start(slots); await flow.select(company); await flow.select(app); await flow.select(user);
    await flow.save(); await flow.save();
    expect(service.save).toHaveBeenCalledTimes(1); expect(service.save).toHaveBeenCalledWith(ids);
    expect(flow.saved()).toBe(true);
  });
  it('no repite un guardado incierto hasta consultar estado', async () => {
    const service = api(); service.save.mockRejectedValueOnce(new Error('timeout'));
    const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    await flow.start(slots); await flow.select(company); await flow.select(app); await flow.select(user);
    await flow.save(); await flow.save();
    expect(flow.step()).toBe('UNCERTAIN'); expect(service.save).toHaveBeenCalledTimes(1);
    service.status.mockResolvedValueOnce({ state: 'ACTIVE', ...ids });
    await flow.status(); expect(flow.snapshot()?.state).toBe('ACTIVE');
  });
  it('precarga por ID y cancelar no guarda', async () => {
    const service = api(); const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    const refs = { ...slots, ...Object.fromEntries([['COMPANY', company], ['APPLICATION', app], ['USER', user]]
      .map(([key, item]: any) => [key, { entityId: item.id, displayLabel: item.name }])) };
    await flow.start(refs); expect(flow.step()).toBe('REVIEW');
    expect(service.search).toHaveBeenCalledWith('COMPANY', company.id, undefined, undefined);
    flow.close(); expect(service.save).not.toHaveBeenCalled(); expect(flow.active()).toBe(false);
  });
  it.each([
    [[], 'COMPANY'],
    [['COMPANY'], 'APPLICATION'],
    [['APPLICATION'], 'COMPANY'],
    [['USER'], 'COMPANY'],
    [['COMPANY', 'APPLICATION'], 'USER'],
    [['COMPANY', 'USER'], 'APPLICATION'],
    [['APPLICATION', 'USER'], 'COMPANY'],
    [['COMPANY', 'APPLICATION', 'USER'], 'REVIEW'],
  ] as const)('precarga dependiente %j deja pendiente %s', async (fields, step) => {
    const service = api(); const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    const values = { COMPANY: company, APPLICATION: app, USER: user };
    const refs = { ...slots };
    for (const field of fields) refs[field] = { entityId: values[field].id, displayLabel: values[field].name };
    await flow.start(refs);
    expect(flow.step()).toBe(step);
    expect(service.save).not.toHaveBeenCalled();
    flow.close();
  });
  it('precarga las tres cajas cuando el chat entrega identificadores temporales', async () => {
    const service = api(); const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    const ref = (label: string, n: number) => ({ entityType: 'COMPANY' as const,
      entityId: `11111111-1111-4111-8111-00000000000${n}`, displayLabel: label, insertionText: label });
    await flow.start({ ...slots, COMPANY: ref(company.name, 1),
      APPLICATION: { ...ref(app.code, 2), entityType: 'APPLICATION' },
      USER: { ...ref(user.code, 3), entityType: 'USER' } });
    expect(flow.selected()).toEqual({ COMPANY: company, APPLICATION: app, USER: user });
    expect(flow.step()).toBe('REVIEW');
    expect(service.status).toHaveBeenCalledWith(ids);
    expect(service.save).not.toHaveBeenCalled();
  });

  it('no precarga nombres ambiguos aunque coincidan con la etiqueta', async () => {
    const service = api(); service.search.mockResolvedValue([company, { ...company, id: app.id }]);
    const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    await flow.start({ ...slots, COMPANY: { entityType: 'COMPANY', entityId: user.id,
      displayLabel: company.name, insertionText: company.name } });
    expect(flow.step()).toBe('COMPANY'); expect(flow.selected().COMPANY).toBeNull();
  });

  it('descarta una referencia superior que ya no está en el catálogo', async () => {
    const service = api(); service.search.mockResolvedValue([]);
    const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    await flow.start({ ...slots, COMPANY: { entityId: company.id, displayLabel: company.name },
      APPLICATION: { entityId: app.id, displayLabel: app.name } });
    expect(flow.step()).toBe('COMPANY');
    expect(flow.selected().APPLICATION).toBeNull();
  });
  it('descarta respuestas de estado correspondientes a otro vínculo', async () => {
    const service = api(); service.status.mockResolvedValueOnce({ state: 'MISSING', ...ids, userId: company.id });
    const flow = new UserCompanyLinkFlow(service as unknown as UserCompanyLinkApiService);
    await flow.start(slots); await flow.select(company); await flow.select(app); await flow.select(user);
    expect(flow.step()).toBe('UNCERTAIN');
    await flow.save(); expect(service.save).not.toHaveBeenCalled();
  });
});
