import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../config/environment';

const APPLICATION_CODE = 'ELFARO';
const REFRESH_STORAGE_KEY = 'faro.refreshToken';

export interface GoogleLoginChallenge {
  nonce: string;
  expiresAt: string;
}

export interface FaroSessionResponse {
  token: string;
  accessToken: string;
  refreshToken: string;
  user: { id: string; userName: string; email: string };
  applicationCode: string;
  roles: string[];
}

export interface GoogleInvitationResponse {
  status: 'INVITATION_SENT' | 'INVITATION_PENDING';
}

export type GoogleLoginResult = 'authenticated' | 'invitation-sent' | 'invitation-pending';

export interface FaroScreen {
  Id: string;
  Code: string;
  Route: string;
  Title: string;
  SortOrder: number;
}

export interface FaroScreensResponse {
  userId: string;
  applicationId: string;
  screens: FaroScreen[];
}

@Injectable({ providedIn: 'root' })
export class AuthSessionService {
  private readonly authUrl = `${environment.apiBaseUrl}/auth`;
  private readonly accessTokenState = signal<string | null>(null);
  readonly accessToken = this.accessTokenState.asReadonly();
  private renewalTimer: ReturnType<typeof setTimeout> | undefined;
  private restorePromise: Promise<boolean> | undefined;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  async createGoogleChallenge(): Promise<GoogleLoginChallenge> {
    return firstValueFrom(
      this.http.post<GoogleLoginChallenge>(`${this.authUrl}/login/google/challenge`, {
        applicationCode: APPLICATION_CODE,
      }),
    );
  }

  async completeGoogleLogin(credential: string, invitationCode?: string): Promise<GoogleLoginResult> {
    const response = await firstValueFrom(
      this.http.post<FaroSessionResponse | GoogleInvitationResponse>(`${this.authUrl}/login/google`, {
        credential,
        applicationCode: APPLICATION_CODE,
        ...(invitationCode ? { invitationCode } : {}),
      }, { observe: 'response' }),
    );

    if (response.status === 202) {
      if (response.body && 'status' in response.body) {
        if (response.body.status === 'INVITATION_SENT') return 'invitation-sent';
        if (response.body.status === 'INVITATION_PENDING') return 'invitation-pending';
      }
      throw new Error('GOOGLE_LOGIN_RESPONSE_INVALID');
    }

    const session = response.body as FaroSessionResponse | null;
    if (!session?.accessToken && !session?.token) {
      throw new Error('GOOGLE_LOGIN_RESPONSE_INVALID');
    }

    this.acceptSession(session);
    return 'authenticated';
  }

  async restoreSession(): Promise<boolean> {
    if (this.hasUsableAccessToken()) return true;
    if (this.restorePromise) return this.restorePromise;

    this.restorePromise = this.renewSession()
      .then(
        () => true,
        () => {
          this.clearSession();
          return false;
        },
      )
      .finally(() => {
        this.restorePromise = undefined;
      });
    return this.restorePromise;
  }

  async renewSession(): Promise<void> {
    const refreshToken = this.readRefreshToken();
    if (!refreshToken) throw new Error('SESSION_UNAVAILABLE');

    const response = await firstValueFrom(
      this.http.post<Pick<FaroSessionResponse, 'token' | 'accessToken' | 'refreshToken'>>(
        `${this.authUrl}/refresh`,
        { refreshToken, applicationCode: APPLICATION_CODE },
      ),
    );
    this.accessTokenState.set(response.accessToken || response.token);
    this.writeRefreshToken(response.refreshToken);
    this.scheduleRenewal();
  }

  async getMyScreens(): Promise<FaroScreensResponse> {
    return firstValueFrom(this.http.get<FaroScreensResponse>(`${this.authUrl}/my-screens`));
  }

  async logout(): Promise<void> {
    const refreshToken = this.readRefreshToken();
    this.clearSession();
    if (!refreshToken) return;

    try {
      await firstValueFrom(
        this.http.post<void>(`${this.authUrl}/logout`, {
          refreshToken,
          applicationCode: APPLICATION_CODE,
        }),
      );
    } catch {
      // La sesión local ya se eliminó; el refresh no permanece reutilizable desde esta pestaña.
    }
  }

  expireSession(): void {
    this.clearSession();
    void this.router.navigateByUrl('/login');
  }

  clearLocalSession(): void {
    this.clearSession();
  }

  acceptLoginResponse(response: FaroSessionResponse): void {
    this.acceptSession(response);
  }

  protected acceptSession(response: FaroSessionResponse): void {
    this.accessTokenState.set(response.accessToken || response.token);
    this.writeRefreshToken(response.refreshToken);
    this.scheduleRenewal();
  }

  private hasUsableAccessToken(): boolean {
    const token = this.accessTokenState();
    if (!token) return false;
    const expiration = this.getTokenExpiration(token);
    return expiration !== null && expiration > Date.now() + 30_000;
  }

  private scheduleRenewal(): void {
    if (this.renewalTimer) clearTimeout(this.renewalTimer);
    const token = this.accessTokenState();
    const expiration = token ? this.getTokenExpiration(token) : null;
    if (expiration === null) return;

    const delay = Math.max(1_000, expiration - Date.now() - 60_000);
    this.renewalTimer = setTimeout(
      () => {
        void this.renewSession().catch(() => this.expireSession());
      },
      Math.min(delay, 2_147_000_000),
    );
  }

  private getTokenExpiration(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const claims = JSON.parse(atob(base64)) as { exp?: number };
      return typeof claims.exp === 'number' ? claims.exp * 1000 : null;
    } catch {
      return null;
    }
  }

  private readRefreshToken(): string | null {
    try {
      return window.sessionStorage.getItem(REFRESH_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private writeRefreshToken(token: string): void {
    try {
      window.sessionStorage.setItem(REFRESH_STORAGE_KEY, token);
    } catch {
      this.clearSession();
    }
  }

  private clearSession(): void {
    if (this.renewalTimer) clearTimeout(this.renewalTimer);
    this.renewalTimer = undefined;
    this.accessTokenState.set(null);
    try {
      window.sessionStorage.removeItem(REFRESH_STORAGE_KEY);
    } catch {
      // La ausencia de almacenamiento se trata como sesión cerrada.
    }
  }
}
