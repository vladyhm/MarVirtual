# Analyze — SPEC 011 Alta guiada de Roles

**Estado:** análisis inicial de cobertura completado; PO aprobó inicio DEV el 2026-12-12. No implica QA ni READY_FOR_QA.  
**Fecha:** 2026-12-12 · America/Mexico_City

## Hallazgos

| Severidad | Hallazgo | Acción |
|---|---|---|
| HIGH | No se encontró una operación HTTP soportada para crear Roles en el API local revisado. El patrón de lectura/exploración y `User_AssignRole` no hacen alta de catálogo. | El alcance solicitado requiere implementar la operación en la API compartida existente y su persistencia; quedó reflejada en el contrato y T007–T011. No desplegar una API paralela. |
| HIGH | Crear catálogo de Roles es operación sensible aunque el alta no asigne accesos. El PO confirmó `FARO_ADMIN` en `ELFARO` con alcance para todas las Aplicaciones activas. | Aplicar la decisión y validar sesión, rol y Aplicación activa en servidor; probar negativas sin escritura. |
| HIGH | La alta crea catálogo de seguridad aunque no asigna pantallas; un permiso laxo permitiría precrear nombres que luego se asignan. | Prueba negativa server-side, constraint única y no escritura de asignaciones. |
| MEDIUM | Normalización/case/accent de Name depende de collation/contrato vigente no leído en DEV. | Reutilizar semántica existente/constraint; no cambiar casing ni trim sin evidencia. |
| MEDIUM | SPEC010 demostró riesgo de reintento cuando la respuesta se pierde y de evidencia insuficiente para recuperar la misma operación. | Recibo antes del primer intento, correlación completa, `status/view` antes de cualquier POST nuevo y máximo un reintento diagnóstico con señal distinta. |
| MEDIUM | Runtime `/chat` puede persistir transcripts y un cierre de contexto no equivale a borrar la conversación. | Captura tipada fuera del buscador general; definir cleanup exacto antes de abrir prueba runtime con datos persistentes. |

## Cobertura

- Reglas provistas por PO cubiertas por `spec.md`, `data-model.md` y TP-011-04/05/06.
- Recorrido guiado y “selección una vez” cubiertos por AC-011-01/02/03/06/07 y TP-011-01/02/07/08.
- Permisos y no-asignaciones cubiertos por AC-011-08/09 y TP-011-09/10.
- Principal E2E al principio de DEV, seguido de bordes; tester independiente L3.
- Bloques de API→Angular→E2E→QA sin ciclos; preflight y candidato preceden integración.

## Resultado

El paquete tiene cobertura funcional suficiente y Clarify está cerrado. El PO aprobó inicio DEV. T002 ya consultó metadatos de collation y T005 inició preflight; la persistencia deberá respetar el patrón SP de la plataforma. La inexistencia de un SP de alta de Role requiere resolver el método permitido antes de implementar la escritura; mientras tanto se mantienen el endpoint/persistencia sin desplegar y se continúa con tareas independientes. El resultado técnico por tarea queda en CURRENT_TASK y DEV_REPORT.

