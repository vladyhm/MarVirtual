import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { AccessAdminChatService } from '../services/access-admin-chat.service';
import { ApplicationRegistrationApiService } from '../services/application-registration-api.service';
import { ScreenRegistrationApiService } from '../services/screen-registration-api.service';
import { RoleRegistrationApiService } from '../services/role-registration-api.service';
import { RoleScreenLinkApiService } from '../services/role-screen-link-api.service';
import { AccessAdminPage } from './access-admin-page';

describe('SPEC008 alerta Info del chat', () => {
  afterEach(() => vi.restoreAllMocks());

  it('muestra el literal aprobado al regresar al chat normal', async () => {
    const chat = { listConversations: vi.fn().mockResolvedValue([]) };
    await TestBed.configureTestingModule({
      imports: [AccessAdminPage],
      providers: [
        provideRouter([]),
        { provide: AuthSessionService, useValue: {} },
        { provide: AccessAdminChatService, useValue: chat },
        { provide: ApplicationRegistrationApiService, useValue: {} },
        { provide: ScreenRegistrationApiService, useValue: {} },
        { provide: RoleRegistrationApiService, useValue: {} },
        { provide: RoleScreenLinkApiService, useValue: {} },
        { provide: RoleRegistrationApiService, useValue: {} },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AccessAdminPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const alert: HTMLElement | null = fixture.nativeElement.querySelector('.ai-main-card .card-header .alert');
    expect(alert?.classList.contains('alert-info')).toBe(true);
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent?.trim()).toBe('Consultas y alta de compañías · Sin cambios automáticos');
    fixture.destroy();
  });
});
