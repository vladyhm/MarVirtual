# Analyze — [SPEC]

**Fecha/zona:** [fecha · zona] · **Nivel:** [L1/L2/L3]  
**Estado de puerta:** [DRAFT / READY_FOR_DEV / IN_DEVELOPMENT / READY_FOR_QA / IN_QA]

## Consistencia

- [Coherencia Spec/Plan/Tasks/contratos/Constitution]
- [Dependencias proveedor→consumidor y decisiones pendientes]
- [Alcance y aprobaciones PO; aprobar el SPEC no aprueba cambios visuales]

## Validación de pruebas ejecutables

| Criterio obligatorio | Caso/matriz | Capa | Entorno/dispositivo y versión | Cuenta/rol | Datos y preparación/reinicio | Esperado/evidencia | Prepara | Ejecuta | Estado preflight |
|---|---|---|---|---|---|---|---|---|---|
| [FR/SC] | [ID/enlace] | [unit/integración/UI/etc.] | [...] | [...] | [...] | [...] | [...] | [...] | [PASS/BLOCKED] |

No promover a `READY_FOR_DEV` si falta caso ejecutable o dependencia de
preparación para un criterio obligatorio. Cada bloqueo debe tener dueño, tarea y
condición de salida. El PO autoriza cualquier cambio o diferimiento de alcance.

## Validación de `READY_FOR_QA` / `IN_QA`

- Candidato exacto (commit/build/SHA, URL o artefacto): [valor/evidencia]
- Acceso de Tester por canal autorizado (sin registrar credenciales): [estado]
- Fixtures sintéticos reiniciables y pasos ejecutados por Tester: [estado/evidencia]
- Smoke de Development sobre el mismo candidato: [estado/evidencia]
- Referencias aprobadas accesibles y viewport/estado: [estado/evidencia]
- Acuse independiente de Tester en su entorno para L2/L3: [enlace/estado]
- Autoverificación equivalente de Development para L1: [enlace/estado]

Coordinator no promueve L2/L3 a `IN_QA` sin acuse de Tester que confirme que
puede acceder al candidato, entrar con roles requeridos, preparar/reiniciar
datos y abrir referencias. Abrir la URL no prueba que el recorrido Angular sea
ejecutable. Separar estado del preflight del estado de cada caso funcional.

## Ejemplo de rechazo obligatorio

**Resultado: RECHAZAR `READY_FOR_QA` — BLOCKED.** La cuenta administradora no es
accesible para Tester desde su entorno autorizado **o** el fixture no puede
reiniciarse de forma repetible. Development entrega el acceso por canal
autorizado y/o corrige el reset; Tester repite el preflight y registra un acuse
con candidato exacto antes de que Coordinator reevalúe la puerta. No se usa la
sesión/equipo del PO ni se elimina el caso de la matriz.

## Evidencia visual (cuando aplique)

| Caso | Referencia aprobada | Viewport/estado | Implementación observada | Componente/color efectivo/tipografía | Tester independiente | Resultado |
|---|---|---|---|---|---|---|

Una diferencia no autorizada es `FAIL`; una comparación no realizada o con
evidencia incompleta es `PARTIAL`/`BLOCKED`, nunca `PASS`.

## Dictamen

- Criterios obligatorios PASS / total: [x/y]
- Casos FAIL / PARTIAL / BLOCKED: [IDs]
- Puerta permitida: [sí/no y razón]
- Siguiente responsable y acción correctiva: [...]
