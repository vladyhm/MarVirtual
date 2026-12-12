# T005 — Scaffold y sondas SQL en LocalDB exclusiva

- **Responsable:** Developer; segmento aislado T005 asignado por Coordinator dentro de PO-007-DEV-011.
- **Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00).
- **Resultado T005:** **PARTIAL**. Scaffold compilado y sondas técnicas ejecutadas; migración/SP final T006 inexistentes. No se atribuye PASS a estados, vistas, revisiones, autorización, idempotencia final o rollback del SP de negocio.
- **Destinos:** solo `(localdb)\MSSQLLocalDB`, SQL Server `17.0.1155.3`, bases nuevas con GUID y marcador de esta ejecución. Sin conexión a MarVirtualDb_Dev, secretos, identidades reales, test host HTTP o ejecución de API de producto por el runner.

## Archivos y alcance

| Artefacto | Estado / SHA-256 |
|---|---|
| `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs` | Nuevo scaffold T005; `86465118DF075D3F4473D0BE06945A0D3502C167074700A6DF7713324F77F712` |
| `../API_dev/Mantarraya.Auth.Api.Tests/Program.cs` | Sin modificar; `DD35002015CF4FECFC3745E2085C65F2C4875B497B0CA7A792276EAA6A0154B9` |
| `../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj` | Sin modificar; `36F0F2099906100387BC8ED1D7816645E4B3A1A401B28474F7EACB109DD98B87` |
| `../snapshots/Spec007CompanyRegistrationTests-v001.cs` | Fuente del primer experimento fallido conservada; `C454DD6BA1EED01BEBD07AEA87460840F6152552BDB42F74402400A68A9E6975` |
| `.scratch/spec007-t005-20261207-171329/Spec007.T005.Runner.csproj` | Launcher auxiliar, referencia al proyecto de pruebas existente, sin paquetes nuevos; `9F4A3C7E6E5C5022B984425A88E8BB1F3288C76C207696ED3738D71A860E58B0` |
| `.scratch/spec007-t005-20261207-171329/Runner.cs` | Invoca solo `Spec007CompanyRegistrationTests.RunAsync`; no se ejecuta la entrada general de tests; `897B0885FCC2983D266E1639C0C5E0984E8499309A7A32E02E1B088A90CE5CB0` |

Las rutas de fuente/runner de esta tabla se resuelven desde la raíz de MarVirtualPlatform. El método es público para la futura integración T008, pero **no se editó Program.cs ni se registró una entrada007 allí**. La única fuente añadida en API_dev es el archivo de pruebas, fuera de la API de producto. Comparación posterior de las123 fuentes protegidas de T001: cero diferencias respecto a sus hashes iniciales; sus cuatro diferencias Windows/Mac preexistentes permanecen intactas.

El núcleo LocalDB replica las cinco columnas reales comprobadas de GeneralCompanies: Id GUID con default NEWSEQUENTIALID, Code nvarchar(50) NOT NULL/UQ, Name nvarchar(100) NOT NULL, ambos CI_AS, IsActive bit NOT NULL/default1 y CreatedAt datetime2(7) NOT NULL/default SYSUTCDATETIME, PK/UQ sin filtro. No se usa el esquema nullable aproximado del harness005. No se clonaron los21 consumidores, ni las tablas de identidad o todo DEV; esa representatividad pendiente se declara expresamente.

Las columnas `T005ProbeCodeKey`/`T005ProbeNameKey`, índices `UX_T005Probe_CodeKey`/`UX_T005Probe_NameKey` y procedimiento `security.T005_ProbeInsertCompany` son **objetos sonda propios de la base efímera**. No son FaroCodeKey/FaroNameKey ni la migración/SP final de T006.

## Comandos realmente ejecutados

```powershell
dotnet build '../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj' --no-restore --nologo -p:NuGetAudit=false --verbosity quiet
dotnet restore '.scratch/spec007-t005-20261207-171329/Spec007.T005.Runner.csproj' --ignore-failed-sources -p:NuGetAudit=false --verbosity quiet
dotnet build '.scratch/spec007-t005-20261207-171329/Spec007.T005.Runner.csproj' --no-restore --nologo --verbosity quiet -p:NuGetAudit=false
dotnet run --project '.scratch/spec007-t005-20261207-171329/Spec007.T005.Runner.csproj' --no-build --no-restore -- '../API_dev' 'handoffs/007-alta-compania-chat/evidence/DEV-T005-localdb-20261207-r2.json'
```

El comando de run se ejecutó con rutas absolutas resueltas equivalentes, conservadas en el manifiesto auxiliar. Para repetir se requiere un **archivo de evidencia nuevo**: el runner rechaza sobrescribir uno existente. El código de salida2 significa PARTIAL por escenarios finales pendientes; no es PASS de migración. No ejecutar el Program general, que contiene entradas de otros productos/destinos.

Build del scaffold y runner: **PASS, cero errores**. El rebuild r2 observó cuatro advertencias en fuentes de pruebas preexistentes; no se cambiaron esos archivos. El primer build también mostró advertencias de dependencias/nulabilidad ya presentes; no se añadió ni actualizó un paquete para ocultarlas.

## Ejecuciones y conservación del fallo

| Ejecución | Base exacta propia | Tiempo registrado, UTC−06 | Resultado / limpieza |
|---|---|---|---|
| r1, fuente v001 | `FaroSpec007_34d92625527c491ab2d12a48b7c63ff8` | 17:13:41.829–17:13:43.580 | 9 sondas PASS, **1 FAIL SQL1934**, 7 finales BLOCKED; base propia eliminada con guardas |
| r2, fuente actual | `FaroSpec007_560431a8d73d4257be1470dcf4911ecc` | 17:16:06.246–17:16:07.098 | 10 sondas de preparación PASS, 7 finales BLOCKED; estado PARTIAL, exit2; base propia eliminada con guardas |

| Evidencia inmutable | SHA-256 |
|---|---|
| `DEV-T005-localdb-20261207-171329.json` | `62375CF8A2CEC6207CE6F9EB838EC51A334055A6D7E752D96BB00A854B7DC226` |
| `DEV-T005-localdb-20261207-r2.json` | `AABDC9B8CE28BD5148A426873DC9F061652DF28D9033DFB91ED4CAFA6CCB983F` |
| `.scratch/spec007-t005-20261207-171329/build-r2.log` | `B4366A8554E6DD70646BEA019D6247628016F872E13E53208B9C7E909A1C097F` |
| `.scratch/spec007-t005-20261207-171329/execution-r2.log` | `4B3AD84DCAF687585661F31A3ACDD6B3E2690D624B6762639C842C0C06606956` |

El FAIL de r1 corresponde a la hipótesis de que los SET internos bastarían para un llamador arbitrariamente incompatible. No se borró, rebautizó PASS ni reemplazó por la prueba final. R2 separa los casos, registra opciones antes/dentro/después y demuestra una ruta corregida de **conexión inicializada antes del RPC**; tampoco convierte la ruta incompatible en compatible.

## Resultado de las sondas, no del SQL final

Las10 sondas de preparación r2 acreditan guardas de destino, forma física del núcleo, UQ Code existente CI_AS global, determinismo/precisión/indexabilidad/PERSISTED de las dos expresiones sonda, rechazo canónico de Code/Name por índices propios, distinción de acentos, escritura antes de rollback y ausencia posterior, diagnóstico SET/ruta inicializada y limpieza con marcador.

El rollback sonda ejecutó un INSERT, comprobó la fila dentro de la transacción, hizo ROLLBACK y comprobó su ausencia. **No prueba la transacción compañía+COMMITTED del futuro SP**, que sigue bloqueada.

El catálogo de siete escenarios finales conserva requisito/esperado/dependencia para migración/idempotencia DDL, unicidad/longitudes/concurrencia, estados, vistas/nonce/requestId, revisión/autoridad, rollback/replay y consumidores. No se implementó una máquina de estados falsa para hacerlos pasar: T006/T008/T023 y fixture final siguen pendientes. No hay un caso AC-007 aceptado por estas sondas.

## SQL1934: objeto, llamador y corrección demostrada

Objeto sonda: `security.GeneralCompanies`, índices calculados propios. Acción: RPC `security.T005_ProbeInsertCompany` → INSERT línea6. SP creado con `uses_ansi_nulls=1/uses_quoted_identifier=1`, y SET internos antes del INSERT para ANSI_PADDING/ANSI_WARNINGS/ARITHABORT/CONCAT_NULL_YIELDS_NULL ON y NUMERIC_ROUNDABORT OFF.

Cada variante empieza con las siete opciones requeridas y cambia solo las indicadas. En el control todas están ON excepto NUMERIC_ROUNDABORT OFF.

| Configuración del llamador antes del RPC | Resultado real | Opciones mencionadas por SQL1934 |
|---|---|---|
| Control: conexión inicializada con las siete opciones | INSERT aceptado; dentro se observan las siete esperadas | Ninguna |
| Solo ARITHABORT OFF | Aceptado; SP observa1 y al volver el llamador conserva0 | Ninguna |
| Solo QUOTED_IDENTIFIER OFF | Aceptado; SP capturado observa1 y al volver el llamador conserva0 | Ninguna |
| Solo NUMERIC_ROUNDABORT ON | **Rechazado1934**, procedimiento sonda línea6; cero fila | NUMERIC_ROUNDABORT |
| Solo ANSI_WARNINGS OFF | **Rechazado1934**, procedimiento sonda línea6; cero fila | ANSI_WARNINGS |
| QUOTED_IDENTIFIER/ANSI_WARNINGS/ARITHABORT/CONCAT_NULL_YIELDS_NULL OFF y NUMERIC_ROUNDABORT ON | **Rechazado1934**, procedimiento sonda línea6; cero fila | ANSI_WARNINGS, CONCAT_NULL_YIELDS_NULL, NUMERIC_ROUNDABORT |
| INSERT directo, QUOTED_IDENTIFIER OFF y NUMERIC_ROUNDABORT ON | **Rechazado1934**, batch línea1; cero fila | QUOTED_IDENTIFIER, NUMERIC_ROUNDABORT |

Después del rechazo directo se fijaron en esa misma conexión **ANSI_NULLS, ANSI_PADDING, ANSI_WARNINGS, ARITHABORT, CONCAT_NULL_YIELDS_NULL, QUOTED_IDENTIFIER ON y NUMERIC_ROUNDABORT OFF**; el INSERT sonda reintentado fue aceptado y quedó exactamente una fila. El control RPC con esa inicialización también fue aceptado. Son datos sintéticos exclusivos de LocalDB, ya eliminados con su base.

La conclusión medible es que **no basta confiar solo en SET internos para todos los llamadores**. El futuro acceso007 debe inicializar explícitamente las opciones de su conexión antes del RPC, conservar las opciones capturadas del SP y volver a probar con el SQL final. No se cambió el repositorio/API ni un cliente externo. T004 conserva PARTIAL mientras falte acreditar el escritor final y las otras rutas relevantes.

## Aislamiento y limpieza

El único constructor de conexión del scaffold fija LocalDB, autenticación integrada local, Pooling=false y nombre exacto generado; rechaza una configuración DEV de prueba en memoria **antes de abrirla**. No lee connection strings de producto, variables de secretos o cuentas. Cada base se verificó con SERVERPROPERTY('IsLocalDB')=1 y DB_NAME esperado, y se marcó con el RunId propio. La limpieza exige marcador/instancia/nombre exactos; no usa borrado por prefijo ni ROLLBACK IMMEDIATE.

Verificación independiente posterior, solo LocalDB master: IsLocalDB=1 y **0** bases restantes para los dos nombres exactos. No se tocaron otras bases. El tiempo activo de trabajo del rol no se midió; las horas anteriores son del runner, no una métrica de esfuerzo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conservar T005 PARTIAL y su FAIL histórico | Coordinator | Scaffold/sondas disponibles; SQL final inexistente | Registrar resultados sin aceptar casos finales ni liberar migración |
| Implementar/probar SQL final y conexión del escritor007 cuando corresponda | Developer | Dependiente de asignación T006/T007/T008 y gates pendientes | Inicializar conexión antes del RPC y ejecutar los escenarios pendientes con el artefacto final |
