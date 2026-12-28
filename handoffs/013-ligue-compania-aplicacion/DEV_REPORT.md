# DEV_REPORT — SPEC 013 · revisión de selecciones y estado de vínculo

**Fecha:** 2026-12-14 · America/Mexico_City  
**Responsable:** Development  
**Estado:** corrección implementada y publicada en DEV; TP-013-01 y la verificación focal TP-013-03 completadas por Development. QA independiente y el resto de los bordes L3 siguen pendientes.

## Hallazgo

La tarjeta superior entrega una referencia estructurada con etiqueta e ID. El flujo confiaba directamente en ese ID. En DEV, el catálogo consultado de forma independiente devolvió activos `Transportes El Minero` y `RUTTO WEB`; el estado del par canónico consultado con el procedimiento vigente devolvió `ACTIVE`. La existencia de etiquetas visibles no garantiza que un ID anterior todavía corresponda al registro activo.

Además, el procedimiento antes devolvía `MISSING` para cualquier par de GUID aunque uno de sus extremos no existiera o estuviera inactivo. Tras un error de `Guardar`, Angular conservaba el snapshot `MISSING`, dejando visible un reintento antes de consultar el estado; esto explicaba la coexistencia de la advertencia de resultado incierto, la alerta de validación y el botón.

La consulta del catálogo y del estado fue de solo lectura. No se guardó ni modificó el vínculo Transportes El Minero–RUTTO WEB. El estado observado fue `ACTIVE`; no se atribuye quién ni cuándo lo creó.

## Correcciones

- Al iniciar desde las tarjetas superiores, Angular resuelve el nombre y código contra el catálogo vigente y continúa con el ID canónico. Una selección sin coincidencia única no dispara `status` ni habilita Guardar; solicita elegir una coincidencia del catálogo.
- El procedimiento `MARVIRTUAL.CompanyApplicationLink_v1` valida existencia y actividad de ambos extremos antes de responder `STATUS` o ejecutar `SAVE`.
- La API transforma el error SQL de extremo no elegible en la respuesta contractual `ENTITY_NOT_ELIGIBLE` también en `status`.
- Después de cualquier fallo de Guardar, Angular elimina el snapshot anterior y no ofrece otro Guardar hasta consultar nuevamente el estado. Si el catálogo informa `ACTIVE`, Guardar permanece oculto.

## Evidencia de validación

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Catálogo DEV, solo lectura | PASS: ambos extremos presentes y activos | `evidence/verify-link-catalog-ids-spec013.mjs` |
| Estado del par canónico DEV, solo lectura | `ACTIVE`; sin escritura | `evidence/check-selected-link-status-spec013.mjs` |
| Aplicación del procedimiento actualizado | PASS; preflight y postcheck correctos para `MarVirtualDb_Dev` / `marvirtual_dev` | `evidence/apply-sp-spec013.mjs`; SHA SQL `ddc6b191d3783000bbc7d23a63cd770c07030d82f7f09d522e2dcd0428db6f50` |
| Pruebas Angular | 188 aprobadas, 0 fallidas (18 archivos) | Ejecución local `ng test --watch=false --progress=false` |
| Build Angular | PASS, configuración development | Salida local de Angular CLI; dos warnings SCSS preexistentes de `@import` |
| Contrato API SPEC013 | 19 aprobadas, 0 fallidas | `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --spec013-company-application-link-contract D:\Proyectos\API_dev` |
| Build API de staging | PASS, 0 errores; warnings existentes de nullable/NU190x | Staging limpio derivado de snapshot activo |
| Procedimiento DEV | PASS aplicado y objeto presente | `MARVIRTUAL.CompanyApplicationLink_v1` |
| Paquete API DEV | SHA-256 `4fb85f484050b6cc41d2679e20de036802cfb168f37106b455b3a9f7915bfc8c`; `Preparar` y `Enviar` validados por Swagger | `tmp/SPEC013-company-application-link-fix-20261214.tar.gz` |
| Rutas OpenAPI | PASS: companies/search, applications/search, status y save | `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` |

## Pendiente

Este trabajo focal no sustituye la repetición independiente Tester T016 ni las demás pruebas L3. El par real consultado está activo y no se usó como fixture. No se declara la SPEC cerrada ni QA L3 PASS.

## TP-013-01 y TP-013-03 — E2E sintético DEV (14-dic-2026)

La preflight oficial elevada confirmó Faro en `localhost:4200` (formulario HTTP 200); el inicio de sesión QA A-CHAT fue HTTP 200. Un timeout anterior del preflight sin elevación no demuestra que Angular estuviera detenido; el usuario confirmó visualmente que Faro seguía abierto. No se atribuye el timeout a caída del servidor.

| Caso/acción | Resultado de Development | Evidencia |
|---|---|---|
| TP-013-01: abrir → seleccionar catálogo sintético → revisar → Guardar una vez | `PASS_DEV`: status HTTP 200, save HTTP 201, éxito visible; ambos payloads de status/save coincidieron con los IDs canónicos del fixture. | `evidence/T015-e2e-S13C20261214224217EF7063-attempt03.json` y `evidence/T015-e2e-S13C20261214225115EA00C2-attempt04.json`; capturas correlacionadas bajo `evidence/screenshots/`. |
| Postcheck de persistencia | `PASS`: exactamente una fila de compañía, aplicación y relación (`1/1/1`) para el fixture del segundo recorrido. | Ejecución read-only de `evidence/check-fixture-exact-spec013.mjs`; antes del cleanup informó `PRESENT`, `pairRows=1`. |
| TP-013-03: seleccionar de nuevo el par activo | `PASS_DEV` focal: status HTTP 200 `ACTIVE`, alerta de relación ya activa, botón Guardar ausente; no hubo solicitud save (`saveRequests=0`). | `evidence/T017-active-S13C20261214225115EA00C2.json`; captura `evidence/screenshots/T017-S13C20261214225115EA00C2-active.png`. |
| TP-013-06: Cancelar antes de Guardar | `PASS_DEV` focal: Faro volvió al chat, la conversación permaneció visible y no se emitió solicitud save. SQL confirmó `pairRows=0` antes de cleanup; cleanup correlacionado `0/0/0`. | `evidence/T017-cancel-S13C2026121422542736FA3C.json`; captura `evidence/screenshots/T017-S13C2026121422542736FA3C-cancel.png`; fixture en `evidence/fixtures/T015-2026121422542736FA3C.json`. |
| Cleanup correlacionado | `CLEAN`: se eliminaron solo los IDs/códigos/nombres sintéticos y el vínculo de prueba; postcheck `0/0/0`. | `evidence/fixtures/T015-20261214225115EA00C2.json`; script `evidence/cleanup-t015-fixture-spec013.mjs`. El primer fixture del mismo caso también quedó `0/0/0`. |

Observación técnica: las referencias estructuradas seleccionadas en el transcript de catálogo no coincidían por ID con el fixture (`topCompanyReferenceIdMatchedCatalog=false`, `topApplicationReferenceIdMatchedCatalog=false`), pero Angular resolvió las selecciones contra los catálogos activos y envió a status/save los IDs canónicos exactos, verificados por el recibo. Esto acredita el camino de resolución actual, no que los IDs originales de esas referencias fueran correctos.

TP-013-02 y las ramas adicionales de TP-013-04–TP-013-09 no se declaran PASS con esta evidencia. T016 Tester debe repetir independientemente el E2E con fixture propio; T017/T018 conservan los bordes aún sin evidencia. No hay QA L3 global ni cierre.

## Corrección AC-05 — rechazo de elegibilidad al confirmar (14-dic-2026)

Durante la verificación independiente se encontró que el API rechazaba correctamente un extremo que pasó a inactivo después de la revisión (`404 ENTITY_NOT_ELIGIBLE`), pero el cliente trataba la respuesta definitiva como resultado incierto y no presentaba el aviso de elegibilidad. La corrección Angular ahora elimina el snapshot `MISSING`, conserva el resumen editable, oculta Guardar y presenta el mensaje Default Alert Danger para corregir la selección. Los fallos sin resultado definitivo conservan el flujo de consulta de estado.

| Validación | Resultado | Evidencia |
|---|---|---|
| Pruebas Angular focales de `access-admin-page.spec.ts` | PASS: 51/51 | `npm test -- --watch=false --include='**/access-admin-page.spec.ts'`; ejecución 14-dic-2026 local. |
| Build Angular development | PASS | `npm run build -- --configuration development`; 0 errores. Se observaron dos warnings SCSS `@import` anidado existentes en `company-registration-preclinic.scss` (líneas 29 y 1233). |
| Retest UI/API DEV por Tester tras cambio | `PASS_QA_FOCAL`: revisión `MISSING`; Aplicación sintética desactivada después de revisar; Guardar HTTP 404 `ENTITY_NOT_ELIGIBLE`; alerta Danger visible; ninguna relación | `handoffs/013-ligue-compania-aplicacion/evidence/T018-eligibility-race-S13C20261215033509C809FE-attempt01.json`; el retest visual de alerta es `T018-eligibility-race-S13C202612150347162785A7-attempt02.json`. Fixture limpiado con `0/0/0`. Dictamen independiente pertenece al `TEST_REPORT.md`. |
| Revisión de candidata | Código local actualizado; API DEV no cambió en esta corrección | El árbol de trabajo permanece con cambios locales y no se generó SHA Angular inmutable. La prueba acredita la UI Angular local conectada al API/SQL DEV; no se afirma una publicación adicional distinta del servidor local. |

La primera ejecución de Tester del caso de cambio de estado se detuvo en la aserción del texto antes de observar que la interfaz estuviera corregida; no se contó como PASS. El reporte Tester conserva por separado ese primer intento y el retest independiente exitoso.
