import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import {
  ScreenRegistrationField,
  ScreenRegistrationSnapshot,
  screenRegistrationSnapshot,
} from '../models/screen-registration.models';
import { ScreenRegistrationApiService } from './screen-registration-api.service';

export class ScreenRegistrationFlow {
  readonly snapshot = signal<ScreenRegistrationSnapshot | null>(null);
  readonly busy = signal(false);
  readonly notice = signal<string | null>(null);
  readonly uncertain = signal(false);
  readonly captureUncertain = signal(false);
  readonly canConfirm = () => {
    const current = this.snapshot();
    return !!current && !this.busy() && !this.uncertain() && current.status === 'PENDING' &&
      current.currentStep === 'REVIEW' && current.canConfirm;
  };

  constructor(private readonly api: ScreenRegistrationApiService) {}

  async open(creationRequestId: string): Promise<ScreenRegistrationSnapshot | null> {
    if (this.busy()) return null;
    this.busy.set(true);
    this.notice.set(null);
    try {
      return this.apply(await this.api.open(creationRequestId));
    } catch {
      this.notice.set('No fue posible abrir el alta de pantalla. No se creó una pantalla.');
      return null;
    } finally {
      this.busy.set(false);
    }
  }

  async view(): Promise<ScreenRegistrationSnapshot | null> {
    const current = this.snapshot();
    if (!current || this.busy()) return null;
    this.busy.set(true);
    try {
      const result = this.apply(await this.api.view(current.conversationId, current.viewId, current.operationId));
      if (result) this.captureUncertain.set(false);
      return result;
    } catch {
      this.notice.set('No fue posible consultar la captura de pantalla.');
      return null;
    } finally {
      this.busy.set(false);
    }
  }

  async capture(field: ScreenRegistrationField, value: string | null): Promise<ScreenRegistrationSnapshot | null> {
    const current = this.snapshot();
    if (!current || this.busy() || this.uncertain() || this.captureUncertain() || current.status !== 'PENDING' ||
        current.revision === null || current.currentStep === null) return null;
    this.busy.set(true);
    this.notice.set(null);
    try {
      const result = this.apply(await this.api.capture(current, field, value));
      if (result) this.captureUncertain.set(false);
      return result;
    } catch (error) {
      const recovered = screenRegistrationSnapshot(error instanceof HttpErrorResponse ? error.error?.snapshot : null);
      if (recovered) {
        this.captureUncertain.set(false);
        return this.apply(recovered);
      }

      // Capture may have reached the server even when its response was lost.
      // Reconcile once through the existing read-only view endpoint before
      // leaving the user blocked or permitting another Capture.
      try {
        const latest = this.apply(await this.api.view(current.conversationId, current.viewId, current.operationId));
        if (latest) {
          this.captureUncertain.set(false);
          this.notice.set(latest.revision !== current.revision || latest.currentStep !== current.currentStep
            ? latest.message
            : 'El servidor no avanzó el dato. Puedes corregirlo o volver a enviarlo.');
          return latest;
        }
      } catch {
        // Keep the existing explicit recovery action when the read also fails.
      }

      this.captureUncertain.set(true);
      this.notice.set('No se confirmó el dato. Consulta el estado de la captura antes de volver a enviarlo.');
      return null;
    } finally {
      this.busy.set(false);
    }
  }

  async confirm(): Promise<ScreenRegistrationSnapshot | null> {
    const current = this.snapshot();
    if (!current || !this.canConfirm()) return null;
    this.busy.set(true);
    this.notice.set('Guardando pantalla…');
    try {
      const result = await this.api.confirm(current);
      this.uncertain.set(false);
      return this.apply(result);
    } catch (error) {
      const recovered = screenRegistrationSnapshot(error instanceof HttpErrorResponse ? error.error?.snapshot : null);
      if (recovered) {
        this.uncertain.set(false);
        this.notice.set(recovered.message);
        return this.apply(recovered);
      }
      this.uncertain.set(true);
      this.notice.set('No se conoce el resultado del guardado. Verifica el estado antes de reintentar.');
      return null;
    } finally {
      this.busy.set(false);
    }
  }

  async recoverStatus(): Promise<ScreenRegistrationSnapshot | null> {
    const current = this.snapshot();
    if (!current || this.busy()) return null;
    this.busy.set(true);
    try {
      const result = await this.api.status(current.operationId);
      this.uncertain.set(false);
      this.captureUncertain.set(false);
      return this.apply(result);
    } catch {
      this.notice.set('No fue posible verificar el estado. Conserva el contexto y vuelve a consultarlo.');
      return null;
    } finally {
      this.busy.set(false);
    }
  }

  async cancel(): Promise<'CANCELLED' | 'EXPIRED' | 'ALREADY_COMMITTED' | 'BLOCKED' | null> {
    let current = this.snapshot();
    if (!current || this.busy()) return null;
    if (this.uncertain()) {
      current = await this.recoverStatus();
      if (!current) return 'BLOCKED';
      if (current.status === 'COMMITTED') return 'ALREADY_COMMITTED';
      if (current.status === 'CANCELLED') return 'CANCELLED';
      if (current.status === 'EXPIRED') return 'EXPIRED';
    }
    this.busy.set(true);
    try {
      const result = await this.api.cancel(current);
      if (result.status !== 'CANCELLED') {
        if (result.status === 'COMMITTED') return 'ALREADY_COMMITTED';
        if (result.status === 'EXPIRED') { this.apply(result); return 'EXPIRED'; }
        return 'BLOCKED';
      }
      this.apply(result);
      return 'CANCELLED';
    } catch {
      this.notice.set('No se confirmó la cancelación; el contexto permanece abierto.');
      return 'BLOCKED';
    } finally {
      this.busy.set(false);
    }
  }

  reset(): void {
    this.snapshot.set(null);
    this.busy.set(false);
    this.notice.set(null);
    this.uncertain.set(false);
    this.captureUncertain.set(false);
  }

  private apply(value: unknown): ScreenRegistrationSnapshot | null {
    const parsed = screenRegistrationSnapshot(value);
    const previous = this.snapshot();
    const result = parsed?.status === 'COMMITTED' && previous?.operationId === parsed.operationId
      ? {
        ...parsed,
        targetApplicationId: parsed.targetApplicationId ?? previous.targetApplicationId,
        code: parsed.code ?? previous.code,
        route: parsed.route ?? previous.route,
        title: parsed.title ?? previous.title,
        sortOrder: parsed.sortOrder ?? previous.sortOrder,
      }
      : parsed;
    if (!result || (this.snapshot() && result.operationId !== this.snapshot()?.operationId)) {
      this.notice.set('El servidor devolvió un estado de pantalla inválido.');
      return null;
    }
    this.snapshot.set(result);
    this.notice.set(result.message || null);
    return result;
  }
}
