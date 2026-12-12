# T021 Development — revisión responsive, estados y accesibilidad

**Resultado global:** `PARTIAL`; se confirma un defecto visual en móvil y quedan estados/accesibilidad sin verificación dinámica. **Fecha de registro:** 2026-12-09 · America/Mexico_City. **Alcance:** revisión de evidencia T001 ya existente, referencias aprobadas y lectura estática del markup/CSS. No se abrió navegador ni flujo, no se cambió código/UI y no se ejecutaron pruebas.

## Criterios revisados

| Criterio | Resultado | Evidencia y límite |
|---|---|---|
| Composición escritorio 1440×900, estado Nombre aceptado/Código pendiente | `PASS` | Screenshot real de T001. Panel y chat aparecen en columnas separadas, pasos legibles, prompt de Código solo en chat. Computed geometry: panel 335.5×615 px; timeline 228.94×188 px; chat 980.5×480 px. |
| Composición móvil 390×844, panel visible al inicio | `PASS` | Screenshot real `mobile-panel`; panel ocupa el ancho disponible, pasos envuelven sin recortar el nombre sintético y la alerta se parte en dos líneas. Prompt no duplicado en panel. El carrusel de entidades mantiene el desplazamiento horizontal de la referencia aprobada. |
| Móvil después de desplazarse al chat | `FAIL` | `mobile-chat` registra `scrollY=474`. El componente `app-entity-relationships.registration-entity-anchor` queda sticky en `top:0; z-index:2` (SCSS línea 86) y cubre parte de la tarjeta Timeline que se desplaza debajo: la etiqueta/valor “Código / Pendiente” queda oculto parcialmente por la franja de entidades. Requiere corrección responsive; no se modificó por el límite del encargo. |
| Fidelidad visual en estado capturado | `PASS` (estado limitado) | T001 comparó escritorio y panel móvil contra las referencias Angular Company de SPEC008. Estructura, Timeline, botones, alerta, iconos y estilos listados en la evidencia T001 coinciden en ese estado. No extiendo el PASS a estados sin captura. |
| Estado Nombre aceptado / Código pendiente y texto de pregunta | `PASS` | Receipt: `nameAccepted=true`, `codePending=true`, `promptInChat=true`, `promptDuplicatedInPanel=false`, en ambos viewports. |
| Estado de salida tras Cancelar | `PASS` (DOM/resultado, sin screenshot posterior) | Receipt: `CANCELLED_AND_DELETED`, panel cerrado, conversación sin seleccionar, flujo inactivo y comando/nombre ausentes. |
| Estado normal; Nombre inicial; Código aceptado; resumen; error/reintento | `NOT_RUN` | T001 solo capturó Nombre aceptado/Código pendiente. No hay capturas ni computed styles de los otros estados. |
| Semántica accesible visible en el código | `PASS` (revisión estática parcial) | `access-admin-page.html`: `aside` con nombre accesible, `<h2>` para “Capturando aplicación”, sección del progreso con `aria-label` y `aria-live="polite"`, botones nativos con `type="button"`, resumen con nombre y `<h3>`, error con `role="alert"`. No implica conformidad WCAG global. |
| Teclado, orden/foco visible, lector de pantalla y contraste medido | `NOT_RUN` | La evidencia T001 no registra recorrido por teclado, foco, lector de pantalla ni ratios de contraste. No se interactuó con UI en este encargo. |

## Evidencia y fuentes

- Capturas T001: `T001-DEV-visual-retry-20261210/desktop-1440x900.png`, `mobile-panel-390x844.png`, `mobile-chat-390x844.png`; hashes SHA-256 indicados abajo.
- Receipt T001: `T001-DEV-visual-retry-20261210/attempt-receipt.json`; confirma viewport, `scrollY`, estados, geometría, computed styles y resultado Cancelar.
- Comparación aprobada SPEC008: `handoffs/008-alta-compania-guiada/evidence/T018-DEV-local-20261208/desktop-angular-1440x900.png` y `mobile-angular-390x844.png`.
- HTML revisado: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`, SHA-256 `E2CBC72ADD787E5FFED81D65C6A05E52B85C8B63872E31AA8E63784D9A86BCB1`.
- SCSS revisado: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss`, SHA-256 `C94E2EC938041097F6778215A12C011DC116410BB6A75A34AAACD404D0D1DC94`.
- Componente TypeScript sin revisión de interacción: SHA-256 `5FA651F27320437DC5E160FBDAA4AEAFEE963F39E4F3F0DB946144AA27BF6D4B`.

## SHA-256 de artefactos revisados

- Receipt: `C37357002F15892F7598A2B6E527E6E84CFDF9AD7F24C1C1F9C77B62CA832245`.
- Desktop Application: `0565B9DF87322A284DFB8C449919283755337071084D9EB5EE3ABCF115C80D0D`.
- Móvil panel Application: `B529EE1947B94EC6342FFDECC97ABCE14AF975A7A3F2CEEFF1C0DC07D8952512`.
- Móvil chat Application: `606E4D62023D2FEFAF8BE691275A13270A5A31ABDDB7E44BBE49BA20525A761D`.
- Referencia Company desktop: `F84E3E722E70721E592D75E1B65A7E4552D07E9413DD1CBE71BAB0B24B429C00`.
- Referencia Company móvil: `2D7AB405ECA6025F962D9BF6DEB929BB4EF018C805C7342B9A02C900D41991B6`.

**Límites:** no se verificaron estados no capturados, navegación por teclado/lector, ratios de contraste ni regresión automatizada. T021 queda `PARTIAL` hasta corregir y revisar el solapamiento sticky en móvil y completar los estados/accesibilidad pendientes. No smoke, QA Tester, API, SQL, deployment, commit ni push.
