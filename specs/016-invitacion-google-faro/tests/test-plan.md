# Plan de pruebas — SPEC016 Invitación Google automática para acceso Faro

**Estado:** paquete aprobado A-016-01, en desarrollo · L3.  
**Entorno:** Angular local + API/SQL DEV por túnel, ACS/test mailbox DEV; producción excluida.  
**Secuencia:** el positivo integrado es primero; casos mutables serializados.

| ID / criterio | Preparación | Ejecución y resultado esperado | Evidencia / limpieza |
|---|---|---|---|
| TP-016-01 Usuario ya vinculado · US1, FR-005 | Usuario sintético Google vinculado y membership Faro activa; candidato exacto | Callback Google válido ingresa normalmente; no genera/encola invitación ni correo extra. | Transcript saneado, HTTP, captura sin credenciales, postcheck y cleanup solo fixture QA. |
| TP-016-02 Nuevo vínculo autorizado · US2, FR-001–008 | Usuario interno sintético elegible, membership ELFARO activa, sin `sub` vinculado, email controlado y buzón QA | Google válido, challenge válido; sistema entrega correo con clave; UI no recibe código; captura y segundo callback completan vínculo y sesión una sola vez. | Recibo de email redactado de clave/PII, ids pseudónimos, HTTP/correlation, SQL postcheck; clave solo en formulario/proceso de memoria; cleanup exacto. |
| TP-016-03 Sin cuenta o sin membership · US3, FR-003–004 | Identidades/cuentas sintéticas aisladas: email inexistente, sin membership, membership inactiva | Mensaje literal «Sin acceso a ELFARO» para el resultado denegado; no distingue causa; cero correo, invite, vínculo o sesión. | Comparar buzón, invitation/identity/session postchecks, respuesta saneada; cleanup exacto. |
| TP-016-04 Estados de usuario no elegibles · FR-003 | Fixtures sintéticos separados para inactive, blocked, deleted, EmailActivated=0, SalesActivationStatus≠1 | No se manda invitación o sesión; misma denegación visible sin revelar estado. | HTTP y postchecks cero invite/email/session; cleanup exacto. |
| TP-016-05 Google/email inválido · FR-001–002 | Token inválido, expirado, wrong audience/issuer/nonce, email no verificado, duplicate internal email | Callback se rechaza antes de invitación/correo; un lookup ambiguity no entrega cuenta ni invita a destinatario arbitrario. | HTTP/correlation sanitizados y postcheck sin cambios. No capturar tokens. |
| TP-016-06 Invite vigente, expirado, usado/replay · FR-006–008 | Un fixture propio por estado; sin links reales | Invite vigente no duplica correo/código según política; clave expirada/usada y replay se rechazan sin segundo vínculo/sesión. | Estados, receipt de correo, postchecks y cleanup exactos; nunca guardar clave en evidencia. |
| TP-016-07 ACS indisponible/fallo de entrega · FR-008–009, SC-005 | Fallo seguro inyectable en el transporte ACS, sin cambiar configuración global; usuario y buzón QA propios | El envío es síncrono dentro de transacción serializable: si ACS falla no se responde como enviado y el invite se revierte; reintento puede crear un solo invite y enviar una clave nueva. | Response/correlation saneadas, comparación de invitación/sesión antes-después y recibo del proveedor. Si no hay fault injection seguro, `BLOCKED`; no simular PASS. |
| TP-016-08 Cambios entre emisión y consumo · FR-003, FR-009 | Fixture propia; cambiar membership/eligibility de modo controlado antes del callback con clave | Consumir clave tras retirar membership/eligibilidad se deniega; no se crea identity/session. | Postcheck exacto y cleanup del fixture propio. |
| TP-016-09 UI alertas y no exposición · FR-007, FR-012 | Escritorio 1280×800 y móvil 390×844, respuestas success/no access/error | Alertas Default con variantes y texto; clave no aparece en DOM antes de captura, response, URL, storage, transcript ni logs. Foco y reintento operables con teclado. | Capturas saneadas, búsqueda de cadenas en DOM/storage, requests filtrados, sin overflow; sin datos reales. |

## Reglas de evidencia

- Credenciales Google, ID token, nonce, invitation code, email real, claves, secretos ACS y códigos nunca se guardan en reportes/transcripts/capturas/logs.
- Los logs solo registran etapa y correlation ID saneado. Un HTTP success o aceptación de cola no se declara correo recibido hasta verificar el mailbox sintético autorizado.
- Usar fixtures propios y entorno DEV; baseline, postcheck, cleanup por IDs exactos. Nunca eliminar o reutilizar identidad/cuenta real de Faro.
- Capturar rama de login ya vinculado sin correo; el resto de casos que envían email usa solo destinatario sintético/controlado.
- Si SQL/API/túnel/ACS no están disponibles, reportar una vez, seguir casos independientes y conservar `BLOCKED` para lo dependiente. La publicación `mantarraya-dev` está dentro de A-016-01; producción queda excluida.
