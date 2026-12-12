# Propuesta de contrato — selector de Aplicaciones v1 (SPEC010)

**Estado:** propuesta; no se confirmó endpoint dedicado.
**Objetivo:** buscar opciones autorizadas sin enviar respuestas del alta al buscador general.

## Requisitos observables

- Consulta administrativa dedicada y autenticada con sesión Faro vigente.
- API deriva identidad, comprueba permiso y alcance de cada Aplicación devuelta.
- Respuesta mínima: applicationId, name, code; solo opciones seleccionables.
- Búsqueda ambigua presenta coincidencias sin autoelección; nombre y código distinguen opciones.
- Cliente envía el ID elegido al flujo; escritura revalida existencia, estado y alcance.
- No registrar respuestas capturadas en /api/RAG-MarVirtual/chat ni buscador general.

## Ruta y DTO propuestos

Ruta y método finales se alinean a convenciones API tras inventario de Development. Candidato conceptual: consulta versionada del recurso de registro de Pantallas, con búsqueda acotada y respuesta { items: [{ id, name, code }] }. La operación no escribe datos.

## Errores

Sesión no válida/falta de permiso: rechazo genérico. Entrada inválida: error tipado sin eco sensible. Sin resultados: lista vacía. No revelar Aplicaciones fuera de alcance.

## Gate

Antes de READY_FOR_DEV, Development documenta si existe selector no conversacional compatible y su política; Coordinator actualiza contrato. No reutilizar Chat_ListEntities hasta demostrar separación y alcance.
