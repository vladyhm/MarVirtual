# T004 runtime — intento único A-SIN-CHAT tras preservación saneada

**Estado:** `INDETERMINATE`; no se acreditan los dos `403`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Cambio del wrapper

Se modificó solo `tools/faro-qa-runner/src/local-executor.mjs`. `runLocalQaCase()` ahora captura errores de apertura de `openDevQaSession()` y adjunta al error genérico únicamente una proyección saneada: etapa enumerada, HTTP 100–599, autenticación/resultado de autorización enumerados, dos probes permitidos y cleanup. Los códigos se conservan solo si pertenecen a una lista fija de denegación; no se propagan bodies, tokens, credenciales, URLs, IDs ni el objeto original. `node --check tools/faro-qa-runner/src/local-executor.mjs` pasó antes de la sesión.

## Única ejecución autorizada

Se invocó una sola sesión `runLocalQaCase` con `alias: A-SIN-CHAT` y allowlist exacta:

- `POST /api/RAG-MarVirtual/conversations/list`
- `POST /api/RAG-MarVirtual/company-registration/v1/confirm`

El callback no emitió requests. El helper oficial es el único emisor del par durante la inicialización negativa. Resultado de la única salida saneada: `SESSION_ERROR`; `stage=unknown`, `loginStatus=null`, autenticación `NOT_VERIFIED`, autorización `NOT_OBSERVED`, status/código de cada ruta `null`. No es posible concluir desde este resultado si se autenticó o si se enviaron cero, uno o ambos probes. No se reintentó.

El proceso permaneció activo más de un minuto sin salida adicional y se terminó con Ctrl+C sobre la misma sesión (`exit 1`). La clausura de navegador/login no es verificable (`cleanup.browserClosed=false` en el único resultado saneado disponible; no había `error.result` estructurado para recuperar). Sin SQL, fixtures, cambio de permisos, smoke, QA Tester, despliegue, commit ni push. No se afirma `403` ni ausencia de mutación.

## Referencias

- Wrapper: `tools/faro-qa-runner/src/local-executor.mjs`; hash final en `DEV_REPORT.md`.
- Hash de evidencia y reporte registrados en `DEV_REPORT.md`.
