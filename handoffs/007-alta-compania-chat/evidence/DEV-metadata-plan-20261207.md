# Evidencia preparatoria — metadata e impacto de unicidad de SPEC 007

**Productor:** Development, investigación asignada por Coordinator en el chat de TRIBU 07.  
**Fecha/zona:** 2026-12-07, America/Mexico_City (UTC−06:00).  
**Estado:** investigación de lectura completada; no es DEV_REPORT, implementación, aprobación SDD ni dictamen QA.  
**Alcance autorizado:** identidad y metadata de `security.GeneralCompanies`; posteriormente, por la respuesta Q-003 del PO, únicamente cantidades agregadas de duplicados de código/nombre. Sin DDL, DML, ejecución de SP ni corrección de datos.

## Ejecuciones y protección de credenciales

| Ejecución | Hora local | Resultado real |
|---|---|---|
| Primer intento de lector | Entre 15:36:17 y 15:38:31 | Código 1; no acreditó identidad ni metadata. Se omitió el texto privado del error; no se establece una causa concreta sin evidencia. |
| Preflight y metadata con salida corregida | 15:38:31 | Código 0; identidad exacta y lectura `sys.*` completadas. Se ajustaron las opciones de salida de `sqlcmd`; el intento fallido no se convierte en PASS. |
| Identidad y conteos exactos de objetos | 15:39:21 | Código 0; identidad exacta, conteos y dos módulos de lectura visibles. |
| Identidad, permisos y agregados Q-003 | 15:42:03 | Código 0; únicamente permisos y conteos agregados, incluyendo activos e inactivos. |

Entorno: PowerShell Windows independiente de una sesión SSMS. Herramienta `sqlcmd` disponible en `C:/Program Files/Microsoft SQL Server/Client SDK/ODBC/170/Tools/Binn/SQLCMD.EXE`. Destino único `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`.

La fuente privada `.secrets/Credenciales.env` se leyó en memoria, comprobando coincidencia exacta de destino/base/principal. La contraseña se suministró mediante `SQLCMDPASSWORD` exclusivamente en el entorno del proceso hijo, se retiró después de arrancarlo y en `finally`; el proceso padre terminó sin esa variable. No se imprimieron valores, cadenas de conexión ni errores privados; no se utilizó `-P`, autenticación integrada, otro principal o elevación.

Comando saneado de preflight y agregados (el argumento `-Q` contuvo el SQL reproducido abajo):

```powershell
sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -l 8 -b -Q "<consulta de solo lectura indicada abajo>" -h -1 -W -s "|"
```

El extractor de metadata JSON utilizó la misma vinculación y consulta `sys.*` con `-y 0 -w 65535`, sin combinar esas opciones con `-h -1`. Sus definiciones de módulos se analizaron en memoria; la evidencia conserva solo nombres, huellas y conclusiones acotadas. Esta documentación del lector no autoriza consultas o cambios adicionales.

## Identidad y metadata observadas

En cada conexión se ejecutó primero:

```sql
SET NOCOUNT ON;
SELECT DB_NAME() AS DatabaseName, SUSER_SNAME() AS LoginName, USER_NAME() AS DatabaseUser;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR SUSER_SNAME()<>N'marvirtual_dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 52700, 'Read-only impact identity mismatch.', 1;
```

Resultado de identidad: `MarVirtualDb_Dev | marvirtual_dev | marvirtual_dev`. Las consultas siguientes quedaron condicionadas a esa coincidencia; no se ejecutaron SP ni consultas de filas de negocio durante la fase de metadata.

| Columna | Tipo físico | Nulo | Default observado |
|---|---|---|---|
| `Id` | `uniqueidentifier`, 16 bytes | No | `DF_GeneralCompanies_Id`: `(newsequentialid())` |
| `Code` | `nvarchar(50)`, 100 bytes | No | Ninguno |
| `Name` | `nvarchar(100)`, 200 bytes | No | Ninguno |
| `IsActive` | `bit`, 1 byte | No | `DF_GeneralCompanies_IsActive`: `((1))` |
| `CreatedAt` | `datetime2(7)`, 8 bytes | No | `DF_GeneralCompanies_CreatedAt`: `(sysutcdatetime())` |

Ninguna columna es identity, computed o rowguid. `Code` y `Name` usan `SQL_Latin1_General_CP1_CI_AS`: comparación insensible a mayúsculas y sensible a acentos. Los tamaños físicos `nvarchar` expresan unidades UTF-16; no se infiere una normalización adicional.

| Objeto / propiedad | Resultado |
|---|---|
| Tabla | `security.GeneralCompanies`, object_id `1742629251` |
| Propietario técnico del esquema | `codex_usr`; no designa al responsable funcional del producto |
| PK | `PK_GeneralCompanies`, clustered, única, habilitada, columna `Id` |
| Unicidad existente | `UQ_GeneralCompanies_Code`, nonclustered, unique constraint, habilitada, sin filtro, columna `Code` |
| Unicidad de `Name` | No hay índice/restricción única observada |
| CHECK | 0 |
| Triggers de la tabla | 0 |
| FK salientes | 0 |
| FK entrantes | 21; habilitadas, `NO_ACTION` en UPDATE y DELETE |
| FK de aplicaciones | `FK_CompanyApplications_GeneralCompanies`: `security.CompanyApplications.GeneralCompanyId` → `security.GeneralCompanies.Id` |
| Defaults | 3, descritos arriba |
| VIEW DEFINITION tabla / base | 1 / 1 |
| ALTER tabla, leído a las 15:42:03 | 1; capacidad técnica observada, no autorización de migración |

La restricción única de código no filtra por `IsActive`; incluye activos e inactivos. No se observó trigger/default/FK de esta tabla que cree relaciones automáticamente. Esta conclusión acotada no sustituye revisar el futuro SP ni mecanismos externos.

La lectura empleó `sys.tables`, `sys.schemas`, `sys.database_principals`, `sys.columns`, `sys.types`, `sys.default_constraints`, `sys.computed_columns`, `sys.indexes`, `sys.index_columns`, `sys.check_constraints`, `sys.foreign_keys`, `sys.foreign_key_columns`, `sys.triggers`, `sys.procedures`, `sys.sql_modules` y `sys.parameters`, acotando la tabla y los módulos de `security`/`MARVIRTUAL` que la referencian. No se registraron valores de negocio ni definiciones completas de módulos.

Consulta de conteos exactos ejecutada a las 15:39:21, después del preflight:

```sql
DECLARE @T INT=OBJECT_ID(N'security.GeneralCompanies',N'U');
SELECT N'Counts' AS Section,
 (SELECT COUNT(*) FROM sys.triggers WHERE parent_id=@T) AS TriggerCount,
 (SELECT COUNT(*) FROM sys.check_constraints WHERE parent_object_id=@T) AS CheckConstraintCount,
 (SELECT COUNT(*) FROM sys.foreign_keys WHERE parent_object_id=@T) AS OutgoingForeignKeyCount,
 (SELECT COUNT(*) FROM sys.foreign_keys WHERE referenced_object_id=@T) AS IncomingForeignKeyCount,
 (SELECT COUNT(*) FROM sys.default_constraints WHERE parent_object_id=@T) AS DefaultConstraintCount;
SELECT N'VisibleGeneralCompanyReference' AS Section,s.name AS SchemaName,p.name AS ProcedureName,
 CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),sm.definition)),2) AS DefinitionSha256,
 CONVERT(INT,OBJECTPROPERTYEX(p.object_id,'IsEncrypted')) AS IsEncrypted
FROM sys.procedures p JOIN sys.schemas s ON s.schema_id=p.schema_id
JOIN sys.sql_modules sm ON sm.object_id=p.object_id
WHERE s.name IN(N'security',N'MARVIRTUAL') AND sm.definition LIKE N'%GeneralCompanies%';
```

Dos referencias estáticas visibles, no cifradas:

| Procedimiento | SHA-256 de definición DEV |
|---|---|
| `MARVIRTUAL.Chat_ExploreAccess` | `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` |
| `MARVIRTUAL.Chat_ListEntities` | `9B9E09D2439932FD12DBD9EF3926739D81457AE0FFBAF5F91A131A1E4C34A00C` |

El extractor también inspeccionó nombres, parámetros y definiciones visibles para buscar DML directo de `GeneralCompanies` o un nombre de SP general de alta/guardado. No encontró candidato de alta cuya firma pueda acreditarse. Esto no demuestra ausencia universal de SQL dinámico, módulos fuera de esos esquemas o mecanismos externos. `REFA.CreateCompany` pertenece a otro catálogo y no se adopta.

## Impacto agregado de código y nombre únicos — Q-003

El PO confirmó que ni código ni nombre pueden repetirse. La autorización adicional cubrió solo estos agregados y la consulta de permisos, sin mostrar valores. Todas las filas participan, sin filtro `IsActive`.

Consulta ejecutada a las 15:42:03 después de repetir identidad y guarda de destino:

```sql
SELECT N'TablePermissions' AS Section,
 HAS_PERMS_BY_NAME(N'security.GeneralCompanies',N'OBJECT',N'ALTER') AS CanAlterTable,
 HAS_PERMS_BY_NAME(N'security.GeneralCompanies',N'OBJECT',N'VIEW DEFINITION') AS CanViewTableDefinition;

SELECT N'NameStored_CI_AS' AS Section,COUNT_BIG(*) AS DuplicateGroups,
 COALESCE(SUM(DuplicateCount),CONVERT(BIGINT,0)) AS RowsInDuplicateGroups,
 COALESCE(SUM(DuplicateCount-1),CONVERT(BIGINT,0)) AS ExcessRows
FROM(SELECT COUNT_BIG(*) AS DuplicateCount FROM security.GeneralCompanies
 GROUP BY Name COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT_BIG(*)>1) AS D;

SELECT N'NameTrim_CI_AS' AS Section,COUNT_BIG(*) AS DuplicateGroups,
 COALESCE(SUM(DuplicateCount),CONVERT(BIGINT,0)) AS RowsInDuplicateGroups,
 COALESCE(SUM(DuplicateCount-1),CONVERT(BIGINT,0)) AS ExcessRows
FROM(SELECT COUNT_BIG(*) AS DuplicateCount FROM security.GeneralCompanies
 GROUP BY LTRIM(RTRIM(Name)) COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT_BIG(*)>1) AS D;

SELECT N'CodeStored_CI_AS' AS Section,COUNT_BIG(*) AS DuplicateGroups,
 COALESCE(SUM(DuplicateCount),CONVERT(BIGINT,0)) AS RowsInDuplicateGroups,
 COALESCE(SUM(DuplicateCount-1),CONVERT(BIGINT,0)) AS ExcessRows
FROM(SELECT COUNT_BIG(*) AS DuplicateCount FROM security.GeneralCompanies
 GROUP BY Code COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT_BIG(*)>1) AS D;

SELECT N'CodeTrim_CI_AS' AS Section,COUNT_BIG(*) AS DuplicateGroups,
 COALESCE(SUM(DuplicateCount),CONVERT(BIGINT,0)) AS RowsInDuplicateGroups,
 COALESCE(SUM(DuplicateCount-1),CONVERT(BIGINT,0)) AS ExcessRows
FROM(SELECT COUNT_BIG(*) AS DuplicateCount FROM security.GeneralCompanies
 GROUP BY LTRIM(RTRIM(Code)) COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT_BIG(*)>1) AS D;
```

| Agrupación | Grupos duplicados | Filas en esos grupos | Filas excedentes |
|---|---:|---:|---:|
| `Name` almacenado, CI_AS | 0 | 0 | 0 |
| `LTRIM(RTRIM(Name))`, CI_AS | 0 | 0 | 0 |
| `Code` almacenado, CI_AS | 0 | 0 | 0 |
| `LTRIM(RTRIM(Code))`, CI_AS | 0 | 0 | 0 |

Son resultados del instante de consulta, no una garantía de limpieza futura ni aprobación para migrar. “Almacenado” conserva la comparación SQL de la collation, no una comparación binaria. `LTRIM/RTRIM` recorta el espacio SQL U+0020; no se comprobó equivalencia con todos los caracteres que una función `Trim` de otro runtime pudiera retirar. El Plan debe fijar una única canonicalización entre API, SP y restricción. No se inspeccionaron ni corrigieron nombres/códigos, vacíos, caracteres o datos concretos.

## Recomendación para Plan — no ejecutada

1. Proponer claves canónicas recortadas para `Code` y `Name` con la collation CI_AS verificada, manteniendo la escritura/capitalización de los campos de presentación. Una opción es usar columnas calculadas persistidas e índices únicos globales sobre ambas claves; conservar la UQ actual de `Code`. Coordinator debe fijar nombres y DDL exactos en los artefactos aprobados. No se crearon objetos.
2. El SP de alta debe validar formato/longitud y no vacíos, revalidar permiso vigente del chat dentro de la transacción, vincular confirmación/revisión al operador y conversación, e insertar compañía y resultado idempotente atómicamente. La búsqueda previa por sí sola no garantiza unicidad: los índices únicos deben ser la última barrera frente a dos escritores concurrentes y a consumidores ajenos al chat.
3. Antes de una futura migración autorizada, repetir el preflight autenticado, comprobar destino/identidad/permisos exactos y volver a contar conflictos canónicos. La comprobación final y el DDL deben impedir escrituras concurrentes durante esa ventana mediante el mecanismo de exclusión aprobado, con duración/timeout y efectos de bloqueo documentados. Cualquier conflicto nuevo bloquea la migración; nunca deduplicar, renombrar, eliminar o reactivar automáticamente.
4. Revisar consumidores existentes del catálogo compartido: los nuevos índices impedirán también sus nombres/códigos duplicados, y las nuevas columnas pueden afectar consumidores con `SELECT *`. Catalogar consultas y contratos, presupuestar el bloqueo de esquema y probar regresiones; no modificar esos consumidores sin alcance aprobado. Las 21 FK no se alteran por esta propuesta.
5. Preparar rollback de objetos en orden inverso y con guardas de dependencias: retirar solo los objetos nuevos aprobados, preservando la UQ original y todas las compañías/datos. No borrar altas ya confirmadas como rollback técnico. Retirar índices vuelve a permitir conflictos; el runbook debe declarar ese riesgo y la condición de detener nuevas altas. No se ejecutó rollback.
6. Incluir pruebas futuras de duplicado por código y por nombre —también contra inactivos—, espacios extremos, variantes de mayúsculas/acentos, dos confirmaciones concurrentes, reintento tras respuesta perdida, revisión obsoleta y revocación de acceso al chat entre resumen y confirmación. No se ejecutaron esas pruebas en esta investigación.

## Límites y siguiente responsable

No se modificaron SDD, código, datos, permisos, secretos, servicios ni infraestructura. No se acreditaron DDL/rollback, contrato nuevo, compatibilidad de consumidores, migración ni QA funcional. La capacidad técnica `ALTER=1` no autoriza usarla. La decisión Q-001 del PO reutiliza la autorización vigente del chat para el alta; no se inventa un rol o permiso adicional. El responsable funcional designado es PO, separado del propietario técnico observado.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Incorporar metadata, unicidad concurrente e impacto/rollback en Plan y Tasks | Coordinator | Evidencia preparatoria disponible; sin implementación autorizada | No |
| Revisar y aprobar el paquete SDD y los destinos/objetos declarados | PO (Vladimir) | Pendiente después de completar la planificación | Sí: decisión de aprobación cuando el paquete sea concreto |
