import { signal } from '@angular/core';
import { ClipboardSelections } from '../components/entity-relationships/entity-relationships.component';
import { ClipboardEntityReference } from '../models/access-admin-chat.models';
import { CompanyLinkField, CompanyLinkOption, CompanyLinkSnapshot } from '../models/user-company-link.models';
import { UserCompanyLinkApiService } from './user-company-link-api.service';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function referenceTerms(ref: ClipboardEntityReference): string[] {
  const labels = [ref.displayLabel, ref.insertionText].map(x => x?.trim()).filter((x): x is string => !!x);
  return [...new Set(labels.flatMap(label => [label, label.split(' · ')[0].trim(),
    label.replace(/\s+\([^()]*\)$/, '').trim()]).filter(Boolean))];
}

function matchReference(rows: readonly CompanyLinkOption[], ref: ClipboardEntityReference): CompanyLinkOption | null {
  const byId = rows.filter(x => normalize(x.id) === normalize(ref.entityId));
  if (byId.length) return byId.length === 1 ? byId[0] : null;
  const labels = new Set(referenceTerms(ref).map(normalize));
  const matches = rows.filter(x => [x.name, x.code, `${x.name} (${x.code})`, `${x.name} · ${x.code}`]
    .some(label => !!label && labels.has(normalize(label))));
  return matches.length === 1 ? matches[0] : null;
}

export class UserCompanyLinkFlow {
  readonly fields: readonly CompanyLinkField[] = ['COMPANY', 'APPLICATION', 'USER'];
  readonly active = signal(false);
  readonly step = signal<CompanyLinkField | 'REVIEW' | 'UNCERTAIN'>('COMPANY');
  readonly selected = signal<Record<CompanyLinkField, CompanyLinkOption | null>>({ COMPANY: null, APPLICATION: null, USER: null });
  readonly options = signal<readonly CompanyLinkOption[]>([]);
  readonly snapshot = signal<CompanyLinkSnapshot | null>(null);
  readonly busy = signal(false);
  readonly saved = signal(false);
  readonly notice = signal<{ type: 'info' | 'warning' | 'danger' | 'success'; text: string } | null>(null);
  private generation = 0;
  constructor(private readonly api: UserCompanyLinkApiService) {}
  label(field: CompanyLinkField) { const x = this.selected()[field]; return x ? `${x.name} · ${x.code}` : 'Pendiente'; }
  prompt() {
    return this.step() === 'COMPANY' ? '¿Seleccione la compañía?' : this.step() === 'APPLICATION' ? '¿Seleccione la aplicación?' :
      this.step() === 'USER' ? '¿Seleccione el usuario existente?' : 'Revisa el vínculo antes de Guardar.';
  }
  async start(slots: ClipboardSelections) {
    const generation = ++this.generation;
    this.active.set(true); this.saved.set(false); this.busy.set(true); this.snapshot.set(null); this.options.set([]);
    this.selected.set({ COMPANY: null, APPLICATION: null, USER: null });
    this.notice.set({ type: 'info', text: 'Selecciona compañía, aplicación y usuario para vincular.' });
    try {
      for (const [field, slot] of [['COMPANY','COMPANY'],['APPLICATION','APPLICATION'],['USER','USER']] as const) {
        const ref = slots[slot];
        const current = this.selected();
        if (!ref || (field !== 'COMPANY' && !current.COMPANY) || (field === 'USER' && !current.APPLICATION)) continue;
        // Chat references may have an ephemeral UUID, not the SQL catalog ID.
        // Resolve by the visible label when the ID does not identify a catalog row.
        const terms = [...new Set([...(guid.test(ref.entityId) ? [ref.entityId] : []), ...referenceTerms(ref)])];
        let match: CompanyLinkOption | null = null;
        for (const query of terms) {
          if (query.length > 200) continue;
          const rows = await this.api.search(field, query, current.COMPANY?.id, current.APPLICATION?.id);
          if (generation !== this.generation) return;
          match = matchReference(rows, ref);
          if (match) break;
        }
        if (match) this.selected.update(s => ({ ...s, [field]: match }));
      }
      await this.advance();
    } catch { this.notice.set({ type: 'warning', text: 'No se pudo validar la selección superior. Busca el elemento pendiente en el catálogo.' }); await this.advance(); }
    finally { if (generation === this.generation) this.busy.set(false); }
  }
  private ids() {
    const s = this.selected();
    return s.COMPANY && s.APPLICATION && s.USER ? { generalCompanyId: s.COMPANY.id, applicationId: s.APPLICATION.id, userId: s.USER.id } : null;
  }
  private async advance() {
    const s = this.selected();
    this.step.set(!s.COMPANY ? 'COMPANY' : !s.APPLICATION ? 'APPLICATION' : !s.USER ? 'USER' : 'REVIEW');
    if (this.step() === 'REVIEW') await this.status();
  }
  async search(query: string) {
    const field = this.step(); if (field === 'REVIEW' || field === 'UNCERTAIN' || this.busy()) return;
    const generation = this.generation; this.busy.set(true); this.options.set([]);
    try {
      const s = this.selected(); const rows = await this.api.search(field, query, s.COMPANY?.id, s.APPLICATION?.id);
      if (generation !== this.generation) return;
      this.options.set(rows); this.notice.set({ type: rows.length ? 'info' : 'warning', text: rows.length ? 'Selecciona una coincidencia.' : 'No hay coincidencias elegibles en el catálogo.' });
    } catch { this.notice.set({ type: 'danger', text: 'No se pudo consultar el catálogo.' }); }
    finally { this.busy.set(false); }
  }
  async select(option: CompanyLinkOption) {
    const field = this.step(); if (field === 'REVIEW' || field === 'UNCERTAIN' || this.busy()) return;
    this.selected.update(s => field === 'COMPANY' ? { COMPANY: option, APPLICATION: null, USER: null } :
      field === 'APPLICATION' ? { ...s, APPLICATION: option, USER: null } : { ...s, USER: option });
    this.options.set([]); this.snapshot.set(null); this.busy.set(true);
    try { await this.advance(); } finally { this.busy.set(false); }
  }
  edit(field: CompanyLinkField) {
    if (this.busy()) return;
    this.selected.update(s => field === 'COMPANY' ? { COMPANY: null, APPLICATION: null, USER: null } :
      field === 'APPLICATION' ? { ...s, APPLICATION: null, USER: null } : { ...s, USER: null });
    this.snapshot.set(null); this.options.set([]); this.step.set(field);
    this.notice.set({ type: 'info', text: this.prompt() });
  }
  async status() {
    const ids = this.ids(); if (!ids) return;
    const generation = this.generation;
    try {
      const snapshot = await this.api.status(ids);
      if (generation !== this.generation) return;
      if (snapshot.generalCompanyId.toLowerCase() !== ids.generalCompanyId.toLowerCase() ||
          snapshot.applicationId.toLowerCase() !== ids.applicationId.toLowerCase() ||
          snapshot.userId.toLowerCase() !== ids.userId.toLowerCase()) throw new Error('Estado de otro vínculo.');
      this.snapshot.set(snapshot);
      this.notice.set(snapshot.state === 'INACTIVE' ? { type: 'warning', text: 'El vínculo está inactivo y no se reactivará.' } :
        snapshot.state === 'ACTIVE' ? { type: 'warning', text: 'El vínculo ya existe.' } : { type: 'info', text: 'Revisa los datos y pulsa Guardar.' });
      this.step.set('REVIEW');
    } catch { if (generation !== this.generation) return; this.snapshot.set(null); this.step.set('UNCERTAIN'); this.notice.set({ type: 'warning', text: 'No se pudo consultar el estado. Consulta de nuevo antes de guardar.' }); }
  }
  async save() {
    const ids = this.ids(); if (!ids || this.busy() || this.step() !== 'REVIEW' || this.snapshot()?.state !== 'MISSING') return;
    this.busy.set(true);
    try {
      const result = await this.api.save(ids);
      if (result.generalCompanyId.toLowerCase() !== ids.generalCompanyId.toLowerCase() ||
          result.applicationId.toLowerCase() !== ids.applicationId.toLowerCase() ||
          result.userId.toLowerCase() !== ids.userId.toLowerCase()) throw new Error('Respuesta de otro vínculo.');
      this.snapshot.set(result);
      this.saved.set(result.state === 'CREATED' || result.state === 'ALREADY_LINKED');
      this.notice.set({ type: this.saved() ? 'success' : 'warning', text: this.saved() ? 'Vínculo confirmado.' : 'El vínculo no está disponible.' });
    } catch { this.step.set('UNCERTAIN'); this.snapshot.set(null); this.notice.set({ type: 'warning', text: 'No se confirmó el guardado. Consulta el estado antes de repetir.' }); }
    finally { this.busy.set(false); }
  }
  close() { ++this.generation; this.active.set(false); this.busy.set(false); this.saved.set(false); this.notice.set(null); this.options.set([]); this.snapshot.set(null); this.selected.set({ COMPANY: null, APPLICATION: null, USER: null }); }
}
