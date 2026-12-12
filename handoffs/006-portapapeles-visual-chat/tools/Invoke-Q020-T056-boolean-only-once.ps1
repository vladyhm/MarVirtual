[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://127.0.0.1:15009'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-boolean-enum-20261205.json'
$report=[ordered]@{
    StartedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    DiagnosticPackageSha256='54593768B94C27EA37EA4AFF61AC9A83E6BF0BB4A979BF902E42FB6FF49FF8FF'
    RuntimeTag='mantarraya-dev:rel-54593768b94c27ea37ea4aff61ac9a83e6bf0bb4a979bf902e42fb6ff49ff8ff'
    LoginStatus=$null; LogoutStatus=$null; HttpStatus=$null
    AgentCalls=$null; AgentAction=$null; CatalogRetry=$null; Intent=$null
    ItemCount=0; MessagePresent=$null; EqualsFallback=$null; PassesSafetyGuard=$null; FallbackSelected=$null; SafetyRejectReason=$null
    GenericAnswer=$null; Result='BLOCKED'
}
$secretText=$null;$values=$null;$access=$null;$refresh=$null
try {
    $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
    $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
    $values=@{};foreach($line in ($section.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
    if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
    $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
    $report.LoginStatus=[int]$login.StatusCode;if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
    $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken;if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
    $secretText=$null;$values.Clear();$values=$null;$tokens=$null
    $question='Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?'
    $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
    $data=$response.Content|ConvertFrom-Json;$answer=[string]$data.answer;$groups=@($data.presentation.groups|Where-Object {$null-ne $_})
    $report.HttpStatus=[int]$response.StatusCode
    $report.AgentCalls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $report.AgentCalls){$report.AgentCalls='0'}
    $report.AgentAction=[string]($response.Headers['X-Faro-Agent-Action'] -join ',')
    $report.CatalogRetry=[string]($response.Headers['X-Faro-Catalog-Retry'] -join ',')
    $report.Intent=[string]$data.intent;foreach($g in $groups){$report.ItemCount+=@($g.items|Where-Object {$null-ne $_}).Count}
    $report.MessagePresent=[string]($response.Headers['X-Faro-T056-Diag-Message-Present'] -join ',') -eq 'true'
    $report.EqualsFallback=[string]($response.Headers['X-Faro-T056-Diag-Equals-Fallback'] -join ',') -eq 'true'
    $report.PassesSafetyGuard=[string]($response.Headers['X-Faro-T056-Diag-Passes-Guard'] -join ',') -eq 'true'
    $report.FallbackSelected=[string]($response.Headers['X-Faro-T056-Diag-Fallback-Selected'] -join ',') -eq 'true'
    $report.SafetyRejectReason=[string]($response.Headers['X-Faro-T056-Diag-Safety-Reject-Reason'] -join ',')
    $report.GenericAnswer=($answer -ceq 'No encontré registros activos que coincidan con esa consulta.')
    $allowedReasons=@('MESSAGE_MISSING','MESSAGE_TOO_LONG','FORMAT_CONSTRAINT','URL_OR_STANDALONE_NUMBER','EMAIL_NOT_IN_QUESTION','NONE')
    $report.Result=if($report.HttpStatus -eq 200 -and $report.AgentCalls -eq '1' -and $report.AgentAction -eq 'reintentar' -and $report.CatalogRetry -eq 'ACCEPTED' -and $report.Intent -eq 'ROLE_USER' -and $report.ItemCount -eq 0 -and $null -notin @($report.MessagePresent,$report.EqualsFallback,$report.PassesSafetyGuard,$report.FallbackSelected) -and $allowedReasons -contains $report.SafetyRejectReason){'PASS_DIAGNOSTIC'}else{'FAIL_DIAGNOSTIC'}
} catch {$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name} finally {
    if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
    $secretText=$null;$values=$null;$access=$null;$refresh=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    $report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 5
}



