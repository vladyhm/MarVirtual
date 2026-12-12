CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Status]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRANSACTION;
    UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
    SET Status='EXPIRED',UpdatedAtUtc=@Now
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
    SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
           TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
    FROM [MARVIRTUAL].[ScreenRegistrationOperations]
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId;
    COMMIT TRANSACTION;
END;
GO
