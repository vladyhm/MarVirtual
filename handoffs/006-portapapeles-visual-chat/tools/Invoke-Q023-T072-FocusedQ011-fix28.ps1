[CmdletBinding()]
param(
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [Parameter(Mandatory)] [string]$CandidateSha256,
    [string]$BaseUrl = 'http://127.0.0.1:15009',
    [string]$EvidenceTag = 'fix28-q011'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidencePath = Join-Path $repo "handoffs/006-portapapeles-visual-chat/evidence/DEV-Q023-T072-focused-q011-$EvidenceTag-20261205.json"
if (Test-Path -LiteralPath $evidencePath) { throw 'Evidence already exists; do not overwrite.' }
$report = [ordered]@{
    Spec = 'SPEC006'; Block = 'Q023'; Task = 'T072'; CandidateSha256 = $CandidateSha256.ToUpperInvariant()
    StartedUtc = [DateTimeOffset]::UtcNow.ToString('O'); Cases = @(); Result = 'BLOCKED'
}
$secretText = $null; $values = @{}; $access = $null; $refresh = $null
try {
    $secretText = [IO.File]::ReadAllText((Join-Path $repo '.secrets/Credenciales.env'))
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }
    $login = Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing `
        -Body (@{ userName = $values.userName; password = $values.password; applicationCode = 'ELFARO' } | ConvertTo-Json) -TimeoutSec 30
    $tokens = $login.Content | ConvertFrom-Json
    $access = $tokens.accessToken; if (-not $access) { $access = $tokens.token }; $refresh = $tokens.refreshToken
    if (-not $access -or -not $refresh) { throw 'QA_TOKEN_UNAVAILABLE' }
    $report.LoginStatus = [int]$login.StatusCode
    $secretText = $null; $values.Clear(); $tokens = $null; $login = $null

    $cases = @(
        @{ id = 'Q023-07'; question = 'Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A'; intent = 'APPLICATION_USER' },
        @{ id = 'Q023-11'; question = 'Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; intent = 'ROLE_USER' },
        @{ id = 'Q023-19'; question = 'Dame los usuarios que pueden ver la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A'; intent = 'USER_VISIBLE_SCREENS' }
    )
    foreach ($case in $cases) {
        $entry = [ordered]@{ caseId = $case.id; httpStatus = $null; intent = $null; foundryCalls = $null; expectedOriginalText = $false; answerContainsEmail = $null; userReferenceCount = 0; emailOnlyReference = $false; typedIdPreserved = $false; result = 'FAIL' }
        try {
            $response = Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing `
                -Headers @{ Authorization = "Bearer $access" } -Body (@{ question = $case.question; conversationId = $null } | ConvertTo-Json) -TimeoutSec 60
            $data = $response.Content | ConvertFrom-Json
            $entry.httpStatus = [int]$response.StatusCode
            $entry.intent = [string]$data.intent
            $entry.foundryCalls = [string]$response.Headers['X-Faro-Agent-Calls']
            $answer = [string]$data.answer
            $entry.expectedOriginalText = $answer.Contains('Vlady QA SPEC006CHAT68QA', [StringComparison]::OrdinalIgnoreCase)
            $entry.answerContainsEmail = $answer.Contains('qa.chat68.vlady@example.test', [StringComparison]::OrdinalIgnoreCase)
            $groups = @($data.presentation.selectableContent.groups)
            $refs = @($groups | ForEach-Object { $_.items } | ForEach-Object { $_ } | ForEach-Object { $_ } | ForEach-Object { $_ } | Where-Object { $_.entity.entityType -eq 'USER' })
            $entry.userReferenceCount = $refs.Count
            $badEmailRefs = @($refs | Where-Object {
                $_.text -notmatch '^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$' -or
                $_.entity.displayLabel -ne $_.text -or $_.entity.insertionText -ne $_.text
            })
            $badIdentityRefs = @($refs | Where-Object {
                $_.entity.entityType -ne 'USER' -or [string]::IsNullOrWhiteSpace([string]$_.entity.entityId) -or [guid]$_.entity.entityId -eq [guid]::Empty
            })
            $entry.emailOnlyReference = $refs.Count -gt 0 -and $badEmailRefs.Count -eq 0 -and
                @($refs | Where-Object { $_.text -eq 'qa.chat68.vlady@example.test' }).Count -eq 1
            $entry.typedIdPreserved = $refs.Count -gt 0 -and $badIdentityRefs.Count -eq 0
            if ($entry.httpStatus -eq 200 -and $entry.intent -eq $case.intent -and $entry.foundryCalls -eq '0' -and
                $entry.expectedOriginalText -and -not $entry.answerContainsEmail -and $entry.emailOnlyReference -and $entry.typedIdPreserved) {
                $entry.result = 'PASS'
            }
        } catch {
            $entry.failureType = $_.Exception.GetType().Name
            if ($_.Exception.Response) { $entry.httpStatus = [int]$_.Exception.Response.StatusCode }
        }
        $report.Cases += [pscustomobject]$entry
    }
    $report.Result = if ($report.LoginStatus -eq 200 -and @($report.Cases | Where-Object result -ne 'PASS').Count -eq 0) { 'PASS_Q011_FOCAL' } else { 'FAIL_Q011_FOCAL' }
} catch {
    $report.Result = 'BLOCKED_Q011_FOCAL'
    $report.FailureType = $_.Exception.GetType().Name
} finally {
    if ($refresh) { try { $logout = Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{ refreshToken = $refresh; applicationCode = 'ELFARO' } | ConvertTo-Json) -TimeoutSec 20; $report.LogoutStatus = [int]$logout.StatusCode } catch { $report.LogoutStatus = 'UNVERIFIED' } }
    $report.FinishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $secretText = $null; $values.Clear(); $access = $null; $refresh = $null
    $report | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $evidencePath -Encoding utf8
    [ordered]@{ CandidateSha256 = $report.CandidateSha256; LoginStatus = $report.LoginStatus; CaseCount = @($report.Cases).Count; PassCount = @($report.Cases | Where-Object result -eq 'PASS').Count; FailCount = @($report.Cases | Where-Object result -eq 'FAIL').Count; LogoutStatus = $report.LogoutStatus; Result = $report.Result; Evidence = $evidencePath } | ConvertTo-Json -Depth 3
}
if ($report.Result -ne 'PASS_Q011_FOCAL') { exit 1 }
