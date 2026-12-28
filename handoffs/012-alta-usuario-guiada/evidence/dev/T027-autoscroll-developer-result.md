# T027 / auto-scroll — verificación Developer

- Fecha: 2026-12-14 (America/Mexico_City).
- Corrección focal en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`: escuchar `window.resize`, retirar listener en destroy y posicionar el scroll en `max(0, scrollHeight - clientHeight)` tras dos RAF.
- Prueba focal: `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` — exit 0; 1 archivo PASS, 42 pruebas PASS. El caso T027 desplaza al final tras render y simula reflow desktop→390×844; bottom gap esperado 0.
- Build: `npm run build` — exit 0. Advertencias registradas: dos `@import` Sass fuera del nivel superior y budgets preexistentes (bundle inicial, login SCSS, access-admin SCSS). Sin errores de compilación.
- Sin API/SQL/login/consulta de negocio, despliegue, commit o push. No se hizo prueba visual real; queda para Tester con una consulta sintética nueva, única.
- SHA-256 de archivos al cierre de esta verificación:
  - `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`: `BC0CB3220C205E5294AA07A849124DEDA265B4E89E5BD6E27E00692DF7B6ADDE`
  - `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts`: `5862B48F5E769831173AC68B75582B1EF4C39EB818C28F9DBFA7FC7EF2C3BBCF`
