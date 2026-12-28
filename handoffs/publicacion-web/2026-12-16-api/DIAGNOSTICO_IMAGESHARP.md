# Diagnóstico de licencia ImageSharp y resolución propuesta

Fecha: 2026-12-16T10:57:12.879815-06:00, America/Mexico_City (UTC-06:00). Alcance: diagnóstico solicitado por PO; sin cambios de dependencias, código, controles de licencia, Azure ni compras.

## Causa demostrada

El commit `ef1e8f7faeb500c148c0f3883e0e3b90e848f01f`, de 2026-12-16 10:10:34 -06:00, cambió la referencia directa de SixLabors.ImageSharp de 3.1.12 a 3.2.1 en `../API_dev/Mantarraya.Auth.Api/Mantarraya.Auth.Api.csproj:18`. Mensaje: actualizar ImageSharp para corregir vulnerabilidades. El HEAD posterior `229e198` fija Pkcs 8.0.2 y no origina este bloqueo.

La candidata publicada en DEV el 15 de diciembre, conservada en `tmp/api-recovery-20261215/Codigo/MarVirtualPlatform/API/Mantarraya.Auth.Api/Mantarraya.Auth.Api.csproj:18`, usaba 3.1.12. No son compilaciones de la misma versión de dependencia. El reporte de esa publicación está en `handoffs/DEV_API_PUBLICATION_20261215.md`.

La inspección de los NUPKG locales comprobó:

| Versión | Validador de licencia incluido en build |
|---|---|
| 3.1.12 | Sin archivos .targets ni DLL SixLabors.Licensing en el paquete |
| 3.2.1 | build/SixLabors.ImageSharp.targets y tareas Licensing para net472, net6.0 y net8.0 |

La metadata de caché de 3.2.1 indica origen https://api.nuget.org/v3/index.json; restaurada localmente hoy a las 10:09:56. El target `SixLabors_ValidateLicense` se ejecuta BeforeTargets=CoreCompile, busca SixLaborsLicenseKey o SixLaborsLicenseFile y, por defecto, sixlabors.lic bajo el directorio del proyecto. Release falla si no puede validar licencia. No es un chequeo añadido por Azure ni por SQL.

No se encontró sixlabors.lic dentro de API_dev. Las variables de proceso SixLaborsLicenseKey, SixLaborsLicenseFile y SIXLABORS_LICENSE_KEY no estaban definidas. Esto acredita ausencia en la configuración examinada, no que la organización carezca de licencia adquirida en otro lugar. No se buscaron ni volcaron valores de secretos.

## Confirmación oficial

Six Labors documenta que el enforcement de build en dependencias directas se añadió desde ImageSharp 3.2.0; el cambio impone validación técnica de términos existentes, no demuestra por sí solo obligación de comprar una licencia en todos los casos. Véase [documentación de ImageSharp](https://docs.sixlabors.com/articles/imagesharp/index.html) y [anuncio del fabricante](https://sixlabors.com/posts/security-support-and-license-enforcement/).

La página de [licencias](https://sixlabors.com/pricing/) permite solicitar Community gratuita a quienes cumplan criterios; otros usos requieren licencia comercial. No se presume la elegibilidad de MarVirtual ni sus ingresos; debe emplearse una licencia emitida para la entidad/uso correspondiente.

[NuGet 3.1.12/3.2.1](https://www.nuget.org/packages/SixLabors.ImageSharp/3.2.1) marca 3.1.12 con vulnerabilidades altas; la actualización local se hizo precisamente para corregir vulnerabilidades. Volver a esa versión no es la resolución recomendada del bloqueo.

## Resolución recomendada

1. Conservar 3.2.1 y obtener el archivo sixlabors.lic válido del titular; si no existe, solicitar la modalidad Community o comercial aplicable en el portal oficial. No se realizó solicitud, aceptación de condiciones ni compra.
2. Guardar el archivo original íntegro en una ubicación protegida fuera de Git y de artefactos publicables. Ruta propuesta, aún no existente/verificada como archivo de licencia: `../DataBase/.secrets/sixlabors.lic`. No colocar claves en chat ni en argumentos MSBuild.
3. Pasar únicamente la RUTA mediante propiedad MSBuild SixLaborsLicenseFile. El target instalado soporta esta propiedad; no hace falta cambiar la referencia de paquete ni añadir una dependencia Licensing directa.
4. Repetir build Release del árbol actual, pruebas focales Faro/autenticación y publish de la API unificada. Una licencia válida elimina este error; no garantiza que no aparezcan otros errores de compilación o pruebas después de pasar esta puerta.
5. Si Azure recibe binarios publicados, el archivo queda en el entorno de build y se excluye del artefacto/runtime. Si el build se hace en CI/Docker/Azure, suministrarlo a ESA etapa mediante archivo/secret de build protegido, sin incorporarlo a Git, contexto público, capas finales o logs. No configurar solo el App Service runtime esperando resolver una compilación que ocurre en otro equipo.

Ejemplo de comando para cuando el archivo válido esté disponible (NO EJECUTADO):

```powershell
dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -c Release "-p:SixLaborsLicenseFile=D:\Proyectos\DataBase\.secrets\sixlabors.lic"
```

El argumento es una ruta, no el contenido de la licencia. No basta configurar SIXLABORS_LICENSE_KEY sin enlazarla a SixLaborsLicenseKey: la documentación requiere ese mapeo MSBuild cuando se usa ese nombre de variable. La ruta explícita evita esa ambigüedad y la exposición de claves en argumentos.

## Impacto y alternativas

ImageSharp se usa en RagDataController, RagTurnnoController, HinebaInventoryMobileService e IneOcrService. Aunque el chat Faro no procesa imágenes directamente en esos archivos, se compila dentro de la API unificada y hereda su dependencia. Quitar el paquete sin adaptar esos consumidores rompería funcionalidades de otros módulos.

Sustituir ImageSharp por otra biblioteca es una alternativa de ingeniería con evaluación de licencias, cambios de código y regresiones de imagen/OCR/inventario; no es la medida mínima para esta publicación y no se implementó. No se recomienda forzar el target, editar la caché NuGet o publicar Debug para evitar la validación Release.

## Resultado actual

Causa identificada con evidencia Git, candidata anterior, archivos del paquete y documentación oficial. Build permanece bloqueado hasta disponer de una licencia válida; no se ha probado con una licencia nueva ni se declara PASS. No se repitió el build idéntico sin un insumo nuevo. Código/dependencias y controles intactos, sin despliegue ni cambios Azure.
