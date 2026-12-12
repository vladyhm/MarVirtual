# SPEC 007 — preservación de filtros en seguimiento typo

Fecha: 2026-12-08 (America/Mexico_City)  
Responsable: Development  
Estado: corrección local probada; no incluida en B55, no empaquetada ni enviada.

## Fuente y decisión

La consulta conserva el contexto solo si la relación vigente es `APPLICATION_USER`, dirección `LEFT_TO_RIGHT`, la aplicación está definida y el contexto sigue vigente. El intento «busca los ususarios» produce un listado filtrado y copia tanto `SubjectQuery` como `ApplicationQuery`.

Fuente SQL inspeccionada sin conexión: `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/011_Q023_Chat68QueryContracts.sql`. La rama `APPLICATION_USER` aplica `@a` (código/nombre de aplicación) y `@p` (nombre, usuario o correo de destino). No consume `@CompanyQuery`. Por ello, si el contexto trae `CompanyQuery`, el resolver responde con aclaración y no ejecuta una búsqueda que pudiera ignorar ese filtro. Contexto ausente o vencido también aclara; no genera catálogo global.

No se modificó SP, repositorio de datos ni policy.

## Pruebas

- `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter "SPEC007 typo user follow-up"` — PASS 1/1. Incluye parámetros de repositorio y fila sintética para usuario APP_A con `SubjectQuery` activo; prueba contexto `CompanyQuery` no soportado, expirado y ausencia de contexto, todos fail-closed.
- `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter "SPEC007"` — PASS 7/7. Se ajustó la pareja histórica/canónica para exigir aclaración segura al typo sin contexto.
- No hubo llamadas a DEV/SQL, fixture, navegador, login, `Preparar` ni `Enviar`.

## Integridad y estado de despliegue

- API source `RagMarVirtualController.cs`: SHA-256 `603F679BBFB0C941C4713150A5644B20042CE3ED9D7A36DCD2E73A819C04BE2E`.
- Unit tests `Spec006SelectablePresentationTests.cs`: SHA-256 `100E938BCF483300DE37BF58584D7107E0A3EC22B349EFCB089610D4F4F23DC4`.
- Regresión typo `RagMarVirtualExplorerTests.cs`: SHA-256 `AA5882322E73C01E36A96B489E0635A0C0863A0DCE65F12660818B975C7E05B3`.
- La candidata B55 activa no contiene este cambio posterior: sus fuentes se congelaron en el hash de controlador `EDF4CBE3D7CC3EBF39FECCAD5BF0404847ACCB50B4280B578FE057EA2368BACD`. No se sustituyó el paquete ya enviado.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar el delta de preservación de filtros | Coordinator | B55 permanece desplegada; esta corrección está solo en la fuente Windows y pasa 7/7 SPEC007 | Aprobar su inclusión en un paquete nuevo si se desea corregir el follow-up typo antes de ampliar QA; no reutilizar el SHA B55 |
| Probar la frase typo con contexto APP_A | Tester / Coordinator | No ejecutar contra DEV hasta que Coordinator confirme paquete que contiene el fix y libere contexto sintético | Probar solo la consulta contextual; evitar listado global y no cambiar datos |
