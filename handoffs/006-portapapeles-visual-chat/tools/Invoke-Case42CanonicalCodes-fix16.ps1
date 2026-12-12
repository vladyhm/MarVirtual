[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://localhost:4200'
$out=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case42-canonical-codes-fix16-v2-20261205.json'
$candidate='573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76'
$expected=@('CatalogoFamilias','CatalogoMarca','ConsultaCatalogo','SPEC006CHAT68QA_SCREEN')
$question='¿Qué pantallas tiene HINEBA?'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');CandidatePackageSha256=$candidate;Question=$question;HttpStatus=$null;Intent=$null;AgentCalls=$null;GroupCount=0;ItemCount=0;ExpectedActiveCodes=$expected;ExpectedCodeTokensTextuallyPresent=@();AllExpectedTokensTextuallyPresent=$false;FixtureMarkerTextVisible=$false;LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED';Limit='Canonical query does not request codes; token presence is a visibility check only, not exact set comparison'}
$secretText=$null;$access=$null;$refresh=$null
try{
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{};foreach($line in ($section.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode;if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
 $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
 if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
 $values.Clear();$tokens=$null;$login=$null;$secretText=$null
 $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.HttpStatus=[int]$response.StatusCode;$data=$response.Content|ConvertFrom-Json;$report.Intent=[string]$data.intent
 $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $calls){$calls='0'};$report.AgentCalls=$calls
 $groups=@($data.presentation.groups|Where-Object{$null -ne $_});$report.GroupCount=$groups.Count
 foreach($g in $groups){$report.ItemCount+=@($g.items|Where-Object{$null -ne $_}).Count}
 $body=$response.Content
 $report.ExpectedCodeTokensTextuallyPresent=@($expected|Where-Object{$body.Contains($_)})
 $report.FixtureMarkerTextVisible=$report.ExpectedCodeTokensTextuallyPresent -contains 'SPEC006CHAT68QA_SCREEN'
 $report.AllExpectedTokensTextuallyPresent=(@($report.ExpectedCodeTokensTextuallyPresent|Sort-Object) -join '|') -ceq (@($expected|Sort-Object) -join '|')
 $report.Result=if($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0' -and $report.ItemCount -eq $expected.Count -and $report.FixtureMarkerTextVisible){'PASS_MARKER_VISIBLE'}elseif($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0' -and $report.ItemCount -eq $expected.Count){'PARTIAL_MARKER_NOT_TEXTUALLY_VISIBLE'}else{'FAIL'}
}catch{$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name;$report.FailureId=$_.FullyQualifiedErrorId}finally{
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $secretText=$null;$access=$null;$refresh=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $out -Encoding utf8;$report|ConvertTo-Json -Depth 5
}
if($report.Result -ne 'PASS_MARKER_VISIBLE'){exit 1}
