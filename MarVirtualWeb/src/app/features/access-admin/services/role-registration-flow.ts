import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { RoleRegistrationField, RoleRegistrationSnapshot, roleRegistrationSnapshot } from '../models/role-registration.models';
import { RoleRegistrationApiService } from './role-registration-api.service';

export class RoleRegistrationFlow {
  readonly snapshot = signal<RoleRegistrationSnapshot | null>(null);
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly captureUncertain = signal(false);
  readonly notice = signal<string | null>(null);
  readonly canConfirm = () => { const s = this.snapshot(); return !!s && !this.busy() && !this.uncertain() && s.status === 'PENDING' && s.currentStep === 'REVIEW' && s.canConfirm; };
  constructor(private readonly api: RoleRegistrationApiService) {}

  async open(id: string): Promise<RoleRegistrationSnapshot | null> {
    if (this.busy()) return null;
    this.busy.set(true); this.notice.set(null);
    try { return this.apply(await this.api.open(id)); }
    catch { this.notice.set('No fue posible abrir el alta del rol. No se creó ningún rol.'); return null; }
    finally { this.busy.set(false); }
  }
  async capture(field: RoleRegistrationField, value: string | null): Promise<RoleRegistrationSnapshot | null> {
    const s = this.snapshot();
    if (!s || this.busy() || this.uncertain() || this.captureUncertain() || s.status !== 'PENDING' || s.revision === null) return null;
    this.busy.set(true); this.notice.set(null);
    try { const result = this.apply(await this.api.capture(s, field, value)); this.captureUncertain.set(false); return result; }
    catch (error) {
      const body = error instanceof HttpErrorResponse ? error.error : null;
      const recovered = roleRegistrationSnapshot(body?.snapshot);
      if (recovered) { this.captureUncertain.set(false); return this.apply(recovered); }
      try {
        const latest = this.apply(await this.api.view(s));
        if (latest) { this.captureUncertain.set(false); this.notice.set(latest.revision !== s.revision || latest.currentStep !== s.currentStep ? latest.message : 'El servidor no avanzó el dato. Corrígelo o envíalo de nuevo.'); return latest; }
      } catch { /* Se conserva la acción explícita de recuperación. */ }
      this.captureUncertain.set(true); this.notice.set('No se confirmó el dato. Consulta el estado de la captura antes de volver a enviarlo.'); return null;
    } finally { this.busy.set(false); }
  }
  async view(): Promise<RoleRegistrationSnapshot | null> {
    const s = this.snapshot(); if (!s || this.busy()) return null;
    this.busy.set(true); try { const result = this.apply(await this.api.view(s)); this.captureUncertain.set(false); return result; }
    catch { this.notice.set('No fue posible consultar la captura del rol.'); return null; }
    finally { this.busy.set(false); }
  }
  async confirm(): Promise<RoleRegistrationSnapshot | null> {
    const s = this.snapshot(); if (!s || !this.canConfirm()) return null;
    this.busy.set(true); this.notice.set('Guardando rol…');
    try { const result = this.apply(await this.api.confirm(s)); this.uncertain.set(false); return result; }
    catch (error) {
      const recovered = roleRegistrationSnapshot(error instanceof HttpErrorResponse ? error.error?.snapshot : null);
      if (recovered) { this.uncertain.set(false); return this.apply(recovered); }
      this.uncertain.set(true); this.notice.set('No se conoce el resultado del guardado. Verifica el estado antes de reintentar.'); return null;
    } finally { this.busy.set(false); }
  }
  async status(): Promise<RoleRegistrationSnapshot | null> {
    const s = this.snapshot(); if (!s || this.busy()) return null;
    this.busy.set(true); try { const result = this.apply(await this.api.status(s.operationId)); this.uncertain.set(false); this.captureUncertain.set(false); return result; }
    catch { this.notice.set('No fue posible verificar el estado. Conserva esta captura y vuelve a consultarla.'); return null; }
    finally { this.busy.set(false); }
  }
  async cancel(): Promise<RoleRegistrationSnapshot | null> {
    let s = this.snapshot(); if (!s || this.busy()) return null;
    if (this.uncertain()) { s = await this.status(); if (!s || s.status === 'COMMITTED' || s.status === 'CANCELLED' || s.status === 'EXPIRED') return s; }
    this.busy.set(true); try { return this.apply(await this.api.cancel(s)); }
    catch { this.notice.set('No se confirmó la cancelación. El contexto permanece abierto.'); return null; }
    finally { this.busy.set(false); }
  }
  reset(): void { this.snapshot.set(null); this.busy.set(false); this.uncertain.set(false); this.captureUncertain.set(false); this.notice.set(null); }
  private apply(value: unknown): RoleRegistrationSnapshot | null {
    const parsed = roleRegistrationSnapshot(value);
    if (!parsed || (this.snapshot() && parsed.operationId !== this.snapshot()?.operationId)) { this.notice.set('El servidor devolvió un estado de rol inválido.'); return null; }
    this.snapshot.set(parsed); this.notice.set(parsed.message || null); return parsed;
  }
}
