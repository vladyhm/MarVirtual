[CmdletBinding()]
param([string]$BaseUrl='http://127.0.0.1:15009')

$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-fix38-api-smoke-20261206.json'
if(Test-Path -LiteralPath $evidence){throw 'Evidence already exists; refusing to overwrite.'}
$report=[ordered]@{
    spec='SPEC006';task='T056';candidateSha256='5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E'
    runtimeControllerSha256='A5BC1C3E4DF50F4D17BEE97FFC463F1E81753E462F577454B898D94AEF297F27'
    manifestList='sha256:be9a3a8a72340ee8f45e1b0a3ff704b15e772f8bcf45db3fe84a43072fe37c0b'
    agentVersionPin=5;target='Mantarraya DEV normal API';startedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    swaggerStatus=$null;loginStatus=$null;direct=[ordered]@{httpStatus=$null;agentCalls=$null;intent=$null;groupCount=0;itemCount=0;result='BLOCKED'}
    noMatch=[ordered]@{httpStatus=$null;agentCalls=$null;agentAction=$null;catalogRetry=$null;intent=$null;groupCount=0;itemCount=0;messagePresent=$false;messageIsGenericFallback=$false;messageLength=$null;messageWithinSafetyChecks=$false;emptyResult=$false;result='BLOCKED'}
    logoutStatus=$null;outcome='BLOCKED'
}
$secretText=$null;$values=@{};$access=$null;$refresh=$null;$tokens=$null
try{
    $swagger=Invoke-WebRequest "$BaseUrl/swagger/index.html" -UseBasicParsing -TimeoutSec 20
    $report.swaggerStatus=[int]$swagger.StatusCode
    $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
    $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
    foreach($line in ($section.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
    if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
    $login=Invoke-WebRequest "$BaseUrl/api/Auth/login" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 30
    $report.loginStatus=[int]$login.StatusCode
    $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
    if(-not $access -or -not $refresh){throw 'QA_TOKEN_UNAVAILABLE'}
    $secretText=$null;$values.Clear();$tokens=$null;$login=$null

    $directQuestion='Dame las aplicaciones de SPEC006CHAT68QA_COMPANY'
    $direct=Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{Authorization="Bearer $access"} -Body (@{question=$directQuestion;conversationId=$null}|ConvertTo-Json) -TimeoutSec 60
    $directData=$direct.Content|ConvertFrom-Json;$directGroups=@($directData.presentation.groups|Where-Object {$null-ne $_})
    $report.direct.httpStatus=[int]$direct.StatusCode;$report.direct.agentCalls=[string]$direct.Headers['X-Faro-Agent-Calls'];if([string]::IsNullOrWhiteSpace($report.direct.agentCalls)){$report.direct.agentCalls='0'}
    $report.direct.intent=[string]$directData.intent;$report.direct.groupCount=$directGroups.Count
    foreach($group in $directGroups){$report.direct.itemCount+=@($group.items|Where-Object {$null-ne $_}).Count}
    $report.direct.result=if($report.direct.httpStatus -eq 200 -and $report.direct.agentCalls -eq '0' -and $report.direct.intent -eq 'COMPANY_APPLICATION' -and $report.direct.groupCount -eq 1 -and $report.direct.itemCount -eq 2){'PASS'}else{'FAIL'}
    $directData=$null;$direct=$null;$directQuestion=$null

    $syntheticEmail='qa.t056.absent@example.test'
    $question='Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?'
    $response=Invoke-WebRequest "$BaseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' -UseBasicParsing -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -TimeoutSec 60
    $data=$response.Content|ConvertFrom-Json;$answer=[string]$data.answer;$groups=@($data.presentation.groups|Where-Object {$null-ne $_})
    $report.noMatch.httpStatus=[int]$response.StatusCode;$report.noMatch.agentCalls=[string]$response.Headers['X-Faro-Agent-Calls'];$report.noMatch.agentAction=[string]$response.Headers['X-Faro-Agent-Action'];$report.noMatch.catalogRetry=[string]$response.Headers['X-Faro-Catalog-Retry'];$report.noMatch.intent=[string]$data.intent;$report.noMatch.groupCount=$groups.Count
    foreach($group in $groups){$report.noMatch.itemCount+=@($group.items|Where-Object {$null-ne $_}).Count}
    $report.noMatch.messagePresent=-not [string]::IsNullOrWhiteSpace($answer)
    $fallback='No encontré registros activos que coincidan con esa consulta.'
    $report.noMatch.messageIsGenericFallback=[string]::Equals($answer,$fallback,[StringComparison]::Ordinal)
    $report.noMatch.messageLength=$answer.Length
    $emailMatches=[regex]::Matches($answer,'\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b',[Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $emailsGrounded=$true;foreach($match in $emailMatches){if(-not [string]::Equals($match.Value,$syntheticEmail,[StringComparison]::OrdinalIgnoreCase)){$emailsGrounded=$false}}
    $noControlOrLineBreaks=-not [regex]::IsMatch($answer,'[\r\n\p{Cc}\u2028\u2029]')
    $noUrlOrNumber=-not [regex]::IsMatch($answer,'https?://|www\.|\b\d+\b',[Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $report.noMatch.messageWithinSafetyChecks=$report.noMatch.messagePresent -and $answer.Length -le 300 -and $noControlOrLineBreaks -and $noUrlOrNumber -and $emailsGrounded
    $report.noMatch.emptyResult=($report.noMatch.groupCount -eq 0 -and $report.noMatch.itemCount -eq 0)
    $report.noMatch.result=if($report.noMatch.httpStatus -eq 200 -and $report.noMatch.agentCalls -eq '1' -and $report.noMatch.agentAction -eq 'reintentar' -and $report.noMatch.catalogRetry -eq 'ACCEPTED' -and $report.noMatch.intent -eq 'ROLE_USER' -and $report.noMatch.emptyResult -and $report.noMatch.messageWithinSafetyChecks -and -not $report.noMatch.messageIsGenericFallback){'PASS'}else{'FAIL'}
    $report.outcome=if($report.direct.result -eq 'PASS' -and $report.noMatch.result -eq 'PASS'){'PASS_T056_API_SMOKE'}else{'FAIL_T056_API_SMOKE'}
    $answer=$null;$data=$null;$response=$null;$question=$null;$syntheticEmail=$null
}catch{
    $report.outcome='BLOCKED';$report.failureType=$_.Exception.GetType().Name
    if($_.Exception.Response){$report.noMatch.httpStatus=[int]$_.Exception.Response.StatusCode}
}finally{
    if($refresh){try{$logout=Invoke-WebRequest "$BaseUrl/api/Auth/logout" -Method Post -ContentType 'application/json' -UseBasicParsing -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -TimeoutSec 20;$report.logoutStatus=[int]$logout.StatusCode}catch{$report.logoutStatus='UNVERIFIED'}}
    $report.finishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$secretText=$null;$values.Clear();$access=$null;$refresh=$null;$tokens=$null
    $report|ConvertTo-Json -Depth 7|Set-Content -LiteralPath $evidence -Encoding utf8
    [ordered]@{CandidateSha256=$report.candidateSha256;Swagger=$report.swaggerStatus;Login=$report.loginStatus;Direct=$report.direct;T056=$report.noMatch;Logout=$report.logoutStatus;Outcome=$report.outcome;Evidence=$evidence}|ConvertTo-Json -Depth 6
}
if($report.outcome -ne 'PASS_T056_API_SMOKE'){exit 1}
