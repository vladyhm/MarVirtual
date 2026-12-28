import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { CompanyRegistrationSnapshot } from '../models/company-registration.models';
import { AccessAdminChatService } from '../services/access-admin-chat.service';
import { COMPANY_REGISTRATION_COMMAND } from '../services/company-registration-flow';
import { ScreenRegistrationApiService } from '../services/screen-registration-api.service';
import { RoleRegistrationApiService } from '../services/role-registration-api.service';
import { RoleScreenLinkApiService } from '../services/role-screen-link-api.service';
import { AccessAdminPage } from './access-admin-page';

const conversationId = '00000000-0000-4000-8000-000000000001';
const viewId = '00000000-0000-4000-8000-000000000002';
const operationId = '00000000-0000-4000-8000-000000000003';

function state(changes: Partial<CompanyRegistrationSnapshot> = {}): CompanyRegistrationSnapshot {
  return {
    version: 1, conversationId, viewId, operationId, revision: 2, state: 'READY',
    code: 'NORTE', name: 'Logística del Norte', expiresAtUtc: new Date(Date.now() + 900_000).toISOString(),
    errors: [], canConfirm: true, canReject: true, replayed: false, isCurrent: true, message: 'Revisa el resumen.',
    ...changes,
  };
}

function viewState(changes: Partial<CompanyRegistrationSnapshot> = {}): CompanyRegistrationSnapshot {
  return state({ operationId: null, revision: null, state: null, code: null, name: null,
    expiresAtUtc: null, canConfirm: false, canReject: false, ...changes });
}

function registrationMessage(snapshot = state()) {
  return { role: 'assistant', content: 'Resumen anterior', intent: 'COMPANY_REGISTRATION',
    createdAt: '2026-12-07T00:00:00Z', presentation: {
      kind: 'company_registration', heading: 'Resumen anterior', companyRegistration: snapshot,
    } };
}

describe('SPEC008 recorrido Angular de alta guiada', () => {
  const api = {
    listConversations: vi.fn(), openConversation: vi.fn(), sendMessage: vi.fn(),
    openCompanyRegistrationView: vi.fn(), captureCompanyRegistration: vi.fn(),
    companyRegistrationStatus: vi.fn(), confirmCompanyRegistration: vi.fn(), rejectCompanyRegistration: vi.fn(), cancelGuidedConversation: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    api.listConversations.mockResolvedValue([]);
    api.cancelGuidedConversation.mockResolvedValue({ state: 'CANCELLED_PRESERVED', replayed: false });
    api.openConversation.mockResolvedValue({ conversation: { conversationId }, messages: [] });
    api.openCompanyRegistrationView.mockResolvedValue(viewState());
    api.captureCompanyRegistration.mockImplementation((request) => {
      if (request.field === 'name') {
        return Promise.resolve(state({ operationId, revision: 1, state: 'CAPTURING',
          name: request.value, code: null, canConfirm: false, canReject: true,
          errors: [{ field: 'code', code: 'FIELD_REQUIRED', message: 'El código es obligatorio.' }] }));
      }
      return Promise.resolve(state({ revision: (request.revision ?? 1) + 1, code: request.value,
        canConfirm: true, canReject: true }));
    });
    TestBed.configureTestingModule({ imports: [AccessAdminPage], providers: [provideRouter([]),
      { provide: AuthSessionService, useValue: {} }, { provide: AccessAdminChatService, useValue: api },
      { provide: ScreenRegistrationApiService, useValue: {} }, { provide: RoleRegistrationApiService, useValue: {} },
      { provide: RoleScreenLinkApiService, useValue: {} }] });
  });

  async function fixture() {
    const view = TestBed.createComponent(AccessAdminPage);
    view.detectChanges(); await view.whenStable(); view.detectChanges();
    return view;
  }

  async function begin() {
    const view = await fixture();
    const page = view.componentInstance;
    page.selectedConversationId.set(conversationId);
    page.updateQuestion(COMPANY_REGISTRATION_COMMAND);
    await page.sendMessage(new Event('submit'));
    view.detectChanges();
    return view;
  }

  async function capture(view: Awaited<ReturnType<typeof fixture>>, value: string) {
    view.componentInstance.updateQuestion(value);
    await view.componentInstance.sendMessage(new Event('submit'));
    view.detectChanges();
  }

  async function ready() {
    const view = await begin();
    await capture(view, 'Logística del Norte');
    await capture(view, 'NORTE');
    return view;
  }

  it('abre vista por conversación, captura nombre y código por separado y muestra botones Outline', async () => {
    const view = await begin();
    expect(api.openCompanyRegistrationView).toHaveBeenCalledOnce();
    expect(api.openCompanyRegistrationView.mock.calls[0][0]).toMatchObject({ conversationId });
    expect(api.sendMessage).not.toHaveBeenCalled();
    expect(view.componentInstance.messages()).toHaveLength(0);

    await capture(view, 'Logística del Norte');
    await capture(view, 'NORTE');
    expect(api.captureCompanyRegistration).toHaveBeenCalledTimes(2);
    expect(api.captureCompanyRegistration.mock.calls[0][0]).toMatchObject({
      conversationId, viewId, field: 'name', value: 'Logística del Norte',
    });
    expect(api.captureCompanyRegistration.mock.calls[1][0]).toMatchObject({
      conversationId, viewId, operationId, revision: 1, field: 'code', value: 'NORTE',
    });
    expect(api.sendMessage).not.toHaveBeenCalled();
    const root: HTMLElement = view.nativeElement;
    const accept = [...root.querySelectorAll<HTMLButtonElement>('button.btn-outline-success')]
      .find((button) => button.textContent?.trim() === 'Guardar')!;
    const reject = [...root.querySelectorAll<HTMLButtonElement>('button.btn-outline-primary')]
      .find((button) => button.textContent?.trim() === 'Cancelar')!;
    expect(accept.textContent?.trim()).toBe('Guardar');
    expect(reject.textContent?.trim()).toBe('Cancelar');
    expect(accept.type).toBe('button'); expect(reject.type).toBe('button');
    expect(root.querySelector('.btn-outline-danger')).toBeNull();
    expect(root.textContent).toContain('Logística del Norte');
    expect(root.textContent).toContain('NORTE');
  });

  it('duplicado devuelve error del campo y conserva el dato válido sin resumen confirmable', async () => {
    const view = await begin();
    await capture(view, 'Logística del Norte');
    api.captureCompanyRegistration.mockResolvedValueOnce(state({ revision: 2, state: 'CAPTURING',
      code: null, canConfirm: false, canReject: true,
      errors: [{ field: 'code', code: 'CODE_EXISTS', message: 'El código ya existe.' }] }));
    await capture(view, 'NORTE');
    expect(view.nativeElement.textContent).toContain('El código ya existe.');
    expect(view.componentInstance.registrationName()).toBe('Logística del Norte');
    expect(view.componentInstance.registrationCode()).toBeNull();
    expect(view.nativeElement.querySelector('button.btn-outline-success')).toBeNull();
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('editar invalida el resumen y recaptura crea revisión nueva antes de confirmar', async () => {
    const view = await ready();
    const page = view.componentInstance;
    const edit = [...view.nativeElement.querySelectorAll('button')]
      .find((button) => button.textContent?.trim() === 'Editar') as HTMLButtonElement;
    edit.click(); view.detectChanges();
    page.updateQuestion('Nuevo nombre');
    expect(view.nativeElement.querySelector('button.btn-outline-success')).toBeNull();
    expect(page.registration.canConfirm()).toBe(false);
    api.captureCompanyRegistration.mockResolvedValueOnce(state({ revision: 3, name: 'Nuevo nombre' }));
    await page.sendMessage(new Event('submit')); view.detectChanges();
    expect(api.captureCompanyRegistration.mock.calls.at(-1)?.[0]).toMatchObject({
      viewId, operationId, revision: 2, field: 'name', value: 'Nuevo nombre',
    });
    expect(view.nativeElement.textContent).toContain('Nuevo nombre');
    api.confirmCompanyRegistration.mockResolvedValueOnce(state({ revision: 3, name: 'Nuevo nombre',
      state: 'COMMITTED', canConfirm: false, canReject: false }));
    await page.confirmCompanyRegistration(); view.detectChanges();
    expect(api.confirmCompanyRegistration).toHaveBeenCalledExactlyOnceWith({ conversationId, viewId, operationId, revision: 3 });
    expect(view.componentInstance.messages().filter(message => message.content.includes('No se asignaron aplicaciones ni accesos.'))).toHaveLength(1);
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('aceptar se deshabilita mientras guarda y solo muestra éxito tras COMMITTED', async () => {
    const view = await ready();
    let finish!: (value: CompanyRegistrationSnapshot) => void;
    api.confirmCompanyRegistration.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const pending = view.componentInstance.confirmCompanyRegistration(); view.detectChanges();
    expect(view.nativeElement.querySelector('button.btn-outline-success')?.disabled).toBe(true);
    expect(view.nativeElement.textContent).not.toContain('No se asignaron aplicaciones ni accesos.');
    await view.componentInstance.confirmCompanyRegistration();
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
    finish(state({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    await pending; view.detectChanges();
    expect(view.componentInstance.messages().filter(message => message.content.includes('No se asignaron aplicaciones ni accesos.'))).toHaveLength(1);
  });

  it('el botón Guardar usa la confirmación vigente del resumen', async () => {
    const view = await ready();
    api.confirmCompanyRegistration.mockResolvedValueOnce(state({ state: 'COMMITTED', canConfirm: false, canReject: false }));
    (view.nativeElement.querySelector('button.btn-outline-success') as HTMLButtonElement).click();
    await view.whenStable(); view.detectChanges();
    expect(api.confirmCompanyRegistration).toHaveBeenCalledExactlyOnceWith({ conversationId, viewId, operationId, revision: 2 });
  });

  it('rechazar no llama confirm; si el servidor informa commit, muestra solo el éxito confirmado', async () => {
    const view = await ready();
    api.rejectCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 409, error: {
      code: 'ALREADY_COMMITTED', message: 'El alta ya se confirmó.',
      snapshot: state({ state: 'COMMITTED', canConfirm: false, canReject: false }),
    } }));
    await view.componentInstance.rejectCompanyRegistration(); view.detectChanges();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
    expect(view.nativeElement.textContent).toContain('No se asignaron aplicaciones ni accesos.');
    expect(view.nativeElement.textContent).not.toContain('No se guardó ninguna compañía.');
  });

  it('SPEC009 cancelar en captura usa el coordinador compartido, no confirma y restaura la consulta normal', async () => {
    const view = await begin();
    await capture(view, 'Logística del Norte');
    api.cancelGuidedConversation.mockResolvedValueOnce({ state: 'CANCELLED_PRESERVED', replayed: false });
    const root = view.nativeElement as HTMLElement;
    const cancel = [...root.querySelectorAll<HTMLButtonElement>('button')]
      .find(button => button.textContent?.trim() === 'Cancelar')!;
    cancel.click(); await view.whenStable(); view.detectChanges();
    expect(api.cancelGuidedConversation).toHaveBeenCalledOnce();
    expect(api.rejectCompanyRegistration).not.toHaveBeenCalled();
    expect(api.confirmCompanyRegistration).not.toHaveBeenCalled();
    expect(view.componentInstance.registrationActive()).toBe(false);
    expect(view.nativeElement.textContent).not.toContain('No se asignaron aplicaciones ni accesos.');
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('error al guardar no muestra éxito y conserva la misma operación para reintento', async () => {
    const view = await ready();
    api.confirmCompanyRegistration.mockRejectedValueOnce(new HttpErrorResponse({ status: 503 }));
    api.companyRegistrationStatus.mockRejectedValueOnce(new HttpErrorResponse({ status: 0 }));
    await view.componentInstance.confirmCompanyRegistration(); view.detectChanges();
    expect(view.nativeElement.textContent).toContain('No se pudo confirmar el resultado del guardado.');
    expect(view.nativeElement.textContent).not.toContain('No se asignaron aplicaciones ni accesos.');
    expect(api.confirmCompanyRegistration).toHaveBeenCalledOnce();
    expect(api.openCompanyRegistrationView).toHaveBeenCalledOnce();
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('un resumen histórico no reactiva los botones de confirmación', async () => {
    const view = await fixture();
    api.openConversation.mockResolvedValueOnce({ conversation: { conversationId }, messages: [registrationMessage()] });
    await view.componentInstance.openConversation({ conversationId, title: 'Historial', updatedAt: '2026-12-07T00:00:00Z' }, new Event('click'));
    view.detectChanges();
    expect(api.openCompanyRegistrationView).toHaveBeenCalledOnce();
    expect(api.sendMessage).not.toHaveBeenCalled();
    expect(view.nativeElement.querySelector('app-company-registration-summary button')).toBeNull();
  });

  it('respuesta tipada inválida al abrir no inventa éxito ni envía una consulta', async () => {
    api.openCompanyRegistrationView.mockResolvedValueOnce(viewState({ isCurrent: false, message: 'Vista no vigente.' }));
    const view = await begin();
    expect(view.componentInstance.registrationActive()).toBe(false);
    expect(view.nativeElement.textContent).toContain('Vista no vigente.');
    expect(view.componentInstance.messages()).toHaveLength(0);
    expect(api.captureCompanyRegistration).not.toHaveBeenCalled();
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('una consulta normal fuera de captura conserva el contrato de chat', async () => {
    const view = await fixture();
    view.componentInstance.selectedConversationId.set(conversationId);
    view.componentInstance.updateQuestion('dime las pantallas de TURNNO');
    api.sendMessage.mockResolvedValueOnce({ conversationId, intent: 'APPLICATION_SCREEN', answer: 'Resultado normal' });
    await view.componentInstance.sendMessage(new Event('submit')); view.detectChanges();
    expect(api.sendMessage).toHaveBeenCalledExactlyOnceWith({ question: 'dime las pantallas de TURNNO', conversationId });
    expect(api.openCompanyRegistrationView).not.toHaveBeenCalled();
    expect(api.captureCompanyRegistration).not.toHaveBeenCalled();
  });

  it('salir durante apertura descarta la respuesta tardía y no consulta chat', async () => {
    const view = await fixture();
    view.componentInstance.selectedConversationId.set(conversationId);
    let finish!: (value: CompanyRegistrationSnapshot) => void;
    api.openCompanyRegistrationView.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    view.componentInstance.updateQuestion(COMPANY_REGISTRATION_COMMAND);
    const pending = view.componentInstance.sendMessage(new Event('submit'));
    view.destroy();
    finish(viewState());
    await pending;
    expect(api.sendMessage).not.toHaveBeenCalled();
  });
});
