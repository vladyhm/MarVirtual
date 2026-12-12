# HMS — SPEC 009 Alta guiada de Aplicaciones en Faro

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `DRAFT`; no aprobada para planificación ni implementación.  
**Nivel propuesto:** L3 por modificación del catálogo persistente de Aplicaciones, usado en autenticación/autorización.  
**Origen:** instrucción del Product Owner en este chat.  
**Destino por definir en Plan:** `MarVirtualWeb/` y operación de servidor existente o autorizada para `security.Applications`; no se autoriza cambiar API, SQL ni otro sistema con este borrador.  
**Ruta del proyecto:** `D:\Proyectos\MarVirtualPlatform`.  
**Selector Spec-Kit:** `.specify/feature.json` → `specs/009-alta-aplicacion-guiada`.

## Paquete

- [SPEC](../../specs/009-alta-aplicacion-guiada/spec.md)
- [Clarify](../../specs/009-alta-aplicacion-guiada/clarify.md)
- [Checklist de requisitos](../../specs/009-alta-aplicacion-guiada/checklists/requirements.md)

## Alcance propuesto

Alta guiada de una Aplicación solicitando Nombre y Código en pasos; conversación de preguntas/respuestas en el chat y línea de vida/avance en el panel lateral; resumen, Guardar, Cancelar y recuperación de errores. La referencia de interacción es SPEC 008, sin asumir que las reglas de datos de Compañías apliquen a Aplicaciones.

## Estado y decisiones pendientes

- Las tres historias de usuario están documentadas en estado DRAFT.
- Clasificación L3 propuesta; requiere justificación y confirmación al completar Clarify.
- Resuelto Q1: reutilizar el permiso vigente de CHAT; toda persona con ese acceso puede realizar las acciones del chat, incluido el alta. El servidor valida el permiso.
- Resuelto Q2: usar las reglas/defaults reales de `security.Applications`; Plan confirma límites, unicidad de Name y estado inicial desde la fuente vigente.
- Resuelto Q3: al cancelar en conversación creada por «+» sin selección previa, eliminar esa conversación y el comando inicial, y restaurar los historiales/selección anteriores.
- El alcance del contrato/API/SP se determina en investigación/Plan; el presente borrador no autoriza cambios.
- La interfaz conserva preguntas/respuestas en el chat; el panel lateral muestra el progreso sin duplicar esos mensajes.

### Registro de aclaraciones

- 2026-12-09 · Q1: permiso CHAT existente para todas las acciones del chat, incluido el alta.
- 2026-12-09 · Q2: utilizar reglas/defaults reales de Aplicaciones; verificaciones exactas pasan a Plan.
- Snapshot previo a Q2: `snapshots/COORD-CLARIFY-Q2-20261209-01/CURRENT_TASK.md`.
- 2026-12-09 · Q3: cancelar elimina la conversación y el comando inicial creados solo para iniciar este alta, y restaura el estado previo.
- Snapshot previo a Q3: `snapshots/COORD-CLARIFY-Q3-20261209-01/CURRENT_TASK.md`.

## Siguiente acción

Coordinator: resolver las aclaraciones con el Product Owner y actualizar SPEC/checklist antes de Plan. No asignar implementación ni QA hasta aprobación expresa de SPEC, Plan y Tasks.
