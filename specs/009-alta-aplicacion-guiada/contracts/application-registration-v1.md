# Contrato aprobado para desarrollo — Application Registration v1

**Estado:** referencia de implementación del SDD aprobado; T005/T006/T016 en desarrollo local.  
**Base URL:** API compartida Mantarraya bajo `/api/RAG-MarVirtual/application-registration/v1/`.

Todos los endpoints requieren sesión Faro válida y autorización CHAT comprobada en servidor para identidad y aplicación actuales. El cliente no proporciona ni decide roles/identidad; campos extra se rechazan. Respuestas no exponen secretos ni datos internos de SQL.

## Recursos y operaciones

| Método/ruta | Uso |
|---|---|
| `POST /view` | Inicializar/recuperar estado ligado a conversación preseleccionada y `viewId`, o refrescar uno ya abierto. Después de `/guided-conversation/v1/open`, lee el estado inicial ya creado/devuelto; no es requisito para pintar por primera vez el panel. No crea conversación ni persiste Aplicación. |
| `POST /capture` | Registrar la respuesta del paso activo (Nombre o Código), con `viewId`, `operationId`, `revision` y `value`; el servidor decide el campo según estado actual, valida formato/longitud y conserva la propuesta sin consultar duplicados. |
| `POST /confirm` | Guardar explícitamente propuesta `READY` con `operationId` idempotente; en la operación final, API/SP comprueban atómicamente el Code único e insertan mediante SP, o devuelven `409 CODE_ALREADY_EXISTS` recuperable. |
| `POST /status` | Consultar estado final/pendiente de `operationId` para resolver timeout o respuesta ambigua. Tras Cancel ganador, devuelve `CANCELLED` solo si el tombstone coincide exactamente con propietario, aplicación, flujo y `operationId`. |

Cancelar no usa un `/reject` separado: Application y Company invocan la única operación pública `POST /api/RAG-MarVirtual/guided-conversation/v1/cancel`, que descarta la propuesta y elimina solo una conversación temporal validada. No reutilizar `/company-registration/v1` como contrato para insertar Aplicaciones.

## Esquema conceptual

```json
{
  "conversationId": "guid",
  "viewId": "guid",
  "operationId": "guid",
  "revision": 2,
  "value": "texto de respuesta"
}
```

Para `confirm`, el servidor usa nombre/código ya aceptados de la propuesta; no admite cambio de identidad ni campos de catálogo adicionales. El valor de campo de captura se deriva del paso servidor; el cliente no puede saltarse etapas. La captura no ejecuta consultas de duplicidad y el resumen se presenta antes de comprobar Code.

## Resultado conceptual

```json
{
  "version": 1,
  "conversationId": "guid",
  "viewId": "guid",
  "operationId": "guid",
  "revision": 3,
  "state": "READY",
  "activeStep": "CONFIRM",
  "name": "Nombre aceptado",
  "code": "CODIGO",
  "canConfirm": true,
  "canCancel": true,
  "message": "Resumen listo para revisión"
}
```

El payload de `COMMITTED` puede incluir `applicationId`, Name, Code e IsActive del registro final. Un rechazo de validación no cambia a `COMMITTED`; el conflicto de Code se identifica como `409 CODE_ALREADY_EXISTS` asociado a `field=code`, conservando propuesta y valores capturados para corrección. La comprobación e inserción finales son atómicas bajo la restricción única SQL; ante altas simultáneas, a lo sumo una registra ese Code. Name no tiene regla de unicidad documentada y no se rechaza por duplicidad de Name. Un timeout o conflicto transaccional cuyo ganador no conoce Confirm se responde `503 OPERATION_UNKNOWN`; el cliente consulta `status` con el mismo `operationId` y no vuelve a intentar Guardar hasta conocer el estado terminal.

## Errores mínimos

| HTTP | Código | Manejo cliente |
|---|---|---|
| 400 | `INVALID_REQUEST` / `FIELD_INVALID` | Marcar paso, no truncar ni perder dato válido. |
| 401 | `INVALID_SESSION` | No continuar escritura; preservar texto local recuperable. |
| 403 | `CHAT_ACCESS_REQUIRED` | No iniciar ni guardar; no depender de ocultar botón. |
| 409 | `CODE_ALREADY_EXISTS` (`field=code`) / `REVISION_CONFLICT` / `FLOW_NOT_CURRENT` | Mantener propuesta y mostrar corrección/recuperación segura; el conflicto Code se comprueba al Guardar. |
| 409 | `FLOW_EXPIRED` | Rechazar Capture/Confirm luego de 24 horas; conservar estado e historial, sin crear Aplicación. Para continuar, iniciar una nueva alta. |
| 503 | `OPERATION_UNKNOWN` cuando Confirm pierde la conexión/conflicto de serialización y no puede determinar el ganador | Consultar `status` con el mismo `operationId`; no repetir Guardar a ciegas. Si Cancel ganó, STATUS devuelve `CANCELLED` y el cliente cierra/restaura contexto. |
| 5xx/timeout | `OPERATION_UNKNOWN` si no se conoce resultado | Consultar estado con `operationId`; no repetir insert a ciegas. |

No incluir SQL, nombres internos de excepción ni datos personales en mensajes de error.
