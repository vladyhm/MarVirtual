# T021 Development — corrección sticky móvil y retest visual

**Resultado del cambio autorizado:** `PASS` para la corrección responsive móvil de PO-009-004. **Alcance T021 ampliado:** `PARTIAL`; los demás estados y la revisión dinámica de accesibilidad siguen pendientes. **Fecha/zona:** 2026-12-09 · America/Mexico_City.

## Cambio y validación

- Cambié únicamente la regla `app-entity-relationships.registration-entity-anchor` dentro de `@media (max-width: 560px)` para usar `position: static; top: auto; z-index: auto;`. La clase solo se aplica mientras existe un flujo guiado; escritorio, otros estilos y estados permanecen intactos.
- `npm run build` en `MarVirtualWeb/` terminó exit 0. Advertencias: imports Google Fonts anidados existentes; bundle inicial 553.30 kB sobre budget 500 kB; SCSS de Access Admin 6.21 kB sobre 4 kB y Login 6.12 kB sobre 4 kB.
- Fuente SCSS SHA-256 final: `C41FA79F2C188A278755E7149CC94CF6EDC095540EFDFE6E231DA0A0E2E91C35`. La regla está confinada a media query móvil; no se modificó ningún estilo fuera de ese bloque.

## Retest visual T021 — sesión única

- Login oficial A-CHAT autenticado, HTTP 200; pantalla protegida lista. Una sesión Application sintética: `/guided-conversation/v1/open` 200, `/application-registration/v1/view` 200, captura solo `name` 200. No se llamó Guardar/Confirm.
- Viewport móvil 390×844 desplazado al chat (`scrollY=474`): computed `position=static`, ancla bottom `−73 px`, “Código” y “Pendiente” ambos visibles dentro del viewport y `anchorDoesNotCoverCode=true`. La captura post-fix demuestra que el contenido queda libre de solapamiento.
- Desktop 1440×900 se capturó en el mismo estado; regla y media query no afectan escritorio. La composición visible permanece.
- El assertion agregado a la copia del harness falló por orden de inicialización: escribe `receipt.visualAssertions.mobileScrolledNoOverlap` antes de crear `receipt.visualAssertions` (harness T021 líneas 335–339). El mensaje registrado fue `Cannot set properties of undefined (setting 'mobileScrolledNoOverlap')`. Ocurrió después de los screenshots y no indica fallo del CSS. No reconstruí ni ejecuté otra vez el harness.
- El `catch` del harness hizo cleanup por `ApplicationRegistrationApiService.cancel` (HTTP 200 `CANCELLED_AND_DELETED`). La ruta de botón UI Cancel no se alcanzó y no se registró restauración visual posterior; fixture temporal quedó cancelado/borrado por la respuesta del servicio. Esto limita el ciclo visual, no la comprobación responsive.

## Evidencia y hashes

- Harness de retest: `evidence/T021-DEV-responsive-retest-20261209.mjs`, SHA-256 `EF7AB6740D06DE8E670E349226B14950EC15EED61C2B4DECBA52EB36F05C51D9`.
- Receipt saneado: `evidence/T021-DEV-responsive-retest-20261209/attempt-receipt.json`, SHA-256 `3C4C0BC52574CA440B40B0F1A380BD740772687E4E2995F29C5F240D78739475`.
- Desktop 1440×900: `desktop-1440x900.png`, SHA-256 `937842B39F46DDE401646CB0EFE96262E097CA3AEDBD4FC07DE11F2E8329A707`.
- Panel móvil 390×844: `mobile-panel-390x844.png`, SHA-256 `2A3E02232CBD9397086AB4135CAB6DE6A6AF48E43458F056650F29925DFA36C4`.
- Chat móvil 390×844 desplazado: `mobile-chat-390x844.png`, SHA-256 `16B5CCB1613D23BE8E8A6A0F494A0EDA76FDA27E16612D5FBB874BC5672B31A7`.

No hubo segunda apertura, Guardar, smoke, QA Tester, despliegue, commit ni push. La prueba de teclado/foco/lector/contraste y estados normal/Código/revisión/error sigue `NOT_RUN`.
