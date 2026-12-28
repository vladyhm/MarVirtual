# Analyze — SPEC 017

**Resultado documental** DRAFT · L3 · Sin autorización de implementación. Cotejo de SPEC, Clarify, Plan, Tasks, contrato, modelo y plan de pruebas contra Constitution y SDD v3.

| ID | Severidad | Hallazgo | Tratamiento |
|---|---|---|---|
| A-017-01 | MEDIUM | La política exacta y convención de ruta deben cotejarse con Mantarraya oficial | T002 antes de construir; mantener autorización de servidor |
| A-017-02 | MEDIUM | El método de fallo transaccional seguro requiere preparación | T005 y TP-017-09; bloquear solo ese caso si no es posible |
| A-017-03 | MEDIUM | Publicación DEV y candidata no están acreditadas | Confirmar alcance al aprobar; T005/T011 antes de QA |

## Cobertura
FR-001–003 → T006/T007, TP-017-01/02.
FR-004–005 → T003/T004/T007, TP-017-07.
FR-006 → T008, TP-017-03.
FR-007–009 → T003/T004/T005, TP-017-04–08.
FR-010–011 → T009/T010, TP-017-03/09–11.
FR-012 → T003/T004/T012, TP-017-04–08.

No se identifican requisitos sin tarea. La aprobación conjunta T001 sigue pendiente. No hay dictamen de producto, ejecución técnica ni QA para este SPEC.

## Revisión de consistencia
- 12 requisitos funcionales, 13 tareas y 11 casos planificados. Los 12 requisitos tienen cobertura documental en tareas y pruebas.
- Sin conflictos críticos detectados con la Constitution. L3 por modificación de acceso, autorización y persistencia concurrente.
- La PK triple impide duplicados físicos. Las FK no garantizan estados activos; se exige revalidación en servidor.
- La aprobación del paquete y del destino DEV sigue pendiente. No equivale a permiso de producción.

