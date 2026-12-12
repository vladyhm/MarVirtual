import { HttpErrorResponse } from '@angular/common/http';
import { computed, signal } from '@angular/core';
import {
  ApplicationRegistrationActionRequest,
  ApplicationRegistrationCaptureRequest,
  ApplicationRegistrationSnapshot,
  ApplicationRegistrationStep,
  applicationRegistrationSnapshot,
  temporaryGuidedConversationResult,
} from '../models/application-registration.models';
import { ApplicationRegistrationApiService } from './application-registration-api.service';

type PendingCapture = ApplicationRegistrationCaptureRequest;

export class ApplicationRegistrationFlow {
  readonly snapshot = signal<ApplicationRegistrationSnapshot | null>(null);
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly captureUncertain = signal(false);
  readonly summaryCurrent = signal(false);
  readonly notice = signal<string | null>(null);
  readonly editingField = signal<'name' | 'code' | null>(null);
  readonly canConfirm = computed(() => {
    const state = this.snapshot();
    return state?.state === 'READY' && state.isCurrent && state.canConfirm &&
      this.summaryCurrent() && !this.busy() && !this.uncertain();
  });
  readonly activeStep = computed<ApplicationRegistrationStep>(() => {
    const state = this.snapshot();
    if (this.editingField()) return this.editingField()!;
    if (state?.state === 'READY' || state?.state === 'COMMITTED') return 'review';
    return state?.name ? 'code' : 'name';
  });

  private conversationId: string | null = null;
  private nonce = crypto.randomUUID();
  private epoch = 0;
  private pendingCapture: PendingCapture | null = null;
  private cancelRequestId: string | null = null;

  constructor(private readonly api: ApplicationRegistrationApiService) {}

  reset(conversationId: string | null = null): void {
    this.epoch++;
    this.conversationId = conversationId;
    this.nonce = crypto.randomUUID();
    this.pendingCapture = null;
    this.cancelRequestId = null;
    this.snapshot.set(null);
    this.busy.set(false);
    this.uncertain.set(false);
    this.captureUncertain.set(false);
    this.summaryCurrent.set(false);
    this.notice.set(null);
    this.editingField.set(null);
  }

  async open(conversationId: string): Promise<ApplicationRegistrationSnapshot | null> {
    this.reset(conversationId);
    const epoch = this.epoch;
    this.busy.set(true);
    try {
      const response = await this.api.openView({ conversationId, clientViewNonce: this.nonce });
      if (epoch !== this.epoch) return null;
      return this.apply(response);
    } catch {
      if (epoch === this.epoch) this.notice.set('No fue posible abrir la captura. El historial se conserva.');
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  initializeFromOpen(value: unknown): ApplicationRegistrationSnapshot | null {
    const opened = temporaryGuidedConversationResult(value);
    if (!opened || opened.flowKind !== 'APPLICATION_REGISTRATION' || !opened.panel.viewId || !opened.panel.isCurrent) {
      this.reset();
      this.notice.set('El servidor no devolvió el estado inicial de la captura de aplicación.');
      return null;
    }

    this.reset(opened.conversationId);
    const snapshot = applicationRegistrationSnapshot({
      version: 1,
      conversationId: opened.conversationId,
      viewId: opened.panel.viewId,
      operationId: opened.panel.operationId,
      revision: opened.panel.revision,
      state: opened.panel.state,
      name: opened.panel.name,
      code: opened.panel.code,
      errors: [],
      canConfirm: opened.panel.canConfirm,
      isCurrent: opened.panel.isCurrent,
      replayed: opened.replayed,
      message: opened.firstQuestion.text,
    });
    if (!snapshot) {
      this.reset();
      this.notice.set('El servidor devolvió un estado inicial inválido para la captura de aplicación.');
      return null;
    }
    this.snapshot.set(snapshot);
    this.summaryCurrent.set(snapshot.state === 'READY' && snapshot.isCurrent && snapshot.canConfirm);
    return snapshot;
  }

  async capture(field: 'name' | 'code', value: string): Promise<ApplicationRegistrationSnapshot | null> {
    const state = this.snapshot();
    if (this.busy() || !state || !state.isCurrent || this.uncertain() || this.captureUncertain()) return null;
    if (state.state === 'COMMITTED' || (state.state === 'READY' && this.editingField() !== field) ||
        (field === 'code' && !state.name)) return null;

    const request: PendingCapture = this.pendingCapture ?? {
      conversationId: state.conversationId,
      viewId: state.viewId,
      ...(state.operationId && state.revision !== null
        ? { operationId: state.operationId, revision: state.revision } : {}),
      clientRequestId: crypto.randomUUID(),
      field,
      value,
    };
    if (request.field !== field || request.value !== value) return null;
    this.pendingCapture = request;
    this.busy.set(true);
    this.summaryCurrent.set(false);
    this.notice.set('Guardando la respuesta…');
    const epoch = this.epoch;
    try {
      const response = await this.api.capture(request);
      if (epoch !== this.epoch) return null;
      const result = this.apply(response);
      this.pendingCapture = null;
      this.captureUncertain.set(false);
      this.notice.set(null);
      this.editingField.set(null);
      if (result?.state === 'READY') this.summaryCurrent.set(true);
      return result;
    } catch (error) {
      if (epoch !== this.epoch) return null;
      const body = error instanceof HttpErrorResponse ? error.error : null;
      const recovered = applicationRegistrationSnapshot(body?.snapshot);
      if (recovered) {
        this.pendingCapture = null;
        this.captureUncertain.set(false);
        if (body?.field === 'code' || recovered.errors.some((item) => item.field === 'code')) this.editingField.set('code');
        if (recovered.state === 'READY') this.summaryCurrent.set(true);
        this.notice.set(typeof body?.message === 'string' ? body.message : null);
        return this.apply(recovered);
      }
      this.captureUncertain.set(true);
      this.notice.set('No se confirmó la respuesta. Reintenta el mismo dato para recuperar el estado.');
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  async retryCapture(): Promise<ApplicationRegistrationSnapshot | null> {
    const request = this.pendingCapture;
    if (!request || !this.captureUncertain() || this.busy()) return null;
    this.captureUncertain.set(false);
    return this.capture(request.field, request.value);
  }

  edit(field: 'name' | 'code'): void {
    const state = this.snapshot();
    if (this.busy() || state?.state !== 'READY' || !state.isCurrent) return;
    this.editingField.set(field);
    this.summaryCurrent.set(false);
    this.notice.set(`Actualiza ${field === 'name' ? 'el nombre' : 'el código'} para revisar un resumen nuevo.`);
  }

  async confirm(): Promise<ApplicationRegistrationSnapshot | null> {
    const current = this.snapshot();
    if (this.busy() || !current?.operationId || current.revision === null || !this.canConfirm()) return null;
    const request: ApplicationRegistrationActionRequest = {
      conversationId: current.conversationId,
      viewId: current.viewId,
      operationId: current.operationId,
      revision: current.revision,
    };
    const epoch = this.epoch;
    this.busy.set(true);
    this.notice.set('Guardando aplicación…');
    try {
      const result = await this.api.confirm(request);
      if (epoch !== this.epoch) return null;
      this.uncertain.set(false);
      this.summaryCurrent.set(result.state === 'READY');
      this.notice.set(result.message);
      return this.apply(result);
    } catch (error) {
      if (epoch !== this.epoch) return null;
      const body = error instanceof HttpErrorResponse ? error.error : null;
      const recovered = applicationRegistrationSnapshot(body?.snapshot);
      if (recovered) {
        this.uncertain.set(false);
        this.summaryCurrent.set(recovered.state === 'READY');
        if (body?.field === 'code' || recovered.errors.some((item) => item.field === 'code')) this.editingField.set('code');
        this.notice.set(typeof body?.message === 'string' ? body.message : recovered.message);
        return this.apply(recovered);
      }
      this.uncertain.set(true);
      this.summaryCurrent.set(false);
      this.notice.set('No se conoce el resultado del guardado. Verifica el estado antes de reintentar.');
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  async recoverStatus(): Promise<ApplicationRegistrationSnapshot | null> {
    const current = this.snapshot();
    if (!current?.operationId || this.busy()) return null;
    const epoch = this.epoch;
    this.busy.set(true);
    try {
      const result = await this.api.status({
        conversationId: current.conversationId,
        viewId: current.viewId,
        operationId: current.operationId,
      });
      if (epoch !== this.epoch) return null;
      this.uncertain.set(false);
      this.summaryCurrent.set(result.state === 'READY');
      this.notice.set(result.message);
      return this.apply(result);
    } catch {
      if (epoch === this.epoch) this.notice.set('No fue posible consultar el estado. Conserva esta pantalla e inténtalo de nuevo.');
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  async cancel(): Promise<'CANCELLED_AND_DELETED' | 'CANCELLED_PRESERVED' | 'CANCELLED' | 'ALREADY_COMMITTED' | 'BLOCKED' | null> {
    if (!this.conversationId || this.busy()) return null;
    if (this.uncertain()) {
      const status = await this.recoverStatus();
      if (!status) return 'BLOCKED';
      if (status.state === 'CANCELLED') return 'CANCELLED';
      if (status.state === 'COMMITTED') return 'ALREADY_COMMITTED';
    }
    this.cancelRequestId ??= crypto.randomUUID();
    this.busy.set(true);
    const epoch = this.epoch;
    try {
      const result = await this.api.cancel(this.conversationId, this.cancelRequestId);
      if (epoch !== this.epoch) return null;
      this.snapshot.update((state) => state ? { ...state, state: 'CANCELLED', canConfirm: false } : state);
      this.summaryCurrent.set(false);
      this.notice.set('Se canceló el alta.');
      return result.state;
    } catch (error) {
      if (epoch === this.epoch) {
        if (error instanceof HttpErrorResponse && error.status === 409 && error.error?.code === 'ALREADY_COMMITTED') {
          this.uncertain.set(true);
          this.notice.set('El alta ya se guardó. Verifica el estado antes de salir.');
          return 'ALREADY_COMMITTED';
        }
        const recovered = applicationRegistrationSnapshot(error instanceof HttpErrorResponse ? error.error?.snapshot : null);
        if (recovered) this.apply(recovered);
        this.notice.set('No se confirmó la cancelación. El contexto permanece abierto.');
      }
      return 'BLOCKED';
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  private apply(value: unknown): ApplicationRegistrationSnapshot | null {
    const result = applicationRegistrationSnapshot(value);
    if (!result || (this.conversationId && result.conversationId !== this.conversationId)) {
      this.notice.set('El servidor devolvió un estado de captura inválido.');
      return null;
    }
    this.conversationId = result.conversationId;
    this.snapshot.set(result);
    if (result.state !== 'READY') this.summaryCurrent.set(false);
    return result;
  }
}
