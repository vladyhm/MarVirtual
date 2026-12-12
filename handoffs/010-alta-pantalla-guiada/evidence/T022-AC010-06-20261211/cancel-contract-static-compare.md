# T022 — cotejo estático del contrato Cancel API/Angular

Fecha: 2026-12-11 · America/Mexico_City. Solo lectura de las fuentes locales; sin runtime, API, navegador, SQL ni cambios.

## Request

API `ScreenRegistrationCancelRequest` recibe `ConversationId`, `ViewId`, `OperationId` como `Guid` no nullable; `HasValidShape()` rechaza GUID vacíos y propiedades extra (`API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ScreenRegistrationContracts.cs:53-56`). Angular `ScreenRegistrationApiService.cancel()` envía exactamente esos tres campos desde el snapshot como strings (`MarVirtualWeb/src/app/features/access-admin/services/screen-registration-api.service.ts:52-57`). No se observa diferencia de nombres/contenido del request.

## Response 200 CANCELLED

API enruta `CANCELLED` por `Ok(snapshot)` (`RagMarVirtualScreenRegistrationController.cs:125-135`). El `ToSnapshot` construye el contrato versionado con: `Version:int`; IDs `Guid?`; `Revision:int?`; `Status:string?`; `CurrentStep:string?`; `TargetApplicationId:Guid?`; `Code/Route/Title:string?`; `SortOrder/ResultScreenId:int?`; `CanConfirm:bool`; `Message:string` (`ScreenRegistrationContracts.cs:59-62`, controller `:137-165`). `CancelAsync` vuelve a llenar solo `OperationId`, `ConversationId` y `ViewId` desde el request validado; deja `Revision`, `CurrentStep` y otros valores como los retornó SQL (`ScreenRegistrationRepository.cs:71-83`).

Angular representa todos los nombres en camelCase; acepta `version===1`, GUIDs string canónicos, enteros seguros, estado de la unión `PENDING|COMMITTED|CANCELLED|EXPIRED`, paso de la unión definida y tipos boolean/string para `canConfirm`/`message`. Exige presentes y no nulos `conversationId`, `viewId`, `operationId`, `revision`, `status` y `currentStep`; requiere también que claves nullable (`targetApplicationId`, `code`, `route`, `title`, `sortOrder`, `resultScreenId`) estén presentes explícitamente como valor o `null`, no omitidas (`screen-registration.models.ts:5-20,35-52`). El servicio rechaza cualquier snapshot no parseable con `SCREEN_REGISTRATION_RESPONSE_INVALID` (`screen-registration-api.service.ts:68-73`).

## Diferencias potenciales

1. API declara `Revision`, `Status`, `CurrentStep` y los tres GUIDs nullable en el DTO. `CancelAsync` garantiza los GUIDs al copiar el request, pero no garantiza estáticamente `Revision` ni `CurrentStep`; depende de la fila SP. Angular exige esos valores presentes y válidos. Un `200/CANCELLED` con cualquiera nulo/omitido haría que el parseo falle y el flujo cliente pudiera devolver `BLOCKED`; esto es una incompatibilidad potencial de nulabilidad, no prueba de lo que respondió el DEV observado.
2. Los campos nullable del resto del snapshot no están anotados `JsonIgnore(WhenWritingNull)` en el DTO consultado y `AddControllers()` no muestra configuración JSON especial en `Program.cs:18`; por fuente no se observa una omisión intencional de esos campos. El wire casing esperado es camelCase de ASP.NET Web defaults y coincide con Angular.
3. API `Status` y `CurrentStep` son strings abiertos; Angular los restringe a uniones cerradas. Para valores `CANCELLED` y los pasos enumerados, no hay diferencia nominal visible; valor desconocido fallaría el parser.
4. Para `EXPIRED`, el controller devuelve HTTP 409 `ScreenRegistrationApiError` con el snapshot anidado en `Snapshot` (`RagMarVirtualScreenRegistrationController.cs:125-135`). Angular `ScreenRegistrationApiService.snapshot()` parsea directamente el objeto recibido y no extrae `HttpErrorResponse.error.snapshot` (`screen-registration-api.service.ts:68-73`); por tanto el branch `EXPIRED` de `ScreenRegistrationFlow.cancel()` (`screen-registration-flow.ts:131-134`) no puede consumir esa respuesta en su forma actual. Este edge no ocurrió en la observación T022, que recibió 200/CANCELLED.

La respuesta HTTP del intento T022 conservó solo status 200, `status=CANCELLED` y coincidencia del OperationId, no el snapshot saneado completo ni el resultado del parser. La identidad del runtime API tampoco está observada. Por eso el cotejo no atribuye el panel abierto a esta diferencia.

## Fuentes y SHA-256

- API contracts: `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ScreenRegistrationContracts.cs` — `C82B4B38D9764955EC38FF89063B7CBD68C591CF782C1CD4CD1377C5A90042CB`.
- API controller: `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualScreenRegistrationController.cs` — `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D`.
- API repository: `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/ScreenRegistrationRepository.cs` — `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6`.
- API startup JSON/Controllers setup: `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Program.cs` — `8094BA261615DBF5E9FC41F5B10FE4EE5DCBF4BB241EA60476065963048C47EE`.
- Angular API service: `MarVirtualWeb/src/app/features/access-admin/services/screen-registration-api.service.ts` — `B82C24D024571B5E44CDD812A9448F1EB348A86F56D888BEA9E6B236EB3300A8`.
- Angular parser/model: `MarVirtualWeb/src/app/features/access-admin/models/screen-registration.models.ts` — `3F0A6E9BE8C3AFCD6CD91AE71DD9BEE6442B582D6628C04FC22D114FBF52D51A`.
