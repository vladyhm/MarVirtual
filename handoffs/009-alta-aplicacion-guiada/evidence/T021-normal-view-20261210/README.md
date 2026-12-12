# T021 — vista normal: teclado, foco y estilos computados

**Fecha/zona:** 2026-12-10, America/Mexico_City. **Estado:** `PASS focal` para recorrido Tab/Shift+Tab en vista normal; estilos/contraste medidos contra valores computados; no constituye QA global ni abre el estado Application.

## Método y seguridad

Se ejecutó el escenario propio `run-normal-readonly.mjs` con el `runLocalQaCase` oficial, Chromium 159.0.8154.6, A-CHAT y viewport 1440×900 en `http://localhost:4200/administracion-accesos`. Preflight oficial inmediatamente previo: `FORM_HTTP=200 FORM_VISIBLE=true`. Login 200, my-screens 200, historial 200 (`HISTORY_ALLOWED`). `runLocalQaCase` cerró contexto propio con context-clear 204 y logout 200; navegador cerrado. Allowlist no autenticada: solo `POST /api/RAG-MarVirtual/conversations/list`; no permitió endpoints de registro. No se pulsó «+», no se abrió Application, no se llamó Capture/Save y no hubo fixture.

## Tab y foco

Una pasada avanzó: body → «Abrir menú de perfil» → enlace `/administracion-accesos` → «Dar de alta una compañía» → «Dar de alta una aplicación» → búsqueda de conversación → tres elementos del historial (sin leer ni guardar sus títulos) → composer «Consulta para el asistente» → body. `Shift+Tab` devolvió el foco al composer. Los controles con foco reportaron `:focus-visible=true`. Botones/enlace/list items mostraron outline `auto 1px rgb(16, 16, 16)`. Inputs de búsqueda/composer reportaron outline `none 0px`; el composer también reportó box-shadow `none`, así que su indicación visible depende de otra propiedad que esta captura no midió y queda `PARTIAL` para ese control.

## CSS computed y contraste observado

| Elemento normal visible | Color | Fondo opaco resuelto | Ratio calculado | Otros valores |
|---|---|---|---:|---|
| Título `#page-title` | `rgb(10, 27, 57)` | `rgb(245, 246, 248)` | 15.80:1 | 20 px / 700 |
| Heading `#entity-relationships-title` | `rgb(75, 85, 99)` | `rgb(255, 255, 255)` | 7.56:1 | 12 px / 500 |
| Acción «Dar de alta una aplicación» | `rgb(4, 120, 87)` | `rgb(236, 253, 245)` | 5.21:1 | 18 px / 400 |

Tokens computed: `--bs-body-color=#6c7688`, `--bs-body-bg=#f5f6f8`, `--bs-primary=#2e37a4`, `--bs-success=#27ae60`; `--border-color` no estaba definido. La referencia aprobada documenta geometría/colores del timeline de captura, no un umbral ni una paleta de contraste para esta vista normal; por eso los ratios son mediciones, no un dictamen normativo WCAG ni comparación de paridad visual.

Se guardó solo el recorte del componente de entidades (sin panel/historial) en `normal-entities-1440x900.png`. No se repitió ninguna captura responsive.

## Build, API y estado Application

- Web: `package.json` declara versión `0.0.0`, dependencia Angular `^22.0.0`; no expone un identificador del bundle de runtime. SHA del manifiesto y fuentes consultadas abajo.
- API: identidad consignada por handoff T032: tag `mantarraya-dev:rel-5a1adc7d126f5227fd6f70281cc26df0c5e9defe82cc99e7986b3bb409bcf2bc`, manifest SHA-256 `6693f4428136a24cd347c48c9d67aba5843c1f37c4c90110e97eaa7615c24dca`. Esta observación de UI no verificó independientemente tag/manifest activo.
- Fixture: ninguno; cleanup propio de login acreditado arriba.
- Application: `NOT_RUN/BLOCKED`; no se creó ni quedó disponible un estado de captura en esta vista normal. Observar Tab/foco y CSS de panel/timeline requiere estado Application correlacionado existente o autorización separada de apertura/cancelación.
- Lector de pantalla: `NOT_RUN`; este método no captura salida hablada.

## Reproducibilidad y hashes

Comando de sintaxis: `node --check handoffs/009-alta-aplicacion-guiada/evidence/T021-normal-view-20261210/run-normal-readonly.mjs` — PASS. Ejecutado una vez después del preflight: `node handoffs/009-alta-aplicacion-guiada/evidence/T021-normal-view-20261210/run-normal-readonly.mjs`.

- `run-normal-readonly.mjs`: SHA-256 `7FB4204C37FE06DD1E120FB0CC40ADA09851E35D1EB7064922DAA4D807734D14`
- `result.json`: SHA-256 (ver registro en `DEV_REPORT.md`)
- `normal-entities-1440x900.png`: SHA-256 `8EDF058044BF0511B3E1F3F365F43DED6F2E6E49ADDC6440F6F761238BBC35AD`
- `MarVirtualWeb/package.json`: `AD28580E0CA8C63E392FD7E33AE8232D070066AAABCD12F575D5B8EB6046F1C0`
- `access-admin-page.html`: `E2CBC72ADD787E5FFED81D65C6A05E52B85C8B63872E31AA8E63784D9A86BCB1`
- `access-admin-page.scss`: `C41FA79F2C188A278755E7149CC94CF6EDC095540EFDFE6E231DA0A0E2E91C35`
