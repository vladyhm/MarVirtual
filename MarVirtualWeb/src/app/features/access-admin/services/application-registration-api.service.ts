import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../../../core/config/environment';
import {
  ApplicationRegistrationActionRequest,
  ApplicationRegistrationCaptureRequest,
  ApplicationRegistrationSnapshot,
  ApplicationRegistrationViewRequest,
  temporaryGuidedConversationResult,
  TemporaryGuidedConversationRequest,
  TemporaryGuidedConversationResult,
} from '../models/application-registration.models';

@Injectable({ providedIn: 'root' })
export class ApplicationRegistrationApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual`;

  constructor(private readonly http: HttpClient) {}

  openTemporaryConversation(request: TemporaryGuidedConversationRequest): Promise<TemporaryGuidedConversationResult> {
    return firstValueFrom(this.http.post<unknown>(
      `${this.base}/guided-conversation/v1/open`, {
        flowKind: request.flowKind,
        creationRequestId: request.creationRequestId,
      },
    ).pipe(map((response) => {
      const result = temporaryGuidedConversationResult(response);
      if (!result) throw new Error('GUIDED_CONVERSATION_OPEN_RESPONSE_INVALID');
      return result;
    })));
  }

  openView(request: ApplicationRegistrationViewRequest): Promise<ApplicationRegistrationSnapshot> {
    return firstValueFrom(this.http.post<ApplicationRegistrationSnapshot>(
      `${this.base}/application-registration/v1/view`, {
        conversationId: request.conversationId,
        clientViewNonce: request.clientViewNonce,
      },
    ));
  }

  capture(request: ApplicationRegistrationCaptureRequest): Promise<ApplicationRegistrationSnapshot> {
    return firstValueFrom(this.http.post<ApplicationRegistrationSnapshot>(
      `${this.base}/application-registration/v1/capture`, {
        conversationId: request.conversationId,
        viewId: request.viewId,
        clientRequestId: request.clientRequestId,
        field: request.field,
        value: request.value,
        ...(request.operationId && request.revision !== undefined
          ? { operationId: request.operationId, revision: request.revision } : {}),
      },
    ));
  }

  status(request: Omit<ApplicationRegistrationActionRequest, 'revision'>): Promise<ApplicationRegistrationSnapshot> {
    return firstValueFrom(this.http.post<ApplicationRegistrationSnapshot>(
      `${this.base}/application-registration/v1/status`, {
        conversationId: request.conversationId,
        viewId: request.viewId,
        operationId: request.operationId,
      },
    ));
  }

  confirm(request: ApplicationRegistrationActionRequest): Promise<ApplicationRegistrationSnapshot> {
    return firstValueFrom(this.http.post<ApplicationRegistrationSnapshot>(
      `${this.base}/application-registration/v1/confirm`, {
        conversationId: request.conversationId,
        viewId: request.viewId,
        operationId: request.operationId,
        revision: request.revision,
      },
    ));
  }

  cancel(conversationId: string, cancelRequestId: string): Promise<{ state: 'CANCELLED_AND_DELETED' | 'CANCELLED_PRESERVED' }> {
    return firstValueFrom(this.http.post<{ state: 'CANCELLED_AND_DELETED' | 'CANCELLED_PRESERVED' }>(
      `${this.base}/guided-conversation/v1/cancel`, { conversationId, cancelRequestId },
    ));
  }
}
