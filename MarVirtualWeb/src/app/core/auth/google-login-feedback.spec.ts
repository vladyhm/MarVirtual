import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { googleLoginFailureFeedback, googleLoginInvitationFeedback } from './google-login-feedback';

function apiError(status: number, code: string): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: { error: code } });
}

describe('Google login feedback', () => {
  it('offers the existing invitation code without claiming another delivery', () => {
    expect(googleLoginInvitationFeedback('invitation-pending')).toEqual({
      message: 'Ya tienes una invitación vigente. Revisa tu correo y captura el código antes de que venza; no se envió otro correo.',
      kind: 'warning',
      showInvitationCode: true,
    });
  });

  it('offers the code field after the server confirms delivery', () => {
    expect(googleLoginInvitationFeedback('invitation-sent')).toEqual({
      message: 'Revisa tu correo y captura el código de invitación para continuar.',
      kind: 'success',
      showInvitationCode: true,
    });
  });

  it('shows the requested denial message only for NO_ELFARO_ACCESS', () => {
    expect(googleLoginFailureFeedback(apiError(403, 'NO_ELFARO_ACCESS'), false)).toEqual({
      message: 'Sin acceso a ELFARO',
      kind: 'danger',
      showInvitationCode: false,
    });
  });

  it('keeps an invalid invitation separate from an access denial', () => {
    expect(googleLoginFailureFeedback(apiError(401, 'GOOGLE_LOGIN_DENIED'), true)).toEqual({
      message: 'No se pudo validar el acceso o el código de invitación. Revisa los datos e inténtalo nuevamente.',
      kind: 'danger',
      showInvitationCode: true,
    });
  });

  it('reports delivery failure without claiming that an invitation was sent', () => {
    expect(googleLoginFailureFeedback(apiError(503, 'INVITATION_UNAVAILABLE'), false)).toEqual({
      message: 'No se pudo enviar la invitación. Inténtalo nuevamente más tarde.',
      kind: 'warning',
      showInvitationCode: false,
    });
  });

  it('does not expose response details for unexpected errors', () => {
    expect(googleLoginFailureFeedback(apiError(500, 'PRIVATE_DETAIL'), false)).toEqual({
      message: 'No fue posible completar el acceso. Inténtalo nuevamente.',
      kind: 'warning',
      showInvitationCode: false,
    });
  });
});
