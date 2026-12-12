[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://127.0.0.1:15009'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-fix22-api-smoke-20261205.json'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');CandidateSha256='9DA46B5649F84F532E9C0FF78EDE21D95C01AD9DBE381F336E36C8D017075EAE';RuntimeTag='mantarraya-dev:rel-9da46b5649f84f532e9c0ff78ede21d95c01ad9dbe381f336e36c8d017075eae';LoginStatus=$null;LogoutStatus=$null;Direct=[ordered]@{HttpStatus=$null;AgentCalls=$null;Intent=$null;GroupCount=0;ItemCount=0;SyntheticMarkers=$false;Result='BLOCKED'};ZeroRows=[ordered]@{HttpStatus=$null;AgentCalls=$null;AgentAction=$null;CatalogRetry=$null;Intent=$null;GroupCount=0;ItemCount=0;MessageValid=$false;GenericMessage=$false;SafeNaturalMessage=$false;SyntheticMarkerVisible=$false;Result='BLOCKED'};Result='BLOCKED'}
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
 $q1='Dame las aplicaciones de SPEC006CHAT68QA_COMPANY'
 $r1=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$q1;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $d1=$r1.Content|ConvertFrom-Json;$g1=@($d1.presentation.groups|Where-Object {$null-ne $_});$report.Direct.HttpStatus=[int]$r1.StatusCode;$report.Direct.AgentCalls=[string]($r1.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $report.Direct.AgentCalls){$report.Direct.AgentCalls='0'};$report.Direct.Intent=[string]$d1.intent;$report.Direct.GroupCount=$g1.Count;foreach($g in $g1){$report.Direct.ItemCount+=@($g.items|Where-Object {$null-ne $_}).Count};$report.Direct.SyntheticMarkers=$r1.Content.Contains('SPEC006CHAT68QA App A') -and $r1.Content.Contains('SPEC006CHAT68QA App B');$report.Direct.Result=if($report.Direct.HttpStatus -eq 200 -and $report.Direct.AgentCalls -eq '0' -and $report.Direct.Intent -eq 'COMPANY_APPLICATION' -and $report.Direct.ItemCount -eq 2 -and $report.Direct.SyntheticMarkers){'PASS'}else{'FAIL'}
 $q2='Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?'
 $r2=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$q2;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $d2=$r2.Content|ConvertFrom-Json;$a2=[string]$d2.answer;$g2=@($d2.presentation.groups|Where-Object {$null-ne $_});$report.ZeroRows.HttpStatus=[int]$r2.StatusCode;$report.ZeroRows.AgentCalls=[string]($r2.Headers['X-Faro-Agent-Calls'] -join ',');$report.ZeroRows.AgentAction=[string]($r2.Headers['X-Faro-Agent-Action'] -join ',');$report.ZeroRows.CatalogRetry=[string]($r2.Headers['X-Faro-Catalog-Retry'] -join ',');$report.ZeroRows.Intent=[string]$d2.intent;$report.ZeroRows.GroupCount=$g2.Count;foreach($g in $g2){$report.ZeroRows.ItemCount+=@($g.items|Where-Object {$null-ne $_}).Count};$report.ZeroRows.MessageValid=(-not [string]::IsNullOrWhiteSpace($a2)) -and $a2.Length -le 300 -and $a2 -notmatch '<\s*(script|iframe|html)';$report.ZeroRows.GenericMessage=($a2 -ceq 'No encontré registros activos que coincidan con esa consulta.');$report.ZeroRows.SafeNaturalMessage=$report.ZeroRows.MessageValid -and -not $report.ZeroRows.GenericMessage;$report.ZeroRows.SyntheticMarkerVisible=$a2.Contains('qa.t056.absent@example.test');$report.ZeroRows.Result=if($report.ZeroRows.HttpStatus -eq 200 -and $report.ZeroRows.AgentCalls -eq '1' -and $report.ZeroRows.AgentAction -eq 'reintentar' -and $report.ZeroRows.CatalogRetry -eq 'ACCEPTED' -and $report.ZeroRows.Intent -eq 'ROLE_USER' -and $report.ZeroRows.ItemCount -eq 0 -and $report.ZeroRows.MessageValid -and -not $report.ZeroRows.GenericMessage){'PASS'}else{'FAIL'}
 $report.Result=if($report.Direct.Result -eq 'PASS' -and $report.ZeroRows.Result -eq 'PASS'){'PASS_SMOKE_ONLY'}else{'FAIL'}
} catch {$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name} finally {
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $secretText=$null;$values=$null;$access=$null;$refresh=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 6|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 6
}
if($report.Result -ne 'PASS_SMOKE_ONLY'){exit 1}
