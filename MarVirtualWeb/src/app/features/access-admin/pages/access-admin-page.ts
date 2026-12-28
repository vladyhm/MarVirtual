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
import { RoleRegistrationApiService } from '../services/role-registration-api.service';
import { RoleRegistrationFlow } from '../services/role-registration-flow';
import { RoleApplicationOption, RoleRegistrationField } from '../models/role-registration.models';
import { UserRegistrationApplication, UserRegistrationField, UserRegistrationRole } from '../models/user-registration.models';
import { UserRegistrationApiService } from '../services/user-registration-api.service';
import { resolveUserRegistrationRole } from '../services/user-registration-role-resolution';
import { UserRegistrationFlow } from '../services/user-registration-flow';
import { CompanyApplicationLinkApiService } from '../services/company-application-link-api.service';
import { CompanyApplicationLinkEntity, CompanyApplicationLinkSnapshot } from '../models/company-application-link.models';
import { RoleScreenLinkRole, RoleScreenLinkScreen, RoleScreenLinkSnapshot } from '../models/role-screen-link.models';
import { RoleScreenLinkApiService } from '../services/role-screen-link-api.service';
import { UserRoleLinkApiService } from '../services/user-role-link-api.service';
import { UserCompanyLinkApiService } from '../services/user-company-link-api.service';
import { UserCompanyLinkFlow } from '../services/user-company-link-flow';
import { CompanyLinkOption } from '../models/user-company-link.models';
import { UserRoleLinkRole, UserRoleLinkSnapshot, UserRoleLinkUser } from '../models/user-role-link.models';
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
  RagCatalogSummary,
} from '../models/access-admin-chat.models';

type ClipboardSlots = Readonly<Record<ClipboardEntityType, ClipboardEntityReference | null>>;
type RegistrationChatTurn = Readonly<{ role: 'user' | 'assistant'; content: string }>;

const USER_EMAIL_WITH_NAME = /^([^@\s]+@[^@\s]+\.[^@\s]+)(?:\s+\([^()]+\))?(?:\s*[·•]\s*.+)?$/u;
const APPLICATION_REGISTRATION_COMMAND = 'Dar de alta una aplicación';
const SCREEN_REGISTRATION_COMMAND = 'Da de alta una pantalla';
const ROLE_REGISTRATION_COMMAND = 'Da de alta un rol';
const USER_REGISTRATION_COMMAND = 'Da de alta un usuario';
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
  readonly roleRegistration: RoleRegistrationFlow;
  readonly userRegistration: UserRegistrationFlow;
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
  readonly roleRegistrationActive = signal(false);
  readonly userRegistrationActive = signal(false);
  readonly companyApplicationLinkActive = signal(false);
  readonly companyApplicationLinkStep = signal<'COMPANY' | 'APPLICATION' | 'REVIEW' | 'UNCERTAIN'>('COMPANY');
  readonly companyApplicationLinkCompanies = signal<readonly CompanyApplicationLinkEntity[]>([]);
  readonly companyApplicationLinkApplications = signal<readonly CompanyApplicationLinkEntity[]>([]);
  readonly selectedLinkCompany = signal<(CompanyApplicationLinkEntity & { readonly displayLabel: string }) | null>(null);
  readonly selectedLinkApplication = signal<(CompanyApplicationLinkEntity & { readonly displayLabel: string }) | null>(null);
  readonly companyApplicationLinkTurns = signal<RegistrationChatTurn[]>([]);
  readonly companyApplicationLinkSearchLoading = signal(false);
  readonly companyApplicationLinkSaving = signal(false);
  readonly companyApplicationLinkStatusLoading = signal(false);
  readonly companyApplicationLinkInputError = signal<string | null>(null);
  readonly companyApplicationLinkNotice = signal<{ readonly type: 'info' | 'warning' | 'danger' | 'success'; readonly text: string } | null>(null);
  readonly companyApplicationLinkStatusChecked = signal(false);
  readonly companyApplicationLinkSaved = signal(false);
  readonly companyApplicationLinkSnapshot = signal<CompanyApplicationLinkSnapshot | null>(null);
  readonly roleScreenLinkActive = signal(false);
  readonly roleScreenLinkStep = signal<'ROLE' | 'SCREEN' | 'REVIEW' | 'UNCERTAIN'>('ROLE');
  readonly roleScreenLinkRoles = signal<readonly RoleScreenLinkRole[]>([]);
  readonly roleScreenLinkScreens = signal<readonly RoleScreenLinkScreen[]>([]);
  readonly selectedRoleScreenRole = signal<RoleScreenLinkRole | null>(null);
  readonly selectedRoleScreenScreen = signal<RoleScreenLinkScreen | null>(null);
  readonly roleScreenLinkTurns = signal<RegistrationChatTurn[]>([]);
  readonly roleScreenLinkSearchLoading = signal(false);
  readonly roleScreenLinkSaving = signal(false);
  readonly roleScreenLinkStatusLoading = signal(false);
  readonly roleScreenLinkInputError = signal<string | null>(null);
  readonly roleScreenLinkNotice = signal<{ readonly type: 'info' | 'warning' | 'danger' | 'success'; readonly text: string } | null>(null);
  readonly roleScreenLinkStatusChecked = signal(false);
  readonly roleScreenLinkSaved = signal(false);
  readonly roleScreenLinkSnapshot = signal<RoleScreenLinkSnapshot | null>(null);
  readonly companyUserFlow = new UserCompanyLinkFlow({
    search: (...args) => this.userCompanyLinkApi.search(...args),
    status: ids => this.userCompanyLinkApi.status(ids),
    save: ids => this.userCompanyLinkApi.save(ids),
  } as UserCompanyLinkApiService);
  readonly companyUserTurns = signal<RegistrationChatTurn[]>([]);
  private companyUserReturn: { question: string; clipboard: ClipboardSlots } | null = null;
  readonly userRoleLinkActive = signal(false);
  readonly userRoleLinkStep = signal<'USER' | 'ROLE' | 'REVIEW' | 'UNCERTAIN'>('USER');
  readonly userRoleLinkUsers = signal<readonly UserRoleLinkUser[]>([]);
  readonly userRoleLinkRoles = signal<readonly UserRoleLinkRole[]>([]);
  readonly selectedUserRoleLinkUser = signal<UserRoleLinkUser | null>(null);
  readonly selectedUserRoleLinkRole = signal<UserRoleLinkRole | null>(null);
  readonly userRoleLinkTurns = signal<RegistrationChatTurn[]>([]);
  readonly userRoleLinkSearchLoading = signal(false);
  readonly userRoleLinkSaving = signal(false);
  readonly userRoleLinkStatusLoading = signal(false);
  readonly userRoleLinkInputError = signal<string | null>(null);
  readonly userRoleLinkNotice = signal<{ readonly type: 'info' | 'warning' | 'danger' | 'success'; readonly text: string } | null>(null);
  readonly userRoleLinkStatusChecked = signal(false);
  readonly userRoleLinkSaved = signal(false);
  readonly userRoleLinkSnapshot = signal<UserRoleLinkSnapshot | null>(null);
  readonly screenRegistrationSaved = signal(false);
  readonly guidedRegistrationActive = computed(() => this.companyUserFlow.active() || this.registrationActive() || this.applicationRegistrationActive() || this.screenRegistrationActive() || this.roleRegistrationActive() || this.userRegistrationActive() || this.companyApplicationLinkActive() || this.roleScreenLinkActive() || this.userRoleLinkActive());
  readonly registrationAlertSuccess = computed(() => this.companyUserFlow.saved() || this.companyApplicationLinkSaved() || this.roleScreenLinkSaved() || this.userRoleLinkSaved()
    || (this.roleRegistrationActive() ? this.roleRegistration.snapshot()?.status === 'COMMITTED'
    : this.screenRegistrationActive()
    ? this.screenRegistration.snapshot()?.status === 'COMMITTED'
    : this.roleRegistrationSaved() || this.screenRegistrationSaved() || (this.registrationActive() || this.applicationRegistrationActive())));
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
  readonly roleRegistrationChatTurns = signal<RegistrationChatTurn[]>([]);
  readonly roleApplications = signal<readonly RoleApplicationOption[]>([]);
  readonly selectedRoleApplication = signal<RoleApplicationOption | null>(null);
  readonly roleRegistrationInputError = signal<string | null>(null);
  readonly roleRegistrationFieldInvalid = signal(false);
  readonly roleRegistrationSaved = signal(false);
  readonly roleEditingField = signal<RoleRegistrationField | null>(null);
  readonly roleSelectorLoading = signal(false);
  readonly userRegistrationChatTurns = signal<RegistrationChatTurn[]>([]);
  readonly userApplications = signal<readonly UserRegistrationApplication[]>([]);
  readonly selectedUserApplication = signal<UserRegistrationApplication | null>(null);
  readonly userRoles = signal<readonly UserRegistrationRole[]>([]);
  readonly selectedUserRole = signal<UserRegistrationRole | null>(null);
  readonly userSelectorLoading = signal(false);
  readonly userRegistrationInputError = signal<string | null>(null);
  readonly userRegistrationFieldInvalid = signal(false);
  readonly userEditingField = signal<UserRegistrationField | null>(null);
  readonly userPassword = signal('');
  readonly userPasswordInvalid = signal(false);
  readonly userRegistrationSteps: readonly { readonly field: UserRegistrationField; readonly label: string }[] = [
    { field: 'EMAIL', label: 'Correo' }, { field: 'APPLICATION', label: 'Aplicación' },
    { field: 'ROLE', label: 'Rol' }, { field: 'NAME', label: 'Nombre (cuenta nueva)' },
    { field: 'PHONE', label: 'Teléfono (cuenta nueva)' },
  ];
  readonly conversationSearch = signal('');
  readonly selectedConversationId = signal<string | null>(null);
  readonly loadingHistory = signal(false);
  readonly loadingConversation = signal(false);
  readonly sendingMessage = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly clipboard = signal<ClipboardSlots>(emptyClipboardSlots());
  readonly catalogSummary = signal<RagCatalogSummary | null>(null);
  readonly catalogSummaryLoading = signal(true);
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
    private readonly roleRegistrationApi: RoleRegistrationApiService,
    private readonly userRegistrationApi: UserRegistrationApiService,
    private readonly companyApplicationLinkApi: CompanyApplicationLinkApiService,
    private readonly roleScreenLinkApi: RoleScreenLinkApiService,
    private readonly userRoleLinkApi: UserRoleLinkApiService,
    private readonly userCompanyLinkApi: UserCompanyLinkApiService,
  ) {
    this.registration = new CompanyRegistrationFlow(chatService);
    this.applicationRegistration = new ApplicationRegistrationFlow(applicationRegistrationApi);
    this.screenRegistration = new ScreenRegistrationFlow(screenRegistrationApi);
    this.roleRegistration = new RoleRegistrationFlow(roleRegistrationApi);
    this.userRegistration = new UserRegistrationFlow(userRegistrationApi);
  }

  private savedCaret: SavedCaret | null = null;
  private registrationReturnDraft: SavedCaret | null = null;
  private registrationReturnQuestion = '';
  private registrationReturnConversationId: string | null = null;
  private registrationReturnMessages: RagChatMessage[] = [];
  private registrationReturnConversations: RagChatConversation[] = [];
  private applicationRegistrationTemporary = false;
  private screenCreationRequestId: string | null = null;
  private roleCreationRequestId: string | null = null;
  private userCreationRequestId: string | null = null;
  private userRoleLinkPreviousClipboard: ClipboardSlots | null = null;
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
  private readonly onViewportResize = (): void => this.scrollToLatestMessage();

  async startCompanyUserLink() {
    if (!this.pageActive || this.guidedRegistrationActive() || this.sendingMessage() || this.loadingConversation()) return;
    this.companyUserReturn = { question: this.question(), clipboard: this.clipboard() };
    this.question.set('');
    this.companyUserTurns.set([{ role: 'user', content: 'Vincular compañía, aplicación y usuario' }]);
    await this.companyUserFlow.start(this.clipboard());
    if (this.companyUserFlow.active() && this.companyUserFlow.step() !== 'REVIEW')
      this.companyUserTurns.update(t => [...t, { role: 'assistant', content: this.companyUserFlow.prompt() }]);
  }

  async searchCompanyUserLink(query: string) {
    this.companyUserTurns.update(t => [...t, { role: 'user', content: query }]);
    await this.companyUserFlow.search(query);
  }

  async selectCompanyUserLink(option: CompanyLinkOption) {
    await this.companyUserFlow.select(option);
    this.companyUserTurns.update(t => [...t, { role: 'assistant', content: this.companyUserFlow.prompt() }]);
  }

  closeCompanyUserLink() {
    if (this.companyUserFlow.busy()) return;
    const saved = this.companyUserFlow.saved();
    this.companyUserFlow.close();
    if (!saved && this.companyUserReturn) {
      this.question.set(this.companyUserReturn.question);
      this.clipboard.set(this.companyUserReturn.clipboard);
    }
    this.companyUserReturn = null;
    this.companyUserTurns.set([]);
  }

  async startUserRoleLink(): Promise<void> {
    if (!this.pageActive || this.guidedRegistrationActive() || this.sendingMessage() || this.loadingConversation()) return;
    const user = this.clipboard().USER;
    const role = this.clipboard().ROLE;
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()];
    this.registrationReturnConversations = [...this.conversations()];
    this.userRoleLinkPreviousClipboard = this.clipboard();
    this.userRoleLinkActive.set(true);
    this.userRoleLinkSaved.set(false);
    this.userRoleLinkSnapshot.set(null);
    this.userRoleLinkStatusChecked.set(false);
    this.userRoleLinkInputError.set(null);
    this.userRoleLinkNotice.set({ type: 'info', text: 'Selecciona el usuario y el rol que deseas vincular.' });
    this.userRoleLinkTurns.set([{ role: 'user', content: 'Vincular usuario con rol' }]);
    this.question.set('');
    this.savedCaret = null;
    this.selectedUserRoleLinkUser.set(null);
    this.selectedUserRoleLinkRole.set(null);
    this.userRoleLinkUsers.set([]);
    this.userRoleLinkRoles.set([]);

    const [resolvedUser, resolvedRole] = await Promise.all([
      user ? this.resolveClipboardUserRoleUser(user.entityId, user.insertionText) : Promise.resolve(null),
      role ? this.resolveClipboardUserRole(role.entityId, role.insertionText) : Promise.resolve(null),
    ]);
    if (!this.userRoleLinkActive()) return;
    this.selectedUserRoleLinkUser.set(resolvedUser);
    this.selectedUserRoleLinkRole.set(resolvedRole);
    this.userRoleLinkStep.set(resolvedUser ? (resolvedRole ? 'REVIEW' : 'ROLE') : 'USER');
    if (!resolvedUser) this.userRoleLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué usuario existente deseas asignar?' }]);
    else if (!resolvedRole) this.userRoleLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué rol deseas asignar?' }]);
    if (resolvedUser && resolvedRole) await this.checkUserRoleLinkStatus();
    else if ((user && !resolvedUser) || (role && !resolvedRole)) {
      this.userRoleLinkNotice.set({ type: 'warning', text: role && !resolvedRole
        ? 'El rol seleccionado no está disponible para asignación. Solo se pueden asignar roles de aplicaciones activas que tengan al menos una pantalla activa; revisa el vínculo Rol–Pantalla o elige otro rol.'
        : 'El usuario seleccionado no está disponible para asignación. Elige una cuenta vigente del catálogo.' });
    }
    this.scrollToLatestMessage();
    this.focusQuestionInput(0);
  }

  private async resolveClipboardUserRoleUser(id: string, label: string): Promise<UserRoleLinkUser | null> {
    try {
      const candidates = /^[0-9a-f-]{36}$/i.test(id) ? await this.userRoleLinkApi.userById(id) : await this.userRoleLinkApi.searchUsers(label);
      const normalize = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
      const exact = candidates.filter((candidate) => [candidate.email, candidate.userName, candidate.name].some((value) => normalize(value) === normalize(label)) || candidate.userId.toLocaleLowerCase() === id.toLocaleLowerCase());
      if (exact.length === 1) return exact[0];
      const parsedEmail = /[\w.!#$%&'*+/=?^`{|}~-]+@[\w.-]+\.[A-Za-z]{2,}/u.exec(label)?.[0];
      if (parsedEmail && !candidates.length) {
        const byEmail = await this.userRoleLinkApi.searchUsers(parsedEmail);
        const matches = byEmail.filter((candidate) => normalize(candidate.email) === normalize(parsedEmail));
        if (matches.length === 1) return matches[0];
      }
      return null;
    } catch { return null; }
  }

  private async resolveClipboardUserRole(id: string, label: string): Promise<UserRoleLinkRole | null> {
    try {
      const numericId = Number(id);
      const candidates = Number.isSafeInteger(numericId) && numericId > 0
        ? await this.userRoleLinkApi.roleById(numericId)
        : await this.userRoleLinkApi.searchRoles(label);
      const normalize = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
      const exact = candidates.filter((candidate) => candidate.roleId === numericId || [candidate.name, `${candidate.name} · ${candidate.applicationName} (${candidate.applicationCode})`, `${candidate.name}-${candidate.applicationCode}`, `${candidate.name}-${candidate.applicationName}`].some((value) => normalize(value) === normalize(label)));
      return exact.length === 1 ? exact[0] : null;
    } catch { return null; }
  }

  userRoleLinkPrompt(): string {
    if (this.userRoleLinkStep() === 'USER') return '¿Qué usuario existente deseas asignar? Escribe para buscar y selecciona una coincidencia.';
    if (this.userRoleLinkStep() === 'ROLE') return '¿Qué rol deseas asignar? Escribe para buscar y selecciona una coincidencia.';
    return 'Revisa el usuario y el rol antes de Guardar.';
  }

  userRoleLinkUserLabel(user: UserRoleLinkUser | null): string {
    return user ? `${user.name} · ${user.email || user.userName}` : 'Pendiente';
  }

  userRoleLinkRoleLabel(role: UserRoleLinkRole | null): string {
    return role ? `${role.name} · ${role.applicationName} (${role.applicationCode})` : 'Pendiente';
  }

  async searchUserRoleLink(query: string): Promise<void> {
    const step = this.userRoleLinkStep();
    if (!this.userRoleLinkActive() || (step !== 'USER' && step !== 'ROLE')) return;
    this.question.set('');
    this.userRoleLinkInputError.set(null);
    this.userRoleLinkSearchLoading.set(true);
    try {
      const items = step === 'USER' ? await this.userRoleLinkApi.searchUsers(query) : await this.userRoleLinkApi.searchRoles(query);
      if (!this.pageActive || !this.userRoleLinkActive()) return;
      if (step === 'USER') this.userRoleLinkUsers.set(items as readonly UserRoleLinkUser[]);
      else this.userRoleLinkRoles.set(items as readonly UserRoleLinkRole[]);
      const answer = items.length ? `Coincidencias: ${items.length}. Selecciona la opción correcta.`
        : step === 'USER' ? 'No encontré usuarios elegibles coincidentes.' : 'No encontré roles elegibles coincidentes. Deben pertenecer a una aplicación activa y tener al menos una pantalla activa.';
      this.userRoleLinkTurns.update((turns) => [...turns, { role: 'user', content: query }, { role: 'assistant', content: answer }]);
      if (!items.length) this.userRoleLinkNotice.set({ type: 'warning', text: answer });
      this.scrollToLatestMessage();
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.userRoleLinkTurns.update((turns) => [...turns, { role: 'user', content: query }]);
      this.userRoleLinkInputError.set(this.getErrorMessage(error, 'No fue posible buscar coincidencias. Intenta otra vez.'));
    } finally { this.userRoleLinkSearchLoading.set(false); }
  }

  async selectUserRoleLinkUser(user: UserRoleLinkUser): Promise<void> {
    this.selectedUserRoleLinkUser.set(user);
    this.userRoleLinkUsers.set([]);
    this.userRoleLinkTurns.update((turns) => [...turns, { role: 'user', content: this.userRoleLinkUserLabel(user) }, { role: 'assistant', content: 'Usuario seleccionado.' }]);
    this.userRoleLinkStep.set(this.selectedUserRoleLinkRole() ? 'REVIEW' : 'ROLE');
    this.userRoleLinkNotice.set({ type: 'info', text: 'Selecciona un rol elegible para continuar.' });
    if (this.selectedUserRoleLinkRole()) await this.checkUserRoleLinkStatus();
  }

  async selectUserRoleLinkRole(role: UserRoleLinkRole): Promise<void> {
    this.selectedUserRoleLinkRole.set(role);
    this.userRoleLinkRoles.set([]);
    this.userRoleLinkTurns.update((turns) => [...turns, { role: 'user', content: this.userRoleLinkRoleLabel(role) }, { role: 'assistant', content: 'Rol seleccionado.' }]);
    this.userRoleLinkStep.set(this.selectedUserRoleLinkUser() ? 'REVIEW' : 'USER');
    this.userRoleLinkNotice.set({ type: 'info', text: 'Revisa el usuario y el rol antes de Guardar.' });
    if (this.selectedUserRoleLinkUser()) await this.checkUserRoleLinkStatus();
  }

  async editUserRoleLink(field: 'USER' | 'ROLE'): Promise<void> {
    this.userRoleLinkSnapshot.set(null);
    this.userRoleLinkStatusChecked.set(false);
    this.userRoleLinkNotice.set({ type: 'info', text: 'Elige una coincidencia del catálogo.' });
    if (field === 'USER') {
      this.selectedUserRoleLinkUser.set(null);
      this.userRoleLinkStep.set('USER');
      this.userRoleLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué usuario existente deseas asignar?' }]);
    } else {
      this.selectedUserRoleLinkRole.set(null);
      this.userRoleLinkStep.set('ROLE');
      this.userRoleLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué rol deseas asignar?' }]);
    }
  }

  async checkUserRoleLinkStatus(): Promise<void> {
    const user = this.selectedUserRoleLinkUser();
    const role = this.selectedUserRoleLinkRole();
    if (!user || !role || this.userRoleLinkStatusLoading()) return;
    this.userRoleLinkStatusLoading.set(true);
    this.userRoleLinkInputError.set(null);
    try {
      const snapshot = await this.userRoleLinkApi.status(user.userId, role.roleId);
      if (!this.pageActive || !this.userRoleLinkActive()) return;
      this.userRoleLinkSnapshot.set(snapshot);
      this.userRoleLinkStatusChecked.set(true);
      this.userRoleLinkStep.set('REVIEW');
      this.userRoleLinkNotice.set(snapshot.state === 'ASSIGNED'
        ? { type: 'warning', text: 'Este usuario ya tiene asignado ese rol; no se duplicará.' }
        : snapshot.state === 'INTEGRITY_CONFLICT'
          ? { type: 'danger', text: 'La relación existente tiene un estado inconsistente. No se modificará automáticamente.' }
          : snapshot.membershipState === 'INACTIVE'
            ? { type: 'warning', text: 'La membresía de la aplicación está inactiva. Este flujo no la reactiva.' }
            : snapshot.membershipState === 'MISSING'
              ? { type: 'info', text: 'Al Guardar se creará la membresía de la aplicación junto con la asignación del rol.' }
              : { type: 'info', text: 'Revisa los datos y pulsa Guardar para asignar el rol.' });
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.userRoleLinkStep.set('UNCERTAIN');
      this.userRoleLinkSnapshot.set(null);
      this.userRoleLinkStatusChecked.set(false);
      this.userRoleLinkNotice.set({ type: 'danger', text: 'No se pudo consultar el estado del vínculo. Verifica el estado antes de guardar.' });
      this.userRoleLinkInputError.set(this.getErrorMessage(error, 'No fue posible consultar el vínculo.'));
    } finally { this.userRoleLinkStatusLoading.set(false); }
  }

  async confirmUserRoleLink(): Promise<void> {
    const user = this.selectedUserRoleLinkUser();
    const role = this.selectedUserRoleLinkRole();
    if (!user || !role || this.userRoleLinkSaving() || this.userRoleLinkSnapshot()?.state !== 'MISSING' || this.userRoleLinkSnapshot()?.membershipState === 'INACTIVE') return;
    this.userRoleLinkSaving.set(true);
    this.userRoleLinkInputError.set(null);
    try {
      const result = await this.userRoleLinkApi.save(user.userId, role.roleId);
      if (!this.pageActive) return;
      this.userRoleLinkSnapshot.set(result);
      if (result.state === 'CREATED') {
        this.userRoleLinkSaved.set(true);
        await this.finishUserRoleLink(true);
      } else if (result.state === 'ALREADY_ASSIGNED') {
        await this.finishUserRoleLink(false, 'El usuario ya tenía ese rol asignado; no se duplicó.');
      }
    } catch (error: unknown) {
      if (!this.pageActive) return;
      if (error instanceof HttpErrorResponse && error.error?.code === 'MEMBERSHIP_INACTIVE') {
        this.userRoleLinkSnapshot.update((snapshot) => snapshot ? { ...snapshot, membershipState: 'INACTIVE' } : snapshot);
        this.userRoleLinkNotice.set({ type: 'warning', text: 'La membresía de la aplicación está inactiva. Este flujo no la reactiva.' });
        return;
      }
      if (error instanceof HttpErrorResponse && error.error?.code === 'ENTITY_NOT_ELIGIBLE') {
        this.userRoleLinkStep.set('REVIEW');
        this.userRoleLinkSnapshot.set(null);
        this.userRoleLinkStatusChecked.set(false);
        this.userRoleLinkNotice.set({ type: 'danger', text: 'El usuario, rol, aplicación o pantallas ya no son elegibles. Revisa el catálogo.' });
        return;
      }
      if (error instanceof HttpErrorResponse && error.error?.code === 'INTEGRITY_CONFLICT') {
        this.userRoleLinkStep.set('REVIEW');
        this.userRoleLinkSnapshot.set({ ...(this.userRoleLinkSnapshot() as UserRoleLinkSnapshot), state: 'INTEGRITY_CONFLICT' });
        this.userRoleLinkNotice.set({ type: 'danger', text: 'La relación previa es inconsistente. No se realizaron cambios.' });
        return;
      }
      this.userRoleLinkStep.set('UNCERTAIN');
      this.userRoleLinkSnapshot.set(null);
      this.userRoleLinkStatusChecked.set(false);
      this.userRoleLinkNotice.set({ type: 'warning', text: 'No se confirmó el guardado. Consulta el estado de la misma pareja antes de reintentar.' });
      this.userRoleLinkInputError.set(this.getErrorMessage(error, 'No fue posible confirmar el vínculo.'));
    } finally { this.userRoleLinkSaving.set(false); }
  }

  async cancelUserRoleLink(): Promise<void> {
    if (this.userRoleLinkSaving()) return;
    await this.finishUserRoleLink(false);
  }

  private async finishUserRoleLink(saved: boolean, completionMessage?: string): Promise<void> {
    const priorMessages = [...this.registrationReturnMessages];
    const user = this.selectedUserRoleLinkUser();
    const role = this.selectedUserRoleLinkRole();
    if (!saved && this.userRoleLinkPreviousClipboard) this.clipboard.set(this.userRoleLinkPreviousClipboard);
    this.restoreRegistrationContext();
    this.userRoleLinkActive.set(false);
    this.userRoleLinkTurns.set([]);
    this.userRoleLinkUsers.set([]);
    this.userRoleLinkRoles.set([]);
    this.userRoleLinkSnapshot.set(null);
    this.userRoleLinkStep.set('USER');
    this.userRoleLinkNotice.set(null);
    this.userRoleLinkInputError.set(null);
    this.question.set(this.registrationReturnQuestion);
    this.savedCaret = this.registrationReturnDraft;
    this.clearRegistrationReturnContext();
    this.userRoleLinkPreviousClipboard = null;
    if ((saved || completionMessage) && user && role) {
      const content = saved ? `Vínculo creado: ${user.name} con ${role.name} (${role.applicationCode}).` : completionMessage!;
      this.messages.set([...priorMessages, { role: 'assistant', content, presentation: null, intent: null, createdAt: new Date().toISOString() }]);
      this.scrollToLatestMessage();
    }
    if (this.savedCaret) this.focusQuestionInput(this.savedCaret.start);
  }

  async startRoleScreenLink(): Promise<void> {
    if (!this.pageActive || this.guidedRegistrationActive() || this.sendingMessage() || this.loadingConversation()) return;
    const role = this.clipboard().ROLE;
    const screen = this.clipboard().SCREEN;
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()];
    this.registrationReturnConversations = [...this.conversations()];
    this.roleScreenLinkActive.set(true);
    this.roleScreenLinkSaved.set(false);
    this.roleScreenLinkSnapshot.set(null);
    this.roleScreenLinkStatusChecked.set(false);
    this.roleScreenLinkInputError.set(null);
    this.roleScreenLinkNotice.set({ type: 'info', text: 'Selecciona el rol y la pantalla que deseas vincular.' });
    this.roleScreenLinkTurns.set([{ role: 'user', content: 'Vincular rol con pantalla' }]);
    this.question.set('');
    this.savedCaret = null;
    this.selectedRoleScreenRole.set(null);
    this.selectedRoleScreenScreen.set(null);
    this.roleScreenLinkRoles.set([]);
    this.roleScreenLinkScreens.set([]);
    const [resolvedRoleByReference, resolvedScreen] = await Promise.all([
      role ? this.resolveClipboardRoleScreen('ROLE', role.insertionText, role.entityId) : Promise.resolve(null),
      screen ? this.resolveClipboardRoleScreen('SCREEN', screen.insertionText, screen.entityId) : Promise.resolve(null),
    ]);
    // Chat references can carry a descriptive label and a RAG UUID instead of
    // the numeric catalog key. If that label is ambiguous globally, retry the
    // canonical role name within the selected screen's application.
    const resolvedScreenId = resolvedScreen && 'screenId' in resolvedScreen ? resolvedScreen.screenId : undefined;
    const resolvedRole = resolvedRoleByReference ?? (role && resolvedScreenId
      ? await this.resolveClipboardRoleScreen('ROLE', role.insertionText, role.entityId, resolvedScreenId)
      : null);
    if (!this.roleScreenLinkActive()) return;
    const mismatchedApplications = !!resolvedRole && !!resolvedScreen && resolvedRole.applicationId !== resolvedScreen.applicationId;
    if (mismatchedApplications) {
      this.clipboard.update((current) => ({ ...current, ROLE: null }));
    }
    this.selectedRoleScreenRole.set(mismatchedApplications ? null : resolvedRole as RoleScreenLinkRole | null);
    this.selectedRoleScreenScreen.set(resolvedScreen as RoleScreenLinkScreen | null);
    this.roleScreenLinkStep.set(!mismatchedApplications && resolvedRole ? (resolvedScreen ? 'REVIEW' : 'SCREEN') : 'ROLE');
    if (mismatchedApplications) this.roleScreenLinkNotice.set({ type: 'warning', text: 'El rol seleccionado pertenece a otra aplicación. Selecciona un rol de la aplicación de la pantalla.' });
    if (!resolvedRole || mismatchedApplications) this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué rol deseas vincular?' }]);
    else if (!resolvedScreen) this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué pantalla deseas asignar al rol?' }]);
    if (resolvedRole && resolvedScreen && !mismatchedApplications) await this.checkRoleScreenLinkStatus();
    else if ((role && !resolvedRole) || (screen && !resolvedScreen)) {
      this.roleScreenLinkNotice.set({ type: 'warning', text: 'No se pudo validar una de las selecciones superiores. Elige una coincidencia del catálogo para continuar.' });
    }
    this.scrollToLatestMessage();
    this.focusQuestionInput(0);
  }

  private async resolveClipboardRoleScreen(
    type: 'ROLE' | 'SCREEN',
    label: string,
    rawId: string,
    screenContextId?: number,
  ): Promise<RoleScreenLinkRole | RoleScreenLinkScreen | null> {
    const id = Number(rawId);
    try {
      if (Number.isSafeInteger(id) && id > 0) {
        const matches = type === 'ROLE'
          ? await this.roleScreenLinkApi.searchRoleById(id)
          : await this.roleScreenLinkApi.searchScreenById(id);
        const exact = matches.filter((item) => (type === 'ROLE' ? (item as RoleScreenLinkRole).roleId : (item as RoleScreenLinkScreen).screenId) === id);
        if (exact.length === 1) return exact[0];
      }
      const normalize = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
      const value = label.trim();
      const queries = [...new Set([value, value.split('·', 1)[0].trim()].filter(Boolean))];
      for (const query of queries) {
        const matches = type === 'ROLE'
          ? screenContextId
            ? await this.roleScreenLinkApi.searchRoles(query, screenContextId)
            : await this.roleScreenLinkApi.searchRoles(query)
          : await this.roleScreenLinkApi.searchScreens(query);
        const normalizedQuery = normalize(query);
        const exact = matches.filter((item) => {
          const variants = type === 'ROLE'
            ? (() => {
                const candidate = item as RoleScreenLinkRole;
                return [candidate.name, `${candidate.name}-${candidate.applicationName}`, `${candidate.name}-${candidate.applicationCode}`, `${candidate.name} · ${candidate.applicationName} (${candidate.applicationCode})`];
              })()
            : (() => {
                const candidate = item as RoleScreenLinkScreen;
                const title = candidate.title || candidate.code;
                return [candidate.code, title, `${title} (${candidate.code})`, `${title} (${candidate.code}) · ${candidate.applicationName} (${candidate.applicationCode})`, `${title} (${candidate.code}) · ${candidate.applicationName}`];
              })();
          return variants.some((variant) => normalize(variant) === normalizedQuery);
        });
        if (exact.length === 1) return exact[0];
      }
      return null;
    } catch { return null; }
  }

  roleScreenLinkPrompt(): string {
    if (this.roleScreenLinkStep() === 'ROLE') return '¿Qué rol deseas vincular? Escribe para buscar y selecciona una coincidencia.';
    if (this.roleScreenLinkStep() === 'SCREEN') return '¿Qué pantalla deseas asignar al rol? Escribe para buscar y selecciona una coincidencia.';
    return 'Revisa el rol y la pantalla antes de Guardar.';
  }

  roleScreenRoleLabel(role: RoleScreenLinkRole | null): string {
    return role ? `${role.name} · ${role.applicationName} (${role.applicationCode})` : 'Pendiente';
  }

  roleScreenScreenLabel(screen: RoleScreenLinkScreen | null): string {
    return screen ? `${screen.title || screen.code} (${screen.code}) · ${screen.applicationName} (${screen.applicationCode})` : 'Pendiente';
  }

  async searchRoleScreenLink(query: string): Promise<void> {
    const step = this.roleScreenLinkStep();
    if (!this.roleScreenLinkActive() || (step !== 'ROLE' && step !== 'SCREEN')) return;
    this.question.set('');
    this.roleScreenLinkInputError.set(null);
    this.roleScreenLinkSearchLoading.set(true);
    try {
      const role = this.selectedRoleScreenRole();
      const screen = this.selectedRoleScreenScreen();
      let items = step === 'ROLE'
        ? await this.roleScreenLinkApi.searchRoles(query, screen?.screenId)
        : await this.roleScreenLinkApi.searchScreens(query, role?.roleId);
      if (!items.length) {
        const fallback = this.roleScreenLinkFallbackQuery(step, query, screen);
        if (fallback && fallback !== query.trim()) {
          items = step === 'ROLE'
            ? await this.roleScreenLinkApi.searchRoles(fallback, screen?.screenId)
            : await this.roleScreenLinkApi.searchScreens(fallback, role?.roleId);
        }
      }
      if (!this.pageActive || !this.roleScreenLinkActive()) return;
      if (step === 'ROLE' && items.length === 1) {
        this.roleScreenLinkTurns.update((turns) => [...turns,
          { role: 'user', content: query },
          { role: 'assistant', content: 'Rol seleccionado.' },
        ]);
        await this.selectRoleScreenRole((items as readonly RoleScreenLinkRole[])[0], false);
        return;
      }
      if (step === 'ROLE') this.roleScreenLinkRoles.set(items as readonly RoleScreenLinkRole[]);
      else this.roleScreenLinkScreens.set(items as readonly RoleScreenLinkScreen[]);
      this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'user', content: query }, { role: 'assistant', content: items.length
        ? `Coincidencias: ${items.length}. Selecciona la opción correcta.`
        : step === 'ROLE' ? 'No encontré roles elegibles coincidentes.' : 'No encontré pantallas activas de la aplicación del rol.' }]);
      if (!items.length) this.roleScreenLinkNotice.set({ type: 'warning', text: step === 'ROLE' ? 'No hay roles elegibles coincidentes.' : 'No hay pantallas activas coincidentes para la aplicación del rol.' });
      this.scrollToLatestMessage();
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'user', content: query }]);
      this.roleScreenLinkInputError.set(this.getErrorMessage(error, 'No fue posible buscar coincidencias. Intenta otra vez.'));
    } finally { this.roleScreenLinkSearchLoading.set(false); }
  }

  private roleScreenLinkFallbackQuery(
    step: 'ROLE' | 'SCREEN',
    query: string,
    screen: RoleScreenLinkScreen | null,
  ): string | null {
    const value = query.trim();
    if (step === 'SCREEN') {
      const leftLabel = value.split('·', 1)[0].trim();
      const code = leftLabel.match(/\(([^()]*)\)\s*$/)?.[1]?.trim();
      return code || null;
    }
    if (!screen) return null;
    const roleName = value.split('·', 1)[0].trim();
    if (roleName && roleName !== value) return roleName;
    const suffixes = [screen.applicationName, screen.applicationCode]
      .filter((suffix): suffix is string => Boolean(suffix?.trim()))
      .sort((left, right) => right.length - left.length);
    for (const suffix of suffixes) {
      const escaped = suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = value.match(new RegExp(`^(.+?)[\\s-]+${escaped}(?:\\s*\\([^()]*\\))?$`, 'i'));
      if (match?.[1]?.trim()) return match[1].trim();
    }
    return null;
  }

  async selectRoleScreenRole(role: RoleScreenLinkRole, announce = true): Promise<void> {
    this.selectedRoleScreenRole.set(role);
    this.roleScreenLinkRoles.set([]);
    if (announce) this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'user', content: this.roleScreenRoleLabel(role) }, { role: 'assistant', content: 'Rol seleccionado.' }]);
    this.roleScreenLinkStep.set(this.selectedRoleScreenScreen() ? 'REVIEW' : 'SCREEN');
    this.roleScreenLinkNotice.set({ type: 'info', text: 'Selecciona una pantalla activa de la misma aplicación.' });
    if (this.selectedRoleScreenScreen()) await this.checkRoleScreenLinkStatus();
  }

  async selectRoleScreenScreen(screen: RoleScreenLinkScreen): Promise<void> {
    this.selectedRoleScreenScreen.set(screen);
    this.roleScreenLinkScreens.set([]);
    this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'user', content: this.roleScreenScreenLabel(screen) }, { role: 'assistant', content: 'Pantalla seleccionada.' }]);
    this.roleScreenLinkStep.set(this.selectedRoleScreenRole() ? 'REVIEW' : 'ROLE');
    this.roleScreenLinkNotice.set({ type: 'info', text: 'Revisa el vínculo antes de Guardar.' });
    if (this.selectedRoleScreenRole()) await this.checkRoleScreenLinkStatus();
  }

  async editRoleScreenLink(field: 'ROLE' | 'SCREEN'): Promise<void> {
    this.roleScreenLinkSnapshot.set(null);
    this.roleScreenLinkStatusChecked.set(false);
    this.roleScreenLinkNotice.set({ type: 'info', text: 'Elige una coincidencia del catálogo.' });
    if (field === 'ROLE') {
      this.selectedRoleScreenRole.set(null);
      this.roleScreenLinkStep.set('ROLE');
      this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué rol deseas vincular?' }]);
    } else {
      this.selectedRoleScreenScreen.set(null);
      this.roleScreenLinkStep.set('SCREEN');
      this.roleScreenLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Qué pantalla deseas asignar al rol?' }]);
    }
  }

  async checkRoleScreenLinkStatus(): Promise<void> {
    const roleId = this.selectedRoleScreenRole()?.roleId;
    const screenId = this.selectedRoleScreenScreen()?.screenId;
    if (!roleId || !screenId || this.roleScreenLinkStatusLoading()) return;
    this.roleScreenLinkStatusLoading.set(true);
    this.roleScreenLinkInputError.set(null);
    try {
      const snapshot = await this.roleScreenLinkApi.status(roleId, screenId);
      if (!this.pageActive || !this.roleScreenLinkActive()) return;
      this.roleScreenLinkSnapshot.set(snapshot);
      this.roleScreenLinkStatusChecked.set(true);
      this.roleScreenLinkStep.set('REVIEW');
      this.roleScreenLinkNotice.set(snapshot.state === 'LINKED'
        ? { type: 'warning', text: 'Este rol ya tiene asignada esa pantalla; no se duplicará.' }
        : { type: 'info', text: 'Revisa los datos y pulsa Guardar para asignar la pantalla.' });
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.roleScreenLinkStep.set('UNCERTAIN');
      this.roleScreenLinkSnapshot.set(null);
      this.roleScreenLinkStatusChecked.set(false);
      this.roleScreenLinkNotice.set({ type: 'danger', text: 'No se pudo consultar el estado del vínculo. Verifica el estado antes de guardar.' });
      this.roleScreenLinkInputError.set(this.getErrorMessage(error, 'No fue posible consultar el vínculo.'));
    } finally { this.roleScreenLinkStatusLoading.set(false); }
  }

  async confirmRoleScreenLink(): Promise<void> {
    const role = this.selectedRoleScreenRole();
    const screen = this.selectedRoleScreenScreen();
    if (!role || !screen || this.roleScreenLinkSaving() || this.roleScreenLinkSnapshot()?.state !== 'MISSING') return;
    this.roleScreenLinkSaving.set(true);
    this.roleScreenLinkInputError.set(null);
    try {
      const result = await this.roleScreenLinkApi.save(role.roleId, screen.screenId);
      if (!this.pageActive) return;
      this.roleScreenLinkSnapshot.set(result);
      if (result.state === 'CREATED') {
        this.roleScreenLinkSaved.set(true);
        this.roleScreenLinkNotice.set({ type: 'success', text: 'La pantalla quedó asignada al rol.' });
        await this.finishRoleScreenLink(true);
      } else if (result.state === 'ALREADY_LINKED') {
        await this.finishRoleScreenLink(false, 'La pantalla ya estaba asignada a ese rol; no se duplicó.');
      }
    } catch (error: unknown) {
      if (!this.pageActive) return;
      if (error instanceof HttpErrorResponse && error.status === 404 && error.error?.code === 'ENTITY_NOT_ELIGIBLE') {
        this.roleScreenLinkStep.set('REVIEW');
        this.roleScreenLinkSnapshot.set(null);
        this.roleScreenLinkStatusChecked.set(false);
        this.roleScreenLinkNotice.set({ type: 'danger', text: 'El rol y la pantalla ya no son elegibles para vincularse. Revisa el catálogo.' });
        return;
      }
      this.roleScreenLinkStep.set('UNCERTAIN');
      this.roleScreenLinkSnapshot.set(null);
      this.roleScreenLinkStatusChecked.set(false);
      this.roleScreenLinkNotice.set({ type: 'warning', text: 'No se confirmó el guardado. Consulta el estado de la misma pareja antes de reintentar.' });
      this.roleScreenLinkInputError.set(this.getErrorMessage(error, 'No fue posible confirmar el vínculo.'));
    } finally { this.roleScreenLinkSaving.set(false); }
  }

  async cancelRoleScreenLink(): Promise<void> {
    if (this.roleScreenLinkSaving()) return;
    await this.finishRoleScreenLink(false);
  }

  private async finishRoleScreenLink(saved: boolean, completionMessage?: string): Promise<void> {
    const priorMessages = [...this.registrationReturnMessages];
    const role = this.selectedRoleScreenRole();
    const screen = this.selectedRoleScreenScreen();
    if (!saved) this.clipboard.update((current) => ({ ...current, ROLE: null, SCREEN: null }));
    this.restoreRegistrationContext();
    this.roleScreenLinkActive.set(false);
    this.roleScreenLinkTurns.set([]);
    this.roleScreenLinkRoles.set([]);
    this.roleScreenLinkScreens.set([]);
    this.roleScreenLinkSnapshot.set(null);
    this.roleScreenLinkStep.set('ROLE');
    this.roleScreenLinkNotice.set(null);
    this.roleScreenLinkInputError.set(null);
    this.question.set(this.registrationReturnQuestion);
    this.savedCaret = this.registrationReturnDraft;
    this.clearRegistrationReturnContext();
    if ((saved || completionMessage) && role && screen) {
      const content = saved ? `Vínculo creado: ${role.name} con ${screen.title || screen.code}.` : completionMessage!;
      this.messages.set([...priorMessages, { role: 'assistant', content, presentation: null, intent: null, createdAt: new Date().toISOString() }]);
      this.scrollToLatestMessage();
    }
    if (this.savedCaret) this.focusQuestionInput(this.savedCaret.start);
  }

  async startCompanyApplicationLink(): Promise<void> {
    if (!this.pageActive || this.guidedRegistrationActive() || this.sendingMessage() || this.loadingConversation()) return;
    const company = this.clipboard().COMPANY;
    const application = this.clipboard().APPLICATION;
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()];
    this.registrationReturnConversations = [...this.conversations()];
    this.companyApplicationLinkActive.set(true);
    this.companyApplicationLinkSaved.set(false);
    this.companyApplicationLinkSnapshot.set(null);
    this.companyApplicationLinkStatusChecked.set(false);
    this.companyApplicationLinkInputError.set(null);
    this.companyApplicationLinkNotice.set({ type: 'info', text: 'Selecciona la compañía y la aplicación que deseas vincular.' });
    this.companyApplicationLinkTurns.set([{ role: 'user', content: 'Vincular compañía con aplicación' }]);
    this.question.set('');
    this.savedCaret = null;
    this.selectedLinkCompany.set(null);
    this.selectedLinkApplication.set(null);
    this.companyApplicationLinkCompanies.set([]);
    this.companyApplicationLinkApplications.set([]);
    const [resolvedCompany, resolvedApplication] = await Promise.all([
      company ? this.resolveClipboardLinkEntity('COMPANY', company.displayLabel) : Promise.resolve(null),
      application ? this.resolveClipboardLinkEntity('APPLICATION', application.displayLabel) : Promise.resolve(null),
    ]);
    if (!this.companyApplicationLinkActive()) return;
    this.selectedLinkCompany.set(resolvedCompany);
    this.selectedLinkApplication.set(resolvedApplication);
    this.companyApplicationLinkStep.set(resolvedCompany ? (resolvedApplication ? 'REVIEW' : 'APPLICATION') : 'COMPANY');
    if (!resolvedCompany) this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Seleccione la compañía?' }]);
    else if (!resolvedApplication) this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Seleccione la aplicación?' }]);
    if (resolvedCompany && resolvedApplication) await this.checkCompanyApplicationLinkStatus();
    else if ((company && !resolvedCompany) || (application && !resolvedApplication)) {
      this.companyApplicationLinkNotice.set({ type: 'warning', text: 'La selección superior no coincide con un registro activo del catálogo. Elige una coincidencia vigente para continuar.' });
    }
    this.scrollToLatestMessage();
    this.focusQuestionInput(0);
  }

  private async resolveClipboardLinkEntity(entityType: 'COMPANY' | 'APPLICATION', label: string): Promise<(CompanyApplicationLinkEntity & { readonly displayLabel: string }) | null> {
    const match = /^(.*?)(?:\s+\(([^()]*)\))?$/.exec(label.trim());
    const name = match?.[1]?.trim() || label;
    const code = match?.[2]?.trim() || '';
    try {
      const candidates = entityType === 'COMPANY'
        ? await this.companyApplicationLinkApi.searchCompanies(name)
        : await this.companyApplicationLinkApi.searchApplications(name);
      const normalize = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
      const exact = candidates.filter((candidate) => normalize(candidate.name) === normalize(name) && (!code || normalize(candidate.code) === normalize(code)));
      if (exact.length !== 1) {
        if (exact.length > 1) {
          if (entityType === 'COMPANY') this.companyApplicationLinkCompanies.set(exact);
          else this.companyApplicationLinkApplications.set(exact);
        }
        return null;
      }
      const entity = exact[0];
      return { ...entity, displayLabel: entity.code ? `${entity.name} (${entity.code})` : entity.name };
    } catch {
      return null;
    }
  }

  companyApplicationLinkPrompt(): string {
    if (this.companyApplicationLinkStep() === 'COMPANY') return '¿Seleccione la compañía? Escribe para buscar y elige una coincidencia.';
    if (this.companyApplicationLinkStep() === 'APPLICATION') return '¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.';
    return 'Revisa el vínculo y pulsa Guardar.';
  }

  async searchCompanyApplicationLink(query: string): Promise<void> {
    const step = this.companyApplicationLinkStep();
    if (!this.companyApplicationLinkActive() || (step !== 'COMPANY' && step !== 'APPLICATION')) return;
    this.question.set('');
    this.companyApplicationLinkInputError.set(null);
    this.companyApplicationLinkSearchLoading.set(true);
    try {
      const items = step === 'COMPANY'
        ? await this.companyApplicationLinkApi.searchCompanies(query)
        : await this.companyApplicationLinkApi.searchApplications(query);
      if (!this.pageActive || !this.companyApplicationLinkActive()) return;
      if (step === 'COMPANY') this.companyApplicationLinkCompanies.set(items);
      else this.companyApplicationLinkApplications.set(items);
      const answer = items.length
        ? `Coincidencias: ${items.length}. Selecciona la opción correcta por nombre y código.`
        : step === 'COMPANY' ? 'No encontré compañías activas coincidentes.' : 'No encontré aplicaciones activas coincidentes.';
      this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'user', content: query }, { role: 'assistant', content: answer }]);
      if (!items.length) this.companyApplicationLinkNotice.set({ type: 'warning', text: answer });
      this.scrollToLatestMessage();
    } catch (error: unknown) {
      if (!this.pageActive) return;
      this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'user', content: query }]);
      this.companyApplicationLinkInputError.set(this.getErrorMessage(error, 'No fue posible buscar coincidencias. Intenta otra vez.'));
    } finally { this.companyApplicationLinkSearchLoading.set(false); }
  }

  async selectLinkCompany(company: CompanyApplicationLinkEntity): Promise<void> {
    this.selectedLinkCompany.set({ ...company, displayLabel: `${company.name} (${company.code})` });
    this.companyApplicationLinkCompanies.set([]);
    this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'user', content: `${company.name} (${company.code})` }, { role: 'assistant', content: 'Compañía seleccionada.' }]);
    this.companyApplicationLinkStep.set(this.selectedLinkApplication() ? 'REVIEW' : 'APPLICATION');
    this.companyApplicationLinkNotice.set({ type: 'info', text: 'Selecciona una aplicación activa para continuar.' });
    if (this.selectedLinkApplication()) await this.checkCompanyApplicationLinkStatus();
  }

  async selectLinkApplication(application: CompanyApplicationLinkEntity): Promise<void> {
    this.selectedLinkApplication.set({ ...application, displayLabel: `${application.name} (${application.code})` });
    this.companyApplicationLinkApplications.set([]);
    this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'user', content: `${application.name} (${application.code})` }, { role: 'assistant', content: 'Aplicación seleccionada.' }]);
    this.companyApplicationLinkStep.set(this.selectedLinkCompany() ? 'REVIEW' : 'COMPANY');
    if (this.selectedLinkCompany()) await this.checkCompanyApplicationLinkStatus();
  }

  async editCompanyApplicationLink(field: 'COMPANY' | 'APPLICATION'): Promise<void> {
    this.companyApplicationLinkSnapshot.set(null);
    this.companyApplicationLinkStatusChecked.set(false);
    this.companyApplicationLinkNotice.set({ type: 'info', text: 'Elige una coincidencia activa del catálogo.' });
    if (field === 'COMPANY') {
      this.selectedLinkCompany.set(null);
      this.companyApplicationLinkStep.set('COMPANY');
      this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Seleccione la compañía?' }]);
    } else {
      this.selectedLinkApplication.set(null);
      this.companyApplicationLinkStep.set('APPLICATION');
      this.companyApplicationLinkTurns.update((turns) => [...turns, { role: 'assistant', content: '¿Seleccione la aplicación?' }]);
    }
  }

  async checkCompanyApplicationLinkStatus(): Promise<void> {
    const companyId = this.selectedLinkCompany()?.id;
    const applicationId = this.selectedLinkApplication()?.id;
    if (!companyId || !applicationId || this.companyApplicationLinkStatusLoading()) return;
    this.companyApplicationLinkStatusLoading.set(true);
    this.companyApplicationLinkInputError.set(null);
    try {
      const snapshot = await this.companyApplicationLinkApi.status(companyId, applicationId);
      if (!this.pageActive || !this.companyApplicationLinkActive()) return;
      this.companyApplicationLinkSnapshot.set(snapshot);
      this.companyApplicationLinkStatusChecked.set(true);
      this.companyApplicationLinkStep.set('REVIEW');
      if (snapshot.state === 'ACTIVE' || snapshot.state === 'ALREADY_ACTIVE') {
        this.companyApplicationLinkNotice.set({ type: 'warning', text: 'Esta relación ya está activa; no se harán cambios.' });
      } else if (snapshot.state === 'INACTIVE') {
        this.companyApplicationLinkNotice.set({ type: 'warning', text: 'La relación existe, pero está inactiva. No se reactivará desde este flujo.' });
      } else {
        this.companyApplicationLinkNotice.set({ type: 'info', text: 'Revisa los datos y pulsa Guardar para registrar el vínculo.' });
      }
    } catch (error: unknown) {
      if (this.pageActive) {
        this.companyApplicationLinkStep.set('UNCERTAIN');
        this.companyApplicationLinkSnapshot.set(null);
        this.companyApplicationLinkStatusChecked.set(false);
        const notEligible = error instanceof HttpErrorResponse && error.error?.code === 'ENTITY_NOT_ELIGIBLE';
        this.companyApplicationLinkNotice.set({ type: 'danger', text: notEligible
          ? 'La selección ya no corresponde a una compañía y aplicación activas. Revisa las selecciones antes de guardar.'
          : 'No se pudo confirmar el estado del vínculo. Verifica el estado antes de intentar guardar.' });
        this.companyApplicationLinkInputError.set(notEligible
          ? this.getErrorMessage(error, 'La compañía y la aplicación deben existir y estar activas.')
          : null);
      }
    } finally { this.companyApplicationLinkStatusLoading.set(false); }
  }

  async confirmCompanyApplicationLink(): Promise<void> {
    const companyId = this.selectedLinkCompany()?.id;
    const applicationId = this.selectedLinkApplication()?.id;
    if (!companyId || !applicationId || this.companyApplicationLinkSaving() || this.companyApplicationLinkSnapshot()?.state !== 'MISSING') return;
    this.companyApplicationLinkSaving.set(true);
    this.companyApplicationLinkInputError.set(null);
    try {
      const result = await this.companyApplicationLinkApi.save(companyId, applicationId);
      if (!this.pageActive) return;
      this.companyApplicationLinkSnapshot.set(result);
      if (result.state === 'CREATED') {
        this.companyApplicationLinkSaved.set(true);
        await this.finishCompanyApplicationLink(true);
      } else if (result.state === 'ALREADY_ACTIVE') {
        this.companyApplicationLinkNotice.set({ type: 'warning', text: 'El vínculo ya estaba activo; no se duplicó.' });
        await this.finishCompanyApplicationLink(false, 'El vínculo ya estaba activo; no se duplicó.');
      } else if (result.state === 'INACTIVE') {
        this.companyApplicationLinkNotice.set({ type: 'warning', text: 'El vínculo existe, pero está inactivo y no se reactivó.' });
      }
    } catch (error: unknown) {
      if (!this.pageActive) return;
      if (error instanceof HttpErrorResponse && error.status === 409 && error.error?.code === 'LINK_INACTIVE') {
        this.companyApplicationLinkSnapshot.set({ state: 'INACTIVE', companyId, applicationId });
        this.companyApplicationLinkNotice.set({ type: 'warning', text: 'El vínculo existe, pero está inactivo y no se reactivó.' });
        return;
      }
      if (error instanceof HttpErrorResponse && error.status === 404 && error.error?.code === 'ENTITY_NOT_ELIGIBLE') {
        this.companyApplicationLinkStep.set('REVIEW');
        this.companyApplicationLinkSnapshot.set(null);
        this.companyApplicationLinkStatusChecked.set(false);
        this.companyApplicationLinkNotice.set({ type: 'danger', text: 'La selección ya no corresponde a una compañía y aplicación activas. Revisa las selecciones antes de guardar.' });
        this.companyApplicationLinkInputError.set(this.getErrorMessage(error, 'La compañía y la aplicación deben existir y estar activas.'));
        return;
      }
      this.companyApplicationLinkStep.set('UNCERTAIN');
      this.companyApplicationLinkSnapshot.set(null);
      this.companyApplicationLinkStatusChecked.set(false);
      this.companyApplicationLinkNotice.set({ type: 'warning', text: 'No se confirmó el guardado. Consulta el estado antes de volver a intentarlo.' });
      this.companyApplicationLinkInputError.set(this.getErrorMessage(error, 'No fue posible confirmar el vínculo.'));
    } finally { this.companyApplicationLinkSaving.set(false); }
  }

  async cancelCompanyApplicationLink(): Promise<void> {
    if (this.companyApplicationLinkSaving()) return;
    await this.finishCompanyApplicationLink(false);
  }

  private async finishCompanyApplicationLink(saved: boolean, completionMessage?: string): Promise<void> {
    const priorMessages = [...this.registrationReturnMessages];
    const company = this.selectedLinkCompany();
    const application = this.selectedLinkApplication();
    this.restoreRegistrationContext();
    this.companyApplicationLinkActive.set(false);
    this.companyApplicationLinkTurns.set([]);
    this.companyApplicationLinkCompanies.set([]);
    this.companyApplicationLinkApplications.set([]);
    this.companyApplicationLinkSnapshot.set(null);
    this.companyApplicationLinkStep.set('COMPANY');
    this.companyApplicationLinkNotice.set(null);
    this.companyApplicationLinkInputError.set(null);
    this.question.set(this.registrationReturnQuestion);
    this.savedCaret = this.registrationReturnDraft;
    this.clearRegistrationReturnContext();
    if ((saved || completionMessage) && company && application) {
      const content = saved ? `Vínculo creado: ${company.displayLabel} con ${application.displayLabel}.` : completionMessage!;
      this.messages.set([...priorMessages, { role: 'assistant', content, presentation: null, intent: null, createdAt: new Date().toISOString() }]);
      this.scrollToLatestMessage();
    }
    if (this.savedCaret) this.focusQuestionInput(this.savedCaret.start);
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') window.addEventListener('resize', this.onViewportResize);
    if (this.mobilePlaceholderQuery) {
      this.mobileViewport.set(this.mobilePlaceholderQuery.matches);
      this.mobilePlaceholderQuery.addEventListener('change', this.onMobilePlaceholderChange);
    }
    void this.loadConversations();
    void this.loadCatalogSummary();
  }

  async loadCatalogSummary(): Promise<void> {
    try {
      this.catalogSummary.set(await this.chatService.catalogSummary());
    } catch {
      this.catalogSummary.set(null);
    } finally {
      this.catalogSummaryLoading.set(false);
    }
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
    const rawValue = this.question();
    const enteredValue = this.isUserPasswordStep() ? rawValue : rawValue.trim();
    if (!this.pageActive || !enteredValue || this.sendingMessage() || this.registration.busy() || this.applicationRegistration.busy() || this.screenRegistration.busy() || this.roleRegistration.busy() || this.userRegistration.busy() || this.screenSelectorLoading() || this.roleSelectorLoading() || this.userSelectorLoading() || this.userRoleLinkSearchLoading() || this.userRoleLinkSaving() || (enteredValue.length > 2000 && !this.isUserPasswordStep())) return;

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
    if (!this.guidedRegistrationActive() && enteredValue.toLocaleLowerCase() === ROLE_REGISTRATION_COMMAND.toLocaleLowerCase()) {
      this.question.set(''); this.savedCaret = null; await this.startRoleRegistration(); return;
    }
    if (!this.guidedRegistrationActive() && enteredValue.toLocaleLowerCase() === USER_REGISTRATION_COMMAND.toLocaleLowerCase()) {
      this.question.set(''); this.savedCaret = null; await this.startUserRegistration(); return;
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
    if (this.roleRegistrationActive()) {
      if (this.roleRegistration.snapshot()?.currentStep === 'APPLICATION' || this.roleEditingField() === 'APPLICATION') await this.searchRoleApplications(enteredValue);
      else await this.captureRoleRegistrationValue(enteredValue);
      return;
    }
    if (this.userRegistrationActive()) {
      const step = this.userRegistration.snapshot()?.currentStep;
      if (step === 'APPLICATION' || this.userEditingField() === 'APPLICATION') await this.searchUserApplications(enteredValue);
      else if (step === 'ROLE' || this.userEditingField() === 'ROLE') await this.captureUserRole(enteredValue);
      else await this.captureUserRegistrationValue(enteredValue);
      return;
    }
    if (this.companyUserFlow.active()) {
      await this.searchCompanyUserLink(enteredValue);
      return;
    }
    if (this.userRoleLinkActive()) {
      await this.searchUserRoleLink(enteredValue);
      return;
    }
    if (this.roleScreenLinkActive()) {
      await this.searchRoleScreenLink(enteredValue);
      return;
    }
    if (this.companyApplicationLinkActive()) {
      await this.searchCompanyApplicationLink(enteredValue);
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

  async prepareRoleRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.loadingConversation() || this.sendingMessage()) return;
    if (this.question().length > 0) {
      this.companyRegistrationNotice.set('Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de rol.');
      this.focusQuestionInput(this.question().length);
      return;
    }
    await this.startRoleRegistration();
  }

  async startRoleRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.sendingMessage()) return;
    const clipboardApplication = this.clipboard().APPLICATION;
    this.registrationOpening.set(true);
    this.roleRegistrationInputError.set(null); this.roleRegistrationFieldInvalid.set(false); this.roleRegistrationSaved.set(false); this.roleApplications.set([]);
    this.selectedRoleApplication.set(null); this.roleEditingField.set(null); this.roleRegistration.reset();
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()]; this.registrationReturnConversations = [...this.conversations()];
    try {
      this.roleCreationRequestId ??= crypto.randomUUID();
      const opened = await this.roleRegistration.open(this.roleCreationRequestId);
      if (!this.pageActive) return;
      if (!opened || opened.status !== 'PENDING') { this.errorMessage.set(this.roleRegistration.notice() || 'No se pudo iniciar el alta del rol.'); return; }
      this.roleCreationRequestId = null;
      this.selectedConversationId.set(opened.conversationId);
      this.roleRegistrationChatTurns.set([{ role: 'user', content: ROLE_REGISTRATION_COMMAND }, { role: 'assistant', content: opened.message }]);
      this.roleRegistrationActive.set(true); this.question.set(''); this.savedCaret = null;
      if (clipboardApplication) {
        this.selectedRoleApplication.set({ applicationId: clipboardApplication.entityId, name: clipboardApplication.displayLabel, code: '' });
        await this.selectRoleApplication({ applicationId: clipboardApplication.entityId, name: clipboardApplication.displayLabel, code: '' }, false);
      }
      this.scrollToLatestMessage(); this.focusQuestionInput(0);
    } catch (error: unknown) {
      if (this.pageActive) this.errorMessage.set(this.getErrorMessage(error, 'No fue posible iniciar el alta del rol.'));
    } finally { this.registrationOpening.set(false); }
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

  roleCurrentStep(): string | null { return this.roleEditingField() ? 'REVIEW' : this.roleRegistration.snapshot()?.currentStep ?? null; }
  roleApplicationLabel(application: RoleApplicationOption | null): string { return application ? `${application.name} (${application.code})` : 'Pendiente'; }
  roleRegistrationPrompt(): string {
    if (this.roleEditingField()) return this.roleEditingField() === 'APPLICATION' ? '¿En qué aplicación?' : `Corrige ${this.roleEditingField() === 'NAME' ? 'el nombre' : 'la descripción'}.`;
    switch (this.roleRegistration.snapshot()?.currentStep) {
      case 'APPLICATION': return '¿En qué aplicación? Escribe para buscar y selecciona una coincidencia.';
      case 'NAME': return '¿Cuál es el nombre del rol?';
      case 'DESCRIPTION': return '¿Qué descripción tendrá el rol? (Opcional)';
      default: return 'Revisa la aplicación y los datos antes de Guardar.';
    }
  }

  async searchRoleApplications(query: string): Promise<void> {
    if (!this.roleRegistrationActive() || this.roleSelectorLoading() || !query.trim()) return;
    this.roleSelectorLoading.set(true); this.roleApplications.set([]); this.roleRegistrationInputError.set(null);
    try {
      const items = await this.roleRegistrationApiSearch(query.trim());
      if (!this.pageActive || !this.roleRegistrationActive()) return;
      this.roleApplications.set(items);
      this.roleRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: query.trim() }]);
      this.question.set('');
      if (items.length === 1) { await this.selectRoleApplication(items[0], false); return; }
      this.roleRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: items.length ? 'Selecciona la aplicación correcta por nombre y código.' : 'No hay aplicaciones activas coincidentes. Intenta otra búsqueda.' }]);
      this.scrollToLatestMessage();
    } catch (error: unknown) { this.roleRegistrationInputError.set(this.getErrorMessage(error, 'No fue posible buscar aplicaciones.')); }
    finally { this.roleSelectorLoading.set(false); }
  }

  private roleRegistrationApiSearch(query: string): Promise<readonly RoleApplicationOption[]> {
    return this.roleRegistrationApi.searchApplications(query);
  }

  async selectRoleApplication(application: RoleApplicationOption, recordUserSelection = true): Promise<void> {
    if (!this.roleRegistrationActive() || this.roleRegistration.busy()) return;
    const state = await this.roleRegistration.capture('APPLICATION', application.applicationId);
    if (!this.pageActive || !state) return;
    if (state.currentStep !== 'NAME' || state.targetApplicationId?.toLowerCase() !== application.applicationId.toLowerCase()) {
      this.roleRegistrationInputError.set('El servidor no confirmó la aplicación. Selecciona una aplicación activa.'); return;
    }
    this.selectedRoleApplication.set({ ...application, applicationId: state.targetApplicationId });
    this.roleApplications.set([]); this.roleRegistrationInputError.set(null); this.roleEditingField.set(null); this.question.set('');
    this.roleRegistrationChatTurns.update((turns) => [...turns,
      ...(recordUserSelection ? [{ role: 'user' as const, content: this.roleApplicationLabel(application) }] : []),
      { role: 'assistant', content: state.message },
    ]);
    this.scrollToLatestMessage(); this.focusQuestionInput(0);
  }

  async captureRoleRegistrationValue(value: string): Promise<void> {
    if (!this.roleRegistrationActive() || this.roleRegistration.busy()) return;
    const field = this.roleEditingField() ?? (this.roleRegistration.snapshot()?.currentStep === 'NAME' ? 'NAME' : this.roleRegistration.snapshot()?.currentStep === 'DESCRIPTION' ? 'DESCRIPTION' : null);
    if (!field || field === 'APPLICATION') return;
    const normalized = value.trim();
    const max = field === 'NAME' ? 50 : 200;
    if (field === 'NAME' && !normalized) { this.roleRegistrationInputError.set('El nombre del rol es obligatorio.'); this.roleRegistrationFieldInvalid.set(true); return; }
    if (normalized.length > max) { this.roleRegistrationInputError.set(`${field === 'NAME' ? 'El nombre' : 'La descripción'} admite hasta ${max} caracteres.`); this.roleRegistrationFieldInvalid.set(true); return; }
    const result = await this.roleRegistration.capture(field, normalized);
    if (!this.pageActive || !result) return;
    this.roleRegistrationInputError.set(null); this.roleRegistrationFieldInvalid.set(false); this.roleEditingField.set(null); this.question.set('');
    this.roleRegistrationChatTurns.update((turns) => [...turns,
      { role: 'user', content: normalized }, { role: 'assistant', content: result.message },
    ]);
    this.scrollToLatestMessage();
  }

  async omitRoleDescription(): Promise<void> {
    const result = await this.roleRegistration.capture('DESCRIPTION', null);
    if (!this.pageActive || !result) return;
    this.question.set(''); this.roleEditingField.set(null); this.roleRegistrationInputError.set(null); this.roleRegistrationFieldInvalid.set(false);
    this.roleRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: result.message }]); this.scrollToLatestMessage();
  }

  editRoleField(field: RoleRegistrationField): void {
    const state = this.roleRegistration.snapshot();
    if (!state || state.status !== 'PENDING' || state.currentStep !== 'REVIEW') return;
    this.roleEditingField.set(field); this.roleRegistrationInputError.set(null); this.roleRegistrationFieldInvalid.set(false); this.roleApplications.set([]); this.question.set('');
    this.roleRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: this.roleRegistrationPrompt() }]); this.focusQuestionInput(0);
  }

  async confirmRoleRegistration(): Promise<void> {
    const result = await this.roleRegistration.confirm();
    if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') { this.roleRegistrationSaved.set(true); await this.finishRoleRegistration(true, result); }
  }

  async recoverRoleRegistrationStatus(): Promise<void> {
    const result = await this.roleRegistration.status();
    if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') { this.roleRegistrationSaved.set(true); await this.finishRoleRegistration(true, result); }
    else if (result.status === 'CANCELLED' || result.status === 'EXPIRED') await this.finishRoleRegistration(false, result);
  }

  async recoverRoleCapture(): Promise<void> {
    const before = this.roleRegistration.snapshot()?.revision; const submitted = this.question().trim();
    const result = await this.roleRegistration.view(); if (!this.pageActive || !result) return;
    if (before !== null && before !== undefined && result.revision !== null && result.revision > before && submitted) {
      this.roleRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: submitted }, { role: 'assistant', content: result.message }]); this.question.set('');
    } else this.roleRegistration.notice.set('El dato no avanzó en el servidor. Puedes corregirlo o enviarlo de nuevo.');
    this.scrollToLatestMessage();
  }

  async cancelRoleRegistration(): Promise<void> {
    const result = await this.roleRegistration.cancel(); if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') { await this.finishRoleRegistration(true, result); return; }
    await this.finishRoleRegistration(false, result);
  }

  async startUserRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.sendingMessage()) return;
    this.registrationOpening.set(true);
    this.userRegistrationInputError.set(null); this.userRegistrationFieldInvalid.set(false);
    this.userApplications.set([]); this.userRoles.set([]); this.selectedUserApplication.set(null); this.selectedUserRole.set(null);
    this.userEditingField.set(null); this.userPassword.set(''); this.userPasswordInvalid.set(false); this.userRegistration.reset();
    this.registrationReturnQuestion = this.question();
    this.registrationReturnDraft = this.savedCaret && this.savedCaret.value === this.registrationReturnQuestion
      ? { ...this.savedCaret }
      : { value: this.registrationReturnQuestion, start: this.registrationReturnQuestion.length, end: this.registrationReturnQuestion.length };
    this.registrationReturnConversationId = this.selectedConversationId();
    this.registrationReturnMessages = [...this.messages()]; this.registrationReturnConversations = [...this.conversations()];
    try {
      this.userCreationRequestId ??= crypto.randomUUID();
      const opened = await this.userRegistration.open(this.userCreationRequestId);
      if (!this.pageActive) return;
      if (!opened || opened.status !== 'PENDING') { this.errorMessage.set(this.userRegistration.notice() || 'No se pudo iniciar el alta del usuario.'); return; }
      this.userCreationRequestId = null;
      this.selectedConversationId.set(opened.conversationId);
      this.userRegistrationChatTurns.set([{ role: 'user', content: USER_REGISTRATION_COMMAND }, { role: 'assistant', content: opened.message }]);
      this.userRegistrationActive.set(true); this.question.set(''); this.savedCaret = null;
      this.scrollToLatestMessage(); this.focusQuestionInput(0);
    } catch (error: unknown) {
      if (this.pageActive) this.errorMessage.set(this.getErrorMessage(error, 'No fue posible iniciar el alta del usuario.'));
    } finally { this.registrationOpening.set(false); }
  }

  async prepareUserRegistration(): Promise<void> {
    if (!this.pageActive || this.registrationOpening() || this.guidedRegistrationActive() || this.loadingConversation() || this.sendingMessage()) return;
    if (this.question().length > 0) {
      this.companyRegistrationNotice.set('Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de usuario.');
      this.focusQuestionInput(this.question().length);
      return;
    }
    await this.startUserRegistration();
  }

  userRegistrationPrompt(): string {
    if (this.userEditingField()) return `Corrige ${this.userFieldLabel(this.userEditingField()!)}.`;
    const state = this.userRegistration.snapshot();
    if (state?.currentStep === 'REVIEW' && state.existingUser === false) return 'Escribe la contraseña inicial (mínimo 8 caracteres). Se enviará de forma segura y no aparecerá en el chat.';
    switch (state?.currentStep) {
      case 'EMAIL': return '¿Cuál es el correo del usuario?';
      case 'APPLICATION': return '¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.';
      case 'ROLE': return '¿Qué rol debe asignarse?';
      case 'NAME': return '¿Cuál es el nombre de la cuenta nueva?';
      case 'PHONE': return '¿Cuál es el teléfono de la cuenta nueva?';
      default: return 'Revisa los datos y el acceso antes de Guardar.';
    }
  }

  userFieldLabel(field: UserRegistrationField): string {
    return ({ EMAIL: 'el correo', APPLICATION: 'la aplicación', ROLE: 'el rol', NAME: 'el nombre', PHONE: 'el teléfono' })[field];
  }

  async searchUserApplications(query: string): Promise<void> {
    if (!this.userRegistrationActive() || this.userSelectorLoading() || !query.trim()) return;
    this.userSelectorLoading.set(true); this.userApplications.set([]); this.userRegistrationInputError.set(null);
    try {
      const items = await this.userRegistrationApi.searchApplications(query.trim());
      if (!this.pageActive || !this.userRegistrationActive()) return;
      this.userApplications.set(items); this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: query.trim() }]); this.question.set('');
      if (items.length === 1) { await this.selectUserApplication(items[0], false); return; }
      this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: items.length ? 'Selecciona la aplicación correcta por nombre y código.' : 'No hay aplicaciones activas coincidentes. Intenta otra búsqueda.' }]);
      this.scrollToLatestMessage();
    } catch (error: unknown) { this.userRegistrationInputError.set(this.getErrorMessage(error, 'No fue posible buscar aplicaciones.')); }
    finally { this.userSelectorLoading.set(false); }
  }

  async selectUserApplication(application: UserRegistrationApplication, recordUserSelection = true): Promise<void> {
    if (!this.userRegistrationActive() || this.userRegistration.busy()) return;
    const result = await this.userRegistration.capture('APPLICATION', application.applicationId);
    if (!this.pageActive) return;
    if (!result) { this.userRegistrationInputError.set(this.userRegistration.notice() ?? 'No se confirmó la aplicación.'); return; }
    if (result.targetApplicationId?.toLowerCase() !== application.applicationId.toLowerCase() || result.currentStep !== 'ROLE') {
      this.userRegistrationInputError.set('El servidor no confirmó la aplicación. Selecciona una aplicación activa.'); return;
    }
    this.selectedUserApplication.set(application); this.userApplications.set([]); this.userRegistrationInputError.set(null); this.userEditingField.set(null); this.question.set('');
    this.userRegistrationChatTurns.update((turns) => [
      ...turns,
      ...(recordUserSelection ? [{ role: 'user' as const, content: `${application.name} (${application.code})` }] : []),
      { role: 'assistant', content: result.message },
    ]);
    try {
      this.userRoles.set(await this.userRegistrationApi.roles(application.applicationId));
      if (!this.userRoles().length) this.userRegistrationInputError.set('Esta aplicación no tiene roles con pantallas activas. Cambia de aplicación o cancela el alta.');
      else {
        const reference = this.clipboard().ROLE;
        const role = reference && resolveUserRegistrationRole(this.userRoles(), application, reference.insertionText || reference.displayLabel, reference);
        if (role) await this.selectUserRole(role, false);
      }
    } catch (error: unknown) { this.userRegistrationInputError.set(this.getErrorMessage(error, 'No fue posible cargar los roles elegibles.')); }
    this.scrollToLatestMessage(); this.focusQuestionInput(0);
  }

  async captureUserRole(value: string): Promise<void> {
    const application = this.selectedUserApplication();
    const role = application ? resolveUserRegistrationRole(this.userRoles(), application, value) : null;
    if (!role) { this.userRegistrationInputError.set('Selecciona un rol de la lista de la aplicación.'); return; }
    await this.selectUserRole(role);
  }

  async selectUserRole(role: UserRegistrationRole, recordUserSelection = true): Promise<void> {
    if (!this.userRegistrationActive() || this.userRegistration.busy()) return;
    const result = await this.userRegistration.capture('ROLE', String(role.roleId));
    if (!this.pageActive) return;
    if (!result) { this.userRegistrationInputError.set(this.userRegistration.notice() ?? 'No se confirmó el rol.'); return; }
    if (result.targetRoleId !== role.roleId || result.currentStep === 'ROLE') { this.userRegistrationInputError.set('El servidor no confirmó el rol. Selecciona un rol elegible.'); return; }
    this.selectedUserRole.set(role); this.userRegistrationInputError.set(null); this.userRegistrationFieldInvalid.set(false); this.userEditingField.set(null); this.question.set('');
    this.userRegistrationChatTurns.update((turns) => [...turns, ...(recordUserSelection ? [{ role: 'user' as const, content: role.name }] : []), { role: 'assistant', content: result.message }]);
    this.scrollToLatestMessage(); this.focusQuestionInput(0);
  }

  async captureUserRegistrationValue(value: string): Promise<void> {
    if (!this.userRegistrationActive() || this.userRegistration.busy()) return;
    const state = this.userRegistration.snapshot();
    if (state?.currentStep === 'REVIEW' && state.existingUser === false && !this.userEditingField()) {
      if (value.length < 8) { this.userPasswordInvalid.set(true); this.userRegistrationInputError.set('La contraseña debe tener al menos 8 caracteres.'); return; }
      this.userPassword.set(value); this.userRegistration.allowConfirm(); this.userPasswordInvalid.set(false); this.userRegistrationInputError.set(null); this.question.set('');
      this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: 'Contraseña capturada de forma segura. Revisa el resumen antes de Guardar.' }]);
      this.scrollToLatestMessage(); return;
    }
    const field = this.userEditingField() ?? state?.currentStep;
    if (!field || !['EMAIL', 'NAME', 'PHONE'].includes(field)) return;
    const normalized = value.trim();
    if (!normalized) { this.userRegistrationInputError.set('El dato es obligatorio.'); this.userRegistrationFieldInvalid.set(true); return; }
    if (field === 'EMAIL' && normalized.length > 256) { this.userRegistrationInputError.set('El correo admite hasta 256 caracteres.'); this.userRegistrationFieldInvalid.set(true); return; }
    if (field === 'NAME' && normalized.length > 150) { this.userRegistrationInputError.set('El nombre admite hasta 150 caracteres.'); this.userRegistrationFieldInvalid.set(true); return; }
    if (field === 'PHONE' && normalized.length > 30) { this.userRegistrationInputError.set('El teléfono admite hasta 30 caracteres.'); this.userRegistrationFieldInvalid.set(true); return; }
    const result = await this.userRegistration.capture(field as UserRegistrationField, normalized);
    if (!this.pageActive) return;
    if (!result) { this.userRegistrationInputError.set(this.userRegistration.notice() ?? 'No se confirmó el dato.'); this.userRegistrationFieldInvalid.set(true); return; }
    if (field === 'EMAIL') { this.userPassword.set(''); this.userPasswordInvalid.set(false); }
    this.userRegistrationInputError.set(null); this.userRegistrationFieldInvalid.set(false); this.userEditingField.set(null); this.question.set('');
    this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: normalized }, { role: 'assistant', content: result.message }]);
    this.scrollToLatestMessage();
  }

  editUserField(field: UserRegistrationField): void {
    const state = this.userRegistration.snapshot();
    if (!state || state.status !== 'PENDING' || state.currentStep !== 'REVIEW') return;
    this.userEditingField.set(field); this.userRegistrationInputError.set(null); this.userRegistrationFieldInvalid.set(false); this.userApplications.set([]); this.question.set('');
    if (field === 'ROLE' && state.targetApplicationId) void this.refreshUserRoles(state.targetApplicationId);
    this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: this.userRegistrationPrompt() }]); this.focusQuestionInput(0);
  }

  private async refreshUserRoles(applicationId: string): Promise<void> {
    this.userSelectorLoading.set(true);
    try { this.userRoles.set(await this.userRegistrationApi.roles(applicationId)); }
    catch (error: unknown) { this.userRegistrationInputError.set(this.getErrorMessage(error, 'No fue posible cargar los roles elegibles.')); }
    finally { this.userSelectorLoading.set(false); }
  }

  changeUserApplication(): void {
    const state = this.userRegistration.snapshot();
    if (!state || state.status !== 'PENDING' || !['ROLE', 'REVIEW'].includes(state.currentStep ?? '')) return;
    this.userEditingField.set('APPLICATION'); this.userRegistrationInputError.set(null); this.userApplications.set([]); this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: '¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.' }]); this.focusQuestionInput(0);
  }

  async confirmUserRegistration(): Promise<void> {
    const state = this.userRegistration.snapshot();
    if (state?.existingUser === false && !this.userPassword()) { this.userRegistrationInputError.set('Captura la contraseña inicial antes de Guardar.'); this.userPasswordInvalid.set(true); return; }
    const result = await this.userRegistration.confirm(state?.existingUser === false ? this.userPassword() : null);
    this.userPassword.set('');
    if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') await this.finishUserRegistration(true, result);
  }

  async recoverUserRegistrationStatus(): Promise<void> {
    const result = await this.userRegistration.status();
    this.userPassword.set('');
    if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') await this.finishUserRegistration(true, result);
    else if (result.status === 'CANCELLED' || result.status === 'EXPIRED') await this.finishUserRegistration(false, result);
  }

  async recoverUserCapture(): Promise<void> {
    const before = this.userRegistration.snapshot()?.revision; const submitted = this.question().trim();
    const result = await this.userRegistration.view(); if (!this.pageActive || !result) return;
    if (before !== null && before !== undefined && result.revision !== null && result.revision > before && submitted) {
      this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'user', content: submitted }, { role: 'assistant', content: result.message }]); this.question.set('');
    } else this.userRegistration.notice.set('El dato no avanzó en el servidor. Puedes corregirlo o enviarlo de nuevo.');
    this.scrollToLatestMessage();
  }

  async cancelUserRegistration(): Promise<void> {
    const result = await this.userRegistration.cancel(); if (!this.pageActive || !result) return;
    if (result.status === 'COMMITTED') { await this.finishUserRegistration(true, result); return; }
    await this.finishUserRegistration(false, result);
  }

  private async finishUserRegistration(saved: boolean, result: import('../models/user-registration.models').UserRegistrationSnapshot | null): Promise<void> {
    if (saved && result?.status !== 'COMMITTED') return;
    const previous = [...this.registrationReturnMessages];
    this.userPassword.set(''); this.restoreRegistrationContext(); this.userRegistrationActive.set(false); this.userRegistrationChatTurns.set([]);
    this.userApplications.set([]); this.userRoles.set([]); this.selectedUserApplication.set(null); this.selectedUserRole.set(null); this.userRegistrationInputError.set(null); this.userEditingField.set(null);
    const draft = this.registrationReturnDraft; this.question.set(this.registrationReturnQuestion); this.savedCaret = draft; this.clearRegistrationReturnContext(); this.userRegistration.reset(); this.userCreationRequestId = null;
    if (saved && result?.resultUserId) { this.messages.set([...previous, { role: 'assistant', content: 'Usuario registrado y acceso concedido.', presentation: null, intent: null, createdAt: new Date().toISOString() }]); this.scrollToLatestMessage(); }
    await this.loadConversations(); if (draft) this.focusQuestionInput(draft.start);
  }

  private async finishRoleRegistration(saved: boolean, result: import('../models/role-registration.models').RoleRegistrationSnapshot | null): Promise<void> {
    if (saved && result?.status !== 'COMMITTED') return;
    const previous = [...this.registrationReturnMessages];
    this.restoreRegistrationContext(); this.roleRegistrationActive.set(false); this.roleRegistrationChatTurns.set([]);
    this.roleApplications.set([]); this.selectedRoleApplication.set(null); this.roleRegistrationInputError.set(null); this.roleEditingField.set(null);
    const draft = this.registrationReturnDraft; this.question.set(this.registrationReturnQuestion); this.savedCaret = draft; this.clearRegistrationReturnContext(); this.roleRegistration.reset(); this.roleCreationRequestId = null;
    if (saved && result?.resultRoleId) { this.messages.set([...previous, { role: 'assistant', content: `Rol ${result.name ?? ''} registrado.`, presentation: null, intent: null, createdAt: new Date().toISOString() }]); this.scrollToLatestMessage(); }
    await this.loadConversations(); if (draft) this.focusQuestionInput(draft.start);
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
    if (this.companyUserFlow.active()) return this.companyUserFlow.prompt() + ' Escribe para buscar y selecciona una coincidencia.';
    return this.userRoleLinkActive()
      ? this.userRoleLinkPrompt()
      : this.roleScreenLinkActive()
      ? this.roleScreenLinkPrompt()
      : this.companyApplicationLinkActive()
      ? this.companyApplicationLinkPrompt()
      : this.userRegistrationActive()
      ? this.userRegistrationPrompt()
      : this.roleRegistrationActive()
      ? this.roleRegistrationPrompt()
      : this.screenRegistrationActive()
      ? this.screenRegistrationPrompt()
      : this.applicationRegistrationActive() ? this.applicationRegistrationPrompt() : this.registrationPrompt();
  }

  isUserPasswordStep(): boolean {
    const state = this.userRegistration.snapshot();
    return this.userRegistrationActive() && state?.currentStep === 'REVIEW' && state.existingUser === false && !this.userEditingField();
  }

  userApplicationLabel(application: UserRegistrationApplication | null): string {
    return application ? `${application.name} (${application.code})` : 'Pendiente';
  }

  userStepComplete(step: UserRegistrationField): boolean {
    const state = this.userRegistration.snapshot();
    switch (step) {
      case 'EMAIL': return !!state?.email;
      case 'APPLICATION': return !!state?.targetApplicationId;
      case 'ROLE': return !!state?.targetRoleId;
      case 'NAME': return state?.existingUser === true || !!state?.name;
      case 'PHONE': return state?.existingUser === true || !!state?.phone;
    }
  }

  userStepValue(step: UserRegistrationField): string {
    const state = this.userRegistration.snapshot();
    if (!state) return 'Pendiente';
    if (step === 'EMAIL') return state.email ?? 'Pendiente';
    if (step === 'APPLICATION') return this.userApplicationLabel(this.selectedUserApplication());
    if (step === 'ROLE') return state.roleName ?? 'Pendiente';
    if (step === 'NAME') return state.existingUser ? 'No se modifica' : state.name ?? 'Pendiente';
    return state.existingUser ? 'No se modifica' : state.phone ?? 'Pendiente';
  }

  editUserPassword(): void {
    if (!this.userRegistrationActive() || this.userRegistration.snapshot()?.existingUser !== false) return;
    this.userPassword.set(''); this.userPasswordInvalid.set(false); this.userRegistrationInputError.set(null); this.question.set('');
    this.userRegistrationChatTurns.update((turns) => [...turns, { role: 'assistant', content: this.userRegistrationPrompt() }]); this.focusQuestionInput(0);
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
    if (this.userRegistrationActive() && this.userRegistrationFieldInvalid()) {
      const field = this.userEditingField() ?? this.userRegistration.snapshot()?.currentStep;
      const max = field === 'EMAIL' ? 256 : field === 'NAME' ? 150 : field === 'PHONE' ? 30 : 0;
      if (max > 0 && value.trim().length <= max && value.trim().length > 0) {
        this.userRegistrationFieldInvalid.set(false); this.userRegistrationInputError.set(null);
      }
      if (field === 'REVIEW' && value.length >= 8) { this.userPasswordInvalid.set(false); this.userRegistrationInputError.set(null); }
    }
    if (this.roleRegistrationFieldInvalid() && this.roleRegistrationActive()) {
      const field = this.roleEditingField() ?? this.roleRegistration.snapshot()?.currentStep;
      const normalized = value.trim();
      const max = field === 'NAME' ? 50 : field === 'DESCRIPTION' ? 200 : 0;
      if (max > 0 && normalized.length <= max && (field !== 'NAME' || normalized.length > 0)) {
        this.roleRegistrationFieldInvalid.set(false);
        this.roleRegistrationInputError.set(null);
      }
    }
    this.registrationInputError.set(null);
    if (!this.isUserPasswordStep()) this.registration.draftChanged(value);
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
    if (typeof window !== 'undefined') window.removeEventListener('resize', this.onViewportResize);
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
    this.roleRegistration.reset();
    this.userPassword.set('');
    this.userRegistration.reset();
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
      viewport.scrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      // Recheck after the chat turn has completed its layout update.
      requestAnimationFrame(() => {
        const renderedViewport = this.chatScroll?.nativeElement;
        if (renderedViewport) renderedViewport.scrollTop = Math.max(0, renderedViewport.scrollHeight - renderedViewport.clientHeight);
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
    const numericCatalogId = typeof id === 'string' && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
    const validId = (type === 'ROLE' || type === 'SCREEN')
      ? numericCatalogId || (typeof id === 'string' && uuid.test(id))
      : typeof id === 'string' && uuid.test(id);
    if (typeof type !== 'string' || !types.includes(type) || typeof id !== 'string' || !validId ||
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
