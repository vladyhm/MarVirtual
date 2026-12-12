# T020 — cancelación del alta Screen y restauración del contexto Angular

**Resultado:** PASS local: el archivo `access-admin-page.spec.ts` terminó con 42/42 pruebas.

Se añadió un test de componente usando Angular TestBed y mocks existentes. Inicia un alta temporal simulada, establece la consulta seleccionada y sus mensajes anteriores, devuelve `CANCELLED` terminal con `revision=null` y `currentStep=null`, y comprueba que se cierre el panel, retorne la conversación seleccionada, mensajes y borrador, sin enviar al chat general.

El primer intento de focalizar por patrón fue rechazado por Angular CLI (`Unknown argument: testNamePattern`). Se ejecutó entonces solo `access-admin-page.spec.ts`, según el modo focal disponible: `npm test -- --watch=false --include 'src/app/features/access-admin/pages/access-admin-page.spec.ts'`. Build completado y 42/42 pruebas PASS. Dos advertencias `@import` preexistentes en `company-registration-preclinic.scss` líneas 16 y 1220.

La compilación inicial detectó que el tipo nullable de estados terminales permitido en T020 no estaba estrechado en dos guardas de `access-admin-page.ts`. Se corrigió de forma mínima: el avance de pasos comprueba `currentStep !== null`, y la comparación de recuperación de captura exige que ambas revisiones no sean nulas. El nuevo test pasa con esa lógica. Sin browser, red, SQL, API, runner compartido ni despliegue. Esta prueba de mocks no sustituye la restauración visual/runtime ni el postcheck T022.

SHA-256:

- `access-admin-page.spec.ts`: `6617F255E07AD883AB9A9E06E80A3A9D7EC186A865258EFB693B9401ABCCEC56`
- `access-admin-page.ts`: `2B2AB45CF95597E961C64C268920E990CEE083E266A1770B4805AD66DB73A605`
