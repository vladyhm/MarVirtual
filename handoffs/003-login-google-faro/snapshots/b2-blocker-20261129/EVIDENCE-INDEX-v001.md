# Índice de evidencia — SPEC 003

**Corte:** 2026-11-29 · `America/Mexico_City`.

| ID | Evidencia | Estado |
|---|---|---|
| R-001 | Contratos locales de `AuthController` y `AuthRepository` | Inspección estática; no representa branch DEV verificada. |
| R-002 | Scripts SQL locales de Users, ApplicationUsers, UserRoles, Screens, refresh y my-screens | Inspección estática; DB DEV inaccesible. |
| R-003 | Config Google local: ID presente y origen `http://localhost:4200` | Confirmado sin registrar ID/Secret; Client Secret no se mostró ni se usó; proyecto/host remoto no confirmados. |
| R-004 | intento de identificar catálogo en conexión local disponible | No se conectó: catálogo distinto a `MarVirtualDb_Dev`. |
| R-005 | migration `001-user-external-identities.up/down.sql` | Generada como candidate con guardas; NO APLICADA ni ejecutada. |
| R-006 | analyze de consistencia SPEC/Plan/Tasks | BLOCKED por 5 decisiones/fuentes externas; véase `analysis.md`. |
| R-007 | Tablas/SP 001–003 en DEV | Metadatos en SSMS/SQL confirmaron `MarVirtualDb_Dev`, objetos de identidad/invitación/challenge y seis procedimientos SPEC 003; Development, 2026-11-29. Sin PII. |
| R-008 | Bootstrap 004 | SSMS devolvió `BOOTSTRAPPED`; consultas posteriores confirmaron membresía, rol `FARO_ADMIN` y pantalla `ACCESOS_SISTEMAS` en DEV; Development, 2026-11-29. Sin PII. |
| R-009 | Smoke 005 | SSMS devolvió `PASS`, base `MarVirtualDb_Dev`, cobertura `VALID_LINK_AND_ONE_USE`; script transaccional revierte fixtures; Development, 2026-11-29. Sin códigos ni tokens. |
| R-010 | B1→B2 | Transición Coordinator registrada en `EXECUTIONS.md`; snapshot anterior en `snapshots/b1-to-b2-20261129/`. |

No hay credenciales, ID token, refresh token, invite code, UserId, email o datos
del operador en esta evidencia.
