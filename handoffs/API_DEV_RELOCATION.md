# Error de compilación — referencias a Shared tras mover Mantarraya

- **Estado:** RESUELTO; corrección aplicada y build comprobado.
- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- **Contexto:** la API ahora está en `D:\Proyectos\API_dev` para compartirla
  entre proyectos.

## Error observado

Visual Studio/MSBuild informa que no encuentra:

`D:\Hineba\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj`

## Diagnóstico

El archivo que lo referencia es
`D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj` y su
`ProjectReference` usa `..\..\..\Hineba\Shared\Hineba.AlphaInventory\...`.
Desde la nueva ubicación eso sube tres niveles hasta `D:\` y genera la ruta
errónea `D:\Hineba\Shared\...`.

La ubicación existente verificada es:

`D:\Proyectos\Hineba\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj`

La referencia relativa desde `API_dev\Mantarraya.Auth.Api` requiere subir dos
niveles (`..\..\Hineba\Shared\...`). También se encontró una ruta de la misma
forma en `Mantarraya.Auth.Api.Tests.csproj`, para
`Hineba.AlphaInventory.Tests\AlphaInventoryTestData.cs`; debe revisarse junto
con la referencia del proyecto para evitar el siguiente error de compilación.

## Corrección y verificación

Se corrigieron ambas rutas de `..\..\..\Hineba\Shared\...` a
`..\..\Hineba\Shared\...` en:

- `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj`
- `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj`

Después de `dotnet restore`, `dotnet build Mantarraya.Auth.Api.Tests.csproj
--no-restore` terminó con **0 errores**. El primer build `--no-restore` usó
assets obsoletos y falló con NU1105; el restore regeneró los assets con las
rutas actuales y resolvió el proyecto Shared.

La compilación emitió 58 advertencias preexistentes, incluidas advertencias de
vulnerabilidad para `SixLabors.ImageSharp` 3.1.12 y advertencias de nulabilidad/
obsolescencia. No se actualizaron paquetes en este arreglo.

Las sugerencias de estilo reportadas (simplificar inicializadores, declarar
tipos en namespaces y usar coincidencia de patrones) no aparecieron en el build
ni en `dotnet format analyzers` para Auth/Auth.Tests con `IDE0028`, `IDE0130` e
`IDE0019`. Si siguen visibles en Visual Studio, se requiere el archivo y código
de diagnóstico para localizarlas; no se hizo un formateo masivo de la API.
