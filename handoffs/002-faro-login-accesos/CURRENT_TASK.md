# Handoff mínimo suficiente — SPEC 002

- **SPEC / paquete:** 002 — MarVirtual Faro: Login y Administración de accesos; `specs/002-faro-login-accesos/`.
- **Bloque / Tasks:** B-006, T001–T008.
- **Nivel:** L1 para prototipo visual; seguridad funcional futura permanece L3.
- **Origen → destino:** Product Owner → Coordinator → Development, en este chat.
- **Autorización:** `AUTHORIZATIONS.md`, `PO-002-APP-006` y ampliación visual `PO-002-APP-007`; implementación únicamente en `MarVirtualWeb/`.
- **Estado:** SPEC 002 cerrada por excepción expresa del PO el 2026-11-29; B-006 conserva dictamen Development `PARTIAL` y no equivale a `DEV_VERIFIED` ni QA.
- **Ubicación:** `specs/002-faro-login-accesos/`, a solicitud PO-002-FS-001; contenido y estado de cierre conservados.
- **Último evento:** PO-002-CLOSE-001, 2026-11-29T09:08:38-06:00, `America/Mexico_City`; cierre por excepción tras revisión de autoverificación L1 y aclaración de tarjeta informativa/clave de navegador externa.
- **Criterios:** CA-001–CA-008. CA-006 verificable con archivos; los criterios de presentación/runtime no se declaran PASS sin navegador.
- **Limitaciones:** C-013 continúa abierta; se omitió la microcopia ilegible. La captura/inspección fue a tamaño desktop; no se midió `scrollHeight` ni se capturó viewport móvil. No se afirma ausencia de scroll en todos los tamaños.
- **Build:** `npm run build -- --output-path=dist\verification` PASS, 436.43 KB iniciales, sin advertencia de presupuesto SCSS ni error de copia en las dos últimas ejecuciones.
- **Áreas excluidas:** Google/OAuth, autenticación, API, SQL, sesiones, CRUD y RAG no implementados.
- **Git / rama / HEAD:** `NO_DISPONIBLE`; no existe `.git` en la raíz. No se inicializó Git.
- **Siguiente responsable:** Ninguno para SPEC 002 cerrada. Los pendientes funcionales pertenecen a una futura SPEC L3; no se ejecutan bajo este cierre.

## Cierre por excepción del Product Owner

- Orden explícita: «si ya terminaste ya hay que cerrar el SPECT» (registrada en el chat); el PO pidió luego completar las pruebas factibles y aclaró que «Alta de aplicación» es sólo informativa y que el alcance actual no valida accesos.
- Se cierra el paquete en su alcance visual L1 conservando el resultado `PARTIAL`; se aceptan para este cierre las limitaciones enumeradas en `DEV_REPORT.md` (C-013, teclado y retest responsive final). No se certifica seguridad o autenticación.
- Sin QA independiente por clasificación L1; no se emite `TEST_REPORT`.
- Sin cambios en API/SQL/producción ni borrado del localStorage del navegador: `hineba.auth.refresh.v1` no aparece en el código de Faro y su origen externo no está atribuido.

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
