# T033-B — corrección de mojibake y preselección estructurada de Aplicación

Fecha: 2026-12-12 · America/Mexico_City

## Cambio Angular

- `repairUtf8Mojibake` ahora admite hasta tres pasadas y decodifica solo segmentos CP1252→UTF-8 válidos que reducen la cantidad de marcadores `Ã`/`Â`. Deja sin cambio marcadores aislados o malformados. La función ya se usa al representar respuesta normal, presentación rica, texto de captura y referencias del clipboard.
- Al abrir Pantallas, el cliente conserva la referencia clipboard `APPLICATION` estructurada. Si el snapshot `Open` sigue en `APPLICATION` y no trae una Aplicación seleccionada, envía su `entityId` a `capture('APPLICATION', entityId)` sin consultar el buscador. Solo avanza y marca la selección después de que la respuesta del servidor devuelva el mismo `targetApplicationId` y `currentStep=CODE`. Si falla, conserva el paso y la búsqueda manual como alternativa.
- Si el servidor ya devuelve un `targetApplicationId`, el cliente lo conserva y usa el nombre del clipboard solo cuando la identidad coincide. No inventa código; el código se oculta cuando no está disponible. El resumen y el timeline representan la selección verificada.

## Pruebas

Suite focal ejecutada: `npx ng test --include 'src/app/features/access-admin/pages/screen-registration-page.spec.ts' --watch=false` — exit 0, 1 archivo, 3/3 PASS. Incluye acentos de una, dos y tres capas (`AplicaciÃ³n`, `AplicaciÃƒÂ³n`, `AplicaciÃƒÆ’Ã‚Â³n`), conservación de marcadores aislados `Ã`/`Â`, uso del `entityId` estructurado sin búsqueda, y avance condicionado a la confirmación del servidor. La prueba existente sin clipboard conserva la ruta de búsqueda manual.

Build: `npm run build -- --configuration development` — exit 0. Permanecen dos warnings previos `invalid-@import` de `company-registration-preclinic.scss` en líneas 16 y 1220. No hubo API, SQL, fixtures de negocio, runtime, publicación ni despliegue.

## Revisión focal TURNNO/RUTTO (solo lectura local)

El cliente `AccessAdminChatService.sendMessage()` envía la consulta a `/api/RAG-MarVirtual/chat`; `AccessAdminPage.sendMessage()` agrega al transcript la respuesta que recibe, sin filtrar filas de Pantallas. Solo aplica el saneador de texto. En el proveedor local, `RagMarVirtualController.Chat()` clasifica la pregunta, llama `RagMarVirtualRepository.ExploreAsync()` → `MARVIRTUAL.Chat_ExploreAccess`, y la rama `rows.Count == 0` genera el mensaje de no coincidencia. `SaveAnswer()` persiste pregunta y respuesta con `MARVIRTUAL.Chat_SaveConversationTurn`.

No se repitió la consulta: no existe una ruta de chat que permita esta comprobación sin persistir el turno. No hay causa cliente visible en el contrato/ruta local; el límite está en la interpretación, el resultado del SP o el runtime del proveedor. No se le atribuye causa exacta a ninguna de esas capas sin observar el mismo resultado y su intent/proyección. El contexto visual `PRINCIPAL · TURNNO` y el mensaje de no coincidencia no demuestran que la relación efectiva `APPLICATION_SCREEN` consultada por el SP devolviera filas. No se ejecutó SQL ni se cambió persistencia.

## SHA-256

- `access-admin-page.ts`: `7B76546A988B79E09C500A7CBAEEBAD0E7F07374EA8E063FD55958181A89EEC0`
- `access-admin-page.html`: `64284EDC0733213BBF85D9604555371007135DDC56340DC137B6FF339972C4D5`
- `screen-registration-page.spec.ts`: `A7B129B1E6922A0B75B30067C9C918A6CA8EC47D429DE6CB6F14ECB83713EFC0`
- `DEV_REPORT.md`: se registra al cerrar el handoff.


## Query TURNNO/RUTTO: límite de cleanup

No envié POST `/chat`. El controlador persiste cada turno con `SaveAnswer()` y `MARVIRTUAL.Chat_SaveConversationTurn`. La ruta `/context/clear` llama `MARVIRTUAL.Chat_ContextClear` y limpia solo el contexto; listar/abrir conversaciones son lecturas. No encontré una ruta contractual para borrar exactamente una conversación normal. Cancelar la captura guiada no limpia el historial normal. Sin reset exacto, el query dejaría un transcript sintético persistido, por lo que la prueba se detuvo antes del POST. Para retomarla se necesita documentar un cleanup exacto aprobado o autorizar conservar ese transcript. El cliente no filtra las filas; la capa concreta sigue sin determinarse entre clasificación/proyección, `Chat_ExploreAccess` y runtime activo.
