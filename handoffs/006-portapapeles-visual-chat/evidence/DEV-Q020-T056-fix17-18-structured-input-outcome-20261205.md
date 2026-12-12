# T056 — Resultado de entrada estructurada fix17/fix18

**Fecha:** 2026-12-05 UTC  
**Entorno:** Mantarraya DEV, API normal vía proxy Angular, agente `faro-control-accesos` con versión v4 solicitada.  
**Alcance:** validar estructuras documentadas de entrada y mensaje natural ante rechazo del guard. No hubo cambios al guard, Azure/Foundry, SQL/SP, datos, fixtures, permisos, Angular, producción ni infraestructura.

## Contrato y regresión local

El request previo concatenaba el contexto estático y la pregunta como una sola cadena de `input`, por lo que ambos tenían rol de usuario. La primera estructura ensayada, fix17, envió el contexto aprobado como un mensaje `developer` separado y la pregunta original como único mensaje `user`. La suite local comprobó que el texto de usuario se conserva literalmente y que el cuerpo usa una invocación, `store=false`, `tool_choice=none` y el pin v4. Q020: **19/19 PASS**; SPEC006: **65/65 PASS**.

Como fix17 no pasó el smoke real, fix18 puso el mismo contexto estático aprobado en `instructions` y mantuvo la pregunta literal como `input`; no se amplió el texto ni se incluyeron valores dinámicos. Esta propiedad existe en la documentación Responses de Foundry para instrucciones a nivel de solicitud, pero el smoke del endpoint concreto del agente versionado rechazó la petición.

## Smoke real y rollback manual

| Candidata | SHA paquete | HTTP | Foundry | Acción/retry | Resultado |
|---|---|---:|---:|---|---|
| fix17, contexto como mensaje `developer` | `968876A7CB7FEF1C8907950532D9BAB7BEB581FB9D31EB306D9A376D205DAFF7` | 200 | 1 | `reintentar` / `FILTER_REJECTED` | **FAIL T056**, 0 grupos/ítems |
| fix18, contexto en `instructions` | `7876F241B25D98AB95B19440B0360C131AE69BED66FC9E598C06B55A9889BC83` | 503 | 1 | No disponible | **FAIL**; código seguro `FOUNDRY_REQUEST_REJECTED` |

fix18 pasó `Preparar`, `Enviar` y `Estado` confirmó Swagger, pero la llamada al agente devolvió HTTP 503 con `FOUNDRY_REQUEST_REJECTED`. No se obtuvo detalle de proveedor por la respuesta segura de API; por ello no se afirma una causa interna más específica ni se vuelve a probar otro formato no documentado.

Se ejecutó rollback manual a fix17 usando el paquete existente con SHA verificado antes/después `968876A7CB7FEF1C8907950532D9BAB7BEB581FB9D31EB306D9A376D205DAFF7`. `Enviar` validó Swagger y `Estado` confirmó Swagger disponible. El estado activo queda en fix17; no se cambió SQL ni se ejecutó otra consulta SQL.

## Mensaje natural cuando se rechaza el retry

En el smoke de fix17, HTTP=200, la respuesta quedó en `clarify`, Foundry=1, y no se consultó SQL. Auditoría en memoria reportó `AnswerNonEmpty=true` y `AnswerEqualsGenericFallback=false`; el texto no se conservó. La rama del controlador confirma que al fallar el retry por filtros devuelve `agent.MensajeAlUsuario` a `SaveAnswer`. Por tanto, la ruta ya presenta el mensaje del agente en vez del texto genérico; T056 sigue FAIL porque no se obtuvo el resultado de catálogo esperado.

## Evidencia saneada

- Runtime fix17 y smoke de reintento rechazado: `DEV-Q020-T056-fix17-structured-input-smoke-20261205.json`, SHA-256 `D78D485A7D82782EDE1AE465CA68CB066E386430F34204B50DA0D6AF16AB6CB2`.
- Smoke fix18: `DEV-Q020-T056-fix18-response-instructions-smoke-20261205.json`, SHA-256 `68B0EFD1027610287C20852F785204213CCC9D37094245751C4EB725ABBF2A39`.
- Código seguro de rechazo fix18: `DEV-Q020-T056-fix18-response-instructions-code-20261205.json`, SHA-256 `C105716BE21AB2CD414AE4D395A990474B955FBD1F90C7F79A3F282175630B5A`.
- Auditoría booleana de presentación fix17: `DEV-Q020-T056-fix17-message-forwarding-audit-20261205.json`, SHA-256 `DCC665ABAAD5ADDDBC5A5B036DCAE15201D935DA507FEC9E0BEE5EDEA0FFD99A`.
- Snapshot previo de `DEV_REPORT.md`: `snapshots/DEV_REPORT-before-T056-fix17-18-20261205.md`, SHA-256 `C2D39B9A46A831D599BCEBBC59428FE61EB8B34E7DB822C534A6ACC765DE0DCC`.

## Límite y decisión mínima pendiente

Con la versión v4 actual, el contexto de petición no produjo una reformulación que superara el guard. El guard conserva protección de identificadores y filtros explícitos y no debe relajarse. La vía para cumplir el resultado T056 requiere autorización del PO para cambiar las instrucciones del agente v4 en Foundry y volver a probarlo, o una decisión del PO de aceptar como resultado válido la aclaración natural cuando el agente no preserve los filtros. Hasta esa decisión y su evidencia, T056 permanece **FAIL**; no se habilita QA de T056 ni se declara terminado.

Fuentes oficiales de formato: [Structured inputs en Responses API](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/structured-inputs) y [Quickstart de prompt agents con Responses](https://learn.microsoft.com/en-us/azure/foundry/agents/quickstarts/prompt-agent).
