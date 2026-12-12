[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$CandidateSha256,[string]$OnlyCase,[switch]$ReviewSyntheticReply,[switch]$UseExplicitApplication)
$ErrorActionPreference='Stop'
$repo=Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$base='http://localhost:4200'
$evidence=Join-Path $repo 'handoffs/006-portapapeles-visual-chat/evidence/DEV-case55-fix09-repro-20261204.json'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');CandidateSha256=$CandidateSha256;Layer='Proxy Angular → API DEV → SQL/Foundry reales';Cases=@();LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED'}
$refresh=$null
$access=$null
try{
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets/Credenciales.env'))
 $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{}
 foreach($line in ($section.Groups['body'].Value -split "`r?`n")){
  if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}
 }
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode
 if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
 $tokens=$login.Content | ConvertFrom-Json
 $access=$tokens.accessToken
 if(-not $access){$access=$tokens.token}
 $refresh=$tokens.refreshToken
 if(-not $access -or -not $refresh){throw 'QA_TOKEN_UNAVAILABLE'}
 $secretText=$null; $values.Clear(); $tokens=$null; $login=$null
 $queries=@(
  @{Name='direct-company-apps';Question='Dame las aplicaciones de SPEC006CHAT68QA_COMPANY';Calls='0';Marker='SPEC006CHAT68QA'},
  @{Name='direct-empty-no-agent';Question='Qué roles tiene qa.chat68.carlos@example.test en HINEBA';Calls='0';Marker=$null;Empty=$true},
  @{Name='unresolved-agent';Question='¿Qué roles tiene Homonimo en HINEBA?';Calls='0';Marker=$null}
 )
 foreach($query in $queries){
  if($OnlyCase -and $query.Name -ne $OnlyCase){continue}
  if($UseExplicitApplication -and $query.Name -eq 'unresolved-agent'){$query.Question='Qué roles tiene el usasario qa.chat68.carlos@example.test en la aplicación REVANNCHA?'}
  $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$query.Question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
  $data=$null
  try{$data=$response.Content | ConvertFrom-Json}catch{}
  $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
  $bodyHash=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes([string]$data.answer)))
  $markerFound=if($query.Marker){$response.Content.Contains($query.Marker)}else{$true}
  $emptyExpectedSatisfied= -not $query.Empty -or $data.answer -eq 'No encontré registros activos que coincidan con esa consulta.'
  $userRefs=@($data.presentation.selectableContent.items | ForEach-Object { $_ } | ForEach-Object { $_ } | ForEach-Object { $_ } | Where-Object { $_ -and $_.entity -and $_.entity.entityType -eq 'USER' } | ForEach-Object { $_.entity }); $semanticExpectedSatisfied=$query.Name -ne 'unresolved-agent' -or ($response.StatusCode -eq 200 -and $data.intent -eq 'clarify' -and $data.presentation.kind -eq 'clarification' -and $userRefs.Count -eq 2 -and ($userRefs.insertionText -contains 'SPEC006CHAT68QA_USER01') -and ($userRefs.insertionText -contains 'SPEC006CHAT68QA_USER02'))
  $passed=$response.StatusCode -eq 200 -and $calls -eq $query.Calls -and -not [string]::IsNullOrWhiteSpace($data.answer) -and $markerFound -and $emptyExpectedSatisfied -and $semanticExpectedSatisfied
  $failureClass=if($response.Content -match 'Multiple constructors'){ 'DI_MULTIPLE_CONSTRUCTORS' }elseif($response.Content -match 'WorkloadIdentityCredential|TenantId|ClientId'){ 'IDENTITY_CONFIGURATION' }elseif($response.Content -match 'Unable to resolve service'){ 'DI_SERVICE_UNRESOLVED' }else{ $null }
  $errorCode=if([string]$data.code -match '^[A-Z_]{1,80}$'){$data.code}else{$null}
  $identityError=[string]($response.Headers['X-Faro-Identity-Error'] -join ',')
  if($identityError -notmatch '^(AADSTS[0-9]{5,10}|CREDENTIAL_UNAVAILABLE|AUTHENTICATION_FAILED|NETWORK_ERROR)?$'){$identityError='REJECTED_DIAGNOSTIC_FORMAT'}
  $agentAction=[string]($response.Headers['X-Faro-Agent-Action'] -join ',')
  if($agentAction -notmatch '^(reintentar|aclarar|fuera_de_alcance)?$'){$agentAction='REJECTED_DIAGNOSTIC_FORMAT'}
  $catalogRetry=[string]($response.Headers['X-Faro-Catalog-Retry'] -join ',')
  if($catalogRetry -notmatch '^(NOT_REQUESTED|NO_MATCH|FILTER_REJECTED|AUTHORIZATION_PENDING|ACCEPTED)?$'){$catalogRetry='REJECTED_DIAGNOSTIC_FORMAT'}
  $report.Cases+=@{Case=$query.Name;Status=[int]$response.StatusCode;AgentCalls=$calls;ExpectedAgentCalls=$query.Calls;Intent=$data.intent;AnswerSha256=$bodyHash;SyntheticMarkerFound=$markerFound;EmptyExpectedSatisfied=$emptyExpectedSatisfied;SemanticExpectedSatisfied=$semanticExpectedSatisfied;SelectableUserCount=$userRefs.Count;SelectableUserInsertions=@($userRefs.insertionText);FailureClass=$failureClass;ErrorCode=$errorCode;IdentityError=$identityError;AgentAction=$agentAction;CatalogRetry=$catalogRetry;Result=$(if($passed){'PASS'}else{'FAIL'})}
  if($ReviewSyntheticReply -and $query.Name -eq 'unresolved-agent' -and $response.StatusCode -eq 200){
   $syntheticText=[string]$data.answer
   $syntheticText=[regex]::Replace($syntheticText,'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',{param($m) if($m.Value -eq 'qa.chat68.carlos@example.test'){$m.Value}else{'[correo omitido]'}})
   Write-Output ('SYNTHETIC_REPLY_REVIEW='+$syntheticText.Substring(0,[Math]::Min(2000,$syntheticText.Length)))
  }
 }
 $report.Result=if(@($report.Cases|Where-Object Result -ne 'PASS').Count){'FAIL'}else{'PASS_SMOKE_ONLY'}
}catch{
 # No se publican Exception.Message ni cuerpos que pudieran incluir credenciales/respuestas.
 $report.Result='BLOCKED'; $report.FailureType=$_.Exception.GetType().Name
}finally{
 if($refresh){
  try{
   $logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
   $report.LogoutStatus=[int]$logout.StatusCode
  }catch{$report.LogoutStatus='UNVERIFIED'}
 }
 $refresh=$null; $access=$null; $secretText=$null; $tokens=$null
 $report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
 $report|ConvertTo-Json -Depth 7|Set-Content -LiteralPath $evidence -Encoding utf8
 $report|ConvertTo-Json -Depth 7
}
if($report.Result -ne 'PASS_SMOKE_ONLY'){exit 1}




