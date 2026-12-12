# T001 Development — captura real Application

**Estado:** `PASS` para el criterio visual del estado Nombre aceptado/Código pendiente y el ciclo de cancelación. **Fecha/zona:** 2026-12-10 · America/Mexico_City.  
**Sesión:** A-CHAT autenticada; UI protegida `/administracion-accesos`; no había conversación seleccionada. Preflight oficial `FORM_HTTP=200 FORM_VISIBLE=true`.

## Ejecución y estado observado

- El receipt T001 anterior registra `CANCELLED_AND_DELETED`. Sus `creationRequestId` y el de los receipts previos se compararon antes de iniciar; el intento actual usó un GUID nuevo. No se hizo SQL ni se reutilizó ningún ID.
- Se inició una sola alta con el botón «+» de Aplicaciones. `POST /guided-conversation/v1/open`: HTTP 200, `APPLICATION_REGISTRATION`, `OPEN`; el request ID coincide con el receipt. `POST /application-registration/v1/view`: HTTP 200. Snapshot diagnóstico allowlisted: `state=null`, `viewIdPresent=true`, `isCurrent=true`, `activeStep=name`. El modelo Angular aceptó el snapshot; `applicationRegistrationActive=true`, locator `aside[aria-label="Captura de aplicación"]` visible, prompt inicial visible; sin notice/error.
- Se capturó solo el Nombre sintético. `POST /application-registration/v1/capture`: HTTP 200, `field=name`, valor coincide con el sintético. En desktop y móvil se observó Nombre aceptado, Código `Pendiente`, pregunta «¿Cuál es el código de la aplicación?» en el chat y ausencia de esa pregunta en el panel. No hubo status, Confirm ni Guardar.
- Screenshots de la sesión real y el mismo estado:
  - Escritorio 1440×900: `T001-DEV-visual-retry-20261210/desktop-1440x900.png`.
  - Móvil 390×844 con panel: `T001-DEV-visual-retry-20261210/mobile-panel-390x844.png`.
  - Móvil 390×844 con chat: `T001-DEV-visual-retry-20261210/mobile-chat-390x844.png`.
- Se pulsó Cancelar en la UI. `POST /guided-conversation/v1/cancel`: HTTP 200 `CANCELLED_AND_DELETED`. Restauración observada: panel cerrado, conversación sin seleccionar, flujo guiado inactivo, comando y Nombre sintético ausentes del chat. No se creó Aplicación; cleanup verificado por la respuesta del API y el estado UI.

## Comparación visual y computed styles

Comparación visual directa contra las capturas aprobadas SPEC008: `handoffs/008-alta-compania-guiada/evidence/T018-DEV-local-20261208/desktop-angular-1440x900.png` y `mobile-angular-390x844.png`, ambas en la misma resolución/etapa Nombre aceptado/Código pendiente. La composición de franja de entidades, panel lateral, línea/estados de Timeline, alerta, controles y turnos de chat coincide; en móvil se conserva el desplazamiento horizontal de la franja ya presente en la referencia. No observé variación visual no autorizada.

Computed styles desde Chromium en DEV (valores compartidos en ambos tamaños salvo geometría y wrapping):

| Elemento | Observado |
|---|---|
| Nombre aceptado, marcador `::before` | fondo/borde `rgb(39, 174, 96)`, glyph blanco, borde 1 px, Font Awesome 6 Free, 8 px |
| Código pendiente, marcador `::before` | fondo `rgb(255, 255, 255)`, borde `rgb(231, 232, 235)` 1 px, glyph `rgb(206, 209, 215)`, Font Awesome 6 Free, 8 px |
| Alerta de alta | texto `rgb(33, 148, 82)`, fondo `rgb(223, 243, 231)`, borde `rgb(169, 223, 191)` 1 px, Inter 14/21 px, radio 5 px |
| Cancelar | texto/borde `rgb(46, 55, 164)`, fondo transparente, borde 1 px, Inter 12/18 px, peso 600, radio 5 px |
| Ícono Aplicaciones y «+» | `tabler-icons`, color `rgb(4, 120, 87)`, tamaños 18 px y 12 px; el «+» conserva la variante de la tarjeta aprobada |

## Alcance y hashes

- Sin mocks, endpoints fuera del flujo UI observado, consulta SQL, altas persistentes, pruebas QA, smoke, despliegue, commit o push.
- Harness: `T001-DEV-visual-retry-20261210.mjs`; receipt saneado: `T001-DEV-visual-retry-20261210/attempt-receipt.json`. El receipt conserva solo resumen de View, estados DOM, statuses y datos sintéticos; no guarda tokens, textos crudos de respuesta ni conversationId completo.
- SHA-256 harness `76632124B7F5D5DCE705FF6ED21F822C19B8AB541CF263B2E3E2EF221080A2DA`; receipt `C37357002F15892F7598A2B6E527E6E84CFDF9AD7F24C1C1F9C77B62CA832245`.
- SHA-256 screenshots: desktop `0565B9DF87322A284DFB8C449919283755337071084D9EB5EE3ABCF115C80D0D`; móvil panel `B529EE1947B94EC6342FFDECC97ABCE14AF975A7A3F2CEEFF1C0DC07D8952512`; móvil chat `606E4D62023D2FEFAF8BE691275A13270A5A31ABDDB7E44BBE49BA20525A761D`.
