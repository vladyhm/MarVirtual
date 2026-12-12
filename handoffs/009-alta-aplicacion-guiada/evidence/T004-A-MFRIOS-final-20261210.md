# T004 — control negativo A-MFRIOS, verificación final

**Estado:** `PASS` para ambos controles negativos T004.  
**Fecha/zona:** 2026-12-10 · America/Mexico_City.  
**Permiso previo:** el preflight SQL existente confirmó `MarVirtualDb_Dev`/`marvirtual_dev`; la lectura read-only de `Chat_AssertFaroAdmin` devolvió `DENY`. No se repitió SQL ni se cambió permiso.

## Corrección del setup

La causa de los `stage=unknown` era el uso incondicional de lectores T012 reservados para A-CHAT. `login-dev.mjs` ahora los construye solo para A-CHAT; para A-MFRIOS los auxiliares quedan sin instanciar. Se preservó el flujo de autenticación y los dos probes negativos aprobados. `node --check` pasó para `login-dev.mjs` y `local-executor.mjs`.

## Única sesión final A-MFRIOS

Se usó `runLocalQaCase` con alias A-MFRIOS y allowlist de negocio exactamente:

- `POST /api/RAG-MarVirtual/conversations/list`
- `POST /api/RAG-MarVirtual/company-registration/v1/confirm`

Resultado saneado:

| Etapa/operación | Resultado |
| --- | --- |
| `login-completed` | `loginStatus=200`, `AUTHENTICATED` |
| `conversations/list` | HTTP `403`; código no observado |
| `company-registration/v1/confirm` | HTTP `403`; código no observado |
| Clasificación | `BOTH_ENDPOINTS_DENIED` |
| Cleanup | `logoutStatus=200`, `browserClosed=true`; `contextClearStatus=null` porque no se alcanzó la ruta de administración |

El runner canceló ambas respuestas sin leer sus bodies, así que no se informa código interno. Una sesión, dos POST permitidos, exit 0. No hubo otro retry.

## Límites

No hubo `/open`, alta, Guardar, fixture, cambio de permiso, SQL de negocio, endpoints fuera de allowlist, smoke, QA Tester, despliegue, commit o push. El control A-CHAT positivo y la revisión estática están documentados por separado; no se declara QA global.

## Validación local y SHA-256

- `node --check tools/faro-qa-runner/src/login-dev.mjs`: PASS.
- `node --check tools/faro-qa-runner/src/local-executor.mjs`: PASS.
- `npm test` desde `tools/faro-qa-runner`: 42/42 PASS, tests offline con fetch mockeado.
- `login-dev.mjs`: se registra el hash posterior al guard en DEV_REPORT.
- `local-executor.mjs`: se registra el hash posterior al guard en DEV_REPORT.
- Esta evidencia: se registra en DEV_REPORT al cierre.
