[CmdletBinding()]
param(
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$CandidateSha256 = '60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332',
    [string]$BaseUrl = 'http://127.0.0.1:15009'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-cases27-39-57-fix35-api-rerun2-20261206.json'
if (Test-Path -LiteralPath $evidence) { throw 'Evidence already exists; refusing to overwrite.' }

$expectedCompanies = @(
    'HINEBA Soluciones H y N',
    'SPEC005PQA Compañía A',
    'SPEC005PQA Compañía B',
    'SPEC006CHAT68QA Company',
    'TPRefacciones Refa'
)
$report = [ordered]@{
    spec = 'SPEC006'; block = 'Chat68'; candidateSha256 = $CandidateSha256.ToUpperInvariant()
    target = 'Mantarraya DEV API normal; synthetic authorization scope; no DML/SQL changes'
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

    $cases = @(
        @{ id='27'; query='Dame las compañías.'; expectedIntent='COMPANY' },
        @{ id='39'; query='Tráeme todas las compañías.'; expectedIntent='COMPANY' },
        @{ id='57'; query='¿Qué usuarios están habilitados en SPEC006CHAT68QA_APP_A?'; expectedIntent='APPLICATION_USER' }
    )
    foreach ($case in $cases) {
        $entry = [ordered]@{ caseId=$case.id; httpStatus=$null; intent=$null; foundryCalls=$null; answerSha256=$null; expectedContent=$false; typedReferences=$false; result='BLOCKED' }
        try {
            $response = Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{ Authorization = "Bearer $access" } -Body (@{ question=$case.query; conversationId=$null } | ConvertTo-Json) -TimeoutSec 60
            $entry.httpStatus = [int]$response.StatusCode
            $entry.foundryCalls = [string]$response.Headers['X-Faro-Agent-Calls']; if ([string]::IsNullOrWhiteSpace($entry.foundryCalls)) { $entry.foundryCalls = '0' }
            $data = $response.Content | ConvertFrom-Json
            $entry.intent = [string]$data.intent
            $answer = [string]$data.answer
            $sha = [Security.Cryptography.SHA256]::Create()
            try { $entry.answerSha256 = ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($answer)))).Replace('-', '') } finally { $sha.Dispose() }
            $references = [System.Collections.Generic.List[object]]::new()
            $walk = $null
            $walk = { param($value)
                if ($null -eq $value) { return }
                if ($value -is [array]) { foreach ($child in $value) { & $walk $child }; return }
                if ($value -is [System.Management.Automation.PSCustomObject]) {
                    if ((@($value.PSObject.Properties.Name) -contains 'entityType') -and [string]$value.entityType -eq 'COMPANY') { [void]$references.Add($value) }
                    if ((@($value.PSObject.Properties.Name) -contains 'entityType') -and [string]$value.entityType -eq 'USER') { [void]$references.Add($value) }
                    foreach ($property in $value.PSObject.Properties) { & $walk $property.Value }
                }
            }
            & $walk $data.presentation.selectableContent
            if ($case.id -in @('27','39')) {
                $companyRefs = @($references | Where-Object { [string]$_.entityType -eq 'COMPANY' })
                $labels = @($companyRefs | ForEach-Object { [string]$_.displayLabel } | Sort-Object -Unique)
                $entry.referenceCount = $companyRefs.Count
                $entry.expectedContent = (@($expectedCompanies | Where-Object { $answer.Contains($_, [StringComparison]::Ordinal) }).Count -eq 5)
                $entry.typedReferences = ($companyRefs.Count -eq 5 -and (Compare-Object $expectedCompanies $labels).Count -eq 0 -and @($companyRefs | Where-Object { [string]$_.entityId -match '^[0-9a-fA-F-]{36}$' }).Count -eq 5)
            } else {
                $userRefs = @($references | Where-Object { [string]$_.entityType -eq 'USER' })
                $entry.referenceCount = $userRefs.Count
                $entry.expectedContent = $answer.Contains('SPEC006CHAT68QA_USER01', [StringComparison]::OrdinalIgnoreCase) -and $answer.Contains('SPEC006CHAT68QA_VLADY', [StringComparison]::OrdinalIgnoreCase)
                $entry.typedReferences = ($userRefs.Count -eq 2 -and @($userRefs | Where-Object { $_.displayLabel -ne $_.insertionText -or [string]$_.insertionText -notmatch '^[a-z0-9.]+@example\.test$' -or [string]$_.entityId -notmatch '^[0-9a-fA-F-]{36}$' }).Count -eq 0)
            }
            $foundryExpected = $entry.foundryCalls -eq '0'
            if ($entry.httpStatus -eq 200 -and $entry.intent -eq $case.expectedIntent -and $foundryExpected -and $entry.expectedContent -and $entry.typedReferences) { $entry.result = 'PASS_API' } else { $entry.result = 'FAIL' }
            $answer = $null; $data = $null; $response = $null
        } catch {
            $entry.result = 'FAIL'; $entry.failureType = $_.Exception.GetType().Name
            if ($_.Exception.Response) { $entry.httpStatus = [int]$_.Exception.Response.StatusCode }
        }
        $report.cases += [pscustomobject]$entry
    }
    $report.outcome = if ($report.swaggerStatus -eq 200 -and $report.loginStatus -eq 200 -and @($report.cases | Where-Object result -ne 'PASS_API').Count -eq 0) { 'PASS_API_SMOKE' } else { 'FAIL_API_SMOKE' }
} catch {
    $report.outcome = 'BLOCKED'; $report.failureType = $_.Exception.GetType().Name
} finally {
    if ($refresh) { try { $logout = Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{ refreshToken=$refresh; applicationCode='ELFARO' } | ConvertTo-Json) -TimeoutSec 20; $report.logoutStatus = [int]$logout.StatusCode } catch { $report.logoutStatus = 'UNVERIFIED' } }
    $report.finishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $secretText = $null; $values.Clear(); $access = $null; $refresh = $null; $tokens = $null
    $report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $evidence -Encoding utf8
    [ordered]@{ CandidateSha256=$report.candidateSha256; SwaggerStatus=$report.swaggerStatus; LoginStatus=$report.loginStatus; Cases=@($report.cases | ForEach-Object { [ordered]@{ Id=$_.caseId; Status=$_.httpStatus; Intent=$_.intent; Foundry=$_.foundryCalls; ExpectedContent=$_.expectedContent; TypedReferences=$_.typedReferences; Result=$_.result } }); LogoutStatus=$report.logoutStatus; Outcome=$report.outcome; Evidence=$evidence } | ConvertTo-Json -Depth 5
}
if ($report.outcome -ne 'PASS_API_SMOKE') { exit 1 }
