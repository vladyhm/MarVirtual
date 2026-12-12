# T004 — Preflight SQL autenticado y límites de compatibilidad

- **Productor/ejecución:** Developer, DEV-007-001, B-007-001/T004.
- **Ejecución:** 2026-12-07T16:55:10-06:00, America/Mexico_City; `sqlcmd`, salida 0.
- **Autorización:** PO-007-DEV-011. T004 permite lectura; no migración, SP, DDL/DML, grant, elevación, cambio de servicios o de principal.
- **Resultado T004:** PARTIAL. Identidad, permisos mínimos, metadata, dependencias y colisiones comprobados ahora. Compatibilidad completa SET/determinismo/indexabilidad de escritores sin acreditar; bloquea aplicar índices/migración y sus consumidores dependientes, no las ramas aisladas autorizadas.

## Conexión y comandos saneados

Destino `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`. Fuente autorizada `.secrets/Credenciales.env`, leída en memoria y validada por coincidencia exacta de destino/base/principal. `SQLCMDPASSWORD` solo en el entorno efímero del hijo, retirada después de arrancar y en `finally`; proceso padre sin esa variable. Sin `-P`, autenticación integrada, otra identidad o SSMS del PO.

```powershell
sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -l 8 -b -Q "<batch de lectura descrito abajo>" -h -1 -W -s "|"
```

El batch ejecutó primero `SET NOCOUNT ON; SELECT DB_NAME(),SUSER_SNAME(),USER_NAME();` y una guarda que aborta si cualquiera no coincide exactamente. Resultado actual: `MarVirtualDb_Dev | marvirtual_dev | marvirtual_dev`. No se usa el PASS de la investigación anterior como preflight actual.

Las consultas posteriores usaron `HAS_PERMS_BY_NAME`, `SESSIONPROPERTY`, `sys.dm_exec_sessions` agregado por clase de cliente sin login/host/SQL de terceros, `sys.columns/types/default_constraints`, `sys.indexes/index_columns`, `sys.foreign_keys`, `sys.triggers/check_constraints`, `sys.objects`, `sys.dm_exec_describe_first_result_set` y `sys.procedures/sql_modules`. Las únicas lecturas de datos fueron agregados de colisiones, sin devolver nombres/códigos o filas de negocio.

## Permisos mínimos observados

| Comprobación de solo lectura | Valor |
|---|---:|
| CREATE TABLE en base | 1 |
| CREATE PROCEDURE en base | 1 |
| ALTER esquema MARVIRTUAL | 1 |
| ALTER esquema security | 1 |
| ALTER security.GeneralCompanies | 1 |
| VIEW DEFINITION en base | 1 |
| EXECUTE MARVIRTUAL.Chat_AssertFaroAdmin, sin ejecutarlo | 1 |
| EXECUTE sys.sp_getapplock, sin ejecutarlo | 1 |
| VIEW SERVER STATE | 0 |
| VIEW SERVER PERFORMANCE STATE | 0 |

Los permisos acreditan capacidad técnica del principal para los objetos previstos; no eliminan las otras puertas de preparación ni autorizan ampliar alcance. No se solicitó ni concedió elevación.

## Esquema e impacto actuales

Se confirmaron cinco columnas: Id uniqueidentifier NOT NULL/default newsequentialid; Code nvarchar(50) NOT NULL y Name nvarchar(100) NOT NULL, ambas CI_AS; IsActive bit NOT NULL/default1; CreatedAt datetime2(7) NOT NULL/default sysutcdatetime. PK Id y UQ Code están habilitadas y sin filtro. Name no tiene UQ. Los objetos operativos007 no existen todavía; tampoco se observaron claves calculadas007 entre las columnas devueltas.

La descripción estática de `SELECT LTRIM(RTRIM(Code)) COLLATE SQL_Latin1_General_CP1_CI_AS AS FaroCodeKey, LTRIM(RTRIM(Name)) COLLATE SQL_Latin1_General_CP1_CI_AS AS FaroNameKey FROM security.GeneralCompanies` devolvió tipos nvarchar(50)/nvarchar(100), collation esperada y error_number NULL. Describir el result set **no ejecuta filas ni demuestra que un índice calculado ya compiló o sea indexable**. No hay COLUMNPROPERTY de columnas007 inexistentes que pueda presentarse como PASS. La prueba representativa T005/T006 deberá acreditar determinismo/precisión/indexabilidad y SET de creación/DML antes de T010.

Conteos actuales: **21 FK entrantes, 0 salientes, 0 triggers y 0 CHECK** de GeneralCompanies. Todas las FK entrantes observadas están habilitadas y con NO_ACTION en UPDATE/DELETE:

```text
FK_CompanyApplications_GeneralCompanies
FK_FamilyPriceLists_Spec006_Company
FK_HinebaMobileStockOperations_Company
FK_HinebaProductImages_Company
FK_InventoryBrand_Company
FK_InventoryFamily_Company
FK_InventoryPF_Company
FK_InventoryPriceLists_Company
FK_InventoryPrices_Company
FK_InventoryProductAliases_Company
FK_InventoryProductPurchases_Company
FK_InventoryProductSuppliers_Company
FK_InventoryProducts_Company
FK_InventoryPurchases_Company
FK_InventoryRecentSearches_Company
FK_InventorySaleItems_Company
FK_InventorySales_Company
FK_InventoryStockBalances_Company
FK_InventoryStockMovements_Company
FK_InventorySuppliers_Company
FK_InventoryUnit_Company
```

Agregados bajo SQL_Latin1_General_CP1_CI_AS, sin filtro de actividad:

| Agrupación ejecutada | Grupos duplicados | Filas en grupos duplicados |
|---|---:|---:|
| Name almacenado | 0 | 0 |
| LTRIM(RTRIM(Name)) | 0 | 0 |
| LTRIM(RTRIM(Code)) | 0 | 0 |

Estos resultados no sustituyen el conteo bajo exclusión en la futura migración. Si aparece un conflicto, bloquear sin limpiar/fusionar/renombrar filas. No se aplicó ninguna corrección.

## SET y escritores: puerta no satisfecha todavía

| Evidencia actual | ANSI_NULLS | ANSI_PADDING | ANSI_WARNINGS | ARITHABORT | CONCAT_NULL_YIELDS_NULL | QUOTED_IDENTIFIER | NUMERIC_ROUNDABORT |
|---|---:|---:|---:|---:|---:|---:|
| Sesión sqlcmd de lectura actual | 1 | 1 | 1 | **0** | 1 | **0** | 0 |
| Una sesión SQLCLIENT visible, agregada | 1 | 1 | 1 | **0** | 1 | 1 | No visible por esta consulta |
| Siete sesiones SSMS visibles, mínimos agregados | 1 | 1 | 1 | **0** | 1 | 1 | No visible por esta consulta |

No se registraron login, host, usuario real, SQL o credenciales de esas sesiones. Ver sesiones no prueba que sean todos los escritores ni que una sesión concreta haya ejecutado DML sobre GeneralCompanies. Los permisos VIEW SERVER/PERFORMANCE STATE son0: no se dispone de inventario completo verificable de conexiones/escritores. No se transforma una lectura en prueba de DML compatible.

Los dos módulos de consulta de security/MARVIRTUAL que referencian GeneralCompanies tienen `uses_ansi_nulls=1` y `uses_quoted_identifier=0`:

| Módulo leído, no ejecutado | SHA-256 de definición |
|---|---|
| MARVIRTUAL.Chat_ExploreAccess | `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` |
| MARVIRTUAL.Chat_ListEntities | `9B9E09D2439932FD12DBD9EF3926739D81457AE0FFBAF5F91A131A1E4C34A00C` |

Son lectores existentes; QUOTED_IDENTIFIER0 en esos módulos no demuestra un fallo funcional actual ni autoriza modificarlos. La búsqueda estática en las fuentes API oficiales no encontró declaraciones ARITHABORT/NUMERIC_ROUNDABORT/QUOTED_IDENTIFIER que acrediten una política de escritor. El futuro SP007 todavía no existe. PERSISTED por sí solo no satisface los SET exigidos; no se declara compatibilidad global por los metadatos anteriores.

**Alternativas verificables sin elevar permisos ni aplicar SQL:** revisar el código/configuración de apertura de cada consumidor identificado con su responsable y capturar su propia consulta SESSIONPROPERTY; documentar los SET parse-time del nuevo SP y los SET de su ejecución; obtener del responsable un inventario/acuse de consumidores y sus opciones sin secretos. Una consulta de sesión propia puede acreditar ese consumidor, no todos. Las pruebas de determinismo/índices/DML representativas corresponden al entorno aislado autorizado T005/T006 y no se ejecutaron dentro de T004.

**Condición de salida:** acreditar el escritor007 y los consumidores relevantes, sus opciones requeridas, prueba representativa de índices y compatibilidad, preservando los lectores y la tabla compartida. Coordinator decidirá el orden de las tareas independientes de preparación; no se aplicará T010 con esta puerta PARTIAL. Cambiar grants, servidor o consumidores externos no es una solución implícita.

## Actualización estática DEV-007-002 — 17:03:04 America/Mexico_City

Coordinator asignó únicamente precisar el inventario de fuentes y el control SET del futuro procedimiento. Se hicieron búsquedas/lecturas y consulta de documentación oficial, sin nueva conexión SQL, DDL/DML, ejecución SP, cambio API o modificación de fixtures. El preflight real de las 16:55:10 sigue siendo el último; esta revisión no reemplaza sus observaciones.

Antes de actualizar, versión completa preservada en `../snapshots/DEV-sql-preflight-v001.md`. La aprobación registrada sigue siendo PO-007-DEV-011; esta asignación no amplía destinos ni autoriza cambios de consumidores externos.

### Inventario estático acotado

La copia Mac congelada es `../API_dev/comparaciones/spec007-20261207-165339/referencia-mac/`; su tar y mapeo están en [DEV-source-manifest.md](DEV-source-manifest.md). Se buscaron referencias a GeneralCompanies/SqlConnection/opciones SET en sus fuentes, en `MarVirtualWeb/src`, `MarVirtualWeb/scripts`, los tests de SPEC005/006/007 y `../Hineba/Shared`, excluyendo dependencias, bin/obj, snapshots y evidencia histórica. No se investigaron otros sistemas o SQL dinámico externo como si fueran parte del inventario.

| Consumidor / fuente, relativa a la raíz de trabajo | Referencia y clasificación verificadas |
|---|---|
| Copia Mac `MarVirtualPlatform/API/Mantarraya.Auth.Api/Data/HinebaCatalogRepository.cs:75,94` | Dos referencias directas a `security.GeneralCompanies`, ambas EXISTS de lectura para autorización. Apertura `new SqlConnection`/`OpenAsync` en líneas777–783; no bloque SET propio observado |
| Copia Mac `MarVirtualPlatform/API/Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs:14,22–35` | Crea/abre SqlConnection y llama Chat_ListEntities/Chat_ExploreAccess por SP. Escrituras de historial en líneas76–78 apuntan a Chat_SaveConversationTurn, no a un alta general de compañía. No política SET de escritor observada |
| Copia Mac `MarVirtualPlatform/API/Mantarraya.Auth.Api/Mantarraya.Auth.Api.csproj:20` | Microsoft.Data.SqlClient **6.1.3**. La versión del paquete no acredita por sí sola los SET efectivos de una sesión |
| Plataforma `MarVirtualWeb/src` y `MarVirtualWeb/scripts` | Sin referencia física a GeneralCompanies en las extensiones de fuente examinadas; el cliente sigue la API, no un escritor SQL directo localizado |
| Plataforma `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql:111–116` | **Escritor de pruebas conocido**: INSERT/UPDATE de la compañía sintética propia. El encabezado declara NOCOUNT/XACT_ABORT pero no el conjunto SET completo requerido por índices calculados; las opciones de su eventual invocador no quedan acreditadas solo por este archivo. No se ejecutó ni modificó; SPEC006 cerrada y fixture compartido conservado |
| `../Hineba/Shared/Hineba.AlphaInventory/` y `Hineba.AlphaInventory.Tests/AlphaInventoryTestData.cs` | Se examinaron las fuentes disponibles; sin referencias GeneralCompanies/SqlConnection/SET SQL localizadas. Son límites del Shared disponible, no de todo HINEBA ni de sus sistemas externos |

No se encontró DML directo de producto a GeneralCompanies en los textos estáticos examinados. Eso no prueba que no haya otro escritor, generador dinámico o consumidor fuera del inventario. Los dos SP visibles de lectura y sus flags registrados arriba no se reclasifican como escritores.

Huellas de las fuentes examinadas:

| Fuente | SHA-256 |
|---|---|
| Copia Mac `Data/HinebaCatalogRepository.cs` | `7428F6D322E25608C6C8F129ACCEA115E6B18A1B5F6D4C8303DAAFD0BCA7AC05` |
| Copia Mac `Data/RagMarVirtualRepository.cs` | `370BCAAE82C5EDDFC358C94330EEF253E6AA14E7D2805859AC8AC14273CB7B6B` |
| Copia Mac `Mantarraya.Auth.Api.csproj` | `7DBA0CACA66AF95CFA0E00B091375D2B5947B2CD31DA24EFA9697692F5BFB966` |
| Fixture006 `Chat68.SharedDev.sql` | `ABBC3F1E6F76F64FC8A61A14A078B7DCFB5F9C4D607414A54F215840E445D35E` |
| Shared `Hineba.AlphaInventory/AlphaInventoryLineParser.cs` | `E65478A4361648E80E2AD5067D9D8FB397488A7F31CB999A5B87739D78D5E37F` |
| Shared `Hineba.AlphaInventory/Hineba.AlphaInventory.csproj` | `DFB15367C50F9BC35FCA38DB93C7EEC37FE6B791CD0EBFA5C578C423FF1805FA` |
| Shared `Hineba.AlphaInventory.Tests/AlphaInventoryTestData.cs` | `6C50E2E3B8E78BB2ABC3B330A3C1D22629DB8763D142C9B4796B3C915DC1E8AB` |

### Qué puede encapsular el nuevo SP — diseño, no ejecución

El DML de compañía007 puede ejecutarse con opciones explícitas sin cambiar opciones globales. Antes de CREATE/ALTER debe establecerse **ANSI_NULLS ON y QUOTED_IDENTIFIER ON**, capturadas en el módulo. Poner QUOTED_IDENTIFIER solamente dentro del cuerpo no corrige el SQL estático: usa el valor de creación/alteración. [Microsoft Learn, QUOTED_IDENTIFIER](https://learn.microsoft.com/en-us/sql/t-sql/statements/set-quoted-identifier-transact-sql?view=sql-server-ver17).

En el cuerpo, antes de cualquier DML, el procedimiento puede establecer **ANSI_PADDING, ANSI_WARNINGS, ARITHABORT y CONCAT_NULL_YIELDS_NULL ON**, y **NUMERIC_ROUNDABORT OFF**. Las opciones de ejecución fijadas por un SP se restauran al retornar. Esto describe un mecanismo, **no prueba que solo los SET internos cubran todos los llamadores**: la sonda posterior T005 encontró SQL1934 y exige inicialización de conexión antes del RPC para la ruta compatible comprobada, como se registra abajo. Un lector con opciones distintas puede omitir el índice en su plan; ello no acredita fallo de lectura ni autoriza modificar el lector. [Microsoft Learn, SET Statements](https://learn.microsoft.com/en-us/sql/t-sql/statements/set-statements-transact-sql?view=sql-server-ver17).

La observación ARITHABORT0 se conserva como flag, no como una ejecución DML fallida. No se ensayó DML sobre índices calculados y no se infiere compatibilidad completa de una sesión a partir de un solo flag. No se propone cambiar servidor, base, política global o grants para corregirlo.

**Demostración pendiente:** T005/T006, en base aislada representativa autorizada, deberán crear las expresiones/índices y el SP con opciones capturadas verificables, llamar desde conexiones con opciones iniciales diferentes, comprobar opciones durante el DML y restauración posterior, unicidad concurrente y lectores existentes. También deberán acreditar determinismo/precisión/indexabilidad mediante metadata de los objetos realmente creados; este análisis no ejecutó ese ensayo.

El fixture006 es un batch directo y no quedaría protegido por los SET internos del SP007. Si su ejecución futura fuera necesaria, su invocador debe acreditar opciones compatibles dentro de la autorización correspondiente; no se altera una SPEC cerrada como atajo. Los escritores externos siguen sin inventario/acuse completo; los permisos DMV faltantes permanecen0. Alternativa sin elevar: cada responsable puede aportar su consulta de sesión propia/configuración y el alcance de sus escritores, sin credenciales o SQL de terceros.

**Conclusión actualizada:** T004 permanece **PARTIAL**, con una vía técnica concreta para el escritor007 y un inventario de fuentes más preciso. No hay PASS global SET ni permiso de aplicar T010. No se necesita inferir que todo consumidor es incompatible ni resolverlo con elevación: faltan la demostración aislada y la acreditación de los escritores relevantes fuera de este inventario.

## Precisión experimental T005 — LocalDB propia, 17:13–17:16 America/Mexico_City

Se preservó la versión previa en `../snapshots/DEV-sql-preflight-v002.md`. La [evidencia T005](DEV-T005-localdb-preparation.md) y sus JSON conservan el primer FAIL y la repetición diagnóstica, únicamente en bases LocalDB nuevas, ya eliminadas. No se consultó ni escribió DEV en ese experimento.

- Las expresiones sonda PERSISTED fueron deterministas/precisas/indexables y sus índices rechazaron colisiones Code/Name canónicas, incluidos inactivos. No eran los objetos finales T006.
- Aun con el SP sonda creado con ANSI_NULLS/QUOTED_IDENTIFIER ON y SET internos previos al INSERT, `NUMERIC_ROUNDABORT ON` del llamador produjo **SQL1934** mencionando NUMERIC_ROUNDABORT; `ANSI_WARNINGS OFF` aislado también produjo1934. Ambas acciones rechazadas dejaron cero filas. El error apunta a `security.T005_ProbeInsertCompany`, INSERT línea6.
- ARITHABORT OFF y QUOTED_IDENTIFIER OFF aislados fueron aceptados por el SP sonda y se restauraron en el llamador; no se generaliza ese resultado a otras combinaciones.
- **Inicializar las siete opciones requeridas en la conexión antes del RPC** produjo un INSERT correcto y observación interna compatible. Un INSERT directo con QUOTED_IDENTIFIER OFF/NUMERIC_ROUNDABORT ON fue rechazado1934; después de inicializar la conexión, su reintento dejó exactamente una fila sintética.

La hipótesis inicial de suficiencia universal de SET internos se conserva como **FAIL histórico**, no como permiso de migración. La vía corregida es local al futuro escritor007: inicializar explícitamente su conexión antes de ejecutar el SP, conservar opciones capturadas e internas y verificarlo contra T006/T007 reales. Este tramo no cambió el repositorio/API, clientes externos ni opciones globales. El fixture006 directo y otros escritores siguen sin acreditar compatibilidad. Permisos DMV sin cambios; T004 permanece **PARTIAL** y T010 bloqueado por su condición de salida.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar evidencia del escritor final y otros consumidores | Developer | PARTIAL; sondas LocalDB ejecutadas, SQL1934 histórico y ruta de conexión inicializada documentados | Verificar T006/T007 reales con inicialización antesRPC y recoger acuse de otros escritores relevantes antes de migrar |
| Resolver inventario/acuse que no está visible desde este principal | Coordinator | Sin elevación; no toda la información está disponible | Coordinar evidencia del responsable correspondiente y mantener bloqueo acotado de T010 |
