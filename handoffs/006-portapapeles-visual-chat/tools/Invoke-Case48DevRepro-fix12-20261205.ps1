[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$CandidateSha256)
$ErrorActionPreference='Stop'
function Find-EntityNodes($value,[System.Collections.Generic.List[object]]$found) {
 if($null -eq $value){return}
 if($value -is [array]) { foreach($child in $value){Find-EntityNodes $child $found}; return }
 if($value -is [System.Management.Automation.PSCustomObject]) {
  $names=@($value.PSObject.Properties.Name)
  if(($names -contains 'entityType') -and ($names -contains 'entityId') -and ($names -contains 'insertionText')){[void]$found.Add($value)}
  foreach($property in $value.PSObject.Properties){Find-EntityNodes $property.Value $found}
 }
}
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://localhost:4200'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-case48-fix12-api-repro-20261205.json'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');CandidateSha256=$CandidateSha256;Target='Angular proxy -> Mantarraya DEV API';Case='48';HttpStatus=$null;Intent=$null;AgentCalls=$null;UsersCount=$null;ResultItemCount=$null;TopLevelKeys=$null;PresentationKind=$null;AnswerSha256=$null;LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED'}
$access=$null;$refresh=$null;$secretText=$null
try {
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $section=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $section.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{}
 foreach($line in ($section.Groups['body'].Value -split "`r?`n")) { if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")} }
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode
 if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
 $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
 if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
 $secretText=$null;$values.Clear();$tokens=$null;$login=$null
 $question='¿Qué usuarios tienen SPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA App A?'
 $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.HttpStatus=[int]$response.StatusCode
 $data=$response.Content|ConvertFrom-Json
 $report.Intent=[string]$data.intent
 $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
 if([string]::IsNullOrEmpty($calls)){$calls='0'}
 $report.AgentCalls=$calls
 $serialized=$response.Content
 $report.TopLevelKeys=@($data.PSObject.Properties.Name)
 $report.PresentationKind=[string]$data.presentation.kind
 $report.UsersCount=@($data.users).Count
 $report.ResultItemCount=@($data.presentation.selectableContent.items).Count
 $report.PresentationGroupCount=@($data.presentation.groups).Count
 $report.PresentationGroupItemCount=@($data.presentation.groups | ForEach-Object { @($_.items).Count } | Measure-Object -Sum).Sum
 $report.ExpectedUser04EmailPresent=$serialized.Contains('qa.chat68.vlady@example.test')
 $entityNodes=[System.Collections.Generic.List[object]]::new();Find-EntityNodes $data $entityNodes
 $userEntityNodes=@($entityNodes | Where-Object { [string]$_.entityType -eq 'USER' })
 $report.StructuredEntityReferenceCount=$entityNodes.Count
 $report.StructuredUserReferenceCount=$userEntityNodes.Count
 $report.UserReferenceHasEntityId=(@($userEntityNodes | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_.entityId) }).Count -gt 0)
 $report.UserReferenceHasInsertionText=(@($userEntityNodes | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_.insertionText) }).Count -gt 0)
 $report.UserReferenceInsertionEmailOnly=(@($userEntityNodes | Where-Object { [string]$_.insertionText -eq 'qa.chat68.vlady@example.test' }).Count -eq 1)
 $report.AdminRoleVisible=$serialized.Contains('SPEC006CHAT68QA_ADMIN')
 $report.ApplicationAppAVisible=$serialized.Contains('SPEC006CHAT68QA App A')
 $hash=[Security.Cryptography.SHA256]::Create();try{$report.AnswerSha256=[Convert]::ToHexString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes([string]$data.answer)))}finally{$hash.Dispose()}
 $rowExpected=$report.HttpStatus -eq 200 -and $report.Intent -eq 'ROLE_USER' -and $report.AgentCalls -eq '0' -and $report.ExpectedUser04EmailPresent -and $report.PresentationGroupCount -eq 1 -and $report.PresentationGroupItemCount -eq 1 -and $report.StructuredUserReferenceCount -eq 1 -and $report.UserReferenceHasEntityId -and $report.UserReferenceHasInsertionText -and $report.AdminRoleVisible -and $report.ApplicationAppAVisible
 $report.Result=if(-not $rowExpected){'FAIL'}elseif($report.UserReferenceInsertionEmailOnly){'PASS_API_FOCAL'}else{'PARTIAL_API_FOCAL'}
} catch { $report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name } finally {
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $access=$null;$refresh=$null;$secretText=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 6|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 6
}
if($report.Result -eq 'FAIL' -or $report.Result -eq 'BLOCKED'){exit 1}



