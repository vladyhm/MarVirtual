# Estado vigente — MarVirtualFaro

**Actualización:** 2026-12-01 · `America/Mexico_City`.

## SPEC 003 — cerrada por excepción

- **Estado del paquete:** `CLOSED` por orden expresa PO-003-CLOSE-001.
- **Paquete:** `specs/003-login-google-faro/`.
- **Nivel:** L3. El dictamen QA permanece `PARTIAL / BLOCKED`; no se declara
  `QA_PASSED`.
- El PO confirma que la cuenta Google designada para la prueba negativa fue
  rechazada correctamente. Se registra como `PO_MANUAL`, sin exponer su correo
  y sin presentarla como prueba independiente de Tester.
- La renovación automática por temporizador y la cancelación explícita del
  popup quedan `PARTIAL` / no observadas; el PO acepta el cierre con estos
  pendientes. Los demás resultados parciales se conservan en los reportes.
- Evidencia y dictámenes: `handoffs/003-login-google-faro/CLOSURE.md`,
  `TEST_REPORT.md`, `QA_COVERAGE.md`, `DEV_REPORT.md` y `EXECUTIONS.md`.
- No quedan tareas activas para este SPEC. Cualquier trabajo posterior requiere
  nueva instrucción/alcance del PO.

## SPEC 002 — cerrada

- SPEC 002 — Login visual y Administración de accesos permanece cerrada por
  excepción PO en `specs/002-faro-login-accesos/`.

## SPEC 004 — cerrada por excepción

- **Estado del paquete:** `CLOSED` por orden expresa del PO el 2026-12-01.
- **Paquete:** `specs/004-chat-usuarios-hineba/` · **Nivel:** L3.
- **QA:** permanece `PARTIAL`; los estados PARTIAL/BLOCKED y pruebas no
  ejecutadas se conservan en `handoffs/004-chat-usuarios-hineba/TEST_REPORT.md`
  y `specs/004-chat-usuarios-hineba/tests/test-plan.md`. No se declara
  `QA_PASSED` ni `READY_TO_CLOSE`.
- Orden, riesgo residual y alcance de la excepción:
  `handoffs/004-chat-usuarios-hineba/CLOSURE.md`.
- No quedan tareas activas para SPEC 004. Todo trabajo posterior requiere una
  nueva instrucción/alcance del PO.

## SPEC 005 — Explorador de accesos

- **Estado:** `DRAFT`; paquete en revisión del Product Owner, no autorizado
  todavía para implementación.
- **Paquete:** `specs/005-explorador-accesos/` · **Nivel:** L3.
- **Alcance:** chat de Faro en sólo lectura para recorrer las seis relaciones
  E-R confirmadas; sin cambio visual; producción excluida.
- **Decisiones bloqueantes:** Q-001..Q-004 en `clarify.md`; Q-005 bloquea sólo
  la consulta segura de dispositivos. Matriz `tests/test-plan.md`.
- La inspección de estructura/PK/FK de DB DEV fue read-only. No hay cambios de
  API/SQL/Angular, pruebas ejecutadas ni despliegue SPEC 005.
- La selección de `.specify/feature.json` sólo indica la feature de trabajo; no
  representa aprobación ni avance de estado.

No se hizo commit ni push como parte de este cierre. La ausencia de Git metadata
verificable permanece registrada como `NO_DISPONIBLE`.
