import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { UserRegistrationField, UserRegistrationSnapshot, userRegistrationSnapshot } from '../models/user-registration.models';
import { UserRegistrationApiService } from './user-registration-api.service';
import { userRegistrationErrorMessage } from './user-registration-error-message';

export class UserRegistrationFlow {
  readonly snapshot = signal<UserRegistrationSnapshot | null>(null);
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly captureUncertain = signal(false);
  readonly confirmRejected = signal(false);
  readonly notice = signal<string | null>(null);
  readonly canConfirm = () => { const s = this.snapshot(); return !!s && !this.busy() && !this.uncertain() && !this.confirmRejected() && s.status === 'PENDING' && s.currentStep === 'REVIEW' && s.canConfirm; };
  constructor(private readonly api: UserRegistrationApiService) {}

  async open(id: string): Promise<UserRegistrationSnapshot | null> {
    if (this.busy()) return null;
    this.busy.set(true); this.notice.set(null);
    try { return this.apply(await this.api.open(id)); }
    catch { this.notice.set('No fue posible abrir el alta del usuario. No se creó ninguna cuenta.'); return null; }
    finally { this.busy.set(false); }
  }
  async capture(field: UserRegistrationField, value: string): Promise<UserRegistrationSnapshot | null> {
    const s = this.snapshot();
    if (!s || this.busy() || this.uncertain() || this.captureUncertain() || s.status !== 'PENDING' || s.revision === null) return null;
    this.busy.set(true); this.notice.set(null);
    try { const result = this.apply(await this.api.capture(s, field, value)); this.captureUncertain.set(false); return result; }
    catch (error) {
      const recovered = userRegistrationSnapshot(error instanceof HttpErrorResponse ? error.error?.snapshot : null);
      if (recovered) { this.captureUncertain.set(false); return this.apply(recovered); }
      if (error instanceof HttpErrorResponse && error.status > 0 && error.status < 500) {
        this.captureUncertain.set(false); this.notice.set(userRegistrationErrorMessage(error, 'El servidor rechazó el dato. Corrígelo antes de continuar.', field)); return null;
      }
      try {
        const latest = this.apply(await this.api.view(s));
        if (latest && (latest.revision !== s.revision || latest.currentStep !== s.currentStep)) { this.captureUncertain.set(false); this.notice.set(latest.message); return latest; }
        if (latest) { this.captureUncertain.set(false); this.notice.set('El servidor no avanzó el dato. Corrígelo o envíalo de nuevo.'); return null; }
      } catch { /* La recuperación queda como acción explícita. */ }
      this.captureUncertain.set(true); this.notice.set('No se confirmó el dato. Consulta el estado de la captura antes de volver a enviarlo.'); return null;
    } finally { this.busy.set(false); }
  }
  async confirm(password: string | null): Promise<UserRegistrationSnapshot | null> {
    const s = this.snapshot(); if (!s || !this.canConfirm()) return null;
    this.busy.set(true); this.notice.set('Guardando usuario…');
    try { const result = this.apply(await this.api.confirm(s, password)); this.uncertain.set(false); return result; }
    catch (error) {
      const recovered = userRegistrationSnapshot(error instanceof HttpErrorResponse ? error.error?.snapshot : null);
      if (recovered) { this.uncertain.set(false); return this.apply(recovered); }
      if (error instanceof HttpErrorResponse && error.status > 0 && error.status < 500) {
        this.uncertain.set(false);
        this.confirmRejected.set(true);
        this.notice.set(userRegistrationErrorMessage(error, 'El servidor rechazó el guardado. Revisa y corrige los datos antes de Guardar.'));
        return null;
      }
      this.uncertain.set(true); this.notice.set('No se conoce el resultado del guardado. Verifica el estado antes de reintentar.'); return null;
    } finally { this.busy.set(false); }
  }
  async view(): Promise<UserRegistrationSnapshot | null> {
    const s = this.snapshot(); if (!s || this.busy()) return null;
    this.busy.set(true); try { const result = this.apply(await this.api.view(s)); this.captureUncertain.set(false); return result; }
    catch { this.notice.set('No fue posible consultar la captura del usuario.'); return null; }
    finally { this.busy.set(false); }
  }
  async status(): Promise<UserRegistrationSnapshot | null> {
    const s = this.snapshot(); if (!s || this.busy()) return null;
    this.busy.set(true); try { const result = this.apply(await this.api.status(s.operationId)); this.uncertain.set(false); this.captureUncertain.set(false); return result; }
    catch { this.notice.set('No fue posible verificar el estado. Conserva esta captura y vuelve a consultarla.'); return null; }
    finally { this.busy.set(false); }
  }
  async cancel(): Promise<UserRegistrationSnapshot | null> {
    let s = this.snapshot(); if (!s || this.busy()) return null;
    if (this.uncertain()) { s = await this.status(); if (!s || ['COMMITTED', 'CANCELLED', 'EXPIRED'].includes(s.status)) return s; }
    this.busy.set(true); try { return this.apply(await this.api.cancel(s)); }
    catch { this.notice.set('No se confirmó la cancelación. El contexto permanece abierto.'); return null; }
    finally { this.busy.set(false); }
  }
  allowConfirm(): void { this.confirmRejected.set(false); }
  reset(): void { this.snapshot.set(null); this.busy.set(false); this.uncertain.set(false); this.captureUncertain.set(false); this.confirmRejected.set(false); this.notice.set(null); }
  private apply(value: unknown): UserRegistrationSnapshot | null {
    const parsed = userRegistrationSnapshot(value);
    if (!parsed || (this.snapshot() && parsed.operationId !== this.snapshot()?.operationId)) { this.notice.set('El servidor devolvió un estado de usuario inválido.'); return null; }
    this.snapshot.set(parsed); this.confirmRejected.set(false); this.notice.set(parsed.message || null); return parsed;
  }
}
