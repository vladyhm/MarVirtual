# Contrato propuesto — Captura guiada de alta de compañía

**Estado:** contrato propuesto de SPEC008; pendiente de T015/T016 y no implementado.  
**Objetivo:** capturar Nombre/Código sin pasar el texto por el endpoint de consultas.  
**Límite:** no cambiar la acción final `/confirm`, permiso CHAT, validaciones de guardado o catálogo de SPEC007.

## Decisión de enrutamiento

T002 confirmó que `POST /api/RAG-MarVirtual/chat` tiene una rama tipada de alta que retorna antes del resolver y Foundry, pero la implementación persiste cada respuesta con `MARVIRTUAL.Chat_SaveConversationTurn`. Esa ruta evita búsquedas, pero no conserva intactos los tres historiales y no puede usarse para la captura guiada aprobada.

Tras el preflight T015, PO-008-003 autoriza en DEV una acción aditiva `BEGIN_CAPTURE` en el SP actual para crear/reutilizar estado operativo sin guardar turnos. El contrato propuesto es una ruta tipada `/capture` en el recurso existente `company-registration/v1`; ruta HTTP exacta a confirmar por Developer. No crear API paralela ni integrar hasta T016.

## Request/response lógico propuesto

```json
{
  "conversationId": "<GUID propio>",
  "viewId": "<GUID de vista vigente>",
  "operationId": "<GUID de operación>",
  "revision": 1,
  "clientRequestId": "<GUID idempotente>",
  "field": "name",
  "value": "Logística del Norte"
}
```

El servidor revalida sesión/CHAT/vista y orden del campo; responde snapshot tipado con operación/revisión, paso siguiente, valor/error permitido y `canConfirm=false` hasta que ambas respuestas sean válidas. Código solo se puede capturar después de Nombre aceptado. Cliente no envía `actor`, `isActive`, autorización, IDs de compañía ni asignaciones. IDs son opacos, no permisos.

## Respuesta/fallo

- Campo aceptado: snapshot con Name accepted y próximo paso Código, o con ambos datos y estado `READY`.
- Inválido/vacío/largo: corrección por campo, snapshot sigue capturando, los valores previamente aceptados se conservan, sin buscar.
- Duplicado/fallo de catálogo al guardar: resultado proviene de `/confirm` existente; mantener captura y corregir el campo señalado.
- 401/403: respetar autorización del servidor; no permite continuar/guardar.
- Timeout/resultado ambiguo: conservar IDs y aplicar recuperación definida por SPEC007; no reenviar a endpoint de consulta ni crear otra operación silenciosamente.

## Acciones existentes preservadas

- `POST /api/RAG-MarVirtual/company-registration/v1/view` y `/status`: conservar su contrato vigente.
- `POST /api/RAG-MarVirtual/company-registration/v1/confirm`: sin cambio; solo guarda el resumen vigente e idempotente.
- `POST /api/RAG-MarVirtual/company-registration/v1/reject`: reutilizar para cancelación si es el mecanismo vigente, sin anunciar cancelación si el estado real es COMMITTED.

La ruta HTTP concreta de captura queda pendiente de T016; `/capture` es un nombre lógico provisional, no ruta implementada. `BEGIN_CAPTURE` cuenta con autorización limitada PO-008-003 solo para desarrollo DEV. La persistencia del estado técnico de propuesta y la prohibición de altas/vínculos antes de Guardar quedaron fijadas por Q-001/PO-008-002. No se integra el flujo hasta demostrar que la acción nunca pasa por búsqueda/Foundry, no escribe turnos de conversación y conserva el permiso CHAT.
