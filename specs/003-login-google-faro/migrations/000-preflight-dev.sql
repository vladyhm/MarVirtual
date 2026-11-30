/*
  SPEC 003 — preflight de metadatos SQL, sólo lectura.
  Destino permitido: MarVirtualDb_Dev. No lee filas de negocio ni modifica DB.
  Ejecución: abrir una sesión ya conectada a la base candidata y ejecutar este
  archivo. Aborta si el catálogo activo no es exactamente el esperado.
*/
SET NOCOUNT ON;

IF DB_NAME() <> N'MarVirtualDb_Dev'
BEGIN
    DECLARE @db sysname = DB_NAME();
    DECLARE @msg nvarchar(2048) = CONCAT(
        N'SPEC 003 preflight abortado: DB_NAME()=', COALESCE(@db, N'<NULL>'),
        N'; se requiere MarVirtualDb_Dev.'
    );
    THROW 51000, @msg, 1;
END;

SELECT
    DB_NAME() AS DatabaseName,
    SYSUTCDATETIME() AS CapturedAtUtc,
    N'SOLO_LECTURA; no se consultaron filas de negocio.' AS Scope;

/* Catálogo completo de tablas/columnas: permite detectar equivalencias sin
   presuponer schema, nombre de objeto ni relación. */
SELECT
    s.name AS SchemaName,
    t.name AS TableName,
    c.column_id AS ColumnOrdinal,
    c.name AS ColumnName,
    TYPE_NAME(c.user_type_id) AS DataType,
    c.max_length AS MaxLengthBytes,
    c.precision AS NumericPrecision,
    c.scale AS NumericScale,
    c.is_nullable AS IsNullable,
    dc.definition AS DefaultDefinition
FROM sys.tables AS t
JOIN sys.schemas AS s ON s.schema_id = t.schema_id
JOIN sys.columns AS c ON c.object_id = t.object_id
LEFT JOIN sys.default_constraints AS dc
    ON dc.parent_object_id = c.object_id
   AND dc.parent_column_id = c.column_id
ORDER BY s.name, t.name, c.column_id;

/* Índices/PK/UNIQUE y columnas en su orden real. */
SELECT
    s.name AS SchemaName,
    t.name AS TableName,
    i.name AS IndexName,
    i.is_primary_key AS IsPrimaryKey,
    i.is_unique AS IsUnique,
    ic.key_ordinal AS KeyOrdinal,
    c.name AS ColumnName
FROM sys.tables AS t
JOIN sys.schemas AS s ON s.schema_id = t.schema_id
JOIN sys.indexes AS i ON i.object_id = t.object_id
JOIN sys.index_columns AS ic
    ON ic.object_id = i.object_id
   AND ic.index_id = i.index_id
JOIN sys.columns AS c
    ON c.object_id = ic.object_id
   AND c.column_id = ic.column_id
WHERE i.is_hypothetical = 0
  AND i.index_id > 0
  AND ic.key_ordinal > 0
ORDER BY s.name, t.name, i.name, ic.key_ordinal;

/* Relaciones FK y su orden; no consulta registros. */
SELECT
    OBJECT_SCHEMA_NAME(fk.parent_object_id) AS ChildSchema,
    OBJECT_NAME(fk.parent_object_id) AS ChildTable,
    fk.name AS ForeignKeyName,
    pc.name AS ChildColumn,
    OBJECT_SCHEMA_NAME(fk.referenced_object_id) AS ParentSchema,
    OBJECT_NAME(fk.referenced_object_id) AS ParentTable,
    rc.name AS ParentColumn,
    fkc.constraint_column_id AS ColumnOrdinal
FROM sys.foreign_keys AS fk
JOIN sys.foreign_key_columns AS fkc
    ON fkc.constraint_object_id = fk.object_id
JOIN sys.columns AS pc
    ON pc.object_id = fkc.parent_object_id
   AND pc.column_id = fkc.parent_column_id
JOIN sys.columns AS rc
    ON rc.object_id = fkc.referenced_object_id
   AND rc.column_id = fkc.referenced_column_id
ORDER BY ChildSchema, ChildTable, ForeignKeyName, ColumnOrdinal;

/* Contratos visibles de SP: nombres y parámetros, sin ejecutar ni extraer
   definiciones/código del procedimiento. */
SELECT
    s.name AS SchemaName,
    p.name AS ProcedureName,
    prm.parameter_id AS ParameterOrdinal,
    prm.name AS ParameterName,
    TYPE_NAME(prm.user_type_id) AS DataType,
    prm.max_length AS MaxLengthBytes,
    prm.is_output AS IsOutput
FROM sys.procedures AS p
JOIN sys.schemas AS s ON s.schema_id = p.schema_id
LEFT JOIN sys.parameters AS prm ON prm.object_id = p.object_id
ORDER BY s.name, p.name, prm.parameter_id;
