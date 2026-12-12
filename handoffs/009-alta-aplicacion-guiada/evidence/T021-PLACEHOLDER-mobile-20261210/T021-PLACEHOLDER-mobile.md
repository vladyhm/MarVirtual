# T021 — placeholder corto en móvil

Fecha: 2026-12-10 America/Mexico_City. Se implementó una variante visible del placeholder solo cuando `matchMedia('(max-width: 560px)')` coincide. El `aria-label` continúa con `Consulta para el asistente`; los prompts de alta siguen usando `activeRegistrationPrompt()`. La consulta de media se actualiza en el evento `change` y se elimina en `ngOnDestroy`.

## Retest

Método: preflight oficial Web (`FORM_HTTP=200 FORM_VISIBLE=true`) y una sesión `runLocalQaCase` con A-CHAT / Chromium empaquetado en `localhost:4200/administracion-accesos`, viewport 390×844. No se abrió alta, no hubo llamadas de negocio ni cambios de runner. Login autenticado/historial permitido; solo endpoints normales auth, my-screens, conversations/list y cleanup de sesión.

Antes (recibo ya aprobado, `../T021-NORMAL-microcopy-20261210/run-01/result.json`): placeholder `Escribe tu consulta sobre accesos…`, aria-label `Consulta para el asistente`; captura `../T021-NORMAL-microcopy-20261210/run-01/mobile-390x844-composer.png`.

Después: DOM placeholder `Escribe tu consulta…`, aria-label sin cambios `Consulta para el asistente`, input vacío y visible. Computed: input width 225 px × 38 px, font-size 14 px, line-height 21 px, color/placeholder `rgb(108, 118, 136)`, opacity 1, fondo `rgb(255, 255, 255)`. Captura: `run-01/mobile-390x844-composer-after.png`.

El texto corto queda completo en la captura móvil. No se repitió viewport desktop, suite, Tab/Shift+Tab ni prueba de contraste normativa.

## Diff y validación

Cambio de plantilla: `access-admin-page.html:437`; el `aria-label` de `:438` permanece completo. El componente `access-admin-page.ts:73,131-136,856` determina el breakpoint 560 px y desuscribe el listener al destruirse. `node --check` del escenario y `git diff --check` pasaron. No se corrió la suite Angular.
