# Contrato HTTP y de conversación — Alta de compañías v1

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Estado:** propuesto para aprobación, no implementado. Siempre Bearer/sesión y autorización vigente del CHAT en servidor; identidad tomada de claims, nunca del cuerpo. Sin nuevo rol/permiso.

## Compatibilidad

Las consultas mantienen `POST /api/RAG-MarVirtual/chat` con `{question, conversationId}`.
Solo el flujo nuevo agrega metadatos opcionales `companyRegistration` versión1.
Question conserva máximo2.000 caracteres. Seleccionar/insertar referencias y
pulsar «+» no envían solicitudes; no se serializan cajas de SPEC006 como filtros
o datos de alta. No cambiar sus contratos, tipos o etiquetas.

## Entrada de conversación

```json
{
  "question": "Código: NORTE | Nombre: Logística del Norte",
  "conversationId": "<GUID de conversación propia>",
  "companyRegistration": {
    "version": 1,
    "clientViewNonce": "<GUID de apertura, estable en reintentos>",
    "clientRequestId": "<GUID del mismo envío, estable en reintentos>",
    "viewId": "<GUID de vista de servidor>",
    "operationId": "<GUID de propuesta>",
    "revision": 2
  }
}
```

Para iniciar, Question es el comando exacto y conversationId puede ser null;
operationId/revision no se fabrican. El servidor crea/recupera vista y operación
con identidad de inicio estable. Para capturar, comprobar la vista, operación y
revisión retornadas. Se aceptan campos Código/Nombre etiquetados juntos o por
separado; si el formato es ambiguo, se pide aclaración sin alterar valores
válidos. Preguntas de consulta ordinaria conservan su camino; no se interpretan
como código/nombre por estar abierta una propuesta.

La gramática permite valores entre comillas con escape de cadena JSON para
conservar `|`, comillas o etiquetas dentro de un valor; el separador entre
campos se reconoce solo fuera de comillas. Campo repetido o formato ambiguo
pide corrección, no selecciona un valor silenciosamente ni borra el otro válido.

La presentación usa `kind="company_registration"` y agrega un payload opcional tipado `companyRegistration` v1,
con viewId, operationId, revision, state, code/name válidos, expiresAtUtc,
errores por campo y capacidades de acción. Tipo de presentación nuevo delimitado;
los tipos anteriores permanecen. Solo READY vigente muestra las dos acciones;
el texto libre del modelo nunca genera botones autorizantes.

## Acciones tipadas

Todas son POST con JSON, sin parámetros de query. No pasan por Foundry/IA.

| Ruta bajo `/api/RAG-MarVirtual/company-registration/v1` | Entrada | Resultado |
|---|---|---|
| `/view` | conversationId propio, clientViewNonce estable | abre/recupera vista; nonce nuevo invalida pendientes anteriores de la misma conversación |
| `/status` | conversationId, viewId, operationId | estado/errores/resultados permitidos; no crea compañía |
| `/confirm` | conversationId, viewId, operationId, revision | acepta solo resumen vigente; COMMITTED reintentado recupera su resultado |
| `/reject` | conversationId, viewId, operationId, revision | cancela propuesta o informa estado terminal real |

No aceptar Code/Name, actor, IsActive o asignaciones en confirm/reject. DTO de
acciones y subobjeto v1 rechazan miembros desconocidos; no cambiar globalmente
el comportamiento de los DTO de consultas existentes. `version` implícita en
rutas v1 y explícita en la extensión de conversación; una versión no soportada
se rechaza sin mutación.

Respuesta normal de acciones: estado tipado, revision, operationId, datos del
resumen o resultado real, `replayed` cuando corresponda y mensaje funcional.
El resultado público contiene código/nombre confirmados y que no se asignaron
aplicaciones/accesos; CompanyId interno queda en servidor/verificador sintético.
Los GUID de flujo son opacos, no conceden autorización.

## Estados y errores

| HTTP / código funcional | Comportamiento |
|---|---|
| 200 CAPTURING / READY | requiere captura o muestra resumen; no es alta guardada |
| 200 COMMITTED | guardado real confirmado, o replay del mismo resultado |
| 200 CANCELLED | propuesta cancelada antes de guardar |
| 400 INVALID_REQUEST / UNSUPPORTED_VERSION | formato/campos extra; ninguna escritura de compañía |
| 401 INVALID_SESSION | sesión inválida; no continuar |
| 403 CHAT_ACCESS_DENIED | perdió/no tiene acceso al CHAT; no iniciar/confirmar |
| 404 OPERATION_NOT_FOUND | no revelar existencia de operación/conversación ajena |
| 409 CODE_EXISTS / NAME_EXISTS | explicar campo repetido, conservar el otro válido; invalidar resumen |
| 409 SUMMARY_STALE / VIEW_EXPIRED / ALREADY_COMMITTED | no confirmar versión vieja ni afirmar cancelación tras commit |
| 422 FIELD_REQUIRED / FIELD_TOO_LONG | datos pendientes por campo; sin truncado, otro válido conservado |
| 503 RETRYABLE_CONFLICT / PERSISTENCE_UNAVAILABLE | sin éxito; reintento conserva operación, revisión e identidad |

Una respuesta perdida no prueba rollback: UI informa resultado incierto y usa
status/reintento de la misma aceptación. No generar un nuevo inicio para eludirlo.
Después de commit, fallo de guardado del mensaje de historial no deshace ni
repite la compañía: resultado durable gobierna la respuesta/reintento. La
reconciliación del mensaje debe ser idempotente por operación para no duplicar
mensajes de éxito en historial.

## Apertura e historial

La instancia/conversación genera nonce nuevo al abrir; el reintento de la misma
apertura conserva nonce. El servidor comprueba vista vigente, no solo un GUID
enviado por cliente. Repetir OPEN_VIEW antiguo no desplaza la vista nueva.
Renderizar historial no reconstruye capacidades activas; antes de operar se
inicializa la vista actual y quedan inválidos los pendientes anteriores.

COMMITTED conserva respuesta aunque el historial se haya podado. Su replay
requiere identidad/propiedad y autorización actuales; no necesita permiso de
la vista vieja para volver a escribir porque no vuelve a escribir. Operaciones
pendientes de conversación ya inexistente no pueden aceptarse.

## Fuentes de implementación futura

Controlador parcial `RagMarVirtualCompanyRegistration.cs`, tipos
`CompanyRegistrationContracts.cs`, métodos del repositorio existente y SP
`MARVIRTUAL.Chat_CompanyRegistration`. Angular conserva separación página /
componente presentacional / HttpClient. [Máquina de estados](../data-model.md)
y [matriz de pruebas](../tests/test-plan.md) son parte del contrato propuesto.
