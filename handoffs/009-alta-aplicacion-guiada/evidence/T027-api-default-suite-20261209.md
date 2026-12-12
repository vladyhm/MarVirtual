# Evidencia Development — T027 suite API predeterminada

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Rol:** Development  
**Alcance:** inspección de seguridad del runner y suite offline predeterminada. Sin SQL, API externa, fixtures, smoke, QA, empaquetado ni despliegue.

## Auditoría previa del runner

Se inspeccionaron los 778 renglones de `Mantarraya.Auth.Api.Tests/Program.cs`, su tabla `tests` y las clases registradas mediante `tests.AddRange(...All)`.

- Sin argumentos, el programa solo construye y ejecuta el listado predeterminado de acciones de prueba; las ramas SQL/API externa/Azure/deploy requieren argumentos explícitos. Ejemplos: `--spec018-local-sql`, `--spec021-catalog-search-local-sql`, `--spec012-remote-smoke`, `--azure-smoke`, `--auth-real-http`, `--performance-real-history` y `--spec012-deploy-api-test`.
- La búsqueda de conexiones confirma que ninguna clase registrada por defecto abre `SqlConnection`/`SqlCommand`. Los contract checks leen fuentes locales. Los proveedores HTTP usan `HttpMessageHandler` sintéticos; las suites de endpoint levantan Kestrel únicamente en `http://127.0.0.1:0` con datos/repositorios de prueba.
- La escritura/eliminación de archivo del modo SPEC019 está dentro de la rama explícita `--spec019-local-sql`; no se ejecuta sin argumentos.
- Por esta auditoría, el modo predeterminado se consideró seguro para ejecutar sin API remota, SQL o cambios persistentes. Sí usa sockets loopback efímeros para pruebas locales.

## Ejecución

Comando desde `D:\Proyectos\API_dev`, directo al DLL compilado, sin `dotnet run` ni MSBuild:

```powershell
dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll
```

**Resultado:** `PARTIAL` — **312 PASS / 12 FAIL** (324 casos ejecutados; exit code `1`). Salida íntegra: [`T027-api-default-suite-20261209.log`](T027-api-default-suite-20261209.log), SHA-256 `6B9E655A059314F0E25A25319CC633E22A5EA7CCDAF3599EE6C5AEB9D61E0A6D`.

Los 12 FAIL son `FileNotFoundException` de fuentes SPEC fuera de API: el harness construye rutas bajo `D:\Proyectos\specs\...` y `D:\Proyectos\Database\Scripts\...`; en este workspace esas fuentes están bajo `D:\Proyectos\MarVirtualPlatform\specs\...` (el layout asumido por el runner no coincide con la ubicación efectiva). No son fallas de compilación ni hubo conexión remota. Las otras 312 pruebas terminaron PASS.

| Artefacto | SHA-256 |
|---|---|
| `Mantarraya.Auth.Api.Tests/Program.cs` | `422A29D8272D18CC071AC1C52E54B34E24C740136E8DE87913B2927B4B95CC08` |
| `Mantarraya.Auth.Api.Tests/bin/Debug/net8.0/Mantarraya.Auth.Api.Tests.dll` | `4A76340E3ED43A09DD705F91F70FDD62CE66709AD00ED21ED46B1AF2F8FEFCAA` |

## Limitaciones

- No se corrigió el descubrimiento de rutas porque esta tarea prohíbe cambios de código; se conservan los 12 FAIL del resultado.
- La suite predeterminada no contiene el modo `--spec009-contract`; su resultado focal vigente de 25/25 está separado en `evidence/T015-DEV-tests-20261209.md`.
- Sin API live/SQL/fixtures, la carrera real por Code y otros criterios integrados siguen sin ejecutarse. T027 permanece `PARTIAL` y no habilita `READY_FOR_QA`.
