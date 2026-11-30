# Plan de pruebas — SPEC 003 Login Google Faro

**Estado:** PLANIFICADO · **Nivel:** L3 · **Fecha:** 2026-11-29 · `America/Mexico_City`.

Las filas describen pruebas necesarias, no resultados. No ejecutar hasta
fixture autorizado y entorno confirmado. No registrar credenciales, tokens,
códigos de invitación ni datos personales en logs/evidencia.

| ID | Escenario | Resultado esperado | Ejecutor | Estado inicial |
|---|---|---|---|---|
| G-001 | Google cuenta ya vinculada, usuario elegible | Sesión interna Faro emitida; token Google no se reutiliza en otros endpoints. | Dev + Tester | BLOCKED |
| G-002 | Primer acceso: invitación vigente para UserId/app + cuenta Google validada | SP consume invite/challenge y crea vínculo en una transacción; luego sesión interna. | Dev + Tester | BLOCKED |
| G-003 | Mismo Google reingresa con credencial nueva, sin invitación | Acceso permitido si continúa elegible; no segunda invitación. | Dev + Tester | BLOCKED |
| G-004 | Google válido sin membership Faro / Google distinto a invitación | Denegado genéricamente; sin identidad/sesión/menu. | Dev + Tester | BLOCKED |
| G-005 | Cuenta interna inactiva, bloqueada, eliminada, `EmailActivated=0`, `SalesActivationStatus!=1` o membership inactive | Login y refresh rechazados sin modificar la regla de otras apps. | Tester | BLOCKED |
| G-006 | Firma/issuer incorrecto | Rechazo 401, no SP de creación ni sesión. | Dev + Tester | BLOCKED |
| G-007 | Google ID token vencido | Rechazo 401, sin consumo parcial. | Dev + Tester | BLOCKED |
| G-008 | `aud` distinto del Client ID ElFaroWeb confirmado | Rechazo 401. | Dev + Tester | BLOCKED |
| G-009 | Nonce/challenge inexistente, vencido, de otra app o repetido | Rechazo; un challenge sólo puede consumir una vez. | Dev + Tester | BLOCKED |
| G-010 | Llamada cross-origin desde origen no autorizado | CORS/Origin deniega; no se emite sesión. | Tester | BLOCKED |
| G-011 | Invitación vencida, ya consumida, ligada a otro UserId o app | Rechazo; no vínculo ni consumo fuera de transacción. | Dev + Tester | BLOCKED |
| G-012 | Repetir `Provider + ProviderSubject` | Constraint PK impide segundo vínculo. | Dev + Tester | BLOCKED |
| G-013 | Insert FK de vínculo con `UserId` inexistente | Constraint FK impide escritura. | Dev + Tester | BLOCKED |
| G-014 | UserId válido + Google sub válido | Inserta una fila con Provider Google y CreatedAt UTC; rollback del fixture. | Dev + Tester | BLOCKED |
| G-015 | `GET /api/auth/my-screens` con session Faro | Sólo DTO/pantallas actuales de Faro. | Tester | BLOCKED |
| G-016 | URL directa `/administracion-accesos` sin sesión / API call sin JWT | Guard redirige login; API devuelve no autorizado, sin datos. | Tester | BLOCKED |
| G-017 | Refresh vigente | Rota refresh y emite JWT; mismos flags/membership elegibles que login. | Dev + Tester | BLOCKED |
| G-018 | Retirar membership, después refresh | Refresh denegado y menú/estado local limpiado. | Dev + Tester | BLOCKED |
| G-019 | Logout y reuso del refresh revocado | Logout confirma revocación; el mismo refresh ya no renueva. | Dev + Tester | BLOCKED |
| G-020 | Cancelar popup/error JS/red/token | Permanece `/login`, mensajes visibles; ninguna sesión/ruta protegida. | Tester | BLOCKED |
| G-021 | Login tradicional de cada app usada en regresión DEV | Contrato, claims y reglas previos sin cambios. | Dev + Tester | BLOCKED |

## Preparación segura

- Verificar branch/release API y `DB_NAME()='MarVirtualDb_Dev'`.
- Definir un `UserId` existente autorizado y un Google test account; no usar
  fixture de producción ni asignar permisos por defecto.
- Guardar datos pre/post fixture en ámbito DEV, con secretos redactados.
- Reversión sólo del DDL creado por la migración y cuando no haya vínculos; los
  datos de fixture se limpian dentro de su transacción.
- Development ejecuta su preflight/smoke; Tester repite únicamente casos
  independientes/riesgo L3 y reporta su propio dictamen.
