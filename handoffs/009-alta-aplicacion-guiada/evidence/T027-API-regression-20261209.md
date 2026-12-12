# Evidencia Development — T027 regresiones API

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Rol:** Development  
**Destino:** fuente Windows `D:\Proyectos\API_dev`; sin preparación de paquete ni despliegue.  
**Alcance:** build de API y pruebas locales contractuales/offline de SPEC009 y regresiones seleccionadas Faro/HINEBA. No se ejecutó API, SQL, smoke ni QA.

## Ejecuciones

| Comando | Resultado |
|---|---|
| `dotnet build Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false` | `PASS` · 0 errores; 6 advertencias NU1902/NU1903 conocidas de `SixLabors.ImageSharp` 3.1.12. |
| `dotnet build Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false` | `PASS` · 0 errores; las mismas 6 advertencias propagadas del proyecto API. |
| `dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --spec009-contract D:\Proyectos\API_dev` | `PASS` · 25 verificaciones de request/model/source. El runner declara: sin llamadas SQL/API. |
| `dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --spec008-company-capture-contract D:\Proyectos\API_dev` | `PASS` · 44 verificaciones offline de contrato Company. Sin llamadas SQL/API. |
| `dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --filter RAG-MarVirtual` | `PASS` · 2 pruebas de autorización Faro/RAG-MarVirtual. |
| `dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --filter Multiapp` | `PASS` · 5 pruebas HTTP en memoria de autenticación multiaplicación. |
| `dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --filter HINEBA` | `PASS` · 4 pruebas contractuales filtradas de HINEBA. |
| `dotnet Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --filter 'Login overlaps independent reads'` | `PASS` · 1 prueba de compuerta de lecturas/autorización de login. |

Total seleccionado: **81 verificaciones PASS** (25 + 44 + 2 + 5 + 4 + 1). Los tests usan contratos, políticas y harnesses in-memory; no acreditan endpoints desplegados ni efectos SQL.

## Hash de la candidata fuente compilada

No hay commit de API porque `D:\Proyectos\API_dev` no tiene Git verificable. Esta fuente se identifica por los hashes siguientes; los dos DLL se generaron con los builds de esta ejecución.

| Archivo | SHA-256 |
|---|---|
| `Mantarraya.Auth.Api/Program.cs` | `1F83AE3750F1EF1B9CAB163CAA0EA1BB334B069976B05016F05A33F09C955A17` |
| `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs` | `E1DEBA5B0AA56D421AD711F42F375A3DD71CE51D69B254E5FD083597DDA46CD9` |
| `Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs` | `292C6843C32FA6C40CFC68F6F4693C9A8BB20F5291B8647891E304C1460E6CA7` |
| `Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs` | `2A5644A9F84DC4FDA94A37280B8BC25C318D0144F00BF3E400815D02784779BC` |
| `Mantarraya.Auth.Api/Models/RagMarVirtual/ApplicationRegistrationContracts.cs` | `98F3EB05CE26FCD7CA5BF01120CD3ECE18D04CD26CC86CBDFF916E4512049155` |
| `DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql` | `67017ED7E205291D642821D4ADDB1761FF227B3AEE669B20BA693CCC35885DC5` |
| `DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql` | `56BE49B7D55B2362507056C2CA68CE796AA957B42472BC0E0276954834674E59` |
| `Mantarraya.Auth.Api.Tests/Program.cs` | `422A29D8272D18CC071AC1C52E54B34E24C7401368EDE87913B2927B4B95CC08` |
| `Mantarraya.Auth.Api.Tests/Spec009ApplicationRegistrationContractTests.cs` | `51FBA608E2B03D20455972D47CA6EFC8A37E733954AFDC4C5F9C67FB2BF1C826` |
| `Mantarraya.Auth.Api/bin/Debug/net8.0/Mantarraya.Auth.Api.dll` | `FAF8754E3289D3BE29D6BF874B15BB7FD4F7B282D8C62AF23653E63034422FEE` |
| `Mantarraya.Auth.Api.Tests/bin/Debug/net8.0/Mantarraya.Auth.Api.Tests.dll` | `4A76340E3ED43A09DD705F91F70FDD62CE66709AD00ED21ED46B1AF2F8FEFCAA` |

## Límites

- Los filtros `RagMarVirtual` y `MultiApplicationAuth` no coincidieron con los nombres de test y devolvieron 0; se corrigieron a `RAG-MarVirtual` y `Multiapp`, que sí ejecutaron 2 y 5 pruebas. No se cuentan los filtros vacíos como pruebas.
- Esta ejecución no inicia la API. No verifica autorización HTTP viva, llamadas Dapper/SQL, migraciones, transacciones/concurrencia de Code, fixture/persistencia, ni integración Web/API.
- No se ejecutó la suite completa de API; las suites disponibles y seleccionadas cubren el cambio y regresiones contractuales relevantes, no todos los módulos HINEBA/Faro.
- No se empaquetó ni desplegó. No hubo commit/push.
