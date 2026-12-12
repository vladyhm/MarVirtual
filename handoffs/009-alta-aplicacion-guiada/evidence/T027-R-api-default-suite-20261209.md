# Evidencia Development — T027-R rutas y suite predeterminada API

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Rol:** Development  
**Estado:** `PASS` — descubrimiento de rutas corregido y suite predeterminada completa.  
**Alcance:** cambios limitados a resolución de rutas en `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests`. Sin cambios a API/SQL de negocio ni a los repositorios Hineba/Turnno.

## Corrección de rutas

- Los contratos TURNNO ahora se resuelven desde `TurnnoRoot()` (`Program.cs:583, 763` y `FaceDetectionApiTests.cs:42, 58`), que parte de la raíz de API y encuentra `D:\Proyectos\Turnno`.
- Los SPEC/artefactos Hineba usan `HinebaRoot()` (`HinebaCatalogContractTests.cs:1447`), derivado desde la raíz API hacia `D:\Proyectos\Hineba`. Se ajustaron las referencias a specs 008, 013, 017, 020, 021, 027, al contrato SPEC006 usado como baseline en Hineba, a `AlphaBot` (`:242`) y `PlataformaWeb` (`:272`).
- `ReadSpec013Sql()` (`HinebaCatalogContractTests.cs:766–769`) lee desde `HinebaRoot()/specs/013...`; SPEC030 usa `HinebaRoot()/Database/Scripts/Migrations` (`:528`).
- Se conservaron las pruebas y sus aserciones; no se filtró, omitió ni simuló ningún caso.

## Build y ejecución

Build desde `D:\Proyectos\API_dev`:

```powershell
dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false
```

**Resultado build:** correcto, 0 errores y 10 advertencias: seis NU1902/NU1903 existentes de ImageSharp, tres CS0618 existentes por llamadas de pruebas a endpoint obsoleto y una CS8619 de nulabilidad en prueba existente.

Suite predeterminada, DLL compilado y sin argumentos, desde `D:\Proyectos\API_dev`:

```powershell
dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll
```

**Resultado:** `324 test(s) passed.`, exit code `0`; 0 líneas `FAIL` o `FileNotFoundException`. Salida íntegra: [`T027-R-api-default-suite-20261209.log`](T027-R-api-default-suite-20261209.log), SHA-256 `3C805A595B4BDABCF3D25AB484AB44812DC3A53F4F88CA0236463DE0158AA455`.

La auditoría predeterminada previa confirmó que no se ejecutan SQL ni API remota; las pruebas de endpoint usan handlers/datos sintéticos y Kestrel efímero en loopback. No se hizo smoke, QA independiente, despliegue, commit ni push.

## Identificación SHA-256

| Artefacto | SHA-256 |
|---|---|
| `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Program.cs` | `567FC6DE7F48AD6B954397B5F800A3614BAB343F8FB486BABF471D27DF2BACE9` |
| `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\FaceDetectionApiTests.cs` | `EF99F1D09A50F36182F81D2A2E976E5712CEB8B9F8B26E3AD9CBAAB68616AEEB` |
| `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\HinebaCatalogContractTests.cs` | `1E2A74FE4B3155680B73DE43C590176E4FBE9CD16098F7C1F3465E57E3390BAA` |
| `Mantarraya.Auth.Api.Tests.dll` compilado | `CFCBDAB8E9875E4CE6B8E6DCA675F26BFBEFC2B50C879A4A938227D9BD5FD192` |
| Log completo | `3C805A595B4BDABCF3D25AB484AB44812DC3A53F4F88CA0236463DE0158AA455` |
