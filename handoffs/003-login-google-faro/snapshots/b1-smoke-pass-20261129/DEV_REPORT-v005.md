# Reporte Development — SPEC 003 Login Google Faro

- **SPEC / bloque / Tasks / ejecución:** SPEC 003 / B1 / T002–T005 / EXE-003-005.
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
  `snapshots/b1-po-manual-20261129/` y
  `snapshots/b1-ssms-message-51501-20261129/`. El PO ejecutó scripts desde
  SSMS; no se modificó API ni Angular.
- **Telemetría verificable:** `NO_DISPONIBLE`.

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| Preflight / destino | PASS | Development verificó `DB_NAME() = MarVirtualDb_Dev`. En SSMS el PO obtuvo `CREATED` para `001-user-external-identities.up.sql` y para `002-google-invitation-and-challenge-objects.sql`; lectura de metadatos confirma las tres tablas presentes. Evidencia visual `PO_MANUAL` en el chat del 2026-11-29. |
| SP de SPEC 003 | BLOCKED | Consulta de metadatos encontró ausentes los seis SP esperados de `003-google-auth-procedures.sql`, incluido `security.Auth_Google_BootstrapAccess`; no se acredita creación correcta de SP. |
| Script 004 | BLOCKED | SSMS reporta `Msg 51501, línea 7: SPEC003: ejecutar primero los SP de SPEC003.` El guard `OBJECT_ID` abortó antes de ejecutar el bootstrap. El valor SQLCMD que aparece en la captura es el placeholder de ejemplo y debe sustituirse por el correo interno aprobado al reintentar, después de instalar/verificar 003. |
| Scripts SQL B1 | PARTIAL | Tablas 001/002 aplicadas y verificadas; sus restricciones todavía requieren smoke. SP de 003 ausentes; 004 no completado; 005 no ejecutado. Reversiones no probadas. |
| Build | NA | No inició B2/B3 porque B1 es un proveedor bloqueado; no hay cambios de aplicación que compilar. |
| Unit tests | NA | No inició B2/B3 por bloqueo previo B1. |
| Integration tests | BLOCKED | Requieren crear/verificar SP de 003, completar bootstrap 004 y ejecutar smoke 005. |
| SQL contract | PARTIAL | Las tres tablas se detectaron en DEV; no se consultaron todavía sus restricciones ni se compilaron los SP nuevos. |
| Smoke test | BLOCKED | `005-dev-smoke.sql` requiere SP de 003 y bootstrap. No se ejecutó fixture. |
| Fixture/rollback | BLOCKED | Hay tablas 001/002 aplicadas; ningún rollback se ejecutó. Se requiere revisar estado y dependencias antes de cualquier reversión. |

- **Criterios cubiertos y evidencia:** destino DEV y presencia de las tres
  tablas verificados por metadatos después de la ejecución manual reportada. No
  se puede afirmar bootstrap, vínculo válido, restricciones, SP funcionales,
  invitación, challenge ni login; el smoke sigue pendiente.
- **Defectos, bloqueos y límites:** tras la ejecución PO_MANUAL, 001/002 están
  aplicados. No hay SP Google registrados en DEV, así que 004 detuvo la
  ejecución con 51501 antes de mutar el catálogo/bootstrap. `OperatorEmail`
  está definido en modo SQLCMD pero contiene el texto placeholder, no el valor
  del operador. B2 Auth y B3 Angular permanecen sin iniciar según el orden
  B1 → B2 → B3.
- **Estado propuesto:** `BLOCKED` hasta que 003 cree y verifique sus seis SP,
  004 complete el bootstrap aprobado y 005 pase en DEV. Reintentar 004 sólo
  tras verificar `security.Auth_Google_BootstrapAccess` y reemplazar el
  placeholder SQLCMD por el correo interno aprobado.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Ejecutar en orden `001`–`004` y `005-dev-smoke.sql` en `MarVirtualDb_Dev` con usuario autorizado para DDL; compartir sólo resultados, no credenciales | Product Owner / DBA autorizado | BLOCKED hasta permisos DDL; nunca ejecutar en producción | Sí: ejecutar los scripts en DEV o habilitar permisos DDL temporales para la conexión local |
