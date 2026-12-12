# Reporte Development — SPEC 006

- **SPEC / bloque / Tasks / ejecución:** 006 / B-006-001 / T001 / DEV-006-002.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-12-02T16:09:32-06:00 · America/Mexico_City.
- **Autorización, alcance, destino y límites:** `PO-006-DEV-001`; preparación inicial aprobada. Sólo lectura de referencia y comparación de fuentes. Sin cambios de producto, SQL, despliegue, commit o push.
- **HMS:** `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`; decisión `AUTHORIZATIONS.md`.
- **Archivos de producto modificados:** ninguno en esta ejecución. Se preservaron los cambios previos.
- **Baseline Git:** MarVirtualPlatform `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol previamente modificado, sin limpieza. `D:\Proyectos\API_dev`: Git `NO_DISPONIBLE` (el directorio contiene `.git`, pero `git rev-parse` devuelve “not a git repository”); no se inicializó ni alteró Git.
- **API compartida / Traer:** `PASS`. Se usó el peer Mac `192.168.3.188`, con la identidad SSH fijada existente, y el runbook oficial `Mantarraya-Dev.ps1 -Accion Traer`. Copia nueva `%TEMP%/Mantarraya-Mac-SPEC006-7c842f9496ee485dabdd3f05d25d43d6.tar.gz`; SHA-256 `B21729921309BD5D1BEE100C39997AD75F9D0F63D0BFF950E00DFF6E832401CB`. Extracción aparte `%TEMP%/SPEC006-Mac-Reference-20261202-1604/`.
- **Comparación read-only:** `Mantarraya.Auth.Api`: 116 archivos comunes con hashes iguales; 14 archivos sólo en `API_dev`, preservados. `Utilerias`: 6/6 iguales. `Hineba.AlphaInventory`: 2/2 iguales. No se sobrescribieron fuentes locales ni la Mac.
- **Separación de túneles:** `192.168.3.188` es el peer SSH. El proxy Angular conserva `/api` → `127.0.0.1:15009`, que el runbook reenvía a Mac `127.0.0.1:15008`. Un intento directo de TCP desde el sandbox fue denegado por política de socket; no permite inferir disponibilidad. El forward HTTP/API queda `NO VERIFICADO` para el smoke del candidato.
- **Resultados de verificación:**

| Verificación | Resultado | Evidencia y productor |
|---|---|---|
| Build / unit / integration tests | `NA` | No hubo cambio de producto en T001; no ejecutados. |
| SQL | `NA` | SPEC 006 no modifica ni consulta SQL. |
| Traer de referencia Mac | `PASS` | Tar nueva, `tar -tzf` válido y SHA anterior; Development. |
| Comparación de fuentes | `PASS` | Conteos/hash descritos arriba; Development. |
| Smoke de Angular/API DEV | `BLOCKED` | Requiere candidato/harness T003–T005 y forward verificable; sin solicitud ejecutada. |
| Imagen candidata / envío | `NA` | No se ejecutó `Preparar` ni `Enviar`; `Enviar` no autorizado. |
| Fixture / rollback | `BLOCKED` | Fixture/reset y runner T003/T004 pendientes; aún no hay candidato. |

- **T002:** la búsqueda local en `Plantilla/angular` no encontró Inter, Instrument Sans ni Wix Madefor Display como archivos de fuente; encontró familias distintas de documentación y fuentes de iconos. No se sustituyeron fuentes. La comparación visual dependiente permanece `BLOCKED` hasta localizar el recurso original o resolverlo por SDD.
- **T003–T005:** pendientes; no se afirma que exista runner, fixture, arranque Tester o smoke.
- **Estado propuesto:** `IN_DEVELOPMENT` para B-006-001; T001 PASS. Demás tasks/casos continúan pendientes o BLOCKED según matriz; no `READY_FOR_QA`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Preparar harness/fixture local y terminar recursos/condiciones del bloque B-006-001 | Development | T002 parcial/BLOCKED por fuentes; T003–T005 pendientes | No para trabajo declarado; no sustituir fuentes ni ejecutar T026 `Enviar`. |
