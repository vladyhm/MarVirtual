# T036 — selección automática de una coincidencia de Aplicación

Fecha: 2026-12-12 · America/Mexico_City

Cuando el selector responde con exactamente una aplicación, Faro usa inmediatamente el `applicationId` de esa respuesta para Capture. El flujo avanza solo si el servidor confirma el mismo ID y el paso `CODE`. El chat registra el término buscado y el siguiente prompt del servidor, sin agregar un turno de selección. Cero resultados mantiene el mensaje vacío y permite buscar de nuevo; varias coincidencias permanecen visibles para selección explícita. La referencia estructurada `clipboard().APPLICATION.entityId` al iniciar el flujo sigue utilizando el camino existente y conserva su prueba.

Verificación focal: `npx ng test --include 'src/app/features/access-admin/pages/screen-registration-page.spec.ts' --watch=false` — 1 archivo, 6/6 PASS. Build `npm run build -- --configuration development` — exit 0. Continúan dos warnings previos `invalid-@import` en `company-registration-preclinic.scss` líneas 16 y 1220. No se hizo runtime/HTTP, alta, SQL, publicación ni deploy.
