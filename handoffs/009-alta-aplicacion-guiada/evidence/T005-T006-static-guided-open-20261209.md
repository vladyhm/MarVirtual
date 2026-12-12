# T005/T006 — revisión estática del ciclo de apertura guiada

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Rol:** Development.  
**Resultado:** `PARTIAL` estático; sin verificación runtime.  
**Límites:** solo lectura de fuente y documentación. Sin pruebas, SQL/preflight/lecturas de base, endpoints, configuración, SECRET, logs, Docker ni cambios.

## Criterios revisados

- `specs/009-alta-aplicacion-guiada/tasks.md:19-20`: T005 define owner, aplicación, flujo, clave de creación, estado y expiración; T006 abre una conversación con comando, pregunta, estado y marcador en una operación idempotente, sin convertir chats ordinarios en temporales.
- `specs/009-alta-aplicacion-guiada/contracts/temporary-guided-conversation-v1.md:10-25`: sesión/claims determinan dueño y app; flowKind registrado; operación transaccional crea conversación, comando, pregunta, estado y marcador; replay devuelve los mismos elementos; conversación seleccionada o Chat normal no es temporal.
- Plan `specs/009-alta-aplicacion-guiada/plan.md:38` describe atomicidad/idempotencia y límites del marcador.

## T005 — modelo temporal en la fuente

`D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql:9-25` define GuidedConversationLifecycle con ConversationId, OperatorUserId, OperatorApplicationId, FlowKind, CreationRequestId, State, CreatedAtUtc, ExpiresAtUtc y CancelRequestId. La clave única es owner+application+flow+creationRequestId; checks limitan flow a APPLICATION_REGISTRATION/COMPANY_REGISTRATION y estado a OPEN/CANCELLED/COMMITTED/EXPIRED. La inserción de open asigna expiración UTC a 24 horas (líneas 84-85).

## T006 — flujo de apertura en la fuente

- Controller `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs:12-23,34-48`: ruta versionada, policy CHAT, dos FlowKind registrados con comando/prompt server-side, valida request id y flow y deriva owner/application de claims antes de llamar al repository. Los mensajes no son elegidos por el cliente.
- Repository `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs:32-40`: llama Chat_GuidedConversationLifecycle con CommandType.StoredProcedure y parámetros nombrados Action=OPEN, OperatorUserId, OperatorApplicationId, FlowKind y CreationRequestId.
- SP `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql:43-92`: rechaza acción/flow/request id inválidos y exige Chat_AssertFaroAdmin (55-61); inicia transacción con XACT_ABORT, toma applock por owner/app/flow/request y busca la clave única (65-70). Si ya existe y State=OPEN, establece Replayed=1 y no reescribe mensajes; si no, inserta la conversación con dueño/app (79-81), inserta comando user y primera pregunta assistant (82-83), agrega marcador OPEN con la misma identidad/flujo/clave y expiración (84-87), luego commit y devuelve IDs/textos (89-92). La transacción y constraint única hacen atómica la creación y el lock coordina reintentos simultáneos.
- Chats ordinarios: el endpoint Chat está en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs:23-40`; el método normal de persistencia llama Chat_SaveConversationTurn. Ese SP, `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql:207-250`, inserta conversación/mensajes y no referencia GuidedConversationLifecycle. ApplicationRegistration OPEN_VIEW puede insertar el par inicial en conversación preexistente (`D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql:151-157`) únicamente en su rama sin marcador/operación; tampoco crea marcador. En esta fuente, solo lifecycle OPEN inserta la marca de temporalidad.

## Discrepancias estáticas concretas

1. **Respuesta menor que el contrato.** El contrato temporal, línea 21, requiere conversationId, guidedFlowId, flowKind, estado/etapa inicial, revisión e IDs/textos de los mensajes. `GuidedConversationOpenResult` en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ApplicationRegistrationContracts.cs:40-41` solo expone ConversationId, FlowKind, State, UserMessage, AssistantMessage y Replayed. El controller refleja esos mismos campos. El SP solo devuelve esa tupla. El estado específico de captura se materializa después en la llamada view (`002_ApplicationRegistration.sql:126-164`); no se inicializa una View/Operation Application dentro de OPEN.

2. **Error para flow no registrado.** El contrato temporal, línea 55, exige 422 UNSUPPORTED_FLOW sin escrituras. El controller valida la whitelist antes de repository, de modo que evita escritura, pero devuelve 400 INVALID_REQUEST (`GuidedConversationController.cs:37-39`); el SP usa también 51701 para flow inválido y el mapper devuelve 400 (`:67-72`).

3. **Expiración almacenada, no aplicada.** La fuente establece ExpiresAtUtc=UTC+24h y permite State=EXPIRED, pero no hay un predicado que compare ExpiresAtUtc, ni una transición de OPEN a EXPIRED en el SP lifecycle. En el replay solo se comprueba State (`:69-75`); cancel también se decide por State OPEN (`:113-159`). El timestamp por sí solo no vence la marca. Cualquier semantics/cleanup de expiración requiere definir y completar ese gate; no se cambió nada.

4. **Destino de archivo en T006.** `tasks.md:20` nombra `002_RAGMarVirtual_ChatProcedures.sql` para el open; la definición está en `SPEC009/001_GuidedConversationLifecycle.sql`. El script 002 de Chat contiene el helper y Chat_SaveConversationTurn, no Chat_GuidedConversationLifecycle. Coordinator debe reconciliar la ruta de Task sin mover el SP.

El árbol fuente revisado no contiene una clase GuidedConversationLifecycleService o GuidedConversationRepository dedicada; actualmente el acceso Open/Cancel reside en ApplicationRegistrationRepository. La tarea reusable de coordinación T023 sigue pendiente y se distingue de T006.

## Cierre

El núcleo de T005 y la operación atómica/idempotente de T006 sí están en fuente; los chats normales no se marcan temporales. El cierre contra contrato requiere resolver response shape, error de flow no soportado y enforcement de expiración, además de reconciliar la ruta T006. No se modificó el checklist/Task del Coordinator. Esto no comprueba SQL DEV ni ejecución del endpoint; el `503 LIFECYCLE_UNAVAILABLE` de T033 permanece una limitación runtime separada.

## SHA-256

- GuidedConversationController.cs: 292C6843C32FA6C40CFC68F6F4693C9A8BB20F5291B8647891E304C1460E6CA7
- ApplicationRegistrationRepository.cs: 2A5644A9F84DC4FDA94A37280B8BC25C318D0144F00BF3E400815D02784779BC
- ApplicationRegistrationContracts.cs: 98F3EB05CE26FCD7CA5BF01120CD3ECE18D04CD26CC86CBDFF916E4512049155
- SPEC009/001_GuidedConversationLifecycle.sql: 67017ED7E205291D642821D4ADDB1761FF227B3AEE669B20BA693CCC35885DC5
- SPEC009/002_ApplicationRegistration.sql: 56BE49B7D55B2362507056C2CA68CE796AA957B42472BC0E0276954834674E59
- RagMarVirtualController.cs: 7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7
- 002_RAGMarVirtual_ChatProcedures.sql: 86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83
- temporary-guided-conversation-v1.md: 063C8EE066C2EECF8F03502DB0E6F1D5DD967CBE42D6586EED3E2A6FBA244924
- plan.md: 5CC4A8B46634164A9C474939F2680A131C8894548FCC4AAC54E51CEBEA9890AB
