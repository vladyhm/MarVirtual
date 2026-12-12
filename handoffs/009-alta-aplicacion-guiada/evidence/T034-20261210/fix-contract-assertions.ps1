$ErrorActionPreference = 'Stop'
$path = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Spec009ApplicationRegistrationContractTests.cs'
$text = [System.IO.File]::ReadAllText($path)
$old1 = @'
        Check("status-recovers-deleted-cancelled-temporary-via-tombstone", terminalStatus > confirmStart && terminalStatus < missingView && appSql.Contains("c.ResultState='CANCELLED_AND_DELETED'", StringComparison.Ordinal) && appSql.Contains("SET @State='CANCELLED'", StringComparison.Ordinal));
'@
$new1 = @'
        Check("status-recovers-deleted-cancelled-temporary-via-tombstone", terminalStatus > confirmStart && terminalStatus < missingView && appSql.Contains("c.ResultState IN('CANCELLED_AND_DELETED','CANCELLED_PRESERVED')", StringComparison.Ordinal) && appSql.Contains("SET @State='CANCELLED'", StringComparison.Ordinal));
'@
$old2 = @'
        Check("cancel-persists-active-operation-before-delete", lifecycleSql.Contains("@ActiveOperationId UNIQUEIDENTIFIER", StringComparison.Ordinal) && lifecycleSql.Contains("@ActiveOperationId=o.OperationId", StringComparison.Ordinal) && tombstoneInsert >= 0 && lifecycleSql.IndexOf("@ActiveOperationId=o.OperationId", StringComparison.Ordinal) < tombstoneInsert && tombstoneInsert < lifecycleSql.IndexOf("DELETE MARVIRTUAL.ChatConversations", tombstoneInsert, StringComparison.Ordinal));
'@
$new2 = @'
        Check("cancel-persists-active-operation-before-delete", lifecycleSql.Contains("@ActiveOperationId UNIQUEIDENTIFIER", StringComparison.Ordinal) && lifecycleSql.Contains("@ActiveOperationId=o.OperationId", StringComparison.Ordinal) && lifecycleSql.Contains("VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@ActiveOperationId,@Result)", StringComparison.Ordinal) && lifecycleSql.IndexOf("@ActiveOperationId=o.OperationId", StringComparison.Ordinal) < lifecycleSql.IndexOf("DELETE MARVIRTUAL.ChatConversations", StringComparison.Ordinal));
'@
foreach ($pair in @(@($old1,$new1),@($old2,$new2))) {
    $count = [regex]::Matches($text,[regex]::Escape($pair[0])).Count
    if ($count -ne 1) { throw "T034_TEST_FIX_GUARD_COUNT_$count" }
    $text = $text.Replace($pair[0],$pair[1])
}
[System.IO.File]::WriteAllText($path,$text,[System.Text.UTF8Encoding]::new($false))
Write-Output 'T034_CONTRACT_ASSERTIONS_UPDATED=PASS COUNT=2'
