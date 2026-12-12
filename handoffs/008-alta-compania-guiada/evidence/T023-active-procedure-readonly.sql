SET NOCOUNT ON;
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P'));
IF @Definition IS NULL THROW 51801,'T023_ACTIVE_PROCEDURE_NOT_FOUND',1;
SELECT N'META|' + DB_NAME() + N'|' + USER_NAME() + N'|' +
       CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),@Definition)),2) + N'|' +
       CONVERT(varchar(16),DATALENGTH(@Definition)/2) AS Meta;
;WITH Chunks AS
(
    SELECT CONVERT(int,1) AS ChunkNo
    UNION ALL
    SELECT ChunkNo+1 FROM Chunks WHERE ChunkNo*60 < DATALENGTH(@Definition)/2
)
SELECT N'PIECE|' + RIGHT(N'000000' + CONVERT(nvarchar(6),ChunkNo),6) + N'|' +
       (SELECT CONVERT(varbinary(max),SUBSTRING(@Definition,(ChunkNo-1)*60+1,60)) FOR XML PATH(''),BINARY BASE64) AS Piece
FROM Chunks ORDER BY ChunkNo OPTION (MAXRECURSION 0);
