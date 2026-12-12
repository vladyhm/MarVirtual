# SPEC 007 — consulta de compañía por código

Fecha: 2026-12-07 (America/Mexico_City)  
Responsable: Development  
Estado: fix técnico local preparado; sin llamadas a DEV/SQL ni activación de paquete.

## Diagnóstico

El resultado comunicado desde la candidata 751 para `busca la compañía <código>` (“¿Qué consulta de accesos quieres realizar?”) corresponde a interpretación de intención. `ResolveDeterministicIntent` no tenía una ruta para la búsqueda puntual de compañía. La ruta Company → Applications ejecuta `Chat_ExploreAccess`, que responde relaciones, por lo que no es la fuente apropiada para confirmar una compañía sin vínculos.

La fuente autorizada ya disponible para lectura puntual es `MARVIRTUAL.Chat_ListEntities` con `EntityType='COMPANY'`. En `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql` el procedimiento aplica `Chat_AssertFaroAdmin` y selecciona directamente de `security.GeneralCompanies WHERE IsActive=1`; no une `CompanyApplications`. El repositorio existente invoca ese procedimiento mediante `ListEntitiesAsync`. El ajuste reutiliza esa ruta y el control de autorización existente; no agrega endpoint, procedimiento, escritura ni permiso.

## Cambio

- `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`: resuelve `busca/buscar/encuentra/encontrar la compañía/empresa <código>` como consulta del catálogo global de compañías. Extrae el código del texto original, conserva acentos, mayúsculas/minúsculas, espacios interiores y puntuación, recorta solo U+0020 de los extremos y valida el máximo de 50 unidades UTF-16. La igualdad local ignora mayúsculas, pero distingue acentos, conforme a CI_AS.
- En la rama existente de catálogo, filtra por igualdad de `LeftCode` sin distinguir mayúsculas/minúsculas antes de proyectar resultados. Así, un código inexistente produce el estado vacío normal y un código existente no depende de asignaciones de aplicaciones.
- La gramática contextual acepta el typo literal `busca los ususarios` solo cuando hay contexto vigente `APPLICATION_USER`, dirección aplicación→usuarios y `ApplicationQuery` no vacío. Devuelve la misma relación filtrada, sin resolver a catálogo global. Contexto ausente o expirado produce ninguna intención para ese typo.
- `Mantarraya.Auth.Api.Tests/Spec006SelectablePresentationTests.cs`: pruebas sintéticas de resolución/filtro exactos, compañía sin vínculo (`RightCode=null`), código sin coincidencia, comando de alta no capturado, `_CA` distinto de `_CÁ`, Unicode/espacios interiores/puntuación, máximo UTF-16 y seguimiento del typo dentro de APP_A sin contexto global ni tras expirar.

Frase canónica: **«Busca la compañía <código exacto>»**. Se aceptan también `buscar`, `encuentra` y `encontrar`, y los nombres «compañía» o «empresa».

## Verificación realizada

- `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter "SPEC007"` — PASS, 7/7.
- `dotnet run --no-build --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter "SPEC006"` — PASS, 91/91.
- La compilación emitió advertencias preexistentes NU1902/NU1903 de ImageSharp y advertencias de nulabilidad/obsolescencia; no impidieron la compilación ni los resultados PASS.
- No se consultó SQL, no se llamó a DEV, no se alteró fixture ni se cambió la candidata activa 751.

## Integridad y límites

- SHA-256 `RagMarVirtualController.cs`: `EDF4CBE3D7CC3EBF39FECCAD5BF0404847ACCB50B4280B578FE057EA2368BACD`.
- SHA-256 `Spec006SelectablePresentationTests.cs`: `A2084F0070425C7D7030616F7B675F91546839219723B858199718A63DDD0FDB`.
- API_dev no presenta un repositorio Git detectable (`git rev-parse` informó que la ruta no pertenece a un repositorio); no se atribuye rama/HEAD.
- El caso IAB fue reportado por Coordinator y no se reprodujo contra DEV. El resultado de este trabajo es una corrección de fuente verificada con pruebas sintéticas; falta revisar el diff y preparar una nueva candidata inactiva. No habilita envío/despliegue.
- El literal `busca los ususarios` no se ejecutó contra DEV. La prueba sintética acredita que con contexto APP_A se convierte en seguimiento filtrado; sin contexto o vencido no produce intención. Se conserva el límite de interpretación contextual y no se anuncia observación de runtime.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar el diff y el contrato del filtro por código y typo contextual; integrar ambos cambios junto con el ajuste de alias ya pendiente | Coordinator | Fix local pasa 98 pruebas focales acumuladas (7 SPEC007 + 91 SPEC006); no activado | Revisar los hashes finales de este handoff y decidir el paquete candidato inactivo que incorpore los cambios; no enviar mientras siga vivo/reset pendiente el fixture 751 |
| Validar la frase canónica en la nueva candidata y verificar una compañía sintética sin aplicaciones asignadas | Tester | Pendiente de paquete aprobado y fixture controlado | Ejecutar desde IAB después de que Coordinator libere candidata y datos; registrar respuesta y mantener pruebas de escritura fuera de este caso de consulta |
