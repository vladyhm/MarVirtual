import { provideHttpClient } from '@angular/common/http';
import { Component, Injectable } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { routes } from '../../app/app.routes';
import {
  ClipboardEntityType,
  RagChatConversation,
  RagChatConversationDetail,
  ClipboardEntityReference,
  RagChatRequest,
  RagChatResponse,
} from '../../app/features/access-admin/models/access-admin-chat.models';
import { AccessAdminChatService } from '../../app/features/access-admin/services/access-admin-chat.service';
import { AuthSessionService } from '../../app/core/auth/auth-session.service';

const labels: Record<ClipboardEntityType, string[]> = {
  COMPANY: ['MarVirtual'],
  APPLICATION: ['HINEBA', 'HINEBAAPP'],
  SCREEN: ['ConsultaCatálogo'],
  ROLE: ['Operador'],
  USER: ['user.qa@example.test (qauser) · REVANNCHA', 'user.qa2@example.test (qauser) · TURNNO'],
  DEVICE: ['Terminal QA 01'],
};

const entityTypes: Record<string, ClipboardEntityType> = {
  compañías: 'COMPANY',
  aplicaciones: 'APPLICATION',
  pantallas: 'SCREEN',
  roles: 'ROLE',
  usuarios: 'USER',
  dispositivos: 'DEVICE',
};

const createdAt = '2026-01-15T12:00:00.000Z';
const historyFixtures: RagChatConversationDetail[] = [
  {
    conversation: { conversationId: 'spec006-history-current', title: 'Consulta sintética reciente', updatedAt: createdAt },
    messages: [
      { role: 'user', content: 'Dame las aplicaciones que tenemos', intent: null, createdAt },
      {
        role: 'assistant', content: 'Aplicaciones sintéticas disponibles\n• HINEBA\n• HINEBAAPP',
        intent: 'SPEC006_SYNTHETIC_LIST', createdAt,
        presentation: answerFor('aplicaciones').presentation,
      },
    ],
  },
  {
    conversation: { conversationId: 'spec006-history-legacy', title: 'Resultado legacy sintético', updatedAt: '2025-12-15T12:00:00.000Z' },
    messages: [
      { role: 'user', content: 'Consulta legacy', intent: null, createdAt },
      { role: 'assistant', content: 'HINEBA', intent: 'LEGACY', createdAt },
    ],
  },
  {
    conversation: { conversationId: 'spec006-history-groups', title: 'Grupos sintéticos', updatedAt: '2025-11-15T12:00:00.000Z' },
    messages: [
      { role: 'user', content: 'Consulta agrupada', intent: null, createdAt },
      {
        role: 'assistant', content: 'Resultados agrupados', intent: 'SPEC006_SYNTHETIC_GROUP', createdAt,
        presentation: {
          kind: 'results', heading: 'Resultados agrupados',
          groups: [{ heading: 'Aplicaciones', items: ['HINEBA', 'HINEBAAPP'] }],
          selectionVersion: 1,
          selectableContent: {
            heading: [{ text: 'Resultados agrupados' }],
            groups: [{
              heading: [{ text: 'Aplicaciones' }],
              items: ['HINEBA', 'HINEBAAPP'].map((label, index) => [{
                text: label,
                entity: { entityType: 'APPLICATION', entityId: uuid(90 + index), displayLabel: label, insertionText: label },
              }]),
            }],
          },
        },
      },
    ],
  },
];

type HarnessOperation = 'history' | 'open' | 'send' | 'clearContext';
type HarnessRole = 'admin' | 'non-admin';
const requestCounts: Record<HarnessOperation, number> = { history: 0, open: 0, send: 0, clearContext: 0 };
let failureMode: HarnessOperation | null = null;
let syntheticRole: HarnessRole = 'admin';

function failIfRequested(operation: HarnessOperation): void {
  if (failureMode === operation) throw new Error(`Synthetic ${operation} failure`);
}

const harnessControls = {
  reset(): void {
    for (const operation of Object.keys(requestCounts) as HarnessOperation[]) requestCounts[operation] = 0;
    failureMode = null;
    syntheticRole = 'admin';
  },
  setFailure(operation: HarnessOperation | null): void { failureMode = operation; },
  setRole(role: HarnessRole): void { syntheticRole = role; },
  getSnapshot(): { requests: Record<HarnessOperation, number>; role: HarnessRole; failureMode: HarnessOperation | null } {
    return { requests: { ...requestCounts }, role: syntheticRole, failureMode };
  },
};

Object.assign(window, { __SPEC006_HARNESS__: harnessControls });

function uuid(index: number): string {
  return `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`;
}

function answerFor(question: string): RagChatResponse {
  const normalizedQuestion = question.toLocaleLowerCase();
  if (normalizedQuestion.includes('tráeme todos los usuarios de hineba')) {
    const user: ClipboardEntityReference = {
      entityType: 'USER',
      entityId: uuid(501),
      displayLabel: 'qa.hineba@example.test (qa.hineba) · HINEBA',
      insertionText: 'qa.hineba@example.test (qa.hineba) · HINEBA',
    };
    return {
      conversationId: 'spec006-synthetic-conversation',
      intent: 'APPLICATION_USER',
      answer: `Usuarios disponibles\n• ${user.displayLabel}`,
      users: [],
      candidates: [],
      clarificationRequired: false,
      presentation: {
        kind: 'results',
        heading: 'Usuarios disponibles',
        items: [user.displayLabel],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Usuarios disponibles' }],
          items: [[{ text: user.displayLabel, entity: user }]],
        },
      },
    };
  }

  if (normalizedQuestion.startsWith('el usuario ') && normalizedQuestion.includes('qué roles tiene en la aplicación el faro')) {
    const user: ClipboardEntityReference = {
      entityType: 'USER',
      entityId: uuid(502),
      displayLabel: 'qa.vlady@example.test (qa.vlady) · EL FARO',
      insertionText: 'qa.vlady@example.test (qa.vlady) · EL FARO',
    };
    const role: ClipboardEntityReference = {
      entityType: 'ROLE',
      entityId: uuid(503),
      displayLabel: 'ADMIN-ELFARO',
      insertionText: 'ADMIN-ELFARO',
    };
    const roleText = 'ADMIN · Descripción: Administrador EL FARO';
    const heading = 'Roles por usuario';
    const answer = `${heading}\n${user.displayLabel}\n• ${roleText}`;
    return {
      conversationId: 'spec006-synthetic-conversation',
      intent: 'ROLE_USER',
      answer,
      users: [],
      candidates: [],
      clarificationRequired: false,
      presentation: {
        kind: 'results',
        heading,
        groups: [{ heading: user.displayLabel, items: [roleText] }],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: heading }],
          groups: [{
            heading: [{ text: user.displayLabel, entity: user }],
            items: [[{ text: roleText, entity: role }]],
          }],
        },
      },
    };
  }

  if (normalizedQuestion.includes('t035 roles')) {
    const application = normalizedQuestion.includes('revanncha') ? 'REVANNCHA' : 'TURNNO';
    const isUserLookup = normalizedQuestion.includes('usuario');
    const visibleRole = `ADMIN · Descripción: Administrador ${application}`;
    const roleReference: ClipboardEntityReference = {
      entityType: 'ROLE',
      entityId: uuid(application === 'TURNNO' ? 401 : 402),
      displayLabel: `ADMIN-${application}`,
      insertionText: `ADMIN-${application}`,
    };
    const heading = isUserLookup ? `Roles por usuario: qa.vlady@example.test · ${application}` : 'Roles disponibles';
    const answer = isUserLookup
      ? `${heading}\nqa.vlady@example.test · ${application}\n• ${visibleRole}`
      : `${heading}\n• ${visibleRole}`;
    return {
      conversationId: 'spec006-synthetic-conversation',
      intent: isUserLookup ? 'ROLE_USER' : 'ROLE_DESCRIPTION',
      answer,
      users: [],
      candidates: [],
      clarificationRequired: false,
      presentation: {
        kind: 'results',
        heading,
        items: [visibleRole],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: heading }],
          items: [[{ text: visibleRole, entity: roleReference }]],
        },
      },
    };
  }

  if (question.toLocaleLowerCase().includes('usuario vladyhm')) {
    const candidates = [
      'vladyhm@gmail.com (Vladyhm)',
      'vladyhm@hotmail.com (testdeusuario)',
    ].map((displayLabel, index): ClipboardEntityReference => ({
      entityType: 'USER',
      entityId: uuid(101 + index),
      displayLabel,
      insertionText: displayLabel,
    }));
    const heading = 'Encontré varias cuentas que coinciden. Indica el nombre de usuario:';
    return {
      conversationId: 'spec006-synthetic-conversation',
      intent: 'clarify',
      answer: [heading, ...candidates.map((candidate) => '• ' + candidate.displayLabel)].join('\n'),
      users: [],
      candidates: [],
      clarificationRequired: true,
      presentation: {
        kind: 'clarification',
        heading,
        items: candidates.map((candidate) => candidate.displayLabel),
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: heading }],
          items: candidates.map((entity) => [{ text: entity.displayLabel, entity }]),
        },
      },
    };
  }

  const type = Object.entries(entityTypes).find(([word]) => question.toLocaleLowerCase().includes(word))?.[1] ?? 'APPLICATION';
  const contentLabels = labels[type];
  const entities = contentLabels.map((displayLabel, index): ClipboardEntityReference => ({
    entityType: type,
    entityId: uuid(Object.keys(labels).indexOf(type) * 10 + index + 1),
    displayLabel,
    insertionText: type === 'USER' ? displayLabel.replace(/\s+\([^()]+\)$/, '') : displayLabel,
  }));
  const heading = `${type} sintéticos disponibles`;
  const selectableItems = entities.map((entity) => [{ text: entity.displayLabel, entity }]);
  return {
    conversationId: 'spec006-synthetic-conversation',
    intent: 'SPEC006_SYNTHETIC_LIST',
    answer: `${heading}\n${contentLabels.map((label) => `• ${label}`).join('\n')}`,
    users: [],
    candidates: [],
    clarificationRequired: false,
    presentation: {
      kind: 'results',
      heading,
      items: contentLabels,
      selectionVersion: 1,
      selectableContent: { heading: [{ text: heading }], items: selectableItems },
    },
  };
}

@Injectable()
class SyntheticAccessAdminChatService {
  async listConversations(): Promise<RagChatConversation[]> {
    requestCounts.history += 1;
    failIfRequested('history');
    return historyFixtures.map(({ conversation }) => ({ ...conversation }));
  }
  async openConversation(conversationId: string): Promise<RagChatConversationDetail> {
    requestCounts.open += 1;
    failIfRequested('open');
    const fixture = historyFixtures.find((item) => item.conversation.conversationId === conversationId);
    return fixture ? structuredClone(fixture) : {
      conversation: { conversationId, title: 'Conversación sintética', updatedAt: createdAt }, messages: [],
    };
  }
  async sendMessage(request: RagChatRequest): Promise<RagChatResponse> {
    requestCounts.send += 1;
    failIfRequested('send');
    return answerFor(request.question);
  }
  async clearContext(): Promise<void> { requestCounts.clearContext += 1; failIfRequested('clearContext'); }
}

@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet], template: '<router-outlet />' })
class Spec006HarnessRoot {}

@Injectable()
class SyntheticAuthSessionService {
  async restoreSession(): Promise<boolean> { return true; }
  async getMyScreens(): Promise<{ screens: Array<{ Code: string; Route: string }> }> {
    return { screens: syntheticRole === 'admin' ? [{ Code: 'ACCESOS_SISTEMAS', Route: '/administracion-accesos' }] : [] };
  }
  clearLocalSession(): void {}
  async logout(): Promise<void> {}
}

bootstrapApplication(Spec006HarnessRoot, {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    { provide: AccessAdminChatService, useClass: SyntheticAccessAdminChatService },
    { provide: AuthSessionService, useClass: SyntheticAuthSessionService },
  ],
}).catch((error: unknown) => console.error('SPEC006 harness bootstrap failed', error));
