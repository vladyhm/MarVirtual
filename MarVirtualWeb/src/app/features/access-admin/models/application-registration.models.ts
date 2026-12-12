export type ApplicationRegistrationState = 'CAPTURING' | 'READY' | 'COMMITTED' | 'CANCELLED' | 'EXPIRED';
export type ApplicationRegistrationStep = 'name' | 'code' | 'review';

export interface ApplicationRegistrationError {
  readonly field: 'name' | 'code';
  readonly code: string;
  readonly message: string;
}

export interface ApplicationRegistrationSnapshot {
  readonly version: 1;
  readonly conversationId: string;
  readonly viewId: string;
  readonly operationId: string | null;
  readonly revision: number | null;
  readonly state: ApplicationRegistrationState | null;
  readonly name: string | null;
  readonly code: string | null;
  readonly resultApplicationId?: string | null;
  readonly errors: readonly ApplicationRegistrationError[];
  readonly canConfirm: boolean;
  readonly isCurrent: boolean;
  readonly replayed: boolean;
  readonly message: string;
}

export interface ApplicationRegistrationViewRequest {
  readonly conversationId: string;
  readonly clientViewNonce: string;
}

export interface ApplicationRegistrationCaptureRequest {
  readonly conversationId: string;
  readonly viewId: string;
  readonly operationId?: string;
  readonly revision?: number;
  readonly clientRequestId: string;
  readonly field: 'name' | 'code';
  readonly value: string;
}

export interface ApplicationRegistrationActionRequest {
  readonly conversationId: string;
  readonly viewId: string;
  readonly operationId: string;
  readonly revision: number;
}

export interface TemporaryGuidedConversationRequest {
  readonly flowKind: 'APPLICATION_REGISTRATION' | 'COMPANY_REGISTRATION';
  readonly creationRequestId: string;
}

export interface TemporaryGuidedConversationMessage {
  readonly id: number;
  readonly text: string;
}

export interface TemporaryGuidedConversationPanel {
  readonly viewId: string | null;
  readonly operationId: string | null;
  readonly revision: number | null;
  readonly state: ApplicationRegistrationState | null;
  readonly name: string | null;
  readonly code: string | null;
  readonly canConfirm: boolean;
  readonly isCurrent: boolean;
}

export interface TemporaryGuidedConversationResult {
  readonly conversationId: string;
  readonly guidedFlowId: string;
  readonly flowKind: 'APPLICATION_REGISTRATION' | 'COMPANY_REGISTRATION';
  readonly state: 'OPEN' | 'EXPIRED' | 'CANCELLED' | 'COMMITTED';
  readonly activeStep: 'NAME' | 'CODE' | 'CONFIRM';
  readonly revision: number | null;
  readonly command: TemporaryGuidedConversationMessage;
  readonly firstQuestion: TemporaryGuidedConversationMessage;
  readonly panel: TemporaryGuidedConversationPanel;
  readonly replayed: boolean;
}

const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function temporaryGuidedConversationResult(value: unknown): TemporaryGuidedConversationResult | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const command = raw['command'];
  const firstQuestion = raw['firstQuestion'];
  const panel = raw['panel'];
  const states: readonly unknown[] = ['OPEN', 'EXPIRED', 'CANCELLED', 'COMMITTED'];
  const panelStates: readonly unknown[] = [null, 'CAPTURING', 'READY', 'COMMITTED', 'CANCELLED', 'EXPIRED'];
  const validMessage = (message: unknown): message is TemporaryGuidedConversationMessage => {
    if (typeof message !== 'object' || message === null || Array.isArray(message)) return false;
    const item = message as Record<string, unknown>;
    return typeof item['id'] === 'number' && Number.isSafeInteger(item['id']) && item['id'] > 0 &&
      typeof item['text'] === 'string' && item['text'].length > 0;
  };

  if (typeof raw['conversationId'] !== 'string' || !guid.test(raw['conversationId']) ||
      typeof raw['guidedFlowId'] !== 'string' || !guid.test(raw['guidedFlowId']) ||
      (raw['flowKind'] !== 'APPLICATION_REGISTRATION' && raw['flowKind'] !== 'COMPANY_REGISTRATION') ||
      !states.includes(raw['state']) || !['NAME', 'CODE', 'CONFIRM'].includes(String(raw['activeStep'])) ||
      (raw['revision'] !== null && (!Number.isInteger(raw['revision']) || (raw['revision'] as number) < 1)) ||
      !validMessage(command) || !validMessage(firstQuestion) || typeof panel !== 'object' || panel === null || Array.isArray(panel)) return null;

  const panelData = panel as Record<string, unknown>;
  if (typeof panelData['viewId'] !== 'string' || !guid.test(panelData['viewId']) ||
      (panelData['operationId'] !== null && (typeof panelData['operationId'] !== 'string' || !guid.test(panelData['operationId'])) ) ||
      (panelData['revision'] !== null && (!Number.isInteger(panelData['revision']) || (panelData['revision'] as number) < 1)) ||
      !panelStates.includes(panelData['state']) ||
      (panelData['name'] !== null && typeof panelData['name'] !== 'string') ||
      (panelData['code'] !== null && typeof panelData['code'] !== 'string') ||
      typeof panelData['canConfirm'] !== 'boolean' || typeof panelData['isCurrent'] !== 'boolean' ||
      typeof raw['replayed'] !== 'boolean') return null;

  return value as TemporaryGuidedConversationResult;
}

export function applicationRegistrationSnapshot(value: unknown): ApplicationRegistrationSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const states: readonly unknown[] = [null, 'CAPTURING', 'READY', 'COMMITTED', 'CANCELLED', 'EXPIRED'];
  if (raw['version'] !== 1 || typeof raw['conversationId'] !== 'string' || !guid.test(raw['conversationId']) ||
      typeof raw['viewId'] !== 'string' || !guid.test(raw['viewId']) || !states.includes(raw['state']) ||
      (raw['operationId'] !== null && (typeof raw['operationId'] !== 'string' || !guid.test(raw['operationId']))) ||
      (raw['revision'] !== null && (!Number.isInteger(raw['revision']) || (raw['revision'] as number) < 1)) ||
      (raw['name'] !== null && (typeof raw['name'] !== 'string' || raw['name'].length > 100)) ||
      (raw['code'] !== null && (typeof raw['code'] !== 'string' || raw['code'].length > 50)) ||
      typeof raw['canConfirm'] !== 'boolean' || typeof raw['isCurrent'] !== 'boolean' ||
      typeof raw['replayed'] !== 'boolean' || typeof raw['message'] !== 'string' || !Array.isArray(raw['errors'])) return null;
  if (raw['state'] === 'READY' && (!raw['name'] || !raw['code'] || !raw['operationId'])) return null;
  if (raw['canConfirm'] && (raw['state'] !== 'READY' || raw['isCurrent'] !== true)) return null;
  for (const item of raw['errors']) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return null;
    const error = item as Record<string, unknown>;
    if ((error['field'] !== 'name' && error['field'] !== 'code') ||
        typeof error['code'] !== 'string' || typeof error['message'] !== 'string') return null;
  }
  return value as ApplicationRegistrationSnapshot;
}
