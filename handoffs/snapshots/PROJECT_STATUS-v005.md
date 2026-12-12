# Estado vigente — MarVirtualFaro

**Actualización:** 2026-12-02 · `America/Mexico_City`.

## SPEC 006 — Portapapeles visual del chat

- **Estado:** `IN_DEVELOPMENT`, L3. PO aprobó el paquete y comienzo por
  B-006-001; los bloques consumidores conservan sus gates.
- **Paquete:** `specs/006-portapapeles-visual-chat/`; selector Spec-Kit actualizado.
- **Alcance:** seis selecciones temporales, referencias estructuradas y
  reutilización por inserción sin envío. Historial/mensajes/contexto conservados
  por corrección PO. Badge plano nativo por Q-003; tipografía Inter de plantilla para el componente de relaciones por Q-004.
- **Development local:** build Angular app/harness PASS; unitarios 8/8; smoke sintético Edge 9/9; API contrato 13/13 y regresiones locales SPEC004/005/multi-app PASS. Reportes/evidencias en `handoffs/006-portapapeles-visual-chat/`. T001, T006–T013, T016, T018 y T021 tienen resultados de Development; las tareas restantes conservan estados en Tasks. La copia Mac por peer SSH `192.168.3.188` se comparó antes de modificar API_dev; Git `NO_DISPONIBLE`. Swagger del forward `127.0.0.1:15009` respondió HTTP 200, sin campos SPEC006; integración API funcional no verificada. Tester reejecutó el workspace vigente en Edge aislado: 9/9 PASS con Google Fonts bloqueado. Se conservan fallos iniciales del runner en `TEST_REPORT.md`. `READY_FOR_QA=NO`, `IN_QA=NO`: falta candidato exacto/preflight contractual, integración API/DEV y comparación visual/computed/teclado. - **Handoff/dictamen:** `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md` y `specs/006-portapapeles-visual-chat/analysis.md`. No hay dictamen QA formal; el smoke independiente de Tester no equivale a READY_FOR_QA.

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
