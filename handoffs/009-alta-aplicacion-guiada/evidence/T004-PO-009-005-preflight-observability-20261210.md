# T004 — A-MFRIOS, gate CHAT y observabilidad

**Estado:** `PARTIAL/BLOCKED_SESSION`; preflight y gate efectivo acreditados, ambos probes con status no observable.  
**Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Preflight y gate

- La primera ejecución del SELECT de WORKFLOW terminó con `sqlcmd exit 0`, pero un filtro local no retuvo la fila formateada; no se consideró preflight PASS.
- Por autorización del Coordinator se repitió una vez exclusivamente el SELECT exacto de preflight, con formato delimitado y proyección allowlisted. PASS: `DB_NAME=MarVirtualDb_Dev`, `USER_NAME=marvirtual_dev`. El password de DB solo vivió en `SQLCMDPASSWORD` del proceso y se restauró en `finally`; no se imprimió.
- La consulta read-only con la identidad del alias A-MFRIOS y `MARVIRTUAL.Chat_AssertFaroAdmin` devolvió `CHAT_GATE=DENY`. No se alteró ningún permiso, ya que el gate estaba en el estado negativo esperado. No se conservaron usuario ni IDs.

## Intentos T004 y resultado

1. El primer intento A-MFRIOS, con allowlist única de `POST /api/RAG-MarVirtual/conversations/list` y `POST /api/RAG-MarVirtual/company-registration/v1/confirm`, devolvió `stage=unknown`, login/status/códigos null y cleanup `browserClosed=false`; terminó por Ctrl+C, exit 1.
2. Tras añadir observabilidad de etapas de bootstrap, el Coordinator autorizó una verificación focal. Volvió a devolver `stage=unknown`, login/probes null y cleanup false; terminó por Ctrl+C, exit 1.
3. Tras corregir la rama `SESSION_NOT_AUTHENTICATED` para conservar `session.result` y refrescar cleanup después del `finally`, el Coordinator autorizó una última ejecución. Persistió `stage=unknown`, login/probes null y cleanup false. Se cerró con Ctrl+C, exit 1. No habrá más sesiones ni requests.

No se leyó ningún body. No se afirma 403 ni códigos de campo; ambos POST quedan `INDETERMINATE/NOT_OBSERVED`. El helper solo ejecuta `probeNegativeAuthorization` dentro de la rama de autenticación 2xx. Sin status conservado no se afirma un resultado de autorización de los endpoints.

## Causa y corrección local

- El cambio inicial añadió a `openDevQaSession` un recibo antes de importar/lanzar Playwright, con etapas `browser-bootstrap`, `browser-launch`, `browser-context`, `page-create`, y cleanup saneado ante error de setup. `local-executor.mjs` aceptó esas etapas.
- La verificación posterior siguió dando `unknown`. La lectura estática identificó otro camino: después de que `openDevQaSession` devuelve una sesión, `runLocalQaCase` lanza `SESSION_NOT_AUTHENTICATED` si el login no está autenticado, pero antes descartaba `session.result`. El error llegaba al consumidor sin stage/loginStatus/probes y sin la limpieza ya ejecutada en `finally`.
- Corrección mínima: factoricé una proyección común allowlisted en `local-executor.mjs`; ahora adjunta esa proyección a `SESSION_NOT_AUTHENTICATED` y actualiza cleanup después de `session.close()`. No incluye bodies, tokens, IDs ni credenciales. `node --check` de ambos módulos: PASS.
- Aun con ambas correcciones, la última sesión siguió en `stage=unknown`; el motivo exacto queda sin determinar y la verificación bloqueada. Se detuvo sin otra sesión.
- La sesión anterior terminó por Ctrl+C. `Get-Process node` posterior dio cero. CIM no está disponible (`Get-CimInstance`: recurso CIM no disponible), así que browser cleanup no se puede confirmar retrospectivamente.

## Estado por caso

| Caso | Estado | Resultado |
| --- | --- | --- |
| `conversations/list` con A-MFRIOS | `INDETERMINATE` | status/código no observados; no se afirma 403 |
| `company-registration/v1/confirm` con A-MFRIOS | `INDETERMINATE` | status/código no observados; no se afirma 403 |
| Gate A-MFRIOS | `PASS` negativo | `Chat_AssertFaroAdmin` devolvió DENY |
| Permiso CHAT temporal | `NOT_NEEDED` | No se modificó ni restauró permiso |

No hubo `/open`, altas, fixtures, cambios de permiso, SQL de negocio, despliegue, smoke, QA Tester, commit o push. La prueba A-CHAT status y revisión estática T004 permanecen separadas de este control negativo.

## SHA-256

- `tools/faro-qa-runner/src/login-dev.mjs`: `1AF928F9D91792EDF3F8BC170215E09F26D1072D07B21737117F971CB2617353`.
- `tools/faro-qa-runner/src/local-executor.mjs` antes del último ajuste: `A7C50FB1032247B9E94CE012A87C8D8E1C0125523EEC6976C3B55AB9F956B3D7`.
- `tools/faro-qa-runner/src/local-executor.mjs` con proyección de auth-failure/cleanup: `B8959888CC904F8F6441FCD3FFAE9A3213FD9FEB5651C78FD9D8DF5E08E199A3`.
- Esta evidencia SHA-256: se registra en DEV_REPORT.
