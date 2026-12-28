# Auditoría de compatibilidad HINEBA ↔ API candidata

Fecha: 2026-12-16T11:38:53.698861-06:00; America/Mexico_City. Alcance: auditoría solicitada por el PO del proyecto `../Hineba`, con su API en `../Hineba/API`, frente a `../API_dev`. El PO canceló la preparación del paquete y publicará desde Visual Studio. **No se generó paquete de distribución ni se desplegó nada.** No se modificó código de HINEBA o de la candidata, SQL ni configuración cloud. Solo metadatos SQL y consultas HTTP públicas/CLI de lectura.

## Dictamen

**API_dev todavía no es compatible para reemplazar la API que usa HINEBA publicada.** Compila y la suite previa de 335 pruebas pasa para su contrato actual, pero le faltan cambios de identidad de referencias que ya están en `../Hineba/API`, en la API publicada, la Web publicada y los SP de Azure. Compilación/suite verde de un contrato anterior no acredita compatibilidad con clientes más recientes.

## Último publicado efectivamente observado

- Web: `https://mar-virtual.com/HINEBA/`, HTTP 200. Header Last-Modified del índice: 2026-11-28 20:34:01 UTC. Se inspeccionaron sus JS públicos sin ejecutarlos: main-PAAJDQYI.js y 8 módulos referenciados. El módulo chunk-BK9yAPF5.js usa productFamilyIds y descripcionActual y los envía al actualizar referencias. Sus rutas y lógica son evidencia del cliente realmente servido, no una presunción desde el árbol local.
- API de ese cliente: `https://mantarraya-api-dev-eca7dybkh7ayf3fv.canadacentral-01.azurewebsites.net/api`, confirmado en JS público y configuración pública local. El nombre dev es el nombre del recurso; aquí no se confundió con el servicio de la Mac.
- OpenAPI publicado: GET `/swagger/RAG-INVENTORY/swagger.json`, HTTP 200. HINEBA pertenece a ese documento. El sondeo inicial a un nombre supuesto HINEBA-Catalogo devolvió 404; se identificó el grupo correcto en el controlador y no se interpretó ese 404 como caída del API.
- Se generó el OpenAPI de la candidata local desde su assembly, sin ejecutar su Program, abrir servidor, conectar SQL o usar secretos. Comparación: **21 pares ruta/método HINEBA presentes en ambos; ninguna ruta perdida**. Las incompatibilidades están en modelos/repositorio/SQL, no en ausencia de endpoints.

Evidencia: PUBLICADO_HTTP.json, CHUNKS_PUBLICADOS.json, ESQUEMAS_HINEBA_PUBLICADOS.json, DIFERENCIAS_OPENAPI.json. JS completo de módulos en `tmp/hineba-audit/published-js/`; hashes en el inventario. Las fechas HTTP no son una certificación del historial completo de publicaciones ni del commit backend.

## Bloqueo B-HIN-01 — edición e identidad de referencias

| Capa | Publicado / ../Hineba/API | Candidato ../API_dev | Impacto |
|---|---|---|---|
| Resultado CatalogProductGroup | Incluye productFamilyIds | No lo incluye | La Web no recibe los IDs y su lógica impide guardar, solicitando actualizar resultados. |
| Cambio de código | Requiere productFamilyIds y descripcionActual, además de código/familia/nuevoCódigo | No contiene esos dos campos | El JSON nuevo no se transporta al repositorio. |
| Cambio de descripción | Requiere productFamilyIds y descripcionActual, además de código/familia/descripción | No contiene esos dos campos | Se pierde el ancla exacta de identidad/concurrencia. |
| Repositorio de búsqueda | Lee el resultset adicional de identidad y lo asocia por código/descripción | No lee/mapea ese resultset | No puede reconstruir IDs que necesita el cliente. |
| Repositorio de cambios | Envía ProductFamilyIds serializados y ExpectedDescription a ambos SP | Omite ambos parámetros | Los SP reciben NULL y rechazan la operación. |
| Errores SQL | Mapea 52401–52404 a entrada/conflicto/disponibilidad | No los contempla | Los errores nuevos se convierten en disponibilidad genérica, perdiendo el feedback esperado. |

Se consultó en Azure exclusivamente sys.objects/sys.sql_modules/sys.parameters para INVENTORY.Catalog_Search, Catalog_SetReferenceCode y Catalog_SetReferenceDescription. Los SP de actualización declaran los nuevos parámetros con default NULL pero **sus guardas rechazan NULL** mediante THROW 52401; que sean opcionales en la firma no significa compatibilidad con el llamador anterior. No se ejecutó ninguno de esos SP ni una actualización de negocio para probarlo.

`../Hineba/API/Mantarraya.Auth.Api/Controllers/HinebaCatalogController.cs` coincide con el controlador de API_dev. Las diferencias relevantes están en Models/HinebaCatalog/CatalogContracts.cs, Data/HinebaCatalogRepository.cs y Data/HinebaCatalogSqlErrorMapper.cs. HinebaInventoryMobileService difiere por la sustitución SkiaSharp ya validada; no corresponde sobrescribirla con la copia anterior que aún usa ImageSharp.

## CORS y destino Visual Studio

La candidata declara GET/POST/OPTIONS en su CORS de código. La Web HINEBA usa PUT/DELETE. Se verificó sin autenticación ni escrituras mediante OPTIONS: el destino actual permite PUT/DELETE y el origen https://mar-virtual.com. Azure App Service tiene CORS propio para https://mar-virtual.com y https://www.mar-virtual.com, con supportCredentials=true. **No se clasifica como bloqueo confirmado en ese App Service**, porque su capa de plataforma atiende los preflight. Sí debe conservarse esa configuración o adecuarse la policy de la aplicación si se cambia de host/forma de servir; no se cambió CORS en esta auditoría.

El destino actual es Windows App Service .NET 8, proceso de 32 bits. SkiaSharp 4.159.0 incluye assets win-x86; no se ejecutó el candidato en ese worker Azure para demostrar carga nativa. La comprobación de ejecución previa fue Windows local, y no sustituye ese smoke de entrega.

Hay tres perfiles locales de publicación Visual Studio: mantarraya-api-dev, mantarraya-auth-api y mantarraya-auth-api-test. El primero apunta al host que consume la HINEBA observada; no son destinos intercambiables. Se leyeron solo propiedades públicas del pubxml, sin credenciales ni archivos pubxml.user. Ver PERFILES_VS_SIN_SECRETOS.json. No se invocó PublishProfile ni MSDeploy.

## HINEBAAPP y AlphaBot

- HinebaApp actual: package com.marvirtual.hineba, versión 1.5, código 2. Consume el mismo host para Auth/login, my-screens, refresh y logout, y hineba/catalogo para búsquedas/inventario. El historial de SPEC035 acredita generación AAB/APK, pero deja pendiente aceptación/publicación Play: **no se pudo acreditar qué binario está publicado/instalado en Play**. No se presenta el árbol local como prueba de esa versión distribuida.
- La miniatura de inventario móvil mantiene el método, JPEG 360×360/80 y contrato HTTP; las regresiones Skia previas ya probaron el método real con fixtures. Esto no certifica recorrido físico de captura/subida en Android, SQL real o runtime App Service.
- AlphaBot usa Auth/login y `api/rag/inventory/alpha/import` y `/status`, conservados en la candidata. Las pruebas previas incluyen contratos y endpoints AlphaInventory/HINEBA con dobles; no se ejecutó el bot real ni se envió inventario a Azure.
- No se alteraron esos proyectos. Las copias API HINEBA se usan como evidencia de diferencias, no como una sustitución automática de la API unificada que contiene Faro y SkiaSharp.

## Acción necesaria antes de publicar

Integrar en API_dev los cambios acotados de identidad de referencias de Hineba/API (los tres archivos indicados), preservando Faro, parser, SkiaSharp, autorizaciones y el resto de módulos. Añadir pruebas que exijan IDs en búsqueda, envío de parámetros exactos y mapeo de 52401–52404; volver a generar/comparar OpenAPI y ejecutar las regresiones de la API unificada. No sustituir el árbol entero ni publicar directamente la copia Hineba/API, porque no acredita los cambios recientes de Faro/Skia.

Después de esa conciliación y validación, el PO podrá publicar desde Visual Studio al perfil elegido con su configuración protegida. **La autorización de esta tarea es de auditoría, no se aplicaron esas correcciones ni se publicó.** Esta auditoría no concede PASS de integración real de todos los clientes.

Git HINEBA verificado: HEAD 631fe90572a4427fdb19dbf293036fd17c74b2e1, con modificaciones previas de usuario. API_DEV: HEAD 229e1985310e22a262cdaf3c4cc2e3805fd12743, rama codex/spec014-role-screen-link y cambios previos Faro/Skia/parser conservados. Rutas documentales desde raíz MarVirtualPlatform. No commit/push.
