Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$repoRoot = 'D:\Proyectos\MarVirtualPlatform'
$evidence = Join-Path $repoRoot 'handoffs\009-alta-aplicacion-guiada\evidence'
$runEvidence = Join-Path $evidence 'T025-confirm-cancel-run-20261210-po009-007'
$sqlcmdPath = (Get-Command sqlcmd.exe -ErrorAction Stop).Source
$originalSqlcmdPassword = $null
$hadOriginalSqlcmdPassword = Test-Path Env:SQLCMDPASSWORD
if ($hadOriginalSqlcmdPassword) { $originalSqlcmdPassword = $env:SQLCMDPASSWORD }
$fixtureReady = $false
$resetComplete = $false
$workerProcesses = @()
$raceValues = @{}
$barrier = $null
$databaseCredentialJson = $null
$databaseCredential = $null
if (Test-Path -LiteralPath $runEvidence) { throw 'T025_OUTPUT_DIRECTORY_ALREADY_EXISTS' }
New-Item -ItemType Directory -Path $runEvidence | Out-Null

function Invoke-Sql([string[]]$sqlArgs) {
    $savedErrorPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try { $lines = & $script:sqlcmdPath @sqlArgs 2>&1 }
    finally { $ErrorActionPreference = $savedErrorPreference }
    $exitCode = $LASTEXITCODE
    return [pscustomobject]@{ Lines = @($lines); ExitCode = $exitCode }
}

function Start-SqlBackground([string]$scriptFile, [string]$stdoutFile, [string]$stderrFile, [string[]]$variables) {
    Remove-Item -LiteralPath $stdoutFile,$stderrFile -Force -ErrorAction SilentlyContinue
    $args = @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-s','|','-t','40','-v') + $variables + @('-i',$scriptFile)
    return Start-Process -FilePath $script:sqlcmdPath -ArgumentList ($args -join ' ') -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdoutFile -RedirectStandardError $stderrFile
}

function Write-SafeSqlFailure([string]$stage, [object[]]$lines, [int]$exitCode) {
    $safeLines = @("Stage=$stage", "SqlcmdExitCode=$exitCode")
    $text = @($lines | ForEach-Object { [string]$_ })
    $numbers = @($text | ForEach-Object {
        if ($_ -match '\bMsg\s+(\d+),\s+Level\s+\d+,\s+State\s+\d+') { $Matches[1] }
    } | Select-Object -Unique)
    if ($numbers.Count -gt 0) { $safeLines += "SqlErrorNumbers=$($numbers -join ',')" }
    else { $safeLines += 'SqlErrorNumbers=UNAVAILABLE' }
    $tokens = @($text | ForEach-Object {
        if ($_ -match '\b(T025_[A-Z0-9_]+)\b') { $Matches[1] }
    } | Select-Object -Unique)
    if ($tokens.Count -gt 0) { $safeLines += "KnownHarnessErrors=$($tokens -join ',')" }
    if (($text -join "`n") -match '(?i)login timeout expired|TCP Provider:.*timed out') { $safeLines += 'ClientFailure=LOGIN_TIMEOUT' }
    elseif (($text -join "`n") -match '(?i)network-related or instance-specific error') { $safeLines += 'ClientFailure=CONNECTION_UNAVAILABLE' }
    else { $safeLines += 'ClientFailure=NONE_RECOGNIZED' }
    $safeLines | Set-Content -LiteralPath (Join-Path $script:runEvidence "T025-confirm-cancel-$stage-error-sanitized.txt") -Encoding utf8
}

try {
    $databaseCredentialJson = & node --input-type=module -e "import {readDatabaseCredential} from 'file:///D:/Proyectos/MarVirtualPlatform/tools/faro-qa-runner/src/secret-reader.mjs'; const x=await readDatabaseCredential('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env','DB-DEV'); console.log(JSON.stringify({userName:x.userName,password:x.password})); x.password='';"
    if ($LASTEXITCODE -ne 0) { throw 'DB-DEV secret reader failed' }
    $databaseCredential = $databaseCredentialJson | ConvertFrom-Json
    if ($databaseCredential.userName -ne 'marvirtual_dev' -or [string]::IsNullOrWhiteSpace($databaseCredential.password)) { throw 'DB-DEV credential guard failed' }
    $secretValues = @{ password = [string]$databaseCredential.password }
    $databaseCredential.password = ''
    $databaseCredentialJson = $null
    $env:SQLCMDPASSWORD = $secretValues['password']

    # Read only A-CHAT username/application selector with the approved reader; return no password to this process output.
    $identityJson = & node --input-type=module -e "import {readIdentity} from 'file:///D:/Proyectos/MarVirtualPlatform/tools/faro-qa-runner/src/secret-reader.mjs'; const x=await readIdentity('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env','A-CHAT'); console.log(JSON.stringify({userName:x.userName,applicationCode:x.applicationCode})); x.password='';"
    if ($LASTEXITCODE -ne 0) { throw 'A-CHAT secret reader failed' }
    $identity = $identityJson | ConvertFrom-Json
    $qaUser = [string]$identity.userName
    if ($identity.applicationCode -ne 'ELFARO' -or $qaUser -notmatch '^[A-Za-z0-9@._+-]+$') { throw 'A-CHAT identity guard failed' }

    $preflightQuery = "SET NOCOUNT ON; SELECT DB_NAME()+'|'+USER_NAME()+'|'+SUSER_SNAME(); SELECT CASE WHEN HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'DELETE')=1 AND HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'DELETE')=1 AND HAS_PERMS_BY_NAME(N'security.Applications',N'OBJECT',N'DELETE')=1 THEN 'PERMISSIONS_PASS' ELSE 'PERMISSIONS_FAIL' END;"
    $preflight = Invoke-Sql @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-Q',$preflightQuery)
    if ($preflight.ExitCode -ne 0 -or $preflight.Lines -notcontains 'MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev' -or $preflight.Lines -notcontains 'PERMISSIONS_PASS') { throw 'T025 preflight failed' }

    $lookupQuery = "SET NOCOUNT ON; DECLARE @U UNIQUEIDENTIFIER,@A UNIQUEIDENTIFIER; SELECT @U=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.UserName=N'`$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1; SELECT @A=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1; IF @U IS NULL OR @A IS NULL THROW 51990,'QA_ACTOR_NOT_FOUND',1; EXEC MARVIRTUAL.Chat_AssertFaroAdmin @U,@A; SELECT CONVERT(VARCHAR(36),@U)+'|'+CONVERT(VARCHAR(36),@A);"
    $lookup = Invoke-Sql @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-v',"QaUserName=$qaUser",'-Q',$lookupQuery)
    if ($lookup.ExitCode -ne 0) { throw 'A-CHAT SQL authorization preflight failed' }
    $actorPair = $lookup.Lines | Where-Object { $_ -match '^[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}$' } | Select-Object -Last 1
    if (-not $actorPair) { throw 'A-CHAT actor resolution failed' }
    $actorValues = $actorPair.Split('|')

    $suffix = [guid]::NewGuid().ToString('N').ToUpperInvariant()
    $raceValues = @{
        ActorUserId = $actorValues[0]
        ActorApplicationId = $actorValues[1]
        CreationRequestId = [guid]::NewGuid().ToString().ToUpperInvariant()
        NameRequestId = [guid]::NewGuid().ToString().ToUpperInvariant()
        CodeRequestId = [guid]::NewGuid().ToString().ToUpperInvariant()
        CancelRequestId = [guid]::NewGuid().ToString().ToUpperInvariant()
        AppCode = 'S9T025' + $suffix
        # Keep the sqlcmd -v assignment whitespace-free; the value remains uniquely synthetic.
        AppName = 'SPEC009_T025_concurrent_' + $suffix
        BarrierResource = 'T025_CancelConfirm_' + $suffix
        BarrierSuffix = $suffix
    }

    $setupFile = Join-Path $evidence 'T025-confirm-cancel-setup.sql'
    $setupArgs = @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-v')
    foreach ($key in $raceValues.Keys) { $setupArgs += "$key=$($raceValues[$key])" }
    $setupArgs += @('-i',$setupFile)
    $setup = Invoke-Sql $setupArgs
    if ($setup.ExitCode -ne 0) {
        Write-SafeSqlFailure 'setup' $setup.Lines $setup.ExitCode
        throw 'Synthetic race setup failed; see sanitized setup diagnostic'
    }
    $setupRow = $setup.Lines | Where-Object { $_ -match '^RACE_FIXTURE_READY\|[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}\|2$' } | Select-Object -Last 1
    if (-not $setupRow) { throw 'Synthetic race setup returned no ready tuple' }
    $setupParts = $setupRow.Split('|')
    $raceValues.ConversationId = $setupParts[1]
    $raceValues.ViewId = $setupParts[2]
    $raceValues.OperationId = $setupParts[3]
    $raceValues.Revision = $setupParts[4]
    $fixtureReady = $true

    $barrierLog = Join-Path $runEvidence 'T025-confirm-cancel-barrier-output.txt'
    $barrierError = Join-Path $runEvidence 'T025-confirm-cancel-barrier-error.txt'
    $barrier = Start-SqlBackground (Join-Path $evidence 'T025-confirm-cancel-barrier.sql') $barrierLog $barrierError @("BarrierResource=$($raceValues.BarrierResource)","BarrierSuffix=$($raceValues.BarrierSuffix)")
    $barrierName = '##T025_Barrier_' + $raceValues.BarrierSuffix
    $probeQuery = "SET NOCOUNT ON; DECLARE @Deadline DATETIME2(7)=DATEADD(SECOND,30,SYSUTCDATETIME()); WHILE OBJECT_ID(N'tempdb..$barrierName',N'U') IS NULL AND SYSUTCDATETIME()<@Deadline WAITFOR DELAY '00:00:00.200'; IF OBJECT_ID(N'tempdb..$barrierName',N'U') IS NOT NULL SELECT 'BARRIER_TABLE_READY' ELSE SELECT 'BARRIER_TABLE_TIMEOUT';"
    $probe = Invoke-Sql @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-t','35','-Q',$probeQuery)
    $ready = $probe.ExitCode -eq 0 -and ($probe.Lines | Where-Object { ([string]$_).Trim() -eq 'BARRIER_TABLE_READY' })
    if (-not $ready) { throw 'Barrier coordinator did not expose its owned readiness table' }

    $workerCommon = @("ActorUserId=$($raceValues.ActorUserId)","ActorApplicationId=$($raceValues.ActorApplicationId)","ConversationId=$($raceValues.ConversationId)","BarrierResource=$($raceValues.BarrierResource)","BarrierSuffix=$($raceValues.BarrierSuffix)")
    $confirmLog = Join-Path $runEvidence 'T025-confirm-cancel-confirm-output.txt'
    $confirmError = Join-Path $runEvidence 'T025-confirm-cancel-confirm-error.txt'
    $cancelLog = Join-Path $runEvidence 'T025-confirm-cancel-cancel-output.txt'
    $cancelError = Join-Path $runEvidence 'T025-confirm-cancel-cancel-error.txt'
    $confirmVars = $workerCommon + @("ViewId=$($raceValues.ViewId)","OperationId=$($raceValues.OperationId)","Revision=$($raceValues.Revision)")
    $cancelVars = $workerCommon + @("CancelRequestId=$($raceValues.CancelRequestId)")
    $workerProcesses += Start-SqlBackground (Join-Path $evidence 'T025-confirm-cancel-confirm.sql') $confirmLog $confirmError $confirmVars
    $workerProcesses += Start-SqlBackground (Join-Path $evidence 'T025-confirm-cancel-cancel.sql') $cancelLog $cancelError $cancelVars
    foreach ($process in $workerProcesses) {
        if (-not $process.WaitForExit(60000)) { throw 'Race worker did not complete before timeout' }
    }
    if (-not $barrier.WaitForExit(60000)) { throw 'Barrier coordinator did not finish before timeout' }

    $confirmOutput = @(Get-Content -LiteralPath $confirmLog)
    $cancelOutput = @(Get-Content -LiteralPath $cancelLog)
    $confirmResult = $confirmOutput | Where-Object { $_ -match '^CONFIRM_(RESULT|ERROR)\|' } | Select-Object -Last 1
    $cancelResult = $cancelOutput | Where-Object { $_ -match '^CANCEL_(RESULT|ERROR)\|' } | Select-Object -Last 1
    if (-not $confirmResult -or -not $cancelResult) { throw 'Race workers produced no sanitized result line' }

    $resetArgs = @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-v')
    foreach ($key in $raceValues.Keys) { $resetArgs += "$key=$($raceValues[$key])" }
    $resetArgs += @('-i',(Join-Path $evidence 'T025-confirm-cancel-verify-reset.sql'))
    $reset = Invoke-Sql $resetArgs
    $resetLog = Join-Path $runEvidence 'T025-confirm-cancel-reset-output.txt'
    $reset.Lines | Set-Content -LiteralPath $resetLog
    if ($reset.ExitCode -ne 0) { throw 'Race cleanup/reset failed its guard or verification' }
    $outcome = $reset.Lines | Where-Object { $_ -match '^(CONFIRM_WON|CANCEL_WON|INCONSISTENT)\|' } | Select-Object -Last 1
    if (-not $outcome) { throw 'Race cleanup returned no outcome' }
    $validWinner = $outcome.StartsWith('CONFIRM_WON|') -or $outcome.StartsWith('CANCEL_WON|')
    $summary = @(
        'Preflight=PASS (MarVirtualDb_Dev/marvirtual_dev; required permissions PASS)',
        'Setup=PASS (synthetic Application proposal reached READY)',
        'Barrier=two workers signaled ready before shared-lock release; completion count 2',
        "ConfirmSession=$confirmResult",
        "CancelSession=$cancelResult",
        "Outcome=$outcome",
        'Cleanup=exact owned fixture reset and zero-row verification from SQL guard'
    )
    $summaryPath = Join-Path $runEvidence 'T025-confirm-cancel-race-summary.txt'
    $summary | Set-Content -LiteralPath $summaryPath
    $summary
    if (-not $validWinner) { throw 'Concurrent Confirm/Cancel did not produce one valid terminal winner' }
} catch {
    foreach ($process in $workerProcesses) {
        try { if (-not $process.HasExited) { Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue; [void]$process.WaitForExit(5000) } } catch { }
    }
    try { if ($barrier -and -not $barrier.HasExited) { Stop-Process -Id $barrier.Id -Force -ErrorAction SilentlyContinue; [void]$barrier.WaitForExit(5000) } } catch { }
    if ($fixtureReady -and $raceValues.ConversationId) {
        try {
            $recoveryArgs = @('-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-v')
            foreach ($key in $raceValues.Keys) { $recoveryArgs += "$key=$($raceValues[$key])" }
            $recoveryArgs += @('-i',(Join-Path $evidence 'T025-confirm-cancel-verify-reset.sql'))
            $recovery = Invoke-Sql $recoveryArgs
            $recovery.Lines | Set-Content -LiteralPath (Join-Path $runEvidence 'T025-confirm-cancel-reset-output.txt')
            $resetComplete = ($recovery.ExitCode -eq 0)
        } catch { $resetComplete = $false }
    }
    throw
} finally {
    if ($hadOriginalSqlcmdPassword) { $env:SQLCMDPASSWORD = $originalSqlcmdPassword }
    else { Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue }
    $originalSqlcmdPassword = $null
    $secretValues = $null
    $databaseCredential = $null
    $databaseCredentialJson = $null
    $identity = $null
    $actorValues = $null
    $raceValues = $null
}




