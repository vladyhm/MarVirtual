# T006 — persistencia de operación, replay y recuperación de STATUS

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Resultado:** `PARTIAL / REQUIERE ESQUEMA Y DECISIÓN DE INTEGRACIÓN`. Revisión estática local de API/DDL; sin endpoint, SQL conectado, ejecución de SP, DML/DDL/EXEC, fixture, build ni pruebas. No se inspeccionaron intencionalmente los cuerpos de los tres SP identificados en el encargo T034; los hallazgos de almacenamiento provienen de secciones DDL antes de declaraciones de procedimiento, contratos/controladores C# y DDL de Screens.

## Hallazgo

Hay persistencia durable reutilizable como patrón para altas guiadas, pero hoy está acoplada a Aplicaciones/Compañías y no representa una operación Screen:

- `MARVIRTUAL.GuidedConversationLifecycle` guarda `ConversationId`, operador, `FlowKind`, `CreationRequestId`, estado/expiración y `CancelRequestId`; su clave única es `(OperatorUserId, OperatorApplicationId, FlowKind, CreationRequestId)` (`DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql:11–25`). La restricción DDL acepta solo `APPLICATION_REGISTRATION` y `COMPANY_REGISTRATION`; `SCREEN_REGISTRATION` no está admitido.
- `MARVIRTUAL.GuidedConversationCancellations` guarda `CancelRequestId`, `ConversationId`, `OperationId` nullable y resultado, con unicidad por operador/aplicación/request de cancelación (`.../001_GuidedConversationLifecycle.sql:33–51`). La forma del registro permite conservar una cancelación correlacionada, pero no es un registro de resultado de Screen ni acredita por sí sola que haya endpoint STATUS disponible para ese flujo.
- `ApplicationRegistrationViews` hace idempotente la vista por operador/aplicación/`ClientViewNonce` (`DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql:20–31`). `ApplicationRegistrationOperations` conserva `OperationId`, `ViewId`, revisión, estado, propuesta, `LastRequestId` y `ResultApplicationId` (`:42–62`). Este resultado tipado como ApplicationId y la relación con una vista de registro Application no pueden identificar el `ScreenId` creado.
- La API expone `guided-conversation/v1/open` y `/cancel` (`GuidedConversationController.cs:34,57`) y `/view`, `/capture`, `/status`, `/confirm` en `application-registration/v1` (`RagMarVirtualApplicationRegistration.cs:31,47,68,72`). Los contratos de Open aceptan `FlowKind` y `CreationRequestId`; no hay controller/contrato Screen en el código examinado. STATUS existente es del registro de Application, no un STATUS genérico demostrado para Screen.
- `security.Screens` tiene PK `Id`, FK `ApplicationId`, y unicidad `(ApplicationId, Code)` (`DataBase/security.Screens.Table.sql:6–25`). La unicidad de Code impide duplicados de catálogo por aplicación, pero no vincula un reintento a su solicitud original ni permite devolver el resultado de una respuesta perdida. `Route` solo tiene índice no único. `RoleScreens` relaciona roles y pantallas; no conserva request/operación (`security.RoleScreens.Table.sql:6–25`).

## Conclusión y mecanismo compatible

No existe almacenamiento actualmente demostrado que permita distinguir un replay de alta Screen del conflicto normal por Code, reobtener el `ScreenId` confirmado por `creationRequestId`, o consultar/cancelar una operación Screen después de perder la respuesta. La clave única de `security.Screens` es una regla de catálogo, no idempotencia por solicitud.

El camino compatible es reutilizar el patrón guiado existente únicamente tras decidir explícitamente si Screen comparte `guided-conversation` y sus reglas de expiración/cancelación. En cualquiera de los caminos se requiere ampliar esquema/contrato: admitir el flow Screen si se usa el lifecycle compartido y persistir una operación durable Screen asociada a operador, aplicación de sesión, aplicación destino, conversation/view, `creationRequestId`, `operationId`, estado/revisión, request de acción y `ResultScreenId`. Un índice/constraint de idempotencia debe usar el alcance de actor+app de sesión+app destino+flow+request key, con replay que devuelva el resultado guardado. STATUS debe consultar esa tupla autenticada; Cancel debe usar su clave propia y conservar un tombstone correlacionable cuando la conversación se descarte. La exacta tabla compartida/nueva, los estados terminales y si Screen hereda TTL/Cancel de Application son decisión de producto/Coordinator; Development no los fija aquí.

T006 sigue `BLOCKED` para implementación hasta que el proveedor/API/SQL y el contrato Screen definan ese alcance. T004 permanece bloqueada por separado: no se infiere permiso de FARO_ADMIN ni de membresía. No se cambió código, esquema, grants ni SDD.

## Fuentes y hashes SHA-256

- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql` — `3661B0256C53C6859B6BF5244BAB83F13EE3E96FF3ED050A5AAA363DABBFD06F` (solo DDL de tablas usado arriba).
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql` — `A605043643A2B282610E6BB9661E71D46EBF584F1599CA8CBD882667CB011E89` (solo DDL de tablas usado arriba).
- `D:/Proyectos/API_dev/DataBase/security.Screens.Table.sql` — `07E5D497CECA47C4D0DD7CC1631885B6C0541C4D588B3716E214D866A9FDB051`.
- `D:/Proyectos/API_dev/DataBase/security.RoleScreens.Table.sql` — `ED88042A176590E5E25F7F6B1D06E1077990E1301EB842E59DFFDC59017FD090`.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs` — `98B73B7EA883DBE8038601CA999B3A4B2A3562A52C7C8DA58ADADFC94BE5E0ED`.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs` — `B6CD92CED5741B8D2CF0F298219479ABF1C6E845F136A6041083375CC08156FE`.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs` — `8283594072A2C324CE8F18DDD8ECC0ED79339829B7C812904526FA968459A3D9`.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ApplicationRegistrationContracts.cs` — `BBA579555621CB5147C56913940B51688DA2383BC1DAB56451D094843A7B91BE`.

## Nota de delimitación de lectura

Una búsqueda inicial amplia produjo fragmentos coincidentes de texto de los archivos SPEC009 que también contienen SP. Al advertirlo, no usé esos fragmentos como evidencia ni continué buscando dentro de cuerpos de SP. Las conclusiones aquí citadas se basan en las secciones DDL de tablas anteriores a la declaración de procedimientos, el C# de contratos/controladores/repositorio y los DDL de `security.Screens`/`RoleScreens`.
