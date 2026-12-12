[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform';$base='http://localhost:4200'
$out=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case42-reconcile-fix16-v4-20261205.json'
$candidate='573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76'
$question='¿Qué pantallas tiene HINEBA?'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');ApiCandidatePackageSha256=$candidate;Question=$question;Database=$null;SqlUser=$null;ProcedureModifyDate=$null;ProcedureDefinitionSha256=$null;SqlQuerySha256=$null;ExpectedActiveScreenCount=0;ExpectedScreenCodes=@();ExpectedMarkerCodePresent=$false;HttpStatus=$null;Intent=$null;AgentCalls=$null;GroupCount=0;ItemCount=0;AllFourExpectedLabelsPresent=$false;MarkerLabelPresent=$false;ExtraItems=$false;ExactMatch=$false;LoginStatus=$null;LogoutStatus=$null;Result='BLOCKED'}
$secretText=$null;$sqlPassword=$null;$access=$null;$refresh=$null;$operatorUserId=$null;$operatorApplicationId=$null
try{
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $dbSection=[regex]::Match($secretText,'(?ms)^\s*#?\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
 if(-not $dbSection.Success){throw 'DB_SECRET_ENTRY_UNAVAILABLE'}
 $db=@{};foreach($line in ($dbSection.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$db[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if($db.userName -cne 'marvirtual_dev' -or -not $db.password){throw 'DB_SECRET_ENTRY_INVALID'};$sqlPassword=$db.password;$db.Clear();$secretText=$null
 $sqlcmd=Get-Command 'sqlcmd.exe' -ErrorAction Stop
 $qa=[regex]::Match([IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env')),'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $qa.Success){throw 'QA_ENTRY_UNAVAILABLE'};$secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $values=@{};foreach($line in ($qa.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode;if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'};$tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
 if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'};$payload=$access.Split('.')[1].Replace('-','+').Replace('_','/');switch($payload.Length%4){2{$payload+='=='}3{$payload+='='}};$claims=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload))|ConvertFrom-Json
 try{$operatorUserId=[Guid]::Parse([string]$claims.sub);$operatorApplicationId=[Guid]::Parse([string]$claims.applicationId)}catch{throw 'QA_OPERATOR_CLAIMS_INVALID'}
 $query=@"
SET NOCOUNT ON;
SELECT N'PREFLIGHT|' + DB_NAME() + N'|' + USER_NAME() + N'|' + CONVERT(varchar(33),o.modify_date,126) + N'|' + CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),OBJECT_DEFINITION(o.object_id))),2)
FROM sys.objects o WHERE o.object_id=OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess',N'P');
DECLARE @Screens TABLE(LeftName nvarchar(200),LeftCode nvarchar(100),RightName nvarchar(200),RightCode nvarchar(100),LeftStatus nvarchar(32),RightStatus nvarchar(32),Detail nvarchar(300),LastSeen datetime2(7) NULL);
INSERT @Screens EXEC MARVIRTUAL.Chat_ExploreAccess @OperatorUserId=N'$operatorUserId',@OperatorApplicationId=N'$operatorApplicationId',@RelationCode='APPLICATION_SCREEN',@DirectionCode='LEFT_TO_RIGHT',@ApplicationQuery=N'HINEBA';
SELECT N'SCREEN|' + RightCode + N'|' + REPLACE(REPLACE(ISNULL(RightName,N''),N'|',N' '),NCHAR(13),N' ') FROM @Screens WHERE RightCode IS NOT NULL AND RightStatus=N'Activa' ORDER BY RightCode;
"@
 $report.OperatorGuidExpressionsValid=($query -match "@OperatorUserId=N'[0-9a-fA-F-]{36}'" -and $query -match "@OperatorApplicationId=N'[0-9a-fA-F-]{36}'")
 $sqlHash=[Security.Cryptography.SHA256]::Create();try{$report.SqlQuerySha256=([BitConverter]::ToString($sqlHash.ComputeHash([Text.Encoding]::UTF8.GetBytes($query)))).Replace('-','')}finally{$sqlHash.Dispose()}
 $prior=$env:SQLCMDPASSWORD
 try{$env:SQLCMDPASSWORD=$sqlPassword;$raw=@(& $sqlcmd.Source -S '127.0.0.1,11433' -U 'marvirtual_dev' -d 'MarVirtualDb_Dev' -b -s '|' -y 0 -Q $query 2>&1);if($LASTEXITCODE -ne 0){$report.SqlErrorNumbers=@($raw|ForEach-Object{if([string]$_ -match '\bMsg\s+(\d+)\b'){$matches[1]}}|Sort-Object -Unique);$report.SqlOutputClasses=@($raw|ForEach-Object{$x=[string]$_;if($x -match 'Login failed'){'LOGIN_FAILED'}elseif($x -match '(?i)permission|execute permission'){'PERMISSION'}elseif($x -match '(?i)syntax|incorrect syntax'){'SYNTAX'}elseif($x -match '(?i)sqlcmd:'){'SQLCMD'}elseif($x.Trim()){'OTHER'}}|Sort-Object -Unique);$report.SqlOutputSummary=@($raw|Select-Object -First 3|ForEach-Object{([string]$_ -replace '(?i)\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b','[EMAIL]' -replace '\b[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}\b','[GUID]' -replace '(?i)(password|token|secret)\s*[:=]\s*\S+','$1=[REDACTED]').Substring(0,[Math]::Min(180,([string]$_).Length))});$report.SqlExitCode=$LASTEXITCODE;throw 'SQL_READONLY_EXECUTION_FAILED'}}finally{if($null -eq $prior){Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue}else{$env:SQLCMDPASSWORD=$prior};$sqlPassword=$null}
 $pre=@($raw|Where-Object{$_ -like 'PREFLIGHT|*'});if($pre.Count -ne 1){throw 'SQL_PREFLIGHT_SHAPE_INVALID'};$parts=$pre[0].Trim() -split '\|';if($parts.Count -ne 5){throw 'SQL_PREFLIGHT_SHAPE_INVALID'}
 $report.Database=$parts[1];$report.SqlUser=$parts[2];$report.ProcedureModifyDate=$parts[3];$report.ProcedureDefinitionSha256=$parts[4].ToUpperInvariant();if($report.Database -ne 'MarVirtualDb_Dev' -or $report.SqlUser -cne 'marvirtual_dev'){throw 'SQL_TARGET_MISMATCH'}
 $rows=@($raw|Where-Object{$_ -like 'SCREEN|*'}|ForEach-Object{$q=$_ -split '\|',3;if($q.Count -eq 3){[pscustomobject]@{Code=$q[1].Trim();Label=$q[2].Trim()}}})
 $report.ExpectedActiveScreenCount=$rows.Count;$report.ExpectedScreenCodes=@($rows|ForEach-Object Code|Sort-Object -Unique);$report.ExpectedMarkerCodePresent=$report.ExpectedScreenCodes -contains 'SPEC006CHAT68QA_SCREEN'
 if($report.ExpectedActiveScreenCount -ne $report.ExpectedScreenCodes.Count){throw 'SQL_EXPECTED_DUPLICATE_CODES'}
 $response=Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType application/json -Headers @{Authorization="Bearer $access"} -Body (@{question=$question;conversationId=$null}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.HttpStatus=[int]$response.StatusCode;$data=$response.Content|ConvertFrom-Json;$report.Intent=[string]$data.intent;$calls=[string]($response.Headers['X-Faro-Agent-Calls'] -join ',');if(-not $calls){$calls='0'};$report.AgentCalls=$calls
 $groups=@($data.presentation.groups|Where-Object{$null -ne $_});$report.GroupCount=$groups.Count;$apiLabels=[System.Collections.Generic.List[string]]::new()
 foreach($g in $groups){foreach($item in @($g.items|Where-Object{$null -ne $_})){$report.ItemCount++;[void]$apiLabels.Add([string]$item)}}
 $selectableGroups=@($data.presentation.selectableContent.groups|Where-Object{$null -ne $_});foreach($g in $selectableGroups){foreach($item in @($g.items)){foreach($fragment in @($item)){if($fragment.text){[void]$apiLabels.Add([string]$fragment.text)};if($fragment.entity.displayLabel){[void]$apiLabels.Add([string]$fragment.entity.displayLabel)};if($fragment.entity.insertionText){[void]$apiLabels.Add([string]$fragment.entity.insertionText)}}}}
 $normalize={param([string]$s) if($null -eq $s){return ''};return (($s.Normalize([Text.NormalizationForm]::FormKC).ToUpperInvariant() -replace '[^A-Z0-9]',''))}
 $normalizedApi=@($apiLabels|ForEach-Object{& $normalize $_})
 $matches=@($rows|Where-Object{$label=& $normalize $_.Label;$label -and $normalizedApi -contains $label})
 $report.AllFourExpectedLabelsPresent=($rows.Count -eq 4 -and $matches.Count -eq 4)
 $marker=$rows|Where-Object Code -eq 'SPEC006CHAT68QA_SCREEN'|Select-Object -First 1
 $markerLabel=& $normalize $marker.Label;$report.MarkerLabelPresent=($markerLabel -and $normalizedApi -contains $markerLabel)
 $report.ExtraItems=($report.ItemCount -gt $rows.Count);$report.ExactMatch=($report.AllFourExpectedLabelsPresent -and $report.ItemCount -eq $rows.Count -and -not $report.ExtraItems)
 $report.Result=if($report.HttpStatus -eq 200 -and $report.Intent -eq 'APPLICATION_SCREEN' -and $report.AgentCalls -eq '0' -and $report.ExactMatch){'PASS_EXACT_MATCH'}else{'PARTIAL_MISMATCH'}
}catch{$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name;$report.FailureId=$_.FullyQualifiedErrorId}finally{
 if($refresh){try{$logout=Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $secretText=$null;$sqlPassword=$null;$access=$null;$refresh=$null;$operatorUserId=$null;$operatorApplicationId=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $out -Encoding utf8;$report|ConvertTo-Json -Depth 5
}
if($report.Result -ne 'PASS_EXACT_MATCH'){exit 1}
