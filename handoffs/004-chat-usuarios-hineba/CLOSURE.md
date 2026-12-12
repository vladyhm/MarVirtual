# Cierre — SPEC 004 Chat de Control de Accesos de Faro

**Fecha/zona:** 2026-12-01 · America/Mexico_City  
**Estado del paquete:** `CLOSED` por excepción del Product Owner.  
**Nivel:** L3 · **Destino autorizado:** DEV únicamente.

## Orden del Product Owner

El PO ordenó explícitamente en el chat vigente: «cierra ya este SPEC, vamos a ir
con el que sigue». Esta orden autoriza el cierre formal por excepción aunque el
dictamen QA no esté completo, de acuerdo con `handoffs/WORKFLOW.md`.

## Dictámenes que se conservan

- Development mantiene sus resultados PASS/PARTIAL/BLOCKED en
  `DEV_REPORT.md`; despliegue y smoke reportados no sustituyen QA.
- Tester mantiene el dictamen **QA PARTIAL — no listo para cierre técnico** en
  `TEST_REPORT.md`. No se modifica ese reporte ni se convierte ningún resultado
  parcial, bloqueado o sin ejecución en PASS.
- La matriz original permanece en
  `specs/004-chat-usuarios-hineba/tests/test-plan.md`.

## Riesgo residual aceptado por excepción

La orden de cierre deja pendientes, entre otros, cotejar independientemente la
huella exacta del candidato activo y ejecutar desde un entorno Tester preparado
los casos que requieren identidades QA separadas, datos sintéticos persistentes,
aislamiento entre administradores, errores visibles en Angular y mediciones de
fidelidad visual en escritorio/móvil. La matriz conserva el estado de cada caso.
No se declara `READY_FOR_QA`, `IN_QA`, `QA_PASSED` ni `READY_TO_CLOSE`.

## Alcance y límites

El cierre cubre sólo el paquete SPEC 004 y su trabajo declarado exclusivamente
en DEV. No autoriza producción, nuevos cambios de API/SQL, ni trabajo posterior
fuera del alcance aprobado. Cualquier continuación requiere nueva instrucción
del PO.

No se hizo commit ni push. No se ejecutaron pruebas nuevas como parte de este
registro documental.
