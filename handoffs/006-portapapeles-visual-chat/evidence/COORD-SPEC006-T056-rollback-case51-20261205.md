# Coordinación SPEC006: T056 smoke pin5, rollback y caso51

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Responsable:** Coordinator.

## T056

El preflight directo de v5 pasó desde el contenedor el 2026-12-05 15:37 UTC: EnvironmentCredential, HTTP 200, una llamada Responses, JSON válido y `accion=reintentar`; los booleanos confirmaron preservación del identificador sintético y del filtro de aplicación. Hash saneado de respuesta: `D03761CF85C699E010BA599BD8162611F5C47501AB481142B638C5BC629522B3`.

Development verificó y envió a Mantarraya DEV el paquete pin5 SHA `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`, manifest SHA `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`. Smoke por API normal: la consulta directa retornó HTTP 200, `COMPANY_APPLICATION`, Foundry=0, 1 grupo y 2 ítems; el comparador buscó códigos internos que no son el contrato visible y la respuesta v5 no se conservó. Por eso el listado exacto en pin5 no se confirma ni se cuenta PASS/FAIL funcional. La consulta T056 retornó HTTP 200, Foundry=1, `accion=reintentar`, pero `X-Faro-Catalog-Retry=FILTER_REJECTED`, 0 grupos/ítems: FAIL funcional.

Conforme al criterio de rollback por fallo, Development restauró manualmente fix13/pin4 sólo en `mantarraya-dev`. Paquete restauración SHA `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459`; API/código fix13 SHA histórica `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; manifest OCI `sha256:a603b764dea1e76aa5e2687a133421af2a967aa590d3f9a66d044eced8b40a08`; image/config ID `sha256:b4f22335dc1b999eeb1ac83a82236d907bbb1d162d2ea8d8f84286283b433c9e`. `Enviar`/`Estado` validaron Swagger. Después del rollback se repitió el listado directo y pasó en fix13: las etiquetas esperadas `SPEC006CHAT68QA App A/B` aparecieron con Foundry=0. Esta evidencia no se atribuye a pin5.

El `FILTER_REJECTED` puede provenir de varias guardas de preservación. La evidencia del smoke no conserva texto de reformulación ni detalle booleano/allowlist que identifique la guardia concreta; no se aplica parche por hipótesis. Development continúa con diagnóstico read-only y sólo prepara otra candidata después de confirmar root cause y añadir regresión.

Evidencia: `evidence/COORD-Q020-T056-v5-preflight-pass-20261205.json`; `evidence/DEV-Q020-T056-pin5-api-smoke-20261205.json`; `evidence/DEV-Q020-T056-post-rollback-diagnosis-20261205.json` (SHA `A42735917ECABCA23B1D91806C3826C19D61446F69EC5955BE61BB33307A5DBC`).

## Chat68 casos 51 y 52

Caso51 sigue con HTTP 503/Foundry=0 sobre fix12 SHA `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`. El artefacto Tester no captura excepción/código SQL/requestId; el análisis de API identifica que la ruta de error es `SqlException`, pero falta el número que permite ubicar la operación. No se parchea sin causa. Se solicitó al PO una sola salida: ejecutar el filtro de logs DEV para 2026-12-05 01:46:04–01:46:27 UTC y devolver solamente las líneas `RAG-MarVirtual SQL operation failed.` o `SIN_COINCIDENCIAS`.

Caso52 permanece bloqueado hasta que caso51 produzca una referencia DEVICE sintética seleccionable. El expected es una explicación local del límite de consulta inversa, SP=0, Foundry=0, sin resultados USER.

Tester fue reactivado para preflight propio y casos independientes, registrando candidato/SHA por caso y sin SQL, DML o reset. La reconciliación Chat68/T056/T072/T073 requiere una candidata común; `QA_PASSED=NO` y `READY_TO_CLOSE=NO`.