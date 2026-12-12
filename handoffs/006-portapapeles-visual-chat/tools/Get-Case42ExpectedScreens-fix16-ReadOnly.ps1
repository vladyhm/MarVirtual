[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$base='http://localhost:4200'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case42-expected-screens-fix16-readonly-20261205.json'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');Source='MarVirtualDb_Dev / Chat_ExploreAccess via Mantarraya DEV API';ApiCandidatePackageSha256='573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76';SqlDatabase=$null;SqlUser=$null;ProcedureModifyDateUtc=$null;ProcedureDefinitionSha256=$null;FixtureVerify='VERIFY_PASS';HttpStatus=$null;Intent=$null;AgentCalls=$null;GroupCount=0;ItemCount=0;ScreenCodes=@();FixtureMarkerPresent=$false;LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED'}
$refresh=$null;$access=$null;$secretText=$null
try {
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $dbSection=[regex]::Match($secretText,'(?ms)^\s*#?\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
 if(-not $dbSection.Success){throw 'DB_SECRET_ENTRY_UNAVAILABLE'}
 $db=@{}
 foreach($line in ($dbSection.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$db[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if($db.userName -cne 'marvirtual_dev' -or -not $db.password){throw 'DB_SECRET_ENTRY_INVALID'}
 $sqlcmd=Get-Command 'sqlcmd.exe' -ErrorAction Stop
 $sql="SET NOCOUNT ON; SELECT DB_NAME() AS database_name, USER_NAME() AS database_user, CONVERT(varchar(33),o.modify_date,126) AS modify_date_utc, CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),OBJECT_DEFINITION(o.object_id))),2) AS definition_sha256 FROM sys.objects o WHERE o.object_id=OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess',N'P');"
 $prior=$env:SQLCMDPASSWORD
 try { $env:SQLCMDPASSWORD=$db.password; $meta=@(& $sqlcmd.Source -S '127.0.0.1,11433' -U 'marvirtual_dev' -d 'MarVirtualDb_Dev' -b -W -h -1 -s '|' -Q $sql); if($LASTEXITCODE -ne 0 -or $meta.Count -ne 1){throw 'SQL_METADATA_READ_FAILED'} } finally {if($null -eq $prior){Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue}else{$env:SQLCMDPASSWORD=$prior};$db.password=$null;$db.Clear()}
 $parts=$meta[0].Trim() -split '\|';if($parts.Count -ne 4){throw 'SQL_METADATA_SHAPE_INVALID'}
 $report.SqlDatabase=$parts[0];$report.SqlUser=$parts[1];$report.ProcedureModifyDateUtc=$parts[2];$report.ProcedureDefinitionSha256=$parts[3].ToUpperInvariant();$secretText=$null
 if($report.SqlDatabase -ne 'MarVirtualDb_Dev' -or $report.SqlUser -ne 'marvirtual_dev' -or $report.ProcedureDefinitionSha256 -notmatch '^[A-F0-9]{64}$'){throw 'SQL_TARGET_MISMATCH'}
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $qa=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $qa.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{};foreach($line in ($qa.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode;if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
 $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
 if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
 $secretText=$null;$values.Clear();$tokens=$null;$login=$null
 $question='Dame las pantallas de la aplicación HINEBA con sus códigos'
 $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.HttpStatus=[int]$response.StatusCode;$data=$response.Content|ConvertFrom-Json;$report.Intent=[string]$data.intent;$calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $calls){$calls='0'};$report.AgentCalls=$calls
 $groups=@($data.presentation.groups | Where-Object { $null -ne $_ });$report.GroupCount=$groups.Count
 $report.ItemCount=0
 foreach($g in $groups){$report.ItemCount+=@($g.items | Where-Object { $null -ne $_ }).Count}
 $codes=[System.Collections.Generic.List[string]]::new()
 foreach($g in $groups){foreach($item in @($g.items | Where-Object { $null -ne $_ }) ){foreach($m in [regex]::Matches([string]$item,'\((?<code>[A-Za-z0-9][A-Za-z0-9_./-]{0,119})\)')){[void]$codes.Add($m.Groups['code'].Value)}}}
 # The selectable projection carries the same authorized label and structured entity.
 # Inspect insertion text only; never write the complete response or identifiers to evidence.
 $selectableGroups=@($data.presentation.selectableContent.groups | Where-Object { $null -ne $_ })
 foreach($g in $selectableGroups){foreach($fragments in @($g.items)){foreach($fragment in @($fragments)){ $text=[string]$fragment.text; foreach($m in [regex]::Matches($text,'\((?<code>[A-Za-z0-9][A-Za-z0-9_./-]{0,119})\)')){[void]$codes.Add($m.Groups['code'].Value)} }}}
 $report.ScreenCodes=@($codes|Sort-Object -Unique);$report.FixtureMarkerPresent=$report.ScreenCodes -contains 'SPEC006CHAT68QA_SCREEN'
 $report.Result=if($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0' -and $report.ItemCount -gt 0 -and $report.ScreenCodes.Count -eq $report.ItemCount -and $report.FixtureMarkerPresent){'PASS_EXPECTED_SET'}elseif($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0' -and $report.ItemCount -eq 0){'BLOCKED_EXPECTED_API_EMPTY'}else{'FAIL'}
} catch {$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name} finally {
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $access=$null;$refresh=$null;$secretText=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 7|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 7
}
if($report.Result -ne 'PASS_EXPECTED_SET'){exit 1}


