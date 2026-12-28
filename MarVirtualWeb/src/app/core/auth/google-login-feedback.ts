import { HttpErrorResponse } from '@angular/common/http';
import type { GoogleLoginResult } from './auth-session.service';

export type GoogleLoginAlertKind = 'success' | 'warning' | 'danger';

export interface GoogleLoginFeedback {
  message: string;
  kind: GoogleLoginAlertKind;
  showInvitationCode: boolean;
}

export function googleLoginInvitationFeedback(result: Exclude<GoogleLoginResult, 'authenticated'>): GoogleLoginFeedback {
  return result === 'invitation-pending'
    ? {
        message: 'Ya tienes una invitación vigente. Revisa tu correo y captura el código antes de que venza; no se envió otro correo.',
        kind: 'warning',
        showInvitationCode: true,
      }
    : {
        message: 'Revisa tu correo y captura el código de invitación para continuar.',
        kind: 'success',
        showInvitationCode: true,
      };
}

export function googleLoginFailureFeedback(error: unknown, hasInvitationCode: boolean): GoogleLoginFeedback {
  if (!(error instanceof HttpErrorResponse)) {
    return {
      message: 'No fue posible completar el acceso. Inténtalo nuevamente.',
      kind: 'warning',
      showInvitationCode: hasInvitationCode,
    };
  }

  const code = error.error && typeof error.error === 'object'
    ? (error.error as { error?: unknown }).error
    : undefined;

  if (code === 'NO_ELFARO_ACCESS') {
    return { message: 'Sin acceso a ELFARO', kind: 'danger', showInvitationCode: false };
  }

  if (code === 'INVITATION_UNAVAILABLE') {
    return {
      message: 'No se pudo enviar la invitación. Inténtalo nuevamente más tarde.',
      kind: 'warning',
      showInvitationCode: hasInvitationCode,
    };
  }

  if (error.status === 401) {
    return {
      message: hasInvitationCode
        ? 'No se pudo validar el acceso o el código de invitación. Revisa los datos e inténtalo nuevamente.'
        : 'No se pudo validar el acceso. Inténtalo nuevamente.',
      kind: 'danger',
      showInvitationCode: hasInvitationCode,
    };
  }

  return {
    message: 'No fue posible completar el acceso. Inténtalo nuevamente.',
    kind: 'warning',
    showInvitationCode: hasInvitationCode,
  };
}
