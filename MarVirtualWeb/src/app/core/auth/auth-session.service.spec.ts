import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionService } from './auth-session.service';

describe('Google invitation response handling', () => {
  let session: AuthSessionService;
  let http: HttpTestingController;

  beforeEach(() => {
    window.sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [
      AuthSessionService, provideHttpClient(), provideHttpClientTesting(),
      { provide: Router, useValue: { navigateByUrl: vi.fn() } },
    ] });
    session = TestBed.inject(AuthSessionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    session.clearLocalSession();
    TestBed.resetTestingModule();
  });

  for (const [status, result] of [
    ['INVITATION_SENT', 'invitation-sent'],
    ['INVITATION_PENDING', 'invitation-pending'],
  ] as const) {
    it(`handles ${status} without creating an authenticated session`, async () => {
      const pending = session.completeGoogleLogin('synthetic-credential');
      const request = http.expectOne(r => r.url.endsWith('/auth/login/google'));
      expect(request.request.method).toBe('POST');
      request.flush({ status }, { status: 202, statusText: 'Accepted' });
      await expect(pending).resolves.toBe(result);
      expect(session.accessToken()).toBeNull();
      expect(window.sessionStorage.getItem('faro.refreshToken')).toBeNull();
    });
  }

  it('rejects an unknown 202 response even if it contains a token field', async () => {
    const pending = session.completeGoogleLogin('synthetic-credential');
    const rejected = expect(pending).rejects.toThrow('GOOGLE_LOGIN_RESPONSE_INVALID');
    http.expectOne(r => r.url.endsWith('/auth/login/google')).flush(
      { status: 'UNKNOWN', token: 'not-a-session' }, { status: 202, statusText: 'Accepted' },
    );
    await rejected;
    expect(session.accessToken()).toBeNull();
    expect(window.sessionStorage.getItem('faro.refreshToken')).toBeNull();
  });
});
