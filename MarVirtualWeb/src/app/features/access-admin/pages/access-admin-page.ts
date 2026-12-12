import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, ElementRef, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { AccessAdminChatService } from '../services/access-admin-chat.service';
import { EntityRelationshipsComponent } from '../components/entity-relationships/entity-relationships.component';
import { CompanyRegistrationSummaryComponent } from '../components/company-registration-summary/company-registration-summary.component';
import { COMPANY_REGISTRATION_COMMAND, CompanyRegistrationFlow } from '../services/company-registration-flow';
import { ApplicationRegistrationFlow } from '../services/application-registration-flow';
import { ApplicationRegistrationApiService } from '../services/application-registration-api.service';
import { ScreenRegistrationApiService } from '../services/screen-registration-api.service';
import { ScreenRegistrationFlow } from '../services/screen-registration-flow';
import {
  CompanyRegistrationActionRequest,
  CompanyRegistrationSnapshot,
  companyRegistrationSnapshot,
} from '../models/company-registration.models';
import { ApplicationRegistrationSnapshot, TemporaryGuidedConversationResult } from '../models/application-registration.models';
import { ScreenApplicationOption, ScreenRegistrationField, ScreenRegistrationStep } from '../models/screen-registration.models';
import {
  ClipboardEntityReference,
  ClipboardEntityType,
  RagChatApiError,
  RagChatConversation,
  RagChatMessage,
  RagChatRichText,
  RagChatSelectableContent,
} from '../models/access-admin-chat.models';

type ClipboardSlots = Readonly<Record<ClipboardEntityType, ClipboardEntityReference | null>>;
type RegistrationChatTurn = Readonly<{ role: 'user' | 'assistant'; content: string }>;

const USER_EMAIL_WITH_NAME = /^([^@\s]+@[^@\s]+\.[^@\s]+)(?:\s+\([^()]+\))?(?:\s*[·•]\s*.+)?$/u;
const APPLICATION_REGISTRATION_COMMAND = 'Dar de alta una aplicación';
const SCREEN_REGISTRATION_COMMAND = 'Da de alta una pantalla';
const CP1252_EXTENDED_BYTES = new Map<number, number>([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85],
  [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a],
  [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92],
  [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c],
  [0x017e, 0x9e], [0x0178, 0x9f],
]);

function cp1252Byte(character: string): number | undefined {
  const code = character.codePointAt(0);
  if (code === undefined) return undefined;
  return code <= 0xff ? code : CP1252_EXTENDED_BYTES.get(code);
}

function markerCount(value: string): number {
  return value.match(/[ÃÂ]/gu)?.length ?? 0;
}

function repairUtf8MojibakePass(value: string): string {
  const characters = Array.from(value);
  let output = '';
  for (let index = 0; index < characters.length;) {
    if ((characters[index] !== 'Ã' && characters[index] !== 'Â') || cp1252Byte(characters[index + 1] ?? '') === undefined) {
      output += characters[index++];
      continue;
    }

    const bytes: number[] = [];
    while (index + bytes.length < characters.length && bytes.length < 12) {
      const character = characters[index + bytes.length];
      const byte = cp1252Byte(character);
      if (byte === undefined || byte < 0x80) break;
      bytes.push(byte);
    }

    let decoded: string | null = null;
    let consumed = 0;
    for (let length = bytes.length; length >= 2; length--) {
      try {
        const candidate = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes.slice(0, length)));
        const source = characters.slice(index, index + length).join('');
        // Only accept a valid decode when it removes at least one encoding marker.
        // Lone, malformed, or ordinary literal Ã/Â text is left untouched.
        if (candidate !== source && markerCount(candidate) < markerCount(source)) {
          decoded = candidate;
          consumed = length;
          break;
        }
      } catch {
        // Try the next shorter byte prefix; an unrelated following character stays intact.
      }
    }

    if (decoded === null) {
      output += characters[index++];
      continue;
    }
    output += decoded;
    index += consumed;
  }
  return output;
}

function repairUtf8Mojibake(value: string): string {
  let repaired = value;
  for (let pass = 0; pass < 3; pass++) {
    const next = repairUtf8MojibakePass(repaired);
    if (next === repaired) break;
    repaired = next;
  }
  return repaired;
}

function clipboardReference(reference: ClipboardEntityReference): ClipboardEntityReference {
  if (reference.entityType !== 'USER') return reference;
  const email = USER_EMAIL_WITH_NAME.exec(reference.displayLabel)?.[1];
  if (!email) return reference;
  return { ...reference, displayLabel: email, insertionText: email };
}

interface SavedCaret {
  readonly value: string;
  readonly start: number;
  readonly end: number;
}

function emptyClipboardSlots(): ClipboardSlots {
  return {
    COMPANY: null,
    APPLICATION: null,
    SCREEN: null,
    ROLE: null,
    USER: null,
    DEVICE: null,
  };
}

@Component({
  selector: 'app-access-admin-page',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, EntityRelationshipsComponent, CompanyRegistrationSummaryComponent],
  templateUrl: './access-admin-page.html',
  styleUrl: './access-admin-page.scss',
})
export class AccessAdminPage implements OnInit, OnDestroy {
  readonly registration: CompanyRegistrationFlow;
  readonly applicationRegistration: ApplicationRegistrationFlow;
  readonly screenRegistration: ScreenRegistrationFlow;
  @ViewChild('chatScroll') private chatScroll?: ElementRef<HTMLElement>;
  @ViewChild('questionInput') private questionInput?: ElementRef<HTMLInputElement>;
  readonly sidebarCollapsed = signal(true);
  readonly sidebarHovered = signal(false);
  readonly mobileViewport = signal(false);
  readonly profileMenuOpen = signal(false);
  readonly conversations = signal<RagChatConversation[]>([]);
  readonly messages = signal<RagChatMessage[]>([]);
  readonly question = signal('');
  readonly companyRegistrationNotice = signal<string | null>(null);
  readonly registrationActive = signal(false);
  readonly applicationRegistrationActive = signal(false);
  readonly screenRegistrationActive = signal(false);
  readonly screenRegistrationSaved = signal(false);
  readonly guidedRegistrationActive = computed(() => this.registrationActive() || this.applicationRegistrationActive() || this.screenRegistrationActive());
  readonly registrationAlertSuccess = computed(() => this.screenRegistrationActive()
    ? this.screenRegistration.snapshot()?.status === 'COMMITTED'
    : this.screenRegistrationSaved() || (this.registrationActive() || this.applicationRegistrationActive()));
  readonly registrationOpening = signal(false);
  readonly registrationStep = signal<'name' | 'code' | 'review'>('name');
  readonly registrationName = signal<string | null>(null);
  readonly registrationCode = signal<string | null>(null);
  readonly registrationInputError = signal<string | null>(null);
  readonly registrationChatTurns = signal<RegistrationChatTurn[]>([]);
  readonly applicationRegistrationChatTurns = signal<RegistrationChatTurn[]>([]);
  readonly applicationRegistrationName = signal<string | null>(null);
  readonly applicationRegistrationCode = signal<string | null>(null);
  readonly applicationRegistrationInputError = signal<string | null>(null);
  readonly screenRegistrationChatTurns = signal<RegistrationChatTurn[]>([]);
  readonly screenApplicationQuery = signal('');
  readonly screenApplications = signal<readonly ScreenApplicationOption[]>([]);
  readonly selectedScreenApplication = signal<ScreenApplicationOption | null>(null);
  readonly screenRegistrationInputError = signal<string | null>(null);
  readonly screenEditingField = signal<ScreenRegistrationField | null>(null);
  readonly screenSelectorLoading = signal(false);
  readonly conversationSearch = signal('');
  readonly selectedConversationId = signal<string | null>(null);
  readonly loadingHistory = signal(false);
  readonly loadingConversation = signal(false);
  readonly sendingMessage = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly clipboard = signal<ClipboardSlots>(emptyClipboardSlots());
  readonly filteredConversations = computed(() => {
    const term = this.conversationSearch().trim().toLocaleLowerCase();
    const items = this.conversations();
    const recent = items.slice(0, 3);
    return term
      ? recent.filter((item) => item.title.toLocaleLowerCase().includes(term))
      : recent;
  });

  constructor(
    private readonly authSession: AuthSessionService,
    private readonly chatService: AccessAdminChatService,
    private readonly applicationRegistrationApi: ApplicationRegistrationApiService,
    private readonly screenRegistrationApi: ScreenRegistrationApiService,
  ) {
    this.registration = new CompanyRegistrationFlow(chatService);
    this.applicationRegistration = new ApplicationRegistrationFlow(applicationRegistrationApi);
    this.screenRegistration = new ScreenRegistrationFlow(screenRegistrationApi);
  }

  private savedCaret: SavedCaret | null = null;
  private registrationReturnDraft: SavedCaret | null = null;
  private registrationReturnQuestion = '';
  private registrationReturnConversationId: string | null = null;
  private registrationReturnMessages: RagChatMessage[] = [];
  private registrationReturnConversations: RagChatConversation[] = [];
  private applicationRegistrationTemporary = false;
  private screenCreationRequestId: string | null = null;
  private pendingRegistrationStart: {
    readonly clientViewNonce: string;
    readonly clientRequestId: string;
    conversationId: string | null;
  } | null = null;
  private pageActive = true;
  private readonly registrationResults = new Set<string>();
  private readonly mobilePlaceholderQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 560px)')
    : null;
  private readonly onMobilePlaceholderChange = (event: MediaQueryListEvent): void => this.mobileViewport.set(event.matches);

  ngOnInit(): void {
    if (this.mobilePlaceholderQuery) {
      this.mobileViewport.set(this.mobilePlaceholderQuery.matches);
      this.mobilePlaceholderQuery.addEventListener('change', this.onMobilePlaceholderChange);
    }
    void this.loadConversations();
  }

  async loadConversations(): Promise<void> {
    this.loadingHistory.set(true);
    this.errorMessage.set(null);
    try {
      this.conversations.set(await this.chatService.listConversations());
    } catch (error: unknown) {
      this.errorMessage.set(this.getErrorMessage(error, 'No fue posible cargar el historial.'));
    } finally {
      this.loadingHistory.set(false);
    }
  }

  async openConversation(conversation: RagChatConversation, event: Event): Promise<void> {
    event.preventDefault();
    if (this.loadingConversation() || this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy()) return;
    this.loadingConversation.set(true);
    this.errorMessage.set(null);
    this.selectedConversationId.set(conversation.conversationId);
    this.registration.reset(conversation.conversationId);
    try {
      const detail = await this.chatService.openConversation(conversation.conversationId);
      if (!this.pageActive) return;
      this.messages.set(detail.messages);
      // Legacy consultation-only histories keep their existing contract. Registration
      // history is read-only and opens a new server view, never reviving its buttons.
      if (detail.messages.some((message) => message.presentation?.kind === 'company_registration')) {
        await this.registration.open(conversation.conversationId);
      }
      this.scrollToLatestMessage();
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.messages.set([]);
      this.errorMessage.set(this.getErrorMessage(error, 'No fue posible abrir la conversación.'));
    } finally {
      this.loadingConversation.set(false);
    }
  }

  async sendMessage(event: Event): Promise<void> {
    event.preventDefault();
    const enteredValue = this.question().trim();
    if (!this.pageActive || !enteredValue || this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy() || this.screenRegistration.busy() || this.screenSelectorLoading() || enteredValue.length > 2000) return;

    if (!this.guidedRegistrationActive() && enteredValue === APPLICATION_REGISTRATION_COMMAND) {
      this.question.set('');
      this.savedCaret = null;
      await this.startApplicationRegistration();
      return;
    }

    if (!this.guidedRegistrationActive() && enteredValue.toLocaleLowerCase() === SCREEN_REGISTRATION_COMMAND.toLocaleLowerCase()) {
      this.question.set('');
      this.savedCaret = null;
      await this.startScreenRegistration();
      return;
    }

    if (!this.guidedRegistrationActive() && enteredValue === COMPANY_REGISTRATION_COMMAND) {
      this.question.set('');
      this.savedCaret = null;
      await this.startCompanyRegistration();
      return;
    }

    if (this.registrationActive()) {
      await this.captureCompanyRegistrationValue(enteredValue);
      return;
    }
    if (this.applicationRegistrationActive()) {
      await this.captureApplicationRegistrationValue(enteredValue);
      return;
    }
    if (this.screenRegistrationActive()) {
      if (this.screenCurrentStep() === 'APPLICATION' || this.screenEditingField() === 'APPLICATION') await this.searchScreenApplications(enteredValue);
      else await this.captureScreenRegistrationValue(enteredValue);
      return;
    }

    const question = enteredValue;

    this.question.set('');
    this.savedCaret = null;
    this.errorMessage.set(null);
    this.companyRegistrationNotice.set(null);
    this.messages.update((messages) => [
      ...messages,
      { role: 'user', content: question, intent: null, createdAt: new Date().toISOString() },
    ]);
    this.scrollToLatestMessage();
    this.sendingMessage.set(true);
    try {
      const response = await this.chatService.sendMessage({
        question,
        conversationId: this.selectedConversationId(),
      });
      if (!this.pageActive) return;
      this.selectedConversationId.set(response.conversationId);
      this.messages.update((messages) => [
        ...messages,
        {
          role: 'assistant',
          content: response.answer,
          presentation: response.presentation,
          intent: response.intent,
          createdAt: new Date().toISOString(),
        },
      ]);
      this.scrollToLatestMessage();
      await this.loadConversations();
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.errorMessage.set(this.getErrorMessage(error, 'No fue posible completar la consulta.'));
    } finally {
      this.sendingMessage.set(false);
    }
  }

  assistantText(message: RagChatMessage): string {
    const presentation = message.presentation;
    if (!presentation) return repairUtf8Mojibake(message.content);

    const lines = [repairUtf8Mojibake(presentation.heading)];
    for (const item of presentation.items ?? []) lines.push('• ' + repairUtf8Mojibake(item));
    for (const group of presentation.groups ?? []) {
      lines.push(repairUtf8Mojibake(group.heading));
      if (group.commonAttributes) lines.push(repairUtf8Mojibake(group.commonAttributes));
      for (const item of group.items) lines.push('• ' + repairUtf8Mojibake(item));
    }
    if (presentation.suggestion) lines.push(repairUtf8Mojibake(presentation.suggestion));
    return lines.join('\n');
  }

  displayText(value: string): string {
    return repairUtf8Mojibake(value);
  }

  selectableContent(message: RagChatMessage): RagChatSelectableContent | null {
    const presentation = message.presentation;
    if (presentation?.selectionVersion !== 1) return null;
    const source: unknown = presentation.selectableContent;
    if (!this.isRecord(source)) return null;

    const heading = this.normalizeRichText(source['heading']);
    if (!heading) return null;
    const items = this.normalizeOptionalRichTextList(source['items']);
    if (!items.valid) return null;
    const groups = this.normalizeGroups(source['groups']);
    if (!groups.valid) return null;
    const suggestion = source['suggestion'];
    if (suggestion !== undefined && suggestion !== null && typeof suggestion !== 'string') return null;

    return {
      heading,
      ...(items.value === undefined ? {} : { items: items.value }),
      ...(groups.value === undefined ? {} : { groups: groups.value }),
      ...(suggestion === undefined ? {} : {
        suggestion: suggestion === null ? null : repairUtf8Mojibake(suggestion),
      }),
    };
  }

  selectableDisplayContent(message: RagChatMessage): RagChatSelectableContent | null {
    return this.selectableContent(message);
  }

  selectEntity(reference: ClipboardEntityReference): void {
    if (!this.pageActive) return;
    const selection = clipboardReference(reference);
    this.clipboard.update((current) => ({ ...current, [selection.entityType]: selection }));
  }

  insertSelection(reference: ClipboardEntityReference): void {
    if (!this.pageActive) return;
    const current = this.question();
    const saved = this.savedCaret;
    const position = saved && saved.value === current && saved.start <= current.length
      ? saved.start
      : current.length;
    const nextLength = current.length + reference.insertionText.length;
    if (nextLength > 2000) {
      this.errorMessage.set('La selección no cabe en el límite de 2.000 caracteres.');
      return;
    }

    const next = current.slice(0, position) + reference.insertionText + current.slice(position);
    const caret = position + reference.insertionText.length;
    this.question.set(next);
    this.errorMessage.set(null);
    this.savedCaret = { value: next, start: caret, end: caret };
    requestAnimationFrame(() => {
      const input = this.questionInput?.nativeElement;
      if (!input || !this.pageActive) return;
      input.focus({ preventScroll: true });
      input.setSelectionRange(caret, caret);
    });
  }

  async prepareCompanyRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.loadingConversation() ||
        this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy()) return;
    const command = COMPANY_REGISTRATION_COMMAND;
    const current = this.question();
    this.errorMessage.set(null);
    this.companyRegistrationNotice.set(null);

    if (current.length > 0) {
      this.companyRegistrationNotice.set(
        'Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de compañía.',
      );
      this.focusQuestionInput(current.length);
      return;
    }

    this.question.set(command);
    this.savedCaret = { value: command, start: command.length, end: command.length };
    await this.sendMessage(new Event('submit', { cancelable: true }));
  }

  async prepareApplicationRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.loadingConversation() ||
        this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy()) return;
    if (this.question().length > 0) {
      this.companyRegistrationNotice.set('Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de aplicación.');
      this.focusQuestionInput(this.question().length);
      return;
    }
    await this.startApplicationRegistration();
  }

  async prepareScreenRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.loadingConversation() ||
        this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy() || this.screenRegistration.busy()) return;
    if (this.question().length > 0) {
      this.companyRegistrationNotice.set('Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de pantalla.');
      this.focusQuestionInput(this.question().length);
      return;
    }
    await this.startScreenRegistration();
  }

  async startScreenRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.sendingMessage() ||
        this.registration.busy() || this.applicationRegistration.busy() || this.screenRegistration.busy()) return;
    const clipboardApplication = this.clipboard().APPLICATION;
    this.registrationOpening.set(true);
    this.screenRegistrationInputError.set(null);
    this.screenRegistrationSaved.set(false);
    this.screenApplications.set([]);
    this.screenApplicationQuery.set('');
    this.selectedScreenApplication.set(null);
    this.screenEditingField.set(null);
    this.screenRegistration.reset();
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()];
    this.registrationReturnConversations = [...this.conversations()];
    try {
      this.screenCreationRequestId ??= crypto.randomUUID();
      const opened = await this.screenRegistration.open(this.screenCreationRequestId);
      if (!this.pageActive) return;
      if (opened?.status === 'COMMITTED') {
        this.screenRegistrationSaved.set(true);
        await this.finishScreenRegistration(true, opened);
        return;
      }
      if (!opened || opened.status !== 'PENDING') {
        this.errorMessage.set(this.screenRegistration.notice() || 'El servidor no permitió iniciar la captura de pantalla.');
        return;
      }
      this.screenCreationRequestId = null;
      if (opened.targetApplicationId) {
        const matchingReference = clipboardApplication?.entityId.toLowerCase() === opened.targetApplicationId.toLowerCase()
          ? clipboardApplication
          : null;
        this.selectedScreenApplication.set({
          applicationId: opened.targetApplicationId,
          name: matchingReference?.displayLabel ?? opened.targetApplicationId,
          code: '',
        });
      }
      this.selectedConversationId.set(opened.conversationId);
      this.screenRegistrationChatTurns.set([
        { role: 'user', content: SCREEN_REGISTRATION_COMMAND },
        { role: 'assistant', content: opened.message },
      ]);
      this.screenRegistrationActive.set(true);
      this.question.set('');
      this.savedCaret = null;
      if (!opened.targetApplicationId && opened.currentStep === 'APPLICATION' && clipboardApplication) {
        await this.selectScreenApplication({
          applicationId: clipboardApplication.entityId,
          name: clipboardApplication.displayLabel,
          code: '',
        });
      }
      this.scrollToLatestMessage();
      this.focusQuestionInput(0);
    } catch (error: unknown) {
      if (this.pageActive) this.errorMessage.set(this.getErrorMessage(error, 'No fue posible iniciar el alta de pantalla.'));
    } finally {
      this.registrationOpening.set(false);
    }
  }

  screenCurrentStep(): ScreenRegistrationStep | null {
    return this.screenEditingField() ? 'REVIEW' : this.screenRegistration.snapshot()?.currentStep ?? null;
  }

  screenRegistrationPrompt(): string {
    const field = this.screenEditingField();
    if (field) return field === 'APPLICATION' ? '¿En qué aplicación?' : `Corrige ${this.screenFieldLabel(field).toLocaleLowerCase()}.`;
    const step = this.screenRegistration.snapshot()?.currentStep;
    switch (step) {
      case 'APPLICATION': return '¿En qué aplicación? Escribe para buscar y selecciona una coincidencia.';
      case 'CODE': return '¿Cuál es el código de la pantalla?';
      case 'ROUTE': return '¿Cuál es la ruta de la pantalla?';
      case 'TITLE_OPTIONAL': return '¿Qué título tendrá la pantalla? (Opcional)';
      case 'SORT_ORDER_OPTIONAL': return '¿Qué orden tendrá? (Opcional)';
      default: return 'Revisa la aplicación y los datos antes de Guardar.';
    }
  }

  screenFieldLabel(field: ScreenRegistrationField): string {
    return ({ APPLICATION: 'Aplicación', CODE: 'Código', ROUTE: 'Ruta', TITLE: 'Título', SORT_ORDER: 'Orden',
      SKIP_TITLE: 'Título', SKIP_SORT_ORDER: 'Orden' })[field];
  }

  screenApplicationLabel(application: ScreenApplicationOption | null): string {
    if (!application) return 'Pendiente';
    return application.code ? `${application.name} (${application.code})` : application.name;
  }

  screenRegistrationStepComplete(field: 'application' | 'code' | 'route' | 'title' | 'sortOrder'): boolean {
    const state = this.screenRegistration.snapshot();
    if (!state) return false;
    if (field === 'application') return !!state.targetApplicationId && !!this.selectedScreenApplication();
    if (field === 'code') return !!state.code;
    if (field === 'route') return !!state.route;
    if (field === 'title') return state.title !== null || (state.currentStep !== null && ['SORT_ORDER_OPTIONAL', 'REVIEW', 'DONE'].includes(state.currentStep));
    return state.sortOrder !== null || (state.currentStep !== null && ['REVIEW', 'DONE'].includes(state.currentStep));
  }

  async searchScreenApplications(query: string): Promise<void> {
    if (!this.screenRegistrationActive() || this.screenSelectorLoading() || !query.trim()) return;
    this.screenSelectorLoading.set(true);
    this.screenApplicationQuery.set(query.trim());
    this.screenApplications.set([]);
    this.screenRegistrationInputError.set(null);
    try {
      const items = await this.screenRegistrationApi.searchApplications(query.trim());
      if (!this.pageActive || !this.screenRegistrationActive()) return;
      this.screenApplications.set(items);
      this.screenRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: query.trim() }]);
      this.question.set('');
      if (items.length === 1) {
        await this.selectScreenApplication(items[0], false);
        return;
      }
      this.screenRegistrationChatTurns.update((turns) => [
        ...turns,
        { role: 'assistant', content: items.length ? 'Selecciona la aplicación correcta por nombre y código.' : 'No hay aplicaciones activas coincidentes. Intenta otra búsqueda.' },
      ]);
      if (this.screenEditingField()) this.screenEditingField.set('APPLICATION');
      this.scrollToLatestMessage();
    } catch (error: unknown) {
      this.screenRegistrationInputError.set(this.getErrorMessage(error, 'No fue posible buscar aplicaciones.'));
    } finally {
      this.screenSelectorLoading.set(false);
    }
  }

  async selectScreenApplication(application: ScreenApplicationOption, recordUserSelection = true): Promise<void> {
    if (!this.screenRegistrationActive() || this.screenRegistration.busy()) return;
    const state = await this.screenRegistration.capture('APPLICATION', application.applicationId);
    if (!this.pageActive || !state) return;
    if (state.currentStep !== 'CODE' || !state.targetApplicationId ||
        state.targetApplicationId.toLowerCase() !== application.applicationId.toLowerCase()) {
      this.screenRegistrationInputError.set('El servidor no confirmó la aplicación seleccionada. Busca y selecciona una aplicación activa.');
      return;
    }
    this.selectedScreenApplication.set({ ...application, applicationId: state.targetApplicationId });
    this.screenApplications.set([]);
    this.screenRegistrationInputError.set(null);
    this.screenEditingField.set(null);
    this.screenRegistrationChatTurns.update((turns) => [
      ...turns,
      ...(recordUserSelection ? [{ role: 'user' as const, content: this.screenApplicationLabel(application) }] : []),
      { role: 'assistant', content: state.message },
    ]);
    this.scrollToLatestMessage();
    this.focusQuestionInput(0);
  }

  async captureScreenRegistrationValue(value: string): Promise<void> {
    if (!this.screenRegistrationActive() || this.screenRegistration.busy()) return;
    const editing = this.screenEditingField();
    const step = this.screenRegistration.snapshot()?.currentStep;
    const field = editing ?? (step === 'CODE' ? 'CODE' : step === 'ROUTE' ? 'ROUTE' : step === 'TITLE_OPTIONAL' ? 'TITLE' : step === 'SORT_ORDER_OPTIONAL' ? 'SORT_ORDER' : null);
    if (!field || field === 'APPLICATION' || field.startsWith('SKIP_')) return;
    const label = this.screenFieldLabel(field);
    const normalized = value.trim();
    const limit = field === 'CODE' ? 80 : field === 'ROUTE' ? 200 : field === 'TITLE' ? 120 : Number.MAX_SAFE_INTEGER;
    if (!normalized && (field === 'TITLE' || field === 'SORT_ORDER')) {
      const skipped = await this.screenRegistration.capture(field === 'TITLE' ? 'SKIP_TITLE' : 'SKIP_SORT_ORDER', null);
      if (!this.pageActive || !skipped) return;
      this.screenRegistrationInputError.set(null);
      this.screenEditingField.set(null);
      this.question.set('');
      this.screenRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: skipped.message }]);
      return;
    }
    if (!normalized) {
      this.screenRegistrationInputError.set(`${label} es obligatorio.`);
      return;
    }
    if (normalized.length > limit) {
      this.screenRegistrationInputError.set(`${label} admite hasta ${limit} caracteres.`);
      return;
    }
    if (field === 'SORT_ORDER' && !/^-?\d+$/u.test(normalized)) {
      this.screenRegistrationInputError.set('El orden debe ser un número entero.');
      return;
    }
    const result = await this.screenRegistration.capture(field, normalized);
    if (!this.pageActive || !result) return;
    this.screenRegistrationInputError.set(null);
    this.screenEditingField.set(null);
    this.question.set('');
    this.screenRegistrationChatTurns.update((turns) => [...turns,
      { role: 'user', content: normalized }, { role: 'assistant', content: result.message },
    ]);
    this.scrollToLatestMessage();
  }

  async skipScreenOptional(field: 'TITLE' | 'SORT_ORDER'): Promise<void> {
    const step = this.screenRegistration.snapshot()?.currentStep;
    if (field === 'TITLE' && step !== 'TITLE_OPTIONAL') return;
    if (field === 'SORT_ORDER' && step !== 'SORT_ORDER_OPTIONAL') return;
    const result = await this.screenRegistration.capture(field === 'TITLE' ? 'SKIP_TITLE' : 'SKIP_SORT_ORDER', null);
    if (!this.pageActive || !result) return;
    this.screenRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: result.message }]);
    this.scrollToLatestMessage();
  }

  editScreenField(field: ScreenRegistrationField): void {
    const current = this.screenRegistration.snapshot();
    if (!current || current.status !== 'PENDING' || current.currentStep !== 'REVIEW' || !this.screenRegistrationActive()) return;
    this.screenEditingField.set(field);
    this.screenRegistrationInputError.set(null);
    this.screenApplications.set([]);
    this.screenApplicationQuery.set('');
    this.question.set('');
    this.screenRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: this.screenRegistrationPrompt() }]);
    this.focusQuestionInput(0);
  }

  async confirmScreenRegistration(): Promise<void> {
    const result = await this.screenRegistration.confirm();
    if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') {
      this.screenRegistrationSaved.set(true);
      await this.finishScreenRegistration(true, result);
    }
  }

  async recoverScreenRegistrationStatus(): Promise<void> {
    const result = await this.screenRegistration.recoverStatus();
    if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') {
      this.screenRegistrationSaved.set(true);
      await this.finishScreenRegistration(true, result);
    }
    else if (result.status === 'CANCELLED' || result.status === 'EXPIRED') await this.finishScreenRegistration(false, result);
  }

  async recoverScreenCapture(): Promise<void> {
    const beforeRevision = this.screenRegistration.snapshot()?.revision;
    const submitted = this.question().trim();
    const result = await this.screenRegistration.view();
    if (!this.pageActive || !result) return;
    if (beforeRevision !== undefined && beforeRevision !== null && result.revision !== null && result.revision > beforeRevision && submitted) {
      this.screenRegistrationChatTurns.update((turns) => [...turns,
        { role: 'user', content: submitted }, { role: 'assistant', content: result.message },
      ]);
      this.question.set('');
    } else {
      this.screenRegistration.notice.set('El dato no avanzó en el servidor. Puedes corregirlo o enviarlo de nuevo.');
    }
    this.scrollToLatestMessage();
  }

  async cancelScreenRegistration(): Promise<void> {
    const result = await this.screenRegistration.cancel();
    if (!this.pageActive || !result || result === 'BLOCKED') return;
    if (result === 'ALREADY_COMMITTED') {
      await this.recoverScreenRegistrationStatus();
      return;
    }
    if (result === 'EXPIRED') {
      await this.finishScreenRegistration(false, this.screenRegistration.snapshot());
      return;
    }
    await this.finishScreenRegistration(false, this.screenRegistration.snapshot());
  }

  private async finishScreenRegistration(saved: boolean, result: import('../models/screen-registration.models').ScreenRegistrationSnapshot | null): Promise<void> {
    if (saved && result?.status !== 'COMMITTED') return;
    const previousMessages = [...this.registrationReturnMessages];
    this.restoreRegistrationContext();
    this.screenRegistrationActive.set(false);
    this.screenRegistrationChatTurns.set([]);
    this.screenApplications.set([]);
    this.screenApplicationQuery.set('');
    this.selectedScreenApplication.set(null);
    this.screenRegistrationInputError.set(null);
    this.screenEditingField.set(null);
    const draft = this.registrationReturnDraft;
    this.question.set(this.registrationReturnQuestion);
    this.savedCaret = draft;
    this.clearRegistrationReturnContext();
    this.screenRegistration.reset();
    this.screenCreationRequestId = null;
    if (saved && result?.resultScreenId) {
      this.messages.set([...previousMessages, {
        role: 'assistant', content: `Pantalla ${result.code ?? ''} registrada.`, presentation: null, intent: null,
        createdAt: new Date().toISOString(),
      }]);
      this.scrollToLatestMessage();
    }
    await this.loadConversations();
    if (draft) this.focusQuestionInput(draft.start);
  }

  async startApplicationRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() ||
        this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy()) return;
    this.registrationOpening.set(true);
    this.applicationRegistrationTemporary = false;
    this.errorMessage.set(null);
    this.applicationRegistrationInputError.set(null);
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()];
    this.registrationReturnConversations = [...this.conversations()];
    try {
      let conversationId = this.selectedConversationId();
      let temporaryOpen: TemporaryGuidedConversationResult | null = null;
      const openTemporaryApplicationConversation = async (): Promise<TemporaryGuidedConversationResult | null> => {
        this.pendingRegistrationStart ??= {
          clientViewNonce: crypto.randomUUID(),
          clientRequestId: crypto.randomUUID(),
          conversationId: null,
        };
        const opened = await this.applicationRegistrationApi.openTemporaryConversation({
          flowKind: 'APPLICATION_REGISTRATION',
          creationRequestId: this.pendingRegistrationStart.clientRequestId,
        });
        if (!this.pageActive) return null;
        conversationId = opened.conversationId;
        this.applicationRegistrationTemporary = true;
        this.pendingRegistrationStart.conversationId = conversationId;
        this.selectedConversationId.set(conversationId);
        await this.loadConversations();
        return opened;
      };
      if (!conversationId) {
        temporaryOpen = await openTemporaryApplicationConversation();
        if (!temporaryOpen) return;
      }
      if (!conversationId) throw new Error('No fue posible obtener la conversación del alta.');
      let snapshot = temporaryOpen
        ? this.applicationRegistration.initializeFromOpen(temporaryOpen)
        : await this.applicationRegistration.open(conversationId);
      if (!this.pageActive) return;
      // A selected chat may already contain an older application proposal. A new
      // explicit start must not present that proposal as the new registration.
      // Isolate the new flow in its own temporary chat and leave the old history intact.
      if (!temporaryOpen && snapshot && (snapshot.state !== null || snapshot.operationId !== null)) {
        temporaryOpen = await openTemporaryApplicationConversation();
        if (!this.pageActive || !temporaryOpen || !conversationId) return;
        snapshot = this.applicationRegistration.initializeFromOpen(temporaryOpen);
      }
      if (!snapshot?.viewId || snapshot.isCurrent !== true) {
        this.errorMessage.set(this.applicationRegistration.notice() || 'El servidor no autorizó abrir la captura de aplicación.');
        return;
      }
      this.applicationRegistrationName.set(snapshot.name);
      this.applicationRegistrationCode.set(snapshot.code);
      this.applicationRegistrationChatTurns.set(temporaryOpen
        ? [
          { role: 'user', content: temporaryOpen.command.text },
          { role: 'assistant', content: temporaryOpen.firstQuestion.text },
        ]
        : [
          { role: 'user', content: APPLICATION_REGISTRATION_COMMAND },
          { role: 'assistant', content: this.applicationRegistrationPrompt() },
        ]);
      this.applicationRegistrationActive.set(true);
      this.question.set('');
      this.savedCaret = null;
      this.pendingRegistrationStart = null;
      this.scrollToLatestMessage();
      this.focusQuestionInput(0);
    } catch (error: unknown) {
      if (this.pageActive) this.errorMessage.set(this.getErrorMessage(error, 'El servidor no permitió iniciar el alta de aplicación.'));
    } finally {
      this.registrationOpening.set(false);
    }
  }

  async captureApplicationRegistrationValue(value: string): Promise<void> {
    if (!this.applicationRegistrationActive() || this.sendingMessage() || this.applicationRegistration.busy()) return;
    const field = this.applicationRegistration.activeStep();
    if (field === 'review') return;
    const normalized = value;
    const limit = field === 'name' ? 100 : 50;
    const label = field === 'name' ? 'El nombre' : 'El código';
    if (!normalized.trim()) {
      this.applicationRegistrationInputError.set(`${label} es obligatorio.`);
      return;
    }
    if (normalized.length > limit) {
      this.applicationRegistrationInputError.set(`${label} admite hasta ${limit} unidades UTF-16.`);
      return;
    }
    const state = await this.applicationRegistration.capture(field, normalized);
    if (!this.pageActive || !state) return;
    this.applicationRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: normalized }]);
    this.applicationRegistrationName.set(state.name);
    this.applicationRegistrationCode.set(state.code);
    const blockingError = state.errors.find((error) => error.code !== 'FIELD_REQUIRED' || error.field === field);
    this.applicationRegistrationInputError.set(blockingError?.message ?? null);
    this.question.set('');
    this.savedCaret = null;
    this.applicationRegistration.notice.set(null);
    if (state.state === 'READY') {
      this.applicationRegistrationChatTurns.update((turns) => [...turns, {
        role: 'assistant', content: `Vas a registrar ${state.name} con el código ${state.code}. ¿Confirmas el alta?`,
      }]);
    } else if (!state.errors.length) {
      this.applicationRegistrationChatTurns.update((turns) => [...turns, {
        role: 'assistant', content: this.applicationRegistrationPrompt(),
      }]);
    }
    this.scrollToLatestMessage();
  }

  async confirmApplicationRegistration(): Promise<void> {
    if (!this.applicationRegistrationActive()) return;
    const result = await this.applicationRegistration.confirm();
    if (!this.pageActive || !result) return;
    if (result.state === 'COMMITTED') {
      await this.completeApplicationRegistration(result);
    } else if (result.errors.length) {
      this.applicationRegistrationInputError.set(result.errors[0].message);
    }
  }

  async recoverApplicationRegistrationStatus(): Promise<void> {
    if (!this.applicationRegistrationActive()) return;
    const result = await this.applicationRegistration.recoverStatus();
    if (!this.pageActive || !result) return;
    if (result.state === 'COMMITTED') {
      await this.completeApplicationRegistration(result);
      return;
    }
    if (result.state === 'CANCELLED') await this.completeCancelledApplicationRegistration(result.conversationId);
  }

  async cancelApplicationRegistration(): Promise<void> {
    if (!this.applicationRegistrationActive() || this.applicationRegistration.busy()) return;
    const result = await this.applicationRegistration.cancel();
    if (!this.pageActive || !result || result === 'BLOCKED') return;
    if (result === 'ALREADY_COMMITTED') {
      const committed = this.applicationRegistration.snapshot()?.state === 'COMMITTED'
        ? this.applicationRegistration.snapshot()
        : await this.applicationRegistration.recoverStatus();
      if (this.pageActive && committed?.state === 'COMMITTED') await this.completeApplicationRegistration(committed);
      return;
    }
    if (result === 'CANCELLED') {
      const conversationId = this.applicationRegistration.snapshot()?.conversationId;
      if (conversationId) await this.completeCancelledApplicationRegistration(conversationId);
      return;
    }
    const conversationId = this.applicationRegistration.snapshot()?.conversationId;
    const turns = [...this.applicationRegistrationChatTurns()];
    this.finishApplicationRegistration(result === 'CANCELLED_AND_DELETED');
    if (result === 'CANCELLED_PRESERVED' && conversationId) {
      await this.reloadCancelledConversation(conversationId, turns, 'application_registration');
    }
  }

  private finishApplicationRegistration(restoreTemporaryContext: boolean): void {
    this.applicationRegistrationActive.set(false);
    this.applicationRegistrationChatTurns.set([]);
    this.applicationRegistrationName.set(null);
    this.applicationRegistrationCode.set(null);
    this.applicationRegistrationInputError.set(null);
    this.applicationRegistrationTemporary = false;
    if (restoreTemporaryContext) this.restoreRegistrationContext();
    this.applicationRegistration.reset(this.selectedConversationId());
    if (restoreTemporaryContext) void this.loadConversations();
    const draft = this.registrationReturnDraft;
    this.question.set(this.registrationReturnQuestion);
    this.savedCaret = draft;
    this.clearRegistrationReturnContext();
    if (draft) this.focusQuestionInput(draft.start);
  }

  private async completeApplicationRegistration(result: ApplicationRegistrationSnapshot): Promise<void> {
    this.applicationRegistrationChatTurns.update((turns) => [...turns, {
      role: 'assistant', content: `Aplicación ${result.name} (${result.code}) registrada.`,
    }]);
    try {
      const detail = await this.chatService.openConversation(result.conversationId);
      if (this.pageActive) this.messages.set(detail.messages);
    } catch {
      // La aplicación quedó guardada; se conserva la respuesta visible aunque no abra el historial.
    }
    await this.loadConversations();
    if (this.pageActive) this.finishApplicationRegistration(false);
  }

  private async completeCancelledApplicationRegistration(conversationId: string): Promise<void> {
    const turns = [...this.applicationRegistrationChatTurns()];
    const temporary = this.applicationRegistrationTemporary;
    this.finishApplicationRegistration(temporary);
    if (temporary) return;
    await this.reloadCancelledConversation(conversationId, turns, 'application_registration');
  }

  applicationRegistrationPrompt(): string {
    const step = this.applicationRegistration.activeStep();
    if (step === 'name') return '¿Cómo se llama la aplicación?';
    if (step === 'code') return '¿Cuál es el código de la aplicación?';
    return 'Revisa el nombre y el código antes de Guardar.';
  }

  activeRegistrationPrompt(): string {
    return this.screenRegistrationActive()
      ? this.screenRegistrationPrompt()
      : this.applicationRegistrationActive() ? this.applicationRegistrationPrompt() : this.registrationPrompt();
  }

  applicationRegistrationStepComplete(field: 'name' | 'code'): boolean {
    const value = field === 'name' ? this.applicationRegistrationName() : this.applicationRegistrationCode();
    const hasServerError = this.applicationRegistration.snapshot()?.errors.some((error) => error.field === field) ?? false;
    const hasActiveInputError = this.applicationRegistration.activeStep() === field && !!this.applicationRegistrationInputError();
    return !!value && !hasServerError && !hasActiveInputError;
  }

  editApplicationRegistrationValue(field: 'name' | 'code'): void {
    this.applicationRegistration.edit(field);
    this.applicationRegistrationInputError.set(null);
    this.question.set('');
    this.applicationRegistrationChatTurns.update((turns) => [...turns, {
      role: 'assistant', content: this.applicationRegistrationPrompt(),
    }]);
    this.focusQuestionInput(0);
  }

  async retryApplicationRegistrationCapture(): Promise<void> {
    const state = await this.applicationRegistration.retryCapture();
    if (!this.pageActive || !state) return;
    this.applicationRegistrationName.set(state.name);
    this.applicationRegistrationCode.set(state.code);
    this.applicationRegistrationInputError.set(state.errors[0]?.message ?? null);
  }

  updateQuestion(value: string): void {
    this.question.set(value);
    this.registrationInputError.set(null);
    this.registration.draftChanged(value);
    this.companyRegistrationNotice.set(null);
  }

  async startCompanyRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() ||
        this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy()) return;
    this.registrationOpening.set(true);
    this.errorMessage.set(null);
    this.registrationInputError.set(null);
    // The typed view performs the server permission check without appending a chat turn.
    this.registrationReturnQuestion = this.question();
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()];
    this.registrationReturnConversations = [...this.conversations()];
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    try {
      let conversationId = this.selectedConversationId();
      let clientViewNonce: string | undefined;
      let initialPrompt: string | null = null;
      if (!conversationId) {
        const companyRegistration = await this.registration.metadata(COMPANY_REGISTRATION_COMMAND, null);
        if (!companyRegistration) throw new Error('No fue posible preparar el inicio tipado del alta.');
        clientViewNonce = companyRegistration.clientViewNonce;
        this.sendingMessage.set(true);
        try {
          const response = await this.chatService.sendMessage({
            question: COMPANY_REGISTRATION_COMMAND,
            conversationId: null,
            companyRegistration,
          });
          if (!this.pageActive) return;
          if (!response.conversationId) throw new Error('El servidor no devolvió la conversación del alta.');
          conversationId = response.conversationId;
          initialPrompt = response.answer;
          this.selectedConversationId.set(conversationId);
          this.messages.set([
            { role: 'user', content: COMPANY_REGISTRATION_COMMAND, intent: 'company_registration', createdAt: new Date().toISOString() },
            {
              role: 'assistant', content: response.answer, presentation: response.presentation,
              intent: 'company_registration', createdAt: new Date().toISOString(),
            },
          ]);
          this.registration.chatReceived(response.presentation?.companyRegistration ?? response, conversationId);
          await this.loadConversations();
        } finally {
          this.sendingMessage.set(false);
        }
      }
      if (!conversationId) throw new Error('No fue posible obtener la conversación del alta.');
      await this.registration.open(conversationId, clientViewNonce);
      if (!this.pageActive) return;
      const view = this.registration.snapshot();
      if (!view?.viewId || view.isCurrent !== true) {
        this.errorMessage.set(this.registration.notice() || 'El servidor no autorizó abrir la captura de compañía.');
        return;
      }
      this.registrationName.set(null);
      this.registrationCode.set(null);
      this.registrationStep.set('name');
      this.question.set('');
      this.savedCaret = null;
      this.registrationActive.set(true);
      this.registrationChatTurns.set([
        { role: 'user', content: COMPANY_REGISTRATION_COMMAND },
        { role: 'assistant', content: initialPrompt || view.message || this.registrationPrompt() },
      ]);
      this.scrollToLatestMessage();
      this.focusQuestionInput(0);
    } catch (error: unknown) {
      if (this.pageActive) this.errorMessage.set(this.getErrorMessage(error, 'El servidor no permitió iniciar el alta.'));
    } finally {
      this.registrationOpening.set(false);
    }
  }

  async captureCompanyRegistrationValue(value: string): Promise<void> {
    if (!this.registrationActive() || this.sendingMessage()) return;
    const field = this.registrationStep();
    if (field === 'review') return;
    const normalized = value.trim();
    const limit = field === 'name' ? 100 : 50;
    const label = field === 'name' ? 'El nombre' : 'El código';
    if (!normalized) {
      this.registrationInputError.set(`${label} es obligatorio.`);
      return;
    }
    if (normalized.length > limit) {
      this.registrationInputError.set(`${label} admite hasta ${limit} unidades UTF-16.`);
      return;
    }

    const state = await this.registration.capture(field, normalized);
    if (!this.pageActive || !state) return;
    this.addRegistrationChatTurn({ role: 'user', content: normalized });
    this.question.set('');
    this.savedCaret = null;
    this.syncRegistrationValues(state, field);
    // Snapshot messages may describe the next required field generically. The chat
    // already asks for that field; the progress panel should show only accepted data.
    this.registration.notice.set(null);
    if (this.registrationStep() === 'review') {
      this.addRegistrationChatTurn({
        role: 'assistant',
        content: `Vas a registrar ${state.name} con el código ${state.code}. ¿Confirmas el alta?`,
      });
    } else {
      this.addRegistrationChatTurn({ role: 'assistant', content: this.registrationPrompt() });
    }
  }

  async retryCompanyRegistrationCapture(): Promise<void> {
    const submittedValue = this.question().trim();
    const state = await this.registration.retryCapture();
    if (!this.pageActive || !state) return;
    const step = this.registrationStep();
    if (submittedValue) this.addRegistrationChatTurn({ role: 'user', content: submittedValue });
    this.question.set('');
    this.savedCaret = null;
    this.syncRegistrationValues(state, step === 'review' ? 'code' : step);
    this.registration.notice.set(null);
    if (this.registrationStep() === 'review') {
      this.addRegistrationChatTurn({
        role: 'assistant',
        content: `Vas a registrar ${state.name} con el código ${state.code}. ¿Confirmas el alta?`,
      });
    } else {
      this.addRegistrationChatTurn({ role: 'assistant', content: this.registrationPrompt() });
    }
  }

  private syncRegistrationValues(state: CompanyRegistrationSnapshot, submittedField: 'name' | 'code'): void {
    this.registrationName.set(state.name);
    this.registrationCode.set(state.code);
    const blockingError = state.errors.find((error) => error.code !== 'FIELD_REQUIRED' || error.field === submittedField);
    if (blockingError) {
      this.registrationStep.set(blockingError.field);
      this.registrationInputError.set(blockingError.message);
      return;
    }
    this.registrationInputError.set(null);
    this.question.set('');
    this.savedCaret = null;
    if (state.state === 'READY') {
      this.registrationStep.set('review');
      return;
    }
    this.registrationStep.set(state.name ? 'code' : 'name');
    this.focusQuestionInput(0);
  }

  editRegistrationValue(field: 'name' | 'code'): void {
    if (!this.registrationActive()) return;
    this.registration.invalidateSummaryForEdit();
    this.registrationStep.set(field);
    this.registrationInputError.set(null);
    this.question.set('');
    this.addRegistrationChatTurn({ role: 'assistant', content: this.registrationPrompt() });
    this.focusQuestionInput(0);
  }

  async cancelLocalCompanyRegistration(): Promise<void> {
    if (this.registration.busy()) return;
    const result = await this.registration.cancel();
    if (!this.pageActive || !result) return;
    if (result.state === 'COMMITTED') {
      await this.finishCommittedRegistration(result);
      return;
    }
    if (result.operationId && result.state !== 'CANCELLED' && result.state !== 'EXPIRED') return;
    const temporary = this.registration.cancelledTemporary();
    const conversationId = result.conversationId;
    const turns = [...this.registrationChatTurns()];
    this.finishLocalRegistration();
    if (temporary) void this.loadConversations();
    else await this.reloadCancelledConversation(conversationId, turns, 'company_registration');
  }

  private async reloadCancelledConversation(
    conversationId: string,
    turns: readonly RegistrationChatTurn[],
    intent: 'application_registration' | 'company_registration',
  ): Promise<void> {
    try {
      const detail = await this.chatService.openConversation(conversationId);
      if (this.pageActive && this.selectedConversationId() === conversationId) this.messages.set(detail.messages);
    } catch {
      if (this.pageActive && this.selectedConversationId() === conversationId && turns.length) {
        const createdAt = new Date().toISOString();
        this.messages.update((messages) => [...messages, ...turns.map((turn) => ({
          role: turn.role, content: turn.content, intent, createdAt,
        }))]);
      }
    }
  }

  private finishLocalRegistration(): void {
    this.registrationActive.set(false);
    this.registrationChatTurns.set([]);
    this.registrationName.set(null);
    this.registrationCode.set(null);
    this.registrationInputError.set(null);
    this.registrationStep.set('name');
    const returnQuestion = this.registrationReturnQuestion;
    const returnDraft = this.registrationReturnDraft;
    if (this.registration.cancelledTemporary()) this.restoreRegistrationContext();
    this.question.set(returnQuestion);
    this.savedCaret = returnDraft;
    this.registrationReturnQuestion = '';
    this.registrationReturnDraft = null;
    this.registration.reset(this.selectedConversationId());
    this.clearRegistrationReturnContext();
    if (returnDraft) this.focusQuestionInput(returnDraft.start);
  }

  private restoreRegistrationContext(): void {
    this.selectedConversationId.set(this.registrationReturnConversationId);
    this.messages.set([...this.registrationReturnMessages]);
    this.conversations.set([...this.registrationReturnConversations]);
  }

  private clearRegistrationReturnContext(): void {
    this.registrationReturnConversationId = null;
    this.registrationReturnMessages = [];
    this.registrationReturnConversations = [];
  }

  registrationPrompt(): string {
    if (this.registrationStep() === 'name') return '¿Cómo se llama la compañía?';
    if (this.registrationStep() === 'code') return '¿Cuál es el código?';
    return 'Revisa el nombre y el código antes de Guardar.';
  }

  registrationStepComplete(field: 'name' | 'code'): boolean {
    const value = field === 'name' ? this.registrationName() : this.registrationCode();
    const hasServerError = this.registration.snapshot()?.errors.some((error) => error.field === field) ?? false;
    const hasActiveInputError = this.registrationStep() === field && !!this.registrationInputError();
    return !!value && !hasServerError && !hasActiveInputError;
  }

  rememberCaret(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'text') return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    if (start === null || end === null || start > input.value.length || end > input.value.length) return;
    this.savedCaret = { value: input.value, start, end };
  }

  private focusQuestionInput(position: number): void {
    requestAnimationFrame(() => {
      const input = this.questionInput?.nativeElement;
      if (!input || !this.pageActive) return;
      const caret = Math.min(Math.max(position, 0), input.value.length);
      input.focus({ preventScroll: true });
      input.setSelectionRange(caret, caret);
      this.savedCaret = { value: input.value, start: caret, end: caret };
    });
  }

  activateEntity(reference: ClipboardEntityReference, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.selectEntity(reference);
  }

  entityTitle(entityType: ClipboardEntityType): string {
    return {
      COMPANY: 'Compañías',
      APPLICATION: 'Aplicaciones',
      SCREEN: 'Pantallas',
      ROLE: 'Roles',
      USER: 'Usuarios',
      DEVICE: 'Dispositivos',
    }[entityType];
  }

  ngOnDestroy(): void {
    this.mobilePlaceholderQuery?.removeEventListener('change', this.onMobilePlaceholderChange);
    this.pageActive = false;
    this.savedCaret = null;
    this.registrationReturnDraft = null;
    this.registrationReturnQuestion = '';
    this.pendingRegistrationStart = null;
    this.clipboard.set(emptyClipboardSlots());
    this.registration.reset();
    this.applicationRegistration.reset();
    this.screenRegistration.reset();
  }

  async confirmCompanyRegistration(rendered?: CompanyRegistrationActionRequest): Promise<void> {
    if (!this.pageActive || this.sendingMessage() || this.loadingConversation()) return;
    const result = await this.registration.confirm(rendered);
    if (this.pageActive && result?.state === 'COMMITTED') await this.finishCommittedRegistration(result);
  }

  async rejectCompanyRegistration(rendered?: CompanyRegistrationActionRequest): Promise<void> {
    if (!this.pageActive || this.sendingMessage() || this.loadingConversation()) return;
    const result = await this.registration.reject(rendered);
    if (!this.pageActive || !result) return;
    if (result.state === 'COMMITTED') await this.finishCommittedRegistration(result);
    else if (result.state === 'CANCELLED') this.finishLocalRegistration();
  }

  private async finishCommittedRegistration(result: CompanyRegistrationSnapshot): Promise<void> {
    const conversationId = result.conversationId;
    if (conversationId) {
      try {
        const detail = await this.chatService.openConversation(conversationId);
        if (!this.pageActive) return;
        this.messages.set(detail.messages);
        if (!detail.messages.some((message) => message.role === 'assistant' &&
            message.content === this.registrationSuccessText(result))) {
          this.appendRegistrationResult(result);
        }
      } catch {
        this.appendRegistrationResult(result);
      }
    } else {
      this.appendRegistrationResult(result);
    }
    this.finishLocalRegistration();
    this.scrollToLatestMessage();
    await this.loadConversations();
  }

  private appendRegistrationResult(result: CompanyRegistrationSnapshot | null): void {
    if (!result?.operationId || result.state !== 'COMMITTED') return;
    const identity = `${result.operationId}:${result.state}`;
    if (this.registrationResults.has(identity)) return;
    this.registrationResults.add(identity);
    const content = this.registrationSuccessText(result);
    this.messages.update((messages) => [...messages, {
      role: 'assistant', content, intent: 'COMPANY_REGISTRATION', createdAt: new Date().toISOString(),
    }]);
    this.scrollToLatestMessage();
  }

  private registrationSuccessText(result: CompanyRegistrationSnapshot): string {
    return `Compañía ${result.name} (${result.code}) registrada. No se asignaron aplicaciones ni accesos.`;
  }

  isAssistantMessage(message: RagChatMessage): boolean {
    return message.role === 'assistant';
  }

  private addRegistrationChatTurn(turn: RegistrationChatTurn, prepend = false): void {
    this.registrationChatTurns.update((turns) => prepend ? [turn, ...turns] : [...turns, turn]);
    this.scrollToLatestMessage();
  }

  private scrollToLatestMessage(): void {
    requestAnimationFrame(() => {
      const viewport = this.chatScroll?.nativeElement;
      if (!viewport) return;
      viewport.scrollTop = viewport.scrollHeight;
      // Recheck after the chat turn has completed its layout update.
      requestAnimationFrame(() => {
        const renderedViewport = this.chatScroll?.nativeElement;
        if (renderedViewport) renderedViewport.scrollTop = renderedViewport.scrollHeight;
      });
    });
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as Partial<RagChatApiError> | null;
      return body?.message || fallback;
    }
    return fallback;
  }

  async logout(): Promise<void> {
    this.savedCaret = null;
    this.clipboard.set(emptyClipboardSlots());
    this.registration.reset();
    try {
      await this.chatService.clearContext();
    } catch {
      // El cierre de sesión debe continuar aunque la limpieza remota no esté disponible.
    } finally {
      await this.authSession.logout();
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
    this.sidebarHovered.set(false);
  }

  expandSidebarOnHover(): void {
    if (this.sidebarCollapsed()) this.sidebarHovered.set(true);
  }

  collapseSidebarOnLeave(): void {
    this.sidebarHovered.set(false);
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.profileMenuOpen.update((open) => !open);
  }

  closeProfileMenu(): void {
    this.profileMenuOpen.set(false);
  }

  private normalizeRichText(value: unknown): RagChatRichText | null {
    if (!Array.isArray(value)) return null;
    const normalized: RagChatRichText = [];
    for (const fragment of value as unknown[]) {
      if (!this.isRecord(fragment) || typeof fragment['text'] !== 'string') return null;
      const reference = this.normalizeReference(fragment['entity']);
      const text = repairUtf8Mojibake(fragment['text']);
      normalized.push(reference
        ? { text, entity: reference }
        : { text });
    }
    return normalized;
  }

  private normalizeOptionalRichTextList(
    value: unknown,
  ): { readonly valid: boolean; readonly value?: RagChatRichText[] | null } {
    if (value === undefined) return { valid: true };
    if (value === null) return { valid: true, value: null };
    if (!Array.isArray(value)) return { valid: false };
    const result: RagChatRichText[] = [];
    for (const line of value as unknown[]) {
      const normalized = this.normalizeRichText(line);
      if (!normalized) return { valid: false };
      result.push(normalized);
    }
    return { valid: true, value: result };
  }

  private normalizeGroups(
    value: unknown,
  ): { readonly valid: boolean; readonly value?: RagChatSelectableContent['groups'] } {
    if (value === undefined) return { valid: true };
    if (value === null) return { valid: true, value: null };
    if (!Array.isArray(value)) return { valid: false };
    const result: NonNullable<RagChatSelectableContent['groups']> = [];
    for (const rawGroup of value as unknown[]) {
      if (!this.isRecord(rawGroup)) return { valid: false };
      const heading = this.normalizeRichText(rawGroup['heading']);
      const items = this.normalizeOptionalRichTextList(rawGroup['items']);
      const rawCommon = rawGroup['commonAttributes'];
      const commonAttributes = rawCommon === undefined || rawCommon === null
        ? rawCommon
        : this.normalizeRichText(rawCommon);
      if (!heading || !items.valid || !items.value ||
        (rawCommon !== undefined && rawCommon !== null && !commonAttributes)) return { valid: false };
      result.push({
        heading,
        items: items.value,
        ...(commonAttributes === undefined ? {} : { commonAttributes }),
      });
    }
    return { valid: true, value: result };
  }

  private normalizeReference(value: unknown): ClipboardEntityReference | null {
    if (!this.isRecord(value)) return null;
    const type = value['entityType'];
    const id = value['entityId'];
    const displayLabel = value['displayLabel'];
    const insertionText = value['insertionText'];
    const types: readonly string[] = ['COMPANY', 'APPLICATION', 'SCREEN', 'ROLE', 'USER', 'DEVICE'];
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (typeof type !== 'string' || !types.includes(type) || typeof id !== 'string' || !uuid.test(id) ||
      typeof displayLabel !== 'string' || !displayLabel.trim() || displayLabel.length > 2000 ||
      typeof insertionText !== 'string' || !insertionText.trim() || insertionText.length > 2000) return null;
    return {
      entityType: type as ClipboardEntityType,
      entityId: id,
      displayLabel: repairUtf8Mojibake(displayLabel),
      insertionText: repairUtf8Mojibake(insertionText),
    };
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
