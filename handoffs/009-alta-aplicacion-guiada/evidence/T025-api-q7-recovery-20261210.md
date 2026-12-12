# T025 API Q7 — reconciliación de resultados

Fecha: 2026-12-10 (America/Mexico_City)

## Cambios focales

- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs`: si `Cancel` recibe SQL 1205, vuelve a invocar el SP una sola vez con el mismo `userId`, `appId`, `conversationId` y `CancelRequestId`. El contrato idempotente del SP recupera el resultado durable: `ALREADY_COMMITTED` se conserva como HTTP 409; si el reintento falla, se usa el mapeo SQL existente. No se agrega un bucle ni se borra historial desde el controller.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs`: `CONFIRM` con SQL 51703, 1205 o 1222 ahora devuelve HTTP 503 `OPERATION_UNKNOWN`, antes del mapeo genérico. Las demás acciones y errores conservan su manejo actual.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec009ApplicationRegistrationContractTests.cs`: se añadieron dos aserciones fuente/modelo para el replay de la misma clave en Cancel y el mapeo `OPERATION_UNKNOWN` de Confirm Company.

## Verificación

Comando: `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --spec009-contract D:\Proyectos\API_dev`.

Resultado: compilación exit 0; `SPEC009 application registration contract: 40 passed, 0 failed`. Runner source/model-only; no abrió conexiones SQL ni HTTP. Durante la primera compilación se detectó y corrigió el tipo nested `ApplicationRegistrationRepository.GuidedConversationCancelRow`; la compilación final pasó. Permanecen avisos NU1902/NU1903 existentes de SixLabors.ImageSharp 3.1.12 y warnings de nulabilidad/obsolescencia; no se actualizaron dependencias.

La seguridad del replay con la misma clave también tiene evidencia SQL previa, sin repetirla en este encargo: `T025-cancellation-negative-idempotence-output.txt` muestra `repeat_cancel_is_idempotent|PASS|same request returns prior result` y resultado final PASS; el reporte de la suite serial indica 7/7 casos. Esto prueba idempotencia del SP, no el nuevo manejo HTTP del controller.

## Límites pendientes

- No se ejecutó una prueba de integración de la carrera HTTP ni se llamó al servicio DEV. La evidencia previa de la carrera T025 fue directa contra el SP, con Confirm committed y Cancel 1205; no valida este nuevo mapeo del controller.
- `STATUS` terminal de Application todavía puede responder desde el tombstone sin poder demostrar que el `OperationId` recibido corresponde al flujo borrado. El registro durable de cancelación no persiste OperationId; la rama SQL de Company también valida primero View/Operation y no recupera CANCELLED después de su borrado. Resolver esos vínculos requiere un contrato/persistencia de tombstone que almacene y valide la identidad de operación, fuera de este cambio API-only/no-SQL. Mantener el estado de esas rutas como pendiente.
- No se cambió SQL/SP/esquema, configuración, permisos, API publicada, Web, despliegue, smoke, QA ni fixtures.

## SHA-256 de fuentes finales

- `GuidedConversationController.cs`: `B6CD92CED5741B8D2CF0F298219479ABF1C6E845F136A6041083375CC08156FE`
- `RagMarVirtualCompanyRegistration.cs`: `CC95482470C0FA8F295036DBC7BBD1892FD3417CA8EE9A951A58DC4689A843D8`
- `Spec009ApplicationRegistrationContractTests.cs`: `D0B1722BE4EF72159DE54255B4341A9BBA7E0BCF587DAD8EFA18145B907DE648`
