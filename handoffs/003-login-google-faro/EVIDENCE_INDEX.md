# Índice de evidencia — SPEC 003

**Corte:** 2026-11-30 · `America/Mexico_City`.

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
| R-011 | B2 cambios locales | Validador OIDC/challenge/login y pruebas sintéticas preparadas; aún sin build/ejecución. Registro en `DEV_REPORT.md`, Development, 2026-11-29. Sin credenciales ni tokens. |
| R-012 | Build B2 | MSBuild `NU1104` no encuentra `Shared/Hineba.AlphaInventory/Hineba.AlphaInventory.csproj`; compilación bloqueada antes de evaluar código. Registro sanitizado en `DEV_REPORT.md`, Development, 2026-11-29. |
| R-013 | Invitación inicial B2/B3 | Brecha de recepción/emisión documentada en `contracts/google-login.md`; ACS local vacío, sin envío de correo. Decisión requerida antes de E2E. |
| R-014 | Retest navegador y harness Auth | Registro detallado en `TEST_REPORT.md` y `QA_COVERAGE.md`; restauración tras recarga, logout y redirección de ruta directa comprobados. Renovación por temporizador y cancelación popup permanecen PARTIAL. |
| R-015 | Denegación de cuenta Google de prueba | El PO confirmó que la cuenta designada fue rechazada correctamente (`PO_MANUAL`); no se registra su dirección ni se presenta como repetición QA independiente. Addendum en `TEST_REPORT.md` y `QA_COVERAGE.md`. |
| R-016 | Cierre SPEC 003 por excepción PO | `CLOSURE.md`, PO-003-CLOSE-001, transición EXE-003-008 y actualización de `PROJECT_STATUS.md`; paquete CLOSED, dictamen QA conservado PARTIAL / BLOCKED. |

R-001–R-013 son registros de sus respectivos cortes y bloqueos históricos;
los retests y el estado final se describen en R-014–R-016 y en los reportes
enlazados. El cierre no modifica retroactivamente sus resultados.

No hay credenciales, ID token, refresh token, invite code, UserId, email o datos
del operador en esta evidencia.
