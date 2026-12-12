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

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar evidencia de SET/escritores e indexabilidad | Developer | PARTIAL; permisos/metadata/colisiones actuales acreditados | Revisar fuentes/acuse de consumidores y preparar demostración aislada autorizada antes del consumidor de migración |
| Resolver inventario/acuse que no está visible desde este principal | Coordinator | Sin elevación; no toda la información está disponible | Coordinar evidencia del responsable correspondiente y mantener bloqueo acotado de T010 |
