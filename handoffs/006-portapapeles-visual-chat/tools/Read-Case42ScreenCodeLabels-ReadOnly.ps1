[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$repo='D:\Proyectos\MarVirtualPlatform'
$out=Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case42-screen-code-labels-readonly-20261205.json'
$report=[ordered]@{StartedUtc=[DateTimeOffset]::UtcNow.ToString('O');Environment='Mantarraya DEV / SQL tunnel';Endpoint='127.0.0.1,11433';Database=$null;SqlUser=$null;Procedure='MARVIRTUAL.Chat_ExploreAccess';ProcedureModifyDate=$null;ProcedureDefinitionSha256=$null;SqlQuerySha256=$null;ActiveScreenCount=0;ScreenCodeLabels=@();Result='BLOCKED'}
$secretText=$null;$sqlPassword=$null;$access=$null;$refresh=$null;$operatorUserId=$null;$operatorApplicationId=$null;$query=$null
try{
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $dbSection=[regex]::Match($secretText,'(?ms)^\s*#?\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
 if(-not $dbSection.Success){throw 'DB_SECRET_ENTRY_UNAVAILABLE'}
 $db=@{};foreach($line in ($dbSection.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$db[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if($db.userName -cne 'marvirtual_dev' -or -not $db.password){throw 'DB_SECRET_ENTRY_INVALID'};$sqlPassword=$db.password;$db.Clear();$secretText=$null
 $sqlcmd=Get-Command 'sqlcmd.exe' -ErrorAction Stop
 $secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
 $qa=[regex]::Match($secretText,'(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
 if(-not $qa.Success){throw 'QA_ENTRY_UNAVAILABLE'}
 $values=@{};foreach($line in ($qa.Groups['body'].Value -split "`r?`n")){if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}}
 if(-not $values.userName -or -not $values.password){throw 'QA_ENTRY_INCOMPLETE'}
 $login=Invoke-WebRequest 'http://localhost:4200/api/auth/login' -Method Post -ContentType application/json -Body (@{userName=$values.userName;password=$values.password;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck
 $report.LoginStatus=[int]$login.StatusCode;if($login.StatusCode -ne 200){throw 'QA_LOGIN_FAILED'}
 $tokens=$login.Content|ConvertFrom-Json;$access=$tokens.accessToken;if(-not $access){$access=$tokens.token};$refresh=$tokens.refreshToken
 if(-not $access){throw 'QA_TOKEN_UNAVAILABLE'}
 $payload=$access.Split('.')[1].Replace('-','+').Replace('_','/');switch($payload.Length%4){2{$payload+='=='}3{$payload+='='}}
 $claims=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload))|ConvertFrom-Json
 try{$operatorUserId=[Guid]::Parse([string]$claims.sub);$operatorApplicationId=[Guid]::Parse([string]$claims.applicationId)}catch{throw 'QA_OPERATOR_CLAIMS_INVALID'}
 $query=@"
SET NOCOUNT ON;
SELECT N'PREFLIGHT|' + DB_NAME() + N'|' + USER_NAME() + N'|' + CONVERT(varchar(33),o.modify_date,126) + N'|' + CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),OBJECT_DEFINITION(o.object_id))),2)
FROM sys.objects o WHERE o.object_id=OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess',N'P');
DECLARE @Screens TABLE(LeftName nvarchar(200),LeftCode nvarchar(100),RightName nvarchar(200),RightCode nvarchar(100),LeftStatus nvarchar(32),RightStatus nvarchar(32),Detail nvarchar(300),LastSeen datetime2(7) NULL);
INSERT @Screens EXEC MARVIRTUAL.Chat_ExploreAccess @OperatorUserId=N'$operatorUserId',@OperatorApplicationId=N'$operatorApplicationId',@RelationCode='APPLICATION_SCREEN',@DirectionCode='LEFT_TO_RIGHT',@ApplicationQuery=N'HINEBA';
SELECT N'SCREEN|' + RightCode + N'|' + REPLACE(REPLACE(REPLACE(ISNULL(RightName,N''),N'|',N' '),NCHAR(13),N' '),NCHAR(10),N' ') FROM @Screens WHERE RightCode IS NOT NULL AND RightStatus=N'Activa' ORDER BY RightCode;
"@
 $hash=[Security.Cryptography.SHA256]::Create();try{$report.SqlQuerySha256=([BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes($query)))).Replace('-','')}finally{$hash.Dispose()}
 $prior=$env:SQLCMDPASSWORD
 try{$env:SQLCMDPASSWORD=$sqlPassword;$raw=@(& $sqlcmd.Source -S '127.0.0.1,11433' -U 'marvirtual_dev' -d 'MarVirtualDb_Dev' -b -s '|' -y 0 -Q $query 2>&1);if($LASTEXITCODE -ne 0){$report.SqlErrorNumbers=@($raw|ForEach-Object{if([string]$_ -match '\bMsg\s+(\d+)\b'){$matches[1]}}|Sort-Object -Unique);throw 'SQL_READONLY_EXECUTION_FAILED'}}finally{if($null -eq $prior){Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue}else{$env:SQLCMDPASSWORD=$prior};$sqlPassword=$null}
 $pre=@($raw|Where-Object{$_ -like 'PREFLIGHT|*'});if($pre.Count -ne 1){throw 'SQL_PREFLIGHT_SHAPE_INVALID'};$parts=$pre[0].Trim() -split '\|';if($parts.Count -ne 5){throw 'SQL_PREFLIGHT_SHAPE_INVALID'}
 $report.Database=$parts[1];$report.SqlUser=$parts[2];$report.ProcedureModifyDate=$parts[3];$report.ProcedureDefinitionSha256=$parts[4].ToUpperInvariant();if($report.Database -ne 'MarVirtualDb_Dev' -or $report.SqlUser -cne 'marvirtual_dev'){throw 'SQL_TARGET_MISMATCH'}
 $rows=@($raw|Where-Object{$_ -like 'SCREEN|*'}|ForEach-Object{$row=[string]$_ -split '\|',3;if($row.Count -eq 3){[pscustomobject]@{ScreenCode=$row[1].Trim();DisplayLabel=$row[2].Trim()}}})
 $report.ActiveScreenCount=$rows.Count;$report.ScreenCodeLabels=@($rows|Sort-Object ScreenCode)
 if($rows.Count -ne 4 -or @($rows.ScreenCode|Sort-Object -Unique).Count -ne 4){throw 'SQL_EXPECTED_SET_MISMATCH'}
 if($report.ProcedureDefinitionSha256 -ne 'EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916'){throw 'SQL_PROCEDURE_DEFINITION_CHANGED'}
 $report.Result='READONLY_PASS'
}catch{$report.Result='BLOCKED';$report.FailureType=$_.Exception.GetType().Name;$report.FailureCode=$_.FullyQualifiedErrorId}finally{
 if($refresh){try{$logout=Invoke-WebRequest 'http://localhost:4200/api/auth/logout' -Method Post -ContentType application/json -Body (@{refreshToken=$refresh;applicationCode='ELFARO'}|ConvertTo-Json) -SkipHttpErrorCheck;$report.LogoutStatus=[int]$logout.StatusCode}catch{$report.LogoutStatus='UNVERIFIED'}}
 $secretText=$null;$sqlPassword=$null;$access=$null;$refresh=$null;$operatorUserId=$null;$operatorApplicationId=$null;$query=$null
 $report.FinishedUtc=[DateTimeOffset]::UtcNow.ToString('O');$report|ConvertTo-Json -Depth 5|Set-Content -LiteralPath $out -Encoding utf8;$report|ConvertTo-Json -Depth 5
}
if($report.Result -ne 'READONLY_PASS'){exit 1}
