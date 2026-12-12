# Research — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City  
**Alcance:** inspección local y comparación read-only con paquete activo traído desde Mac DEV; no se consultó Azure ni se ejecutó una consulta SQL remota.

## Hallazgos

| Fuente | Verificado | Límite/impacto |
|---|---|---|
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html/.ts` | Página contiene área visual del asistente, sin servicio conversacional encontrado en inspección previa | Angular consumidor existente; conectar cuando haya contrato backend real |
| `MarVirtualWeb/src/app/app.routes.ts` | Ruta `/administracion-accesos` existente y guard de navegación | Guard no autoriza datos en servidor |
| `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html` | Plantilla visual contiene piezas de chat; demo contiene datos clínicos | Adaptar estructura/estilos únicamente, no datos/funciones demo |
| Rutas locales revisadas `D:\Proyectos\MarVirtualPlatform`, `D:\Proyectos\MarVirtual` y archivos versionados en `D:\Proyectos` | No se encontró directorio/código denominado `RAG-MarVirtual` | Bloquea implementar ahí hasta localizar source o decisión de crear y alojar con tecnología aprobada |
| `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\AuthController.cs` | Existe `GET /api/Auth/my-screens` con `[Authorize]`, toma UserId y applicationId del JWT y consulta sus pantallas | Contrato para usuario autenticado actual; no autoriza consultar a terceros ni diagnostica ausencia de una pantalla |
| `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Data\AuthRepository.cs` | Método `GetUserScreensAsync(userId, applicationId)` invoca `[security].[Auth_GetUserScreens]` | Sólo evidencia del método individual; no bulk/scope consultante |
| `D:\Proyectos\API_dev\DataBase\security.Auth_GetUserScreens.StoredProcedure.sql` | Script local del SP existente | No valida existencia/versión en Mac/SQL DEV en esta inspección |
| `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Services\VisionService.cs` | Servicio Azure existente hace llamadas específicas de visión/chat-completions | No es servicio de chat MarVirtualAI ni evidencia de Responses v1; no reusar por inferencia |
| Foundry Responses API Microsoft Learn | `POST /openai/v1/responses`; structured outputs define JSON schema bajo `text.format` | Referencia pública vigente. No valida que deployment `faro-chat` soporte strict JSON ni que credencial/endpoint estén operativos |
| Valores de deployment | PO informó base, alias/modelo/version y cuota | No inspeccionados en portal Azure; usar como configuración solicitada, no afirmar prueba |
| Decisión PO 2026-11-30 | Crear `RAG-MarVirtual` bajo `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`; usar el mismo proceso/contenedor `mantarraya-dev` para Responses | No se inicia otro contenedor ni nuevo deployment Azure |
| Setting Foundry | PO especificó `FaroChat__Foundry__ApiKey` desde `.env.dev` local Mac; falta vacía no debe bloquear startup y el chat responde `Faro Chat no configurado` | Nunca se lee/modifica la clave desde Windows; no tocar `AzureOpenAI__*` |
| `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182` | 2026-11-30 exitoso; paquete extraído en `D:\Proyectos\API_dev\comparaciones\20261130-204503\referencia-mac`; SHA-256 `4AA0CB9CA2148CF68072955986D22924A8DC0121523A01B1DF3C47A1C0858BFE` | Se conservó aparte, sin sobrescribir código local |
| `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.182` | 2026-11-30 reporta Swagger respondiendo en Mac DEV | No equivale a prueba funcional del chat ni a consulta SQL |
| Comparación `API_dev` vs snapshot Mac | Auth API: 117 archivos local / 106 snapshot, 102 iguales, 4 diferentes, 11 sólo local, 0 sólo snapshot. `Utilerias`: 6/6 iguales. `Hineba.AlphaInventory`: 2/2 iguales | Preservar cambios locales; no copiar snapshot encima |
| Archivos Auth diferentes | `Data\HinebaCatalogRepository.cs`, `Mantarraya.Auth.Api.csproj`, `Data\HinebaCatalogSqlErrorMapper.cs`, `Models\HinebaCatalog\CatalogContracts.cs` | Local conserva datos de desarrollo/perfiles; Mac tiene cambios en catalog mapping/product family y referencia shared con ruta Docker de tres niveles. Resolver mapeo conscientemente al empaquetar |
| Archivos locales solamente | Perfiles de publicación, `.http`, launch settings, `Configure-DevUserSecrets.ps1`, `Run-Dev.ps1`, entre otros auxiliares locales | Conservar; no son prueba de código desplegado |
| Git `D:\Proyectos\API_dev` | `NO_DISPONIBLE` (no es repositorio Git) | No inicializar; comparar mediante inventario y SHA del paquete |

## Ausencias comprobadas

- No hay endpoint en el frontend para chat ni backend RAG local identificado.
- No se encontró un contrato de Mantarraya para listar otros usuarios/pantallas dentro del scope de un operador ni para devolver motivo de denegación de pantalla.
- No se encontró un contrato de Mantarraya para consulta de terceros dentro del scope del operador ni motivo de denegación de pantalla.
- La DB fue reportada disponible por el PO; no se ejecutó una consulta SQL ni se valida todavía el esquema remoto.
- El nombre del setting fue especificado por PO, pero no se verificó que el runtime `.env.dev` lo inyecte al contenedor.

## Próximo preflight tras respuestas

1. Validar esquema/SP contra SQL DEV y terminar el mapping de empaquetado de la API principal, `Utilerias` y `Hineba.AlphaInventory`.
2. Implementar `RAG-MarVirtual` dentro del proyecto principal y comprobar el paquete para `mantarraya-dev`.
3. Verificar contratos en código y esquema/SP en SQL DEV. Registrar nombres/estructuras necesarias, no valores personales.
4. Verificar que `FaroChat__Foundry__ApiKey` llegue desde `.env.dev` sin leer su valor. PO la captura en Mac cuando el backend esté listo.
5. Probar sin clave que API inicie/chat reporte el mensaje aprobado; con clave ingresada por PO, probar llamada real a `faro-chat` sin mostrarla.

## Referencias Microsoft consultadas

- [Responses API: Create a model response](https://learn.microsoft.com/en-us/azure/foundry/reference/rest/create-response)
- [Structured outputs en Responses API](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/structured-outputs)
