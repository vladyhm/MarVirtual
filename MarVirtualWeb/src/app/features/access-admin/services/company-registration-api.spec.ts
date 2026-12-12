import '@angular/compiler';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AccessAdminChatService } from './access-admin-chat.service';

describe('SPEC007 HTTP v1 allowlist', () => {
  let service: AccessAdminChatService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), AccessAdminChatService] });
    service = TestBed.inject(AccessAdminChatService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  for (const action of ['confirm', 'reject'] as const) {
    it(`T016 ${action} no serializa datos de compañía, actor o asignaciones`, async () => {
      const request = { conversationId: 'conversation', viewId: 'view', operationId: 'operation', revision: 3,
        code: 'NO', name: 'NO', actor: 'NO', applications: ['NO'] };
      const result = action === 'confirm' ? service.confirmCompanyRegistration(request) : service.rejectCompanyRegistration(request);
      const call = http.expectOne(`/api/RAG-MarVirtual/company-registration/v1/${action}`);
      expect(call.request.method).toBe('POST');
      expect(call.request.body).toEqual({ conversationId: 'conversation', viewId: 'view', operationId: 'operation', revision: 3 });
      call.flush({ state: 'COMMITTED' }); await result;
    });
  }

  it('T016 apertura y estado son rutas tipadas sin query, datos o revisión ajenos', async () => {
    const opening = service.openCompanyRegistrationView({ conversationId: 'conversation', clientViewNonce: 'nonce' });
    const view = http.expectOne('/api/RAG-MarVirtual/company-registration/v1/view');
    expect(view.request.body).toEqual({ conversationId: 'conversation', clientViewNonce: 'nonce' });
    view.flush({ viewId: 'view' }); await opening;
    const status = service.companyRegistrationStatus({ conversationId: 'conversation', viewId: 'view', operationId: 'operation' });
    const check = http.expectOne('/api/RAG-MarVirtual/company-registration/v1/status');
    expect(check.request.body).toEqual({ conversationId: 'conversation', viewId: 'view', operationId: 'operation' });
    check.flush({ state: 'READY' }); await status;
  });

  it('T016 captura Nombre por la ruta tipada sin pasar por /chat ni guardar turnos', async () => {
    const result = service.captureCompanyRegistration({ conversationId: 'conversation', clientViewNonce: 'nonce',
      clientRequestId: 'request', viewId: 'view', field: 'name', value: 'Synthetic company' });
    const call = http.expectOne('/api/RAG-MarVirtual/company-registration/v1/capture');
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual({ conversationId: 'conversation', clientViewNonce: 'nonce',
      clientRequestId: 'request', viewId: 'view', field: 'name', value: 'Synthetic company' });
    call.flush({ state: 'CAPTURING' }); await result;
  });

  it('T016 actualiza un valor con revisión explícita y serializa solo el campo vigente', async () => {
    const result = service.captureCompanyRegistration({ conversationId: 'conversation', clientViewNonce: 'nonce',
      clientRequestId: 'request-2', viewId: 'view', operationId: 'operation', revision: 4,
      field: 'code', value: 'SYNTH' });
    const call = http.expectOne('/api/RAG-MarVirtual/company-registration/v1/capture');
    expect(call.request.body).toEqual({ conversationId: 'conversation', clientViewNonce: 'nonce',
      clientRequestId: 'request-2', viewId: 'view', operationId: 'operation', revision: 4,
      field: 'code', value: 'SYNTH' });
    call.flush({ state: 'READY' }); await result;
  });
});
