# T044 — reconciliación de respuesta perdida en Capture

Fecha: 2026-12-12 · America/Mexico_City

## Hallazgo y cambio

La captura del PO muestra una selección de Aplicación seguida por `No se confirmó el dato`, paso Aplicación pendiente y bloqueo de nuevos envíos. El cliente ya impedía duplicar Capture, pero dejaba toda recuperación al botón manual.

En `ScreenRegistrationFlow.capture`, ante una respuesta de Capture perdida y sin snapshot de error, el cliente ahora llama una sola vez al endpoint de lectura `view` con los mismos `conversationId`, `viewId` y `operationId`. Si el servidor avanzó, devuelve ese snapshot al flujo y la página continúa. Si la revisión/paso no avanzó, quita la incertidumbre para permitir corregir o reintentar manualmente. Si la lectura también falla, conserva el bloqueo y recuperación manual. Nunca reenvía Capture automáticamente.

## Verificación local

- `npx ng test --watch=false --include=src/app/features/access-admin/services/screen-registration-flow.spec.ts --include=src/app/features/access-admin/pages/screen-registration-page.spec.ts` — exit 0; 2 archivos, 17 pruebas PASS. Incluye respuesta perdida con avance, respuesta perdida sin avance y fallo de la consulta de recuperación; comprueba una sola llamada Capture y correlación de la lectura.
- `npm run build` — exit 0. Permanece el warning preexistente de presupuesto inicial y SCSS `@import` fuera de nivel superior.
- No se ejecutaron login, navegador QA, API, SQL, `/chat`, alta real, Guardar, Cancel ni despliegue. Por ello la reparación queda `PASS_FOCAL_LOCAL`; el incidente real no se atribuye a causa de transporte determinada y no se declara validación DEV.

## Archivos

- `MarVirtualWeb/src/app/features/access-admin/services/screen-registration-flow.ts`
- `MarVirtualWeb/src/app/features/access-admin/services/screen-registration-flow.spec.ts`
- `MarVirtualWeb/src/app/features/access-admin/pages/screen-registration-page.spec.ts`

SHA-256 de archivos: implementación `0EA174ACA8EA7B64B1E026045C73E648887DFC086B3F082EE92C54D7B29D4E52`; pruebas de servicio `AA6233C29DB8A86779F4C99CE834B8AFC954E93EE61F320033244FF699AFD631`; prueba de página `B2F492021F4D09363EACEAD2721C199904BFA8A4AB902A1C0210602AAE312620`.
