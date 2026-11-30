# Tasks — SPEC 003 Login Google Faro

**Estado:** BLOCKED · **Revisión:** 1 · **Nivel:** L3.  
**Fecha:** 2026-11-29 · `America/Mexico_City`.  
Implementación autorizada por solicitud PO-003-REQ-001 sólo dentro del alcance
marcado. Ninguna tarea de API/SQL se inicia hasta resolver gate DEV y los
artefactos de autorización de despliegue.

## B-007 — Acceso Google a Faro

- **Alcance:** Angular login/sesión, Mantarraya Auth, SQL DEV, contrato Google,
  identidad/invitación/challenge, menú, refresh/logout y pruebas L3.
- **Destinos:** `MarVirtualWeb/`, checkout Mantarraya Auth verificado en DEV,
  `MarVirtualDb_Dev`; nunca producción.
- **Exclusiones:** RAG/MCP, administración de roles, CRUD de cuentas/apps,
  cambios a `security.Users`, scopes Gmail/Drive y login tradicional distinto a
  regresión.
- **Criterio global:** CA-001…CA-011 de `spec.md`; ningún permiso por defecto.
- **Estado inicial:** `BLOCKED`; no hay `READY_FOR_DEV`.

## Orden de trabajo

- [ ] **T001 [B-007]** Confirmar rama/release Mantarraya Auth DEV, diff limpio y
  endpoint base; documentar commit/build/deploy identity sin revelar secretos.
- [ ] **T002 [B-007]** Obtener conexión segura sólo a `MarVirtualDb_Dev`, validar
  `DB_NAME()`, inventariar app code, memberships, roles, screens, SP y tablas
  equivalentes de identidad/invitación/nonce. No leer datos personales fuera
  de fixture autorizado.
- [ ] **T003 [B-007]** Cerrar Q-001…Q-005: exactos Google client/origin/API host,
  primer UserId/operador, canal trusted invitation, objetos challenge/replay,
  política de refresh storage. Coordinator actualiza Clarify/Plan.
- [ ] **T004 [B-007]** Formalizar contrato final de challenge/login Google,
  códigos HTTP, errores genéricos, claims, CORS, vida de sesión y comportamiento
  de denegación; conservar contrato legacy. Analyze sin bloqueos funcionales.
- [ ] **T005 [B-007]** Preflight SQL DEV. Ejecutar migración identity sólo si la
  tabla equivalente no existe/cumple; documentar resultado CREATED/REUSED;
  crear/actualizar SP autorizados para invitar, consumir challenge/vínculo y
  validar elegibilidad; preparar rollback.
- [ ] **T006 [B-007]** Probar SQL en transacción aislada: vínculo válido,
  duplicado rechazado por PK, UserId inexistente rechazado por FK; invitation
  expirado/usado no crea vínculo; rollback de fixture.
- [ ] **T007 [B-007]** Implementar Repository→SP→Controller en Mantarraya Auth:
  verificación Google, CSRF/replay, elegibilidad, sesión interna Faro, refresh,
  logout, `my-screens`; preservar contrato `POST /login` tradicional.
- [ ] **T008 [B-007]** Integrar GIS popup en `MarVirtualWeb`; usar el Client ID
  público de ambiente, guard de `/administracion-accesos`, servicio de sesión,
  interceptor HTTP, `my-screens`, refresh/logout y estados de carga/error/
  denegación sin agregar scopes o UI fuera de plantilla excepto botón Google.
- [ ] **T009 [B-007]** Configurar DEV: CORS exacto de Angular, Client ID permitido,
  API base URL, DB target verificado y configuración segura; nunca copiar Client
  Secret al frontend ni registrar tokens.
- [ ] **T010 [B-007]** Ejecutar pruebas automatizadas/API/SQL y la demostración
  real DEV: invitación→GIS→sesión Faro→menu→refresh→logout; reingreso sin
  invitación; retirado/no autorizado; token inválido/vencido/wrong-audience/
  replay; invitation vencida/usada; membresía retirada impide refresh; regresión
  login tradicional.
- [ ] **T011 [B-007]** Development completa preflight/smoke y entrega
  `DEV_REPORT.md`, scripts/rollback, configuración sin valores secretos y
  evidencia sanitizada; Coordinator valida dependencias y pasa a `READY_FOR_QA`.
- [ ] **T012 [B-007]** Tester independiente ejecuta matriz L3 en mismo chat,
  reporta PASS/FAIL/PARTIAL/BLOCKED, defectos y retests; no usar datos reales
  fuera de fixtures aprobados.

## Matriz de pruebas exigida

La matriz completa y evidencia esperada están en `tests/test-plan.md`. Casos
críticos no ejecutados permanecen `PARTIAL` o `BLOCKED`; nunca PASS por
inspección estática. Test account y fixture deben estar aprobados y aislados.

## Dependencias y puertas

`T001 + T002 + T003 → T004 → T005 → T006 → T007 → T008 + T009 → T010 → T011 → T012`.

T001–T003 son gates de `READY_FOR_DEV`; hoy bloqueados por falta de Git/release
DEV verificado, conexión a DB target, origen/API base públicos y operador de
prueba/decisión sobre invitation-challenge. T005 no puede ejecutarse en otro
catálogo; script candidate está guardado, no aplicado.
