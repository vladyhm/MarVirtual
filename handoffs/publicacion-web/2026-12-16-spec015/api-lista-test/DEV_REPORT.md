# SPEC015 — API Windows preparada para publicar en TEST

**Fecha:** 2026-12-16, 20:52, America/Mexico_City (UTC−06:00).  
**Solicitud vigente:** revisar `API_dev`, conservar HINEBA y preparar publicación en TEST desde Visual Studio. Sin publicar.  
**Resultado técnico:** **LISTA PARA PUBLICAR EN TEST**. No fue necesario modificar código, dependencias, perfiles, permisos ni configuración de Azure.

Las rutas de archivos se expresan desde la raíz de MarVirtualPlatform, salvo las identificadas como relativas a API_dev. Esta entrega complementa la revisión histórica y no modifica el cierre ni el dictamen QA original de SPEC015.

## Contenido y validaciones

| Comprobación ejecutada | Resultado |
|---|---|
| Build Release del proyecto de pruebas, API y dependencia Hineba.AlphaInventory | PASS: 0 errores, 54 advertencias. |
| Suite local de regresión | PASS: 350 pruebas, incluye HINEBA, OCR, TURNNO, SkiaSharp, autorización, chat e invitaciones. |
| Contratos SPEC013 / SPEC014 / SPEC015 | PASS: 19/19, 31/31 y 30/30, respectivamente. Son pruebas de contrato/fuente; no sustituyen pruebas funcionales SQL. |
| Preparación local `dotnet publish`, Release, win-x86, framework-dependent | PASS. Se generó únicamente una carpeta de comprobación local; no se utilizó MSDeploy ni se envió contenido a Azure. |
| Contenido de publicación | PASS: API, Hineba.AlphaInventory, SkiaSharp y nativa x86, seis plantillas HTML y avisos de licencia presentes; ImageSharp ausente. La nativa Skia x86 coincide por SHA-256 con la entrega anterior validada. |
| Configuración runtime de API TEST | Lectura confirma .NET 8 y proceso de 32 bits; compatible con la preparación local win-x86. Sin cambios. |
| SQL Azure: preflight y definición del SP instalado por el PO | PASS: servidor/base esperados, autenticación y visibilidad verificadas en conexión independiente; `MARVIRTUAL.UserRoleLink_v1` existe y coincide con la fuente Windows, normalizando encabezado DDL y finales de línea. Firma correcta de cuatro parámetros. |
| Configuración SQL efectiva de API TEST | PASS: `DefaultConnection` apunta al destino esperado. Se leyó solo en memoria, sin almacenar valores. |
| Permiso del principal SQL real de API TEST | PASS: conexión autenticada y `HAS_PERMS_BY_NAME(...,'EXECUTE')=1` para el SP nuevo. No requiere GRANT adicional. No se ejecutó el SP. |

Los archivos de SPEC015 están en `../API_dev`: controlador `RagMarVirtualUserRoleLinkController`, repositorio `UserRoleLinkRepository`, modelos `UserRoleLinkContracts`, registro DI en `Program.cs` y pruebas contractuales. El registro del repositorio es la única diferencia en `Program.cs` frente a la fuente conservada de la última entrega de invitaciones.

La primera comparación del texto SQL mostró una diferencia de acentos causada por la decodificación de salida de sqlcmd. Se corrigió el lector para transportar la definición como hexadecimal UTF-16 y decodificarla en memoria: la comparación final coincide. No se modificó SQL para resolver esta comprobación.

## Compatibilidad comprobada

Se generó OpenAPI desde los ensamblados candidatos sin iniciar la API ni conectar a SQL y se comparó con Swagger público actual:

| Contrato | Publicado → candidato | Resultado |
|---|---|---|
| TEST Auth | 19 → 19 rutas | Mismas rutas, operaciones y esquemas existentes. |
| TEST RAG-INVENTORY | 22 → 22 rutas | Mismas rutas, operaciones y esquemas existentes. |
| TEST RAG-TURNNO | 13 → 13 rutas | Mismas rutas, operaciones y esquemas existentes. |
| TEST RAG-MarVirtual | 45 → 49 rutas | Conserva todos los contratos existentes; agrega únicamente las cuatro rutas SPEC015. |
| Instancia HINEBA RAG-INVENTORY | 22 → 22 rutas | Mismas rutas, operaciones y esquemas existentes. |
| Instancia HINEBA Auth | 17 → 19 rutas | Conserva rutas/esquemas existentes; suma las dos rutas Google ya presentes en TEST y documenta adicionalmente 503 en logout. Estas diferencias son anteriores a SPEC015. No se eliminan respuestas existentes. |

Rutas nuevas, todas POST y protegidas por la policy Faro existente:

- `/api/RAG-MarVirtual/user-role-link/v1/users/search`
- `/api/RAG-MarVirtual/user-role-link/v1/roles/search`
- `/api/RAG-MarVirtual/user-role-link/v1/status`
- `/api/RAG-MarVirtual/user-role-link/v1/save`

El nuevo cotejo de 28 huellas de fuentes anteriores conserva 26 coincidencias exactas. Las dos diferencias corresponden exclusivamente al registro DI y a la entrada del ejecutor de pruebas SPEC015. Coinciden las fuentes de HINEBA, inventario móvil, OCR, TURNNO, SkiaSharp, parser e invitaciones. El delta específico SPEC015 es aditivo.

## Publicación desde Visual Studio

1. Abrir `../API_dev/Mantarraya.sln` y seleccionar el proyecto **Mantarraya.Auth.Api**.
2. Elegir **Publicar → mantarraya-auth-api-test - Web Deploy**, configuración **Release**.
3. Confirmar destino **mantarraya-auth-api-test** y URL `https://mantarraya-auth-api-test-h0h3aqepcjfpg5gv.canadacentral-01.azurewebsites.net`.
4. Publicar desde ese proyecto/perfil. La instancia `mantarraya-api-dev` que utiliza HINEBA no es el destino de esta entrega.
5. Tras la publicación, comprobar las cuatro rutas nuevas y realizar smoke autorizado de Google, Faro y compatibilidad HINEBA. El candidato revisado incorpora todas las fuentes anteriores: no reemplazarlo por el paquete DEV de la Mac.

El perfil se inspeccionó sin leer ni registrar credenciales de publicación. No se modificó. No se creó ZIP ni paquete para entregar al PO; la carpeta `tmp/spec015-api-ready/publish-win-x86/` es únicamente evidencia local de preparación.

## Límites y conservación del estado real

- No se detectaron incompatibilidades en las fuentes y contratos revisados. Esto no acredita un recorrido HINEBA completo contra el binario una vez publicado en TEST; ese smoke permanece posterior a la publicación.
- No se ejecutó Save en Azure, no se alteraron usuarios o Roles, no se crearon fixtures, no se enviaron correos y no se generaron conversaciones.
- SPEC015 conserva su cierre por excepción con QA L3 `PARTIAL`: login efectivo del usuario sintético en destino, fallo dentro de transacción/respuesta perdida y matriz integral de alertas/accesibilidad siguen sin acreditación completa.
- `git diff --check` encontró líneas vacías adicionales preexistentes al final de `../API_dev/DEV_REPORT.md` y del ejecutor de pruebas. No afectan compilación/publicación; no se reformateó código ajeno para esta revisión.
- API: rama `codex/spec014-role-screen-link`, HEAD `229e1985310e22a262cdaf3c4cc2e3805fd12743`, con cambios sin commit preexistentes. El candidato se identifica con SHA-256 en `FUENTES_VERIFICADAS.json` y huellas de binarios en `CONTENIDO_PUBLICACION_LOCAL.json`. No hubo commit/push.

## Evidencia

En esta carpeta: `RESULTADO.json`, `BUILD.json`, `TESTS.json`, `PUBLISH_LOCAL.json`, `CONTENIDO_PUBLICACION_LOCAL.json`, `PERFIL_TEST.json`, `SQL_INSTALADO.json`, `CONFIG_Y_PERMISO_API.json`, `COMPARACION_OPENAPI.json`, `DIFERENCIA_AUTH_HINEBA.json`, `FUENTES_VERIFICADAS.json`, OpenAPI candidatos/publicados y logs de ejecución. Los scripts de comprobación están en `tmp/spec015-api-ready/`.
