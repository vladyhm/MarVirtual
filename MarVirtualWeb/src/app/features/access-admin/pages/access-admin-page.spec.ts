import '@angular/compiler';
import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { RagChatMessage, RagChatPresentation } from '../models/access-admin-chat.models';
import { AccessAdminChatService } from '../services/access-admin-chat.service';
import { ApplicationRegistrationApiService } from '../services/application-registration-api.service';
import { ScreenRegistrationApiService } from '../services/screen-registration-api.service';
import { RoleRegistrationApiService } from '../services/role-registration-api.service';
import { UserRegistrationApiService } from '../services/user-registration-api.service';
import { CompanyApplicationLinkApiService } from '../services/company-application-link-api.service';
import { RoleScreenLinkApiService } from '../services/role-screen-link-api.service';
import { UserRoleLinkApiService } from '../services/user-role-link-api.service';
import { AccessAdminPage } from './access-admin-page';

describe('SPEC005 Angular chat', () => {
  const registrationConversationId = '00000000-0000-4000-8000-000000000001';
  const registrationViewId = '00000000-0000-4000-8000-000000000002';
  const registrationOperationId = '00000000-0000-4000-8000-000000000003';
  const chat = {
    listConversations: vi.fn(), openConversation: vi.fn(), sendMessage: vi.fn(),
    openCompanyRegistrationView: vi.fn(), captureCompanyRegistration: vi.fn(),
    companyRegistrationStatus: vi.fn(), confirmCompanyRegistration: vi.fn(), rejectCompanyRegistration: vi.fn(),
    cancelGuidedConversation: vi.fn(),
  };
  const guidedApi = {
    openTemporaryConversation: vi.fn(), openView: vi.fn(), capture: vi.fn(), status: vi.fn(), confirm: vi.fn(), cancel: vi.fn(),
  };
  const screenRegistrationApi = {
    open: vi.fn(), view: vi.fn(), searchApplications: vi.fn(), capture: vi.fn(), confirm: vi.fn(), status: vi.fn(), cancel: vi.fn(),
  };
  const userRegistrationApi = {
    open: vi.fn(), view: vi.fn(), searchApplications: vi.fn(), roles: vi.fn(), capture: vi.fn(), confirm: vi.fn(), status: vi.fn(), cancel: vi.fn(),
  };
  const companyApplicationLinkApi = {
    searchCompanies: vi.fn(), searchApplications: vi.fn(), status: vi.fn(), save: vi.fn(),
  };
  const roleScreenLinkApi = {
    searchRoles: vi.fn(), searchRoleById: vi.fn(), searchScreens: vi.fn(), searchScreenById: vi.fn(), status: vi.fn(), save: vi.fn(),
  };
  const userRoleLinkApi = {
    searchUsers: vi.fn(), userById: vi.fn(), searchRoles: vi.fn(), roleById: vi.fn(), status: vi.fn(), save: vi.fn(),
  };
  let capturedName = '';
  let capturedCode = '';

  beforeEach(() => {
    vi.resetAllMocks();
    chat.listConversations.mockResolvedValue([]);
    userRegistrationApi.searchApplications.mockResolvedValue([]);
    userRegistrationApi.roles.mockResolvedValue([]);
    companyApplicationLinkApi.searchCompanies.mockResolvedValue([]);
    companyApplicationLinkApi.searchApplications.mockResolvedValue([]);
    companyApplicationLinkApi.status.mockResolvedValue({ state: 'MISSING', companyId: '00000000-0000-4000-8000-000000000021', applicationId: '00000000-0000-4000-8000-000000000022' });
    companyApplicationLinkApi.save.mockResolvedValue({ state: 'CREATED', companyId: '00000000-0000-4000-8000-000000000021', applicationId: '00000000-0000-4000-8000-000000000022' });
    roleScreenLinkApi.searchRoles.mockResolvedValue([]);
    roleScreenLinkApi.searchRoleById.mockResolvedValue([]);
    roleScreenLinkApi.searchScreens.mockResolvedValue([]);
    roleScreenLinkApi.searchScreenById.mockResolvedValue([]);
    roleScreenLinkApi.status.mockResolvedValue({ state: 'MISSING', roleId: 7, screenId: 8, applicationId: '00000000-0000-4000-8000-000000000022' });
    roleScreenLinkApi.save.mockResolvedValue({ state: 'CREATED', roleId: 7, screenId: 8, applicationId: '00000000-0000-4000-8000-000000000022' });
    userRoleLinkApi.searchUsers.mockResolvedValue([]);
    userRoleLinkApi.userById.mockResolvedValue([]);
    userRoleLinkApi.searchRoles.mockResolvedValue([]);
    userRoleLinkApi.roleById.mockResolvedValue([]);
    userRoleLinkApi.status.mockResolvedValue({ state: 'MISSING', membershipState: 'ACTIVE', userId: '00000000-0000-4000-8000-000000000031', roleId: 7, applicationId: '00000000-0000-4000-8000-000000000022', applicationName: 'RUTTO WEB', applicationCode: 'RUTTO', activeScreenCount: 1 });
    userRoleLinkApi.save.mockResolvedValue({ state: 'CREATED', membershipState: 'ACTIVE', userId: '00000000-0000-4000-8000-000000000031', roleId: 7, applicationId: '00000000-0000-4000-8000-000000000022', applicationName: 'RUTTO WEB', applicationCode: 'RUTTO', activeScreenCount: 1 });
    chat.cancelGuidedConversation.mockResolvedValue({ state: 'CANCELLED_PRESERVED', replayed: false });
    guidedApi.cancel.mockResolvedValue({ state: 'CANCELLED_PRESERVED', replayed: false });
    guidedApi.openTemporaryConversation.mockImplementation(({ flowKind }) => Promise.resolve({
      conversationId: registrationConversationId,
      guidedFlowId: '00000000-0000-4000-8000-000000000007',
      flowKind,
      state: 'OPEN',
      activeStep: 'NAME',
      revision: 1,
      command: { id: 101, text: flowKind === 'COMPANY_REGISTRATION' ? 'Dar de alta una compañía' : 'Dar de alta una aplicación' },
      firstQuestion: { id: 102, text: flowKind === 'COMPANY_REGISTRATION' ? '¿Cómo se llama la compañía?' : '¿Cómo se llama la aplicación?' },
      panel: {
        viewId: '00000000-0000-4000-8000-000000000004', operationId: registrationOperationId,
        revision: 1, state: 'CAPTURING', name: null, code: null, canConfirm: false, isCurrent: true,
      },
      replayed: false,
    }));
    guidedApi.openView.mockResolvedValue({
      version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
      operationId: null, revision: null, state: null, name: null, code: null, errors: [], canConfirm: false,
      isCurrent: true, replayed: false, message: '¿Cómo se llama la aplicación?',
    });
    capturedName = '';
    capturedCode = '';
    chat.openCompanyRegistrationView.mockImplementation((request) => Promise.resolve({
      version: 1, conversationId: request.conversationId, viewId: registrationViewId,
      operationId: null, revision: null, state: null, code: null, name: null, expiresAtUtc: null,
      errors: [], canConfirm: false, canReject: false, replayed: false, isCurrent: true, message: '',
    }));
    chat.captureCompanyRegistration.mockImplementation((request) => {
      if (request.field === 'name') capturedName = request.value;
      else capturedCode = request.value;
      const ready = !!capturedName && !!capturedCode;
      return Promise.resolve({
        version: 1, conversationId: request.conversationId, viewId: request.viewId,
        operationId: request.operationId ?? registrationOperationId,
        revision: request.revision === undefined ? 1 : request.revision + 1,
        state: ready ? 'READY' : 'CAPTURING', code: capturedCode || null, name: capturedName || null,
        expiresAtUtc: new Date(Date.now() + 900_000).toISOString(),
        errors: ready ? [] : [{ field: 'code', code: 'FIELD_REQUIRED', message: 'El código es obligatorio.' }],
        canConfirm: ready, canReject: true, replayed: false, isCurrent: true,
        message: ready ? 'Revisa el resumen.' : '¿Cuál es el código?',
      });
    });
    chat.companyRegistrationStatus.mockImplementation(() => Promise.resolve({
      version: 1, conversationId: registrationConversationId, viewId: registrationViewId,
      operationId: registrationOperationId, revision: 1, state: 'CAPTURING', code: capturedCode || null,
      name: capturedName || null, expiresAtUtc: new Date(Date.now() + 900_000).toISOString(),
      errors: [], canConfirm: false, canReject: true, replayed: false, isCurrent: true, message: 'Estado vigente.',
    }));
    chat.rejectCompanyRegistration.mockImplementation((request) => Promise.resolve({
      version: 1, conversationId: request.conversationId, viewId: request.viewId,
      operationId: request.operationId, revision: request.revision, state: 'CANCELLED',
      code: capturedCode || null, name: capturedName || null, expiresAtUtc: null,
      errors: [], canConfirm: false, canReject: false, replayed: false, isCurrent: true,
      message: 'Se canceló el alta.',
    }));
    chat.openConversation.mockResolvedValue({
      conversation: { conversationId: 'synthetic-chat', title: 'Historial sintético', updatedAt: '2026-12-02T12:00:00Z' },
      messages: [],
    });
    TestBed.configureTestingModule({
      imports: [AccessAdminPage],
      providers: [
        provideRouter([]),
        { provide: AuthSessionService, useValue: {} },
        { provide: AccessAdminChatService, useValue: chat },
        { provide: ApplicationRegistrationApiService, useValue: guidedApi },
        { provide: ScreenRegistrationApiService, useValue: screenRegistrationApi },
        { provide: UserRegistrationApiService, useValue: userRegistrationApi },
        { provide: CompanyApplicationLinkApiService, useValue: companyApplicationLinkApi },
        { provide: RoleScreenLinkApiService, useValue: roleScreenLinkApi },
        { provide: UserRoleLinkApiService, useValue: userRoleLinkApi },
      { provide: RoleRegistrationApiService, useValue: { open: vi.fn(), view: vi.fn(), searchApplications: vi.fn(), capture: vi.fn(), confirm: vi.fn(), status: vi.fn(), cancel: vi.fn() } },
      ],
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  async function send(presentation: RagChatPresentation, answer = 'Fallback de contrato') {
    chat.sendMessage.mockResolvedValue({
      conversationId: 'synthetic-chat',
      answer,
      intent: 'APPLICATION_USER',
      presentation,
    });
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');
    input.value = 'Consulta sintética';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    input.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(chat.sendMessage).toHaveBeenCalledWith({
      question: 'Consulta sintética',
      conversationId: null,
    });
    return fixture.nativeElement.querySelector('.ai-assistant-message');
  }

  it('T005-27/28 muestra un encabezado de SPEC005PQA_APP_A y distingue dos homónimos', async () => {
    const bubble = await send({
      kind: 'results',
      heading: 'Usuarios por aplicación',
      groups: [{
        heading: 'SPEC005PQA_APP_A',
        commonAttributes: 'Estado de los resultados: Activa',
        items: ['SPEC005PQA Homónimo (spec005pqa.vladimir.a)', 'SPEC005PQA Homónimo (spec005pqa.vladimir.b)'],
      }],
    });
    expect(bubble.matches('.bg-light.rounded-3.p-3.ai-msg')).toBe(true);
    expect(bubble.textContent.trim().split('\n')).toEqual([
      'Usuarios por aplicación',
      'SPEC005PQA_APP_A',
      'Estado de los resultados: Activa',
      '• SPEC005PQA Homónimo (spec005pqa.vladimir.a)',
      '• SPEC005PQA Homónimo (spec005pqa.vladimir.b)',
    ]);
  });

  it('SPEC014 precarga rol y pantalla de las tarjetas, consulta el estado y guarda una sola vez', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    const role = { roleId: 7, name: 'Operador', description: null, applicationId, applicationName: 'HINEBA', applicationCode: 'HINEBA' };
    const screen = { screenId: 8, code: 'ORDENES', title: 'Órdenes', route: '/orders', applicationId, applicationName: 'HINEBA', applicationCode: 'HINEBA' };
    roleScreenLinkApi.searchRoleById.mockResolvedValue([role]);
    roleScreenLinkApi.searchScreenById.mockResolvedValue([screen]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '7', displayLabel: 'Operador', insertionText: 'Operador' },
      SCREEN: { entityType: 'SCREEN', entityId: '8', displayLabel: 'Órdenes', insertionText: 'Órdenes' },
      USER: null, DEVICE: null,
    });

    await page.startRoleScreenLink();

    // Las tarjetas se resuelven independientemente para detectar y explicar
    // aplicaciones incompatibles; /status valida después la pareja completa.
    expect(roleScreenLinkApi.searchRoleById).toHaveBeenCalledWith(7);
    expect(roleScreenLinkApi.searchScreenById).toHaveBeenCalledWith(8);
    expect(roleScreenLinkApi.status).toHaveBeenCalledWith(7, 8);
    expect(page.roleScreenLinkSnapshot()?.state).toBe('MISSING');
    expect(page.roleScreenLinkActive()).toBe(true);
    await page.confirmRoleScreenLink();
    expect(roleScreenLinkApi.save).toHaveBeenCalledOnce();
    expect(roleScreenLinkApi.save).toHaveBeenCalledWith(7, 8);
    expect(page.roleScreenLinkActive()).toBe(false);
    expect(page.roleScreenLinkSaved()).toBe(true);
    expect(page.messages().at(-1)?.content).toContain('Vínculo creado: Operador con Órdenes.');
    fixture.destroy();
  });

  it('SPEC014 resuelve IDs de las tarjetas sin buscar por etiquetas compuestas de rol y aplicación', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    roleScreenLinkApi.searchRoleById.mockResolvedValue([{ roleId: 17, name: 'CHOFER', description: null, applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' }]);
    roleScreenLinkApi.searchScreenById.mockResolvedValue([{ screenId: 28, code: 'OPERADORES', title: 'Operadores y Unidades', route: '/operadores', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' }]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '17', displayLabel: 'CHOFER-RUTTO WEB', insertionText: 'CHOFER-RUTTO WEB' },
      SCREEN: { entityType: 'SCREEN', entityId: '28', displayLabel: 'Operadores y Unidades (Operadores) · RUTTO WEB', insertionText: 'Operadores y Unidades (Operadores) · RUTTO WEB' },
      USER: null, DEVICE: null,
    });

    await page.startRoleScreenLink();

    expect(roleScreenLinkApi.searchRoleById).toHaveBeenCalledWith(17);
    expect(roleScreenLinkApi.searchScreenById).toHaveBeenCalledWith(28);
    expect(roleScreenLinkApi.searchRoles).not.toHaveBeenCalled();
    expect(roleScreenLinkApi.searchScreens).not.toHaveBeenCalled();
    expect(page.selectedRoleScreenRole()?.name).toBe('CHOFER');
    expect(page.selectedRoleScreenScreen()?.code).toBe('OPERADORES');
    expect(page.roleScreenLinkStep()).toBe('REVIEW');
    expect(roleScreenLinkApi.status).toHaveBeenCalledWith(17, 28);
    fixture.destroy();
  });

  it('SPEC014 recupera el rol de la tarjeta por etiqueta exacta si su ID no devuelve resultado', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    const role = { roleId: 17, name: 'CHOFER', description: null, applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    const screen = { screenId: 28, code: 'OPERADORES', title: 'Operadores y Unidades', route: '/operadores', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    roleScreenLinkApi.searchRoleById.mockResolvedValue([]);
    roleScreenLinkApi.searchRoles.mockResolvedValue([role]);
    roleScreenLinkApi.searchScreenById.mockResolvedValue([screen]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '17', displayLabel: 'CHOFER-RUTTO', insertionText: 'CHOFER-RUTTO' },
      SCREEN: { entityType: 'SCREEN', entityId: '28', displayLabel: 'Operadores y Unidades', insertionText: 'Operadores y Unidades' },
      USER: null, DEVICE: null,
    });

    await page.startRoleScreenLink();

    expect(roleScreenLinkApi.searchRoleById).toHaveBeenCalledWith(17);
    expect(roleScreenLinkApi.searchRoles).toHaveBeenCalledWith('CHOFER-RUTTO');
    expect(page.selectedRoleScreenRole()).toEqual(role);
    expect(page.roleScreenLinkStep()).toBe('REVIEW');
    expect(roleScreenLinkApi.status).toHaveBeenCalledWith(17, 28);
    fixture.destroy();
  });

  it('SPEC014 precarga una referencia RAG descriptiva por nombre exacto dentro de la aplicación de la pantalla', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    const role = { roleId: 37, name: 'Administrador', description: 'RUTTO', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    const screen = { screenId: 48, code: 'ProgramacionViajes', title: 'Programacion de viajes', route: '/programacion-viajes', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    roleScreenLinkApi.searchRoles.mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([role]);
    roleScreenLinkApi.searchScreens.mockResolvedValue([screen]);
    roleScreenLinkApi.status.mockResolvedValueOnce({ state: 'MISSING', roleId: 37, screenId: 48, applicationId });
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '7fa637cf-5aab-422d-9f11-32c9fab5cf73', displayLabel: 'Administrador · Definido · Descripción: RUTTO', insertionText: 'Administrador · Definido · Descripción: RUTTO' },
      SCREEN: { entityType: 'SCREEN', entityId: 'e10fa9f6-a1e9-4a4c-b027-cda82ab11f70', displayLabel: 'Programacion de viajes (ProgramacionViajes) · RUTTO WEB (RUTTO)', insertionText: 'Programacion de viajes (ProgramacionViajes) · RUTTO WEB (RUTTO)' },
      USER: null, DEVICE: null,
    });

    await page.startRoleScreenLink();

    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(1, 'Administrador · Definido · Descripción: RUTTO');
    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(2, 'Administrador');
    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(3, 'Administrador · Definido · Descripción: RUTTO', 48);
    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(4, 'Administrador', 48);
    expect(page.selectedRoleScreenRole()).toEqual(role);
    expect(page.selectedRoleScreenScreen()).toEqual(screen);
    expect(page.roleScreenLinkSnapshot()?.state).toBe('MISSING');
    expect(roleScreenLinkApi.status).toHaveBeenCalledWith(37, 48);
    fixture.destroy();
  });

  it('SPEC014 reduce una etiqueta descriptiva a nombre de Rol al buscar con la Pantalla seleccionada', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    const screen = { screenId: 48, code: 'ProgramacionViajes', title: 'Programacion de viajes', route: '/programacion-viajes', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    const role = { roleId: 37, name: 'Administrador', description: 'RUTTO', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    roleScreenLinkApi.searchScreenById.mockResolvedValueOnce([screen]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null, ROLE: null,
      SCREEN: { entityType: 'SCREEN', entityId: '48', displayLabel: 'Programacion de viajes', insertionText: 'Programacion de viajes' },
      USER: null, DEVICE: null,
    });
    await page.startRoleScreenLink();
    roleScreenLinkApi.searchRoles.mockResolvedValueOnce([]).mockResolvedValueOnce([role]);
    roleScreenLinkApi.status.mockResolvedValueOnce({ state: 'MISSING', roleId: 37, screenId: 48, applicationId });

    await page.searchRoleScreenLink('Administrador · Definido · Descripción: RUTTO');

    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(1, 'Administrador · Definido · Descripción: RUTTO', 48);
    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(2, 'Administrador', 48);
    expect(page.selectedRoleScreenRole()).toEqual(role);
    expect(page.selectedRoleScreenScreen()).toEqual(screen);
    expect(page.roleScreenLinkSnapshot()?.state).toBe('MISSING');
    expect(roleScreenLinkApi.status).toHaveBeenCalledWith(37, 48);
    fixture.destroy();
  });

  it('SPEC014 reintenta la pantalla por código cuando el rótulo compuesto no da coincidencias', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    const role = { roleId: 17, name: 'CHOFER', description: null, applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    const screen = { screenId: 28, code: 'Operadores', title: 'Oeradores y Unidades', route: '/operadores', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    roleScreenLinkApi.searchRoleById.mockResolvedValue([role]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '17', displayLabel: 'CHOFER', insertionText: 'CHOFER' },
      SCREEN: null, USER: null, DEVICE: null,
    });
    await page.startRoleScreenLink();
    roleScreenLinkApi.searchScreens.mockResolvedValueOnce([]).mockResolvedValueOnce([screen]);

    await page.searchRoleScreenLink('Oeradores y Unidades (Operadores) · RUTTO WEB (RUTTO)');

    expect(roleScreenLinkApi.searchScreens).toHaveBeenNthCalledWith(1, 'Oeradores y Unidades (Operadores) · RUTTO WEB (RUTTO)', 17);
    expect(roleScreenLinkApi.searchScreens).toHaveBeenNthCalledWith(2, 'Operadores', 17);
    expect(page.roleScreenLinkScreens()).toEqual([screen]);
    expect(page.roleScreenLinkTurns().at(-1)?.content).toContain('Coincidencias: 1');
    fixture.destroy();
  });

  it('SPEC014 no precarga un rol de otra aplicación que la pantalla seleccionada', async () => {
    const roleApplicationId = '00000000-0000-4000-8000-000000000022';
    const screenApplicationId = '00000000-0000-4000-8000-000000000023';
    roleScreenLinkApi.searchRoleById.mockResolvedValue([{ roleId: 17, name: 'CHOFER', description: null, applicationId: roleApplicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' }]);
    roleScreenLinkApi.searchScreenById.mockResolvedValue([{ screenId: 28, code: 'OPERADORES', title: 'Operadores y Unidades', route: '/operadores', applicationId: screenApplicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' }]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '17', displayLabel: 'CHOFER-RUTTO WEB', insertionText: 'CHOFER-RUTTO WEB' },
      SCREEN: { entityType: 'SCREEN', entityId: '28', displayLabel: 'Operadores y Unidades', insertionText: 'Operadores y Unidades' },
      USER: null, DEVICE: null,
    });

    await page.startRoleScreenLink();

    expect(page.selectedRoleScreenRole()).toBeNull();
    expect(page.selectedRoleScreenScreen()?.screenId).toBe(28);
    expect(page.roleScreenLinkStep()).toBe('ROLE');
    expect(page.roleScreenLinkNotice()?.text).toContain('otra aplicación');
    expect(page.clipboard().ROLE).toBeNull();
    expect(roleScreenLinkApi.status).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('SPEC014 reintenta el rol por su nombre al filtrar por la pantalla seleccionada', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    const screen = { screenId: 28, code: 'Operadores', title: 'Operadores y Unidades', route: '/operadores', applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    const role = { roleId: 17, name: 'CHOFER', description: null, applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO' };
    roleScreenLinkApi.searchScreenById.mockResolvedValue([screen]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.clipboard.set({
      COMPANY: null, APPLICATION: null, ROLE: null,
      SCREEN: { entityType: 'SCREEN', entityId: '28', displayLabel: 'Operadores y Unidades', insertionText: 'Operadores y Unidades (Operadores) · RUTTO WEB (RUTTO)' },
      USER: null, DEVICE: null,
    });
    await page.startRoleScreenLink();
    roleScreenLinkApi.searchRoles.mockResolvedValueOnce([]).mockResolvedValueOnce([role]);
    roleScreenLinkApi.status.mockResolvedValueOnce({ state: 'MISSING', roleId: 17, screenId: 28, applicationId });

    await page.searchRoleScreenLink('CHOFER-RUTTO WEB');

    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(1, 'CHOFER-RUTTO WEB', 28);
    expect(roleScreenLinkApi.searchRoles).toHaveBeenNthCalledWith(2, 'CHOFER', 28);
    expect(page.selectedRoleScreenRole()).toEqual(role);
    expect(page.roleScreenLinkRoles()).toHaveLength(0);
    expect(page.selectedRoleScreenScreen()?.screenId).toBe(28);
    expect(roleScreenLinkApi.status).toHaveBeenCalledWith(17, 28);
    expect(page.roleScreenLinkStep()).toBe('REVIEW');
    expect(page.roleScreenLinkTurns().at(-1)?.content).toBe('Rol seleccionado.');
    fixture.destroy();
  });

  it('SPEC014 no guarda pareja ya vinculada y permite cancelar sin escritura', async () => {
    const applicationId = '00000000-0000-4000-8000-000000000022';
    roleScreenLinkApi.searchRoleById.mockResolvedValue([{ roleId: 7, name: 'Operador', description: null, applicationId, applicationName: 'HINEBA', applicationCode: 'HINEBA' }]);
    roleScreenLinkApi.searchScreenById.mockResolvedValue([{ screenId: 8, code: 'ORDENES', title: 'Pantalla', route: '/orders', applicationId, applicationName: 'HINEBA', applicationCode: 'HINEBA' }]);
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    roleScreenLinkApi.status.mockResolvedValue({ state: 'LINKED', roleId: 7, screenId: 8, applicationId });
    page.clipboard.set({
      COMPANY: null, APPLICATION: null,
      ROLE: { entityType: 'ROLE', entityId: '7', displayLabel: 'Operador', insertionText: 'Operador' },
      SCREEN: { entityType: 'SCREEN', entityId: '8', displayLabel: 'Pantalla', insertionText: 'Pantalla' },
      USER: null, DEVICE: null,
    });

    await page.startRoleScreenLink();
    await page.confirmRoleScreenLink();

    expect(page.roleScreenLinkSnapshot()?.state).toBe('LINKED');
    expect(roleScreenLinkApi.save).not.toHaveBeenCalled();
    await page.cancelRoleScreenLink();
    expect(page.roleScreenLinkActive()).toBe(false);
    expect(roleScreenLinkApi.save).not.toHaveBeenCalled();
    expect(page.clipboard().ROLE).toBeNull();
    expect(page.clipboard().SCREEN).toBeNull();
    fixture.destroy();
  });

  it('T005-28 mantiene los estados variables junto a cada resultado', async () => {
    const bubble = await send({
      kind: 'results', heading: 'Pantallas por aplicación',
      groups: [{ heading: 'Aplicación sintética (Activa)', items: ['Uno · Activa', 'Dos · Inactiva'] }],
    });
    expect(bubble.textContent.trim().split('\n')).toEqual([
      'Pantallas por aplicación', 'Aplicación sintética (Activa)', '• Uno · Activa', '• Dos · Inactiva',
    ]);
  });

  it('T005-29 muestra el mensaje vacío sin grupos', async () => {
    const heading = 'No encontré registros activos que coincidan con esa consulta.';
    const bubble = await send({ kind: 'empty', heading });
    expect(bubble.textContent.trim()).toBe(heading);
  });

  it('SPEC006 conserva las aclaraciones y resultados vacíos como texto normal', async () => {
    const clarification = '¿Qué aplicación quieres consultar?';
    const clarificationBubble = await send({ kind: 'clarification', heading: clarification });
    expect(clarificationBubble.textContent.trim()).toBe(clarification);
    expect(clarificationBubble.querySelectorAll('button.ai-selectable-reference')).toHaveLength(0);

    const empty = 'No encontré registros activos que coincidan con esa consulta.';
    const emptyBubble = await send({ kind: 'empty', heading: empty });
    expect(emptyBubble.textContent.trim()).toBe(empty);
    expect(emptyBubble.querySelectorAll('button.ai-selectable-reference')).toHaveLength(0);
  });

  it('SPEC012 selecciona automáticamente la única aplicación coincidente', async () => {
    const application = {
      applicationId: '00000000-0000-4000-8000-000000000010', name: 'RUTTO WEB', code: 'RUTTO',
    };
    userRegistrationApi.searchApplications.mockResolvedValue([application]);
    userRegistrationApi.capture.mockResolvedValue({
      version: 1, conversationId: registrationConversationId, viewId: registrationViewId,
      operationId: registrationOperationId, revision: 3, status: 'PENDING', currentStep: 'ROLE',
      email: 'usuario@sintetico.invalid', existingUser: false,
      targetApplicationId: application.applicationId, applicationName: application.name, applicationCode: application.code,
      targetRoleId: null, roleName: null, name: null, phone: null, screens: [], resultUserId: null,
      expiresAtUtc: new Date(Date.now() + 900_000).toISOString(), canConfirm: false, message: '¿Qué rol debe asignarse?',
    });
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.userRegistrationActive.set(true);
    page.userRegistration.snapshot.set({
      version: 1, conversationId: registrationConversationId, viewId: registrationViewId,
      operationId: registrationOperationId, revision: 2, status: 'PENDING', currentStep: 'APPLICATION',
      email: 'usuario@sintetico.invalid', existingUser: false,
      targetApplicationId: null, applicationName: null, applicationCode: null,
      targetRoleId: null, roleName: null, name: null, phone: null, screens: [], resultUserId: null,
      expiresAtUtc: new Date(Date.now() + 900_000).toISOString(), canConfirm: false, message: '¿A qué aplicación tendrá acceso?',
    });

    await page.searchUserApplications('RUTTO WEB');

    expect(userRegistrationApi.searchApplications).toHaveBeenCalledWith('RUTTO WEB');
    expect(userRegistrationApi.capture).toHaveBeenCalledWith(expect.objectContaining({
      operationId: registrationOperationId,
    }), 'APPLICATION', application.applicationId);
    expect(page.userRegistration.snapshot()?.currentStep).toBe('ROLE');
    expect(page.selectedUserApplication()).toEqual(application);
    expect(page.userRegistrationChatTurns().at(-1)?.content).toBe('¿Qué rol debe asignarse?');
    fixture.destroy();
  });

  it('SPEC012 precarga el rol superior elegible después de confirmar la aplicación', async () => {
    const application = { applicationId: '00000000-0000-4000-8000-000000000010', name: 'RUTTOAPP', code: 'RUTTOAPP' };
    const role = { roleId: 7, name: 'Operador', description: null, screens: [] };
    const state = {
      version: 1 as const, conversationId: registrationConversationId, viewId: registrationViewId,
      operationId: registrationOperationId, revision: 3, status: 'PENDING' as const, currentStep: 'ROLE' as const,
      email: 'usuario@sintetico.invalid', existingUser: false, targetApplicationId: application.applicationId,
      applicationName: application.name, applicationCode: application.code, targetRoleId: null, roleName: null,
      name: null, phone: null, screens: [], resultUserId: null, expiresAtUtc: null, canConfirm: false, message: '¿Qué rol debe asignarse?',
    };
    userRegistrationApi.roles.mockResolvedValue([role]);
    userRegistrationApi.capture.mockResolvedValueOnce(state).mockResolvedValueOnce({ ...state, revision: 4, currentStep: 'NAME', targetRoleId: 7, roleName: role.name, message: '¿Cuál es el nombre?' });
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    page.userRegistrationActive.set(true); page.userRegistration.snapshot.set(state);
    page.clipboard.update(s => ({ ...s, ROLE: { entityType: 'ROLE', entityId: '7', displayLabel: 'Operador-RUTTOAPP', insertionText: 'Operador-RUTTOAPP' } }));
    await page.selectUserApplication(application);
    expect(userRegistrationApi.capture).toHaveBeenCalledWith(expect.objectContaining({ currentStep: 'ROLE' }), 'ROLE', '7');
    expect(page.selectedUserRole()).toEqual(role);
    fixture.destroy();
  });

  it('SPEC012 muestra la contraseña como último paso pendiente y usa entrada protegida', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.userRegistrationActive.set(true);
    page.userRegistration.snapshot.set({
      version: 1, conversationId: registrationConversationId, viewId: registrationViewId,
      operationId: registrationOperationId, revision: 7, status: 'PENDING', currentStep: 'REVIEW',
      email: 'usuario@sintetico.invalid', existingUser: false,
      targetApplicationId: '00000000-0000-4000-8000-000000000010', applicationName: 'Aplicación sintética', applicationCode: 'APP-SINT',
      targetRoleId: 1, roleName: 'Rol sintético', name: 'Usuario sintético', phone: '0000000000', screens: [], resultUserId: null,
      expiresAtUtc: new Date(Date.now() + 900_000).toISOString(), canConfirm: false, message: 'Revisa los datos.',
    });
    fixture.detectChanges();

    const timeline = fixture.nativeElement.querySelector('[aria-label="Seguimiento de captura de usuario"]') as HTMLElement;
    const finalStep = timeline.lastElementChild as HTMLElement;
    const passwordInput = fixture.nativeElement.querySelector('input[name="question"]') as HTMLInputElement;

    expect(finalStep.textContent).toContain('Contraseña inicial');
    expect(finalStep.textContent).toContain('Pendiente de captura');
    expect(passwordInput.type).toBe('password');
    expect(passwordInput.getAttribute('aria-label')).toContain('entrada protegida');
    fixture.destroy();
  });

  it('SPEC012 presenta los errores de captura con Default Alert de la plantilla', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.userRegistrationActive.set(true);
    fixture.componentInstance.userRegistrationInputError.set('Escribe un correo válido.');
    fixture.componentInstance.userRegistration.notice.set('Escribe un correo válido.');
    fixture.detectChanges();

    const alertScope = fixture.nativeElement.querySelector('.company-registration-visual-surface > #user-registration-input-error') as HTMLElement;
    const alert = fixture.nativeElement.querySelector('#user-registration-input-error') as HTMLElement;
    expect(alert.classList.contains('alert')).toBe(true);
    expect(alert.classList.contains('alert-danger')).toBe(true);
    expect(alertScope).toBe(alert);
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.textContent).toContain('Escribe un correo válido.');
    expect(fixture.nativeElement.textContent.match(/Escribe un correo válido\./gu)).toHaveLength(1);
    fixture.destroy();
  });

  it('T005-30 reabre el formato estructurado guardado en el historial', async () => {
    const conversation = {
      conversationId: 'synthetic-history',
      title: 'Usuarios por aplicación',
      updatedAt: '2026-12-02T12:00:00Z',
    };
    chat.listConversations.mockResolvedValue([conversation]);
    chat.openConversation.mockResolvedValue({
      conversation,
      messages: [{
        role: 'assistant',
        content: 'Fallback histórico',
        intent: 'APPLICATION_USER',
        createdAt: '2026-12-02T12:00:00Z',
        presentation: {
          kind: 'results',
          heading: 'Usuarios por aplicación',
          groups: [{ heading: 'SPEC005PQA_APP_A', items: ['SPEC005PQA Homónimo (spec005pqa.vladimir.a)'] }],
        },
      }],
    });

    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('.ai-conversation a');
    expect(link.textContent).toContain('Usuarios por aplicación');
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(chat.openConversation).toHaveBeenCalledWith('synthetic-history');
    const bubble = fixture.nativeElement.querySelector('.ai-assistant-message');
    expect(bubble.textContent.trim().split('\n')).toEqual([
      'Usuarios por aplicación',
      'SPEC005PQA_APP_A',
      '• SPEC005PQA Homónimo (spec005pqa.vladimir.a)',
    ]);
    expect(bubble.textContent).not.toContain('Fallback histórico');
  });

  it('SPEC006 muestra una sola fila USER y conserva el correo solo en la referencia', async () => {
    const email01 = 'qa.chat68.01@example.test';
    const email04 = 'qa.chat68.vlady@example.test';
    const user01 = 'SPEC006CHAT68QA_USER01 (Homónimo QA Uno)';
    const user04 = 'SPEC006CHAT68QA_USER (Vlady QA Sintético)';
    const presentation: RagChatPresentation = {
      kind: 'results',
      heading: 'Usuarios por aplicación',
      groups: [{ heading: 'SPEC006CHAT68QA App A', items: [user01, user04] }],
      selectionVersion: 1,
      selectableContent: {
        heading: [{ text: 'Usuarios por aplicación' }],
        groups: [{
          heading: [{ text: 'SPEC006CHAT68QA App A' }],
          items: [
            [{ text: user01, entity: { entityType: 'USER', entityId: '123e4567-e89b-12d3-a456-426614174001', displayLabel: email01, insertionText: email01 } }],
            [{ text: user04, entity: { entityType: 'USER', entityId: '123e4567-e89b-12d3-a456-426614174004', displayLabel: email04, insertionText: email04 } }],
          ],
        }],
      },
    };
    const answer = `Usuarios por aplicación\nSPEC006CHAT68QA App A\n• ${user01}\n• ${user04}`;
    const bubble = await send(presentation, answer);

    const visibleAnswer = bubble.querySelector('p')?.textContent ?? '';
    expect(visibleAnswer.replace(/\s/g, '')).toBe(answer.replace(/\s/g, ''));
    expect(visibleAnswer.match(/SPEC006CHAT68QA_USER01 \(Homónimo QA Uno\)/gu)).toHaveLength(1);
    expect(visibleAnswer.match(/SPEC006CHAT68QA_USER \(Vlady QA Sintético\)/gu)).toHaveLength(1);
    const userReferences = [...bubble.querySelectorAll('[data-selectable-entity="USER"]')];
    expect(userReferences).toHaveLength(2);
    expect(userReferences.map((element) => element.textContent?.trim())).toEqual([user01, user04]);
    expect(userReferences.map((element) => element.getAttribute('aria-label'))).toEqual([
      `Seleccionar ${email01} en Usuarios`,
      `Seleccionar ${email04} en Usuarios`,
    ]);
    expect(visibleAnswer).not.toContain(email01);
    expect(visibleAnswer).not.toContain(email04);

    userReferences[0].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(chat.sendMessage).toHaveBeenCalledTimes(1);
  });

  it('SPEC006 accepts versioned structured references whose box label differs from visible result text', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const message: RagChatMessage = {
      role: 'assistant' as const,
      content: 'Lista legacy visible',
      intent: 'COMPANY_APPLICATION',
      createdAt: '2026-12-02T12:00:00Z',
      presentation: {
        kind: 'results' as const,
        heading: 'Aplicaciones',
        items: ['HINEBA'],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Aplicaciones' }],
          items: [[{
            text: 'HINEBA',
            entity: {
              entityType: 'APPLICATION',
              entityId: '123e4567-e89b-12d3-a456-426614174000',
              displayLabel: 'HINEBA',
              insertionText: 'HINEBA',
            },
          }]],
        },
      },
    };

    expect(page.selectableContent(message)?.items?.[0][0].entity?.entityType).toBe('APPLICATION');
    expect(page.selectableContent({ ...message, presentation: { ...message.presentation!, selectionVersion: 2 } })).toBeNull();

    const differentBoxLabel = structuredClone(message);
    const structuredReference = differentBoxLabel.presentation?.selectableContent?.items?.[0]?.[0]?.entity;
    if (!structuredReference) throw new Error('Expected a synthetic selectable reference.');
    structuredReference.displayLabel = 'HINEBA-GENERAL';
    structuredReference.insertionText = 'HINEBA-GENERAL';
    const normalized = page.selectableContent(differentBoxLabel);
    expect(normalized?.items?.[0][0]).toEqual({
      text: 'HINEBA',
      entity: {
        entityType: 'APPLICATION',
        entityId: '123e4567-e89b-12d3-a456-426614174000',
        displayLabel: 'HINEBA-GENERAL',
        insertionText: 'HINEBA-GENERAL',
      },
    });
    const reference = normalized?.items?.[0][0].entity;
    if (!reference) throw new Error('Expected the independent box label to remain selectable.');
    page.selectEntity(reference);
    page.question.set('¿Qué pantallas tiene ');
    page.insertSelection(reference);
    expect(page.clipboard().APPLICATION?.displayLabel).toBe('HINEBA-GENERAL');
    expect(page.question()).toBe('¿Qué pantallas tiene HINEBA-GENERAL');
    expect(page.assistantText(message)).toContain('HINEBA');

    for (const invalid of [
      { entityType: 'UNRECOGNIZED' },
      { entityId: 'not-a-uuid' },
      { displayLabel: '' },
      { insertionText: '   ' },
      { insertionText: 'x'.repeat(2001) },
    ]) {
      const candidate = structuredClone(message);
      const entity = candidate.presentation?.selectableContent?.items?.[0]?.[0]?.entity;
      if (!entity) throw new Error('Expected a synthetic selectable reference.');
      Object.assign(entity, invalid);
      expect(page.selectableContent(candidate)?.items?.[0][0]).toEqual({ text: 'HINEBA' });
    }

    const malformed = {
      ...message,
      presentation: { ...message.presentation!, selectableContent: { heading: 'invalid' } },
    } as unknown as RagChatMessage;
    expect(page.selectableContent(malformed)).toBeNull();
  });

  it('SPEC014 conserva referencias estructuradas de Rol y Pantalla con IDs enteros de SQL', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const message: RagChatMessage = {
      role: 'assistant', content: 'Catálogo', intent: 'ROLE_SCREEN', createdAt: '2026-12-16T00:00:00Z',
      presentation: {
        kind: 'results', heading: 'Catálogo', selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Catálogo' }],
          items: [[{ text: 'Operador', entity: { entityType: 'ROLE', entityId: '7', displayLabel: 'Operador', insertionText: 'Operador' } }],
            [{ text: 'Órdenes', entity: { entityType: 'SCREEN', entityId: '8', displayLabel: 'Órdenes', insertionText: 'ORDENES' } }]],
        },
      },
    };

    expect(page.selectableContent(message)?.items?.map((item) => item[0].entity?.entityId)).toEqual(['7', '8']);
    fixture.destroy();
  });

  it('SPEC006 inserts at the saved caret without replacing surrounding text or sending', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');
    const prefix = '¿Qué pantallas tiene ';
    input.value = `${prefix}? después`;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    input.setSelectionRange(prefix.length, prefix.length + 1);
    input.dispatchEvent(new Event('select', { bubbles: true }));
    const reference = {
      entityType: 'APPLICATION' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174000',
      displayLabel: 'HINEBA',
      insertionText: 'HINEBA',
    };

    page.insertSelection(reference);
    fixture.detectChanges();

    expect(page.question()).toBe(`${prefix}HINEBA? después`);
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 keeps duplicate labels distinct by structured identity across all six entities', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const entityTypes = ['COMPANY', 'APPLICATION', 'SCREEN', 'ROLE', 'USER', 'DEVICE'] as const;
    const refs = entityTypes.flatMap((entityType, typeIndex) => [0, 1].map((recordIndex) => ({
      entityType,
      entityId: `123e4567-e89b-12d3-a456-4266141740${typeIndex}${recordIndex}`,
      displayLabel: `selección ${entityType} ${recordIndex + 1}`,
      insertionText: `filtro-${entityType.toLowerCase()}-${recordIndex + 1}`,
    })));
    page.messages.set([{
      role: 'assistant', content: 'Respuesta antigua que no debe duplicarse', intent: 'APPLICATION_USER',
      createdAt: '2026-12-07T12:00:00Z',
      presentation: {
        kind: 'results', heading: 'Resultados sintéticos', selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Resultados sintéticos' }],
          items: [...refs.map((entity) => [{ text: 'Mismo nombre', entity }]), [{ text: 'Detalle sin referencia' }]],
        },
      },
    }]);
    fixture.detectChanges();

    const bubble: HTMLElement = fixture.nativeElement.querySelector('.ai-assistant-message');
    expect(bubble.textContent).not.toContain('Respuesta antigua que no debe duplicarse');
    expect(bubble.textContent).toContain('Detalle sin referencia');
    expect(bubble.textContent?.match(/Mismo nombre/gu)).toHaveLength(12);
    const buttons = Array.from(bubble.querySelectorAll('button.ai-selectable-reference')) as HTMLButtonElement[];
    expect(buttons).toHaveLength(12);
    for (const entityType of entityTypes) {
      const typed = buttons.filter((button) => button.getAttribute('data-selectable-entity') === entityType);
      expect(typed).toHaveLength(2);
      expect(typed.map((button) => button.getAttribute('data-entity-id')))
        .toEqual(refs.filter((reference) => reference.entityType === entityType).map((reference) => reference.entityId));
    }

    let followup = 'Consulta de seguimiento';
    for (const entityType of entityTypes) {
      const selected = refs.find((reference) => reference.entityType === entityType)!;
      const button = buttons.find((candidate) => candidate.getAttribute('data-entity-id') === selected.entityId)!;
      button.click();
      expect(page.clipboard()[entityType]).toEqual(selected);
      page.question.set(`${followup} `);
      page.insertSelection(selected);
      followup += ` ${selected.insertionText}`;
      expect(page.question()).toBe(followup);
    }
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 appends without a saved caret and replaces only the matching entity slot', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const makeReference = (entityType: 'APPLICATION' | 'ROLE', entityId: string, displayLabel: string) => ({
      entityType,
      entityId,
      displayLabel,
      insertionText: displayLabel,
    });
    const first = makeReference('APPLICATION', '123e4567-e89b-12d3-a456-426614174000', 'HINEBA');
    const replacement = makeReference('APPLICATION', '123e4567-e89b-12d3-a456-426614174001', 'HINEBAAPP');
    const role = makeReference('ROLE', '123e4567-e89b-12d3-a456-426614174002', 'Operador');
    page.selectEntity(first);
    page.selectEntity(role);
    page.selectEntity(replacement);
    page.question.set('Pantallas de ');
    page.insertSelection(replacement);

    expect(page.clipboard().APPLICATION).toEqual(replacement);
    expect(page.clipboard().ROLE).toEqual(role);
    expect(page.clipboard().COMPANY).toBeNull();
    expect(page.question()).toBe('Pantallas de HINEBAAPP');
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 rejects a draft insertion that would exceed the 2,000 character limit', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const draft = 'x'.repeat(2000);
    page.question.set(draft);
    page.insertSelection({
      entityType: 'APPLICATION',
      entityId: '123e4567-e89b-12d3-a456-426614174000',
      displayLabel: 'HINEBA',
      insertionText: 'HINEBA',
    });

    expect(page.question()).toBe(draft);
    expect(page.errorMessage()).toContain('2.000 caracteres');
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 keeps exactly one structured selection in each of the six entity slots', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const types = ['COMPANY', 'APPLICATION', 'SCREEN', 'ROLE', 'USER', 'DEVICE'] as const;
    const makeReference = (entityType: typeof types[number], n: number) => ({
      entityType,
      entityId: `123e4567-e89b-12d3-a456-${String(n).padStart(12, '0')}`,
      displayLabel: `${entityType}-${n}`,
      insertionText: `${entityType}-${n}`,
    });

    types.forEach((type, index) => page.selectEntity(makeReference(type, index + 1)));
    expect(types.map((type) => page.clipboard()[type]?.entityType)).toEqual([...types]);

    const appReplacement = makeReference('APPLICATION', 99);
    page.selectEntity(appReplacement);
    expect(page.clipboard().APPLICATION).toEqual(appReplacement);
    expect(page.clipboard().COMPANY?.displayLabel).toBe('COMPANY-1');
    expect(page.clipboard().SCREEN?.displayLabel).toBe('SCREEN-3');
    expect(page.clipboard().ROLE?.displayLabel).toBe('ROLE-4');
    expect(page.clipboard().USER?.displayLabel).toBe('USER-5');
    expect(page.clipboard().DEVICE?.displayLabel).toBe('DEVICE-6');
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 stores and inserts only the email for a structured USER label with a parenthetical name', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const originalReference = {
      entityType: 'USER' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174009',
      displayLabel: 'gonzalo.qa@example.test (Gonzalo)',
      insertionText: 'gonzalo.qa@example.test (Gonzalo)',
    };
    const originalMessage: RagChatMessage = {
      role: 'assistant', content: originalReference.displayLabel, intent: 'USER_EMAIL',
      createdAt: '2026-12-02T12:00:00Z',
      presentation: {
        kind: 'results', heading: 'Usuarios', items: [originalReference.displayLabel],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Usuarios' }],
          items: [[{ text: originalReference.displayLabel, entity: originalReference }]],
        },
      },
    };

    page.selectEntity(originalReference);
    const selected = page.clipboard().USER;
    expect(selected).toEqual({
      ...originalReference,
      displayLabel: 'gonzalo.qa@example.test',
      insertionText: 'gonzalo.qa@example.test',
    });
    expect(originalMessage.presentation?.selectableContent?.items?.[0][0].entity?.displayLabel)
      .toBe('gonzalo.qa@example.test (Gonzalo)');

    page.question.set('¿Qué usuario es ');
    page.insertSelection(selected!);
    expect(page.question()).toBe('¿Qué usuario es gonzalo.qa@example.test');
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 stores and inserts only the email when the USER label also includes an application scope', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const originalReference = {
      entityType: 'USER' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174010',
      displayLabel: 'user.qa@example.test (qauser) · REVANNCHA',
      insertionText: 'user.qa@example.test (qauser) · REVANNCHA',
    };

    page.selectEntity(originalReference);

    expect(page.clipboard().USER).toEqual({
      ...originalReference,
      displayLabel: 'user.qa@example.test',
      insertionText: 'user.qa@example.test',
    });
    expect(originalReference.displayLabel).toBe('user.qa@example.test (qauser) · REVANNCHA');
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 renders each APPLICATION_USER row once and binds the full row to its email-only USER reference', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const email01 = 'qa.chat68.01@example.test';
    const email04 = 'qa.chat68.04@example.test';
    const user01 = {
      entityType: 'USER' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174021',
      displayLabel: email01,
      insertionText: email01,
    };
    const user04 = {
      entityType: 'USER' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174024',
      displayLabel: email04,
      insertionText: email04,
    };
    const message: RagChatMessage = {
      role: 'assistant',
      content: 'Usuarios disponibles\nSPEC006CHAT68QA App A\n• SPEC006CHAT68QA_USER01 (Nombre de prueba 01)\n• SPEC006CHAT68QA_VLADY (Nombre de prueba 04)',
      intent: 'APPLICATION_USER',
      createdAt: '2026-12-05T12:00:00Z',
      presentation: {
        kind: 'results',
        heading: 'Usuarios por aplicación',
        groups: [{
          heading: 'SPEC006CHAT68QA App A',
          items: ['SPEC006CHAT68QA_USER01 (Nombre de prueba 01)', 'SPEC006CHAT68QA_VLADY (Nombre de prueba 04)'],
        }],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Usuarios por aplicación' }],
          groups: [{
            heading: [{ text: 'SPEC006CHAT68QA App A' }],
            items: [
              [{ text: 'SPEC006CHAT68QA_USER01 (Nombre de prueba 01)', entity: user01 }],
              [{ text: 'SPEC006CHAT68QA_VLADY (Nombre de prueba 04)', entity: user04 }],
            ],
          }],
        },
      },
    };

    page.messages.set([message]);
    fixture.detectChanges();

    const bubble = (fixture.nativeElement as HTMLElement).querySelector('.ai-assistant-message') as HTMLElement;
    const visibleText = bubble.textContent ?? '';
    expect(visibleText.match(/SPEC006CHAT68QA_USER01 \(Nombre de prueba 01\)/gu)).toHaveLength(1);
    expect(visibleText.match(/SPEC006CHAT68QA_VLADY \(Nombre de prueba 04\)/gu)).toHaveLength(1);
    expect(visibleText).not.toContain(email01);
    expect(visibleText).not.toContain(email04);
    const userButtons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('[data-selectable-entity="USER"]')];
    expect(userButtons.map((button) => button.textContent?.trim())).toEqual([
      'SPEC006CHAT68QA_USER01 (Nombre de prueba 01)',
      'SPEC006CHAT68QA_VLADY (Nombre de prueba 04)',
    ]);
    expect(userButtons.map((button) => button.getAttribute('data-entity-id'))).toEqual([user01.entityId, user04.entityId]);
    expect(userButtons.every((button) => button.tagName === 'BUTTON')).toBe(true);
    expect(userButtons.every((button) => button.getAttribute('aria-label')?.includes('Seleccionar'))).toBe(true);

    (userButtons[0] as HTMLElement).click();
    expect(page.clipboard().USER).toEqual(user01);
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 selects the USER heading by email and keeps USER isolated from ROLE selection', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const previousUser = {
      entityType: 'USER' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174011',
      displayLabel: 'previous.user@example.test',
      insertionText: 'previous.user@example.test',
    };
    const user = {
      entityType: 'USER' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174013',
      displayLabel: 'user.qa@example.test (qauser) · REVANNCHA',
      insertionText: 'user.qa@example.test (qauser) · REVANNCHA',
    };
    const role = {
      entityType: 'ROLE' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174012',
      displayLabel: 'ADMIN-REVANNCHA',
      insertionText: 'ADMIN-REVANNCHA',
    };
    page.selectEntity(previousUser);
    page.messages.set([{
      role: 'assistant',
      content: 'Roles por usuario\nuser.qa@example.test (qauser) · REVANNCHA\n• ADMIN · Descripción: Administrador',
      intent: 'ROLE_USER',
      createdAt: '2026-12-02T12:00:00Z',
      presentation: {
        kind: 'results',
        heading: 'Roles por usuario',
        groups: [{ heading: user.displayLabel, items: ['ADMIN · Descripción: Administrador'] }],
        selectionVersion: 1,
        selectableContent: {
          heading: [{ text: 'Roles por usuario' }],
          groups: [{
            heading: [{ text: user.displayLabel, entity: user }],
            items: [[{ text: 'ADMIN · Descripción: Administrador', entity: role }]],
          }],
        },
      },
    }]);
    fixture.detectChanges();

    const bubble: HTMLElement = fixture.nativeElement.querySelector('.ai-assistant-message');
    const userHeader: HTMLElement | null = bubble.querySelector('[data-selectable-entity="USER"]');
    expect(bubble.querySelector('p')?.textContent).toContain(user.displayLabel);
    expect(userHeader?.textContent?.trim()).toBe(user.displayLabel);
    userHeader?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(page.clipboard().USER).toEqual({ ...user, displayLabel: 'user.qa@example.test', insertionText: 'user.qa@example.test' });

    const roleButton: HTMLElement | null = bubble.querySelector('[data-selectable-entity="ROLE"]');
    expect(roleButton?.textContent?.trim()).toBe('ADMIN · Descripción: Administrador');
    roleButton?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(page.clipboard().ROLE).toEqual(role);
    expect(page.clipboard().USER).toEqual({ ...user, displayLabel: 'user.qa@example.test', insertionText: 'user.qa@example.test' });
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 inserts at cursor start and falls back to the end when the saved draft is stale', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');
    const entity = {
      entityType: 'APPLICATION' as const,
      entityId: '123e4567-e89b-12d3-a456-426614174000',
      displayLabel: 'HINEBA',
      insertionText: 'HINEBA',
    };

    input.value = 'texto existente';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.setSelectionRange(0, 0);
    input.dispatchEvent(new Event('select', { bubbles: true }));
    page.insertSelection(entity);
    expect(page.question()).toBe('HINEBAtexto existente');

    page.question.set('borrador nuevo');
    page.insertSelection(entity);
    expect(page.question()).toBe('borrador nuevoHINEBA');
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it('SPEC006 activates selectable results from keyboard without submitting the form', async () => {
    chat.sendMessage.mockResolvedValue({
      conversationId: 'synthetic-chat', answer: 'Fallback', intent: 'APPLICATION_USER',
      presentation: {
      kind: 'results', heading: 'Aplicaciones', items: ['HINEBA'],
      selectionVersion: 1,
      selectableContent: { heading: [{ text: 'Aplicaciones' }], items: [[{
        text: 'HINEBA', entity: {
          entityType: 'APPLICATION',
          entityId: '123e4567-e89b-12d3-a456-426614174000',
          displayLabel: 'HINEBA', insertionText: 'HINEBA',
        },
      }]] },
      },
    });
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');
    input.value = 'Dame aplicaciones';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    const result: HTMLElement = fixture.nativeElement.querySelector('[data-selectable-entity="APPLICATION"]');
    const keyboardEvent = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    result.dispatchEvent(keyboardEvent);

    expect(keyboardEvent.defaultPrevented).toBe(true);
    expect(page.clipboard().APPLICATION?.displayLabel).toBe('HINEBA');
    expect(chat.sendMessage).toHaveBeenCalledTimes(1);
  });

  it('SPEC006 selection changes neither chat requests nor browser storage', async () => {
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const storageWrite = vi.spyOn(Storage.prototype, 'setItem');
    page.selectEntity({
      entityType: 'USER',
      entityId: '123e4567-e89b-12d3-a456-426614174000',
      displayLabel: 'Cuenta QA · cuenta-01',
      insertionText: 'cuenta-01',
    });

    expect(chat.sendMessage).not.toHaveBeenCalled();
    expect(storageWrite).not.toHaveBeenCalled();
    storageWrite.mockRestore();
  });

  it('SPEC006 ignores a conversation response that completes after the chat is destroyed', async () => {
    let resolveOpen!: (value: Awaited<ReturnType<typeof chat.openConversation>>) => void;
    chat.openConversation.mockImplementation(() => new Promise((resolve) => { resolveOpen = resolve; }));
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    const conversation = {
      conversationId: 'late-history', title: 'Historial', updatedAt: '2026-12-02T12:00:00Z',
    };
    const pendingOpen = page.openConversation(conversation, new Event('click', { cancelable: true }));
    page.selectEntity({
      entityType: 'APPLICATION',
      entityId: '123e4567-e89b-12d3-a456-426614174000',
      displayLabel: 'HINEBA', insertionText: 'HINEBA',
    });

    fixture.destroy();
    resolveOpen({ conversation, messages: [{
      role: 'assistant', content: 'late response', intent: 'APPLICATION_USER',
      createdAt: '2026-12-02T12:00:00Z',
    }] });
    await pendingOpen;

    expect(page.clipboard().APPLICATION).toBeNull();
    expect(page.messages()).toEqual([]);
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  describe('SPEC007 company registration command', () => {
    function queueAnimationFrames(): () => void {
      const callbacks: FrameRequestCallback[] = [];
      vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        callbacks.push(callback);
        return callbacks.length;
      });
      return () => {
        for (const callback of callbacks.splice(0)) callback(0);
      };
    }

    async function createReadyFixture() {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      return fixture;
    }

    it('SPEC008 T020 sends the exact company command once and opens the Name step directly', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const baselineHistoryCalls = chat.listConversations.mock.calls.length;
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );
      const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');

      expect(trigger.type).toBe('button');
      trigger.click();
      await fixture.whenStable();
      fixture.detectChanges();
      flushAnimationFrames();

      expect(page.question()).toBe('');
      expect(page.registrationActive()).toBe(true);
      expect(page.registrationStep()).toBe('name');
      expect(input.placeholder).toBe('¿Cómo se llama la compañía?');
      expect(page.registrationChatTurns().filter((turn) => turn.role === 'user' && turn.content === 'Dar de alta una compañía'))
        .toHaveLength(1);
      expect(page.companyRegistrationNotice()).toBeNull();
      expect(chat.listConversations).toHaveBeenCalledTimes(baselineHistoryCalls);
      expect(chat.openConversation).not.toHaveBeenCalled();
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openCompanyRegistrationView).toHaveBeenCalledOnce();
      fixture.destroy();
    });

    it('SPEC008 T020 preserves any composer draft and does not send or open capture', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      const draft = '  consulta sintética pendiente  ';
      page.updateQuestion(draft);
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );

      trigger.click();
      await fixture.whenStable();
      fixture.detectChanges();
      flushAnimationFrames();

      expect(page.question()).toBe(draft);
      expect(page.registrationActive()).toBe(false);
      expect(page.companyRegistrationNotice()).toBe('Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de compañía.');
      expect(chat.openCompanyRegistrationView).not.toHaveBeenCalled();
      expect(chat.sendMessage).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('SPEC008 T022 sends one typed company command through chat when no conversation is selected', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );
      const conversationId = '00000000-0000-4000-8000-000000000021';
      const beginViewId = '00000000-0000-4000-8000-000000000022';
      chat.sendMessage.mockResolvedValueOnce({
        conversationId,
        intent: 'company_registration',
        answer: '¿Cómo se llama la compañía?',
        users: [], candidates: [], clarificationRequired: false,
        presentation: {
          kind: 'company_registration', heading: 'Alta de compañía',
          companyRegistration: {
            version: 1, conversationId, viewId: beginViewId, operationId: null, revision: null, state: null,
            code: null, name: null, expiresAtUtc: null, errors: [], canConfirm: false, canReject: false,
            replayed: false, isCurrent: true, message: '¿Cómo se llama la compañía?',
          },
        },
      });
      chat.openCompanyRegistrationView.mockImplementationOnce((request) => Promise.resolve({
        version: 1, conversationId, viewId: beginViewId, operationId: null, revision: null, state: null,
        code: null, name: null, expiresAtUtc: null, errors: [], canConfirm: false, canReject: false,
        replayed: false, isCurrent: true, message: '¿Cómo se llama la compañía?',
      }));
      const triggerPromise = (async () => {
        trigger.click();
        trigger.click();
        await fixture.whenStable();
        fixture.detectChanges();
        flushAnimationFrames();
      })();
      await triggerPromise;

      expect(chat.sendMessage).toHaveBeenCalledTimes(1);
      const chatRequest = chat.sendMessage.mock.calls[0][0];
      expect(chatRequest.question).toBe('Dar de alta una compañía');
      expect(chatRequest.conversationId).toBeNull();
      expect(chatRequest.companyRegistration).toEqual({
        version: 1,
        clientViewNonce: expect.stringMatching(/^[0-9a-f-]{36}$/i),
        clientRequestId: expect.stringMatching(/^[0-9a-f-]{36}$/i),
      });
      expect(guidedApi.openTemporaryConversation).not.toHaveBeenCalled();
      expect(chat.openCompanyRegistrationView).toHaveBeenCalledOnce();
      expect(chat.openCompanyRegistrationView).toHaveBeenCalledWith({
        conversationId,
        clientViewNonce: chatRequest.companyRegistration.clientViewNonce,
      });
      expect(chat.sendMessage.mock.invocationCallOrder[0])
        .toBeLessThan(chat.openCompanyRegistrationView.mock.invocationCallOrder[0]);
      expect(page.selectedConversationId()).toBe(conversationId);
      expect(page.registrationActive()).toBe(true);
      expect(page.registrationStep()).toBe('name');
      expect(page.registrationChatTurns()).toEqual([
        { role: 'user', content: 'Dar de alta una compañía' },
        { role: 'assistant', content: '¿Cómo se llama la compañía?' },
      ]);
      fixture.detectChanges();
      const chatPanel: HTMLElement = fixture.nativeElement.querySelector('.ai-main-card .ai-chat');
      const commandBubbles = Array.from(chatPanel.querySelectorAll('.ai-msg'))
        .filter((bubble) => bubble.textContent?.trim() === 'Dar de alta una compañía');
      expect(commandBubbles).toHaveLength(1);
      expect(chatPanel.textContent).toContain('¿Cómo se llama la compañía?');
      expect(chat.openConversation).not.toHaveBeenCalled();
      expect(page.errorMessage()).toBeNull();

      page.updateQuestion('Logística del Norte');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      page.updateQuestion('NORTE');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      expect(chat.captureCompanyRegistration.mock.calls.map(([request]) => request.field)).toEqual(['name', 'code']);
      expect(chat.sendMessage).toHaveBeenCalledTimes(1);
      expect(page.registrationStep()).toBe('review');
      fixture.destroy();
    });

    it('SPEC009 T022 muestra las preguntas/respuestas solo como turnos de chat y captura sin buscar el catálogo', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      guidedApi.capture.mockImplementation(async (request) => request.field === 'name'
        ? {
          version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
          operationId: registrationOperationId, revision: 1, state: 'CAPTURING', name: request.value, code: null,
          errors: [], canConfirm: false, isCurrent: true, replayed: false, message: '¿Cuál es el código?',
        }
        : {
          version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
          operationId: registrationOperationId, revision: 2, state: 'READY', name: 'Aplicación Norte', code: request.value,
          errors: [], canConfirm: true, isCurrent: true, replayed: false, message: 'Revisa el resumen.',
        });

      (fixture.nativeElement.querySelector('button[aria-label="Dar de alta una aplicación"]') as HTMLButtonElement).click();
      await fixture.whenStable(); fixture.detectChanges();
      expect(page.applicationRegistrationActive()).toBe(true);
      expect(guidedApi.openTemporaryConversation).toHaveBeenCalledWith({
        flowKind: 'APPLICATION_REGISTRATION', creationRequestId: expect.any(String),
      });
      expect(guidedApi.openView).not.toHaveBeenCalled();
      const chatPanel: HTMLElement = fixture.nativeElement.querySelector('.ai-main-card .ai-chat');
      const sidePanel: HTMLElement = fixture.nativeElement.querySelector('.ai-history-card');
      const timeline: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Seguimiento de captura de aplicación"]');
      const turnsAfterOpen = Array.from(chatPanel.querySelectorAll('.ai-msg')).map((bubble) => bubble.textContent?.trim());
      expect(turnsAfterOpen).toEqual(['Dar de alta una aplicación', '¿Cómo se llama la aplicación?']);
      expect(chatPanel.querySelectorAll('.ai-msg')).toHaveLength(2);
      expect(sidePanel.textContent).toContain('Capturando aplicación');
      expect(sidePanel.textContent).toContain('Cancelar');
      expect(sidePanel.textContent).toContain('Nombre');
      expect(sidePanel.textContent).toContain('Código');
      expect(sidePanel.querySelectorAll('.ai-msg')).toHaveLength(0);
      expect(sidePanel.textContent).not.toContain('Dar de alta una aplicación');
      expect(sidePanel.textContent).not.toContain('¿Cómo se llama la aplicación?');
      const conversationListCalls = chat.listConversations.mock.calls.length;

      page.updateQuestion('Aplicación Norte');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
      const codeQuestion = '¿Cuál es el código de la aplicación?';
      expect(Array.from(chatPanel.querySelectorAll('.ai-msg')).map((bubble) => bubble.textContent?.trim()))
        .toContain(codeQuestion);
      expect(sidePanel.textContent).toContain('Aplicación Norte');
      expect(sidePanel.textContent).toContain('Pendiente');
      expect(sidePanel.textContent).not.toContain(codeQuestion);

      page.updateQuestion('NORTE');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
      expect(guidedApi.capture.mock.calls.map(([request]) => request.field)).toEqual(['name', 'code']);
      const chatTurns = Array.from(chatPanel.querySelectorAll('.ai-msg')).map((bubble) => bubble.textContent?.trim());
      expect(chatTurns).toContain('Aplicación Norte');
      expect(chatTurns).toContain('NORTE');
      expect(chatTurns.filter((turn) => turn === codeQuestion)).toHaveLength(1);
      expect(chatTurns.some((turn) => turn?.includes('¿Confirmas el alta?'))).toBe(true);
      expect(timeline.textContent).toContain('Aplicación Norte');
      expect(timeline.textContent).toContain('NORTE');
      expect(sidePanel.textContent).toContain('Guardar');
      expect(sidePanel.textContent).toContain('Cancelar');
      expect(sidePanel.textContent).not.toContain('¿Cómo se llama la aplicación?');
      expect(sidePanel.textContent).not.toContain(codeQuestion);
      expect(sidePanel.textContent).not.toContain('¿Confirmas el alta?');
      expect(sidePanel.querySelectorAll('.ai-msg')).toHaveLength(0);
      expect(page.applicationRegistration.canConfirm()).toBe(true);

      // Durante Capture solo se envían las dos respuestas tipadas; no se invoca el chat normal,
      // una consulta de estado/confirmación ni una recarga de conversaciones/catálogo.
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.listConversations).toHaveBeenCalledTimes(conversationListCalls);
      expect(chat.openConversation).not.toHaveBeenCalled();
      expect(guidedApi.capture).toHaveBeenCalledTimes(2);
      expect(guidedApi.status).not.toHaveBeenCalled();
      expect(guidedApi.confirm).not.toHaveBeenCalled();

      guidedApi.cancel.mockResolvedValueOnce({ state: 'CANCELLED_AND_DELETED', replayed: false });
      await page.cancelApplicationRegistration();
      expect(page.applicationRegistrationActive()).toBe(false);
      expect(page.selectedConversationId()).toBeNull();
      expect(guidedApi.cancel).toHaveBeenCalledOnce();
      fixture.destroy();
    });

    it('T025 Cancel ganador resuelve STATUS CANCELLED, cierra el panel y restaura selección e historial', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      const prior = { conversationId: 'prior-history', title: 'Historial previo', updatedAt: '2026-12-09T10:00:00Z' };
      page.conversations.set([prior]);
      chat.listConversations.mockResolvedValue([prior]);
      guidedApi.capture.mockImplementation(async (request) => request.field === 'name'
        ? {
          version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
          operationId: registrationOperationId, revision: 1, state: 'CAPTURING', name: request.value, code: null,
          errors: [], canConfirm: false, isCurrent: true, replayed: false, message: '¿Cuál es el código?',
        }
        : {
          version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
          operationId: registrationOperationId, revision: 2, state: 'READY', name: 'Aplicación Norte', code: request.value,
          errors: [], canConfirm: true, isCurrent: true, replayed: false, message: 'Revisa el resumen.',
        });
      guidedApi.confirm.mockRejectedValueOnce(new HttpErrorResponse({ status: 503, error: { code: 'OPERATION_UNKNOWN' } }));
      const fixtureSnapshot = {
        version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
        operationId: registrationOperationId, revision: null, state: 'CANCELLED', name: null, code: null,
        errors: [], canConfirm: false, isCurrent: false, replayed: false, message: 'Se canceló el alta de aplicación.',
      };

      await page.startApplicationRegistration();
      await page.captureApplicationRegistrationValue('Aplicación Norte');
      await page.captureApplicationRegistrationValue('NORTE');
      await page.confirmApplicationRegistration();
      expect(page.applicationRegistration.uncertain()).toBe(true);
      guidedApi.status.mockResolvedValueOnce(fixtureSnapshot);

      await page.recoverApplicationRegistrationStatus();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(page.applicationRegistrationActive()).toBe(false);
      expect(page.selectedConversationId()).toBeNull();
      expect(page.conversations()).toEqual([prior]);
      expect(guidedApi.confirm).toHaveBeenCalledOnce();
      expect(guidedApi.cancel).not.toHaveBeenCalled();
      expect(page.applicationRegistration.snapshot()).toBeNull();
      fixture.destroy();
    });

    it('T025 Confirm ganador conserva el chat cuando Cancel recibe ALREADY_COMMITTED', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      guidedApi.capture.mockImplementation(async (request) => request.field === 'name'
        ? {
          version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
          operationId: registrationOperationId, revision: 1, state: 'CAPTURING', name: request.value, code: null,
          errors: [], canConfirm: false, isCurrent: true, replayed: false, message: '¿Cuál es el código?',
        }
        : {
          version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
          operationId: registrationOperationId, revision: 2, state: 'READY', name: 'Aplicación Norte', code: request.value,
          errors: [], canConfirm: true, isCurrent: true, replayed: false, message: 'Revisa el resumen.',
        });
      guidedApi.cancel.mockRejectedValueOnce(new HttpErrorResponse({
        status: 409, error: { code: 'ALREADY_COMMITTED', message: 'El registro ya fue confirmado.' },
      }));
      guidedApi.status.mockResolvedValueOnce({
        version: 1, conversationId: registrationConversationId, viewId: '00000000-0000-4000-8000-000000000004',
        operationId: registrationOperationId, revision: 2, state: 'COMMITTED', name: 'Aplicación Norte', code: 'NORTE',
        resultApplicationId: '00000000-0000-4000-8000-000000000005', errors: [], canConfirm: false,
        isCurrent: false, replayed: true, message: 'Aplicación registrada.',
      });

      await page.startApplicationRegistration();
      await page.captureApplicationRegistrationValue('Aplicación Norte');
      await page.captureApplicationRegistrationValue('NORTE');
      const committedConversation = page.applicationRegistration.snapshot()?.conversationId;
      await page.cancelApplicationRegistration();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(guidedApi.cancel).toHaveBeenCalledOnce();
      expect(guidedApi.status).toHaveBeenCalledOnce();
      expect(chat.openConversation).toHaveBeenCalledWith(committedConversation);
      expect(page.applicationRegistrationActive()).toBe(false);
      expect(page.selectedConversationId()).toBe(registrationConversationId);
      expect(page.messages()).toEqual([]);
      expect(page.applicationRegistration.snapshot()).toBeNull();
      fixture.destroy();
    });

    it('renders the field-validation error with the same original Danger alert class', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.registrationActive.set(true);
      page.registrationInputError.set('El nombre es obligatorio.');
      fixture.detectChanges();

      const host: HTMLElement = fixture.nativeElement;
      const danger = host.querySelector('.ai-history-card .alert.alert-danger[role="alert"]');
      expect(danger?.textContent).toContain('El nombre es obligatorio.');
      expect(host.querySelectorAll('.ai-history-card p.text-danger[role="alert"]')).toHaveLength(0);
      fixture.destroy();
    });

    it('SPEC008 T020 opens the flow from the button without leaving the command in the composer', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );
      const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');

      trigger.click();
      await fixture.whenStable();
      expect(page.registrationActive()).toBe(true);
      expect(page.registrationStep()).toBe('name');
      expect(page.question()).toBe('');
      expect(input.value).toBe('');
      fixture.detectChanges();
      expect(page.registrationChatTurns().filter((turn) => turn.role === 'user' && turn.content === 'Dar de alta una compañía'))
        .toHaveLength(1);
      expect(chat.openCompanyRegistrationView).toHaveBeenCalledOnce();
      expect(chat.sendMessage).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('T011 repeats the prepared command without duplicating it or changing selections', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const reference = {
        entityType: 'APPLICATION' as const,
        entityId: '123e4567-e89b-12d3-a456-426614174000',
        displayLabel: 'HINEBA',
        insertionText: 'HINEBA',
      };
      page.selectEntity(reference);
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );
      trigger.click();
      trigger.click();
      await fixture.whenStable();
      fixture.detectChanges();
      flushAnimationFrames();

      expect(page.question()).toBe('');
      expect(page.registrationActive()).toBe(true);
      expect(page.clipboard().APPLICATION).toEqual(reference);
      expect(page.registrationChatTurns().filter((turn) => turn.role === 'user' && turn.content === 'Dar de alta una compañía'))
        .toHaveLength(1);
      expect(chat.openCompanyRegistrationView).toHaveBeenCalledOnce();
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openConversation).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('T011 prepares the command while conversation loading is active without sending', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );

      page.loadingConversation.set(true);
      fixture.detectChanges();
      trigger.click();
      await fixture.whenStable();
      fixture.detectChanges();
      flushAnimationFrames();

      expect(page.question()).toBe('');
      expect(page.registrationActive()).toBe(false);
      expect(page.registrationChatTurns()).toEqual([]);
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openConversation).not.toHaveBeenCalled();
      expect(chat.openCompanyRegistrationView).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('T011 preserves a distinct draft and asks the person to clear it before preparing', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
        'button[aria-label="Dar de alta una compañía"]',
      );
      const input: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');
      page.updateQuestion('consulta ya redactada');
      fixture.detectChanges();

      trigger.click();
      fixture.detectChanges();
      flushAnimationFrames();
      expect(page.question()).toBe('consulta ya redactada');
      expect(page.companyRegistrationNotice()).toBe(
        'Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de compañía.',
      );
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openCompanyRegistrationView).not.toHaveBeenCalled();

      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      expect(page.companyRegistrationNotice()).toBeNull();
      trigger.click();
      await fixture.whenStable();
      fixture.detectChanges();
      flushAnimationFrames();
      expect(page.question()).toBe('');
      expect(page.registrationActive()).toBe(true);
      expect(page.registrationStep()).toBe('name');
      expect(page.registrationChatTurns().filter((turn) => turn.role === 'user' && turn.content === 'Dar de alta una compañía'))
        .toHaveLength(1);
      fixture.destroy();
    });

    it('SPEC009/SPEC010/SPEC011/SPEC012 exposes native guided-registration triggers; other entity icons remain inactive', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      const cards: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.entity-card'));
      const entityButtons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('.entity-card button.entity-icon'),
      );
      const decorativeIcons: HTMLElement[] = cards.slice(5).map((card) => card.querySelector('.entity-icon')!);
      const companyDetail = cards[0].querySelector('p')?.textContent?.trim();
      const chatNotice: HTMLElement | null = fixture.nativeElement.querySelector('.ai-main-card .card-header .alert.alert-info');
      const linkButton: HTMLButtonElement | null = fixture.nativeElement.querySelector('.relationship-connector');

      expect(entityButtons).toHaveLength(5);
      expect(entityButtons.map(button => button.getAttribute('aria-label'))).toEqual([
        'Dar de alta una compañía', 'Dar de alta una aplicación', 'Dar de alta una pantalla', 'Dar de alta un rol', 'Dar de alta un usuario',
      ]);
      expect(entityButtons.every(button => button.type === 'button')).toBe(true);
      expect(linkButton?.getAttribute('aria-label')).toBe('Vincular compañía con aplicación');
      expect(linkButton?.type).toBe('button');
      expect(companyDetail).toBe('Alta desde el chat');
      expect(chatNotice?.textContent?.trim()).toBe('Consultas y alta de compañías · Sin cambios automáticos');
      expect(chatNotice?.getAttribute('role')).toBe('alert');
      expect(chatNotice?.classList.contains('border')).toBe(false);
      expect(chatNotice?.classList.contains('border-info')).toBe(false);
      expect(fixture.nativeElement.querySelectorAll('.ai-main-card .alert')).toHaveLength(1);
      for (const icon of decorativeIcons) icon.click();

      expect(page.question()).toBe('');
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openConversation).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('SPEC008 T005 abre solo la superficie local tras Enviar el comando, sin consulta ni cambio de historial', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      page.messages.set([{ role: 'user', content: 'Consulta sintética conservada', intent: null, createdAt: '2026-12-08T12:00:00Z' }]);
      page.updateQuestion('Dar de alta una compañía');
      const historyBefore = [...page.messages()];
      const listCallsBefore = chat.listConversations.mock.calls.length;

      await page.sendMessage(new Event('submit', { cancelable: true }));
      fixture.detectChanges();

      expect(page.registrationActive()).toBe(true);
      expect(page.registrationStep()).toBe('name');
      expect(page.question()).toBe('');
      expect(page.messages()).toEqual(historyBefore);
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openCompanyRegistrationView).toHaveBeenCalledOnce();
      expect(chat.listConversations).toHaveBeenCalledTimes(listCallsBefore);
      const capturePanel: HTMLElement | null = fixture.nativeElement.querySelector('aside[aria-label="Captura de compañía"]');
      const chatPanel: HTMLElement | null = fixture.nativeElement.querySelector('.ai-main-card');
      const chatAlert: HTMLElement | null = chatPanel?.querySelector('.card-header .alert.alert-success') ?? null;
      expect(capturePanel).not.toBeNull();
      expect(capturePanel?.querySelector('.ai-history-card.company-registration-visual-surface')).not.toBeNull();
      expect(capturePanel?.querySelector('h2')?.textContent?.trim()).toBe('Capturando compañías');
      expect(chatAlert?.textContent?.trim()).toBe('Alta de compañía en curso · La compañía no se registra hasta que confirmes el resumen');
      expect(chatAlert?.getAttribute('role')).toBe('alert');
      expect(chatAlert?.classList.contains('border')).toBe(false);
      expect(chatAlert?.classList.contains('border-success')).toBe(false);
      expect(chatPanel?.querySelectorAll('.alert')).toHaveLength(1);
      expect(capturePanel?.querySelector('.alert')).toBeNull();
      const timeline: HTMLElement | null = capturePanel?.querySelector('[aria-label="Seguimiento de captura de compañía"].company-registration-visual-surface') ?? null;
      expect(timeline?.querySelectorAll('.border-circle')).toHaveLength(2);
      expect(Array.from(timeline?.querySelectorAll('.border-circle') ?? []).every((step) => step.classList.contains('company-step-complete'))).toBe(false);
      expect(capturePanel?.querySelector('.ai-conversation')).toBeNull();
      expect(fixture.nativeElement.querySelector('app-entity-relationships')).not.toBeNull();
      expect(chatPanel?.querySelector('.ai-chat')).not.toBeNull();
      expect(chatPanel?.querySelector('.card-footer [name="question"]')).not.toBeNull();
      expect(chatPanel?.querySelector('.card-header h2')?.textContent?.trim()).toBe('Asistente MarVirtualAI');
      expect(chatPanel?.textContent).not.toContain('Consulta sintética conservada');
      expect(chatPanel?.textContent).toContain('Dar de alta una compañía');
      expect(chatPanel?.textContent).toContain('¿Cómo se llama la compañía?');
      expect(capturePanel?.textContent).not.toContain('¿Cómo se llama la compañía?');
      expect(page.messages()).toEqual(historyBefore);
      const selectedBeforeCancel = page.selectedConversationId();
      chat.openConversation.mockResolvedValueOnce({ conversation: { conversationId: selectedBeforeCancel }, messages: historyBefore });
      await page.cancelLocalCompanyRegistration();
      fixture.detectChanges();
      expect(page.selectedConversationId()).toBe(selectedBeforeCancel);
      expect(page.messages()).toEqual(historyBefore);
      expect(fixture.nativeElement.querySelector('aside[aria-label="Conversaciones recientes"] .ai-conversation')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('app-entity-relationships')).not.toBeNull();
      const restoredInfo = chatPanel?.querySelector('.card-header .alert.alert-info');
      expect(restoredInfo?.textContent?.trim())
        .toBe('Consultas y alta de compañías · Sin cambios automáticos');
      expect(restoredInfo?.getAttribute('role')).toBe('alert');
      expect(restoredInfo?.classList.contains('border')).toBe(false);
      expect(chatPanel?.querySelectorAll('.alert')).toHaveLength(1);
      fixture.destroy();
    });

    it('SPEC008 T017 conserva pregunta y respuesta de captura como turnos efímeros en el chat', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const originalMessages = [{ role: 'user' as const, content: 'Historial sintético previo', intent: null, createdAt: '2026-12-08T12:00:00Z' }];
      page.messages.set(originalMessages);
      chat.openConversation.mockResolvedValueOnce({ conversation: { conversationId: registrationConversationId }, messages: originalMessages });
      page.updateQuestion('Dar de alta una compañía');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      fixture.detectChanges();

      page.updateQuestion('Logística del Norte');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      fixture.detectChanges();

      const capturePanel: HTMLElement | null = fixture.nativeElement.querySelector('aside[aria-label="Captura de compañía"]');
      const chatPanel: HTMLElement | null = fixture.nativeElement.querySelector('.ai-main-card .ai-chat');
      expect(chatPanel?.textContent).toContain('Dar de alta una compañía');
      expect(chatPanel?.textContent).toContain('¿Cómo se llama la compañía?');
      expect(chatPanel?.textContent).toContain('Logística del Norte');
      expect(chatPanel?.textContent).toContain('¿Cuál es el código?');
      expect(capturePanel?.textContent).toContain('Logística del Norte');
      expect(capturePanel?.textContent).not.toContain('¿Cuál es el código?');
      expect(capturePanel?.querySelectorAll('.company-guided-capture .border-circle.company-step-complete')).toHaveLength(1);
      expect(capturePanel?.querySelectorAll('.company-guided-capture .border-circle:not(.company-step-complete)')).toHaveLength(1);
      expect(page.messages()).toEqual(originalMessages);
      expect(chat.sendMessage).not.toHaveBeenCalled();

      await page.cancelLocalCompanyRegistration();
      fixture.detectChanges();
      expect(page.registrationChatTurns()).toEqual([]);
      expect(page.messages()).toEqual(originalMessages);
      expect(page.selectedConversationId()).toBe(registrationConversationId);
      expect(fixture.nativeElement.querySelector('aside[aria-label="Conversaciones recientes"] .ai-conversation')).not.toBeNull();
      fixture.destroy();
    });

    it('SPEC008 no deja el aviso genérico del campo pendiente después de aceptar el nombre', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      await page.startCompanyRegistration();
      chat.captureCompanyRegistration.mockResolvedValueOnce({
        version: 1, conversationId: registrationConversationId, viewId: registrationViewId,
        operationId: registrationOperationId, revision: 1, state: 'CAPTURING',
        code: null, name: 'MALIBU', expiresAtUtc: new Date(Date.now() + 900_000).toISOString(),
        errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'Falta un dato obligatorio; complétalo.' }],
        canConfirm: false, canReject: true, replayed: false, isCurrent: true,
        message: 'Falta un dato obligatorio; complétalo.',
      });

      await page.captureCompanyRegistrationValue('MALIBU');
      fixture.detectChanges();

      const capturePanel: HTMLElement = fixture.nativeElement.querySelector('aside[aria-label="Captura de compañía"]');
      const chatPanel: HTMLElement = fixture.nativeElement.querySelector('.ai-main-card .ai-chat');
      expect(page.registrationStep()).toBe('code');
      expect(page.registrationName()).toBe('MALIBU');
      expect(page.registrationInputError()).toBeNull();
      expect(capturePanel.querySelector('.alert.alert-danger')).toBeNull();
      expect(capturePanel.textContent).not.toContain('Falta un dato obligatorio; complétalo.');
      expect(chatPanel.textContent).toContain('¿Cuál es el código?');
      expect(chatPanel.textContent).toContain('MALIBU');
      fixture.destroy();
    });

    it('T027 mantiene el último turno visible al renderizar y al reflow móvil del viewport', async () => {
      const flushAnimationFrames = queueAnimationFrames();
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const questionInput: HTMLInputElement = fixture.nativeElement.querySelector('[name=question]');
      const focusSpy = vi.spyOn(questionInput, 'focus');
      await page.startCompanyRegistration();
      fixture.detectChanges();

      const chatViewport: HTMLElement = fixture.nativeElement.querySelector('.ai-main-card .ai-chat');
      Object.defineProperty(chatViewport, 'clientHeight', { configurable: true, value: 480 });
      Object.defineProperty(chatViewport, 'scrollHeight', { configurable: true, value: 820 });
      flushAnimationFrames();
      expect(chatViewport.scrollTop).toBe(340);
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });

      page.updateQuestion('Nombre sintético T019');
      await page.captureCompanyRegistrationValue(page.question());
      fixture.detectChanges();
      Object.defineProperty(chatViewport, 'scrollHeight', { configurable: true, value: 1160 });
      flushAnimationFrames();

      expect(chatViewport.clientHeight).toBe(480);
      expect(chatViewport.scrollHeight).toBeGreaterThan(chatViewport.clientHeight);
      expect(chatViewport.scrollTop).toBe(chatViewport.scrollHeight - chatViewport.clientHeight);
      expect(chatViewport.textContent).toContain('Nombre sintético T019');
      expect(chatViewport.textContent).toContain('¿Cuál es el código?');
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
      expect(page.messages()).toEqual([]);
      expect(chat.sendMessage).not.toHaveBeenCalled();

      // Reflow from desktop to mobile after the latest turn already rendered.
      Object.defineProperty(chatViewport, 'clientHeight', { configurable: true, value: 115 });
      Object.defineProperty(chatViewport, 'scrollHeight', { configurable: true, value: 2190 });
      window.dispatchEvent(new Event('resize'));
      flushAnimationFrames();
      expect(chatViewport.scrollTop).toBe(2075);
      expect(chatViewport.scrollHeight - chatViewport.clientHeight - chatViewport.scrollTop).toBe(0);
      fixture.destroy();
    });

    it('T027 mantiene captura y composer dentro de la estructura del panel activo en móvil', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.mobileViewport.set(true);
      page.userRegistrationActive.set(true);
      fixture.detectChanges();

      const workspace: HTMLElement = fixture.nativeElement.querySelector('.workspace.guided-registration-active');
      const capturePanel: HTMLElement | null = fixture.nativeElement.querySelector('aside[aria-label="Captura de usuario"]');
      const chat: HTMLElement | null = fixture.nativeElement.querySelector('.ai-main-card .ai-chat');
      const composer: HTMLElement | null = fixture.nativeElement.querySelector('.ai-main-card > .card-footer form[name]')
        ?? fixture.nativeElement.querySelector('.ai-main-card > .card-footer form');

      expect(workspace).toBeTruthy();
      expect(capturePanel?.textContent).toContain('Cancelar');
      expect(capturePanel?.querySelector('[aria-label="Seguimiento de captura de usuario"]')).toBeTruthy();
      expect(chat).toBeTruthy();
      expect(composer?.querySelector('[name="question"]')).toBeTruthy();
      expect(composer?.querySelector('button[type="submit"]')).toBeTruthy();
      fixture.destroy();
    });

    it('SPEC008 mantiene las entidades ancladas en móvil mientras se captura y las libera al salir', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const entities: HTMLElement = fixture.nativeElement.querySelector('app-entity-relationships');

      expect(entities.classList.contains('registration-entity-anchor')).toBe(false);
      await page.startCompanyRegistration();
      fixture.detectChanges();
      expect(page.registrationActive()).toBe(true);
      expect(entities.classList.contains('registration-entity-anchor')).toBe(true);

      await page.cancelLocalCompanyRegistration();
      fixture.detectChanges();
      expect(page.registrationActive()).toBe(false);
      expect(entities.classList.contains('registration-entity-anchor')).toBe(false);
      fixture.destroy();
    });

    it('SPEC008 mantiene el borrador en memoria y valida límites UTF-16 antes de cualquier petición', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      page.updateQuestion('Dar de alta una compañía');
      await page.sendMessage(new Event('submit', { cancelable: true }));

      page.updateQuestion('N'.repeat(101));
      await page.sendMessage(new Event('submit', { cancelable: true }));
      expect(page.registrationStep()).toBe('name');
      expect(page.registrationName()).toBeNull();
      expect(page.registrationInputError()).toContain('100 unidades UTF-16');

      page.updateQuestion('Logística del Norte');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      expect(page.registrationName()).toBe('Logística del Norte');
      expect(page.registrationStep()).toBe('code');
      page.updateQuestion('NORTE');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      expect(page.registrationCode()).toBe('NORTE');
      expect(page.registrationStep()).toBe('review');
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(chat.openConversation).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('SPEC008 captura campos por API tipada y solo confirma al guardar el resumen vigente', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      const historyBefore = [...page.messages()];
      chat.openConversation.mockResolvedValueOnce({ conversation: { conversationId: registrationConversationId }, messages: historyBefore });
      await page.startCompanyRegistration();
      page.updateQuestion('Logística del Norte');
      await page.captureCompanyRegistrationValue(page.question());
      page.updateQuestion('NORTE');
      await page.captureCompanyRegistrationValue(page.question());
      expect(page.registrationStep()).toBe('review');
      fixture.detectChanges();
      const summary: HTMLElement | null = fixture.nativeElement.querySelector('section[aria-label="Resumen de compañía"]');
      expect(summary?.textContent).toContain('Logística del Norte');
      expect(summary?.textContent).toContain('NORTE');
      expect(Array.from(summary?.querySelectorAll('button') ?? []).map((button) => button.textContent?.trim()))
        .toContain('Guardar');
      expect(page.messages()).toEqual(historyBefore);
      expect(chat.captureCompanyRegistration).toHaveBeenCalledTimes(2);
      expect(chat.captureCompanyRegistration.mock.calls.map(([request]) => request.field)).toEqual(['name', 'code']);
      expect(chat.sendMessage).not.toHaveBeenCalled();

      chat.confirmCompanyRegistration.mockResolvedValue({
        version: 1, conversationId: registrationConversationId, viewId: registrationViewId,
        operationId: registrationOperationId, revision: 3, state: 'COMMITTED', code: 'NORTE',
        name: 'Logística del Norte', expiresAtUtc: null, errors: [], canConfirm: false,
        canReject: false, replayed: false, isCurrent: true,
        message: 'Compañía Logística del Norte (NORTE) registrada. No se asignaron aplicaciones ni accesos.',
      });
      await page.confirmCompanyRegistration();

      expect(chat.confirmCompanyRegistration).toHaveBeenCalledOnce();
      expect(chat.confirmCompanyRegistration).toHaveBeenCalledWith({
        conversationId: registrationConversationId, viewId: registrationViewId,
        operationId: registrationOperationId, revision: 2,
      });
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(page.registrationActive()).toBe(false);
      expect(page.messages().filter((message) => message.content.includes('Compañía Logística del Norte'))).toHaveLength(1);
      fixture.detectChanges();
      const restoredInfo = fixture.nativeElement.querySelector('.ai-main-card .card-header .alert.alert-info');
      expect(restoredInfo?.textContent?.trim())
        .toBe('Consultas y alta de compañías · Sin cambios automáticos');
      expect(restoredInfo?.getAttribute('role')).toBe('alert');
      expect(restoredInfo?.classList.contains('border')).toBe(false);
      expect(fixture.nativeElement.querySelectorAll('.ai-main-card .alert')).toHaveLength(1);
      fixture.destroy();
    });

    it('AC-008-09/14 conserva el borrador pero deja blanco el paso rechazado por duplicidad al guardar', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      await page.startCompanyRegistration();
      await page.captureCompanyRegistrationValue('Logística sintética');
      await page.captureCompanyRegistrationValue('QA-DUPLICADO');
      fixture.detectChanges();

      const before = fixture.nativeElement.querySelector('[aria-label="Seguimiento de captura de compañía"]') as HTMLElement;
      expect(Array.from(before.querySelectorAll('.border-circle')).map((circle) => circle.classList.contains('company-step-complete')))
        .toEqual([true, true]);
      const current = page.registration.snapshot()!;
      chat.confirmCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({
        status: 409,
        error: {
          message: 'El código ya existe.',
          snapshot: {
            ...current,
            revision: (current.revision ?? 0) + 1,
            state: 'CAPTURING',
            errors: [{ field: 'code', code: 'CODE_EXISTS', message: 'El código ya existe.' }],
            canConfirm: false,
            canReject: true,
            message: 'El código ya existe.',
          },
        },
      }));

      await page.confirmCompanyRegistration();
      fixture.detectChanges();

      const timeline = fixture.nativeElement.querySelector('[aria-label="Seguimiento de captura de compañía"]') as HTMLElement;
      const circles = Array.from(timeline.querySelectorAll('.border-circle'));
      expect(circles.map((circle) => circle.classList.contains('company-step-complete'))).toEqual([true, false]);
      expect(page.registrationActive()).toBe(true);
      expect(page.registrationName()).toBe('Logística sintética');
      expect(page.registrationCode()).toBe('QA-DUPLICADO');
      expect(page.registration.snapshot()?.errors).toEqual([
        { field: 'code', code: 'CODE_EXISTS', message: 'El código ya existe.' },
      ]);
      expect(chat.confirmCompanyRegistration).toHaveBeenCalledOnce();
      fixture.destroy();
    });

    it('T024 Cancelar usa el coordinador, restaura el borrador y conserva el historial', async () => {
      const fixture = await createReadyFixture();
      const page = fixture.componentInstance;
      page.selectedConversationId.set(registrationConversationId);
      page.updateQuestion('borrador previo');
      await page.startCompanyRegistration();
      await page.captureCompanyRegistrationValue('MALIBU');
      const historyBefore = [...page.messages()];
      chat.openConversation.mockResolvedValueOnce({ conversation: { conversationId: registrationConversationId }, messages: historyBefore });

      await page.cancelLocalCompanyRegistration();

      expect(page.registrationActive()).toBe(false);
      expect(page.registrationName()).toBeNull();
      expect(page.question()).toBe('borrador previo');
      expect(page.messages()).toEqual(historyBefore);
      expect(chat.captureCompanyRegistration).toHaveBeenCalledOnce();
      expect(chat.cancelGuidedConversation).toHaveBeenCalledOnce();
      expect(chat.cancelGuidedConversation.mock.calls[0][0]).toBe(registrationConversationId);
      expect(chat.rejectCompanyRegistration).not.toHaveBeenCalled();
      expect(chat.sendMessage).not.toHaveBeenCalled();
      fixture.destroy();
    });
  });

  describe('SPEC010 screen registration cancellation', () => {
    it('cierra el panel al cancelar y restaura la conversación seleccionada y sus mensajes', async () => {
      const previousConversation = {
        conversationId: 'previous-conversation', title: 'Consulta anterior', updatedAt: '2026-12-11T12:00:00Z',
      };
      const previousMessages: RagChatMessage[] = [
        { role: 'user', content: 'consulta anterior', intent: null, createdAt: '2026-12-11T12:00:00Z' },
        { role: 'assistant', content: 'respuesta anterior', intent: null, createdAt: '2026-12-11T12:00:01Z' },
      ];
      const pending = {
        version: 1 as const, conversationId: registrationConversationId,
        viewId: '00000000-0000-4000-8000-000000000004', operationId: registrationOperationId,
        revision: 1, status: 'PENDING' as const, currentStep: 'APPLICATION' as const,
        targetApplicationId: null, code: null, route: null, title: null, sortOrder: null,
        resultScreenId: null, canConfirm: false, message: '¿En qué aplicación?',
      };
      const cancelled = {
        ...pending, revision: null, status: 'CANCELLED' as const, currentStep: null, message: 'Captura cancelada.',
      };
      screenRegistrationApi.open.mockResolvedValue(pending);
      screenRegistrationApi.cancel.mockResolvedValue(cancelled);
      chat.listConversations.mockResolvedValue([previousConversation]);

      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      page.conversations.set([previousConversation]);
      page.selectedConversationId.set(previousConversation.conversationId);
      page.messages.set(previousMessages);
      page.updateQuestion('borrador previo');

      await page.startScreenRegistration();
      expect(page.screenRegistrationActive()).toBe(true);
      expect(page.selectedConversationId()).toBe(registrationConversationId);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Capturando pantallas');

      await page.cancelScreenRegistration();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(screenRegistrationApi.cancel).toHaveBeenCalledOnce();
      expect(screenRegistrationApi.cancel).toHaveBeenCalledWith(pending);
      expect(page.screenRegistrationActive()).toBe(false);
      expect(page.selectedConversationId()).toBe(previousConversation.conversationId);
      expect(page.conversations()).toEqual([previousConversation]);
      expect(page.messages()).toEqual(previousMessages);
      expect(page.question()).toBe('borrador previo');
      expect(fixture.nativeElement.textContent).not.toContain('Capturando pantallas');
      expect(fixture.nativeElement.textContent).toContain('respuesta anterior');
      expect(chat.sendMessage).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('SPEC013 usa ambas selecciones estructuradas y consulta el estado antes de habilitar Guardar', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      const staleCompanyId = '00000000-0000-4000-8000-000000000023';
      const staleApplicationId = '00000000-0000-4000-8000-000000000024';
      const companyId = '00000000-0000-4000-8000-000000000021';
      const applicationId = '00000000-0000-4000-8000-000000000022';
      companyApplicationLinkApi.searchCompanies.mockResolvedValue([{ id: companyId, name: 'Transportes El Minero', code: 'TEM' }]);
      companyApplicationLinkApi.searchApplications.mockResolvedValue([{ id: applicationId, name: 'RUTTO WEB', code: 'RUTTO' }]);
      page.clipboard.update((current) => ({
        ...current,
        COMPANY: { entityType: 'COMPANY', entityId: staleCompanyId, displayLabel: 'Transportes El Minero (TEM)', insertionText: 'Transportes El Minero' },
        APPLICATION: { entityType: 'APPLICATION', entityId: staleApplicationId, displayLabel: 'RUTTO WEB (RUTTO)', insertionText: 'RUTTO WEB' },
      }));

      await page.startCompanyApplicationLink();
      fixture.detectChanges();

      expect(companyApplicationLinkApi.status).toHaveBeenCalledWith(companyId, applicationId);
      expect(page.selectedLinkCompany()?.id).toBe(companyId);
      expect(page.selectedLinkApplication()?.id).toBe(applicationId);
      expect(companyApplicationLinkApi.searchCompanies).toHaveBeenCalledWith('Transportes El Minero');
      expect(companyApplicationLinkApi.searchApplications).toHaveBeenCalledWith('RUTTO WEB');
      expect(page.companyApplicationLinkSnapshot()?.state).toBe('MISSING');
      expect(fixture.nativeElement.querySelector('[aria-label="Vinculando compañía y aplicación"]')).not.toBeNull();
      expect(fixture.nativeElement.textContent).toContain('Revisa la compañía y la aplicación');
      expect(fixture.nativeElement.querySelector('.ai-main-card .card-footer button[type="submit"]').disabled).toBe(true);
      expect(chat.sendMessage).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('SPEC013 no confía en una selección superior que no coincide con el catálogo activo', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      page.clipboard.update((current) => ({
        ...current,
        COMPANY: { entityType: 'COMPANY', entityId: '00000000-0000-4000-8000-000000000023', displayLabel: 'Compañía obsoleta', insertionText: 'Compañía obsoleta' },
      }));

      await page.startCompanyApplicationLink();
      fixture.detectChanges();

      expect(page.selectedLinkCompany()).toBeNull();
      expect(page.companyApplicationLinkStatusChecked()).toBe(false);
      expect(companyApplicationLinkApi.status).not.toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('[aria-label="Compañías encontradas"]')).toBeNull();
      expect(fixture.nativeElement.textContent).toContain('La selección superior no coincide con un registro activo del catálogo.');
      fixture.destroy();
    });

    it('SPEC013 oculta Guardar cuando el catálogo confirma que el vínculo canónico ya está activo', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      companyApplicationLinkApi.searchCompanies.mockResolvedValue([
        { id: '00000000-0000-4000-8000-000000000021', name: 'Transportes El Minero', code: 'TMinero' },
      ]);
      companyApplicationLinkApi.searchApplications.mockResolvedValue([
        { id: '00000000-0000-4000-8000-000000000022', name: 'RUTTO WEB', code: 'RUTTO' },
      ]);
      companyApplicationLinkApi.status.mockResolvedValue({
        state: 'ACTIVE', companyId: '00000000-0000-4000-8000-000000000021', applicationId: '00000000-0000-4000-8000-000000000022',
      });
      page.clipboard.update((current) => ({
        ...current,
        COMPANY: { entityType: 'COMPANY', entityId: '00000000-0000-4000-8000-000000000023', displayLabel: 'Transportes El Minero', insertionText: 'Transportes El Minero' },
        APPLICATION: { entityType: 'APPLICATION', entityId: '00000000-0000-4000-8000-000000000024', displayLabel: 'RUTTO WEB', insertionText: 'RUTTO WEB' },
      }));

      await page.startCompanyApplicationLink();
      fixture.detectChanges();

      expect(page.companyApplicationLinkSnapshot()?.state).toBe('ACTIVE');
      expect(fixture.nativeElement.querySelector('[aria-label="Resumen del vínculo"] button.btn-outline-success')).toBeNull();
      expect(fixture.nativeElement.textContent).toContain('Esta relación ya está activa; no se harán cambios.');
      expect(companyApplicationLinkApi.save).not.toHaveBeenCalled();
      fixture.destroy();
    });

    it('SPEC013 muestra el rechazo de elegibilidad al Guardar sin tratarlo como resultado incierto', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      const companyId = '00000000-0000-4000-8000-000000000021';
      const applicationId = '00000000-0000-4000-8000-000000000022';
      companyApplicationLinkApi.searchCompanies.mockResolvedValue([{ id: companyId, name: 'Transportes El Minero', code: 'TMinero' }]);
      companyApplicationLinkApi.searchApplications.mockResolvedValue([{ id: applicationId, name: 'RUTTO WEB', code: 'RUTTO' }]);
      companyApplicationLinkApi.status.mockResolvedValue({ state: 'MISSING', companyId, applicationId });
      companyApplicationLinkApi.save.mockRejectedValue(new HttpErrorResponse({ status: 404, error: {
        code: 'ENTITY_NOT_ELIGIBLE', message: 'La compañía y la aplicación deben existir y estar activas.',
      } }));
      page.clipboard.update((current) => ({
        ...current,
        COMPANY: { entityType: 'COMPANY', entityId: companyId, displayLabel: 'Transportes El Minero (TMinero)', insertionText: 'Transportes El Minero' },
        APPLICATION: { entityType: 'APPLICATION', entityId: applicationId, displayLabel: 'RUTTO WEB (RUTTO)', insertionText: 'RUTTO WEB' },
      }));

      await page.startCompanyApplicationLink();
      await page.confirmCompanyApplicationLink();
      fixture.detectChanges();

      expect(page.companyApplicationLinkSnapshot()).toBeNull();
      expect(page.companyApplicationLinkStatusChecked()).toBe(false);
      expect(fixture.nativeElement.querySelector('[aria-label="Resumen del vínculo"] button.btn-outline-success')).toBeNull();
      expect(fixture.nativeElement.querySelector('[aria-label="Resumen del vínculo"] button.btn-outline-primary')).toBeNull();
      expect(page.companyApplicationLinkStep()).toBe('REVIEW');
      expect(page.companyApplicationLinkNotice()?.type).toBe('danger');
      expect(fixture.nativeElement.querySelector('[role="alert"].alert-danger')).not.toBeNull();
      expect(fixture.nativeElement.textContent).toContain('La compañía y la aplicación deben existir y estar activas.');
      fixture.destroy();
    });

    it('SPEC013 busca solo el catálogo de la selección faltante, sin enviar el texto al chat RAG', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      companyApplicationLinkApi.searchCompanies.mockResolvedValue([
        { id: '00000000-0000-4000-8000-000000000023', name: 'Transportes El Minero', code: 'TEM' },
      ]);
      await page.startCompanyApplicationLink();
      page.updateQuestion('Transportes El Minero');
      await page.sendMessage(new Event('submit', { cancelable: true }));
      fixture.detectChanges();

      expect(companyApplicationLinkApi.searchCompanies).toHaveBeenCalledWith('Transportes El Minero');
      expect(companyApplicationLinkApi.searchApplications).not.toHaveBeenCalled();
      expect(companyApplicationLinkApi.status).not.toHaveBeenCalled();
      expect(chat.sendMessage).not.toHaveBeenCalled();
      expect(page.companyApplicationLinkCompanies()).toHaveLength(1);
      expect(fixture.nativeElement.textContent).toContain('Selecciona la compañía');
      fixture.destroy();
    });

    it('SPEC015 precarga ambos IDs, consulta el estado y guarda una sola asignación de rol', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      const userId = '00000000-0000-4000-8000-000000000031';
      const applicationId = '00000000-0000-4000-8000-000000000022';
      userRoleLinkApi.userById.mockResolvedValue([{ userId, name: 'Usuario sintético', userName: 'qa.synthetic', email: 'qa.synthetic@example.test' }]);
      userRoleLinkApi.roleById.mockResolvedValue([{ roleId: 7, name: 'OPERADOR', description: null, applicationId, applicationName: 'RUTTO WEB', applicationCode: 'RUTTO', activeScreenCount: 2 }]);
      page.clipboard.update((current) => ({
        ...current,
        USER: { entityType: 'USER', entityId: userId, displayLabel: 'Usuario sintético (qa.synthetic@example.test)', insertionText: 'qa.synthetic@example.test' },
        ROLE: { entityType: 'ROLE', entityId: '7', displayLabel: 'OPERADOR · RUTTO WEB (RUTTO)', insertionText: 'OPERADOR · RUTTO WEB (RUTTO)' },
      }));

      await page.startUserRoleLink();
      fixture.detectChanges();

      expect(userRoleLinkApi.userById).toHaveBeenCalledWith(userId);
      expect(userRoleLinkApi.roleById).toHaveBeenCalledWith(7);
      expect(userRoleLinkApi.status).toHaveBeenCalledWith(userId, 7);
      expect(page.userRoleLinkStep()).toBe('REVIEW');
      expect(fixture.nativeElement.querySelector('[aria-label="Resumen del vínculo"] button.btn-outline-success')).not.toBeNull();
      expect(chat.sendMessage).not.toHaveBeenCalled();

      await page.confirmUserRoleLink();
      fixture.detectChanges();

      expect(userRoleLinkApi.save).toHaveBeenCalledTimes(1);
      expect(userRoleLinkApi.save).toHaveBeenCalledWith(userId, 7);
      expect(page.userRoleLinkActive()).toBe(false);
      expect(fixture.nativeElement.textContent).toContain('Vínculo creado: Usuario sintético con OPERADOR (RUTTO).');
      fixture.destroy();
    });

    it('SPEC015 explica por qué no acepta una selección superior de rol no elegible', async () => {
      const fixture = TestBed.createComponent(AccessAdminPage);
      fixture.detectChanges();
      await fixture.whenStable();
      const page = fixture.componentInstance;
      const userId = '00000000-0000-4000-8000-000000000031';
      userRoleLinkApi.userById.mockResolvedValue([{ userId, name: 'Usuario sintético', userName: 'qa.synthetic', email: 'qa.synthetic@example.test' }]);
      userRoleLinkApi.roleById.mockResolvedValue([]);
      page.clipboard.update((current) => ({
        ...current,
        USER: { entityType: 'USER', entityId: userId, displayLabel: 'Usuario sintético', insertionText: 'qa.synthetic@example.test' },
        ROLE: { entityType: 'ROLE', entityId: '1064', displayLabel: 'Operador · RUTTO WEB (RUTTO)', insertionText: 'Operador · RUTTO WEB (RUTTO)' },
      }));

      await page.startUserRoleLink();
      fixture.detectChanges();

      expect(page.selectedUserRoleLinkUser()?.userId).toBe(userId);
      expect(page.selectedUserRoleLinkRole()).toBeNull();
      expect(page.userRoleLinkStep()).toBe('ROLE');
      expect(page.userRoleLinkNotice()?.text).toContain('al menos una pantalla activa');
      expect(page.userRoleLinkNotice()?.text).toContain('vínculo Rol–Pantalla');
      expect(userRoleLinkApi.status).not.toHaveBeenCalled();
      expect(userRoleLinkApi.save).not.toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('[role="alert"].alert-warning')).not.toBeNull();
      fixture.destroy();
    });
  });
});
