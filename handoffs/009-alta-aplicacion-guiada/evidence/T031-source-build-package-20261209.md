# T031 — fuentes revisadas, pruebas y paquete congelado

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado T031:** `PASS` para comparación, build/regresión API, SQL preflight, staging y paquete. La regresión Angular queda `NOT_RUN/BLOCKED` por límite del runner local; no bloquea el paquete API T031, pero conserva pendiente la comprobación de cliente/smoke T028/T033.  
**Destinos:** código oficial Windows `D:\Proyectos\API_dev`; fuente compartida `D:\Proyectos\Hineba`; paquete preparado para el servicio DEV autorizado `mantarraya-dev`. Producción, Azure/configuración privada, SQL de negocio, commit y push excluidos.

## Referencia activa y comparación

- Se usó el runbook `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md`, acción `Traer`, que detectó la Mac activa `192.168.3.182` por el túnel existente.
- Snapshot nuevo, separado: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-20261209-181129\Mantarraya-Mac-20261209-181129.tar.gz`; SHA-256 `CE7D08751F5D7A49EF06B076C9C5A18C78DE9ED06727968141968A5D19B5AFA7`; 204800 bytes y 151 entradas del tar. Extracción solo a `referencia-mac`; no se alteraron `API_dev` ni `Codigo-Mac`.
- API_dev no tiene raíz Git verificable (`git rev-parse`: `fatal: not a git repository`); su identidad queda registrada por hashes de fuente/paquete. Hineba: raíz Git `D:/Proyectos/Hineba`, rama `codex/spec-017-close`, HEAD `631fe90572a4427fdb19dbf293036fd17c74b2e1`; `Shared/Hineba.AlphaInventory` no reportó cambios locales.
- Inventario comparado con exclusión de `bin/obj`, `.git`, `.vs`, `.secrets`, configuración local y credenciales: Auth local contenía el único `Program.cs` modificado frente a Mac y cuatro fuentes SPEC009 nuevas; no hubo archivos Mac-only. Utilerias: 6/6 archivos idénticos. AlphaInventory: 2/2 idénticos. Se excluyeron por directorio siete archivos de perfiles Azure/ServiceDependencies sin abrir su contenido.
- Las cuatro fuentes SPEC009 nuevas son `GuidedConversationController.cs`, `RagMarVirtualApplicationRegistration.cs`, `ApplicationRegistrationRepository.cs` y `ApplicationRegistrationContracts.cs`. SHA-256: `292C6843C32FA6C40CFC68F6F4693C9A8BB20F5291B8647891E304C1460E6CA7`, `E1DEBA5B0AA56D421AD711F42F375A3DD71CE51D69B254E5FD083597DDA46CD9`, `2A5644A9F84DC4FDA94A37280B8BC25C318D0144F00BF3E400815D02784779BC`, `98F3EB05CE26FCD7CA5BF01120CD3ECE18D04CD26CC86CBDFF916E4512049155`. `Program.cs` local SHA-256 `1F83AE3750F1EF1B9CAB163CAA0EA1BB334B069976B05016F05A33F09C955A17`; snapshot `8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424`; delta solo registra DI del repositorio ApplicationRegistration.

## Build y regresiones

| Comando | Resultado |
|---|---|
| `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --configuration Debug --no-restore` | PASS, 0 errores; produjo Auth API y runner de pruebas. |
| `dotnet build D:\Proyectos\Hineba\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj --configuration Debug --no-restore` | PASS, 0 advertencias y 0 errores. |
| `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll` | PASS, 324/324; exit 0. |
| `dotnet ...\Mantarraya.Auth.Api.Tests.dll --spec009-contract D:\Proyectos\API_dev` | PASS, 25/25, 0 fallos; lectura de fuentes/modelos, sin SQL/API. |
| `npm test -- --watch=false --include='src/app/features/access-admin/**/*.spec.ts'` | Bundle compiló; el proceso Vitest abortó antes de reportar casos por `Zone Allocation failed - process out of memory`. |
| Vitest directo focal con `--maxWorkers=1 --no-file-parallelism` | 0 tests ejecutados: fuera del harness Angular falló JIT de `BrowserXhr` porque `@angular/compiler` no estaba disponible. No es PASS. |

Build Auth reportó seis advertencias existentes por `SixLabors.ImageSharp` 3.1.12: `NU1902` GHSA-gwg2-r3hj-4w44 y GHSA-wmxv-xphr-5c9g; `NU1903` GHSA-j3p4-wp97-rph4, GHSA-j9gm-c75j-xc9q, GHSA-jjfr-hcj7-qf5w y GHSA-v76p-62qx-wwq2. El `Mantarraya.Auth.Api.csproj` local y el del snapshot activo son idénticos; no se cambió ni actualizó la dependencia. DLL Auth: Assembly/FileVersion `1.0.0.0`, ProductVersion `1.0.0`, SHA-256 `FAF8754E3289D3BE29D6BF874B15BB7FD4F7B282D8C62AF23653E63034422FEE`. DLL AlphaInventory: Assembly/FileVersion `1.0.0.0`, ProductVersion `1.0.0+631fe90572a4427fdb19dbf293036fd17c74b2e1`, SHA-256 `1C38266A040A0ACC66CEB0BFCA3D815ED4587109B090A4BD0557F885D7D0D2F0`. Utilerias son seis recursos estáticos, sin proyecto .NET/versionado de assembly.

## SQL preflight y rollback

- Preflight autenticado independiente, después de usar la entrada autorizada `DB development` de `.secrets/Credenciales.env` solo en memoria y establecer/restaurar `SQLCMDPASSWORD` del proceso: comando sin secreto `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;"`. PASS: `DatabaseName=MarVirtualDb_Dev`, `DatabaseUser=marvirtual_dev`.
- Consulta posterior solo a metadatos (sin leer filas): las cuatro tablas `GuidedConversationLifecycle`, `GuidedConversationCancellations`, `ApplicationRegistrationViews`, `ApplicationRegistrationOperations` y los tres SP `Chat_GuidedConversationLifecycle`, `Chat_ApplicationRegistration`, `security.Application_Create` existen; `HAS_PERMS_BY_NAME(...,'EXECUTE')=1` para los tres SP. No se aplicó ni modificó SQL.
- Rollback DEV: conservar la imagen activa anterior; si arranque/health falla después de `Enviar`, seguir la restauración automática del script del runbook y verificar `Estado`/Swagger. No ejecutar `003_SPEC009_Rollback.sql`: este paquete no cambia SQL y el rollback SQL eliminaría los objetos de SPEC009.

## Staging y artefacto congelado

- Staging nuevo construido desde las fuentes locales revisadas, no desde el snapshot: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-20261209-181129\staging-source-20261209-181933`.
- Raíces: `MarVirtualPlatform/API/Mantarraya.Auth.Api` (126 archivos), `MarVirtualPlatform/API/Utilerias` (6), `Hineba/Shared/Hineba.AlphaInventory` (2). Source→staging: cero diferencias en los tres componentes. Se omitieron `bin/`, `obj/`, `.git/`, `.vs/`, `.secrets/`, `.env*`, `appsettings*.json`, `*.user`, llaves/certificados y directorios `Properties/PublishProfiles`/`Properties/ServiceDependencies`; cero entradas prohibidas en staging.
- Manifiesto con hashes source/staging por archivo: `evidence/T031-package-manifest-20261209.json`, 134 archivos, SHA-256 `B2AC2533F32CAED198BC7EA050BF1E4C68CEEE59D1382FD909C55ACB29FA3E86`.
- `Empacar` se ejecutó una sola vez. Artefacto congelado (no reconstruir ni sustituir): `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-20261209-181129\SPEC009-application-guided-candidate-20261209.tar.gz`; SHA-256 `5A1ADC7D126F5227FD6F70281CC26DF0C5E9DEFE82CC99E7986B3BB409BCF2BC`. Verificación de solo lectura: 155 entradas (134 archivos + directorios), tres raíces requeridas presentes, 0 rutas prohibidas; SHA permanece idéntico.
- `Estado` del runbook respondió que Swagger está disponible en la Mac detectada.

## T032 — precondición OpenAPI observada

GET solo documentación a la ruta aprobada `http://localhost:15009/swagger/RAG-MarVirtual/swagger.json`: HTTP 200, `RAG-MarVirtual`/`v1`, 9 paths. No publica ninguno de los seis POST requeridos: `guided-conversation/v1/open`, `guided-conversation/v1/cancel`, `application-registration/v1/view`, `capture`, `status` o `confirm`. No se hizo login ni llamada de negocio. Coordinator debe reconciliar el detalle de la ubicación de `Preparar` en Tasks antes de avanzar T032; a la fecha de este registro no se ejecutaron `Preparar` ni `Enviar`.
