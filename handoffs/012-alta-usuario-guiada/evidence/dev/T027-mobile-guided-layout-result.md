# SPEC012 T027 / TP-012-12 — layout móvil del panel guiado

- Fecha: 2026-12-14 (America/Mexico_City).
- Hallazgo Tester: a 390×844 con `Capturando usuario`, composer fuera del viewport (`top=1237`) mientras Cancel estaba visible; desktop 1440×900 PASS focal.
- Causa en layout móvil guiado: el workspace y la fila crecían con el contenido de captura (`flex: 0 0 auto`), y el panel de chat quedaba después del contenido completo.
- Corrección acotada en `access-admin-page.scss` solo dentro de `max-width:560px` y captura activa: la fila usa el alto restante con `min-height:0`; panel de captura se limita a `clamp(150px, 22dvh, 210px)` y su cuerpo conserva scroll interno; panel de chat recibe el espacio restante y mantiene card-body desplazable más header/footer fijos. Desktop permanece sin cambios.
- Prueba focal: `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` — exit 0, 1 archivo, 43/43 PASS. Incluye estructura de captura y composer activo, además de auto-scroll y reflow simulado. JSDOM no mide geometría real; no se declara PASS visual.
- Build: `npm run build` — exit 0. Advertencias Sass `@import` y budgets, sin errores.
- Sin API/SQL/login/consulta de negocio/Open/Cancel/despliegue/commit/push. Tester debe repetir solo Open/Cancel visual y medir el composer dentro del viewport a 390×844, con foco/scroll y desktop ya observado sin repetir consulta.
- SHA-256:
  - `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss`: `52EE1648C0483A8CF942447060F5026D045973D8CD8C3E7792EFA0B09739FC93`.
  - `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts`: `BFB2D144F0D046343010CF3618C6800B034269E1DE4D18B2D03467A6CB88E384`.
