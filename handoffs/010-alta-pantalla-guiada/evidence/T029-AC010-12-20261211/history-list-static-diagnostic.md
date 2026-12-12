# T029 / AC-010-12 — diagnóstico estático de lista lateral

**Alcance:** lectura local de Angular, del escenario T029 y del recibo ya existente. Sin navegador, tests, API, SQL ni cambios de producto/runner.

## Hallazgo

El resultado observado fue 3 elementos laterales antes de `/chat` y 0 después, con fallo del guard `HISTORY_LIST_DELTA_INVALID`. La causa no puede determinarse solo con el recibo: no conserva si `loadingHistory()` seguía activo ni el resultado de `/conversations/list` tras el chat.

El consumidor llama `sendMessage()`, agrega el par usuario/asistente, actualiza `selectedConversationId` y, antes de terminar, ejecuta `await loadConversations()` (`access-admin-page.ts:282–300`). `loadConversations()` pone `loadingHistory=true`, reemplaza `conversations` al resolver `/conversations/list` y restablece `loadingHistory=false` en `finally` (`191–201`). La plantilla elimina los links de historial mientras `loadingHistory()` es true y muestra solo el estado «Cargando conversaciones…» (`access-admin-page.html:250–259`). Por eso, si el escenario muestrea durante el refresco, el conteo de `[role=listitem]` puede ser 0 de forma transitoria aunque las conversaciones aún no hayan sido reemplazadas.

El script esperó el incremento de `.ai-chat .ai-msg` y contó la lista lateral inmediatamente después (`run-t029-ac010-12.mjs:89–96`); no esperó que desapareciera el estado `loadingHistory` ni verificó la respuesta del listado. El `click()` del navegador no constituye una espera comprobada hasta el final de todo el handler Angular. Esta es una explicación estática plausible del 3→0, no una causa runtime probada. También queda posible que el listado devuelto fuera vacío; no hay evidencia para afirmar que hubo un bug de caché o una pérdida real de conversaciones.

## Recomendación acotada

En una continuación autorizada del caso (sin repetir la consulta ya enviada), el escenario debe esperar que `Cargando conversaciones…` desaparezca antes de medir elementos laterales y registrar solo el conteo/list status saneado. El resultado actual permanece `PARTIAL/BLOCKED_BEFORE_OPEN`: no se intentó Open, no hay Cancel/postcheck ni dictamen del estado inicial guiado. No se modificó Angular ni el runner.

## Fuentes

- `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`: líneas 143–152 (recent/filter), 191–201 (carga de historial), 229–304 (envío y refresco).
- `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`: líneas 250–259 (el loader reemplaza temporalmente los elementos de lista).
- `evidence/T029-AC010-12-20261211/run-t029-ac010-12.mjs`: líneas 89–96 (mensaje observado y conteo inmediato).
- `evidence/T029-AC010-12-20261211/result.json`: conteos 3→0; sin `loadingHistory` ni resultado de `/conversations/list`.

Hashes SHA-256 de fuentes en este cotejo: `access-admin-page.ts` `8D7F7A76B3E2093A0EACB392705380A2AC6569BC167CA2DB962DC047BA0934ED`; `access-admin-page.html` `2221703E68CFA137A7C07FF74C53FE427406189CF333D5047E50EE7147E36BEF`; script T029 `D25E41EC13618F6D02C3FF7E40531CBBA858E9E2D94EB6DAFB8FCFF518321B36`; recibo T029 `263F8DFFEF0C5E86DA51C79693ABF6BC666BBFDE8A98E2921A1A07BD0877C6C7`.
