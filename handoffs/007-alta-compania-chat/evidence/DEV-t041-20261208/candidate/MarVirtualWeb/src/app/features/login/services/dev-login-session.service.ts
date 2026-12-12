import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom, Subject } from 'rxjs';
import { FaroSessionResponse } from '../../../core/auth/auth-session.service';
import { environment } from '../../../core/config/environment';

export type DevLoginStage = 'sign-in' | 'verify-access';
export type DevLoginOutcome = 'completed' | 'failed' | 'timed-out';
export interface DevLoginDiagnostic { stage: DevLoginStage; outcome: DevLoginOutcome; }
export class DevLoginStageError extends Error {
  constructor(readonly stage: DevLoginStage, readonly outcome: Exclude<DevLoginOutcome, 'completed'>) {
    super('DEV_LOGIN_STAGE_FAILED');
  }
}
interface StageRun { stage: DevLoginStage; cancel: Subject<void>; expired: boolean; }
export const DEV_LOGIN_STAGE_LIMIT_MS = 15_000;

@Injectable({ providedIn: 'root' })
export class DevLoginSessionService {
  private readonly loginUrl = `${environment.apiBaseUrl}/auth/login`;
  private readonly authUrl = `${environment.apiBaseUrl}/auth`;
  private readonly stageState = signal<DevLoginStage | null>(null);
  private readonly diagnosticState = signal<readonly DevLoginDiagnostic[]>([]);
  readonly stage = this.stageState.asReadonly();
  readonly diagnostics = this.diagnosticState.asReadonly();
  private active: StageRun | undefined;
  private closedVerification = false;

  constructor(private readonly http: HttpClient) {}

  async login(userName: string, password: string): Promise<FaroSessionResponse> {
    this.diagnosticState.set([]);
    this.closedVerification = false;
    return this.runStage('sign-in', () => firstValueFrom(
      this.http.post<FaroSessionResponse>(this.loginUrl, {
        userName: userName.trim(),
        password,
        applicationCode: 'ELFARO',
      }),
    ));
  }

  async verifyAccess(navigate: () => Promise<boolean>, cancelNavigation: () => Promise<unknown>): Promise<void> {
    await this.runStage('verify-access', async () => {
      if (!(await navigate())) throw new DevLoginStageError('verify-access', 'failed');
    }, cancelNavigation);
  }

  cancellationFor(method: string, url: string) {
    const run = this.active;
    if (!run) return undefined;
    const path = url.toLowerCase();
    const supervised = run.stage === 'sign-in'
      ? method === 'POST' && path === this.loginUrl.toLowerCase()
      : this.isVerificationRequest(method, path);
    return supervised ? run.cancel.asObservable() : undefined;
  }

  blocksClosedVerification(method: string, url: string): boolean {
    return this.closedVerification && this.isVerificationRequest(method, url.toLowerCase());
  }

  private isVerificationRequest(method: string, path: string): boolean {
    return method === 'GET' && path === `${this.authUrl}/my-screens`.toLowerCase() ||
      method === 'POST' && path === `${this.authUrl}/refresh`.toLowerCase();
  }

  private async runStage<T>(stage: DevLoginStage, work: () => Promise<T>, cancelNavigation?: () => Promise<unknown>): Promise<T> {
    if (this.active) throw new DevLoginStageError(stage, 'failed');
    const run: StageRun = { stage, cancel: new Subject<void>(), expired: false };
    this.active = run;
    this.stageState.set(stage);
    let navigationCancelled = false;
    const cancelRoute = () => {
      if (!cancelNavigation || navigationCancelled) return;
      navigationCancelled = true;
      try { void cancelNavigation().catch(() => undefined); } catch { /* Diagnostic remains stage/outcome only. */ }
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        run.expired = true;
        if (stage === 'verify-access') this.closedVerification = true;
        run.cancel.next();
        cancelRoute();
        reject(new DevLoginStageError(stage, 'timed-out'));
      }, DEV_LOGIN_STAGE_LIMIT_MS);
    });
    try {
      const result = await Promise.race([work(), deadline]);
      this.diagnosticState.update((items) => [...items, { stage, outcome: 'completed' }]);
      return result;
    } catch {
      if (stage === 'verify-access') this.closedVerification = true;
      const outcome = run.expired ? 'timed-out' : 'failed';
      cancelRoute();
      this.diagnosticState.update((items) => [...items, { stage, outcome }]);
      throw new DevLoginStageError(stage, outcome);
    } finally {
      if (timer !== undefined) clearTimeout(timer);
      run.cancel.next();
      run.cancel.complete();
      if (this.active === run) this.active = undefined;
      this.stageState.set(null);
    }
  }
}
