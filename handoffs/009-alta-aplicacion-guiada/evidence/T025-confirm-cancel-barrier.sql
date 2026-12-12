SET NOCOUNT ON;
DECLARE @Resource NVARCHAR(255)=N'$(BarrierResource)',@BarrierName SYSNAME=N'##T025_Barrier_$(BarrierSuffix)',@LockResult INT,@Ready INT=0,@Finished INT=0,@PollSql NVARCHAR(MAX),@Started DATETIME2(7);
-- Acquire the owner lock before exposing the global table: workers can only see readiness after this session owns the exclusive lock.
EXEC @LockResult=sys.sp_getapplock @Resource=@Resource,@LockMode='Exclusive',@LockOwner='Session',@LockTimeout=10000;
IF @LockResult<0 THROW 51990,'T025_RACE_BARRIER_ACQUIRE_FAILED',1;
SET @PollSql=N'CREATE TABLE '+QUOTENAME(@BarrierName)+N'(ReadyCount INT NOT NULL,FinishedCount INT NOT NULL); INSERT '+QUOTENAME(@BarrierName)+N' VALUES(0,0);';
EXEC sys.sp_executesql @PollSql;
SET @Started=SYSUTCDATETIME();
RAISERROR('BARRIER_READY',0,1) WITH NOWAIT;
SET @PollSql=N'SELECT @ReadyOut=ReadyCount,@FinishedOut=FinishedCount FROM '+QUOTENAME(@BarrierName)+N';';
WHILE DATEDIFF(SECOND,@Started,SYSUTCDATETIME())<60
BEGIN
    EXEC sys.sp_executesql @PollSql,N'@ReadyOut INT OUTPUT,@FinishedOut INT OUTPUT',@ReadyOut=@Ready OUTPUT,@FinishedOut=@Finished OUTPUT;
    IF @Ready=2 BREAK;
    WAITFOR DELAY '00:00:00.100';
END;
IF @Ready<>2
BEGIN
    EXEC sys.sp_releaseapplock @Resource=@Resource,@LockOwner='Session';
    SET @PollSql=N'DROP TABLE '+QUOTENAME(@BarrierName)+N';'; EXEC sys.sp_executesql @PollSql;
    THROW 51990,'T025_RACE_BARRIER_READY_TIMEOUT',1;
END;
EXEC sys.sp_releaseapplock @Resource=@Resource,@LockOwner='Session';
RAISERROR('BARRIER_RELEASED',0,1) WITH NOWAIT;
WHILE DATEDIFF(SECOND,@Started,SYSUTCDATETIME())<90
BEGIN
    EXEC sys.sp_executesql @PollSql,N'@ReadyOut INT OUTPUT,@FinishedOut INT OUTPUT',@ReadyOut=@Ready OUTPUT,@FinishedOut=@Finished OUTPUT;
    IF @Finished=2 BREAK;
    WAITFOR DELAY '00:00:00.100';
END;
SET @PollSql=N'DROP TABLE '+QUOTENAME(@BarrierName)+N';'; EXEC sys.sp_executesql @PollSql;
IF @Finished<>2 THROW 51990,'T025_RACE_WORKER_COMPLETION_TIMEOUT',1;
RAISERROR('BARRIER_COMPLETE',0,1) WITH NOWAIT;
