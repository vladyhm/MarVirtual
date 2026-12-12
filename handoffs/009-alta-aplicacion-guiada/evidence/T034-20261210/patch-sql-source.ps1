$ErrorActionPreference = 'Stop'
function Replace-Once([string]$Text,[string]$Old,[string]$New,[string]$Label) {
    $count = [regex]::Matches($Text,[regex]::Escape($Old)).Count
    if ($count -ne 1) { throw "SQL_SOURCE_PATCH_GUARD_$Label" }
    return $Text.Replace($Old,$New)
}
function Write-Utf8NoBom([string]$Path,[string]$Text) {
    [System.IO.File]::WriteAllText($Path,$Text,[System.Text.UTF8Encoding]::new($false))
}

$lifecyclePath = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\001_GuidedConversationLifecycle.sql'
$lifecycle = [System.IO.File]::ReadAllText($lifecyclePath)
$lifecycle = Replace-Once $lifecycle @'
        ConversationId UNIQUEIDENTIFIER NOT NULL,
        ResultState VARCHAR(32) NOT NULL,
'@ @'
        ConversationId UNIQUEIDENTIFIER NOT NULL,
        OperationId UNIQUEIDENTIFIER NULL,
        ResultState VARCHAR(32) NOT NULL,
'@ 'TABLE_COLUMN'
$lifecycle = Replace-Once $lifecycle @'
END;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_GuidedConversationLifecycle
'@ @'
END;
IF COL_LENGTH(N'MARVIRTUAL.GuidedConversationCancellations',N'OperationId') IS NULL
    ALTER TABLE MARVIRTUAL.GuidedConversationCancellations ADD OperationId UNIQUEIDENTIFIER NULL;
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations') AND name=N'IX_GuidedConversationCancellations_ConversationStatus')
    CREATE NONCLUSTERED INDEX IX_GuidedConversationCancellations_ConversationStatus
      ON MARVIRTUAL.GuidedConversationCancellations(ConversationId,OperatorUserId,OperatorApplicationId)
      INCLUDE(OperationId,ResultState);
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_GuidedConversationLifecycle
'@ 'TABLE_UPGRADE'
$lifecycle = Replace-Once $lifecycle "    DECLARE @PriorResult VARCHAR(32),@Result VARCHAR(32),@MarkerState VARCHAR(16),@MarkerOwner UNIQUEIDENTIFIER,@MarkerApp UNIQUEIDENTIFIER,@MarkerFlow VARCHAR(40),@CancelLock INT;" "    DECLARE @PriorResult VARCHAR(32),@Result VARCHAR(32),@MarkerState VARCHAR(16),@MarkerOwner UNIQUEIDENTIFIER,@MarkerApp UNIQUEIDENTIFIER,@MarkerFlow VARCHAR(40),@CancelLock INT,@ActiveOperationId UNIQUEIDENTIFIER;" 'ACTIVE_OPERATION_DECLARATION'
$lifecycle = Replace-Once $lifecycle @'
    END;

    IF @MarkerFlow='COMPANY_REGISTRATION'
'@ @'
    END;

    IF @MarkerFlow='APPLICATION_REGISTRATION'
        SELECT TOP(1) @ActiveOperationId=o.OperationId
        FROM MARVIRTUAL.ApplicationRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        JOIN MARVIRTUAL.ApplicationRegistrationViews v WITH(UPDLOCK,HOLDLOCK) ON v.ViewId=o.ViewId
        WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.IsCurrent=1 AND o.State IN('CAPTURING','READY','EXPIRED')
        ORDER BY o.UpdatedAtUtc DESC,o.CreatedAtUtc DESC,o.OperationId;
    ELSE IF @MarkerFlow='COMPANY_REGISTRATION'
        SELECT TOP(1) @ActiveOperationId=o.OperationId
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        JOIN MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK) ON v.ViewId=o.ViewId
        WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.IsCurrent=1 AND o.State IN('CAPTURING','READY','EXPIRED')
        ORDER BY o.UpdatedAtUtc DESC,o.CreatedAtUtc DESC,o.OperationId;

    IF @MarkerFlow='COMPANY_REGISTRATION'
'@ 'CAPTURE_ACTIVE_OPERATION'
$lifecycle = Replace-Once $lifecycle @'
    INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,ResultState)
      VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@Result);
'@ @'
    INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,OperationId,ResultState)
      VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@ActiveOperationId,@Result);
'@ 'CANCELLATION_INSERT'
Write-Utf8NoBom $lifecyclePath $lifecycle

$appPath = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\002_ApplicationRegistration.sql'
$app = [System.IO.File]::ReadAllText($appPath)
$appStart = $app.IndexOf("        IF @Action='STATUS' AND EXISTS",[StringComparison]::Ordinal)
$appEnd = $app.IndexOf('        SELECT @Current=IsCurrent',$appStart,[StringComparison]::Ordinal)
if ($appStart -lt 0 -or $appEnd -le $appStart) { throw 'SQL_SOURCE_PATCH_GUARD_APP_STATUS_BLOCK' }
$newAppStatus = @'
        IF @Action='STATUS' AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WHERE ConversationId=@ConversationId)
        BEGIN
            IF EXISTS
            (
                SELECT 1
                FROM MARVIRTUAL.GuidedConversationLifecycle l WITH(UPDLOCK,HOLDLOCK)
                JOIN MARVIRTUAL.GuidedConversationCancellations c WITH(UPDLOCK,HOLDLOCK)
                  ON c.OperatorUserId=l.OperatorUserId AND c.OperatorApplicationId=l.OperatorApplicationId
                 AND c.ConversationId=l.ConversationId AND c.CancelRequestId=l.CancelRequestId
                WHERE l.ConversationId=@ConversationId AND l.OperatorUserId=@OperatorUserId
                  AND l.OperatorApplicationId=@OperatorApplicationId AND l.FlowKind='APPLICATION_REGISTRATION'
                  AND l.State='CANCELLED' AND c.OperationId=@OperationId
                  AND c.ResultState IN('CANCELLED_AND_DELETED','CANCELLED_PRESERVED')
            )
            BEGIN
                SET @State='CANCELLED'; SET @Revision=NULL; SET @Name=NULL; SET @Code=NULL;
                SET @NameError=NULL; SET @CodeError=NULL; SET @ResultApplicationId=NULL; SET @Current=0; SET @Replayed=0;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            THROW 51704,'FLOW_NOT_FOUND',1;
        END;
'@
$app = $app.Remove($appStart,$appEnd-$appStart).Insert($appStart,$newAppStatus)
Write-Utf8NoBom $appPath $app

$companyPath = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC007\001_CompanyRegistration.sql'
$company = [System.IO.File]::ReadAllText($companyPath)
$companyStart = $company.IndexOf("        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;",[StringComparison]::Ordinal)
$companyEnd = $company.IndexOf('        SELECT @Current=v.IsCurrent',$companyStart,[StringComparison]::Ordinal)
if ($companyStart -lt 0 -or $companyEnd -le $companyStart) { throw 'SQL_SOURCE_PATCH_GUARD_COMPANY_STATUS_BLOCK' }
$companyReplacement = @'
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        IF @Action='STATUS' AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WHERE ConversationId=@ConversationId)
        BEGIN
            IF EXISTS
            (
                SELECT 1
                FROM MARVIRTUAL.GuidedConversationLifecycle l WITH(UPDLOCK,HOLDLOCK)
                JOIN MARVIRTUAL.GuidedConversationCancellations c WITH(UPDLOCK,HOLDLOCK)
                  ON c.OperatorUserId=l.OperatorUserId AND c.OperatorApplicationId=l.OperatorApplicationId
                 AND c.ConversationId=l.ConversationId AND c.CancelRequestId=l.CancelRequestId
                WHERE l.ConversationId=@ConversationId AND l.OperatorUserId=@OperatorUserId
                  AND l.OperatorApplicationId=@OperatorApplicationId AND l.FlowKind='COMPANY_REGISTRATION'
                  AND l.State='CANCELLED' AND c.OperationId=@OperationId
                  AND c.ResultState IN('CANCELLED_AND_DELETED','CANCELLED_PRESERVED')
            )
            BEGIN
                SET @Current=0; SET @State='CANCELLED'; SET @Revision=NULL; SET @Code=NULL; SET @Name=NULL;
                SET @CodeError=NULL; SET @NameError=NULL; SET @CompanyId=NULL; SET @ResultCode=NULL; SET @ResultName=NULL;
                SET @ExpiresAtUtc=NULL; SET @Replayed=0;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            THROW 51704,'FLOW_NOT_FOUND',1;
        END;
        SELECT @Current=v.IsCurrent
'@
$company = $company.Remove($companyStart,$companyEnd-$companyStart).Insert($companyStart,$companyReplacement)
Write-Utf8NoBom $companyPath $company

Write-Output 'SQL_SOURCE_PATCH=PASS FILES=001_GuidedConversationLifecycle.sql,002_ApplicationRegistration.sql,SPEC007_001_CompanyRegistration.sql'
