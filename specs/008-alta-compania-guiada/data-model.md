# Modelo de estado — SPEC 008

Esta SPEC no añade entidad persistente de negocio ni cambia el esquema/catalogo de SPEC007. Proyecta la operación existente al flujo guiado.

| Concepto de UI | Valores | Regla |
|---|---|---|
| `registrationMode` | `NORMAL`, `CAPTURING_NAME`, `CAPTURING_CODE`, `READY_TO_SAVE`, `SAVING`, `SAVE_ERROR` | Estado deriva de respuesta/resultado real de la operación; no se infiere del texto de IA. |
| Paso Nombre | `PENDING`, `ACTIVE`, `ACCEPTED`, `INVALID` | Primero activo. `ACCEPTED` solo con valor requerido dentro del límite de SPEC007. |
| Paso Código | `PENDING`, `ACTIVE`, `ACCEPTED`, `INVALID` | Se activa después de aceptar Nombre. |
| Captura | `name`, `code` | Mantener escritura conforme a SPEC007; no autogenerar código. Valor inválido permanece editable pero no marca paso completo. |
| Estado del chat | `INFO`, `SUCCESS` | INFO cuando normal; SUCCESS desde apertura hasta cancelar o confirmación de guardado. Error mantiene SUCCESS. |
| Snapshots de chats | lista/selección y contenido de los tres historiales | Solo ocultos durante el flujo; no mutar ni reconstruir al salir. |
| Operación SPEC007 | IDs de conversación/vista/operación y revisión | Reutilizar contrato y reglas existentes; IDs opacos no autorizan. Guardar usa `confirm` actual. |

Los valores de propuesta pueden persistirse en el estado operativo temporal existente conforme a PO-008-002. Antes de Guardar no se inserta la compañía en `GeneralCompanies` ni sus vínculos en `CompanyApplications`; cancelar descarta la propuesta y no modifica esos catálogos. No se duplica el valor de captura en los mensajes/búsquedas normales.
