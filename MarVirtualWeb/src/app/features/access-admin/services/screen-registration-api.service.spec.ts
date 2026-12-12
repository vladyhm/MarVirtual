import '@angular/compiler';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../core/config/environment';
import { ScreenRegistrationSnapshot } from '../models/screen-registration.models';
import { ScreenRegistrationApiService } from './screen-registration-api.service';

describe('SPEC010 ScreenRegistrationApiService', () => {
  let service: ScreenRegistrationApiService;
  let http: HttpTestingController;
  const base = `${environment.apiBaseUrl}/RAG-MarVirtual/screen-registration/v1`;
  const conversationId = '00000000-0000-4000-8000-000000000001';
  const viewId = '00000000-0000-4000-8000-000000000002';
  const operationId = '00000000-0000-4000-8000-000000000003';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), ScreenRegistrationApiService],
    });
    service = TestBed.inject(ScreenRegistrationApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('acepta HTTP 200 CANCELLED con Revision y CurrentStep null permitidos por el DTO API', async () => {
    const pending: ScreenRegistrationSnapshot = {
      version: 1, conversationId, viewId, operationId, revision: 4, status: 'PENDING', currentStep: 'REVIEW',
      targetApplicationId: '00000000-0000-4000-8000-000000000004', code: 'QA_SCREEN', route: '/qa/screen',
      title: null, sortOrder: null, resultScreenId: null, canConfirm: true, message: 'Revisa los datos.',
    };
    const cancel = service.cancel(pending);
    const request = http.expectOne(`${base}/cancel`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ conversationId, viewId, operationId });

    const terminalDto = {
      version: 1, conversationId, viewId, operationId, revision: null, status: 'CANCELLED', currentStep: null,
      targetApplicationId: null, code: null, route: null, title: null, sortOrder: null, resultScreenId: null,
      canConfirm: false, message: 'Se canceló el alta de pantalla.',
    };
    request.flush(terminalDto);

    await expect(cancel).resolves.toEqual(terminalDto);
  });
});
