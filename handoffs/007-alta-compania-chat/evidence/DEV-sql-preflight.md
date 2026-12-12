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

## DEV-007-007 — ruta de inicialización previa al RPC y escritores adicionales

**Fecha/zona:** 2026-12-07T17:47:23-06:00, America/Mexico_City. **Asignación vigente:** SDD-007-018, continuación T004 exclusivamente de lectura estática. **Resultado:** PARTIAL. No se abrió conexión SQL DEV/LocalDB, se leyó SECRET, se ejecutó DDL/DML/SP ni se modificó API/SQL/SDD. Se releyó la evidencia anterior sin repetir sondas T005. Antes de este append se conservó `../snapshots/DEV-sql-preflight-v003.md`, SHA `E5BDFA9061FEF6387A36E4B5515B2F0B382F656CC0B5F2B899C0956F3B2A51DE`.

**Candidata007:** NO_DISPONIBLE. El script final `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` no existe en esta revisión y no se implementó T007. Las huellas de abajo identifican insumos revisados; no un paquete o proveedor007 probado. Inventario reproducible, opciones esperadas y hashes: [DEV-T004-set-route-20261207.json](DEV-T004-set-route-20261207.json), SHA `C36A1852758D9DBCE50DD6E5830F84DF155EA0CAD9F8DD4945CCC805685F78BD`.

### Ampliación del inventario de lectura

Se examinaron además los scripts locales `../API_dev/DataBase/RAG-MarVirtual/`:17 archivos con33 líneas que mencionan GeneralCompanies. Se localizaron tres escritores de pruebas históricos adicionales al fixture006; no se presume que estén activos ni que los scripts locales equivalgan a objetos actualmente desplegados.

| Archivo bajo ../API_dev/DataBase/RAG-MarVirtual | DML directo a GeneralCompanies | SHA-256 |
|---|---|---|
| `900_SPEC005_IntegrationHarness.sql` | INSERT línea24 | `52528AAF700B3769E5A888B8F808A2B2035C96E9F1722A37BC582E97F4968471` |
| `902_SPEC005_PresentationSeed.sql` | INSERT línea17 | `CACD422A7DA5ADD29D4B3CA91DE3F06D1E9D8F16C7F2A310EBCBA660EFFE5A95` |
| `902_SPEC005_PresentationReset.sql` | DELETE línea25 | `C2FE40A97701A2088862CA7DBCDB7CD485B91E2E2A2F706ED61131E15665E9F7` |

Los tres declaran NOCOUNT/XACT_ABORT, sin declaraciones explícitas de las siete opciones requeridas. No se ejecutaron o corrigieron. Sus invocadores deben acreditar las opciones si vuelven a usarse con los índices propuestos; los SET del SP007 no protegen estos batches directos. La búsqueda textual por tabla/esquema no constituye análisis completo de SQL dinámico, aliases o consumidores externos.

El código oficial y la copia Mac siguen coincidiendo para `Data/RagMarVirtualRepository.cs` (SHA `370BCAAE82C5EDDFC358C94330EEF253E6AA14E7D2805859AC8AC14273CB7B6B`) y `Data/HinebaCatalogRepository.cs` (SHA `7428F6D322E25608C6C8F129ACCEA115E6B18A1B5F6D4C8303DAAFD0BCA7AC05`). RAG crea conexión en línea14, abre en18/25/34 y llama SP sin inicialización SET explícita; Dapper abre implícitamente las rutas70/74/78. `AssertFaroAdminAsync` abre una conexión distinta: ejecutarlo no inicializa la conexión de otro método. Hineba conserva las dos lecturas EXISTS75/94 y apertura777–783. SqlClient6.1.3 permanece en csproj20; esa dependencia no prueba las opciones efectivas de cada sesión.

Se revalidaron los límites de `../API_dev/Utilerias` (seis plantillas HTML, sin fuente SQL/C# localizada) y `../Hineba/Shared` (tres archivos C#/csproj enumerados por rg con sus exclusiones predeterminadas, sin GeneralCompanies/SqlConnection localizados), y las búsquedas en fuentes Angular/scripts. Las fuentes Shared identificadas en el JSON se leyeron/hasharon explícitamente; la enumeración no es garantía sobre archivos ignorados o todo HINEBA. El fixture006 conserva SHA `ABBC3F1E6F76F64FC8A61A14A078B7DCFB5F9C4D607414A54F215840E445D35E`, INSERT112/UPDATE114 sin inicialización completa acreditada.

### Ruta concreta que deberá implementar/verificar T007

Esta secuencia es recomendación técnica trazable a T005, **no código de producto implementado**:

1. Crear y abrir una conexión propia de la operación007 mediante la configuración API ya autorizada. No cambiar conexiones privadas, permisos o valores globales. No reutilizar una conexión global compartida entre solicitudes.
2. Inmediatamente después de cada `OpenAsync`, ejecutar como batch de texto las siete opciones y leerlas en **esa misma conexión**, antes de cualquier RPC del flujo007 o DML. No confiar en que el pool, la versión de SqlClient, el módulo o una llamada anterior en otra conexión las dejaron correctas.
3. Exigir seis valores1 y NUMERIC_ROUNDABORT0. NULL, discrepancia, error o cancelación abortan la operación y liberan la conexión antes del RPC; no continuar con opciones incompatibles. Cerrar el reader de diagnóstico antes del comando siguiente.
4. Llamar `MARVIRTUAL.Chat_CompanyRegistration` por `CommandType.StoredProcedure`, sobre la misma conexión inicializada, sin reapertura o comandos concurrentes entre medias; parámetros tipados conforme al contrato. El SP conserva la revalidación de autorización vigente; los SET no acreditan permiso de alta.
5. Si una recuperación/reintento abre otra conexión, repetir inicialización/verificación. Un resultado de ACCEPT incierto se resuelve mediante el identificador idempotente existente, sin fabricar otra operación. La transacción compañía+COMMITTED y sus bloqueos siguen perteneciendo al SP final, no al batch SET.

Batch de referencia **no ejecutado en este tramo**:

```sql
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;
SELECT SESSIONPROPERTY('ANSI_NULLS') AS ANSI_NULLS,
       SESSIONPROPERTY('ANSI_PADDING') AS ANSI_PADDING,
       SESSIONPROPERTY('ANSI_WARNINGS') AS ANSI_WARNINGS,
       SESSIONPROPERTY('ARITHABORT') AS ARITHABORT,
       SESSIONPROPERTY('CONCAT_NULL_YIELDS_NULL') AS CONCAT_NULL_YIELDS_NULL,
       SESSIONPROPERTY('QUOTED_IDENTIFIER') AS QUOTED_IDENTIFIER,
       SESSIONPROPERTY('NUMERIC_ROUNDABORT') AS NUMERIC_ROUNDABORT;
```

La [documentación de pooling de SqlClient](https://learn.microsoft.com/en-us/sql/connect/ado-net/sql-server-connection-pooling?view=sql-server-ver17) describe reutilización de conexiones físicas. La inicialización se exige en cada apertura lógica del escritor007; no se infiere que un SET de una operación anterior sobreviva al préstamo siguiente. Esto no requiere desactivar pooling ni cambiar lectores existentes.

El módulo final también debe crearse/alterarse bajo ANSI_NULLS/QUOTED_IDENTIFIER ON y acreditar esos flags en `sys.sql_modules`; QUOTED_IDENTIFIER dentro del cuerpo no reemplaza la opción capturada al crear el módulo. Los SET runtime del cuerpo son defensa adicional, con restauración al salir, sin sustituir la inicialización previa demostrada. Referencias: [QUOTED_IDENTIFIER](https://learn.microsoft.com/en-us/sql/t-sql/statements/set-quoted-identifier-transact-sql?view=sql-server-ver17) y [alcance de SET](https://learn.microsoft.com/en-us/sql/t-sql/statements/set-statements-transact-sql?view=sql-server-ver17).

### Indexabilidad: evidencia existente frente a validación final

La fuente T005 conserva SHA `86465118DF075D3F4473D0BE06945A0D3502C167074700A6DF7713324F77F712`: opciones15–24; expresiones/índices sonda145–154; propiedades238–248; inicialización269/296 y RPC304. Su JSON r2 acredita `CALLER_INITIALIZED`: seis opciones1 y NUMERIC_ROUNDABORT0 antes/dentro/después, INSERT aceptado. Las variantes NUMERIC_ROUNDABORT ON y ANSI_WARNINGS OFF conservaron SQL1934 línea6 pese al SET interno. Se mantiene el FAIL de suficiencia universal; no se realizó otra ejecución.

T005 comprobó IsDeterministic/IsPrecise/IsIndexable=1 y PERSISTED en ambas columnas **sonda**, con expresiones Unicode acotadas `LTRIM(RTRIM(Code/Name)) COLLATE SQL_Latin1_General_CP1_CI_AS`, y creó índices únicos sonda. Esto demuestra viabilidad técnica en LocalDB17.0.1155.3, no la definición final, compatibilidad DEV o concurrencia del proveedor007. PERSISTED no dispensa los requisitos SET. [Microsoft documenta los requisitos de los índices calculados](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/indexes-on-computed-columns?view=sql-server-ver17), incluidos propiedades, tipos y opciones de las conexiones que mantienen sus valores; un lector con opciones distintas puede no utilizar ese índice.

Antes de T010 quedan pendientes, en el orden autorizado por Coordinator: verificar T006/T007 reales y metadata de sus columnas/índices/flags; inicialización y pruebas del escritor final con distintos estados de conexión; colisiones y concurrencia; compatibilidad del fixture006 y los tres scripts anteriores si se usarán; inventario/acuse de escritores relevantes externos. El rollback no elimina esos índices o datos por rutina: se conserva la política aprobada del Plan, sin ejecutar cambios aquí.

Los permisos VIEW SERVER STATE/VIEW SERVER PERFORMANCE STATE0 y los flags de sesiones observados a16:55:10 son históricos, no revalidados en esta revisión. Sin elevación, la alternativa continúa siendo que cada responsable entregue su inventario y lectura de opciones en su propia conexión; no se puede declarar resuelta la brecha porque no se vean otros escritores. API Git revalidado: NO_DISPONIBLE (`rev-parse` salida128); plataforma main/HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol sucio conservado y SPECIFY_* ausentes. Ninguna evidencia estática cambia permisos, candidata o gates.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Integrar la precisión T004 | Coordinator | PARTIAL; ruta previa al RPC definida, escritores históricos adicionales identificados | Conservar T010 bloqueada y ordenar las dependencias sin elevar permisos |
| Verificar proveedor final y compatibilidad | Developer | T006/T007 no liberadas ni implementadas en este tramo | Al recibir asignación, implementar inicialización por conexión y probar objetos finales en entorno aislado autorizado |
| Completar inventario/acuse de escritores | Coordinator | Externos y opciones de invocadores de fixtures no acreditados | Recabar evidencia de responsables; no modificar clientes o fixtures cerrados como atajo |

## Reconciliación T004/T010 — candidato SPEC007, 2026-12-07

**Hora:** 23:04 America/Mexico_City. Se conserva arriba la lectura y el estado histórico de 16:55 como snapshot. Esta sección registra la verificación actual posterior al desarrollo y la ejecución autorizada por Coordinator; no reemplaza ese historial.

**Autorización y fuente:** Coordinator autorizó T010/T029 bajo PO-011 y Plan/Tasks aprobados después de revisar B002, hash del paquete, preflight, y regresiones. Se conserva la atestación PO-007-DEV-020: no hay escritores externos adicionales fuera de rutas/pruebas del proyecto. Los escritores del camino actual son API SPEC007 y harness 007 en LocalDB; los scripts históricos SPEC005/006 se mantienen intactos, no se ejecutaron ni se empacan ni son invocados por T007. Esta evidencia permite evaluar solo el candidato actual; no declara retirada universal ni compatibilidad futura de esos scripts.

### Preflight inmediatamente anterior a migración

- Se recalculó SHA-256 del SQL: `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA` (coincide con candidato probado y aprobado).
- Se recalculó SHA-256 del tar de API: `751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294`.
- Lector autorizado: `.secrets/Credenciales.env`, encabezado exacto `#DB development`, keys `userName` y `password`; valores procesados en memoria. La clave se entregó únicamente como `SQLCMDPASSWORD` al proceso sqlcmd, sin `-P`, stdout ni argumentos de comando. No se guardaron ni mostraron secretos.
- Destino comprobado dentro de la sesión: `127.0.0.1,11433 | MarVirtualDb_Dev | marvirtual_dev`. Conteos antes: `GeneralCompanies=5`, `CompanyApplications=10`. Grupos duplicados canónicos Code/Name CI_AS y recortados U+0020: cero. Marcador/objetos SPEC007 ausentes antes de aplicar. No se encontraron desviaciones de metadata frente al snapshot actual descrito arriba.

### Migración y postflight

Se ejecutó exclusivamente `001_CompanyRegistration.sql` (SHA arriba) contra el destino autorizado; sqlcmd terminó `0`. No hubo GRANT, DML de compañías/vínculos, reparación de datos, cambio de cuenta ni rollback.

Postflight autenticado volvió a confirmar el destino/principal. El marcador `v1` existe una vez y su firma coincide exactamente. Los objetos operativos, el SP `MARVIRTUAL.Chat_CompanyRegistration`, las dos keys calculadas persistidas y sus índices únicos activos están presentes. Las flags del módulo muestran ANSI_NULLS=1 y QUOTED_IDENTIFIER=1. Las tablas operativas tienen 9 índices, 6 CHECK habilitados y confiables, 2 FK habilitadas/confiables con NO_ACTION. `GeneralCompanies` conserva sus 21 FK previas habilitadas/confiables y suma la FK de operación de compañía esperada (22 total). Conteos después: `GeneralCompanies=5`, `CompanyApplications=10`; claves duplicadas: cero. Los defaults/columnas operativas concuerdan con el script firmado; no se insertaron filas.

**Limitación de metadata que permanece registrada:** en el servidor reportado como `SQL Azure 12.0.2000.8`, compatibilidad 170, `COLUMNPROPERTY(...,'IsIndexable')` devuelve 0 para ambas columnas calculadas, aunque están `PERSISTED`, `IsDeterministic=1`, `IsPrecise=1`, definiciones CI_AS exactas, y el propio servidor creó y expone ambos índices únicos sobre esas columnas. En el test de LocalDB el mismo property dio 1. No se modifica el esquema para ocultar la divergencia. Para el candidato actual, la creación efectiva de los índices y la presencia/verificación de su unicidad son evidencia de indexabilidad operacional; la diferencia de `COLUMNPROPERTY` se preserva para revisión, sin presentarla como igualdad entre motores.

### Compatibilidad/invocadores del candidato

La ruta de producto inicializa siete SET en la misma conexión antes del RPC; P022 ejercitó repositorio y SP real en LocalDB. P006 aporta pruebas de SET inicializado, unicidad y operación completa; P025 y P026 cubren rollback/propiedad en LocalDB/testhost. Esos resultados son de Developer, no de QA independiente. El snapshot PO-020 limita el inventario de escritores externos; las ejecuciones históricas SPEC005/006 no se alteraron ni trataron como consumidores del contrato 007.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conservar evidencia SQL T004/T010 | Developer | Migración aplicada por autorización; postflight con SET7 confirma indexability=1; filas basales 5/10 restauradas | Mantener referencias a esta lectura, baseline tras Reset y manifiesto activo; no confundir datos de smoke con filas de catálogo actuales |

### Baseline posterior al smoke integrado y reset fixture T009

**Fecha/zona:** 2026-12-07 23:39, America/Mexico_City. Después del smoke A-CHAT/A-SIN-CHAT se ejecutó `Invoke-Spec007DevFixture.ps1 -Mode Reset`; el wrapper devolvió `PASS`, estado `RESET`. Como el wrapper impide verificar después de resetear un manifiesto, se comprobó el baseline con consulta SQL independiente de solo lectura, en destino guardado y con SET7 explícitos. Conteos: GeneralCompanies `5`, CompanyApplications `10`; filas de compañías del RunId `0`; fila del ID sintético aceptado `0`; asignaciones a ese ID `0`; vistas trackeadas `0`; operaciones trackeadas `0`. No hubo DML fuera del fixture Load/Reset autorizado ni filas de catálogo pendientes.

### Corrección de estado de sesión tras instrucción de Coordinator

**Hora:** 23:06 America/Mexico_City. La lectura inicial de `COLUMNPROPERTY` se ejecutó en una conexión sqlcmd nueva sin emitir los SET de la ruta de aplicación. Coordinator pidió repetirla con los siete SET y capturar ambas propiedades y catálogo de índices en la misma sesión. Se ejecutó:

```sql
SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON; SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF; SET NOCOUNT ON;
```

Resultados `SESSIONPROPERTY`: `ANSI_NULLS=1`, `QUOTED_IDENTIFIER=1`, `ANSI_PADDING=1`, `ANSI_WARNINGS=1`, `ARITHABORT=1`, `CONCAT_NULL_YIELDS_NULL=1`, `NUMERIC_ROUNDABORT=0`. En la misma conexión, ambas columnas `FaroCodeKey`/`FaroNameKey`: persisted=1, deterministic=1, precise=1, indexable=1, system-verified=1. Los índices únicos observados son enabled/no-hypothetical, con la key exacta en `column_id` 6 y 7. La comprobación previa sin inicialización SET no representaba la sesión de escritura; se conserva como evidencia histórica y queda explicada por estado de sesión.

Conteos posmigración en esa lectura: `GeneralCompanies=5`, `CompanyApplications=10`. No se realizó INSERT/UPDATE/DELETE. No se hizo grant.
