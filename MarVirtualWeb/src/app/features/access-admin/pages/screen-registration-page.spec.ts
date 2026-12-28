import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { AccessAdminChatService } from '../services/access-admin-chat.service';
import { ApplicationRegistrationApiService } from '../services/application-registration-api.service';
import { ScreenRegistrationApiService } from '../services/screen-registration-api.service';
import { RoleRegistrationApiService } from '../services/role-registration-api.service';
import { RoleScreenLinkApiService } from '../services/role-screen-link-api.service';
import { AccessAdminPage } from './access-admin-page';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';
const applicationId = '00000000-0000-4000-8000-000000000004';

function state(changes: Record<string, unknown> = {}) {
  return {
    version: 1, conversationId, viewId, operationId, revision: 1, status: 'PENDING', currentStep: 'APPLICATION',
    targetApplicationId: null, code: null, route: null, title: null, sortOrder: null, resultScreenId: null,
    canConfirm: false, message: '¿En qué aplicación?', ...changes,
  };
}

describe('SPEC010 alta guiada de pantallas Angular', () => {
  it('repara acentos con mojibake UTF-8 de una, dos y tres capas y conserva marcadores literales aislados', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;

    expect(page.displayText('Dar de alta una aplicaciÃ³n')).toBe('Dar de alta una aplicación');
    expect(page.displayText('Dar de alta una aplicaciÃƒÂ³n')).toBe('Dar de alta una aplicación');
    expect(page.displayText('Dar de alta una aplicaciÃƒÆ’Ã‚Â³n')).toBe('Dar de alta una aplicación');
    expect(page.displayText('Marcador Ã aislado y Â aislado')).toBe('Marcador Ã aislado y Â aislado');
    fixture.destroy();
  });

  it('busca por el selector dedicado y no envía búsqueda ni respuestas al chat general', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const api = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn().mockResolvedValue([
        { applicationId, name: 'HINEBA', code: 'HINEBA' },
        { applicationId: '00000000-0000-4000-8000-000000000005', name: 'HINEBA App', code: 'HINEBAAPP' },
      ]),
      capture: vi.fn().mockResolvedValue(state({ revision: 2, currentStep: 'CODE', targetApplicationId: applicationId, message: '¿Cuál es el código de la pantalla?' })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: api }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;

    page.updateQuestion('Da de alta una pantalla');
    await page.sendMessage(new Event('submit'));
    page.updateQuestion('HINEBA');
    await page.sendMessage(new Event('submit'));

    expect(api.open).toHaveBeenCalledOnce();
    expect(api.searchApplications).toHaveBeenCalledWith('HINEBA');
    expect(page.screenApplications()).toHaveLength(2);
    expect(chat.sendMessage).not.toHaveBeenCalled();
    await page.selectScreenApplication({ applicationId, name: 'HINEBA', code: 'HINEBA' });
    expect(api.capture).toHaveBeenCalledWith(expect.anything(), 'APPLICATION', applicationId);
    expect(page.screenRegistration.snapshot()?.currentStep).toBe('CODE');
    fixture.destroy();
  });

  it('usa el entityId de APPLICATION en clipboard al iniciar sin repetir búsqueda y espera confirmación del servidor', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const api = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn(),
      capture: vi.fn().mockResolvedValue(state({
        revision: 2, currentStep: 'CODE', targetApplicationId: applicationId,
        message: '¿Cuál es el código de la pantalla?',
      })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: api }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    const reference = {
      entityType: 'APPLICATION' as const, entityId: applicationId,
      displayLabel: 'HINEBA', insertionText: 'HINEBA',
    };
    page.selectEntity(reference);

    await page.startScreenRegistration();
    fixture.detectChanges();

    expect(api.open).toHaveBeenCalledOnce();
    expect(api.searchApplications).not.toHaveBeenCalled();
    expect(api.capture).toHaveBeenCalledOnce();
    expect(api.capture).toHaveBeenCalledWith(expect.anything(), 'APPLICATION', applicationId);
    expect(page.screenRegistration.snapshot()?.targetApplicationId).toBe(applicationId);
    expect(page.screenRegistration.snapshot()?.currentStep).toBe('CODE');
    expect(page.selectedScreenApplication()).toEqual({ applicationId, name: 'HINEBA', code: '' });
    expect(fixture.nativeElement.textContent).toContain('HINEBA');
    expect(fixture.nativeElement.textContent).not.toContain('HINEBA ()');
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('reconcilia una selección automática cuando se pierde la respuesta de Capture', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const advanced = state({
      revision: 2, currentStep: 'CODE', targetApplicationId: applicationId,
      message: '¿Cuál es el código de la pantalla?',
    });
    const api = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn(),
      capture: vi.fn().mockRejectedValue(new Error('transport lost')),
      view: vi.fn().mockResolvedValue(advanced),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: api }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    page.selectEntity({
      entityType: 'APPLICATION', entityId: applicationId,
      displayLabel: 'HINEBAAPP', insertionText: 'HINEBAAPP',
    });

    await page.startScreenRegistration();

    expect(api.capture).toHaveBeenCalledOnce();
    expect(api.view).toHaveBeenCalledOnce();
    expect(page.screenRegistration.snapshot()?.currentStep).toBe('CODE');
    expect(page.screenRegistration.captureUncertain()).toBe(false);
    expect(page.selectedScreenApplication()?.applicationId).toBe(applicationId);
    expect(page.screenRegistrationChatTurns().at(-1)?.content).toBe(advanced.message);
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('avanza de inmediato cuando el selector devuelve una sola aplicación', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const api = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn().mockResolvedValue([{ applicationId, name: 'RUTTO WEB', code: 'RUTTO' }]),
      capture: vi.fn().mockResolvedValue(state({
        revision: 2, currentStep: 'CODE', targetApplicationId: applicationId,
        message: '¿Cuál es el código de la pantalla?',
      })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: api }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;

    await page.startScreenRegistration();
    await page.searchScreenApplications('RUTTO');

    expect(api.searchApplications).toHaveBeenCalledWith('RUTTO');
    expect(api.capture).toHaveBeenCalledOnce();
    expect(api.capture).toHaveBeenCalledWith(expect.anything(), 'APPLICATION', applicationId);
    expect(page.screenRegistration.snapshot()?.targetApplicationId).toBe(applicationId);
    expect(page.screenRegistration.snapshot()?.currentStep).toBe('CODE');
    expect(page.selectedScreenApplication()?.applicationId).toBe(applicationId);
    expect(page.screenApplications()).toEqual([]);
    expect(page.screenRegistrationChatTurns().slice(-2)).toEqual([
      { role: 'user', content: 'RUTTO' },
      { role: 'assistant', content: '¿Cuál es el código de la pantalla?' },
    ]);
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('con cero coincidencias conserva el paso y permite volver a buscar', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const api = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn().mockResolvedValue([]),
      capture: vi.fn(),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: api }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;

    await page.startScreenRegistration();
    await page.searchScreenApplications('SIN-RESULTADOS');

    expect(page.screenRegistration.snapshot()?.currentStep).toBe('APPLICATION');
    expect(page.screenApplications()).toEqual([]);
    expect(api.capture).not.toHaveBeenCalled();
    expect(page.screenRegistrationChatTurns().at(-1)?.content).toContain('No hay aplicaciones activas coincidentes');
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('mantiene selección explícita cuando el selector devuelve varias aplicaciones', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const api = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn().mockResolvedValue([
        { applicationId, name: 'RUTTO WEB', code: 'RUTTO' },
        { applicationId: '00000000-0000-4000-8000-000000000005', name: 'RUTTO ADMIN', code: 'RUTTO2' },
      ]),
      capture: vi.fn(),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: api }, { provide: RoleRegistrationApiService, useValue: {} }, { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;

    await page.startScreenRegistration();
    await page.searchScreenApplications('RUTTO');

    expect(page.screenRegistration.snapshot()?.currentStep).toBe('APPLICATION');
    expect(page.screenApplications()).toHaveLength(2);
    expect(api.capture).not.toHaveBeenCalled();
    expect(page.screenRegistrationChatTurns().at(-1)?.content).toBe('Selecciona la aplicación correcta por nombre y código.');
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });
});
