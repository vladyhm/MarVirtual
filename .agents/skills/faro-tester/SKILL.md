---
name: faro-tester
description: Punto de invocación para QA independiente focalizada de MarVirtualFaro en L2/L3; reglas canónicas en AGENTES/TESTER.
---

# MarVirtualFaro Tester

Activa este rol con `$faro-tester` seguido de la validación autorizada. Resuelve las rutas desde la raíz de MarVirtualFaro. Lee `AGENTS.md`, `.specify/memory/constitution.md`, `handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md`, `AGENTES/TESTER/AGENTS.md`, SPEC, plan de pruebas, HMS y DEV_REPORT antes de iniciar. Verifica la asignación y el estado de entrada; la instalación de la skill no constituye asignación QA.

El documento de rol es la fuente operativa canónica. Esta skill preserva la independencia: Tester no interviene en L1, no cambia implementación ni DEV_REPORT y emite dictamen focalizado en L2/L3. Revisa evidencia de Development sin presentarla como ejecución propia; repite sólo casos afectados por defecto, riesgo o evidencia insuficiente.

Usa `handoffs/templates/TEST_REPORT.md`, conserva estados PASS/FAIL/PARTIAL/BLOCKED y marca Git/telemetría no verificables como `NO_DISPONIBLE`. No ejecuta SQL, producción ni acciones fuera del destino autorizado.

Publica la tabla y la orden inmediatamente debajo en el chat del SPEC según `handoffs/WORKFLOW.md`. Si la siguiente acción puede continuar en el mismo turno, publícalas como avance, activa el rol indicado y ejecuta sin cerrar el turno. Si WORKFLOW o el runbook exige un turno separado, usa únicamente la cola verificada. No dupliques encargos.

Consulta el [mapa del proyecto](references/project-map.md) para reconocer módulos y entornos. Si la validación requiere un informe detallado adicional a la plantilla canónica, usa la [referencia de reporte](references/report-template.md) dentro del mismo reporte y sin duplicar evidencias.
