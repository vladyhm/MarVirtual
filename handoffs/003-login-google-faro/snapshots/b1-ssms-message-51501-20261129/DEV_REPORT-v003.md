# Reporte Development — SPEC 003 Login Google Faro

- **SPEC / bloque / Tasks / ejecución:** SPEC 003 / B1 / T002–T005 / EXE-003-004.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-11-29 · `America/Mexico_City`;
  ejecución SQL reportada por el PO en SSMS (`PO_MANUAL`).
- **Autorización, alcance, destino y límites:** PO-003-REQ-001…007; sólo
  `MarVirtualDb_Dev`, API y Angular locales. Sin producción, credenciales,
  datos personales en evidencia, RAG/MCP, commit ni push.
- **HMS:** decisiones confirmadas en `specs/003-login-google-faro/clarify.md`;
  preflight en `migrations/000-preflight-dev.sql`; migraciones y rollback en
  `migrations/`; contratos locales en `API/Mantarraya.Auth.Api/`.
- **Archivos modificados e historial:** scripts B1 bajo
  `specs/003-login-google-faro/migrations/`; snapshots previos en
  `snapshots/b1-dev-report-before-rerun-20261129/` y
  `snapshots/b1-po-manual-20261129/`. El PO ejecutó scripts desde SSMS; no se
  modificó API ni Angular.
- **Telemetría verificable:** `NO_DISPONIBLE`.

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| Preflight / destino | PASS | Development verificó `DB_NAME() = MarVirtualDb_Dev`. El PO informó ejecución en SSMS; una consulta de metadatos confirmó `UserExternalIdentities`, `GoogleLoginInvitations` y `GoogleLoginChallenges` presentes. No hay salida completa de SSMS anexada. |
| SP de SPEC 003 | BLOCKED | Consulta de metadatos encontró ausentes los seis SP esperados de `003-google-auth-procedures.sql`, incluido `security.Auth_Google_BootstrapAccess`; por tanto no se acredita que 003 haya terminado. |
| Script 004 | BLOCKED | Captura muestra el token SQLCMD `$(OperatorEmail)` en la ventana SSMS. El modo SQLCMD probablemente está desactivado o no se definió la variable; la captura no incluye el texto exacto del error. Además, 004 abortará si falta el SP bootstrap de 003. |
| Scripts SQL B1 | PARTIAL | Tablas de 001/002 verificadas por metadatos; no se verificaron las restricciones con smoke. `003` SP ausentes; 004 no completado; 005 no ejecutado. Scripts de reversión no probados. |
| Build | NA | No inició B2/B3 porque B1 es un proveedor bloqueado; no hay cambios de aplicación que compilar. |
| Unit tests | NA | No inició B2/B3 por bloqueo previo B1. |
| Integration tests | BLOCKED | Requieren aplicar SP de 003, completar bootstrap 004 y ejecutar smoke 005. |
| SQL contract | PARTIAL | Las tres tablas se detectaron en DEV; no se consultaron todavía sus restricciones ni se compilaron los SP nuevos. |
| Smoke test | BLOCKED | `005-dev-smoke.sql` requiere SP de 003 y bootstrap. No se ejecutó fixture. |
| Fixture/rollback | BLOCKED | Hay tablas 001/002 aplicadas; ningún rollback se ejecutó. Se requiere revisar estado y dependencias antes de cualquier reversión. |

- **Criterios cubiertos y evidencia:** destino DEV y presencia de las tres
  tablas verificados por metadatos después de la ejecución manual reportada. No
  se puede afirmar bootstrap, vínculo válido, restricciones, SP funcionales,
  invitación, challenge ni login; el smoke sigue pendiente.
- **Defectos, bloqueos y límites:** la conexión SQL local autoriza lectura pero
  no `CREATE TABLE`. La conexión de red se habilitó para el preflight; el DDL
  sigue denegado en SQL Server. Development no elevó permisos ni usó otra
  identidad. B2 Auth y B3 Angular permanecen sin iniciar conforme al orden
  B1 → B2 → B3.
- **Estado propuesto:** `BLOCKED` hasta que 003 cree y verifique sus seis SP,
  004 complete el bootstrap aprobado y 005 pase en DEV. Para 004, habilitar
  SQLCMD Mode y definir `OperatorEmail` en SSMS; no reintentarlo antes de
  confirmar que existe `security.Auth_Google_BootstrapAccess`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Ejecutar en orden `001`–`004` y `005-dev-smoke.sql` en `MarVirtualDb_Dev` con usuario autorizado para DDL; compartir sólo resultados, no credenciales | Product Owner / DBA autorizado | BLOCKED hasta permisos DDL; nunca ejecutar en producción | Sí: ejecutar los scripts en DEV o habilitar permisos DDL temporales para la conexión local |
