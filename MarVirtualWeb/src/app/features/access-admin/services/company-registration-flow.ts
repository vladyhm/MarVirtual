import { HttpErrorResponse } from '@angular/common/http';
import { computed, signal } from '@angular/core';
import {
  CompanyRegistrationActionRequest,
  CompanyRegistrationCaptureRequest,
  CompanyRegistrationChatMetadata,
  CompanyRegistrationSnapshot,
  companyRegistrationSnapshot,
} from '../models/company-registration.models';
import { AccessAdminChatService } from './access-admin-chat.service';

export const COMPANY_REGISTRATION_COMMAND = 'Dar de alta una compañía';

/** Per-page capabilities live only in memory; server remains the state authority. */
export class CompanyRegistrationFlow {
  readonly snapshot = signal<CompanyRegistrationSnapshot | null>(null);
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly summaryCurrent = signal(false);
  readonly expired = signal(false);
  readonly notice = signal<string | null>(null);
  readonly captureUncertain = signal(false);
  readonly cancelledTemporary = signal(false);
  readonly canConfirm = computed(() => {
    const state = this.snapshot();
    return !!state?.canConfirm && state.state === 'READY' && this.summaryCurrent() &&
      !this.busy() && !this.expired();
  });
  readonly canReject = computed(() => !!this.snapshot()?.canReject && !this.busy() && !this.expired());

  private nonce: string = crypto.randomUUID();
  private conversationId: string | null = null;
  private epoch = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private pendingMessage: { question: string; metadata: CompanyRegistrationChatMetadata } | null = null;
  private pendingCapture: CompanyRegistrationCaptureRequest | null = null;
  private cancelRequestId: string | null = null;
  private acceptance: CompanyRegistrationActionRequest | null = null;
  private draftInvalidated = false;

  constructor(private readonly api: AccessAdminChatService) {}

  reset(conversationId: string | null = null, clientViewNonce?: string): void {
    this.epoch++;
    this.nonce = clientViewNonce ?? crypto.randomUUID();
    this.conversationId = conversationId;
    this.pendingMessage = null;
    this.pendingCapture = null;
    this.cancelRequestId = null;
    this.acceptance = null;
    this.draftInvalidated = false;
    this.snapshot.set(null);
    this.summaryCurrent.set(false);
    this.expired.set(false);
    this.uncertain.set(false);
    this.captureUncertain.set(false);
    this.cancelledTemporary.set(false);
    this.busy.set(false);
    this.notice.set(null);
    if (this.timer) clearTimeout(this.timer);
  }

  async open(conversationId: string, clientViewNonce?: string): Promise<void> {
    this.reset(conversationId, clientViewNonce);
    const epoch = this.epoch;
    const response = await this.api.openCompanyRegistrationView({ conversationId, clientViewNonce: this.nonce });
    if (epoch !== this.epoch) return;
    this.apply(response, conversationId);
  }

  async capture(field: 'name' | 'code', value: string): Promise<CompanyRegistrationSnapshot | null> {
    if (this.busy()) return null;
    const state = this.snapshot();
    if (!state || !state.isCurrent || this.expired()) return null;
    const isBeginning = !state.operationId;
    if (isBeginning && (field !== 'name' || state.revision !== null)) return null;
    if (!isBeginning && (!state.operationId || state.revision === null)) return null;

    let request = this.pendingCapture;
    if (request) {
      const matches = request.field === field && request.value === value &&
        request.operationId === (state.operationId ?? undefined) &&
        request.revision === (state.operationId ? state.revision ?? undefined : undefined);
      if (!matches) {
        this.notice.set('Hay una captura sin respuesta. Reintenta ese mismo dato antes de editarlo.');
        return null;
      }
      if (this.captureUncertain()) {
        this.busy.set(true);
        try {
          if (request.operationId) {
            const recovered = await this.api.companyRegistrationStatus({
              conversationId: request.conversationId,
              viewId: request.viewId,
              operationId: request.operationId,
            });
            const current = this.apply(recovered, request.conversationId, request.operationId);
            if (!current) return null;
            if (current[field] === request.value) {
              this.pendingCapture = null;
              this.captureUncertain.set(false);
              this.draftInvalidated = false;
              this.summaryCurrent.set(current.state === 'READY');
              this.notice.set(current.message || null);
              return current;
            }
            if (current.operationId !== (request.operationId ?? null) ||
                current.revision !== (request.revision ?? null)) {
              this.pendingCapture = null;
              this.captureUncertain.set(false);
              this.draftInvalidated = false;
              this.summaryCurrent.set(current.state === 'READY');
              this.notice.set('La propuesta cambió. Revisa el resumen vigente antes de continuar.');
              return current;
            }
          }
        } catch {
          this.notice.set('No se pudo verificar la captura. Reintenta el mismo dato; no se envió automáticamente.');
          return null;
        } finally {
          this.busy.set(false);
        }
      }
    } else {
      request = state.operationId && state.revision !== null
        ? {
          conversationId: state.conversationId,
          clientViewNonce: this.nonce,
          clientRequestId: crypto.randomUUID(),
          viewId: state.viewId,
          operationId: state.operationId,
          revision: state.revision,
          field,
          value,
        }
        : {
          conversationId: state.conversationId,
          clientViewNonce: this.nonce,
          clientRequestId: crypto.randomUUID(),
          viewId: state.viewId,
          field: 'name',
          value,
        };
      this.pendingCapture = request;
    }
    if (!request) return null;

    this.acceptance = null;
    this.summaryCurrent.set(false);
    this.draftInvalidated = true;
    this.busy.set(true);
    this.notice.set('Validando el dato…');
    const epoch = this.epoch;
    try {
      const response = await this.api.captureCompanyRegistration(request);
      if (epoch !== this.epoch) return null;
      const captured = this.apply(response, request.conversationId, request.operationId);
      this.pendingCapture = null;
      this.captureUncertain.set(false);
      this.draftInvalidated = false;
      if (captured) this.summaryCurrent.set(captured.state === 'READY');
      return captured;
    } catch (error) {
      if (epoch !== this.epoch) return null;
      const body = error instanceof HttpErrorResponse ? error.error : null;
      const payload = body?.snapshot ?? body?.companyRegistration;
      if (payload) {
        const rejected = this.apply(payload, request.conversationId, request.operationId);
        this.pendingCapture = null;
        this.captureUncertain.set(false);
        this.draftInvalidated = false;
        this.notice.set(typeof body?.message === 'string' ? body.message : this.notice());
        return rejected;
      }
      if (error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403)) {
        this.pendingCapture = null;
        this.captureUncertain.set(false);
        this.revokeCapabilities();
        this.notice.set(typeof body?.message === 'string' ? body.message : 'La sesión ya no tiene acceso al chat.');
        return null;
      }
      this.captureUncertain.set(true);
      this.notice.set('No se confirmó la respuesta de captura. Reintenta el mismo dato para verificarlo; no se reenvió automáticamente.');
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  async retryCapture(): Promise<CompanyRegistrationSnapshot | null> {
    const request = this.pendingCapture;
    if (!request || !this.captureUncertain()) return null;
    return this.capture(request.field, request.value);
  }

  async cancel(): Promise<CompanyRegistrationSnapshot | null> {
    if (this.busy()) return null;
    if (this.captureUncertain() && this.pendingCapture) {
      const pending = this.pendingCapture;
      this.busy.set(true);
      try {
        const recovered = pending.operationId
          ? await this.api.companyRegistrationStatus({
            conversationId: pending.conversationId, viewId: pending.viewId, operationId: pending.operationId,
          })
          : await this.api.openCompanyRegistrationView({
            conversationId: pending.conversationId, clientViewNonce: pending.clientViewNonce,
          });
        const current = this.apply(recovered, pending.conversationId, pending.operationId);
        if (!current) return null;
        this.pendingCapture = null;
        this.captureUncertain.set(false);
        this.draftInvalidated = false;
      } catch {
        this.notice.set('No se pudo verificar el estado de la captura. La pantalla sigue abierta para evitar una cancelación incierta.');
        return null;
      } finally {
        this.busy.set(false);
      }
    }
    const state = this.snapshot();
    if (!state) return null;
    if (state.state === 'COMMITTED' || state.state === 'CANCELLED') return state;
    if (!state.operationId) {
      this.pendingCapture = null;
      this.pendingMessage = null;
      this.acceptance = null;
      this.draftInvalidated = false;
      this.captureUncertain.set(false);
      this.summaryCurrent.set(false);
      return state;
    }
    this.cancelRequestId ??= crypto.randomUUID();
    this.busy.set(true);
    const epoch = this.epoch;
    try {
      const result = await this.api.cancelGuidedConversation(state.conversationId, this.cancelRequestId);
      if (epoch !== this.epoch) return null;
      this.cancelledTemporary.set(result.state === 'CANCELLED_AND_DELETED');
      const cancelled = { ...state, state: 'CANCELLED' as const, canConfirm: false, canReject: false,
        message: 'Se canceló el alta.' };
      this.snapshot.set(cancelled);
      this.summaryCurrent.set(false);
      this.notice.set(cancelled.message);
      this.pendingCapture = null;
      this.pendingMessage = null;
      this.acceptance = null;
      this.draftInvalidated = false;
      this.captureUncertain.set(false);
      return cancelled;
    } catch (error) {
      if (epoch === this.epoch) {
        const body = error instanceof HttpErrorResponse ? error.error : null;
        const payload = body?.snapshot ?? body?.companyRegistration;
        if (payload) {
          const recovered = this.apply(payload, state.conversationId, state.operationId);
          if (recovered?.state === 'COMMITTED') return recovered;
        }
        this.notice.set(body?.code === 'ALREADY_COMMITTED'
          ? 'El alta ya se guardó. Verifica el estado antes de salir.'
          : 'No se confirmó la cancelación. El contexto permanece abierto.');
      }
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  invalidateSummaryForEdit(): void {
    this.acceptance = null;
    this.draftInvalidated = true;
    this.summaryCurrent.set(false);
    this.notice.set('Actualiza el dato para presentar un resumen nuevo antes de confirmar.');
  }

  isCapture(question: string): boolean {
    return question === COMPANY_REGISTRATION_COMMAND || /^\s*(?:c[oó]digo|nombre)\s*:/iu.test(question);
  }

  draftChanged(question: string): void {
    if (this.isCapture(question) && this.snapshot()?.state === 'READY') {
      this.draftInvalidated = true;
      this.summaryCurrent.set(false);
      this.notice.set('Los datos cambiaron. Envíalos para obtener un resumen nuevo antes de aceptar.');
    }
  }

  async metadata(question: string, conversationId: string | null): Promise<CompanyRegistrationChatMetadata | undefined> {
    const starting = question === COMPANY_REGISTRATION_COMMAND;
    if (!starting && !(this.isCapture(question) && this.snapshot()?.operationId)) return undefined;
    if (this.conversationId !== conversationId) this.reset(conversationId);
    if (this.pendingMessage?.question === question) return this.pendingMessage.metadata;
    if (conversationId && !this.snapshot()) await this.open(conversationId);
    const state = this.snapshot();
    const metadata: CompanyRegistrationChatMetadata = {
      version: 1,
      clientViewNonce: this.nonce,
      clientRequestId: crypto.randomUUID(),
      ...(state ? { viewId: state.viewId } : {}),
      ...(!starting && state?.operationId && state.revision !== null
        ? { operationId: state.operationId, revision: state.revision } : {}),
    };
    this.summaryCurrent.set(false);
    this.acceptance = null;
    this.draftInvalidated = false;
    this.pendingMessage = { question, metadata };
    return metadata;
  }

  chatReceived(value: unknown, conversationId: string): CompanyRegistrationSnapshot | null {
    this.draftInvalidated = false;
    const state = this.apply(value, conversationId, this.pendingMessage?.metadata.operationId);
    this.pendingMessage = null;
    return state;
  }

  chatFailed(error: unknown): CompanyRegistrationSnapshot | null {
    const body = error instanceof HttpErrorResponse ? error.error : null;
    const snapshot = body?.snapshot ?? body?.companyRegistration;
    if (snapshot) {
      const processed = this.apply(snapshot, this.conversationId);
      if (processed) this.pendingMessage = null;
      return processed;
    }
    this.summaryCurrent.set(false);
    return null;
  }

  async confirm(rendered?: CompanyRegistrationActionRequest): Promise<CompanyRegistrationSnapshot | null> {
    if (this.busy()) return null;
    const state = this.snapshot();
    if (!state || (!this.canConfirm() && !this.uncertain())) return null;
    if (rendered && !this.matchesRendered(state, rendered)) return null;
    const request = this.acceptance ?? this.actionRequest(state);
    if (!request) return null;
    this.acceptance = request;
    this.busy.set(true);
    this.notice.set('Guardando compañía…');
    const epoch = this.epoch;
    try {
      if (this.uncertain()) {
        const recovered = await this.api.companyRegistrationStatus(this.statusRequest(request));
        if (epoch !== this.epoch) return null;
        const status = this.apply(recovered, request.conversationId, request.operationId);
        if (!status || status.state !== 'READY') return status;
        if (status.revision !== request.revision) {
          this.acceptance = null;
          this.notice.set('El resumen cambió. Revisa los datos y confirma el resumen nuevo.');
          return status;
        }
      }
      const response = await this.api.confirmCompanyRegistration(request);
      if (epoch !== this.epoch) return null;
      const confirmed = this.apply(response, request.conversationId, request.operationId);
      if (!confirmed) this.uncertain.set(true);
      return confirmed;
    } catch (error) {
      if (epoch !== this.epoch) return null;
      this.chatFailed(error);
      if (error instanceof HttpErrorResponse && [400, 401, 403, 404, 409, 422].includes(error.status)) {
        this.acceptance = null;
        this.uncertain.set(false);
        this.notice.set(typeof error.error?.message === 'string'
          ? error.error.message : 'El servidor rechazó la aceptación. Revisa la propuesta antes de continuar.');
        if (error.status === 401 || error.status === 403) this.revokeCapabilities();
        return this.snapshot();
      }
      this.uncertain.set(true);
      const failureNotice = error instanceof HttpErrorResponse && error.error?.code === 'PERSISTENCE_UNAVAILABLE'
        ? 'El servicio de guardado no está disponible. No se confirmó el alta. Puedes reintentar la misma operación.'
        : 'No se pudo confirmar el resultado del guardado. Al reintentar se comprobará la misma operación.';
      this.notice.set(failureNotice);
      // Status cannot create a company. Preserve the exact acceptance identity on all failures.
      try {
        const response = await this.api.companyRegistrationStatus(this.statusRequest(request));
        if (epoch !== this.epoch) return null;
        const recovered = this.apply(response, request.conversationId, request.operationId);
        // A current pending summary restores its controls, not the failed save's result.
        // Keep the reason visible; terminal/protocol/expiry notices remain authoritative.
        if (recovered?.state === 'READY' && !this.expired()) this.notice.set(failureNotice);
        return recovered;
      } catch {
        return null;
      }
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  async reject(rendered?: CompanyRegistrationActionRequest): Promise<CompanyRegistrationSnapshot | null> {
    if (!this.canReject() || this.busy()) return null;
    const state = this.snapshot()!;
    if (rendered && !this.matchesRendered(state, rendered)) return null;
    const request = this.actionRequest(state);
    if (!request) return null;
    this.busy.set(true);
    const epoch = this.epoch;
    try {
      const response = await this.api.rejectCompanyRegistration(request);
      return epoch === this.epoch ? this.apply(response, request.conversationId, request.operationId) : null;
    } catch (error) {
      if (epoch === this.epoch) {
        const current = this.chatFailed(error);
        if (current?.state === 'COMMITTED' || current?.state === 'CANCELLED') return current;
        this.notice.set(error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message : 'No se pudo confirmar la cancelación. No se mostrará como cancelada sin respuesta del servidor.');
        return current;
      }
      return null;
    } finally {
      if (epoch === this.epoch) this.busy.set(false);
    }
  }

  private apply(value: unknown, conversationId: string | null, operationId?: string): CompanyRegistrationSnapshot | null {
    const state = companyRegistrationSnapshot(value);
    const expectedView = this.snapshot()?.viewId;
    if (!state || (conversationId && state.conversationId !== conversationId) ||
        (expectedView && state.viewId !== expectedView) || (operationId && state.operationId !== operationId)) {
      this.summaryCurrent.set(false);
      this.notice.set('La respuesta del alta no corresponde a la propuesta vigente. No se confirmó ningún guardado.');
      return null;
    }
    this.conversationId = state.conversationId;
    this.snapshot.set(state);
    if (this.acceptance && state.revision !== this.acceptance.revision) this.acceptance = null;
    this.summaryCurrent.set(state.state === 'READY' && !this.draftInvalidated);
    this.uncertain.set(false);
    this.notice.set(state.state === 'COMMITTED' || state.state === 'CANCELLED' ? null : state.message || null);
    this.expired.set(state.state === 'EXPIRED');
    if (this.timer) clearTimeout(this.timer);
    if (state.expiresAtUtc && (state.state === 'CAPTURING' || state.state === 'READY')) {
      const remaining = Date.parse(state.expiresAtUtc) - Date.now();
      if (remaining <= 0) this.expire();
      else this.timer = setTimeout(() => this.expire(), Math.min(remaining, 2_147_000_000));
    }
    return state;
  }

  private expire(): void {
    this.expired.set(true);
    this.summaryCurrent.set(false);
    this.notice.set('La propuesta venció. Inicia otra alta para revisar y confirmar un resumen nuevo.');
  }

  private revokeCapabilities(): void {
    const state = this.snapshot();
    if (state) this.snapshot.set({ ...state, canConfirm: false, canReject: false });
    this.summaryCurrent.set(false);
  }

  private matchesRendered(state: CompanyRegistrationSnapshot, rendered: CompanyRegistrationActionRequest): boolean {
    const same = state.conversationId === rendered.conversationId && state.viewId === rendered.viewId &&
      state.operationId === rendered.operationId && state.revision === rendered.revision;
    if (!same) this.notice.set('Ese resumen ya no está vigente. Revisa el resumen actual antes de confirmar.');
    return same;
  }

  private actionRequest(state: CompanyRegistrationSnapshot): CompanyRegistrationActionRequest | null {
    if (!state.operationId || state.revision === null) return null;
    return { conversationId: state.conversationId, viewId: state.viewId, operationId: state.operationId, revision: state.revision };
  }

  private statusRequest(request: CompanyRegistrationActionRequest) {
    return { conversationId: request.conversationId, viewId: request.viewId, operationId: request.operationId };
  }
}
