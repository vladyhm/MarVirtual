import { HttpErrorResponse } from '@angular/common/http';

const SAFE_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_EMAIL: 'Escribe un correo válido de hasta 256 caracteres.',
  INVALID_NAME: 'El nombre es obligatorio y admite hasta 150 caracteres.',
  PHONE_TOO_LONG: 'El teléfono admite hasta 30 caracteres.',
  USERNAME_TOO_LONG: 'El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.',
  USERNAME_CONFLICT: 'El correo ya está asociado a otro nombre de usuario; corrígelo o cancela.',
  ACCOUNT_UNAVAILABLE: 'La cuenta existente no es elegible para recibir acceso.',
  APPLICATION_NOT_ELIGIBLE: 'La aplicación no está activa o disponible.',
  ROLE_NOT_ELIGIBLE: 'El rol no tiene pantallas activas disponibles en esa aplicación.',
  MEMBERSHIP_INACTIVE: 'La membresía existente está inactiva y no se modificó.',
  REVISION_CONFLICT: 'Los datos cambiaron; consulta el resumen vigente.',
  OPERATION_TERMINAL: 'La operación ya terminó y no admite cambios.',
  CAPTURE_ORDER_INVALID: 'El paso de captura no coincide con el estado actual.',
  EMAIL_CONFLICT: 'El correo cambió de estado durante la captura. Inicia otra vez para resolverlo.',
  FARO_ADMIN_REQUIRED: 'La operación requiere administración vigente de Faro.',
  INVALID_REQUEST: 'La solicitud contiene datos inválidos o campos no admitidos.',
  FIELD_TOO_LONG: 'El dato excede el límite permitido.',
  INVALID_SESSION: 'La sesión Faro no es válida.',
  OPERATION_UNKNOWN: 'No se conoce el resultado; consulta el estado de esta operación antes de reintentar.',
  PERSISTENCE_UNAVAILABLE: 'No se pudo completar el alta del usuario.',
};

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : null;
}

/** Maps only recognized API codes to reviewed copy; raw/unrecognized payloads are never rendered. */
export function userRegistrationErrorMessage(error: unknown, fallback: string, field?: string): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  const body = record(error.error);
  const nested = record(body?.['error']);
  const code = body?.['code'] ?? body?.['Code'] ?? nested?.['code'] ?? nested?.['Code'];
  if (typeof code === 'string' && SAFE_MESSAGES[code]) return SAFE_MESSAGES[code];
  // ASP.NET model validation may return only ProblemDetails (400 + errors[]),
  // with no stable code/message. For email capture, use reviewed copy and
  // never expose ProblemDetails content.
  if (error.status === 400 && field === 'EMAIL') return SAFE_MESSAGES['INVALID_EMAIL'];
  const message = body?.['message'] ?? body?.['Message'] ?? body?.['detail'] ?? body?.['Detail']
    ?? body?.['title'] ?? body?.['Title'] ?? nested?.['message'] ?? nested?.['Message']
    ?? nested?.['detail'] ?? nested?.['Detail'] ?? nested?.['title'] ?? nested?.['Title'];
  if (typeof message === 'string') {
    const recognized = Object.values(SAFE_MESSAGES).find(safeMessage => safeMessage === message);
    if (recognized) return recognized;
  }
  return fallback;
}
