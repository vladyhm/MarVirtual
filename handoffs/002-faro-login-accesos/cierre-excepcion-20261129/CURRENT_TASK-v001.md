# Handoff mínimo suficiente — SPEC 002

- **SPEC / paquete:** 002 — MarVirtual Faro: Login y Administración de accesos; `specs/001-plataforma-control-accesos/`.
- **Bloque / Tasks:** B-006, T001–T008.
- **Nivel:** L1 para prototipo visual; seguridad funcional futura permanece L3.
- **Origen → destino:** Product Owner → Coordinator → Development, en este chat.
- **Autorización:** `AUTHORIZATIONS.md`, `PO-002-APP-006` y ampliación visual `PO-002-APP-007`; implementación únicamente en `MarVirtualWeb/`.
- **Estado:** B-006 en verificación L1 parcial. T008 (avatar/logout visual) y su navegación a `/login` verificados en navegador; no se declara verificado el comportamiento móvil.
- **Último evento:** DEV-002-B006-003, 2026-11-28T21:42:00-06:00, `America/Mexico_City`; corrección de alto de viewport y tamaño del faro, dos builds PASS y revisión visual desktop.
- **Criterios:** CA-001–CA-008. CA-006 verificable con archivos; los criterios de presentación/runtime no se declaran PASS sin navegador.
- **Limitaciones:** C-013 continúa abierta; se omitió la microcopia ilegible. La captura/inspección fue a tamaño desktop; no se midió `scrollHeight` ni se capturó viewport móvil. No se afirma ausencia de scroll en todos los tamaños.
- **Build:** `npm run build -- --output-path=dist\verification` PASS, 436.43 KB iniciales, sin advertencia de presupuesto SCSS ni error de copia en las dos últimas ejecuciones.
- **Áreas excluidas:** Google/OAuth, autenticación, API, SQL, sesiones, CRUD y RAG no implementados.
- **Git / rama / HEAD:** `NO_DISPONIBLE`; no existe `.git` en la raíz. No se inicializó Git.
- **Siguiente responsable:** Coordinator revisa DEV_REPORT y decide reanudar inspección visual; no hay transferencia a QA ni Tester (L1).

## Archivos de implementación

- `MarVirtualWeb/angular.json`, `package.json`, `package-lock.json`, `src/index.html`, `src/styles.scss`.
- `MarVirtualWeb/src/app/app.ts`, `app.routes.ts`, `app.config.ts`.
- `MarVirtualWeb/src/app/features/login/pages/login-page.{ts,html,scss}`.
- `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.{ts,html,scss}`.
- Recursos de salida en `MarVirtualWeb/src/assets/template/` y `MarVirtualWeb/src/assets/branding/`.
- Resultado real de compilación en `MarVirtualWeb/dist/verification/`; el contenido se genera desde el código actual.
- Reporte del responsable: `handoffs/002-faro-login-accesos/DEV_REPORT.md`.

## Métricas de Development

7 tareas trabajadas; build a `dist\verification` PASS (dos últimas ejecuciones); pruebas unitarias/integración no ejecutadas; smoke visual desktop PASS (composición y copy presentes; faro más largo; no se observó scrollbar en la captura); inspección móvil pendiente; QA 0, retests 0. Sin evidencia de ejecución de login, sesión, API o SQL.

## Actualización de B-006 — T008

- **Autorización:** `PO-002-APP-007` en `AUTHORIZATIONS.md`.
- **Resultado:** avatar `user-01.jpg` de la plantilla, menú con `ti-logout` y
  navegación «Log Out» → `/login`; recurso copiado con hash idéntico.
- **Verificación:** build final a `dist/verification-profile-final` PASS con warnings de
  presupuesto SCSS; smoke de navegador confirmó el menú visible sin recorte y
  cierre por clic exterior y URL `/login` tras activarlo. AV-010 queda PARTIAL: no se inspeccionó red ni
  almacenamiento. Reporte: `DEV_REPORT.md`.
