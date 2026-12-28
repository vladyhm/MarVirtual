# SPEC 015 — Diferencias pendientes de publicar en Azure

**Fecha de revisión:** 2026-12-16, 20:42, America/Mexico_City (UTC−06:00).  
**Solicitud:** comparar SPEC015 con Azure y enlistar pendientes DB/API/Angular.  
**Alcance ejecutado:** lectura de fuentes, documentos, huellas históricas, Swagger público, archivos Web públicos y metadatos SQL. No se ejecutaron migraciones, SP de negocio, publicaciones ni pruebas que modifiquen cuentas, permisos o conversaciones. Las rutas de fuentes de este reporte se expresan desde la raíz del workspace.

## Resultado

**Falta publicar SPEC015 en las tres capas.** La funcionalidad nueva permite vincular un Usuario existente con un Rol mediante el conector Roles–Usuarios, con búsqueda, selección, revisión, consulta de estado, Guardar y Cancelar.

| Capa | Observado en Azure | Pendiente |
|---|---|---|
| DB `sql-mantarraya/MarVirtualDb` | Existen `MARVIRTUAL`, las siete tablas utilizadas y las 18 columnas verificadas por el preámbulo de la migración. Existen `CompanyApplicationLink_v1` y `RoleScreenLink_v1`. No existe `UserRoleLink_v1`. | Instalar únicamente el SP nuevo de SPEC015, tras preflight de publicación. |
| API TEST | Swagger RAG-MarVirtual responde 200 y contiene 45 rutas; incluye conectores anteriores e invitaciones. No contiene ninguna de las cuatro rutas `user-role-link/v1`. | Publicar desde la fuente Windows conciliada en `../API_dev`, conservando los cambios anteriores. |
| Angular ElFaro | Índice, cuatro archivos JS y tres CSS cotejados: 8/8 coinciden por SHA-256 con el manifiesto de la publicación anterior. Los JS cotejados no contienen `user-role-link/v1`. | Generar y publicar un build production completo con SPEC015 en el prefijo `ElFaro/`. |

## DB: script que falta

Fuente: `../API_dev/DataBase/RAG-MarVirtual/SPEC015/001_UserRoleLink.sql`.

- Crea o actualiza `MARVIRTUAL.UserRoleLink_v1`, con `@Action`, `@Query`, `@UserId` y `@RoleId`.
- Acciones: `SEARCH_USERS`, `SEARCH_ROLES`, `STATUS` y `SAVE`.
- Busca cuentas elegibles y Roles de aplicaciones activas con al menos una pantalla activa.
- Al guardar, inserta en `security.UserRoles` y, si falta, crea la membresía en `security.ApplicationUsers` dentro de la misma transacción serializable. Deriva la aplicación del Rol seleccionado.
- Conserva Roles previos; rechaza membresías inactivas e inconsistencias. Repetir una asignación existente devuelve su estado sin duplicarla.
- No agrega tablas, columnas, índices, usuarios, Roles ni pantallas. La instalación del procedimiento no realiza asignaciones de acceso.

Ejecutar en una conexión cuyo catálogo sea **MarVirtualDb**; el archivo no contiene `USE` ni el nombre de otra base. No es necesario volver a ejecutar el paquete inicial de Faro, aprovisionar ELFARO/FARO_ADMIN o repetir la corrección Google.

Antes de instalar, cotejar el permiso efectivo `EXECUTE` del principal SQL real de API TEST. Esta revisión no impersonó ese principal ni acreditó sus permisos efectivos. Si no tiene cobertura heredada, preparar un permiso limitado al SP nuevo; no se identifica aquí un GRANT general necesario ni se aplicó alguno.

Evidencia: `SQL_AZURE.json` y `FUENTES_Y_COMPARACION.json`. El preflight autenticado y la lectura posterior se hicieron en dos conexiones independientes; base, servidor esperado y visibilidad de definiciones confirmados. No se abrió una nueva conexión a SQL DEV: la definición DEV se cotejó contra la fuente y la evidencia de SPEC015.

## API: cambios que faltan

Publicar la aplicación completa desde `../API_dev/Mantarraya.Auth.Api`; los archivos siguientes describen el delta, no un despliegue parcial de archivos C#.

| Archivo relativo a `../API_dev` | Cambio |
|---|---|
| `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualUserRoleLinkController.cs` | Nuevo controlador con autorización Faro, validación de solicitudes, búsquedas, estado, Guardar y errores controlados. |
| `Mantarraya.Auth.Api/Data/UserRoleLinkRepository.cs` | Nuevo acceso parametrizado al SP. Reutiliza `Sql:ConnectionString` o `DefaultConnection`. |
| `Mantarraya.Auth.Api/Models/RagMarVirtual/UserRoleLinkContracts.cs` | Nuevos contratos de solicitud, opciones, estado y errores. |
| `Mantarraya.Auth.Api/Program.cs` | Única diferencia contra la fuente de la publicación de invitaciones: registro `AddScoped<UserRoleLinkRepository>()`. |
| `Mantarraya.Auth.Api.Tests/Spec015UserRoleLinkContractTests.cs` | Nuevas pruebas contractuales; pertenecen a validación, no al contenido runtime. |
| `Mantarraya.Auth.Api.Tests/Program.cs` | Entrada para ejecutar esas pruebas; no se despliega como API. |

Cuatro rutas nuevas, todas **POST**, bajo `/api/RAG-MarVirtual/user-role-link/v1`:

1. `/users/search`
2. `/roles/search`
3. `/status`
4. `/save`

Reutilizan Bearer y la policy existente `RagMarVirtualAdmin`. La autenticación HTTP pertenece a la API; el SP recibe parámetros de operación, no un BearerToken. No se identifican nuevas claves, modelos IA, Key Vault, Google Client ID, correo ni permisos Foundry necesarios para SPEC015.

Destino cotejado: `https://mantarraya-auth-api-test-h0h3aqepcjfpg5gv.canadacentral-01.azurewebsites.net`. No se propone sustituir la instancia que utiliza HINEBA.

## Angular: cambios que faltan

Archivos bajo `MarVirtualWeb/src/app/features/access-admin/`:

- Nuevos: `models/user-role-link.models.ts` y `services/user-role-link-api.service.ts`.
- Modificados: `pages/access-admin-page.ts`, `.html`, `.scss` y `.spec.ts`.
- Modificados: `components/entity-relationships/entity-relationships.component.ts`, `.html`, `.scss` y `.spec.ts`.

Incluyen el conector Roles–Usuarios, su estado seleccionado y foco, panel guiado, selección por ID desde referencias del chat o búsquedas, precarga del dato disponible, revisión de la pareja, alertas, Guardar/Cancelar y consulta de estado ante resultado incierto. El botón existente de alta de Rol se conserva.

También se conserva `tools/faro-qa-runner/test/user-role-link-authz-probe.test.mjs` como herramienta de QA; no forma parte de los archivos que se suben a Storage.

Build futuro: `npm run build -- --configuration production --base-href /ElFaro/`, desde `MarVirtualWeb/`. Publicar los archivos generados de la aplicación, incluido `index.html` y todos sus chunks, en `$web/ElFaro/` de `marvirtualweb`. No mezclar chunks de builds diferentes.

La configuración production ya apunta a API TEST y mantiene el login exclusivo de Google mediante `app.routes.production.ts`. SPEC015 no exige cambiar ese acceso.

## Conservación de HINEBA y validación disponible

- Se cotejaron 28 entradas de los manifiestos anteriores: 26 coinciden exactamente; solo cambiaron `Program.cs` de API y del ejecutor de pruebas. Sus fuentes base existen y sus SHA-256 coinciden con el manifiesto anterior; el diff confirma únicamente el registro del repositorio y la entrada de pruebas SPEC015, respectivamente, además de líneas vacías en el ejecutor.
- Las coincidencias incluyen contratos/repositorio/mapeador HINEBA, inventario móvil, OCR, TURNNO, SkiaSharp, parser del chat e invitaciones. No se detecta cambio de SPEC015 en esas fuentes.
- En la instancia Azure utilizada por HINEBA, Swagger `Auth` respondió 200 (17 rutas) y `RAG-INVENTORY` respondió 200 (22 rutas). Su grupo `RAG-MarVirtual` devolvió 404; esto no significa que HINEBA esté caído. No se ejecutó un recorrido funcional HINEBA en esta revisión.
- La instalación del SP es aditiva. Su uso posterior desde Faro sí puede conceder un Rol de HINEBA si un administrador lo selecciona expresamente; ese es el efecto funcional autorizado del nuevo flujo, no una modificación automática de accesos durante la instalación.
- Evidencia previa de SPEC015: build API staging Release sin errores; pruebas contractuales SPEC015 30/30, SPEC013 19/19 y SPEC014 31/31; Angular 201/201 y build satisfactorio. Son resultados documentados de DEV, no pruebas nuevas de esta revisión ni validación en Azure.
- SPEC015 quedó `CLOSED` por excepción del PO con QA L3 `PARTIAL`. Permanecen sin acreditación completa el login efectivo del usuario sintético en la aplicación destino, el fallo provocado dentro de transacción/respuesta perdida y la matriz integral de alertas/accesibilidad. No corresponde anunciar QA completo ni ausencia absoluta de impacto.

## Orden de publicación propuesto

1. Confirmar recuperación y preflight del destino, respaldo de la versión vigente y permisos efectivos del principal API.
2. Instalar solo `001_UserRoleLink.sql` en MarVirtualDb y cotejar objeto/firma.
3. Publicar API TEST desde Visual Studio y comprobar las cuatro rutas, autorización y operación contra el SP.
4. Publicar el build production de Angular en `ElFaro/`, comprobar Google y el nuevo conector; realizar regresión focal de Faro/HINEBA con datos controlados expresamente autorizados.

Este documento es un inventario de pendientes; no ejecuta ni autoriza esa publicación.

## Evidencia de esta revisión

- `HTTP_AZURE.json`: Swagger TEST y hashes de archivos Web públicos.
- `SQL_AZURE.json`: preflight y metadatos de Azure.
- `FUENTES_Y_COMPARACION.json`: inventario de fuentes, SHA-256 y comparación contra huellas anteriores.
- `HINEBA_HTTP.json`: disponibilidad de grupos Swagger HINEBA.
- Scripts de lectura: `tmp/spec015-azure-audit/`.
- Estado y residuales originales: `handoffs/015-ligue-usuario-rol/CURRENT_TASK.md`, `DEV_REPORT.md`, `TEST_REPORT.md` y `CLOSURE.md`.
- Git workspace: `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`; API: `codex/spec014-role-screen-link`, HEAD `229e1985310e22a262cdaf3c4cc2e3805fd12743`. Ambos árboles contienen cambios previos sin commit; sus HEAD no identifican por sí solos las versiones publicadas.
