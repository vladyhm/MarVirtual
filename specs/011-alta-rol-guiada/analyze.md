# Analyze — SPEC 011 Alta guiada de Roles

**Estado:** análisis inicial de cobertura; revisión posterior requerida al resolver las decisiones indicadas. No implica aprobación ni READY_FOR_DEV.  
**Fecha:** 2026-12-12 · America/Mexico_City

## Hallazgos

| Severidad | Hallazgo | Acción |
|---|---|---|
| HIGH | No se encontró una operación HTTP soportada para crear Roles en el API local revisado. El patrón de lectura/exploración y `User_AssignRole` no hacen alta de catálogo. | El alcance solicitado requiere implementar la operación en la API compartida existente y su persistencia; quedó reflejada en el contrato y T007–T011. No desplegar una API paralela. |
| HIGH | El permiso general `FARO_ADMIN` no demuestra sin más que se permita crear Roles en cualquier Application. | Confirmar con código/policy; presentar al PO una sola decisión concreta sobre actor/alcance si permanece abierta. Revalidar servidor-side. |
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

El paquete tiene cobertura funcional suficiente para cerrar el análisis inicial. La única decisión de producto pendiente es el alcance de autorización de creación. Tras resolverla y aprobar SPEC/Plan/Tasks, se habilita implementación dentro del destino DEV; login, preflight, fixtures sintéticos, corrección/retest y publicación DEV se ejecutarán sin aprobaciones de rutina adicionales. No se ejecutó código, SQL, API, login, despliegue ni prueba.

