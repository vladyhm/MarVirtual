$ErrorActionPreference = 'Stop'
$path = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC007\001_CompanyRegistration.sql'
$text = [System.IO.File]::ReadAllText($path)

function Replace-RegexOnce([string]$Text,[string]$Pattern,[string]$New,[string]$Label) {
    $count = [regex]::Matches($Text,$Pattern,[System.Text.RegularExpressions.RegexOptions]::Multiline).Count
    if ($count -ne 1) { throw "T034_PATCH_GUARD_$Label`_COUNT_$count" }
    return [regex]::Replace($Text,$Pattern,$New,[System.Text.RegularExpressions.RegexOptions]::Multiline)
}

$newValidation = @'
        IF @ConversationId IS NULL OR @OperationId IS NULL OR (@Action<>'STATUS' AND @ViewId IS NULL)
            THROW 51701,'INVALID_REQUEST',1;
'@
$text = Replace-RegexOnce $text "^[ \t]*IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL\s+THROW 51701,'INVALID_REQUEST',1;\r?$" $newValidation 'STATUS_VALIDATION'

$newAnchor = @'
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        IF @Action='STATUS' AND EXISTS
          (SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId)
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
        SELECT @Current=v.IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
'@
$statusStart = $text.IndexOf("    IF @Action='STATUS' OR @Action='CONFIRM' OR @Action='REJECT' OR @Action='RECONCILE_HISTORY'",[StringComparison]::Ordinal)
if ($statusStart -lt 0) { throw 'T034_PATCH_GUARD_STATUS_BLOCK_START' }
$prefix = $text.Substring(0,$statusStart)
$statusBlock = $text.Substring($statusStart)
$statusBlock = Replace-RegexOnce $statusBlock "^[ \t]*IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;\r?\n[ \t]*SELECT @Current=v\.IsCurrent FROM MARVIRTUAL\.CompanyRegistrationViews v WITH\(UPDLOCK,HOLDLOCK\)\r?$" $newAnchor 'STATUS_TOMBSTONE_FIRST'
$text = $prefix + $statusBlock

[System.IO.File]::WriteAllText($path,$text,[System.Text.UTF8Encoding]::new($false))
Write-Output 'T034_COMPANY_STATUS_PATCH=PASS'
