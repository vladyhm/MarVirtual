# T025 / T015 / T019 — revisión estática de recuperación tras Confirm/Cancel

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Resultado:** brecha de contrato/recuperación identificada; revisión solo estática.  
**Límites:** no se llamaron endpoints, no se ejecutó SQL ni se repitió la carrera; no se modificaron código ni contratos.

## Hallazgos de API y persistencia

1. En `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs:72-107`, CONFIRM y STATUS comparten `Action`. Las excepciones SQL van a `MapSqlError`, salvo códigos de duplicado. En líneas 150-165, SQL 1205 se agrupa con 51703/1222 y responde `503 RETRYABLE_CONFLICT`, con mensaje “Reintenta la misma acción.”
2. El contrato `specs/009-alta-aplicacion-guiada/contracts/application-registration-v1.md:15,52-63` dice consultar `/status` para resultado final/pendiente y, ante 5xx/timeout ambiguo, usar `OPERATION_UNKNOWN` y no repetir Guardar a ciegas. El mapeo actual de 1205 no expresa ese código/semántica. El cliente Angular, sin embargo, no retransmite automáticamente: guarda `uncertain=true` y muestra que se debe verificar estado.
3. En `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql:232-249`, cancelar el temporal marca el lifecycle `CANCELLED`, elimina las filas de proposal Application (operations/views) y borra la conversación; conserva el tombstone de `GuidedConversationCancellations` para replay de `cancelRequestId`.
4. En `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql:251-265`, STATUS y CONFIRM exigen ViewId/OperationId existentes. Si la cancelación ya ganó, la vista fue eliminada y el SP arroja 51704 `FLOW_NOT_FOUND`. El controller lo transforma en `404 FLOW_NOT_FOUND` (`RagMarVirtualApplicationRegistration.cs:154`). No devuelve snapshot `CANCELLED` ni consulta el tombstone de cancelación, cuyo `cancelRequestId` no viene en la petición STATUS.

## Recuperación del cliente

- `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.ts:139-198`: después de un error ambiguo de Confirm, `confirm()` marca estado incierto. `recoverStatus()` llama STATUS; si recibe 404, el `catch` genérico solo actualiza el aviso y deja `uncertain=true`, sin convertir el resultado a CANCELLED.
- `application-registration-flow.ts:202-228`: `cancel()` cuando hay estado incierto exige primero que `recoverStatus()` devuelva snapshot; si STATUS no devuelve uno, retorna `BLOCKED` y no reintenta Cancel con el mismo `cancelRequestId`.
- La UI muestra “Verificar estado del guardado” (`access-admin-page.html:186-188`). La prueba de flujo (`application-registration-flow.spec.ts:104-122`) cubre 503→STATUS READY→reintento de la misma operación, pero no STATUS 404 tras cancelación ganadora. El test T019 de Guardar/Cancelar solo asegura que la misma instancia Angular no envía Cancel mientras Guardar está ocupado; no cubre dos sesiones/API concurrentes.
- Contrato de Cancel (`temporary-guided-conversation-v1.md:55-59`) exige resultado `CANCELLED_AND_DELETED` idempotente por `cancelRequestId`, pero no define cómo STATUS informa a una sesión de Confirm distinta que ese flujo fue cancelado y eliminado.

## Dictamen y alcance recomendado

Hay un gap para T015/T019. El error SQL 1205 de la carrera real se traduce a un 503 cuya descripción dice reintentar; la forma actual de recuperación consulta STATUS. Si Cancel ya eliminó el View/Operation, STATUS responde 404 y el cliente queda incierto/bloqueado, sin señal estable de cancelación terminal. La carrera SQL T025 sí demostró que Cancel puede ganar y dejar el catálogo/historial temporal sin residuos, pero no valida la recuperación HTTP/Angular.

Coordinación debe resolver el contrato terminal para el caso de STATUS después de Cancel (por ejemplo, respuesta terminal consultable asociada al owner/app/conversation o mecanismo de replay del tombstone) y alinear 1205 con `OPERATION_UNKNOWN`/consulta de estado. Luego Development debe ajustar únicamente controller/SP y el manejo Angular necesarios, y añadir pruebas T015/T019 para STATUS 404/cancel terminal y carrera Guardar/Cancelar. No se realizó ningún cambio de implementación.

## Hashes de fuentes revisadas

- Controller API: `47266B3E2A31E3BDF919EA9AEC87C5CA1BDDDED4A5538E9F8647DD7D3B6E94B0`.
- Repository API: `98B73B7EA883DBE8038601CA999B3A4B2A3562A52C7C8DA58ADADFC94BE5E0ED`.
- SP Application: `A44A5CEC1396F445EA38F0471F0BA5515D401390F7C6DDD1FBEA21CD65B8C393`.
- SP lifecycle/cancel: `CD407294F64E597312988C8C544F9CDF7B5C860AC53E109701CC87AB3BA7BF8C`.
- Angular flow: `49B333C5F2D850D445587F43E65BCF84522F5048506721F4E4D593B07E1C08AD`.
- Angular API service: `EE0146FCEAE5B10E6B66F2A67258B1C0124D9EEEAC4F96F64DBA3427087F517F`.
- Angular flow spec: `9719B8F6783944882736A01F492D14F7C87F69AE2A5DAEF98FB07D368EC244A0`.
- Contrato Application: `CE8621D12833FDD0CA02A3FBC88EBC368448953371DF5F1762F996FDB9635E2B`.
- Contrato conversación temporal: `89A4B16091BF3B2D10DA5ADC2C663017AC3CA3B8D624F52B09386700A8631362`.

No se hicieron pruebas runtime, llamadas de API/SQL, despliegue, smoke, QA, commit o push.
