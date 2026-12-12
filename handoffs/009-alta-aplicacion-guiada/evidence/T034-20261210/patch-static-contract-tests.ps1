$ErrorActionPreference = 'Stop'
$path = 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Spec009ApplicationRegistrationContractTests.cs'
$text = [System.IO.File]::ReadAllText($path)
$marker = '        Check("unsupported-flow-is-422", lifecycleController.Contains("UnprocessableEntity(new RagChatApiError(\"UNSUPPORTED_FLOW\"", StringComparison.Ordinal) && lifecycleSql.Contains("THROW 51708,''UNSUPPORTED_FLOW''", StringComparison.Ordinal));'
if ([regex]::Matches($text,[regex]::Escape($marker)).Count -ne 1) { throw 'T034_TEST_PATCH_GUARD_MARKER' }
$addition = @'
        var tombstoneTable = lifecycleSql.IndexOf("CREATE TABLE MARVIRTUAL.GuidedConversationCancellations", StringComparison.Ordinal);
        var tombstoneInsert = lifecycleSql.IndexOf("INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,OperationId,ResultState)", StringComparison.Ordinal);
        var appStatusAt = appSql.IndexOf("IF @Action='STATUS' AND EXISTS", confirmStart, StringComparison.Ordinal);
        var appViewAt = appSql.IndexOf("SELECT @Current=IsCurrent", appStatusAt, StringComparison.Ordinal);
        Check("tombstone-operation-id-is-nullable-and-upgrade-idempotent", tombstoneTable >= 0 && lifecycleSql.Contains("OperationId UNIQUEIDENTIFIER NULL", StringComparison.Ordinal) && lifecycleSql.Contains("COL_LENGTH(N'MARVIRTUAL.GuidedConversationCancellations',N'OperationId') IS NULL", StringComparison.Ordinal));
        Check("cancel-persists-active-operation-before-delete", lifecycleSql.Contains("@ActiveOperationId UNIQUEIDENTIFIER", StringComparison.Ordinal) && lifecycleSql.Contains("@ActiveOperationId=o.OperationId", StringComparison.Ordinal) && tombstoneInsert >= 0 && lifecycleSql.IndexOf("@ActiveOperationId=o.OperationId", StringComparison.Ordinal) < tombstoneInsert && tombstoneInsert < lifecycleSql.IndexOf("DELETE MARVIRTUAL.ChatConversations", tombstoneInsert, StringComparison.Ordinal));
        Check("application-status-matches-operation-owner-app-flow-and-tombstone", appStatusAt > confirmStart && appStatusAt < appViewAt && appSql.Contains("c.OperationId=@OperationId", StringComparison.Ordinal) && appSql.Contains("l.FlowKind='APPLICATION_REGISTRATION'", StringComparison.Ordinal) && appSql.Contains("l.OperatorUserId=@OperatorUserId", StringComparison.Ordinal) && appSql.Contains("l.OperatorApplicationId=@OperatorApplicationId", StringComparison.Ordinal) && appSql.Contains("THROW 51704,'FLOW_NOT_FOUND',1", StringComparison.Ordinal));
        var companyStatusAt = companySql.IndexOf("IF @Action='STATUS' OR @Action='CONFIRM' OR @Action='REJECT' OR @Action='RECONCILE_HISTORY'", StringComparison.Ordinal);
        var companyTombstoneAt = companySql.IndexOf("IF @Action='STATUS' AND EXISTS", companyStatusAt, StringComparison.Ordinal);
        var companyViewAt = companySql.IndexOf("SELECT @Current=v.IsCurrent", companyTombstoneAt, StringComparison.Ordinal);
        Check("company-status-searches-tombstone-before-view", companyStatusAt >= 0 && companyTombstoneAt > companyStatusAt && companyTombstoneAt < companyViewAt && companySql.Contains("@Action<>'STATUS' AND @ViewId IS NULL", StringComparison.Ordinal));
        Check("company-status-matches-operation-owner-app-flow-and-tombstone", companySql.Contains("c.OperationId=@OperationId", StringComparison.Ordinal) && companySql.Contains("l.FlowKind='COMPANY_REGISTRATION'", StringComparison.Ordinal) && companySql.Contains("l.OperatorUserId=@OperatorUserId", StringComparison.Ordinal) && companySql.Contains("l.OperatorApplicationId=@OperatorApplicationId", StringComparison.Ordinal) && companySql.Contains("THROW 51704,'FLOW_NOT_FOUND',1", StringComparison.Ordinal));
        Check("company-status-51704-maps-to-flow-not-found", companyController.Contains("MapCompanyRegistrationSqlError(ex, action)", StringComparison.Ordinal) && companyController.Contains("51704 when action == \"STATUS\" => NotFound(new RagChatApiError(\"FLOW_NOT_FOUND\"", StringComparison.Ordinal));
'@
$text = $text.Replace($marker, $marker + "`r`n" + $addition.TrimEnd("`r", "`n"))
[System.IO.File]::WriteAllText($path,$text,[System.Text.UTF8Encoding]::new($false))
Write-Output 'T034_STATIC_CONTRACT_TEST_PATCH=PASS'
