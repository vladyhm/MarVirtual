import { Injectable, signal } from '@angular/core';

export type IntegrationRoute = 'chat' | 'view' | 'status' | 'confirm' | 'reject' | 'historyList' | 'historyOpen' | 'clearContext';
export type RequestedFilters = { applicationCode?: 'HINEBA' | 'TURNNO' | 'SPEC006CHAT68QA_APP_A'; companyCode?: string };
export interface IntegrationObservation {
  sequence: number;
  method: 'POST';
  route: IntegrationRoute;
  serverHttpStatus: number | null;
  clientHttpStatus: number | null;
  intent: string | null;
  agentCalls: number | null;
  requestedFilters: RequestedFilters | null;
  effectiveFilters: 'NO_DISPONIBLE';
  requestedFilterOrigin: 'explicit_public_pattern' | 'prior_synthetic_request' | 'NO_DISPONIBLE';
  publicQuestionMatched: boolean;
  phase: 'pending' | 'response' | 'error' | 'response_lost';
  fault: { claimed: boolean; committed200Observed: boolean; dropped: boolean };
}

const allowedIntents = new Set([
  'APPLICATION_USER', 'APPLICATION_SCREEN', 'APPLICATION_ROLE', 'COMPANY_APPLICATION', 'ROLE_USER', 'SCREEN_ROLE',
  'USER_VISIBLE_SCREENS', 'USER_DEVICE', 'COMPANY_SCREEN', 'COMPANY_ROLE', 'COMPANY_APPLICATION_USER',
  'ROLE_DESCRIPTION', 'COMPANY_REGISTRATION',
  'COMPANY', 'APPLICATION', 'SCREEN', 'ROLE', 'USER', 'DEVICE',
  'clarify', 'out_of_scope',
]);

export function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}

/** Only public approved query shapes are projected; arbitrary question text is never retained. */
export function publicRequestedFilters(body: unknown): { matched: boolean; filters: RequestedFilters | null } {
  const rawQuestion = record(body)?.['question'];
  if (typeof rawQuestion !== 'string' || rawQuestion.length > 2000) return { matched: false, filters: null };
  const question = rawQuestion.trim();
  const app = /^(?:dime|dame|muéstrame|muestrame|traime|busca|buscar|lista) las pantallas de (?:la aplicación )?(HINEBA|TURNNO)$/iu.exec(question);
  if (app) return { matched: true, filters: { applicationCode: app[1].toUpperCase() as 'HINEBA' | 'TURNNO' } };
  const roles = /^(?:busca|dame|muéstrame|muestrame|lista) los roles de (?:la aplicación )?(HINEBA|TURNNO)$/iu.exec(question);
  if (roles) return { matched: true, filters: { applicationCode: roles[1].toUpperCase() as 'HINEBA' | 'TURNNO' } };
  if (/^(?:Dame|Pásame|Traime) los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A$/iu.test(question)) {
    return { matched: true, filters: { applicationCode: 'SPEC006CHAT68QA_APP_A' } };
  }
  const company = /^(?:busca|buscar|encuentra|encontrar|dame|muestra|muéstrame) la (?:compañ[ií]a|compania|empresa) (?:con (?:el )?código )?S007_([0-9a-f]{32})_(NEW|HIST)$/iu.exec(question);
  if (company) return { matched: true, filters: { companyCode: `S007_${company[1].toUpperCase()}_${company[2].toUpperCase()}` } };
  if (/^(?:busca|buscar|dame|lista|muéstrame|muestrame) las (?:compañ[ií]as|companias|pantallas)$/iu.test(question)) {
    return { matched: true, filters: {} };
  }
  return { matched: false, filters: null };
}

export function observedRoute(method: string, url: string, origin: string): IntegrationRoute | null {
  if (method !== 'POST') return null;
  let parsed: URL;
  try { parsed = new URL(url, origin); } catch { return null; }
  if (parsed.origin !== origin || parsed.search || parsed.hash) return null;
  const pathname = parsed.pathname.replace(/^\/api\//iu, '/').toLowerCase();
  const routes: Record<string, IntegrationRoute> = {
    '/rag-marvirtual/chat': 'chat', '/rag-marvirtual/company-registration/v1/view': 'view',
    '/rag-marvirtual/company-registration/v1/status': 'status', '/rag-marvirtual/company-registration/v1/confirm': 'confirm',
    '/rag-marvirtual/company-registration/v1/reject': 'reject', '/rag-marvirtual/conversations/list': 'historyList',
    '/rag-marvirtual/conversations/open': 'historyOpen', '/rag-marvirtual/context/clear': 'clearContext',
  };
  return routes[pathname] ?? null;
}

export function isFreshOwnCommit(requestBody: unknown, responseBody: unknown): boolean {
  const request = record(requestBody); const response = record(responseBody);
  if (!request || !response || Object.keys(request).some(key => !['conversationId', 'viewId', 'operationId', 'revision'].includes(key))) return false;
  const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;
  return ['conversationId', 'viewId', 'operationId'].every(key =>
    typeof request[key] === 'string' && guid.test(request[key] as string) && request[key] === response[key]) &&
    Number.isInteger(request['revision']) && (request['revision'] as number) > 0 &&
    request['revision'] === response['revision'] && response['version'] === 1 &&
    response['state'] === 'COMMITTED' && response['replayed'] === false &&
    response['canConfirm'] === false && response['canReject'] === false;
}

@Injectable()
export class IntegrationProbe {
  readonly observations = signal<readonly IntegrationObservation[]>([]);
  readonly faultState = signal<'DISARMED' | 'ARMED' | 'CLAIMED' | 'DROPPED' | 'NOT_APPLIED'>('DISARMED');
  private sequence = 0;
  private generation = 0;
  private pendingTicket: number | null = null;
  private readonly syntheticContexts = new Set<string>();
  private readonly pendingContexts = new Map<number, { conversationId: string | null; syntheticApplication: boolean }>();
  serialized = () => JSON.stringify(this.observations());

  arm(): void { if (this.pendingTicket === null) { this.generation++; this.faultState.set('ARMED'); } }
  disarm(): void { this.generation++; this.pendingTicket = null; this.faultState.set('DISARMED'); }
  reset(): void { this.disarm(); this.observations.set([]); this.syntheticContexts.clear(); this.pendingContexts.clear(); }
  clearTrace(): void { if (this.pendingTicket === null) this.observations.set([]); }
  claim(route: IntegrationRoute): number | null {
    if (route !== 'confirm' || this.faultState() !== 'ARMED') return null;
    this.pendingTicket = this.generation; this.faultState.set('CLAIMED'); return this.pendingTicket;
  }
  canDrop(ticket: number | null): boolean { return ticket !== null && this.pendingTicket === ticket; }
  finish(ticket: number | null, applied: boolean): void {
    if (!this.canDrop(ticket)) return;
    this.pendingTicket = null; this.faultState.set(applied ? 'DROPPED' : 'NOT_APPLIED');
  }
  begin(route: IntegrationRoute, body: unknown, claimed: boolean): number {
    if (route === 'clearContext') { this.syntheticContexts.clear(); this.pendingContexts.clear(); }
    const input = record(body);
    const conversationId = typeof input?.['conversationId'] === 'string' ? input['conversationId'] as string : null;
    let publicQuery = route === 'chat' ? publicRequestedFilters(body) : { matched: false, filters: null };
    let origin: IntegrationObservation['requestedFilterOrigin'] = publicQuery.matched ? 'explicit_public_pattern' : 'NO_DISPONIBLE';
    if (route === 'chat' && typeof input?.['question'] === 'string' && /^busca los (?:ususarios|usuarios)$/iu.test((input['question'] as string).trim()) &&
        conversationId !== null && this.syntheticContexts.has(conversationId)) {
      publicQuery = { matched: true, filters: { applicationCode: 'SPEC006CHAT68QA_APP_A' } };
      origin = 'prior_synthetic_request';
    }
    const sequence = ++this.sequence;
    if (route === 'chat') this.pendingContexts.set(sequence, { conversationId,
      syntheticApplication: publicQuery.filters?.applicationCode === 'SPEC006CHAT68QA_APP_A' });
    if (this.pendingContexts.size > 64) this.pendingContexts.delete(this.pendingContexts.keys().next().value!);
    this.observations.update(rows => [...rows, {
      sequence, method: 'POST', route, serverHttpStatus: null, clientHttpStatus: null,
      intent: null, agentCalls: null, requestedFilters: publicQuery.filters, effectiveFilters: 'NO_DISPONIBLE',
      requestedFilterOrigin: origin,
      publicQuestionMatched: publicQuery.matched, phase: 'pending',
      fault: { claimed, committed200Observed: false, dropped: false },
    } satisfies IntegrationObservation].slice(-64));
    return sequence;
  }
  received(sequence: number, status: number, body: unknown, callsHeader: string | null, dropped: boolean): void {
    const intent = record(body)?.['intent'];
    const pending = this.pendingContexts.get(sequence);
    if (pending) {
      this.pendingContexts.delete(sequence);
      if (pending.conversationId !== null) this.syntheticContexts.delete(pending.conversationId);
      const conversationId = record(body)?.['conversationId'];
      if (status === 200 && intent === 'APPLICATION_USER' && pending.syntheticApplication &&
          typeof conversationId === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu.test(conversationId)) {
        this.syntheticContexts.add(conversationId);
        if (this.syntheticContexts.size > 64) this.syntheticContexts.delete(this.syntheticContexts.values().next().value!);
      }
    }
    const agentCalls = callsHeader !== null && /^(?:0|[1-9]\d{0,2})$/u.test(callsHeader) ? Number(callsHeader) : null;
    this.update(sequence, row => ({ ...row, serverHttpStatus: status, clientHttpStatus: dropped ? 0 : status,
      intent: typeof intent === 'string' && allowedIntents.has(intent) ? intent : null,
      agentCalls, phase: dropped ? 'response_lost' : 'response',
      fault: { ...row.fault, committed200Observed: dropped, dropped } }));
  }
  failed(sequence: number, status: number): void {
    const pending = this.pendingContexts.get(sequence);
    if (pending?.conversationId) this.syntheticContexts.delete(pending.conversationId);
    this.pendingContexts.delete(sequence);
    this.update(sequence, row => ({ ...row, serverHttpStatus: status === 0 ? null : status, clientHttpStatus: status, phase: 'error' }));
  }
  private update(sequence: number, change: (row: IntegrationObservation) => IntegrationObservation): void {
    this.observations.update(rows => rows.map(row => row.sequence === sequence ? change(row) : row));
  }
}
