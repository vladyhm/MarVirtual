import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../core/config/environment';
import {
  CompanyRegistrationActionRequest,
  CompanyRegistrationCaptureRequest,
  CompanyRegistrationSnapshot,
  CompanyRegistrationStatusRequest,
  CompanyRegistrationViewRequest,
} from '../models/company-registration.models';
import {
  RagChatConversation,
  RagChatConversationDetail,
  RagCatalogSummary,
  RagChatRequest,
  RagChatResponse,
} from '../models/access-admin-chat.models';

@Injectable({ providedIn: 'root' })
export class AccessAdminChatService {
  private readonly chatUrl = `${environment.apiBaseUrl}/RAG-MarVirtual`;

  constructor(private readonly http: HttpClient) {}

  listConversations(): Promise<RagChatConversation[]> {
    return firstValueFrom(
      this.http.post<RagChatConversation[]>(`${this.chatUrl}/conversations/list`, {}),
    );
  }

  catalogSummary(): Promise<RagCatalogSummary> {
    return firstValueFrom(this.http.get<RagCatalogSummary>(`${this.chatUrl}/catalog/summary`));
  }

  openConversation(conversationId: string): Promise<RagChatConversationDetail> {
    return firstValueFrom(
      this.http.post<RagChatConversationDetail>(`${this.chatUrl}/conversations/open`, {
        conversationId,
      }),
    );
  }

  sendMessage(request: RagChatRequest): Promise<RagChatResponse> {
    return firstValueFrom(this.http.post<RagChatResponse>(`${this.chatUrl}/chat`, request));
  }

  clearContext(): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.chatUrl}/context/clear`, {}));
  }

  openCompanyRegistrationView(request: CompanyRegistrationViewRequest): Promise<CompanyRegistrationSnapshot> {
    return firstValueFrom(this.http.post<CompanyRegistrationSnapshot>(
      `${this.chatUrl}/company-registration/v1/view`, {
        conversationId: request.conversationId, clientViewNonce: request.clientViewNonce,
      }));
  }

  captureCompanyRegistration(request: CompanyRegistrationCaptureRequest): Promise<CompanyRegistrationSnapshot> {
    const body = {
      conversationId: request.conversationId,
      clientViewNonce: request.clientViewNonce,
      clientRequestId: request.clientRequestId,
      viewId: request.viewId,
      ...(request.operationId ? { operationId: request.operationId, revision: request.revision } : {}),
      field: request.field,
      value: request.value,
    };
    return firstValueFrom(this.http.post<CompanyRegistrationSnapshot>(
      `${this.chatUrl}/company-registration/v1/capture`, body,
    ));
  }

  companyRegistrationStatus(request: CompanyRegistrationStatusRequest): Promise<CompanyRegistrationSnapshot> {
    return firstValueFrom(this.http.post<CompanyRegistrationSnapshot>(
      `${this.chatUrl}/company-registration/v1/status`, {
        conversationId: request.conversationId, viewId: request.viewId, operationId: request.operationId,
      }));
  }

  confirmCompanyRegistration(request: CompanyRegistrationActionRequest): Promise<CompanyRegistrationSnapshot> {
    return firstValueFrom(this.http.post<CompanyRegistrationSnapshot>(
      `${this.chatUrl}/company-registration/v1/confirm`, {
        conversationId: request.conversationId, viewId: request.viewId,
        operationId: request.operationId, revision: request.revision,
      }));
  }

  rejectCompanyRegistration(request: CompanyRegistrationActionRequest): Promise<CompanyRegistrationSnapshot> {
    return firstValueFrom(this.http.post<CompanyRegistrationSnapshot>(
      `${this.chatUrl}/company-registration/v1/reject`, {
        conversationId: request.conversationId, viewId: request.viewId,
        operationId: request.operationId, revision: request.revision,
      }));
  }

  cancelGuidedConversation(conversationId: string, cancelRequestId: string): Promise<{
    state: 'CANCELLED_AND_DELETED' | 'CANCELLED_PRESERVED';
  }> {
    return firstValueFrom(this.http.post<{ state: 'CANCELLED_AND_DELETED' | 'CANCELLED_PRESERVED' }>(
      `${this.chatUrl}/guided-conversation/v1/cancel`, { conversationId, cancelRequestId },
    ));
  }
}
