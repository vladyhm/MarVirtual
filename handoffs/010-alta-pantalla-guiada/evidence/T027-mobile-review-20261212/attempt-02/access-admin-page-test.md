# T027 — regresión focal del componente

Fecha: 2026-12-11 · America/Mexico_City

Comando ejecutado en `MarVirtualWeb`: `npx ng test --include 'src/app/features/access-admin/pages/access-admin-page.spec.ts' --watch=false`.

Resultado: exit 0; 1 archivo, 42/42 pruebas PASS. Build completado. Advertencias observadas: dos `@import` no top-level existentes en `company-registration-preclinic.scss`; no se reportaron fallos.

Huellas revisadas:

- Spec `access-admin-page.spec.ts`: SHA-256 `6617F255E07AD883AB9A9E06E80A3A9D7EC186A865258EFB693B9401ABCCEC56`.
- Template `access-admin-page.html`: SHA-256 `0C9F2860EF6A2E3AD9C15E8CC5EF429F0CE24EB55497E1EA73480F5031092F23`.
- SCSS `access-admin-page.scss`: SHA-256 `5C86E3E68901446C29BE36573E1B1F66EB7C16E9F70F5F05364CFECAEBB8A5F2`.

Alcance: regresión unitaria del componente únicamente. No ejecutó browser, HTTP, SQL ni comprueba layout móvil; esa evidencia es el retest visual T027 attempt-02 separado.
