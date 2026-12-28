import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { AccessAdminChatService } from '../services/access-admin-chat.service';
import { ApplicationRegistrationApiService } from '../services/application-registration-api.service';
import { ScreenRegistrationApiService } from '../services/screen-registration-api.service';
import { RoleRegistrationApiService } from '../services/role-registration-api.service';
import { RoleScreenLinkApiService } from '../services/role-screen-link-api.service';
import { RoleRegistrationSnapshot } from '../models/role-registration.models';
import { AccessAdminPage } from './access-admin-page';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';
const applicationId = '00000000-0000-4000-8000-000000000004';

function state(changes: Partial<RoleRegistrationSnapshot> = {}): RoleRegistrationSnapshot {
  return { version: 1, conversationId, viewId, operationId, revision: 1, status: 'PENDING', currentStep: 'APPLICATION',
    targetApplicationId: null, name: null, description: null, resultRoleId: null, expiresAtUtc: null,
    canConfirm: false, message: '¿En qué aplicación?', ...changes };
}

describe('SPEC011 alta guiada de roles Angular', () => {
  it('no elige automáticamente una aplicación ambigua y muestra nombre/código', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const first = { applicationId, name: 'HINEBA', code: 'HBA' };
    const second = { applicationId: '00000000-0000-4000-8000-000000000005', name: 'HINEBAAPP', code: 'HBA2' };
    const roleApi = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn().mockResolvedValue([first, second]),
      capture: vi.fn().mockResolvedValue(state({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId, message: '¿Cuál es el nombre del rol?' })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} },
      { provide: RoleRegistrationApiService, useValue: roleApi },
      { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage); fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    await page.startRoleRegistration();
    await page.searchRoleApplications('HINEBA');
    fixture.detectChanges();
    expect(page.roleApplications()).toEqual([first, second]);
    expect(roleApi.capture).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('HINEBA (HBA)');
    expect(fixture.nativeElement.textContent).toContain('HINEBAAPP (HBA2)');
    await page.selectRoleApplication(first);
    expect(roleApi.capture).toHaveBeenCalledWith(expect.anything(), 'APPLICATION', applicationId);
    fixture.destroy();
  });

  it('explica claramente cuando el selector no encuentra aplicaciones activas', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const roleApi = { open: vi.fn().mockResolvedValue(state()), searchApplications: vi.fn().mockResolvedValue([]), capture: vi.fn() };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} },
      { provide: RoleRegistrationApiService, useValue: roleApi },
      { provide: RoleScreenLinkApiService, useValue: {} },
      { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage); fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    await page.startRoleRegistration();
    await page.searchRoleApplications('no-match');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay aplicaciones activas coincidentes. Intenta otra búsqueda.');
    expect(roleApi.capture).not.toHaveBeenCalled();
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('cancela antes de guardar y restaura el chat sin enviar una confirmación', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const roleApi = {
      open: vi.fn().mockResolvedValue(state()),
      cancel: vi.fn().mockResolvedValue(state({ revision: null, status: 'CANCELLED', currentStep: null, message: 'Alta cancelada.' })),
      confirm: vi.fn(),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} },
      { provide: RoleRegistrationApiService, useValue: roleApi },
      { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage); fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    await page.startRoleRegistration();
    expect(page.roleRegistrationActive()).toBe(true);
    await page.cancelRoleRegistration();
    expect(roleApi.cancel).toHaveBeenCalledOnce();
    expect(roleApi.confirm).not.toHaveBeenCalled();
    expect(page.roleRegistrationActive()).toBe(false);
    expect(page.roleRegistration.snapshot()).toBeNull();
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('busca con el selector de aplicaciones y captura ApplicationId sin enviar turnos al chat general', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const roleApi = {
      open: vi.fn().mockResolvedValue(state()),
      searchApplications: vi.fn().mockResolvedValue([{ applicationId, name: 'HINEBAAPP', code: 'HINEBAAPP' }]),
      capture: vi.fn().mockResolvedValue(state({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId, message: '¿Cuál es el nombre del rol?' })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} },
      { provide: RoleRegistrationApiService, useValue: roleApi },
      { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage); fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    page.updateQuestion('Da de alta un rol'); await page.sendMessage(new Event('submit'));
    page.updateQuestion('HINEBAAPP'); await page.sendMessage(new Event('submit'));
    expect(roleApi.open).toHaveBeenCalledOnce();
    expect(roleApi.searchApplications).toHaveBeenCalledWith('HINEBAAPP');
    expect(roleApi.capture).toHaveBeenCalledWith(expect.anything(), 'APPLICATION', applicationId);
    expect(page.roleRegistration.snapshot()).toMatchObject({ currentStep: 'NAME', targetApplicationId: applicationId });
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('usa una aplicación elegida arriba como ApplicationId único, sin repetir búsqueda', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const roleApi = {
      open: vi.fn().mockResolvedValue(state()), searchApplications: vi.fn(),
      capture: vi.fn().mockResolvedValue(state({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId, message: '¿Cuál es el nombre del rol?' })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} },
      { provide: RoleRegistrationApiService, useValue: roleApi },
      { provide: RoleScreenLinkApiService, useValue: {} },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage); fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    page.selectEntity({ entityType: 'APPLICATION', entityId: applicationId, displayLabel: 'HINEBAAPP', insertionText: 'HINEBAAPP' });
    await page.startRoleRegistration();
    fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges();
    expect(roleApi.searchApplications).not.toHaveBeenCalled();
    expect(roleApi.capture).toHaveBeenCalledOnce();
    expect(page.selectedRoleApplication()?.applicationId).toBe(applicationId);
    expect(fixture.nativeElement.textContent).toContain('Capturando rol');
    expect(chat.sendMessage).not.toHaveBeenCalled();
    fixture.destroy();
  });

  it('marca el composer como inválido al exceder 50 caracteres y limpia ARIA al corregir el nombre', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]), sendMessage: vi.fn() };
    const roleApi = {
      open: vi.fn().mockResolvedValue(state()), searchApplications: vi.fn(),
      capture: vi.fn().mockResolvedValue(state({ revision: 2, currentStep: 'NAME', targetApplicationId: applicationId, message: '¿Cuál es el nombre del rol?' })),
    };
    await TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [
      provideRouter([]), { provide: AuthSessionService, useValue: {} },
      { provide: AccessAdminChatService, useValue: chat },
      { provide: ApplicationRegistrationApiService, useValue: {} },
      { provide: ScreenRegistrationApiService, useValue: {} },
      { provide: RoleRegistrationApiService, useValue: roleApi },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(AccessAdminPage); fixture.detectChanges(); await fixture.whenStable();
    const page = fixture.componentInstance;
    await page.startRoleRegistration();
    await page.selectRoleApplication({ applicationId, name: 'HINEBA', code: 'HBA' });
    const composer = fixture.nativeElement.querySelector('input[name="question"]') as HTMLInputElement;
    page.updateQuestion('R'.repeat(51));
    await page.captureRoleRegistrationValue('R'.repeat(51));
    fixture.detectChanges();
    expect(composer.getAttribute('aria-invalid')).toBe('true');
    expect(composer.getAttribute('aria-describedby')).toBe('role-registration-input-error');
    expect(fixture.nativeElement.querySelector('#role-registration-input-error')?.textContent).toContain('admite hasta 50 caracteres');

    page.updateQuestion('Nombre válido');
    fixture.detectChanges();
    expect(composer.hasAttribute('aria-invalid')).toBe(false);
    expect(composer.hasAttribute('aria-describedby')).toBe(false);
    expect(fixture.nativeElement.querySelector('#role-registration-input-error')).toBeNull();
    fixture.destroy();
  });
});
