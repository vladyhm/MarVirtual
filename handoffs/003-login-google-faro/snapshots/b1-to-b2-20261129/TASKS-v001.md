# Tasks — SPEC 003 Login Google Faro

**Estado:** IN_DEVELOPMENT — BLOCKED en B1 · **Nivel:** L3 · **Fecha:** 2026-11-29 ·
`America/Mexico_City`.  
**Prerequisitos:** `spec.md`, `plan.md`, `research.md`, `data-model.md`,
`contracts/`, `quickstart.md`.  
La aprobación de alcance PO-003-REQ-001/002 cubre DEV; no elimina preflight ni
permite producción. Cada task corresponde a un bloque verificable y conserva
el orden B1 → B2 → B3.

## Phase 1 — B1: objetos y SP de DB

**Objetivo:** identificar equivalentes DEV y entregar/aplicar sólo scripts
justificados por el esquema real, en el orden de
[`migrations/README.md`](migrations/README.md).

- [x] T001 Q-001…Q-007 resueltas por el PO; la invitación inicial se entregará al destinatario interno verificado mediante la cola existente, sin crear buzón. Dirección de prueba fuera del repositorio.
- [x] T002 Ejecutado en DEV el 2026-11-29; `DB_NAME() = MarVirtualDb_Dev`, inventario de metadatos sin filas de negocio. Evidencia resumida en `specs/003-login-google-faro/research/dev-inventory.md`.
- [x] T003 Development comparó metadatos DEV y preparó scripts up/down para identidad externa, invitación/challenge, SP y bootstrap; validó sintaxis de nueve scripts con `SET PARSEONLY` y ejecución deshabilitada. Esto no acredita compilación ni ejecución SQL. Evidencia: `handoffs/003-login-google-faro/DEV_REPORT.md`.
- [ ] T004 **BLOCKED:** aplicar en orden los scripts B1 sólo en DEV. `001-user-external-identities.up.sql` fue rechazado en `CREATE TABLE` por falta de permiso DDL; la verificación posterior confirmó ausencia de objetos/grants parciales. Requiere identidad autorizada DDL. No intentar otras credenciales sin autorización específica.
- [ ] T005 **BLOCKED por T004:** ejecutar smoke SQL con fixture aprobado: vínculo válido, PK duplicada, FK inválida, invitación vencida/usada, challenge repetido, atomicidad y rollback; adjuntar evidencia sanitizada en `handoffs/003-login-google-faro/EVIDENCE_INDEX.md`.

## Phase 2 — US1 (P1): vincular y entrar con Google — B2 Auth → B3 Angular

**Objetivo:** un usuario existente con invitación vigente obtiene sesión interna
Faro sólo tras validar Google e identidad/elegibilidad en servidor.

**Independent test:** cuenta elegible invitada completa GIS; cuenta válida no
autorizada, token inválido/vencido/wrong-audience y challenge repetido quedan
fuera sin vínculo o sesión parcial.

- [ ] T006 [US1] Cerrar request/response, errores y regla de no parámetros URL en `specs/003-login-google-faro/contracts/google-login.md`, cotejados con el checkout API local y el inventario DEV.
- [ ] T007 [US1] Añadir pruebas de contrato/API para invitación, vínculo atómico, token inválido/vencido/audiencia incorrecta, Origin no permitido, denegación y ausencia de parámetros path/query en `API/Mantarraya.Auth.Api.Tests/`.
- [ ] T008 [US1] Implementar challenge/login Google por Controller → Repository → SP en `API/Mantarraya.Auth.Api/`, verificar GIS `iss`/firma/`exp`/`aud`/`sub`/nonce y emitir sesión interna Faro sin alterar login tradicional.
- [ ] T009 [US1] Configurar Client ID público y CORS de origen/métodos/cabeceras mínimos en `API/Mantarraya.Auth.Api/Program.cs`, `API/Mantarraya.Auth.Api/appsettings.Development.json`, `MarVirtualWeb/src/app/app.config.ts` y `MarVirtualWeb/angular.json`; no registrar Client Secret ni tokens.
- [ ] T010 [US1] Conectar GIS popup oficial, primer vínculo por invitación y servicio de sesión en `MarVirtualWeb/src/app/features/login/pages/login-page.ts`, `login-page.html` y `MarVirtualWeb/src/app/core/auth/auth-session.service.ts`; conservar diseño SPEC 002 y no enviar parámetros funcionales por URL.

## Phase 3 — US2 (P1): reingresar y cargar pantallas — B2 Auth → B3 Angular

**Objetivo:** identidad ya vinculada puede reingresar sin invitación y sólo
recibe pantallas de Faro autorizadas por servidor.

**Independent test:** reingreso obtiene `my-screens`; acceso Google válido sin
membership, URL directa sin sesión o token para otra app no obtiene pantallas.

- [ ] T011 [US2] Añadir pruebas API/UI de reingreso sin invitación, cuenta no autorizada, cancelación, URL directa, acceso a `my-screens` y aislamiento entre aplicaciones en `API/Mantarraya.Auth.Api.Tests/` y `MarVirtualWeb/`.
- [ ] T012 [US2] Implementar lookup de identidad vinculada y reingreso elegible en `API/Mantarraya.Auth.Api/`; derivar app/usuario de sesión, preservar el DTO actual de `GET /api/auth/my-screens` y negar aislamiento cruzado.
- [ ] T013 [US2] Integrar guard, carga de `my-screens` y ruta directa protegida en `MarVirtualWeb/src/app/core/guards/auth.guard.ts`, `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` y `MarVirtualWeb/src/app/app.routes.ts`; servidor sigue siendo autoridad final.

## Phase 4 — US3 (P1): renovar y cerrar sesión — B2 Auth → B3 Angular

**Objetivo:** renovar sólo mientras el operador siga elegible y cerrar revoca la
sesión interna de Faro.

**Independent test:** refresh vigente rota sesión; vencimiento, revocación,
membership retirada impiden renovar; logout impide reusar refresh.

- [ ] T014 [US3] Añadir pruebas de refresh/logout, membresía retirada, sesión vencida y regresión de login tradicional en `API/Mantarraya.Auth.Api.Tests/` y `MarVirtualWeb/`.
- [ ] T015 [US3] Aplicar los mismos criterios de elegibilidad de Faro en refresh y logout de `API/Mantarraya.Auth.Api/`, delegar reglas de datos al SP y preservar contratos de otras aplicaciones.
- [ ] T016 [US3] Conectar refresh, expiración, limpieza local y logout en `MarVirtualWeb/src/app/core/auth/auth-session.service.ts` y `MarVirtualWeb/src/app/features/login/pages/login-page.ts`; transportar payloads sólo en JSON body.

## Phase 5 — configuración, verificación y QA L3

- [ ] T017 Completar preflight/smoke técnico de Angular/Auth, validar build, contratos/modelos/configuración/conectividad del destino y registrar versión, destino y límites en `handoffs/003-login-google-faro/DEV_REPORT.md`; no repetir mutaciones SQL de T005.
- [ ] T018 Ejecutar demostración DEV invitación→Google→sesión Faro→`my-screens`→refresh→logout y matriz `specs/003-login-google-faro/tests/test-plan.md`; registrar cada caso PASS/FAIL/PARTIAL/BLOCKED en `handoffs/003-login-google-faro/DEV_REPORT.md`.
- [ ] T019 Completar HMS y referencias de scripts/reversión/evidencias sanitizadas en `handoffs/003-login-google-faro/DEV_REPORT.md` y `handoffs/003-login-google-faro/EVIDENCE_INDEX.md`; solicitar `READY_FOR_QA` sólo sin bloqueos críticos.
- [ ] T020 Ejecutar QA independiente L3 contra casos aprobados y emitir el dictamen propio en `handoffs/003-login-google-faro/TEST_REPORT.md`; conservar casos no ejecutados como BLOCKED/PARTIAL.

## Dependencias y orden

```text
B1: T001 → T002 → T003 → T004 → T005
     ↓
B2: T006 → T007 → T008
     ↓
US1 B3: T009 → T010
     ↓
US2: T011 → T012 (Auth) → T013 (B3)
     ↓
US3: T014 → T015 (Auth) → T016 (B3)
     ↓
T017 → T018 → T019 → T020
```

No hay paralelismo entre B1, B2 y B3. Dentro de pruebas, casos sin fixture
mutable compartido pueden paralelizarse después de estar implementado el
contrato correspondiente; SQL mutable permanece serializado.

**Oportunidad por historia:** no paralelizar implementación dentro de US1–US3
porque cada una depende de los proveedores B1/B2 y comparte sesión; una vez
implementado el contrato y aislados fixtures, las pruebas puramente negativas
de token (`G-006`–`G-008`) pueden correrse en paralelo. Las pruebas de invitación,
refresh y SQL mutable se ejecutan serialmente.

## Estrategia incremental

- **MVP:** B1 completo + US1 (invitación y sesión Google); sin B1 no se inicia
  Auth.
- **Siguiente:** US2 reingreso y pantallas con protección API y URL directa.
- **Después:** US3 refresh/logout y cierre de regresión.
- **Salida L3:** preflight/smoke técnico Development antes de transferir a QA;
  Tester conserva dictamen independiente. Ningún pendiente se marca PASS por
  inspección estática.

## Estado de preparación

Todas las decisiones materiales están resueltas. T002 está PASS de sólo
lectura y T003 completó preparación/parseo estático. T004/T005 bloqueadas por
permisos DDL; los bloques B2 y B3 siguen sin iniciar. No se han cambiado API ni
Angular, ni se aplicó SQL. La configuración local ACS no está disponible y no
se envió correo; la prueba de invitación requiere proveedor DEV seguro.
