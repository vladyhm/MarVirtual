# T037 — revisión estática de búsqueda Aplicaciones por Compañía

Fecha: 2026-12-12 · America/Mexico_City

La consulta «Busca las aplicaciones de Transportes El Minero» usa la relación existente `COMPANY_APPLICATION`. El parser `TryResolveCompanyApplicationsQuestion` tenía el verbo `dame/muestra/muéstrame/lista/trae`, pero no `busca`; T037 agregó `busca(?:r)?` y la prueba determinista confirma `RelationCode=COMPANY_APPLICATION`, `DirectionCode=LEFT_TO_RIGHT`, `CompanyQuery=transportes el minero`, `ApplicationQuery=null`.

En el flujo estático, el resolver determinista precede al clasificador. La consulta se ejecuta por `RagMarVirtualRepository.ExploreAsync()` con `MARVIRTUAL.Chat_ExploreAccess` y parámetros que incluyen el filtro `CompanyQuery`. Cuando se reciben cero filas, la presentación API crea un resultado `empty`. Angular renderiza `presentation.items/groups` con plantilla genérica; no hay filtro local de catálogo que explique la respuesta vacía.

Esto demuestra que el parser ya reconoce la frase y conserva el filtro; no prueba que la compañía exista, esté activa o tenga aplicaciones habilitadas. La captura/listado de tarjetas en la pantalla es una presentación separada y no acredita por sí sola la salida del SP para ese filtro exacto. No se consultó `/chat` otra vez, porque persiste el transcript y no hay cleanup exacto aprobado; tampoco se consultó SQL ni se modificaron datos.

Prueba combinada focal: `dotnet run --no-restore --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter 'SPEC005 Faro screens'` — exit 0, 1/1 PASS. Build API exit 0. Paquete combinado T034/T035/T037 SHA-256 `21FDC85077C78568D980C434CD912105335F18FB1068E6DAF0C56054755AC3F6`; envío DEV y `Estado` se registran en `DEV_REPORT.md`.
