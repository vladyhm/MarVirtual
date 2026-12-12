[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$evidence=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case42-expected-set-T067-v2-20261205.json'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');Environment='Mantarraya DEV / SQL tunnel';Endpoint='127.0.0.1,11433';Database=$null;SqlUser=$null;Procedure='MARVIRTUAL.Chat_ExploreAccess';ProcedureModifyDate=$null;ProcedureDefinitionSha256=$null;RelationCode='APPLICATION_SCREEN';DirectionCode='LEFT_TO_RIGHT';ApplicationFilter='HINEBA';Operator='QA account token claims, values not persisted';ActiveScreenCount=0;ActiveScreenCodes=@();FixtureMarkerExists=$false;SqlQuerySha256=$null;Result='BLOCKED'}
$secretText=$null;$sqlPassword=$null;$operatorUserId=$null;$operatorApplicationId=$null;$accessToken=$null;$refreshToken=$null
try {
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $dbSection=[regex]::Match($secretText,'(?ms)^\s*#?\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
 if(-not $dbSection.Success){throw 'DB_SECRET_ENTRY_UNAVAILABLE'}
 $db=@{};foreach($line in ($dbSection.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$db[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if($db.userName -cne 'marvirtual_dev' -or -not $db.password){throw 'DB_SECRET_ENTRY_INVALID'};$sqlPassword=$db.password;$db.Clear()
 $qa=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $qa.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{};foreach($line in ($qa.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest 'http://localhost:4200/api/auth/login' -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'};$tokens=$login.Content|ConvertFrom-Json;$accessToken=$tokens.accessToken;if(-not $accessToken){$accessToken=$tokens.token};$refreshToken=$tokens.refreshToken
 if(-not $accessToken){throw 'QA_TOKEN_UNAVAILABLE'}
 $payloadPart=$accessToken.Split('.')[1].Replace('-','+').Replace('_','/');switch($payloadPart.Length % 4){2{$payloadPart+='=='}3{$payloadPart+='='}};$claims=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payloadPart))|ConvertFrom-Json
  try{$operatorUserId=[Guid]::Parse([string]$claims.sub);$operatorApplicationId=[Guid]::Parse([string]$claims.applicationId)}catch{throw 'QA_OPERATOR_CLAIMS_INVALID'}
 $sqlcmd=Get-Command 'sqlcmd.exe' -ErrorAction Stop
 $query=@"
SET NOCOUNT ON;
SELECT N'PREFLIGHT|' + DB_NAME() + N'|' + USER_NAME() + N'|' + CONVERT(varchar(33),o.modify_date,126) + N'|' + CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),OBJECT_DEFINITION(o.object_id))),2)
FROM sys.objects o WHERE o.object_id=OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess',N'P');
DECLARE @Screens TABLE(LeftName nvarchar(200),LeftCode nvarchar(100),RightName nvarchar(200),RightCode nvarchar(100),LeftStatus nvarchar(32),RightStatus nvarchar(32),Detail nvarchar(300),LastSeen datetime2(7) NULL);
INSERT @Screens EXEC MARVIRTUAL.Chat_ExploreAccess @OperatorUserId=N'$operatorUserId',@OperatorApplicationId=N'$operatorApplicationId',@RelationCode='APPLICATION_SCREEN',@DirectionCode='LEFT_TO_RIGHT',@ApplicationQuery=N'HINEBA';
SELECT N'SCREEN|' + RightCode + N'|' + ISNULL(RightStatus,N'') FROM @Screens WHERE RightCode IS NOT NULL AND RightStatus=N'Activa' ORDER BY RightCode;
"@
 $sha=[Security.Cryptography.SHA256]::Create();try{$report.SqlQuerySha256=([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($query)))).Replace('-','')}finally{$sha.Dispose()}
 $prior=$env:SQLCMDPASSWORD
 try{$env:SQLCMDPASSWORD=$sqlPassword;$raw=@(& $sqlcmd.Source -S '127.0.0.1,11433' -U 'marvirtual_dev' -d 'MarVirtualDb_Dev' -b -W -h -1 -s '|' -Q $query);if($LASTEXITCODE -ne 0){throw 'SQL_READONLY_EXECUTION_FAILED'}}
 finally{if($null -eq $prior){Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue}else{$env:SQLCMDPASSWORD=$prior};$sqlPassword=$null}
 $preflight=@($raw|Where-Object{$_ -like 'PREFLIGHT|*'});if($preflight.Count -ne 1){throw 'SQL_PREFLIGHT_SHAPE_INVALID'};$p=$preflight[0].Trim() -split '\|';if($p.Count -ne 5){throw 'SQL_PREFLIGHT_SHAPE_INVALID'}
 $report.Database=$p[1];$report.SqlUser=$p[2];$report.ProcedureModifyDate=$p[3];$report.ProcedureDefinitionSha256=$p[4].ToUpperInvariant();if($report.Database -ne 'MarVirtualDb_Dev' -or $report.SqlUser -cne 'marvirtual_dev'){throw 'SQL_TARGET_MISMATCH'}
 $codes=@($raw|Where-Object{$_ -like 'SCREEN|*'}|ForEach-Object{($_.Trim() -split '\|')[1]}|Where-Object{$_}|Sort-Object -Unique);$report.ActiveScreenCodes=$codes;$report.ActiveScreenCount=$codes.Count;$report.FixtureMarkerExists=($codes -contains 'SPEC006CHAT68QA_SCREEN');$report.Result='READONLY_PASS'
} catch {$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name;$report.FailureLine=$_.InvocationInfo.ScriptLineNumber;$report.FailureId=$_.FullyQualifiedErrorId} finally {
 if($refreshToken){try{Invoke-WebRequest 'http://localhost:4200/api/auth/logout' -Method Post -ContentType application/json -Body (@{refreshToken=$refreshToken;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck|Out-Null}catch{}}
 $secretText=$null;$sqlPassword=$null;$operatorUserId=$null;$operatorApplicationId=$null;$accessToken=$null;$refreshToken=$null;$report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $evidence -Encoding utf8;$report|ConvertTo-Json -Depth 5
}

