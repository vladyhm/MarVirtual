# Tasks — SPEC 016 Invitación Google automática para acceso Faro

**Estado:** `IN_DEVELOPMENT` por aprobación PO A-016-01; implementación/publicación solo en DEV.  
**Nivel:** L3. Plan de pruebas: [`tests/test-plan.md`](tests/test-plan.md).

## B1 — Decisiones, inventario y contrato

- [x] T001 [Developer] Ejecutar preflight SQL DEV autenticado y cotejar proveedor oficial, `Auth_Google_CreateInvitation`, `Auth_Google_CompleteLogin`, challenge, identidad externa, invitación y membership. Confirmar email/collation/duplicados, TTL, hash único, consumo y transacciones; no se modificó SQL en el preflight. Evidencia en `handoffs/016-invitacion-google-faro/DEV_REPORT.md`.
- [ ] T002 [Developer] Cotejar fuente activa API y comportamiento de correo. Fuente revisada; verificar además ACS DEV real con destinatario y buzón sintético QA. No leer/reportar secretos. **PARTIAL:** candidato publicado; aún falta entrega a buzón QA sintético.
- [x] T003 [Coordinator] Cerrar contrato versionado sobre `POST /api/auth/login/google`, con estados `AUTHENTICATED`, `INVITATION_SENT`, `INVITATION_PENDING`, `NO_ELFARO_ACCESS` e `INVITATION_UNAVAILABLE`; distinguir `CHALLENGE_INVALID` de `UNLINKED`, evitar enumeración y no sumar endpoint público.
- [x] T004 [Coordinator] Alinear Analyze, Clarify, Plan, Tasks, contrato y plan de pruebas con T001/T002, preservando T002 runtime como evidencia pendiente; usar solo tablas/procedimientos existentes.

## B2 — Invitación y correo API

- [x] T005 [Developer] Extender el procedimiento existente `security.Auth_Google_CompleteLogin` con `@ResultCode OUTPUT` opcional para distinguir challenge inválido, `UNLINKED`, usuario inelegible, código inválido y sesión autenticada. Mantener compatibilidad para callers actuales y entregar migración/rollback para DEV, sin crear objetos nuevos. Aplicado y cotejado en DEV; hash de definición post `2F02A3D9832B80A4652793B8C105F3852AACE0DDC58ADA1B04DC5FC1B55F12BD`; probe con challenge inexistente devuelve `CHALLENGE_INVALID`.
- [x] T006 [Developer] Añadir validación de claims `email`/`email_verified` y el flujo interno de invitación después de resultado `UNLINKED`; usar `Auth_Google_CreateInvitation` dentro de transacción serializable + `sp_getapplock`, ACS terminal síncrono antes de commit, rollback si falla, sin código en respuesta/logs ni correo duplicado. Implementado en candidato desplegado; falta confirmar ACS con mailbox sintético.
- [ ] T007 [Developer] Agregar pruebas de contrato/unitarias para elegibilidad, lookup exacto y ambiguo, linked/unlinked, email verificado, no access, expiración, replay, rate limit y fallas de persistencia/cola sin código/PII. **PARTIAL:** regresión Google focal y suite API 350 PASS; falta ejecutar expiración/replay/rate limit, rollback ACS/SQL e integración real en DEV.
- [ ] T008 [Developer] Aplicar la migración/rollback aprobados del procedimiento existente en SQL DEV; compilar/probar API, preparar candidata, publicar API a DEV con el SHA preparado, cotejar rutas/Swagger y ejecutar smoke con buzón sintético; registrar resultados en DEV_REPORT. **PARTIAL:** migración aplicada, build/tests, candidata y despliegue DEV/SWAGGER PASS; falta smoke de invitación con buzón QA sintético.

## B3 — Angular

- [x] T009 [Developer] Mapear `INVITATION_SENT`, `INVITATION_PENDING`, `NO_ELFARO_ACCESS` y `INVITATION_UNAVAILABLE` al campo existente y alertas Default; no mostrar clave/PII ni cambiar el diseño base.
- [x] T010 [Developer] Agregar pruebas de mapeo Angular y ejecutar unitarias/build; resultados en `DEV_REPORT.md`.

## B4 — Recorrido y limpieza DEV

- [ ] T011 [Developer] Probar primero recorrido DEV positivo de usuario sintético existente: Google válido, membership ELFARO activa, correo entregado al buzón QA, clave capturada, vínculo de un solo uso y sesión; verificar no emisión en usuario ya vinculado.
- [ ] T012 [Developer] Ejecutar casos negativos y fallas de proveedor de correo/DB de TP-016-02–06; probar reintento/rate limit y ausencia de registros parciales con mecanismo seguro. Si no es posible inyectar fallo, bloquear solo ese caso.
- [ ] T013 [Developer] Hacer postchecks de membresía/invitación/identidad/challenge/sesión y cleanup exacto de fixtures propios, sin afectar usuarios/cuentas reales ni grants preexistentes; registrar DEV_REPORT.

## B5 — QA L3 y cierre

- [ ] T014 [Tester] Preparar preflight, cuentas/fixtures reiniciables, buzón QA seguro y acuse independiente; confirmar candidata API+Angular exacta y smoke Development sin bloqueo crítico.
- [ ] T015 [Tester] Ejecutar la matriz L3 independiente desde Google real QA en DEV, verificar correo recibido, uso único de clave, autorización, denegación, fallos y no exposición; cleanup/postcheck exactos y TEST_REPORT.
- [ ] T016 [Coordinator] Conciliar todos los criterios y riesgos; recomendar cierre. `CLOSED` requiere orden expresa PO; casos no ejecutados mantienen `PARTIAL/BLOCKED/NOT_RUN`.

## Dependencias y salida

| Bloque | Tasks | Dependencias | Criterio de salida |
|---|---|---|---|
| B1 Inventario/contrato | T001–T004 | Aprobación SDD + lectura de fuente | Contrato define email verificado, statuses de challenge, tx/lock, ACS terminal, expiración/reuso y no auto-link; prueba runtime ACS sigue en T002. |
| B2 API/email/SQL | T005–T008 | B1, túnel SQL y config de correo DEV | SP/API probados; ACS confirma, rollback protege invitación; migración con reversa y API publicada en DEV. |
| B3 Angular | T009–T010 | Contrato B1 | Estados y alertas visibles; tests 206/206 y build PASS. |
| B4 E2E | T011–T013 | B2+B3, Google QA, buzón sintético, DB/API accesibles | Recorrido real positivo y negativos, postchecks y cleanup. |
| B5 QA/cierre | T014–T016 | B4, candidato exacto y test-plan | QA L3 por Tester; cierre solo con dictamen y orden PO. |

**Grafo:** B1 → B2 → B3 → B4 → B5. La aprobación A-016-01 habilita tareas Angular/API/SQL/ACS dentro de DEV. Se autoriza alterar procedimientos existentes con rollback; no crear tablas, columnas, SP, endpoints públicos o permisos nuevos. Producción y cambios a Google Cloud/ACS fuera de DEV quedan excluidos.
