SET NOCOUNT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev' THROW 51000, 'Unexpected database', 1;
IF USER_NAME() <> N'marvirtual_dev' THROW 51001, 'Unexpected principal', 1;
SELECT OBJECT_ID(N'MARVIRTUAL.Chat_ListEntities', N'P') AS ExistingProcedureId;
