# T031-R — preparación local de candidata API

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Autorización:** PO-009-009. **Estado:** `PASS` para preparación local; publicación no autorizada.  
**Alcance ejecutado:** Traer, comparar, build/regresiones, staging y Empacar una sola vez. No se ejecutaron `Preparar`, transferencia, `Enviar`, despliegue, llamadas funcionales, smoke, QA Tester, SQL/migraciones, commit ni push.

## Referencia, identidad y comparación

- Runbook: `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md`; acción `Traer` mediante `Mantarraya-Dev.ps1`. Se extrajo únicamente en `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-R-20261210-155819\referencia-mac`.
- Tar de referencia Mac: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-R-20261210-155819\Mantarraya-Mac-20261210-155819.tar.gz`; tamaño 204,800 bytes; SHA-256 `D2D815510E6D1BFCDC77522646F076A39062CE918DDE2FB2D148130B7A3E7D9F`.
- API_dev no es un repositorio Git (`git rev-parse`: `fatal: not a git repository`). Hineba permanece en `D:/Proyectos/Hineba`, rama `codex/spec-017-close`, HEAD `631fe90572a4427fdb19dbf293036fd17c74b2e1`; sin cambios reportados en `Shared/Hineba.AlphaInventory`.
- Comparación hash (excluyendo bin/obj, .git, .vs, .secrets, configuración local y credenciales): Auth Mac 126 archivos / source 137; 0 archivos de referencia ausentes; 6 archivos de código con hash distinto y 11 entradas locales adicionales bajo perfiles/configuración de publicación; Utilerias 6/6 idénticas; AlphaInventory 2/2 idénticos.
- Los seis archivos Auth con hash distinto (referencia → source): `Controllers/Rag/RagMarVirtualCompanyRegistration.cs` `6F004B77A4CFF7BB76A4D6E585B75F5DD24A66CAA95A9FD92EBD7ACF1D8A82E5` → `CC95482470C0FA8F295036DBC7BBD1892FD3417CA8EE9A951A58DC4689A843D8`; `Data/ApplicationRegistrationRepository.cs` `2A5644A9F84DC4FDA94A37280B8BC25C318D0144F00BF3E400815D02784779BC` → `98B73B7EA883DBE8038601CA999B3A4B2A3562A52C7C8DA58ADADFC94BE5E0ED`; `Data/RagMarVirtualRepository.cs` `225AC2EFD360B61E6A83440DD9AFBE02D981D8A4893E9FB135F156DE56BB5B6D` → `44D784560C2EE4645469CF8D339C755A9974038A1E6813DEF5C6DC560D453E3B`; `Controllers/Rag/GuidedConversationController.cs` `292C6843C32FA6C40CFC68F6F4693C9A8BB20F5291B8647891E304C1460E6CA7` → `B6CD92CED5741B8D2CF0F298219479ABF1C6E845F136A6041083375CC08156FE`; `Models/RagMarVirtual/ApplicationRegistrationContracts.cs` `98F3EB05CE26FCD7CA5BF01120CD3ECE18D04CD26CC86CBDFF916E4512049155` → `BBA579555621CB5147C56913940B51688DA2383BC1DAB56451D094843A7B91BE`; `Controllers/Rag/RagMarVirtualApplicationRegistration.cs` `E1DEBA5B0AA56D421AD711F42F375A3DD71CE51D69B254E5FD083597DDA46CD9` → `8283594072A2C324CE8F18DDD8ECC0ED79339829B7C812904526FA968459A3D9`.
- Desviación de inspección: el primer inventario calculó SHA de 11 archivos adicionales de `Properties/PublishProfiles`, `Properties/ServiceDependencies` y `.csproj.user` antes de completar la exclusión. No imprimió ni guardó sus contenidos. No se copiaron al staging ni forman parte del paquete. En adelante quedaron excluidos solo por ruta/nombre.
- Se comprobó que `Mantarraya.Auth.Api.csproj` es idéntico a la referencia, SHA-256 `7DBA0CACA66AF95CFA0E00B091375D2B5947B2CD31DA24EFA9697692F5BFB966` en ambos.

## Build y regresiones locales

| Comando | Resultado |
|---|---|
| `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --configuration Debug --no-restore` | PASS, 0 errores; seis advertencias `NU1902`/`NU1903` de `SixLabors.ImageSharp` 3.1.12: GHSA-gwg2-r3hj-4w44, GHSA-wmxv-xphr-5c9g, GHSA-j3p4-wp97-rph4, GHSA-j9gm-c75j-xc9q, GHSA-jjfr-hcj7-qf5w y GHSA-v76p-62qx-wwq2. La referencia y source tienen el mismo `.csproj`; no se actualizó dependencia. |
| `dotnet build D:\Proyectos\Hineba\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj --configuration Debug --no-restore` | PASS, 0 advertencias/errores. No existe un proyecto de pruebas en ese subtree. |
| `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll` | PASS, 324/324; exit 0. Runner offline/sintético ya auditado. |
| `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --spec009-contract D:\Proyectos\API_dev` | PASS, 40/40, source/model; sin SQL/API. |
| `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` desde `MarVirtualWeb` | PASS, 41/41; exit 0. Dos advertencias Sass preexistentes por `@import` anidado en `company-registration-preclinic.scss` (líneas 16 y 1220). |

Identidad de compilación: Auth API Assembly/FileVersion `1.0.0.0`, ProductVersion `1.0.0`, DLL SHA-256 `ECF90C17019E722FC8D5392054481E78B375429116A80439F25F103AA53D6B2F`; test runner DLL SHA-256 `3202457E53EF09B150A98AF56E1A58AE9F3612CB92C72C2F577472A82B5AE90B`; AlphaInventory Assembly/FileVersion `1.0.0.0`, ProductVersion `1.0.0+631fe90572a4427fdb19dbf293036fd17c74b2e1`, DLL SHA-256 `1C38266A040A0ACC66CEB0BFCA3D815ED4587109B090A4BD0557F885D7D0D2F0`.

## Staging, manifiesto y paquete congelado

- Staging aislado, construido desde source revisada: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-R-20261210-155819\staging-source-20261210-160500`.
- Mapeo: `Mantarraya.Auth.Api` → `MarVirtualPlatform/API/Mantarraya.Auth.Api` (126 archivos); `Utilerias` → `MarVirtualPlatform/API/Utilerias` (6); `Hineba.AlphaInventory` → `Hineba/Shared/Hineba.AlphaInventory` (2). Se excluyeron bin/obj, perfiles de publicación/ServiceDependencies, `.csproj.user`, `.env*`, `appsettings*.json`, `.secrets`, llaves y certificados. Source→staging: 134/134 hashes idénticos; 0 discrepancias; 0 entradas prohibidas.
- Manifiesto por archivo y hash source/staging: `evidence/T031-R-package-manifest-20261210.json`, 134 registros; SHA-256 `3DBFC34D38B969C989488CC58A7C9D37650C7916AD3A1F64A9CDF2426D0661EE`.
- Se ejecutó `Mantarraya-Dev.ps1 -Accion Empacar` una vez, desde el staging anterior. Paquete nuevo: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-R-20261210-155819\SPEC009-application-guided-candidate-T031-R-20261210.tar.gz`; SHA-256 `36FC02EDB63D2AA2C5FA10C8B31C73D046AE9CF9982E2CD36BE8F6F3D976C948`; 202,715 bytes; 153 entradas del tar, tres raíces requeridas presentes, 0 entradas prohibidas. Queda congelado; no reconstruir ni sustituir.
- El paquete histórico T032 se mantuvo intacto: `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-20261209-181129\SPEC009-application-guided-candidate-20261209.tar.gz`, SHA-256 verificado `5A1ADC7D126F5227FD6F70281CC26DF0C5E9DEFE82CC99E7986B3BB409BCF2BC`.

## Precondiciones y rollback

Este paquete no incluye cambios SQL ni cambios de infraestructura. La precondición para cualquier futura ejecución funcional/publicación es una nueva validación autorizada de esquema, SP, principal/permisos y destino antes de usar el paquete; esta preparación T031-R no hizo SQL preflight ni consultas de negocio. El rollback de un despliegue futuro debe conservar la versión anterior y usar el procedimiento automático de `Mantarraya-Dev.ps1`; verificar `Estado`/health tras la restauración. No se ejecutó rollback porque no hubo transferencia ni cambio remoto. El SHA exacto queda para revisión del PO; su autorización actual no cubre publicación.
