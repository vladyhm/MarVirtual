[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$repo = 'D:\Proyectos\MarVirtualPlatform'
$base = 'http://127.0.0.1:15009'
$packageSha = 'D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841'
$evidencePath = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-temporary-diagnostic-v5-20261205.json'
$report = [ordered]@{
    StartedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    CandidateSha256 = $packageSha
    RequestedAgentVersion = '5'
    Target = 'Mantarraya DEV API tunnel 127.0.0.1:15009; normal QA login; synthetic chat smoke'
    LoginStatus = $null
    LogoutStatus = $null
    Direct = [ordered]@{ HttpStatus=$null; Intent=$null; AgentCalls=$null; GroupCount=0; ItemCount=0; ExpectedAppsVisible=$false; Result='BLOCKED' }
    T056 = [ordered]@{ HttpStatus=$null; Intent=$null; PresentationKind=$null; AgentCalls=$null; AgentAction=$null; CatalogRetry=$null; DiagnosticReason=$null; EmailLiteralPreserved=$null; SubjectMatchesEmail=$null; ApplicationFilterMatches=$null; IntentGrounded=$null; ContextCheckApplicable=$null; ContextFiltersMatch=$null; GroupCount=0; ItemCount=0; Result='BLOCKED' }
    Result = 'BLOCKED'
}
$access = $null; $refresh = $null; $secretText = $null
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

    $directQuestion = 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY'
    $directResponse = Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$directQuestion;conversationId=$null} | ConvertTo-Json) -SkipHttpErrorCheck
    $directData = $directResponse.Content | ConvertFrom-Json
    $report.Direct.HttpStatus = [int]$directResponse.StatusCode
    $report.Direct.Intent = [string]$directData.intent
    $calls = [string]($directResponse.Headers['X-Faro-Agent-Calls'] -join ',')
    if (-not $calls) { $calls = '0' }
    $report.Direct.AgentCalls = $calls
    $directGroups = @($directData.presentation.groups | Where-Object { $null -ne $_ })
    $report.Direct.GroupCount = $directGroups.Count
    foreach ($group in $directGroups) { $report.Direct.ItemCount += @($group.items | Where-Object { $null -ne $_ }).Count }
    $directJson = $directResponse.Content
    $report.Direct.ExpectedAppsVisible = $directJson.Contains('SPEC006CHAT68QA App A') -and $directJson.Contains('SPEC006CHAT68QA App B')
    $report.Direct.Result = if ($report.Direct.HttpStatus -eq 200 -and $report.Direct.AgentCalls -eq '0' -and $report.Direct.ItemCount -eq 2 -and $report.Direct.ExpectedAppsVisible) { 'PASS' } else { 'FAIL' }

    $question = 'Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?'
    $response = Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null} | ConvertTo-Json) -SkipHttpErrorCheck
    $data = $response.Content | ConvertFrom-Json
    $report.T056.HttpStatus = [int]$response.StatusCode
    $report.T056.Intent = [string]$data.intent
    $report.T056.PresentationKind = [string]$data.presentation.kind
    $calls = [string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
    if (-not $calls) { $calls = '0' }
    $report.T056.AgentCalls = $calls
    $report.T056.AgentAction = [string]($response.Headers['X-Faro-Agent-Action'] -join ',')
    $report.T056.CatalogRetry = [string]($response.Headers['X-Faro-Catalog-Retry'] -join ',')
    $report.T056.DiagnosticReason = [string]($response.Headers['X-Faro-T056-Diagnostic-Reason'] -join ',')
    $report.T056.EmailLiteralPreserved = [string]($response.Headers['X-Faro-T056-Email-Literal-Preserved'] -join ',')
    $report.T056.SubjectMatchesEmail = [string]($response.Headers['X-Faro-T056-Subject-Matches-Email'] -join ',')
    $report.T056.ApplicationFilterMatches = [string]($response.Headers['X-Faro-T056-Application-Filter-Matches'] -join ',')
    $report.T056.IntentGrounded = [string]($response.Headers['X-Faro-T056-Intent-Grounded'] -join ',')
    $report.T056.ContextCheckApplicable = [string]($response.Headers['X-Faro-T056-Context-Check-Applicable'] -join ',')
    $report.T056.ContextFiltersMatch = [string]($response.Headers['X-Faro-T056-Context-Filters-Match'] -join ',')
    $groups = @($data.presentation.groups | Where-Object { $null -ne $_ })
    $report.T056.GroupCount = $groups.Count
    foreach ($group in $groups) { $report.T056.ItemCount += @($group.items | Where-Object { $null -ne $_ }).Count }
    $serialized = $response.Content
    $report.T056.SyntheticUserVisible = $serialized.Contains('qa.chat68.carlos@example.test')
    $report.T056.ExpectedRoleVisible = $serialized.Contains('SPEC006CHAT68QA_ADMIN')
    $report.T056.ApplicationVisible = $serialized.Contains('REVANNCHA')
    $validReasons = @('INCOMPLETE_EXPLICIT_USER_IDENTIFIER','EXPLICIT_IDENTIFIER_NOT_PRESERVED','CONTEXT_FILTER_MISMATCH')
    $report.T056.Result = if ($report.T056.HttpStatus -eq 200 -and $report.T056.AgentCalls -eq '1' -and $report.T056.AgentAction -eq 'reintentar' -and $report.T056.CatalogRetry -eq 'FILTER_REJECTED' -and $report.T056.GroupCount -eq 0 -and $report.T056.ItemCount -eq 0 -and $validReasons -contains $report.T056.DiagnosticReason) { 'DIAGNOSTIC_CAPTURED' } else { 'DIAGNOSTIC_INVALID' }
    $report.Result = if ($report.Direct.Result -eq 'PASS' -and $report.T056.Result -eq 'DIAGNOSTIC_CAPTURED') { 'DIAGNOSTIC_CAPTURED' } else { 'DIAGNOSTIC_INCOMPLETE' }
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
    $access = $null; $refresh = $null; $secretText = $null
    $report.FinishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $report | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $evidencePath -Encoding utf8
    $report | ConvertTo-Json -Depth 6
}
