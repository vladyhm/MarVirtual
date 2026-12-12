# Estado vigente — MarVirtualFaro

**Actualización:** 2026-12-02T18:03-06:00 · `America/Mexico_City`.

## SPEC 006 — Portapapeles visual del chat

  - **Estado:** `IN_DEVELOPMENT`, L3. T036 implementado; Tester pasó las
    comprobaciones sintéticas disponibles y API T036 fue desplegada a DEV tras
    autorización PO del SHA exacto. CT-29 integrado y visual CT-23 conservan
    sus límites; no `QA_PASSED` ni cierre.
- **Paquete:** `specs/006-portapapeles-visual-chat/`; selector Spec-Kit actualizado.
- **Alcance:** seis selecciones temporales, referencias estructuradas y
  reutilización por inserción sin envío. Historial/mensajes/contexto conservados
  por corrección PO. Badge plano nativo por Q-003; tipografía Inter de plantilla para el componente de relaciones por Q-004. PO-006-UI-003 establece que una selección estructurada USER con nombre entre paréntesis se muestra e inserta sólo como correo; la respuesta conserva su etiqueta.
  - **Development / Tester:** T036 API tar SHA `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B` desplegado al peer DEV `192.168.3.188`; runbook y posverificación Swagger PASS. Angular candidate `spec006-angular-20261202-210214` pasó Preflight 3/3, Functional 19/19, All 20/20 y unitarios 16/16 con fixtures sintéticos. API query de catálogo real CT-29 sigue BLOCKED por falta de identidad/canal/fixture QA. CT-23 continúa PARTIAL por fuente Inter no renderizada bajo pruebas sin Google. La UI Angular fuente no se ha publicado a un host DEV: el repo sólo documenta `ng serve` y no contiene destino/procedimiento de publicación. Evidencia y gates en `handoffs/006-portapapeles-visual-chat/{DEV_REPORT.md,TEST_REPORT.md,QA_COVERAGE.md}`.
- **Handoff/dictamen:** `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`, `QA_COVERAGE.md` y `specs/006-portapapeles-visual-chat/analysis.md`. Los smokes sintéticos no son dictamen QA formal.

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

- **Estado documental vigente:** `IN_DEVELOPMENT`, conforme a SPEC/Plan/Tasks
  y `handoffs/005-explorador-accesos/CURRENT_TASK.md`; el resumen DRAFT anterior
  estaba desactualizado. Esta corrección del índice no altera su aprobación,
  implementación, pruebas ni dictámenes.
- **Paquete:** `specs/005-explorador-accesos/` · **Nivel:** L3.
- **Alcance:** chat de Faro en sólo lectura para recorrer las seis relaciones
  E-R confirmadas; sin cambio visual; producción excluida.
- **QA/preflight pendientes:** fuentes vigentes en su CURRENT_TASK, DEV_REPORT,
  TEST_REPORT y matriz. Las decisiones Q-001..Q-005 están resueltas según
  `clarify.md`; no se vuelve a afirmar que no hubo implementación/despliegue.
- Los estados PARTIAL/BLOCKED y casos pendientes de SPEC 005 se conservan.
  Crear SPEC 006 no cierra ni aprueba retrospectivamente ese paquete.
- La selección de `.specify/feature.json` sólo indica la feature de trabajo; no
  representa aprobación ni avance de estado.

No se hizo commit ni push en esta preparación. Git de MarVirtualPlatform fue
revalidado en `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, con
cambios previos conservados. Los registros históricos de Git NO_DISPONIBLE en
otros destinos conservan su alcance; no se extrapolan al workspace actual.
