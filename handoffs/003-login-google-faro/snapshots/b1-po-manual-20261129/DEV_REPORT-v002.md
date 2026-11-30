# Reporte Development — SPEC 003 Login Google Faro

- **SPEC / bloque / Tasks / ejecución:** SPEC 003 / B1 / T002–T004 / EXE-003-003.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-11-29 · `America/Mexico_City`.
- **Autorización, alcance, destino y límites:** PO-003-REQ-001…007; sólo
  `MarVirtualDb_Dev`, API y Angular locales. Sin producción, credenciales,
  datos personales en evidencia, RAG/MCP, commit ni push.
- **HMS:** decisiones confirmadas en `specs/003-login-google-faro/clarify.md`;
  preflight en `migrations/000-preflight-dev.sql`; migraciones y rollback en
  `migrations/`; contratos locales en `API/Mantarraya.Auth.Api/`.
- **Archivos modificados e historial:** scripts B1 bajo
  `specs/003-login-google-faro/migrations/`; snapshot de este reporte antes de
  actualizar: `snapshots/b1-dev-report-before-rerun-20261129/`. No se modificó
  API ni Angular; no se aplicó SQL.
- **Telemetría verificable:** `NO_DISPONIBLE`.

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| Preflight / destino | PASS | Revalidación Development 2026-11-29 13:35 `America/Mexico_City`: `DB_NAME() = MarVirtualDb_Dev`; aplicación activa `ELFARO`; no aparecen tablas de identidad/invitación/challenge ni SP Google; no hay membership Faro. Metadata consultada sin volcar filas de usuario. |
| Permiso DDL | BLOCKED | `HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE') = 0` para la conexión actual. No se reintentó DDL ni se probaron otras credenciales. |
| Aplicar tabla de identidades | BLOCKED | El intento previo de `001-user-external-identities.up.sql` fue rechazado en `CREATE TABLE` por permisos en `MarVirtualDb_Dev`; la transacción revirtió. La revalidación actual confirma que no existe la tabla y no hay membership parcial. |
| Scripts SQL B1 | PARTIAL | `001`–`005` y reversiones preparados según esquema DEV y decisiones PO; no compilados/ejecutados por la falta de permiso DDL. |
| Build | NA | No inició B2/B3 porque B1 es un proveedor bloqueado; no hay cambios de aplicación que compilar. |
| Unit tests | NA | No inició B2/B3 por bloqueo previo B1. |
| Integration tests | BLOCKED | Requieren aplicar tablas/SP en DEV. |
| SQL contract | PARTIAL | Columnas, claves, FK, tipos y definiciones de SP existentes fueron consultadas en DEV; los nuevos scripts no se ejecutaron. |
| Smoke test | BLOCKED | `005-dev-smoke.sql` requiere tablas/SP y el grant inicial. No se alteró ningún fixture. |
| Fixture/rollback | BLOCKED | No hay objetos SPEC003 aplicados que revertir. Scripts down están preparados; no se probaron. |

- **Criterios cubiertos y evidencia:** DB destino y catálogo Faro confirmados;
  migración no dejó cambios parciales. No se puede afirmar vínculo válido, PK,
  FK, invitación, challenge ni login hasta ejecutar B1 con permisos DDL.
- **Defectos, bloqueos y límites:** la conexión SQL local autoriza lectura pero
  no `CREATE TABLE`. La conexión de red se habilitó para el preflight; el DDL
  sigue denegado en SQL Server. Development no elevó permisos ni usó otra
  identidad. B2 Auth y B3 Angular permanecen sin iniciar conforme al orden
  B1 → B2 → B3.
- **Estado propuesto:** `BLOCKED` hasta ejecutar los scripts B1 en DEV con una
  identidad autorizada para DDL y entregar resultado PASS del smoke.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Ejecutar en orden `001`–`004` y `005-dev-smoke.sql` en `MarVirtualDb_Dev` con usuario autorizado para DDL; compartir sólo resultados, no credenciales | Product Owner / DBA autorizado | BLOCKED hasta permisos DDL; nunca ejecutar en producción | Sí: ejecutar los scripts en DEV o habilitar permisos DDL temporales para la conexión local |
