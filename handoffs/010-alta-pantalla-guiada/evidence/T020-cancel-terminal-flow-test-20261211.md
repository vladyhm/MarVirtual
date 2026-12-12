# T020 — prueba focal de Cancel terminal en el flow Angular

**Resultado:** PASS local, 5/5 pruebas del único spec ejecutado.

Se añadió a `screen-registration-flow.spec.ts` un caso Vitest que configura un snapshot previo en REVIEW y respuesta API simulada `CANCELLED` con `revision=null`, `currentStep=null` y `canConfirm=false`. Verifica que `ScreenRegistrationFlow.cancel()` envíe el snapshot actual, retorne `CANCELLED` y actualice el snapshot al terminal devuelto. El parser ya admite los campos revision/paso nulos en estados terminales, mientras exige sus valores en `PENDING`; no se necesitó cambiar parser ni flow.

Comando único: `npm test -- --watch=false --include 'src/app/features/access-admin/services/screen-registration-flow.spec.ts'` desde `MarVirtualWeb/`. Resultado reportado por Vitest: `Test Files 1 passed (1); Tests 5 passed (5)`. Build completado. Salieron dos advertencias `@import` preexistentes de `company-registration-preclinic.scss` líneas 16 y 1220. No hubo HTTP/login/SQL, browser, fixture ni cambio de runner/API/deploy.

El test verifica lógica local del flow; no acredita restauración visual del panel/chat en navegador ni comportamiento de API/SQL DEV.

SHA-256 al cierre:

- `screen-registration-flow.spec.ts`: `E6FE5C7DB4F54D1B84E6DEAA90CF2D8B8B6D8E04B392411AF4253F3BB930FE84`
- `screen-registration-flow.ts` (sin cambio): `A8FBF2163C3F88495FE26A29E0A70AD2A15870B83378FF9DDEAAE87C67A4E582`
- `screen-registration.models.ts` (sin cambio): `5E7E39116461F7859A8D7DAFB00F7C7D816596111D0C8126B78A497D27778672`
