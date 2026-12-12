[CmdletBinding()]
param([Parameter(Mandatory=$true)][ValidatePattern('^[A-Fa-f0-9]{64}$')][string]$CandidateSha256)
$ErrorActionPreference='Stop'
$repo=Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$evidence=Join-Path $repo 'handoffs/006-portapapeles-visual-chat/evidence/DEV-Q021-smoke-r3.json'
if(Test-Path -LiteralPath $evidence){throw 'Q021 smoke evidence exists; no overwrite'}
$base='http://localhost:4200'
$report=[ordered]@{CandidateSha256=$CandidateSha256;Layer='Angular proxy → Mantarraya DEV → SQL DEV';LoginStatus=$null;LogoutStatus=$null;Cases=@();Result='BLOCKED'}
$refresh=$null;$access=$null;$secretText=$null;$values=@{}
try{
  $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets/Credenciales.env'))
  $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
  if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
  foreach($line in ($section.Groups['body'].Value -split "`r?`n")){
    if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}
  }
  if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
  $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck -TimeoutSec 45
  $report.LoginStatus=[int]$login.StatusCode
  if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
  $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
  if(-not $access -or -not $refresh){throw 'QA_TOKEN_UNAVAILABLE'}
  $secretText=$null;$values.Clear();$tokens=$null;$login=$null
  $cases=@(
    @{Name='companies-global';Question='Dame las compañías';Marker='TPRefacciones Refa';Intent='COMPANY_APPLICATION'},
    @{Name='applications-global';Question='Tráeme las aplicaciones';Marker='SPEC006CHAT68QA App Orphan';Intent='COMPANY_APPLICATION'},
    @{Name='applications-by-company';Question='Dame las aplicaciones de la compañía SPEC006CHAT68QA_COMPANY';Marker='SPEC006CHAT68QA App A';Intent='COMPANY_APPLICATION'}
  )
  foreach($case in $cases){
    $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$case.Question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck -TimeoutSec 60
    $data=$null;try{$data=$response.Content|ConvertFrom-Json}catch{}
    $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
    $answer=[string]$data.answer;$marker=$response.Content.Contains($case.Marker)
    $intent=[string]$data.intent
    $pass=($response.StatusCode -eq 200 -and $calls -eq '0' -and $marker -and $intent -eq $case.Intent)
    $hash=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($answer)))
    $report.Cases+=@{Case=$case.Name;Status=[int]$response.StatusCode;Intent=$intent;AgentCalls=$calls;ExpectedAgentCalls='0';ExpectedMarkerVisible=$marker;AnswerSha256=$hash;Result=$(if($pass){'PASS'}else{'FAIL'})}
  }
  if(@($report.Cases|Where-Object Result -ne 'PASS').Count -eq 0){$report.Result='PASS_SMOKE_ONLY'}else{$report.Result='FAIL'}
}catch{$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name}
finally{
  if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck -TimeoutSec 30;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
  $refresh=$null;$access=$null;$secretText=$null;$tokens=$null;$values.Clear()
  $report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
  $report|ConvertTo-Json -Depth 7|Set-Content -LiteralPath $evidence -Encoding utf8
  $report|ConvertTo-Json -Depth 7
}
if($report.Result -ne 'PASS_SMOKE_ONLY'){exit 1}


