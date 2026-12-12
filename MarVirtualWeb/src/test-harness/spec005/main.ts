import { provideHttpClient } from '@angular/common/http';
import { Component, Injectable } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { routes } from '../../app/app.routes';
import {
  RagChatConversation,
  RagChatConversationDetail,
  RagChatRequest,
  RagChatResponse,
} from '../../app/features/access-admin/models/access-admin-chat.models';
import { AccessAdminChatService } from '../../app/features/access-admin/services/access-admin-chat.service';
import { AuthSessionService } from '../../app/core/auth/auth-session.service';

const roleDescription = 'Descripción sintética del rol público.';

@Injectable()
class SyntheticAccessAdminChatService {
  async listConversations(): Promise<RagChatConversation[]> {
    return [];
  }

  async openConversation(conversationId: string): Promise<RagChatConversationDetail> {
    return {
      conversation: { conversationId, title: 'Conversación sintética', updatedAt: new Date(0).toISOString() },
      messages: [],
    };
  }

  async sendMessage(request: RagChatRequest): Promise<RagChatResponse> {
    const scoped = /\b(en|de)\s+(el\s+)?faro\b/i.test(request.question);
    const roles = scoped
      ? [{ applicationCode: 'ELFARO', applicationName: 'ELFARO', description: roleDescription }]
      : [
          { applicationCode: 'SPEC005PQA_APP_A', applicationName: 'SPEC005PQA_APP_A', description: roleDescription },
        ];
    const allAppsForExplicitFollowUp = /\b(todas|ambas|aplicaciones)\b/i.test(request.question);
    const displayedRoles = allAppsForExplicitFollowUp
      ? [
          { applicationCode: 'ELFARO', applicationName: 'ELFARO', description: roleDescription },
          { applicationCode: 'OTRA_APP_QA', applicationName: 'OTRA_APP_QA', description: 'Descripción sintética de otra aplicación.' },
        ]
      : roles;

    return {
      conversationId: request.conversationId ?? 'spec005-synthetic-conversation',
      intent: 'ROLE_DESCRIPTION',
      answer: displayedRoles.map((role) => `${role.applicationName}: ${role.description}`).join('\n'),
      users: [],
      candidates: [],
      clarificationRequired: false,
      presentation: {
        kind: 'results',
        heading: scoped ? 'Descripción del rol User en ELFARO' : 'Descripción del rol User',
        groups: displayedRoles.map((role) => ({
          heading: role.applicationName,
          items: [`User — ${role.description}`],
        })),
      },
    };
  }

  async clearContext(): Promise<void> {}
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class Spec005HarnessRoot {}

@Injectable()
class SyntheticAuthSessionService {
  async restoreSession(): Promise<boolean> {
    return true;
  }

  async getMyScreens(): Promise<{ screens: Array<{ Code: string; Route: string }> }> {
    return { screens: [{ Code: 'ACCESOS_SISTEMAS', Route: '/administracion-accesos' }] };
  }

  clearLocalSession(): void {}

  async logout(): Promise<void> {}
}

bootstrapApplication(Spec005HarnessRoot, {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    { provide: AccessAdminChatService, useClass: SyntheticAccessAdminChatService },
    { provide: AuthSessionService, useClass: SyntheticAuthSessionService },
  ],
}).catch((error: unknown) => console.error('SPEC005 harness bootstrap failed', error));
