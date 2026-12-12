import { HttpErrorResponse } from '@angular/common/http';
import { computed, signal } from '@angular/core';
import {
  CompanyRegistrationActionRequest,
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
  readonly canConfirm = computed(() => {
    const state = this.snapshot();
    return !!state?.canConfirm && state.state === 'READY' && this.summaryCurrent() &&
      !this.busy() && !this.expired();
  });
  readonly canReject = computed(() => !!this.snapshot()?.canReject && !this.busy() && !this.expired());

  private nonce = crypto.randomUUID();
  private conversationId: string | null = null;
  private epoch = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private pendingMessage: { question: string; metadata: CompanyRegistrationChatMetadata } | null = null;
  private acceptance: CompanyRegistrationActionRequest | null = null;
  private draftInvalidated = false;

  constructor(private readonly api: AccessAdminChatService) {}

  reset(conversationId: string | null = null): void {
    this.epoch++;
    this.nonce = crypto.randomUUID();
    this.conversationId = conversationId;
    this.pendingMessage = null;
    this.acceptance = null;
    this.draftInvalidated = false;
    this.snapshot.set(null);
    this.summaryCurrent.set(false);
    this.expired.set(false);
    this.uncertain.set(false);
    this.busy.set(false);
    this.notice.set(null);
    if (this.timer) clearTimeout(this.timer);
  }

  async open(conversationId: string): Promise<void> {
    this.reset(conversationId);
    const epoch = this.epoch;
    const response = await this.api.openCompanyRegistrationView({ conversationId, clientViewNonce: this.nonce });
    if (epoch !== this.epoch) return;
    this.apply(response, conversationId);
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
      this.notice.set('No se pudo confirmar el resultado del guardado. Al reintentar se comprobará la misma operación.');
      // Status cannot create a company. Preserve the exact acceptance identity on all failures.
      try {
        const response = await this.api.companyRegistrationStatus(this.statusRequest(request));
        if (epoch !== this.epoch) return null;
        return this.apply(response, request.conversationId, request.operationId);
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
