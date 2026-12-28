# Clarify — SPEC 013 Liga guiada de Compañía y Aplicación

**Fecha:** 2026-12-14 · America/Mexico_City
**Estado:** C-013-01 resuelta por el PO. SPEC/Plan/Tasks/test-plan aprobados para desarrollo mediante PO-013-DEV-001; no incluye producción.

## Decisiones de alcance expresadas por el PO

- La función inicia desde el botón/conector de ligue entre las tarjetas Compañías y Aplicaciones.
- El control se muestra amarillo mientras el vínculo se captura; instrucciones y pasos aparecen en el panel izquierdo, siguiendo el patrón de altas guiadas.
- Si Compañía y Aplicación ya están seleccionadas en las cajas superiores, tomar ambas selecciones por default y mostrar Guardar; no volver a pedirlas ni persistir automáticamente.
- Si faltan selecciones, solicitarlas por turnos y guardar el vínculo en las tablas al pulsar Guardar.
- Revisar y aplicar las validaciones necesarias para que el ligue sea efectivo; los avisos usan el estándar Default Alerts de PreClinic.
- La instrucción inicial prepara SPEC013; la orden posterior «adelante con el desarrollo» aprueba el paquete y sus tareas en destino DEV conforme al Plan.

## C-013-01 — Elegibilidad y duplicidad del vínculo — RESUELTA

**Confirmación del PO:** «permitir solo entidades activas y autorizadas, y no duplicar ni reactivar implícitamente un vínculo existente. De acuerdo».

1. Crear vínculos solo entre Compañía y Aplicación existentes, activas y dentro del alcance que el actor está autorizado a administrar. No crear extremos en este flujo.
2. Si el par activo ya existe, no insertar una segunda relación; informar “La compañía ya está vinculada a esta aplicación.” y conservar el estado.
3. Si existe un vínculo inactivo/histórico, mostrar que no está activo y no reactivarlo ni crear otro vínculo por inferencia. No hay escritura hasta que se use una operación soportada para resolver esa condición.
4. El servidor revalida los extremos, sus estados, permiso y relación vigente al Guardar. La UI no concede autorización.
5. Guardar crea como máximo una relación efectiva por par; reintento/concurrencia no duplica. Ante resultado incierto, consultar estado antes de ofrecer otro envío.
6. Guardar es la única confirmación; no hay confirmación adicional.

## Reglas incorporadas al borrador

Las reglas de C-013-01 se reflejan en `spec.md`, `plan.md`, `tasks.md` y `tests/test-plan.md`. Las verificaciones físicas y visuales listadas abajo son trabajo técnico rutinario y no requieren nuevas decisiones del PO dentro del alcance aprobado.

## Verificaciones técnicas (no decisiones adicionales rutinarias del PO)

- ¿Existe una ruta de lectura/escritura soportada para `CompanyApplications`? Revisar OpenAPI, API compartida, repositorios/SP y authz antes de fijar contrato. No confundir la relación dibujada en Angular con una API de escritura.
- Confirmar columnas, FK y constraint único del par; estado de Compañía/Aplicación y soft-delete. Regla segura propuesta: no reactivar por inferencia una relación histórica inactiva; reportar el estado y no escribir hasta que exista operación soportada para esa condición.
- Confirmar la policy server-side para administrar estos catálogos y qué datos del selector puede enumerar el actor.
- Mapa visual cotejado estáticamente en [`design-reference.md`](design-reference.md): `.relationship-connector` conserva geometría; estado activo `bg-warning text-dark`; alertas Default `alert alert-info|warning|danger|success`. Development/Tester verifican valores computados en runtime sin sustituir la variante aprobada.

## Salida

El recorrido, elegibilidad y comportamiento de duplicidad están resueltos. T002–T004 cotejan esquema/operación/policy en fuentes vigentes por las rutas autorizadas; los hallazgos técnicos dentro del alcance se corrigen sin pedir autorización rutinaria.
