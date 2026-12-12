SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 51900,'T034_READONLY_WRONG_CONTEXT',1;
GO
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'P'));
IF @Definition IS NULL THROW 51801,'T034_LIFECYCLE_NOT_FOUND',1;
SELECT N'META|01|MARVIRTUAL.Chat_GuidedConversationLifecycle|' + DB_NAME() + N'|' + USER_NAME() + N'|' +
       CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),@Definition)),2) + N'|' +
       CONVERT(nvarchar(16),DATALENGTH(@Definition)/2) AS Meta;
;WITH Chunks AS
(
    SELECT CONVERT(int,1) AS ChunkNo
    UNION ALL
    SELECT ChunkNo+1 FROM Chunks WHERE ChunkNo*60 < DATALENGTH(@Definition)/2
)
SELECT N'PIECE|01|' + RIGHT(N'000000'+CONVERT(nvarchar(6),ChunkNo),6) + N'|' +
       (SELECT CONVERT(varbinary(max),SUBSTRING(@Definition,(ChunkNo-1)*60+1,60)) FOR XML PATH(''),BINARY BASE64) AS Piece
FROM Chunks ORDER BY ChunkNo OPTION (MAXRECURSION 0);
GO
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_ApplicationRegistration',N'P'));
IF @Definition IS NULL THROW 51801,'T034_APPLICATION_NOT_FOUND',1;
SELECT N'META|02|MARVIRTUAL.Chat_ApplicationRegistration|' + DB_NAME() + N'|' + USER_NAME() + N'|' +
       CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),@Definition)),2) + N'|' +
       CONVERT(nvarchar(16),DATALENGTH(@Definition)/2) AS Meta;
;WITH Chunks AS
(
    SELECT CONVERT(int,1) AS ChunkNo
    UNION ALL
    SELECT ChunkNo+1 FROM Chunks WHERE ChunkNo*60 < DATALENGTH(@Definition)/2
)
SELECT N'PIECE|02|' + RIGHT(N'000000'+CONVERT(nvarchar(6),ChunkNo),6) + N'|' +
       (SELECT CONVERT(varbinary(max),SUBSTRING(@Definition,(ChunkNo-1)*60+1,60)) FOR XML PATH(''),BINARY BASE64) AS Piece
FROM Chunks ORDER BY ChunkNo OPTION (MAXRECURSION 0);
GO
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P'));
IF @Definition IS NULL THROW 51801,'T034_COMPANY_NOT_FOUND',1;
SELECT N'META|03|MARVIRTUAL.Chat_CompanyRegistration|' + DB_NAME() + N'|' + USER_NAME() + N'|' +
       CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),@Definition)),2) + N'|' +
       CONVERT(nvarchar(16),DATALENGTH(@Definition)/2) AS Meta;
;WITH Chunks AS
(
    SELECT CONVERT(int,1) AS ChunkNo
    UNION ALL
    SELECT ChunkNo+1 FROM Chunks WHERE ChunkNo*60 < DATALENGTH(@Definition)/2
)
SELECT N'PIECE|03|' + RIGHT(N'000000'+CONVERT(nvarchar(6),ChunkNo),6) + N'|' +
       (SELECT CONVERT(varbinary(max),SUBSTRING(@Definition,(ChunkNo-1)*60+1,60)) FOR XML PATH(''),BINARY BASE64) AS Piece
FROM Chunks ORDER BY ChunkNo OPTION (MAXRECURSION 0);
