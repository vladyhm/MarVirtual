[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://localhost:4200'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Q020-T056-fix18-response-instructions-code-20261205.json'
$candidate='7876F241B25D98AB95B19440B0360C131AE69BED66FC9E598C06B55A9889BC83'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');CandidateSha256=$candidate;Target='Angular proxy -> Mantarraya DEV API -> Foundry agent v4 / DEV SQL';Question='Qué roles tiene el usasario [correo sintético] en REVANNCHA?';HttpStatus=$null;Intent=$null;PresentationKind=$null;AgentCalls=$null;AgentAction=$null;CatalogRetry=$null;UserIdentifierPreserved=$null;ApplicationFilterPreserved=$null;OtherExplicitIdentifiersPreserved=$null;RetryRejection=$null;GroupCount=0;ItemCount=0;RoleMarkerVisible=$false;UserEmailVisible=$false;ApplicationMarkerVisible=$false;AnswerSha256=$null;LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED'}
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
 $question='Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?'
 $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.HttpStatus=[int]$response.StatusCode;$data=$response.Content|ConvertFrom-Json;$report.ProviderErrorCode=if([string]$data.code -in @("FOUNDRY_REQUEST_REJECTED","FOUNDRY_UNAVAILABLE","FOUNDRY_IDENTITY_UNAVAILABLE","FARO_CHAT_NOT_CONFIGURED","FOUNDRY_RATE_LIMITED")){[string]$data.code}else{"UNCLASSIFIED"};$report.Intent=[string]$data.intent;$report.PresentationKind=[string]$data.presentation.kind
 $calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $calls){$calls='0'};$report.AgentCalls=$calls
 $report.AgentAction=[string]($response.Headers['X-Faro-Agent-Action'] -join ',');$report.CatalogRetry=[string]($response.Headers['X-Faro-Catalog-Retry'] -join ',')
 $report.UserIdentifierPreserved=[string]($response.Headers['X-Faro-Agent-User-Identifier-Preserved'] -join ',');$report.ApplicationFilterPreserved=[string]($response.Headers['X-Faro-Agent-Application-Filter-Preserved'] -join ',');$report.OtherExplicitIdentifiersPreserved=[string]($response.Headers['X-Faro-Agent-Other-Identifiers-Preserved'] -join ',');$report.RetryRejection=[string]($response.Headers['X-Faro-Catalog-Retry-Rejection'] -join ',')
 $groups=@($data.presentation.groups|Where-Object{$null -ne $_});$report.GroupCount=$groups.Count;foreach($g in $groups){$report.ItemCount+=@($g.items|Where-Object{$null -ne $_}).Count}
 $serialized=$response.Content;$report.RoleMarkerVisible=$serialized.Contains('SPEC006CHAT68QA_ADMIN');$report.UserEmailVisible=$serialized.Contains('qa.chat68.carlos@example.test');$report.ApplicationMarkerVisible=$serialized.Contains('REVANNCHA')
 $report.AnswerSha256=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes([string]$data.answer)))
 $report.Result=if($report.HttpStatus -eq 200 -and $report.AgentCalls -eq '1' -and $report.AgentAction -eq 'reintentar' -and $report.CatalogRetry -eq 'ACCEPTED' -and $report.Intent -eq 'ROLE_USER' -and $report.RoleMarkerVisible -and $report.UserEmailVisible -and $report.ApplicationMarkerVisible -and [int]$report.ItemCount -gt 0){'PASS_RETRY_SQL'}elseif($report.HttpStatus -eq 200 -and $report.AgentCalls -eq '1' -and $report.AgentAction -eq 'aclarar' -and $report.CatalogRetry -eq 'NOT_REQUESTED' -and $report.Intent -eq 'clarify'){'FAIL_AGENT_CLARIFY'}else{'FAIL_OTHER'}
} catch {$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name} finally {
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $access=$null;$refresh=$null;$secretText=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 5
}






