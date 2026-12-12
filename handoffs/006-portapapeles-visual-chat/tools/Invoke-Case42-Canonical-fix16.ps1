[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://localhost:4200'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case42-canonical-fix16-20261205.json'
$candidate='573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76'
$question='¿Qué pantallas tiene HINEBA?'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');CandidateSha256=$candidate;Target='Angular proxy -> Mantarraya DEV API -> DEV SQL';Question=$question;HttpStatus=$null;Intent=$null;AgentCalls=$null;GroupCount=0;ItemCount=0;ExpectedMarkerVisible=$false;AnswerSha256=$null;LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED'}
$access=$null;$refresh=$null;$secretText=$null
try {
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{};foreach($line in ($section.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode;if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
 $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
 if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
 $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.HttpStatus=[int]$response.StatusCode;$data=$response.Content|ConvertFrom-Json;$report.Intent=[string]$data.intent
 $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $calls){$calls='0'};$report.AgentCalls=$calls
 $groups=@($data.presentation.groups|Where-Object{$null -ne $_});$report.GroupCount=$groups.Count;foreach($g in $groups){$report.ItemCount+=@($g.items|Where-Object{$null -ne $_}).Count}
 $serialized=$response.Content;$report.ExpectedMarkerVisible=$serialized.Contains('SPEC006CHAT68QA_SCREEN')
 $report.AnswerSha256=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes([string]$data.answer)))
 $report.Result=if($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0' -and $report.ExpectedMarkerVisible -and [int]$report.ItemCount -gt 0){'PASS_API_MINIMUM_MARKER'}elseif($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0'){'PARTIAL_EXPECTED_MARKER_ABSENT'}else{'FAIL'}
} catch {$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name} finally {
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $access=$null;$refresh=$null;$secretText=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 5
}

