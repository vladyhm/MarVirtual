import { HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { DevLoginDiagnostic, DevLoginSessionService, DevLoginStageError } from '../services/dev-login-session.service';
import { environment } from '../../../core/config/environment';
import { GoogleIdentityApi } from '../../../core/auth/google-identity';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage implements AfterViewInit, OnDestroy {
  @ViewChild('googleButtonHost')
  private readonly googleButtonHost!: ElementRef<HTMLDivElement>;

  readonly statusMessage = signal('');
  readonly isDevLogin = !environment.production;
  readonly userName = signal('');
  readonly password = signal('');
  readonly passwordVisible = signal(false);
  readonly googleButtonReady = signal(false);
  readonly showInvitationCode = signal(false);
  readonly invitationCode = signal('');
  private isSubmitting = false;

  constructor(
    private readonly authSession: AuthSessionService,
    private readonly devLoginSession: DevLoginSessionService,
    private readonly router: Router,
  ) {}

  async ngAfterViewInit(): Promise<void> {
    if (this.isDevLogin) return;

    if (!environment.googleClientId) {
      this.statusMessage.set('No está configurado el acceso de Google en este ambiente.');
      return;
    }

    try {
      await this.renderGoogleButton();
    } catch (error) {
      this.statusMessage.set(this.getGoogleSetupError(error));
    }
  }

  ngOnDestroy(): void {
    if (!this.isDevLogin) window.google?.accounts?.id?.cancel();
  }

  togglePasswordVisibility(): void {
    this.passwordVisible.update((value) => !value);
  }

  get devLoginLabel(): string {
    return this.devLoginSession.stage() === 'sign-in' ? 'Iniciando sesión…'
      : this.devLoginSession.stage() === 'verify-access' ? 'Verificando acceso…' : 'Iniciar sesión';
  }

  get devLoginDiagnostics(): readonly DevLoginDiagnostic[] { return this.devLoginSession.diagnostics(); }

  diagnosticText(item: DevLoginDiagnostic): string {
    const stage = item.stage === 'sign-in' ? 'Inicio de sesión' : 'Verificación de acceso';
    const outcome = item.outcome === 'completed' ? 'completada' : item.outcome === 'timed-out' ? 'tiempo agotado' : 'fallida';
    return `${stage}: ${outcome}.`;
  }

  async signInDev(): Promise<void> {
    if (this.isSubmitting || !this.userName().trim() || !this.password()) return;
    this.isSubmitting = true;
    this.statusMessage.set('');
    this.authSession.clearLocalSession();

    try {
      const response = await this.devLoginSession.login(this.userName().trim(), this.password());
      this.authSession.acceptLoginResponse(response);
      this.password.set('');
      await this.devLoginSession.verifyAccess(async () =>
        await this.router.navigateByUrl('/administracion-accesos') && this.router.url === '/administracion-accesos',
        () => this.router.navigateByUrl('/login', { replaceUrl: true }));
    } catch (error) {
      this.authSession.clearLocalSession();
      this.password.set('');
      const verification = error instanceof DevLoginStageError && error.stage === 'verify-access';
      const timedOut = error instanceof DevLoginStageError && error.outcome === 'timed-out';
      this.statusMessage.set(timedOut
        ? verification ? 'Se agotó el tiempo para verificar el acceso. Inténtalo nuevamente.' : 'Se agotó el tiempo para iniciar sesión. Inténtalo nuevamente.'
        : verification ? 'No fue posible verificar el acceso. Inténtalo nuevamente.' : 'No fue posible iniciar sesión. Inténtalo nuevamente.');
    } finally {
      this.isSubmitting = false;
    }
  }

  private async completeLogin(credential: string): Promise<void> {
    if (this.isSubmitting || !credential) return;
    this.isSubmitting = true;
    this.statusMessage.set('');

    try {
      await this.authSession.completeGoogleLogin(
        credential,
        this.invitationCode().trim() || undefined,
      );
      await this.router.navigateByUrl('/administracion-accesos');
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.showInvitationCode.set(true);
        this.statusMessage.set('Esta cuenta de Google no tiene acceso autorizado al Faro.');
      } else {
        this.statusMessage.set('No fue posible completar el acceso. Inténtalo nuevamente.');
      }
      try {
        await this.renderGoogleButton();
      } catch {
        // Se conserva el mensaje de acceso y el estado permanece en /login.
      }
    } finally {
      this.isSubmitting = false;
    }
  }

  updateInvitationCode(event: Event): void {
    this.invitationCode.set((event.target as HTMLInputElement).value);
  }

  private async renderGoogleButton(): Promise<void> {
    this.googleButtonReady.set(false);
    const challenge = await this.authSession.createGoogleChallenge();
    const googleId = await this.waitForGoogleIdentity();
    const host = this.googleButtonHost.nativeElement;
    host.hidden = false;
    try {
      googleId.initialize({
        client_id: environment.googleClientId,
        nonce: challenge.nonce,
        auto_select: false,
        button_auto_select: false,
        cancel_on_tap_outside: true,
        context: 'signin',
        ux_mode: 'popup',
        use_fedcm_for_button: false,
        callback: (response) => void this.completeLogin(response.credential),
      });
      host.replaceChildren();
      googleId.renderButton(host, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: Math.floor(host.clientWidth),
        locale: 'es',
      });
      this.googleButtonReady.set(true);
    } catch (error) {
      host.hidden = true;
      throw error;
    }
  }

  private getGoogleSetupError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No hay conexión con Mantarraya Auth. Google aún no se ha abierto; el acceso comenzará al presionar el botón.';
      }
      if (error.status === 401) {
        return 'Mantarraya no encuentra habilitado el acceso a Faro.';
      }
      if (error.status === 403) {
        return 'Mantarraya rechazó el origen de esta página para el acceso a Google.';
      }
      if (error.status === 503) {
        return 'Mantarraya Auth no pudo preparar el acceso a Google. Revisa su configuración y conexión a SQL DEV.';
      }
      if (error.status >= 500) {
        return 'Mantarraya Auth devolvió un error al preparar el acceso. Google aún no se ha abierto.';
      }
      return 'Mantarraya Auth rechazó la solicitud para preparar el acceso a Google.';
    }
    return 'No se pudo cargar Google Identity Services. Comprueba la conexión e inténtalo nuevamente.';
  }

  private waitForGoogleIdentity(): Promise<GoogleIdentityApi> {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const timer = setInterval(() => {
        const identity = window.google?.accounts?.id;
        if (identity) {
          clearInterval(timer);
          resolve(identity);
        } else if (++attempts >= 100) {
          clearInterval(timer);
          reject(new Error('GOOGLE_IDENTITY_UNAVAILABLE'));
        }
      }, 50);
    });
  }
}
