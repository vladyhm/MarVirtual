[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[A-Fa-f0-9]{64}$')][string]$CandidateSha256,
    [string]$BaseUrl = 'http://127.0.0.1:15009'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-fix36-boolean-diagnostic-20261206.json'
if (Test-Path -LiteralPath $evidence) { throw 'Evidence already exists; refusing to overwrite.' }

$report = [ordered]@{
    spec = 'SPEC006'; task = 'T056'; candidateSha256 = $CandidateSha256.ToUpperInvariant()
    target = 'Mantarraya DEV API normal; una consulta sintética; diagnóstico temporal boolean-only'
    startedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    swaggerStatus = $null; loginStatus = $null; httpStatus = $null
    agentCalls = $null; agentAction = $null; catalogRetry = $null
    resultGroups = $null; resultItems = $null
    messagePresent = $null; equalsFallback = $null; passesSafetyGuard = $null
    fallbackSelected = $null; safetyRejectReason = $null
    chatRequests = 0; outcome = 'BLOCKED'
}

$secretText = $null; $values = @{}; $access = $null; $refresh = $null; $tokens = $null
try {
    $swagger = Invoke-WebRequest "$BaseUrl/swagger/index.html" -UseBasicParsing -TimeoutSec 20
    $report.swaggerStatus = [int]$swagger.StatusCode

    $secretPath = Join-Path $repo '.secrets/Credenciales.env'
    $secretText = [IO.File]::ReadAllText($secretPath)
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }
    $login = Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{ userName = $values.userName; password = $values.password; applicationCode = 'ELFARO' } | ConvertTo-Json) -TimeoutSec 30
    $report.loginStatus = [int]$login.StatusCode
    $tokens = $login.Content | ConvertFrom-Json
    $access = $tokens.accessToken; if (-not $access) { $access = $tokens.token }; $refresh = $tokens.refreshToken
    if (-not $access -or -not $refresh) { throw 'QA_TOKEN_UNAVAILABLE' }
    $secretText = $null; $values.Clear(); $tokens = $null; $login = $null

    # Approved reserved synthetic no-match vector. It is never written to evidence/output.
    $question = 'Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?'
    $report.chatRequests = 1
    $response = Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{ Authorization = "Bearer $access" } -Body (@{ question = $question } | ConvertTo-Json -Compress) -TimeoutSec 60
    $report.httpStatus = [int]$response.StatusCode
    $report.agentCalls = [string]$response.Headers['X-Faro-Agent-Calls']
    $report.agentAction = [string]$response.Headers['X-Faro-Agent-Action']
    $report.catalogRetry = [string]$response.Headers['X-Faro-Catalog-Retry']
    $report.messagePresent = [string]$response.Headers['X-Faro-T056-Message-Present']
    $report.equalsFallback = [string]$response.Headers['X-Faro-T056-Equals-Fallback']
    $report.passesSafetyGuard = [string]$response.Headers['X-Faro-T056-Passes-Safety-Guard']
    $report.fallbackSelected = [string]$response.Headers['X-Faro-T056-Fallback-Selected']
    $report.safetyRejectReason = [string]$response.Headers['X-Faro-T056-Safety-Reject-Reason']
    $data = $response.Content | ConvertFrom-Json
    $report.resultGroups = @($data.presentation.groups).Count
    $report.resultItems = @($data.presentation.groups | ForEach-Object { @($_.items).Count } | Measure-Object -Sum).Sum
    if ($null -eq $report.resultItems) { $report.resultItems = 0 }
    $report.outcome = if ($report.httpStatus -eq 200 -and $report.agentCalls -eq '1' -and
        $report.agentAction -eq 'reintentar' -and $report.catalogRetry -eq 'ACCEPTED' -and
        $report.chatRequests -eq 1 -and $report.safetyRejectReason -in @('MISSING_MESSAGE','LENGTH_LIMIT','FORMAT_CONSTRAINT','URL_OR_STANDALONE_NUMBER','UNAUTHORIZED_EMAIL','NONE')) { 'DIAGNOSTIC_CAPTURED' } else { 'DIAGNOSTIC_INCOMPLETE' }
    $data = $null; $response = $null; $question = $null
} catch {
    $report.outcome = 'BLOCKED'
    $report.failureType = $_.Exception.GetType().Name
    if ($_.Exception.Response) { $report.httpStatus = [int]$_.Exception.Response.StatusCode }
} finally {
    if ($refresh) { try { $logout = Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{ refreshToken = $refresh; applicationCode = 'ELFARO' } | ConvertTo-Json) -TimeoutSec 20; $report.logoutStatus = [int]$logout.StatusCode } catch { $report.logoutStatus = 'UNVERIFIED' } }
    $report.finishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $secretText = $null; $values.Clear(); $access = $null; $refresh = $null; $tokens = $null
    $report | ConvertTo-Json -Depth 7 | Set-Content -LiteralPath $evidence -Encoding utf8
    [ordered]@{
        CandidateSha256 = $report.candidateSha256; SwaggerStatus = $report.swaggerStatus
        LoginStatus = $report.loginStatus; HttpStatus = $report.httpStatus
        AgentCalls = $report.agentCalls; AgentAction = $report.agentAction; CatalogRetry = $report.catalogRetry
        ResultGroups = $report.resultGroups; ResultItems = $report.resultItems
        MessagePresent = $report.messagePresent; EqualsFallback = $report.equalsFallback
        PassesSafetyGuard = $report.passesSafetyGuard; FallbackSelected = $report.fallbackSelected
        SafetyRejectReason = $report.safetyRejectReason; ChatRequests = $report.chatRequests
        Outcome = $report.outcome; Evidence = $evidence
    } | ConvertTo-Json -Depth 5
}
if ($report.outcome -ne 'DIAGNOSTIC_CAPTURED') { exit 1 }
