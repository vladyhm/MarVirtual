# Analyze — SPEC 004 Chat MarVirtualAI

**Fecha/zona:** 2026-11-30 · `America/Mexico_City`  
**Nivel:** L3.  
**Resultado:** `NOT READY_FOR_DEV` — aclaraciones del PO incorporadas; persisten decisiones técnicas materiales e inventario DEV pendiente.  
**Tipo de revisión:** documental; sin ejecutar API, SQL, Foundry ni QA.

## Respuestas del PO incorporadas

| Punto analizado | Respuesta | Cómo se refleja |
|---|---|---|
| Historial | Tres conversaciones por administrador. | SPEC/Clarify/Plan/Tasks/QA establecen máximo tres y aislamiento por sesión. |
| Identidad y rol | Quien entre al chat será administrador; el chat debe tomar el rol de quien inició sesión. No se agrega permiso nuevo por app. | Mantarraya deriva identidad/rol de su sesión y aplica el acceso existente; no acepta UserId/rol del cliente. |
| Verificación de historial | Probar las últimas tres si existen. | QA comprueba 3+, 1–2 y cero; fixtures aislados sólo para verificar límite si hiciera falta. |

## Hallazgos de consistencia y severidad

| Hallazgo | Severidad | Estado tras la respuesta |
|---|---|---|
| El análisis previo dejó titularidad de conversaciones y una autorización adicional por app como pendientes. | Alta | RESUELTO en SPEC, Clarify, Plan, contrato y Tasks: historial por administrador; identidad/rol de sesión, sin nuevo grant por app. |
| El código `applicationCode` propuesto por Foundry no puede exigirse antes de llamar a Foundry si surge en el tool call. | Alta | RESUELTO en aceptación/contrato: autorización de sesión antes de Foundry; validación de tool arguments/catálogo antes de SP. |
| El límite de historial podía forzar datos de prueba aunque el administrador no tuviera conversaciones. | Media | RESUELTO: mostrar hasta tres existentes, orden reciente; sin registros, estado vacío. |
| La funcionalidad del Search visual no está decidida, pero el plan QA anterior la marcaba incondicional. | Media | PARCIAL: caso QA ahora es condicional a aprobación; la decisión sigue pendiente en Clarify/T005. |
| El rol de admin, contratos, origen del catálogo, esquema/joins, SP bulk y endpoint chat no están confirmados en la API activa/DEV. | Crítica | PENDIENTE: Development debe ejecutar preflight sin mutar y documentar hechos antes de cambios. No inventar endpoint/SP/columnas. |
| El historial necesita persistencia, contenido y expiración definidos. | Alta | PENDIENTE: sólo se fijó la regla de máximo tres por administrador; almacén/campos/TTL/borrado siguen abiertos. |
| Foundry se configurará con el PO, sin resource/project/deployment ni controles de datos confirmados. | Crítica | PENDIENTE: sesión colaborativa y configuración segura en DEV antes de integración. |
| Respuesta con todos los estados puede revelar datos personales y tener gran volumen. | Alta | PENDIENTE: minimizar campos, decidir inclusión de email/identificadores y límites/presentación antes del contrato y SP. |

## Cobertura de requisitos y tareas

- FR-001–FR-013 trazados a los bloques B-004-001…005; autorización recae en servidor y sesión, nunca en UI.
- SC-001…SC-006 se asocian a casos QA-004-001…015. Ningún caso está ejecutado: estado `NOT RUN`.
- User Story 1 (consulta) se entrega por B-004-002; Story 2 (interfaz/historial) por B-004-003/004. Las pruebas se ejecutan en B-004-005.
- T001/T002 preflight de API activa/mapeo Docker anteceden a cambios API; prueba integrada requiere Angular local contra API Mac por proxy, con hash/imagen identificados.
- La lista lateral/tipografía/iconos y composer se rastrean a archivos concretos de la plantilla; las muestras clínicas, estadísticas, paperclip y micrófono no se trasladan.
- No se detectó ciclo en el grafo proveedor→consumidor: B-001→B-002→B-004→B-005 y B-001→B-003→B-004→B-005; B-002→B-005.

## Puertas SDD v3.0

- **Decisiones funcionales:** respuestas del PO ya asentadas. No quedan preguntas sobre rol de sesión, scope admin entre aplicaciones, máximo tres por administrador ni estado vacío.
- **Decisiones técnicas:** siguen pendientes persistencia/retención, búsqueda funcional, selección/configuración Foundry, campos/volumen, contrato HTTP, y comprobación real de rol/catálogo/esquema/SP.
- **Preflight Development:** no realizado en esta etapa; `Traer`, comparación API activa y examen DEV anteceden cualquier cambio de API.
- **Preflight QA:** no aplica aún; no hay build, pruebas técnicas, paquete candidato ni versión DEV identificada. QA L3 sólo después de `READY_FOR_QA`.

## Dictamen

Los tres puntos contestados por el PO se incorporaron y las contradicciones correspondientes quedaron corregidas. Mantener estado DRAFT / `NOT READY_FOR_DEV`. Antes de pasar a Development, resolver los pendientes técnicos materiales, actualizar contrato/modelo/tasks en base a los hallazgos autorizados y repetir Analyze final. Este dictamen no equivale a aprobación ni a autorización de implementación.

