[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$repo = 'D:\Proyectos\MarVirtualPlatform'
$base = 'http://127.0.0.1:15009'
$evidence = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-exact-trigger-fix21-20261205.json'
$report = [ordered]@{
    StartedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    RuntimeCandidateSha256 = '2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115'
    LoginStatus = $null; LogoutStatus = $null
    HttpStatus = $null; AgentCalls = $null; AgentAction = $null; CatalogRetry = $null; Intent = $null
    GroupCount = 0; ItemCount = 0; HasNaturalNoMatchText = $false; GenericMessage = $false
    TriggerGate = 'BLOCKED'; Result = 'BLOCKED'
}
$secretText = $null; $values = $null; $access = $null; $refresh = $null
try {
    $secretText = [IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    $values = @{}
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }
    $login = Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{ userName=$values.userName; password=$values.password; applicationCode='ELFARO' } | ConvertTo-Json) -SkipHttpErrorCheck
    $report.LoginStatus = [int]$login.StatusCode
    if ($login.StatusCode -ne 200) { throw 'QA_LOGIN_FAILED' }
    $tokens = $login.Content | ConvertFrom-Json
    $access = $tokens.accessToken; if (-not $access) { $access = $tokens.token }
    $refresh = $tokens.refreshToken
    if (-not $access) { throw 'QA_TOKEN_UNAVAILABLE' }
    $secretText = $null; $values.Clear(); $values = $null; $tokens = $null

    $question = 'Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?'
    $response = Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{ Authorization="Bearer $access" } -Body (@{ question=$question; conversationId=$null } | ConvertTo-Json) -SkipHttpErrorCheck
    $data = $response.Content | ConvertFrom-Json
    $answer = [string]$data.answer
    $groups = @($data.presentation.groups | Where-Object { $null -ne $_ })
    $report.HttpStatus = [int]$response.StatusCode
    $report.AgentCalls = [string]($response.Headers['X-Faro-Agent-Calls'] -join ','); if (-not $report.AgentCalls) { $report.AgentCalls = '0' }
    $report.AgentAction = [string]($response.Headers['X-Faro-Agent-Action'] -join ',')
    $report.CatalogRetry = [string]($response.Headers['X-Faro-Catalog-Retry'] -join ',')
    $report.Intent = [string]$data.intent
    $report.GroupCount = $groups.Count
    foreach ($group in $groups) { $report.ItemCount += @($group.items | Where-Object { $null -ne $_ }).Count }
    $report.GenericMessage = ($answer -ceq 'No encontré registros activos que coincidan con esa consulta.')
    $report.HasNaturalNoMatchText = (-not [string]::IsNullOrWhiteSpace($answer)) -and (-not $report.GenericMessage) -and ($answer.Length -le 300) -and ($answer -notmatch '<\s*(script|iframe|html)|https?://|www\.')
    $report.TriggerGate = if ($report.HttpStatus -eq 200 -and $report.AgentCalls -eq '1' -and $report.AgentAction -eq 'reintentar' -and $report.CatalogRetry -eq 'ACCEPTED' -and $report.Intent -eq 'ROLE_USER' -and $report.ItemCount -eq 0) { 'PASS' } else { 'FAIL' }
    $report.Result = if ($report.TriggerGate -eq 'PASS') { 'TRIGGER_CONFIRMED_ON_FIX21' } else { 'STOP_NO_FIX22_DEPLOY' }
} catch {
    $report.Result = 'BLOCKED'
    $report.FailureType = $_.Exception.GetType().Name
} finally {
    if ($refresh) { try { $logout = Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{ refreshToken=$refresh; applicationCode='ELFARO' } | ConvertTo-Json) -SkipHttpErrorCheck; $report.LogoutStatus = [int]$logout.StatusCode } catch { $report.LogoutStatus = 'UNVERIFIED' } }
    $secretText = $null; $values = $null; $access = $null; $refresh = $null
    $report.FinishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $report | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $evidence -Encoding utf8
    $report | ConvertTo-Json -Depth 5
}
if ($report.Result -ne 'TRIGGER_CONFIRMED_ON_FIX21') { exit 1 }
