$ErrorActionPreference = 'Stop'
$snapshotPath = 'handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/T034-baseline-DEV-readonly-azul.json'
$outputPath = 'handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/004_T034_CancellationOperationId.review.sql'
if (Test-Path -LiteralPath $outputPath) { throw 'T034_DRAFT_EXISTS' }
$snapshot = Get-Content -Raw -LiteralPath $snapshotPath | ConvertFrom-Json
if ($snapshot.database -ne 'MarVirtualDb_Dev' -or @($snapshot.modules).Count -ne 3) { throw 'T034_SNAPSHOT_SHAPE' }

function Get-SourceProcedure([string]$path,[string]$name) {
    $text = [System.IO.File]::ReadAllText($path)
    $start = $text.IndexOf("CREATE OR ALTER PROCEDURE $name",[StringComparison]::Ordinal)
    if ($start -lt 0) { throw "T034_SOURCE_PROC_MISSING_$name" }
    $bodyStart = $text.IndexOf("`n",$start,[StringComparison]::Ordinal) + 1
    $end = $text.IndexOf("`nGO",$bodyStart,[StringComparison]::Ordinal)
    if ($bodyStart -le 0 -or $end -le $bodyStart) { throw "T034_SOURCE_GO_MISSING_$name" }
    return $text.Substring($start,$end-$start).Replace("`r",'')
}
function Get-Body([string]$definition,[string]$name) {
    $nl = $definition.IndexOf("`n",[StringComparison]::Ordinal)
    if ($nl -lt 0) { throw "T034_BASELINE_BODY_MISSING_$name" }
    $header = [regex]::Replace($definition.Substring(0,$nl),'(?i)^CREATE\s+PROCEDURE','CREATE OR ALTER PROCEDURE')
    if (-not $header.Contains($name)) { throw "T034_BASELINE_HEADER_MISMATCH_$name" }
    return $header + "`n" + $definition.Substring($nl+1)
}
function Insert-Once([string]$text,[string]$anchor,[string]$insert,[string]$label) {
    $count = [regex]::Matches($text,[regex]::Escape($anchor)).Count
    if ($count -ne 1) { throw "T034_INSERT_GUARD_$label`_COUNT_$count" }
    return $text.Replace($anchor,$insert+$anchor)
}

$byName = @{}
foreach ($module in $snapshot.modules) { $byName[$module.name] = [string]$module.definition }
$lifecycleName = 'MARVIRTUAL.Chat_GuidedConversationLifecycle'
$appName = 'MARVIRTUAL.Chat_ApplicationRegistration'
$companyName = 'MARVIRTUAL.Chat_CompanyRegistration'
$lifecycle = Get-Body $byName[$lifecycleName] $lifecycleName
$app = Get-Body $byName[$appName] $appName
$company = Get-Body $byName[$companyName] $companyName

$lifecycleSource = Get-SourceProcedure 'D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql' $lifecycleName
$appSource = Get-SourceProcedure 'D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql' $appName
$companySource = Get-SourceProcedure 'D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql' $companyName

$activeOperation = "    DECLARE @PriorResult VARCHAR(32),@Result VARCHAR(32),@MarkerState VARCHAR(16),@MarkerOwner UNIQUEIDENTIFIER,@MarkerApp UNIQUEIDENTIFIER,@MarkerFlow VARCHAR(40),@CancelLock INT;"
$activeOperationNew = $activeOperation.Replace('@CancelLock INT;','@CancelLock INT,@ActiveOperationId UNIQUEIDENTIFIER;')
if ([regex]::Matches($lifecycle,[regex]::Escape($activeOperation)).Count -ne 1) { throw 'T034_LIFECYCLE_DECLARATION_GUARD' }
$lifecycle = $lifecycle.Replace($activeOperation,$activeOperationNew)
$commitStart = $lifecycleSource.IndexOf("    IF @MarkerState='COMMITTED'",[StringComparison]::Ordinal)
$captureStart = $lifecycleSource.IndexOf("    IF @MarkerFlow='APPLICATION_REGISTRATION'`n        SELECT TOP(1) @ActiveOperationId=o.OperationId",$commitStart,[StringComparison]::Ordinal)
$captureEnd = $lifecycleSource.IndexOf("    IF @MarkerFlow='COMPANY_REGISTRATION'`n    BEGIN",$captureStart,[StringComparison]::Ordinal)
if ($commitStart -lt 0 -or $captureStart -le $commitStart -or $captureEnd -le $captureStart) { throw 'T034_LIFECYCLE_DELTA_GUARD' }
$lifecycleDelta = $lifecycleSource.Substring($commitStart,$captureEnd-$commitStart).TrimEnd()
$lifecycleAnchor = "    IF @MarkerFlow='COMPANY_REGISTRATION'`n    BEGIN"
$lifecycle = Insert-Once $lifecycle $lifecycleAnchor ($lifecycleDelta+"`n") 'LIFECYCLE_COMMIT_CAPTURE'
$oldInsert = @'
    INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,ResultState)
      VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@Result);
'@
$newInsert = @'
    INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,OperationId,ResultState)
      VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@ActiveOperationId,@Result);
'@
if ([regex]::Matches($lifecycle,[regex]::Escape($oldInsert)).Count -ne 1) { throw 'T034_LIFECYCLE_INSERT_GUARD' }
$lifecycle = $lifecycle.Replace($oldInsert,$newInsert)

$appStatusStart = $appSource.IndexOf("        IF @Action='STATUS' AND EXISTS",[StringComparison]::Ordinal)
$appStatusEnd = $appSource.IndexOf('SELECT @Current=IsCurrent',$appStatusStart,[StringComparison]::Ordinal)
if ($appStatusStart -lt 0 -or $appStatusEnd -le $appStatusStart) { throw 'T034_APP_STATUS_SOURCE_GUARD' }
$appDelta = $appSource.Substring($appStatusStart,$appStatusEnd-$appStatusStart).TrimEnd()
$appAnchor = '        SELECT @Current=IsCurrent'
$appBlockStart = $app.IndexOf("    IF @Action='STATUS' OR @Action='CONFIRM'",[StringComparison]::Ordinal)
if ($appBlockStart -lt 0) { throw 'T034_APP_STATUS_BLOCK_GUARD' }
$appPrefix = $app.Substring(0,$appBlockStart)
$appBlock = $app.Substring($appBlockStart)
$appBlock = Insert-Once $appBlock $appAnchor ($appDelta+"`n") 'APP_STATUS'
$app = $appPrefix+$appBlock

$oldCompanyValidation = "        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL"
$newCompanyValidation = "        IF @ConversationId IS NULL OR @OperationId IS NULL OR (@Action<>'STATUS' AND @ViewId IS NULL)"
$companyStatusBlockStart = $company.IndexOf("    IF @Action='STATUS' OR @Action='CONFIRM' OR @Action='REJECT' OR @Action='RECONCILE_HISTORY'",[StringComparison]::Ordinal)
if ($companyStatusBlockStart -lt 0) { throw 'T034_COMPANY_STATUS_BLOCK_GUARD' }
$companyPrefix = $company.Substring(0,$companyStatusBlockStart)
$companyBlock = $company.Substring($companyStatusBlockStart)
if ([regex]::Matches($companyBlock,[regex]::Escape($oldCompanyValidation)).Count -ne 1) { throw 'T034_COMPANY_VALIDATION_GUARD' }
$companyBlock = $companyBlock.Replace($oldCompanyValidation,$newCompanyValidation)
$companyStatusStart = $companySource.IndexOf("        IF @Action='STATUS' AND EXISTS",[StringComparison]::Ordinal)
$companyStatusEnd = $companySource.IndexOf('SELECT @Current=v.IsCurrent',$companyStatusStart,[StringComparison]::Ordinal)
if ($companyStatusStart -lt 0 -or $companyStatusEnd -le $companyStatusStart) { throw 'T034_COMPANY_STATUS_SOURCE_GUARD' }
$companyDelta = $companySource.Substring($companyStatusStart,$companyStatusEnd-$companyStatusStart).TrimEnd()
$companyAnchor = '        SELECT @Current=v.IsCurrent'
$companyBlock = Insert-Once $companyBlock $companyAnchor ($companyDelta+"`n") 'COMPANY_STATUS'
$company = $companyPrefix+$companyBlock

$header = @'
-- T034 Q7: durable cancel/STATUS correlation by operation ID for Application and Company.
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 51900,'T034_WRONG_DATABASE_OR_PRINCIPAL',1;
IF OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations',N'U') IS NULL
    THROW 51900,'T034_TOMBSTONE_TABLE_MISSING',1;
IF COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'ALTER'),0)<>1
    THROW 51900,'T034_TOMBSTONE_ALTER_DENIED',1;
IF COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'ALTER'),0)<>1
   OR COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'ALTER'),0)<>1
   OR COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration',N'OBJECT',N'ALTER'),0)<>1
    THROW 51900,'T034_PROCEDURE_ALTER_DENIED',1;
GO
BEGIN TRY
    BEGIN TRANSACTION;
    IF COL_LENGTH(N'MARVIRTUAL.GuidedConversationCancellations',N'OperationId') IS NULL
        ALTER TABLE MARVIRTUAL.GuidedConversationCancellations ADD OperationId UNIQUEIDENTIFIER NULL;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
'@
$migration = [System.Text.StringBuilder]::new()
[void]$migration.Append($header.Replace("`r",'').TrimEnd()+"`n")
foreach ($definition in @($lifecycle,$app,$company)) {
    [void]$migration.Append('SET ANSI_NULLS ON;'+"`nGO`nSET QUOTED_IDENTIFIER ON;`nGO`n")
    [void]$migration.Append($definition.TrimEnd()+"`nGO`n")
}
$content = $migration.ToString().Replace("`n","`r`n")
[System.IO.File]::WriteAllText($outputPath,$content,[System.Text.UTF8Encoding]::new($false))
Write-Output 'T034_MIGRATION_DRAFT=PASS COLUMNS=1 INDEXES=0 PROCEDURES=3 ENCODING_DELTAS=EXCLUDED'
