# SPEC009 — T004 runtime de autorización CHAT

**Estado:** `PARTIAL`: control positivo A-CHAT `PASS`; control negativo A-SIN-CHAT `NOT_RUN` por efecto adicional obligatorio del helper.  
**Fecha/zona:** 2026-12-10 · America/Mexico_City.  
**Alcance:** Una consulta `POST /api/RAG-MarVirtual/application-registration/v1/status` con GUID aleatorios frescos, sintácticamente válidos e inexistentes. Sin creación de conversación/fixture ni operaciones de alta.

## Control positivo A-CHAT

Se usó `runLocalQaCase` de `tools/faro-qa-runner/src/local-executor.mjs`, alias A-CHAT, con el allowlist único de negocio `POST /api/RAG-MarVirtual/application-registration/v1/status`. El helper completó autenticación y alcanzó `/administracion-accesos`; después se invocó el método Angular `ApplicationRegistrationApiService.status` desde el componente ya montado. Se envió exactamente un POST de status.

Resultado saneado: `AUTHENTICATED`, `HISTORY_ALLOWED`, ruta `/administracion-accesos`, HTTP `404`, código `FLOW_NOT_FOUND`. El status no pudo encontrar la tupla sintética inexistente; el 404 demuestra que la petición superó el gate de CHAT/API y llegó a la validación de estado. No se leyó ni registró cuerpo adicional, claims, token o GUID.

El primer intento del escenario no envió el endpoint: la evaluación consultó el componente antes de que Angular lo montara y `getComponent(null)` lanzó error. El callback corrigió la espera del elemento y se repitió el escenario una vez; el primer intento no tuvo request de negocio ni generó artefactos.

## Control negativo A-SIN-CHAT

No ejecutado. `runLocalQaCase` delega en `openDevQaSession`; al autenticar A-SIN-CHAT, ese helper llama incondicionalmente a `probeNegativeAuthorization` (ver `login-dev.mjs:245-270, 505-507`). La función envía dos POST adicionales a rutas protegidas SPEC007: `/api/RAG-MarVirtual/conversations/list` y `/api/RAG-MarVirtual/company-registration/v1/confirm`. `allowedEndpoints` solo filtra requests del navegador y no restringe ese `fetch` directo del helper. Por tanto, no se abrió una sesión negativa que excedería el mandato de un único endpoint de negocio; se detuvo sin mutar runner/harness ni buscar otra vía.

La prueba estática positiva/negativa ya registrada en `T004-static-chat-authorization-20261209.md` sigue siendo revisión de fuente y no reemplaza la denegación runtime de A-SIN-CHAT. T004 conserva pendiente esa mitad runtime.

## Límites y evidencia

- No se ejecutó SQL ni se repitió preflight; se usó el preflight previo vigente según el despacho.
- No se llamó `/open`, `/view`, `/capture`, `/confirm` ni `/cancel`; no se creó conversación, Aplicación ni fixture.
- Autenticación y autorización se reportan por separado. Resultado A-CHAT no es QA Tester ni QA global.
- No se hizo smoke, despliegue, commit o push.

### SHA-256

- Hash SHA-256 de esta evidencia: se registra en `DEV_REPORT.md`.
- `tools/faro-qa-runner/src/local-executor.mjs`: hash en DEV_REPORT.
- `tools/faro-qa-runner/src/login-dev.mjs`: hash en DEV_REPORT.
- `MarVirtualWeb/src/app/features/access-admin/services/application-registration-api.service.ts`: hash en DEV_REPORT.
