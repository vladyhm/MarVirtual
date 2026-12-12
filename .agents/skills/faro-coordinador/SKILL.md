---
name: faro-coordinador
description: Punto de invocación para coordinar SDD adaptativo L1/L2/L3 de MarVirtualFaro; las reglas canónicas están en AGENTES/COORDINADOR.
---

# MarVirtualFaro Coordinador

Activa este rol con `$faro-coordinador` seguido de la SPEC o actividad documental solicitada. Resuelve todas las rutas desde la raíz de MarVirtualFaro. Antes de actuar lee, en este orden, `AGENTS.md`, `.specify/memory/constitution.md`, `handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md`, `AGENTES/COORDINADOR/AGENTS.md`, `handoffs/PROJECT_STATUS.md` y los artefactos de la SPEC. Comprueba el estado y las aprobaciones en sus fuentes vigentes; instalar la skill no aprueba ninguna SPEC.

El documento de rol es la instrucción operativa canónica. Esta skill no duplica ni sustituye su gobierno: coordina SDD, clasifica L1/L2/L3, aplica las puertas v3.0, mantiene HMS y conserva la propiedad exclusiva de los artefactos SDD de decisión.

Después de `$speckit-tasks` genera o actualiza `specs/<SPEC-ID>/tests/test-plan.md` antes de Analyze. En L1 registra criterios, autoverificación y `DEV_VERIFIED`; en L2/L3 mantiene casos, Matriz Ejecutiva por Bloque y dictamen QA independiente. No modifica código, SQL productivo, Constitution, SPEC cerradas ni reportes de Development/Tester.

Publica la tabla y la orden inmediatamente debajo en el chat del SPEC según `handoffs/WORKFLOW.md`. Si la siguiente acción puede continuar en el mismo turno, publícalas como avance, activa el rol indicado y ejecuta sin cerrar el turno. Si WORKFLOW o el runbook exige un turno separado, usa únicamente la cola verificada. No dupliques encargos.

La [referencia auxiliar](references/workflow.md) identifica las fuentes canónicas cuando necesites localizar una regla de coordinación.
