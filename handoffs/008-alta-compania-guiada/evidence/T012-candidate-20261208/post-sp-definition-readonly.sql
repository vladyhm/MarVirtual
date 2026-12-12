SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR ORIGINAL_LOGIN()<>N'marvirtual_dev' THROW 51901,'SPEC008 SQL target mismatch.',1;
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P'));
DECLARE @i int=1,@n int=DATALENGTH(@Definition)/2;
WHILE @i<=@n BEGIN SELECT RIGHT(REPLICATE('0',8)+CONVERT(varchar(8),@i),8)+N'|' + CONVERT(varchar(200),CONVERT(varbinary(100),SUBSTRING(@Definition,@i,50)),2); SET @i+=50; END;