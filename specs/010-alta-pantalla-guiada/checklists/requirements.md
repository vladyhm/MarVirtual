# Checklist de calidad de requisitos — SPEC 010 Alta guiada de Pantallas

**Propósito:** revisar completitud antes de aprobar Plan/Tasks.
**Creado:** 2026-12-10 · America/Mexico_City.
**SPEC:** spec.md

## Calidad del contenido

- [x] Centrado en valor del administrador; diseño técnico separado en Plan.
- [x] Comprensible para stakeholders.
- [x] Secciones obligatorias completadas.
- [x] Alcance y exclusiones explícitos.

## Completitud

- [x] Sin marcadores NEEDS CLARIFICATION; hallazgos pendientes son gates, no hechos asumidos.
- [x] Requisitos verificables.
- [x] Criterios de éxito medibles.
- [x] Escenarios primario y bordes descritos.
- [x] Dependencias API, permisos, fixtures y referencia identificadas.
- [x] Clarify concluido sin preguntas de producto pendientes; gates técnicos diferenciados.
- [x] Texto Unicode/acento y autoscroll tienen criterios medibles AC-010-10/11.
- [x] Conexiones probadas API/SQL y autorizaciones rutinarias vigentes documentadas; no se reasignan al PO.
- [x] Lecciones de SPEC008/009 y límites de evidencias parciales documentados en auditoría de proceso.

## Preparación

- [x] FR vinculados con escenarios AC.
- [x] E2E DEV es primera prueba; build/HTTP/unitarios no la sustituyen.
- [x] Persistencia solo en Screens; sin asignaciones de acceso.
- [x] Confirmar estáticamente permiso/alcance: `FARO_ADMIN`/`ELFARO` y Aplicaciones activas globales, cuenta QA `vladyhm@gmail.com`/A-CHAT; falta la policy runtime del endpoint Screen.
- [x] Definir selector dedicado y operación de escritura/estado idempotente en contratos/T006; la implementación local está hecha y T006 aplicada, pero runtime sigue sin probar.
- [x] Adjuntar y mapear referencia visual PreClinic/Angular; sin variación visual nueva. La comparación de pantalla implementada sigue pendiente en T027.
- [x] Aprobar SDD y alcance de implementación/publicación DEV; aprobación del PO registrada. Producción sigue excluida.
- [x] Ejecutar preflight SQL desde la sesión de Development: `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`. La aplicación T006 tiene evidencia separada; no acredita funcionalidad.

## Notas

Paquete APPROVED / IMPLEMENTATION_IN_PROGRESS / AC-010-01 bloqueada por fixture de Aplicación. T006 está aplicada; T032 publicó una vez con discrepancia de manifest; la referencia visual fue mapeada, pero la comparación runtime de T027 queda pendiente. Las autorizaciones rutinarias de conexión ya se documentaron y no se vuelven a solicitar. La aprobación no autoriza cambios de permisos o esquema fuera del alcance aprobado.
