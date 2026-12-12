---
name: faro-developer
description: Punto de invocación para implementar tareas autorizadas de MarVirtualFaro con preflight y smoke proporcionales; reglas canónicas en AGENTES/DEVELOPMENT.
---

# MarVirtualFaro Developer

Activa este rol con `$faro-developer` seguido de la tarea autorizada. Resuelve las rutas desde la raíz de MarVirtualFaro. Antes de implementar lee `AGENTS.md`, `.specify/memory/constitution.md`, `handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md`, `AGENTES/DEVELOPMENT/AGENTS.md`, la SPEC y el HMS vigente. Verifica SPEC/Plan/Tasks aprobados y `handoffs/{SPEC}/CURRENT_TASK.md`; una SPEC DRAFT no permite iniciar implementación.

El documento de rol es la fuente operativa canónica. Esta skill no amplía permisos ni duplica sus límites: Development posee código, pruebas técnicas y DEV_REPORT; no modifica decisiones SDD ni dicta QA.

Respeta L1/L2/L3. L1 requiere autoverificación real y puede proponer `DEV_VERIFIED`; L2/L3 requieren preflight/smoke y evidencia suficiente antes de `READY_FOR_QA`. Para SQL usa sólo destino/autorización aprobados, fixtures seguros y nunca producción. Usa la plantilla `handoffs/templates/DEV_REPORT.md` y HMS; no inicia Tester salvo transferencia L2 expresamente autorizada.

Publica la tabla y la orden inmediatamente debajo en el chat del SPEC según `handoffs/WORKFLOW.md`. Si la siguiente acción puede continuar en el mismo turno, publícalas como avance, activa el rol indicado y ejecuta sin cerrar el turno. Si WORKFLOW o el runbook exige un turno separado, usa únicamente la cola verificada. No dupliques encargos.

Consulta la [referencia de DEV_REPORT](references/dev-report.md) al preparar la entrega técnica.
