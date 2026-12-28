# CURRENT_TASK — SPEC016 Invitación Google automática para acceso Faro

**Fecha:** 2026-12-16 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT` · nivel L3 · autorización A-016-01 registrada.  
**Destino:** Angular local + API `mantarraya-dev` + SQL `MarVirtualDb_Dev` por túnel; ACS DEV. Producción excluida.

## Alcance autorizado en este ciclo

Implementar en DEV el paquete SPEC016 aprobado por la orden PO «ADELANTE CON la implementacion de este SPEC», registrada como A-016-01. Después de un callback Google verificado, denegar con «Sin acceso a ELFARO» a quien no tenga una cuenta elegible con membership activa; para usuario elegible sin `sub` Google vinculado, generar y enviar por correo una clave de invitación de un solo uso. Las identidades ya vinculadas conservan login normal. Estado actualizado: migración SP aplicada, API candidata desplegada y Swagger verificado; falta recorrido real con identidad/mailbox sintético QA y QA L3.

La autorización cubre Angular local, API Mantarraya, SQL `MarVirtualDb_Dev`, ACS de correo exclusivamente DEV y publicación de la API a DEV conforme a los gates del paquete. Producción, destinatarios reales, configuración externa de Google/ACS, nuevos objetos SQL, API paralela y commit/push quedan excluidos. No se enviaron correos durante este ciclo. T002 conserva pendiente la verificación con mailbox QA sintético.

## Artefactos de decisión

- SPEC: `specs/016-invitacion-google-faro/spec.md`
- Clarify: `specs/016-invitacion-google-faro/clarify.md`
- Plan: `specs/016-invitacion-google-faro/plan.md`
- Tasks: `specs/016-invitacion-google-faro/tasks.md`
- Test plan: `specs/016-invitacion-google-faro/tests/test-plan.md`
- Analyze: `specs/016-invitacion-google-faro/analyze.md`
- Contrato propuesto: `specs/016-invitacion-google-faro/contracts/google-invitation-dispatch-v1.md`
- Research y modelo: `specs/016-invitacion-google-faro/research.md`, `data-model.md`
- Checklist: `specs/016-invitacion-google-faro/checklists/requirements.md`
- SPEC previo relacionado, cerrado: `specs/003-login-google-faro/`; el nuevo flujo lo extiende sin reabrir su autorización.

## Pendientes y puerta de salida

| ID | Responsable | Estado | Dependencia/condición | Evidencia o faltante |
|---|---|---|---|---|
| T001 | Developer | `COMPLETADA` | Preflight autenticado confirmado | `MarVirtualDb_Dev / marvirtual_dev`; columnas, índices, definiciones, email duplicado agregado y semántica de SP cotejados. Evidencia: `DEV_REPORT.md` y `.scratch/spec016-readonly-preflight.out.txt`. |
| T002 | Developer | `PARTIAL` | Confirmar ACS DEV con buzón QA sintético en candidata; secretos no leídos | Snapshot Mac SHA `A416C995685CBA1895D80948690ABF9FB37FA9A629C1DCA5E95A7AD4AE47B589`; API y Angular HTTP 200; API desplegada y ruta Google Swagger 200/202/400/401/403/503. Config/inbox ACS no verificados. |
| T003–T004 | Coordinator | `COMPLETADAS` | Contrato publicado y Analyze/Clarify/Plan/Tasks/test-plan alineados | Handoff: `specs/016-invitacion-google-faro/` actualizado. Contrato agrega status opcional a SP existente, mismos endpoints/tablas, tx + lock de app, acuse ACS y riesgo residual post-send/commit. |
| T005 | Developer | `COMPLETADA` | Ya verificada en MarVirtualDb_Dev; conservar reversa | Alteró solo `security.Auth_Google_CompleteLogin`; post SHA `2F02A3D9832B80A4652793B8C105F3852AACE0DDC58ADA1B04DC5FC1B55F12BD`; output `@ResultCode` presente; probe sin challenge devuelve `CHALLENGE_INVALID`. Scripts apply/rollback con guards de base, principal, permiso y hash en `specs/016-invitacion-google-faro/migrations/`. |
| T006 | Developer | `IMPLEMENTADA / DEV` | Confirmar ACS delivery con mailbox sintético; E2E sigue bloqueado | Callback Google lee `email`/`email_verified`, distingue linked/unlinked/no elegible, serializa invitaciones, envía con ACS terminal antes del commit; API rel `c62d3a89...` publicada. Sin correo enviado en el ciclo. |
| T007 | Developer | `PARTIAL` | Completar cobertura de expiración/replay/rate limit y fallos | Regresión focal Google/token PASS; suite API completa 350 PASS. No prueba runtime ACS/SQL integrado ni fault injection. |
| T008 | Developer | `PARTIAL` | Smoke de invitación con buzón sintético y evidencias completas | Migración y rollback disponibles; DEV migration aplicada; build snapshot candidate 0 errores; paquete SHA `C62D3A89EC0531CFC55BA12FD6F5FF422A3897358C08F28EAAD0B5876F49807C`; `Preparar` PASS; `Enviar` DEV PASS; `Estado` Swagger responde y GET confirma `/api/Auth/login/google` con 202. |
| T009–T010 | Developer | `COMPLETADAS LOCALMENTE` | Integración final con API callback y regresión final | Angular distingue 202, status de invitación, acceso y correo; alertas Default. Unitarias 206/206 y `ng build` PASS. Ver DEV_REPORT. |
| T011–T013 | Developer | `BLOCKED / NO INICIADAS` | Disponer de identidad Google sintética y mailbox QA autorizado; ejecutar recorrido y cleanup exacto | No se usó sesión real ni se envió email; no hay alias de mailbox QA en `Credenciales.env`. Sin fixture se evita enviar a destinatarios reales. |
| T014–T015 | Tester | `NO INICIADAS` | Candidata exacta más identidad y mailbox QA sintéticos; preflight/smoke Developer | API candidata/Swagger se acreditaron; no hay acuse ni recorrido Tester. QA L3 independiente pendiente.
| T016 | Coordinator | `NO INICIADA` | QA conciliado y decisión posterior de cierre | Sin recomendación ni estado de cierre. |

## Decisiones/observaciones actuales

- Clasificación L3 por autenticación, permisos, código de un solo uso y envío de correo.
- Reutilizar callback Google e invitación/consumo del SPEC003. La ruta nueva usa ACS síncrono dentro de transacción; falta evidencia de configuración/entrega con mailbox QA.
- Email de Google solo con `email_verified=true`; sirve para ubicar destinatario y acceso, no para vincular automáticamente `sub`. El código de invitación sigue requerido.
- Si ya existe vínculo Google, login normal sin invitación; si no existe membership activa o la identidad/cuenta no es elegible, denegación sin detalle interno.
- Checklist de requisitos: 13/14; queda T002 runtime/entrega ACS con mailbox QA. A-016-01 habilita desarrollo; no hay bloqueo de autorización.

La aprobación A-016-01 habilitó código, migración y publicación solo en DEV. Se preservaron cambios previos de `API_dev`; la candidata se derivó del snapshot Mac y mostró cinco archivos modificados y un archivo nuevo. El smoke de infraestructura/Swagger pasó, pero la prueba de producto no se declara PASS sin el recorrido de correo/Google. El sender requiere `Faro:GoogleInvitations:Enabled` y `LoginUrl` HTTPS; runtime aún no verificado. Próxima acción: obtener/reusar una identidad y buzón sintéticos QA autorizados para completar T002/T011–T015; entretanto no enviar correo a cuentas reales.
