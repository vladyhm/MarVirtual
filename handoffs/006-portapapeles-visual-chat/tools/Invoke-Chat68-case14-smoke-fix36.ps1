[CmdletBinding()]
param(
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$CandidateSha256,
    [string]$BaseUrl = 'http://127.0.0.1:15009'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case14-fix36-api-smoke-run02-20261206.json'
if (Test-Path -LiteralPath $evidence) { throw 'Evidence already exists; refusing to overwrite.' }

$report = [ordered]@{
    spec = 'SPEC006'; block = 'Chat68'; caseId = '14'; candidateSha256 = $CandidateSha256.ToUpperInvariant()
    target = 'Mantarraya DEV API normal; synthetic account/query; read-only chat calls'
    startedUtc = [DateTimeOffset]::UtcNow.ToString('O'); swaggerStatus = $null; loginStatus = $null
    cases = @(); logoutStatus = $null; outcome = 'BLOCKED'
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

    $questions = @(
        '¿Qué roles tiene qa.chat68.vlady@example.test en REVANNCHA?',
        'Dime los roles de qa.chat68.vlady@example.test en REVANNCHA'
    )
    foreach ($index in 0..1) {
        $entry = [ordered]@{ formulation = "F$($index + 1)"; httpStatus = $null; intent = $null; foundryCalls = $null; roleReferenceCount = 0; roleReferenceSetSha256 = $null; answerSha256 = $null; result = 'BLOCKED' }
        try {
            $response = Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{ Authorization = "Bearer $access" } -Body (@{ question = $questions[$index]; conversationId = $null } | ConvertTo-Json) -TimeoutSec 60
            $entry.httpStatus = [int]$response.StatusCode
            $entry.foundryCalls = [string]$response.Headers['X-Faro-Agent-Calls']; if ([string]::IsNullOrWhiteSpace($entry.foundryCalls)) { $entry.foundryCalls = '0' }
            $data = $response.Content | ConvertFrom-Json
            $entry.intent = [string]$data.intent
            $sha = [Security.Cryptography.SHA256]::Create()
            try {
                $entry.answerSha256 = ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes([string]$data.answer)))).Replace('-', '')
                $roleSignatures = [System.Collections.Generic.List[string]]::new()
                $walk = $null
                $walk = { param($value)
                    if ($null -eq $value) { return }
                    if ($value -is [array]) { foreach ($child in $value) { & $walk $child }; return }
                    if ($value -is [System.Management.Automation.PSCustomObject]) {
                        if ((@($value.PSObject.Properties.Name) -contains 'entityType') -and [string]$value.entityType -eq 'ROLE') {
                            [void]$roleSignatures.Add(([string]$value.displayLabel + [char]31 + [string]$value.insertionText))
                        }
                        foreach ($property in $value.PSObject.Properties) { & $walk $property.Value }
                    }
                }
                & $walk $data.presentation.selectableContent
                $entry.roleReferenceCount = $roleSignatures.Count
                $signatureText = (@($roleSignatures | Sort-Object -Unique) -join "`n")
                $entry.roleReferenceSetSha256 = ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($signatureText)))).Replace('-', '')
            } finally { $sha.Dispose() }
            $entry.result = if ($entry.httpStatus -eq 200 -and $entry.intent -eq 'ROLE_USER' -and $entry.foundryCalls -eq '0' -and $entry.roleReferenceCount -gt 0) { 'PASS_API' } else { 'FAIL' }
            $data = $null; $response = $null
        } catch {
            $entry.result = 'FAIL'; $entry.failureType = $_.Exception.GetType().Name
            if ($_.Exception.Response) { $entry.httpStatus = [int]$_.Exception.Response.StatusCode }
        }
        $report.cases += [pscustomobject]$entry
    }
    $report.outcome = if ($report.swaggerStatus -eq 200 -and $report.loginStatus -eq 200 -and @($report.cases | Where-Object result -ne 'PASS_API').Count -eq 0 -and $report.cases[0].answerSha256 -eq $report.cases[1].answerSha256 -and $report.cases[0].roleReferenceSetSha256 -eq $report.cases[1].roleReferenceSetSha256) { 'PASS_API_SMOKE' } else { 'FAIL_API_SMOKE' }
} catch {
    $report.outcome = 'BLOCKED'; $report.failureType = $_.Exception.GetType().Name
} finally {
    if ($refresh) { try { $logout = Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{ refreshToken = $refresh; applicationCode = 'ELFARO' } | ConvertTo-Json) -TimeoutSec 20; $report.logoutStatus = [int]$logout.StatusCode } catch { $report.logoutStatus = 'UNVERIFIED' } }
    $report.finishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $secretText = $null; $values.Clear(); $access = $null; $refresh = $null; $tokens = $null
    $report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $evidence -Encoding utf8
    [ordered]@{ CandidateSha256 = $report.candidateSha256; SwaggerStatus = $report.swaggerStatus; LoginStatus = $report.loginStatus; Cases = @($report.cases | ForEach-Object { [ordered]@{ Formulation = $_.formulation; Status = $_.httpStatus; Intent = $_.intent; Foundry = $_.foundryCalls; RoleReferences = $_.roleReferenceCount; Result = $_.result } }); EqualAnswerHash = $report.cases[0].answerSha256 -eq $report.cases[1].answerSha256; EqualRoleReferenceSet = $report.cases[0].roleReferenceSetSha256 -eq $report.cases[1].roleReferenceSetSha256; LogoutStatus = $report.logoutStatus; Outcome = $report.outcome; Evidence = $evidence } | ConvertTo-Json -Depth 5
}
if ($report.outcome -ne 'PASS_API_SMOKE') { exit 1 }
