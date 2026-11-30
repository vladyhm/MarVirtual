# Reporte Development — SPEC 003 Login Google Faro

- **SPEC / bloque / Tasks / ejecución:** SPEC 003 / B1 / T002–T005 / EXE-003-006.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-11-29 · `America/Mexico_City`; scripts 001–003 reportados por el PO en SSMS (`PO_MANUAL`), bootstrap 004 y smoke 005 observados en SSMS.
- **Autorización, alcance, destino y límites:** PO-003-REQ-001…007; sólo `MarVirtualDb_Dev`. Sin producción, credenciales ni datos personales en evidencia, RAG/MCP, commit ni push.
- **HMS:** decisiones confirmadas en `specs/003-login-google-faro/clarify.md`; preflight `migrations/000-preflight-dev.sql`; migraciones y rollback en `migrations/`; contratos locales en `API/Mantarraya.Auth.Api/`.
- **Archivos modificados e historial:** scripts B1 en `specs/003-login-google-faro/migrations/`; snapshot previo en `snapshots/b1-smoke-pass-20261129/DEV_REPORT-v005.md`. Se actualizó únicamente este reporte; no se modificaron API ni Angular.
- **Telemetría verificable:** `NO_DISPONIBLE`.

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| Preflight / destino | PASS | SSMS: servidor `127.0.0.1,11433`, base `MarVirtualDb_Dev`; el guard de destino está incluido en 004 y 005. |
| Tablas 001/002 | PASS | El PO ejecutó los scripts en SSMS y reportó `CREATED`; lectura de metadatos independiente confirmó `security.UserExternalIdentities`, `security.GoogleLoginInvitations` y `security.GoogleLoginChallenges`. |
| Procedimientos 003 | PASS | Tras la aplicación reportada por el PO, una consulta de metadatos confirmó los seis SP de Google, incluido `security.Auth_Google_BootstrapAccess`. El intento anterior de 004 había fallado antes de cambios; el reintento ya se completó. |
| Bootstrap 004 | PASS | SSMS devolvió `BOOTSTRAPPED` y `Consulta ejecutada correctamente` en `MarVirtualDb_Dev`. La lectura posterior confirmó membresía activa de Faro y el rol/pantalla aprobados. El correo de operador no se conserva en este reporte. |
| Smoke 005 | PASS | Ejecución observada en SSMS en `MarVirtualDb_Dev`; resultado `PASS`, cobertura `VALID_LINK_AND_ONE_USE`. El script verifica vínculo/invitación/challenge de un uso, vencimiento y rechazo de replay; ejecuta sus fixtures dentro de transacción con `ROLLBACK`, y comprueba rechazo de PK duplicada y FK a `UserId` inexistente. La variable SQLCMD faltante de la captura se resolvió sustituyendo el único placeholder en el editor temporal por el correo aprobado; el archivo versionado no se modificó. |
| Reversión 001/002/003 | NA | No se probó; no era necesaria para completar el preflight de B1. Hay migraciones de reversión disponibles, pero su ejecución requiere una tarea específica de rollback. |
| Build / Unit tests | NA | B2/B3 todavía no iniciados; no hay cambios de aplicación que compilar o probar en esta ejecución. |
| Integration tests de API | BLOCKED | Se ejecutarán tras implementar B2, contra contratos y procedimientos ya presentes en DEV. |
| Smoke de frontend | BLOCKED | Pertenece a B3, aún no iniciado. |
| Fixtures residuales | PASS | 005 hace `ROLLBACK` explícito para fixtures de identidad, invitación y challenge; el resultado `PASS` sólo se emite después de terminar los checks. El operador y permisos aprobados permanecen en DEV. |

## Cobertura y límites

B1 está técnicamente verificado en el ambiente DEV con los scripts aplicados por el PO y con el bootstrap y smoke observados por Development. La evidencia cubre el catálogo y las operaciones SQL de vinculación/invitación/challenge de SPEC 003, no la validación criptográfica del token Google ni el flujo HTTP de sesión. No se afirma todavía login real end-to-end, renovación, cierre de sesión, autorización HTTP ni experiencia Angular.

## Defectos y bloqueos

El error inicial de SSMS (`OperatorEmail` no definida) se debía a que el editor no había recibido el valor SQLCMD requerido. El bootstrap 004 se completó posteriormente. B2 Auth y B3 Angular siguen pendientes, conforme al orden B1 → B2 → B3.

## Estado propuesto

`B1_PASS / READY_FOR_B2`, sujeto a la actualización/acuse del Coordinator en los artefactos SDD. No cerrar SPEC 003: quedan pendientes endpoint Auth, conexión Angular, configuración DEV y pruebas end-to-end/QA L3.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Revisar evidencia de B1 y habilitar el bloque B2 conforme al SDD aprobado | Coordinator | Pendiente | No |
| Implementar endpoint Auth y pruebas de contrato/integración contra DEV | Development | Pendiente del inicio del bloque B2 | No |
| Integrar Angular y ejecutar flujo completo Google → sesión Faro → menú → renovación → cierre | Development | Pendiente de B2 | No |
