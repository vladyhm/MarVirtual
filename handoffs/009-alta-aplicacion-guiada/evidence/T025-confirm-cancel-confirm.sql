SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;
SET NOCOUNT ON;
SET XACT_ABORT ON;
DECLARE @Actor UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorUserId)'),@App UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorApplicationId)'),
  @Conversation UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ConversationId)'),@View UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ViewId)'),
  @Operation UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(OperationId)'),@Revision INT=CONVERT(INT,'$(Revision)'),@Resource NVARCHAR(255)=N'$(BarrierResource)',@LockResult INT,@Error INT=NULL;
DECLARE @BarrierName SYSNAME=N'##T025_Barrier_$(BarrierSuffix)',@BarrierSql NVARCHAR(MAX);
DECLARE @Now DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-03T00:05:00.0000000');
SET @BarrierSql=N'UPDATE '+QUOTENAME(@BarrierName)+N' SET ReadyCount=ReadyCount+1;'; EXEC sys.sp_executesql @BarrierSql;
EXEC @LockResult=sys.sp_getapplock @Resource=@Resource,@LockMode='Shared',@LockOwner='Session',@LockTimeout=25000;
IF @LockResult<0 THROW 51990,'T025_CONFIRM_BARRIER_TIMEOUT',1;
BEGIN TRY
  DECLARE @R TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER NULL,Revision INT NULL,State VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,ResultApplicationId UNIQUEIDENTIFIER NULL,NameErrorCode VARCHAR(32) NULL,CodeErrorCode VARCHAR(32) NULL,IsCurrent BIT,Replayed BIT);
  INSERT @R EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@App,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@NowUtc=@Now;
  SELECT 'CONFIRM_RESULT|'+COALESCE((SELECT State FROM @R),'NULL')+'|'+COALESCE(CONVERT(VARCHAR(1),(SELECT Replayed FROM @R)),'NULL');
END TRY BEGIN CATCH
  SET @Error=ERROR_NUMBER();
  IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
  SELECT 'CONFIRM_ERROR|'+CONVERT(VARCHAR(10),@Error)+'|'+CONVERT(VARCHAR(10),XACT_STATE());
END CATCH;
SET @BarrierSql=N'UPDATE '+QUOTENAME(@BarrierName)+N' SET FinishedCount=FinishedCount+1;'; EXEC sys.sp_executesql @BarrierSql;
EXEC sys.sp_releaseapplock @Resource=@Resource,@LockOwner='Session';
