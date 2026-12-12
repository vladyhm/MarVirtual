SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev'
 THROW 52960,N'Destino DEV o principal inesperados; no se ejecuta la consulta.',1;
SELECT p.name AS ProcedureName, prm.parameter_id AS ParameterId,
       prm.name AS ParameterName, TYPE_NAME(prm.user_type_id) AS ParameterType,
       prm.max_length AS MaxLength, prm.is_output AS IsOutput
FROM sys.procedures p
JOIN sys.schemas s ON s.schema_id=p.schema_id
JOIN sys.parameters prm ON prm.object_id=p.object_id
WHERE s.name=N'MARVIRTUAL'
  AND p.name IN (N'Chat_ListEntities',N'Chat_ExploreAccess')
ORDER BY p.name,prm.parameter_id;
SELECT p.name AS ProcedureName,
       IIF(OBJECT_DEFINITION(p.object_id) LIKE N'%SPEC006_Q021_GENERAL_CATALOGS_V1%',1,0) AS Q021Marker,
       IIF(OBJECT_DEFINITION(p.object_id) LIKE N'%Q023-010 marker%',1,0) AS Q023Marker
FROM sys.procedures p JOIN sys.schemas s ON s.schema_id=p.schema_id
WHERE s.name=N'MARVIRTUAL' AND p.name IN (N'Chat_ListEntities',N'Chat_ExploreAccess');
