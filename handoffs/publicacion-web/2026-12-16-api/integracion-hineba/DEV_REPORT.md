# Integración HINEBA en API_DEV

Fecha: 2026-12-16, America/Mexico_City (-06:00). Responsable: Development.
Dictamen: **FUENTES LISTAS PARA PUBLICACIÓN MANUAL DESDE VISUAL STUDIO**. Compilación y pruebas locales PASS; integración funcional posterior al despliegue pendiente. No publicación ni QA independiente.

La orden directa del PO y el bloque están en `CURRENT_TASK.md`. Se conserva la exclusión de Azure/Mac, SQL, administrador y permisos API. No se generó ZIP ni paquete de distribución y no se usó MSDeploy.

## Cambios integrados

Se conciliaron selectivamente tres archivos de producto de `../Hineba/API` en la fuente oficial `../API_dev`:

- `Mantarraya.Auth.Api/Models/HinebaCatalog/CatalogContracts.cs`: `productFamilyIds` en resultados; IDs positivos, únicos, entre 1 y 1000 y descripción original obligatoria de hasta 500 caracteres en cambios de código/descripción. La proyección exacta de identidades se coloca en el mapper existente para probarla directamente.
- `Mantarraya.Auth.Api/Data/HinebaCatalogRepository.cs`: lectura del octavo resultset de `Catalog_Search`, asociación por código/descripción exactos, IDs ordenados sin duplicados, sin inventarlos cuando faltan; parámetros `ProductFamilyIds` JSON y `ExpectedDescription` hacia los dos SP de edición existentes.
- `Mantarraya.Auth.Api/Data/HinebaCatalogSqlErrorMapper.cs`: errores 52401→400, 52402/52403→409 y 52404→503, sin detalles SQL.

Se portaron selectivamente las pruebas de identidad del donante a `Mantarraya.Auth.Api.Tests/HinebaCatalogContractTests.cs`, preservando las rutas ya corregidas de API_DEV. Se ampliaron límites/IDs/descripcion, proyección exacta sensible a mayúsculas y espacios, separación entre grupos, ausencia de identidades y traducción HTTP de los cuatro errores para ambas rutas. Ninguna prueba anterior fue eliminada; dos casos nuevos elevan el total de 335 a 337.

No se reemplazó el árbol HINEBA completo. Sus versiones de autenticación, Program e imágenes son anteriores a ampliaciones ya presentes en API_DEV; se conservaron estas últimas. No faltan archivos `.cs`/`.csproj` del donante en el árbol de producto de API_DEV. No se modificó `../Hineba`.

## Evidencia ejecutada

| Verificación | Resultado | Evidencia |
|---|---|---|
| Snapshot independiente activo de Mac antes del cambio | Tres fuentes afectadas iguales a Windows; descarga de lectura | `MAC_COMPARISON.json`; snapshot en `tmp/hineba-integration/Mantarraya-Mac-before.tar.gz` |
| Build Release API y Tests | PASS, 0 errores, 54 advertencias | `build.log` |
| Suite completa local, sin filtro | **337 PASS / 0 FAIL** | `suite-completa.log` |
| Regresiones de imagen con runtime .NET 8 **x86** | **121 PASS / 0 FAIL**; incluye OCR, TURNNO, HINEBA y contratos agregados | `image-regression-win-x86.log` |
| OpenAPI con filtros reales HINEBA | **21 rutas/métodos y 51 esquemas publicados conservados, cero diferencias** | `COMPARACION_OPENAPI.json`, `openapi-candidato.json` |
| Salida local Release win-x86, framework-dependent | PASS, Skia nativo PE machine 0x14c; DLL compartida y seis plantillas presentes; avisos de licencia presentes; ImageSharp ausente | `validacion-vs-win-x86.log`, `VALIDACION_VS_WIN_X86.json` |
| Conservación de Faro/parser y SkiaSharp | **18 archivos con SHA-256 idéntico al inicio del bloque** | `FARO_SKIA_CONSERVADOS.json` |
| Diff whitespace de API_DEV | PASS | `diff-check.log` |
| Configuración protegida de Azure, solo presencia | SQL/JWT presentes en App Settings; no valores expuestos ni cambios | `AZURE_PRESENCIA_CONFIG.json` |

La salida temporal `tmp/hineba-integration/vs-win-x86` solo valida compilación local; no es una entrega para instalar. Visual Studio usará la fuente oficial actual. Los hashes finales están en `SHA256_FUENTES_FINALES.json`; originales y preparación reproducible en `tmp/hineba-integration/`.

## Publicación manual

Abrir `../API_dev/Mantarraya.sln` y publicar el proyecto `Mantarraya.Auth.Api` en Release con el perfil **mantarraya-api-dev - Web Deploy**. Ese perfil apunta al host que HINEBA consume: `https://mantarraya-api-dev-eca7dybkh7ayf3fv.canadacentral-01.azurewebsites.net`. El cliente usa `/api`; `/swagger/index.html` documenta el mismo servicio. Los otros dos perfiles apuntan a hosts distintos.

Azure actual es Windows de 32 bits: se acreditó SkiaSharp con ejecución x86 y salida local win-x86. La referencia relativa compartida `../Hineba/Shared/Hineba.AlphaInventory` y las plantillas `../API_dev/Utilerias` resolvieron correctamente durante compilación/publicación local.

## Límites y pendientes vigentes

Las pruebas usan catálogo, proveedores y datos sintéticos locales. El cotejo SQL previo fue de metadatos; no se ejecutaron ediciones de inventario contra Azure, OCR real, Face real, el agente Foundry ni un flujo completo del cliente publicado con esta candidata. El smoke funcional sobre Azure debe realizarse tras la publicación manual.

La configuración Azure fue consultada sin cambios: `ConnectionStrings__DefaultConnection` y JWT presentes. `Sql__ConnectionString` ausente es compatible con el fallback existente. No hay override `FaroChat__Foundry__AgentEndpoint`; el código conserva su endpoint predeterminado. `Cors__AllowedOrigins` no está en App Settings; el CORS de plataforma ya verificado permite HINEBA (ver auditoría previa). La presencia de claves no acredita validez, conectividad ni permisos. No se han validado identidad/RBAC Foundry ni credenciales SQL efectivas de esta candidata.

**Administrador Faro y permisos del principal API continúan pendientes por orden del PO**; preparar el código para publicar no habilita esos accesos. Esta entrega no afirma Faro operativo integral en Azure ni cierra una SPEC. Sin commit, push o despliegue.

Git API_DEV: base `229e1985310e22a262cdaf3c4cc2e3805fd12743`; se conserva el árbol de trabajo previo. La revisión anterior `../auditoria-hineba/AUDITORIA_HINEBA.md` documenta la incompatibilidad antes de esta integración; este reporte y la nueva comparación acreditan su corrección local.
