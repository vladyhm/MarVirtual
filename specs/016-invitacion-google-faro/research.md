# Research — SPEC016 Invitación Google automática para acceso Faro

**Fecha:** 2026-12-16 · America/Mexico_City. Solo documentación/repo MarVirtualPlatform, sin API_dev, SQL, runtime ni secretos.

| Pregunta | Evidencia existente | Conclusión provisional |
|---|---|---|
| ¿Cuándo vuelve Google a Faro? | `specs/003-login-google-faro/contracts/google-login.md`; `MarVirtualWeb/src/app/core/auth/auth-session.service.ts`; `features/login/pages/login-page.ts`. | Después del botón GIS, Angular envía la credencial, el código opcional y el challenge al callback Auth; la API debe validar token/challenge. |
| ¿Se envía invitación hoy desde callback? | `handoffs/003-login-google-faro/DEV_REPORT.md`, secciones “Seguimiento: campo y entrega” y “selección de cuenta e invitación por correo”. | No hay emisión/enqueue automático desde `LoginWithGoogle`; existió bootstrap puntual por SP y correo al destinatario designado. |
| ¿Qué invita y consume el código? | SPEC003 contract/data-model y tests. | Invitación de un uso ligada a `UserId` y ELFARO, guardada como hash; consumo junto a challenge y vínculo. Detalles exactos requieren T001. |
| ¿Cómo se entrega correo actualmente? | DEV_REPORT SPEC003: `EmailBackgroundQueue` / `AcsEmailService` existen para otros flujos; callback no los invoca. | Reusar si se confirma configuración/ACK/compatibilidad en API fuente y DEV. No está probado el canal actual. |
| ¿Cómo se decide acceso? | Contrato Google SPEC003: elegibilidad, EmailActivated, SalesActivationStatus, membership ELFARO y catálogo activo. | Mantener política existente y texto visible nuevo de denegación acordado por PO. |
| ¿Hace falta un endpoint nuevo? | Ruta login y operación de consumición ya existen; no hay endpoint general de emitir/envíar. | Propuesta: ampliar el callback/servicio actual con respuesta tipada; no crear ruta pública hasta determinar que sea imprescindible y aprobado. |

## Fuentes

- `specs/003-login-google-faro/spec.md`
- `specs/003-login-google-faro/contracts/google-login.md`
- `specs/003-login-google-faro/data-model.md`
- `specs/003-login-google-faro/clarify.md`
- `handoffs/003-login-google-faro/DEV_REPORT.md`
- `MarVirtualWeb/src/app/core/auth/auth-session.service.ts`
- `MarVirtualWeb/src/app/features/login/pages/login-page.ts`

## Incógnitas que requieren proveedor

No se revisó el repositorio externo API_dev ni se consultó SQL DEV. No se verifican la versión actual de ruta/SP, nombres/estructura real de correo/cola, ACS settings, correo Google verificado disponible en claims, reglas de collation, vigencia/índice de invitación, atomicidad, entrega ACK, duplicados ni fallos. Developer resuelve en T001–T002 después de aprobación del SDD; Analyze no los asume PASS.
