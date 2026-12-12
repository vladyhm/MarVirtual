# CURRENT_TASK previo — SPEC 004 Chat MarVirtualAI

**Fecha/zona:** 2026-11-30 · `America/Mexico_City`  
**Responsable actual:** Coordinator  
**SPEC/Nivel:** `specs/004-chat-usuarios-hineba/` · L3  
**Estado:** DRAFT — esperando revisión/aprobación PO; `READY_FOR_DEV` no alcanzado.

## Alcance documentado

Chat dentro de `/administracion-accesos` para consultar usuarios y accesos de aplicaciones administradas por Faro, comenzando por HINEBA. Sólo administradores autorizados; todos los estados, estado, roles y pantallas; historial máximo de tres conversaciones por administrador. La UI debe adaptar componentes visuales de la plantilla Angular y omitir datos/funciones de demo.

## Entrega del Coordinator

- SPEC, Clarify, Plan, Tasks, Research, data model, contrato conceptual, quickstart y plan de pruebas L3: `specs/004-chat-usuarios-hineba/`.
- Las respuestas posteriores del PO quedaron incorporadas: historial de tres conversaciones por administrador; identidad/rol de la sesión actual sin permiso nuevo por app; probar hasta tres hilos si existen y vacío si no.
- Pendientes técnicos de mapeo del rol a la sesión, Foundry, persistencia/retención, proyección de campos y endpoint/SP/joins están enumerados en `clarify.md` y `analysis.md`.
- Revisión documental actualizada: las contradicciones sobre rol, `applicationCode` y conversaciones inexistentes quedaron resueltas; búsqueda funcional y decisiones técnicas permanecen abiertas. No hay decisión `READY_FOR_DEV`.

## HMS

| Campo | Valor |
|---|---|
| Origen | Product Owner en chat vigente |
| Destino | Coordinator / aprobación PO |
| Criterios | Leer resumen y resolver pendientes técnicos materiales; aprobar SPEC/Plan/Tasks antes de Development |
| Evidencia | `analysis.md`, `tests/test-plan.md`, `research.md` |
| Bloqueos | El preflight de API activa/DEV y la selección/configuración Foundry se realizan al inicio del bloque aprobado; el diseño de historial/campos debe cerrarse. |
| Límites | Sólo documentación hasta aprobación. No modificar API, SQL, configuración, servicios externos, producción ni desplegar. |

## Siguiente paso

PO revisa el plan y confirma cambios requeridos. Tras aprobación, Coordinator resuelve/actualiza detalles técnicos de B-004-001 conforme al alcance vigente y realiza Analyze final antes de pasar a Development. Ningún servicio, SQL o aplicación fue modificado por este handoff.
