# T033-R — revisión estática de apertura, SQL y conexión

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Alcance:** inspección local de código y comparación con evidencia DEV existente; sin endpoints, SQL, logs, Docker, despliegue, migraciones ni cambios de configuración.

## Rastro de apertura

En D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs:

- Líneas 12–16 declaran ruta api/RAG-MarVirtual/guided-conversation/v1, política RagMarVirtualAccessPolicy y controlador.
- Líneas 34–48 validan que no haya query string, que FlowKind esté registrado y CreationRequestId no sea vacío; TryGetOperator obtiene identidad y applicationId de claims (líneas 83–89). Luego delega a OpenGuidedConversationAsync y traduce SqlException.
- Líneas 67–80 mapean números SQL conocidos; para cualquier otro se retorna 503 LIFECYCLE_UNAVAILABLE y se registra solo SqlErrorNumber.

En D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs:

- Líneas 11–15 el repository selecciona primero configuration[Sql:ConnectionString], después GetConnectionString(DefaultConnection); si no hay ninguna, falla con InvalidOperationException.
- Líneas 32–40 envían los parámetros Dapper por nombre a MARVIRTUAL.Chat_GuidedConversationLifecycle, con tipo de comando stored procedure: Action=OPEN, OperatorUserId, OperatorApplicationId, FlowKind, CreationRequestId.
- Program.cs línea 13 crea el host con WebApplication.CreateBuilder(args); línea 83 registra el repository scoped. No hay una selección explícita de servidor/principal en esos fragmentos.

## Comparación del contrato de parámetros

La migración fuente D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql, líneas 43–50, declara en orden:

| Parámetro SP | Tipo/nullability fuente | Envío OPEN desde repository |
| --- | --- | --- |
| @Action | VARCHAR(12), requerido | Action, OPEN |
| @OperatorUserId | UNIQUEIDENTIFIER, requerido | OperatorUserId, Guid desde claim |
| @OperatorApplicationId | UNIQUEIDENTIFIER, requerido | OperatorApplicationId, Guid desde claim |
| @FlowKind | VARCHAR(40)=NULL | FlowKind, string de request validado |
| @CreationRequestId | UNIQUEIDENTIFIER=NULL | CreationRequestId, Guid de request |
| @ConversationId | UNIQUEIDENTIFIER=NULL | No aplica a OPEN; argumento de CANCEL |
| @CancelRequestId | UNIQUEIDENTIFIER=NULL | No aplica a OPEN; argumento de CANCEL |

Los nombres y el uso para OPEN coinciden con la firma fuente. La evidencia previa de evidence/T033-fixture/spec009-procedure-diff-readonly.log y evidence/T033-runtime-diagnosis-20261209.md describe solo literales de mensajes con codificación incorrecta como diferencia de cuerpo, y registra que no observó diferencias de parámetros, ramas u operaciones. No se repitió el cotejo contra el módulo vivo. El reporte guardado no incluye la metadata SQL cruda de tipos/nullability del objeto DEV; esa dimensión no es verificable de manera independiente con la evidencia retenida.

## Conexión efectiva y límites

El source permite identificar la precedencia lógica (Sql:ConnectionString antes que ConnectionStrings:DefaultConnection), pero no el valor seleccionado en el proceso DEV, el proveedor ganador ni la identidad SQL usada. No se inspeccionaron archivos de configuración, SECRET, perfiles, variables, contenedor o logs. La conversión genérica de excepciones SQL no permite distinguir contrato, conectividad o permisos sin el número SQL saneado del request correlacionado o la identidad/destino efectivos.

**Conclusión:** no hay discrepancia estática comprobable que explique el 503. Se mantiene T033 PARTIAL/BLOCKED; el dato pendiente único para Coordinator/propietario DEV es confirmar el principal y destino efectivos (sin credenciales) o aportar el número SQL saneado del request previo. No repetir open hasta resolver ese gate.

## Identidad de fuentes

SHA-256 observados durante la inspección local:

- Program.cs: 1F83AE3750F1EF1B9CAB163CAA0EA1BB334B069976B05016F05A33F09C955A17
- GuidedConversationController.cs: 292C6843C32FA6C40CFC68F6F4693C9A8BB20F5291B8647891E304C1460E6CA7
- ApplicationRegistrationRepository.cs: 2A5644A9F84DC4FDA94A37280B8BC25C318D0144F00BF3E400815D02784779BC
- 001_GuidedConversationLifecycle.sql fuente: 67017ED7E205291D642821D4ADDB1761FF227B3AEE669B20BA693CCC35885DC5

No se generaron hashes nuevos de fuentes DEV; se referencian exclusivamente los ya conservados en la evidencia T033 previa.
