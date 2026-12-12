[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$repo = 'D:\Proyectos\MarVirtualPlatform'
$base = 'http://127.0.0.1:15009'
$packageSha = '7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D'
$evidencePath = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-fix20-api-smoke-20261205.json'
$report = [ordered]@{
    StartedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    CandidateSha256 = $packageSha
    Target = 'Mantarraya DEV direct API, QA ELFARO, synthetic queries; no fixture mutation'
    LoginStatus = $null
    LogoutStatus = $null
    Direct = [ordered]@{ HttpStatus=$null; Intent=$null; AgentCalls=$null; GroupCount=0; ItemCount=0; AppAMarker=$false; AppBMarker=$false; Result='BLOCKED' }
    T056 = [ordered]@{ HttpStatus=$null; Intent=$null; PresentationKind=$null; AgentCalls=$null; AgentAction=$null; CatalogRetry=$null; GroupCount=0; ItemCount=0; RoleMarker=$false; UserMarker=$false; ApplicationMarker=$false; Result='BLOCKED' }
    Result = 'BLOCKED'
}
$access = $null; $refresh = $null; $secretText = $null; $values = $null; $tokens = $null
try {
    $secretText = [IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    $values = @{}
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }
    $login = Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'} | ConvertTo-Json) -SkipHttpErrorCheck
    $report.LoginStatus = [int]$login.StatusCode
    if ($login.StatusCode -ne 200) { throw 'QA_LOGIN_FAILED' }
    $tokens = $login.Content | ConvertFrom-Json
    $access = $tokens.accessToken
    if (-not $access) { $access = $tokens.token }
    $refresh = $tokens.refreshToken
    if (-not $access) { throw 'QA_TOKEN_UNAVAILABLE' }
    $secretText = $null; $values.Clear(); $values = $null; $tokens = $null; $login = $null

    $directQuestion = 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY'
    $direct = Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$directQuestion;conversationId=$null} | ConvertTo-Json) -SkipHttpErrorCheck
    $directData = $direct.Content | ConvertFrom-Json
    $report.Direct.HttpStatus = [int]$direct.StatusCode
    $report.Direct.Intent = [string]$directData.intent
    $report.Direct.AgentCalls = [string]($direct.Headers['X-Faro-Agent-Calls'] -join ',')
    if (-not $report.Direct.AgentCalls) { $report.Direct.AgentCalls = '0' }
    $directGroups = @($directData.presentation.groups | Where-Object { $null -ne $_ })
    $report.Direct.GroupCount = $directGroups.Count
    foreach ($group in $directGroups) { $report.Direct.ItemCount += @($group.items | Where-Object { $null -ne $_ }).Count }
    $report.Direct.AppAMarker = $direct.Content.Contains('SPEC006CHAT68QA App A')
    $report.Direct.AppBMarker = $direct.Content.Contains('SPEC006CHAT68QA App B')
    $report.Direct.Result = if ($report.Direct.HttpStatus -eq 200 -and $report.Direct.Intent -eq 'COMPANY_APPLICATION' -and $report.Direct.AgentCalls -eq '0' -and $report.Direct.ItemCount -eq 2 -and $report.Direct.AppAMarker -and $report.Direct.AppBMarker) { 'PASS' } else { 'FAIL' }

    $question = 'Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?'
    $response = Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null} | ConvertTo-Json) -SkipHttpErrorCheck
    $data = $response.Content | ConvertFrom-Json
    $report.T056.HttpStatus = [int]$response.StatusCode
    $report.T056.Intent = [string]$data.intent
    $report.T056.PresentationKind = [string]$data.presentation.kind
    $report.T056.AgentCalls = [string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
    if (-not $report.T056.AgentCalls) { $report.T056.AgentCalls = '0' }
    $report.T056.AgentAction = [string]($response.Headers['X-Faro-Agent-Action'] -join ',')
    $report.T056.CatalogRetry = [string]($response.Headers['X-Faro-Catalog-Retry'] -join ',')
    $groups = @($data.presentation.groups | Where-Object { $null -ne $_ })
    $report.T056.GroupCount = $groups.Count
    foreach ($group in $groups) { $report.T056.ItemCount += @($group.items | Where-Object { $null -ne $_ }).Count }
    $report.T056.RoleMarker = $response.Content.Contains('SPEC006CHAT68QA_ADMIN')
    $report.T056.UserMarker = $response.Content.Contains('SPEC006CHAT68QA_CARLOS')
    $report.T056.ApplicationMarker = $response.Content.Contains('REVANNCHA')
    $report.T056.Result = if ($report.T056.HttpStatus -eq 200 -and $report.T056.Intent -eq 'ROLE_USER' -and $report.T056.PresentationKind -eq 'results' -and $report.T056.AgentCalls -eq '1' -and $report.T056.AgentAction -eq 'reintentar' -and $report.T056.CatalogRetry -eq 'ACCEPTED' -and $report.T056.GroupCount -eq 1 -and $report.T056.ItemCount -eq 1 -and $report.T056.RoleMarker -and $report.T056.UserMarker -and $report.T056.ApplicationMarker) { 'PASS' } else { 'FAIL' }
    $report.Result = if ($report.Direct.Result -eq 'PASS' -and $report.T056.Result -eq 'PASS') { 'PASS_SMOKE_ONLY' } else { 'FAIL' }
} catch {
    $report.Result = 'BLOCKED'
    $report.FailureType = $_.Exception.GetType().Name
} finally {
    if ($refresh) {
        try {
            $logout = Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'} | ConvertTo-Json) -SkipHttpErrorCheck
            $report.LogoutStatus = [int]$logout.StatusCode
        } catch { $report.LogoutStatus = 'UNVERIFIED' }
    }
    $access = $null; $refresh = $null; $secretText = $null; $values = $null; $tokens = $null
    $report.FinishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $report | ConvertTo-Json -Depth 7 | Set-Content -LiteralPath $evidencePath -Encoding utf8
    $report | ConvertTo-Json -Depth 7
}
if ($report.Result -ne 'PASS_SMOKE_ONLY') { exit 1 }
