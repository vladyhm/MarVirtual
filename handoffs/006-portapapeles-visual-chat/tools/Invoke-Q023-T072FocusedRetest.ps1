[CmdletBinding()]
param(
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$CandidateSha256 = '9176F6556871AF57658562AB742283EDF017ED57088CBA7A4C6FA61ADF1E3448',
    [string]$BaseUrl = 'http://127.0.0.1:15009'
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$evidencePath = Join-Path $repo 'handoffs/006-portapapeles-visual-chat/evidence/DEV-Q023-T072-focused-retest-20261204.json'
if (Test-Path -LiteralPath $evidencePath) { throw 'Focused retest evidence already exists; do not overwrite.' }

$question = 'Dame los roles de la aplicación SPEC006CHAT68QA_APP_A'
$expectedRole = 'SPEC006CHAT68QA_ADMIN'
$report = [ordered]@{
    CandidateSha256 = $CandidateSha256.ToUpperInvariant()
    Layer = 'QA identity → Mantarraya DEV API → MarVirtualDb_Dev'
    Question = $question
    ExpectedIntent = 'APPLICATION_ROLE'
    ExpectedSyntheticRole = $expectedRole
    StartedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    LoginStatus = $null
    ChatStatus = $null
    Intent = $null
    FoundryCalls = $null
    ExpectedRoleVisible = $false
    RequestId = $null
    AnswerSha256 = $null
    LogoutStatus = $null
    Result = 'BLOCKED'
}

$secretText = $null
$values = @{}
$access = $null
$refresh = $null
try {
    $secretPath = Join-Path $repo '.secrets/Credenciales.env'
    $secretText = [IO.File]::ReadAllText($secretPath)
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') {
            $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'")
        }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }

    $login = Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing `
        -Body (@{ userName = $values.userName; password = $values.password; applicationCode = 'ELFARO' } | ConvertTo-Json) `
        -TimeoutSec 30
    $report.LoginStatus = [int]$login.StatusCode
    if ($login.StatusCode -ne 200) { throw 'QA_LOGIN_FAILED' }
    $tokens = $login.Content | ConvertFrom-Json
    $access = $tokens.accessToken
    if (-not $access) { $access = $tokens.token }
    $refresh = $tokens.refreshToken
    if (-not $access -or -not $refresh) { throw 'QA_TOKEN_UNAVAILABLE' }

    $secretText = $null
    $values.Clear()
    $tokens = $null
    $login = $null

    try {
        $response = Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing `
            -Headers @{ Authorization = "Bearer $access" } `
            -Body (@{ question = $question; conversationId = $null } | ConvertTo-Json) `
            -TimeoutSec 45
    } catch {
        $httpResponse = $_.Exception.Response
        if (-not $httpResponse) { throw }
        $headers = @{}
        if ($httpResponse -is [Net.HttpWebResponse]) {
            $reader = New-Object IO.StreamReader($httpResponse.GetResponseStream())
            try { $body = $reader.ReadToEnd() } finally { $reader.Dispose() }
            foreach ($key in $httpResponse.Headers.AllKeys) { $headers[$key] = $httpResponse.Headers[$key] }
            $statusCode = [int]$httpResponse.StatusCode
        } else {
            $body = $httpResponse.Content.ReadAsStringAsync().GetAwaiter().GetResult()
            foreach ($header in $httpResponse.Headers) { $headers[$header.Key] = ($header.Value -join ',') }
            foreach ($header in $httpResponse.Content.Headers) { $headers[$header.Key] = ($header.Value -join ',') }
            $statusCode = [int]$httpResponse.StatusCode
        }
        $response = [pscustomobject]@{
            StatusCode = $statusCode
            Content = $body
            Headers = $headers
        }
        $httpResponse.Dispose()
    }
    $report.ChatStatus = [int]$response.StatusCode
    $requestId = $response.Headers['Request-Id']
    if (-not $requestId) { $requestId = $response.Headers['X-Request-Id'] }
    $report.RequestId = [string]$requestId
    $report.FoundryCalls = [string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
    $data = $null
    try { $data = $response.Content | ConvertFrom-Json } catch { }
    $report.Intent = [string]$data.intent
    $answer = [string]$data.answer
    $report.ExpectedRoleVisible = $response.Content.Contains($expectedRole)
    $sha = [Security.Cryptography.SHA256]::Create()
    try { $report.AnswerSha256 = ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($answer)))).Replace('-', '') }
    finally { $sha.Dispose() }
    if ($report.ChatStatus -eq 200 -and $report.Intent -eq 'APPLICATION_ROLE' -and
        $report.FoundryCalls -eq '0' -and $report.ExpectedRoleVisible) {
        $report.Result = 'PASS_FOCUSED_T072'
    } else {
        $report.Result = 'FAIL_FOCUSED_T072'
    }
}
catch {
    $report.Result = if ($report.LoginStatus -eq 200 -and $null -eq $report.ChatStatus) { 'BLOCKED_CHAT_REQUEST' } else { 'BLOCKED' }
    $report.FailureType = $_.Exception.GetType().Name
}
finally {
    if ($refresh) {
        try {
            $logout = Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing `
                -Body (@{ refreshToken = $refresh; applicationCode = 'ELFARO' } | ConvertTo-Json) `
                -TimeoutSec 20
            $report.LogoutStatus = [int]$logout.StatusCode
        } catch { $report.LogoutStatus = 'UNVERIFIED' }
    }
    $report.FinishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $secretText = $null
    $values.Clear()
    $access = $null
    $refresh = $null
    $report | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $evidencePath -Encoding utf8
    $report | ConvertTo-Json -Depth 5
}

if ($report.Result -ne 'PASS_FOCUSED_T072') { exit 1 }
