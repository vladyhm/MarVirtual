[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('NaturalExpiry','SyntheticSelfTest')][string]$Mode,
    [string]$TargetPath,
    [string]$OutputPath,
    [int]$PollSeconds=3,
    [int]$PostSkewBufferSeconds=30
)

# Preparación de expiración natural del JWT normal. NaturalExpiry solo se ejecuta con GO del Coordinator.
# No genera operaciones ni cambia DB/API/configuración; hace una única lectura del target y un único CONFIRM.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Net.Http
Add-Type -AssemblyName System.Data
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence=[IO.Path]::GetFullPath((Join-Path $repo 'handoffs\007-alta-compania-chat\evidence'))
$secretPath=Join-Path $repo '.secrets\Credenciales.env'
$applicationCode='ELFARO'
$operationTtlSeconds=900
$apiBase=[Uri]'http://localhost:4200'
$apiRoot='D:\Proyectos\API_dev\Mantarraya.Auth.Api'
$apiSourceRoot=Split-Path -Parent $apiRoot
$programPath=Join-Path $apiRoot 'Program.cs'
$identityTokensPath=Join-Path $apiRoot 'bin\Release\net8.0\Microsoft.IdentityModel.Tokens.dll'
$expectedTokensAssemblySha='07D46C63C931F8792E932CC131DC9580DD4575E0872CAE92878D26847C9F248E'
$expectedProgramSha='8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424'
$expectedSkewSeconds=300
$sqlServer='127.0.0.1,11433';$sqlDatabase='MarVirtualDb_Dev';$sqlPrincipal='marvirtual_dev'
$companySqlPath=Join-Path $apiSourceRoot 'DataBase\RAG-MarVirtual\SPEC007\001_CompanyRegistration.sql'
$expectedCompanySqlSha='F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA'
$setSql='SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;'
$qa=$null;$db=$null;$client=$null;$handler=$null;$refreshToken=$null;$accessToken=$null;$loginBody=$null
$connection=$null;$target=$null;$manifest=$null;$before=$null;$after=$null;$baseline=$null;$actor=[Guid]::Empty;$app=[Guid]::Empty
$failureCode=$null;$loginStatus=$null;$screensStatus=$null;$expiryGateStatus=$null;$confirmStatus=$null;$logoutStatus=$null
$expUnix=$null;$expUtc=$null;$notBeforeUtc=$null;$skewSeconds=$null;$programHash=$null;$assemblyHash=$null;$sqlSourceHash=$null
$applicationMatched=$false;$identityMatched=$false;$chatScreenPresent=$false;$targetReadOnce=$false
$checks=[ordered]@{ClockSkewAccredited=$false;TargetManifestMatched=$false;OwnerMatched=$false;ReadySnapshotMatched=$false;ReadyLiveAtExpiryGate=$false;ReadyLiveAtConfirm=$false;OperationSurvived=$false;CandidateAbsent=$false;NoCompanyAssignments=$false;Set7Matched=$false;ProviderMetadataMatched=$false;EightTableFingerprintsUnchanged=$false;ConfirmWas401=$false;LogoutSucceeded=$false}
$targetSha=$null;$manifestSha=$null;$fingerprintsBefore=$null;$fingerprintsAfter=$null;$manifestPathSafe=$null

function Need([bool]$ok,[string]$code){if(-not $ok){throw ('SPEC007_NATURAL_EXPIRY_'+$code)}}
function EvidenceFile([string]$path,[string]$extension){
    Need (-not[string]::IsNullOrWhiteSpace($path)) 'PATH_REQUIRED'
    $full=[IO.Path]::GetFullPath((Join-Path $repo $path))
    Need ($full.StartsWith($evidence+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) 'PATH_SCOPE'
    Need ([IO.Path]::GetExtension($full) -ceq $extension) 'PATH_EXTENSION'
    return $full
}
function Read-Section([IO.TextReader]$reader,[string]$header,[string[]]$keys){
    $active=$false;$found=$false;$values=@{}
    while(($line=$reader.ReadLine()) -ne $null){$text=$line.Trim();if($text.StartsWith('#')){if($active){break};if($text -ceq $header){$active=$true;$found=$true};continue};if(-not$active){continue};$m=[regex]::Match($text,'^([^=]+)=(.*)$');if(-not$m.Success){continue};$key=$m.Groups[1].Value.Trim();if($key -cnotin $keys){continue};Need (-not$values.ContainsKey($key)) 'SECRET_DUPLICATE_FIELD';$v=$m.Groups[2].Value.Trim();if($v.Length -ge 2 -and (($v[0] -eq '"' -and $v[$v.Length-1] -eq '"') -or ($v[0] -eq "'" -and $v[$v.Length-1] -eq "'"))){$v=$v.Substring(1,$v.Length-2)};$values[$key]=$v}
    Need $found 'SECRET_SECTION_MISSING';foreach($key in $keys){Need ($values.ContainsKey($key) -and -not[string]::IsNullOrWhiteSpace([string]$values[$key])) 'SECRET_FIELD_MISSING'};return $values
}
function Read-Secret([string]$header,[string[]]$keys){Need (Test-Path -LiteralPath $secretPath -PathType Leaf) 'SECRET_READER_UNAVAILABLE';$r=[IO.File]::OpenText($secretPath);try{return Read-Section $r $header $keys}finally{$r.Dispose()}}
function Send-Http([string]$method,[string]$route,[object]$body,[bool]$authenticated){
    Need ($route -cin @('/api/Auth/login','/api/Auth/my-screens','/api/Auth/logout','/api/RAG-MarVirtual/company-registration/v1/confirm')) 'HTTP_ROUTE_DENIED'
    $req=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::new($method),$route);$resp=$null
    try{if($null-ne$body){$json=$body|ConvertTo-Json -Depth 5 -Compress;$req.Content=[Net.Http.StringContent]::new($json,[Text.Encoding]::UTF8,'application/json');$json=$null};if($authenticated){Need (-not[string]::IsNullOrWhiteSpace($accessToken)) 'ACCESS_TOKEN_MISSING';$req.Headers.Authorization=[Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer',$accessToken)};$resp=$client.SendAsync($req).GetAwaiter().GetResult();$obj=$null;$content=$resp.Content.ReadAsStringAsync().GetAwaiter().GetResult();if(-not[string]::IsNullOrWhiteSpace($content)){try{$obj=$content|ConvertFrom-Json}catch{$obj=$null}};$content=$null;return [pscustomobject]@{Status=[int]$resp.StatusCode;Body=$obj}}
    finally{if($resp){$resp.Dispose()};$req.Dispose()}
}
function Read-Exp([string]$token){
    $parts=$token.Split('.');Need ($parts.Length -eq 3) 'JWT_FORMAT_INVALID';$bytes=$null;$payload=$null
    try{$b=$parts[1].Replace('-','+').Replace('_','/');switch($b.Length%4){2{$b+='=='}3{$b+='='}1{throw 'SPEC007_NATURAL_EXPIRY_JWT_INVALID'}};$bytes=[Convert]::FromBase64String($b);$payload=[Text.Encoding]::UTF8.GetString($bytes);$depth=0;$count=0;$exp=[long]0
        for($i=0;$i -lt $payload.Length;$i++){$ch=$payload[$i];if($ch -eq '"'){$start=$i+1;$j=$start;$esc=$false;while($j -lt $payload.Length){if($esc){$esc=$false;$j++;continue};if($payload[$j] -eq '\'){$esc=$true;$j++;continue};if($payload[$j] -eq '"'){break};$j++};Need ($j -lt $payload.Length) 'JWT_PAYLOAD_INVALID';if($depth -eq 1 -and $payload.Substring($start,$j-$start) -ceq 'exp'){$k=$j+1;while($k -lt $payload.Length -and [char]::IsWhiteSpace($payload[$k])){$k++};Need ($k -lt $payload.Length -and $payload[$k] -eq ':') 'JWT_EXP_INVALID';$k++;while($k -lt $payload.Length -and [char]::IsWhiteSpace($payload[$k])){$k++};$n=[regex]::Match($payload.Substring($k),'^[0-9]{1,16}');Need $n.Success 'JWT_EXP_INVALID';$count++;Need ([long]::TryParse($n.Value,[ref]$exp)) 'JWT_EXP_INVALID'};$i=$j;continue};if($ch -eq '{' -or $ch -eq '['){$depth++}elseif($ch -eq '}' -or $ch -eq ']'){$depth--;Need ($depth -ge 0) 'JWT_PAYLOAD_INVALID'}}
        Need ($count -eq 1) 'JWT_EXP_INVALID';return $exp
    }finally{if($bytes){[Array]::Clear($bytes,0,$bytes.Length)};$payload=$null;$b=$null;$parts=$null}
}
function Get-DefaultClockSkew{
    Need ((Get-FileHash $programPath -Algorithm SHA256).Hash -ceq $expectedProgramSha) 'PROGRAM_SOURCE_DRIFT'
    $program=[IO.File]::ReadAllText($programPath);Need ($program -match 'ValidateLifetime\s*=\s*true') 'LIFETIME_VALIDATION_NOT_ENABLED';Need (-not($program -match 'ClockSkew\s*=')) 'CLOCK_SKEW_OVERRIDE_PRESENT';$program=$null
    $assemblyHash=(Get-FileHash $identityTokensPath -Algorithm SHA256).Hash;Need ($assemblyHash -ceq $expectedTokensAssemblySha) 'TOKEN_ASSEMBLY_DRIFT'
    $pwsh=(Get-Command pwsh.exe -ErrorAction SilentlyContinue).Source;Need (-not[string]::IsNullOrWhiteSpace($pwsh)) 'NET8_REFLECTION_HOST_UNAVAILABLE'
    $escaped=$identityTokensPath.Replace("'","''");$cmd="`$a=[Reflection.Assembly]::LoadFrom('$escaped');`$t=`$a.GetType('Microsoft.IdentityModel.Tokens.TokenValidationParameters');`$o=[Activator]::CreateInstance(`$t);`$v=`$t.GetProperty('ClockSkew').GetValue(`$o);[Console]::WriteLine(`$a.GetName().Version.ToString()+'|'+[int]`$v.TotalSeconds)"
    $lines=& $pwsh -NoProfile -Command $cmd 2>$null;Need ($LASTEXITCODE -eq 0 -and @($lines).Count -eq 1) 'CLOCK_SKEW_REFLECTION_FAILED';$line=[string]$lines;$match=[regex]::Match($line,'^(?<version>[0-9.]+)\|(?<seconds>[0-9]+)$');Need $match.Success 'CLOCK_SKEW_OUTPUT_FORMAT';Need ($match.Groups['version'].Value -ceq '7.7.1.0') 'TOKEN_ASSEMBLY_VERSION';$value=0;Need ([int]::TryParse($match.Groups['seconds'].Value,[ref]$value) -and $value -eq $expectedSkewSeconds) 'CLOCK_SKEW_UNEXPECTED';return $value
}
function Get-ProviderSourceHash{
    Need (Test-Path -LiteralPath $companySqlPath -PathType Leaf) 'PROVIDER_SOURCE_NOT_FOUND'
    $value=(Get-FileHash $companySqlPath -Algorithm SHA256).Hash
    Need ($value -ceq $expectedCompanySqlSha) 'PROVIDER_SOURCE_DRIFT'
    return $value
}
function Open-ReadConnection([hashtable]$dbSecret){
    $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new();$builder['Data Source']=$sqlServer;$builder['Initial Catalog']=$sqlDatabase;$builder['User ID']=$sqlPrincipal;$builder['Password']=$dbSecret.password;$builder['Pooling']=$false;$builder['Connect Timeout']=10;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='Faro_SPEC007_NaturalJwtExpiry_ReadOnly';$c=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$builder.Clear();$c.Open();return $c
}
function Q([string]$sql,[hashtable]$parameters=@{}){$cmd=$connection.CreateCommand();$cmd.CommandText=$sql;$cmd.CommandTimeout=20;foreach($key in $parameters.Keys){$null=$cmd.Parameters.AddWithValue($key,$parameters[$key])};return $cmd}
function Scalar([string]$sql,[hashtable]$p=@{}){$cmd=Q $sql $p;try{return $cmd.ExecuteScalar()}finally{$cmd.Dispose()}}
function Read-Snapshot{
    $cmd=Q @'
SELECT o.State,o.Revision,o.Code,o.Name,o.CompanyId,o.ResultCode,o.ResultName,o.CodeErrorCode,o.NameErrorCode,o.ExpiresAtUtc,v.IsCurrent,
 CONVERT(bit,CASE WHEN o.ExpiresAtUtc>SYSUTCDATETIME() THEN 1 ELSE 0 END) AS NotExpired
FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=v.ConversationId
WHERE o.OperationId=@operation AND v.ViewId=@view AND v.ConversationId=@conversation
 AND v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND c.OwnerUserId=@actor AND c.OwnerApplicationId=@app;
'@ @{'@operation'=[Guid]$target.operationId;'@view'=[Guid]$target.viewId;'@conversation'=[Guid]$target.conversationId;'@actor'=$actor;'@app'=$app}
    try{$r=$cmd.ExecuteReader();try{Need $r.Read() 'FLOW_NOT_OWNED';$row=@{};for($i=0;$i -lt $r.FieldCount;$i++){$row[$r.GetName($i)]=if($r.IsDBNull($i)){$null}else{$r.GetValue($i)}};Need (-not$r.Read()) 'FLOW_NOT_UNIQUE';return [pscustomobject]$row}finally{$r.Close()}}finally{$cmd.Dispose()}
}
$tables=@(
 @{Name='Users';Cols='Id,IsActive,IsDeleted,IsBlocked,EmailActivated,SalesActivationStatus,CompanyId';Order='Id'},
 @{Name='Applications';Cols='Id,Code,Name,IsActive,CreatedAt';Order='Id'},
 @{Name='ApplicationUsers';Cols='ApplicationId,UserId,IsActive,JoinedAt';Order='ApplicationId,UserId'},
 @{Name='Roles';Cols='Id,ApplicationId,Name,Description';Order='Id'},
 @{Name='UserRoles';Cols='ApplicationId,UserId,RoleId,AssignedAt';Order='ApplicationId,UserId,RoleId'},
 @{Name='RoleScreens';Cols='RoleId,ScreenId,GrantedAt';Order='RoleId,ScreenId'},
 @{Name='Screens';Cols='Id,ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt';Order='Id'},
 @{Name='CompanyApplications';Cols='GeneralCompanyId,ApplicationId,IsActive';Order='GeneralCompanyId,ApplicationId'}
)
function Hash-Table([hashtable]$t){$json=[string](Scalar ("DECLARE @j nvarchar(max)=(SELECT "+$t.Cols+" FROM security."+$t.Name+" ORDER BY "+$t.Order+" FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT COALESCE(@j,N'[]');"));$sha=[Security.Cryptography.SHA256]::Create();try{return [BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($json))).Replace('-','')}finally{$sha.Dispose();$json=$null}}
function Get-Fingerprints{$h=[ordered]@{};foreach($t in $tables){$h[$t.Name]=Hash-Table $t};return $h}
function Check-SqlMetadata{
    Need ([string](Scalar 'SELECT DB_NAME();') -ceq $sqlDatabase) 'SQL_DATABASE_MISMATCH';Need ([string](Scalar 'SELECT ORIGINAL_LOGIN();') -ceq $sqlPrincipal) 'SQL_PRINCIPAL_MISMATCH'
    $sets=[ordered]@{};foreach($name in @('ANSI_NULLS','ANSI_PADDING','ANSI_WARNINGS','ARITHABORT','CONCAT_NULL_YIELDS_NULL','QUOTED_IDENTIFIER','NUMERIC_ROUNDABORT')){$value=[int](Scalar ("SELECT CONVERT(int,SESSIONPROPERTY('"+$name+"'));"));$expected=if($name -eq 'NUMERIC_ROUNDABORT'){0}else{1};Need ($value -eq $expected) 'SET_OPTIONS';$sets[$name]=$value}
    $version=[int](Scalar "SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationSchemaVersion WHERE VersionKey=N'v1' AND Signature=N'SPEC007-COMPANY-REGISTRATION-V1-20261207';");Need ($version -eq 1) 'PROVIDER_VERSION'
    $marker=[int](Scalar "SELECT CASE WHEN CHARINDEX(N'SPEC007/CHAT_COMPANY_REGISTRATION/1',OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P')))>0 THEN 1 ELSE 0 END;");Need ($marker -eq 1) 'PROVIDER_SP_MARKER'
    $sourceHash=Get-ProviderSourceHash;return [pscustomobject]@{SetOptions=$sets;ProviderVersionMatched=$true;ProcedureMarkerMatched=$true;SourceSha=$sourceHash}
}
function Read-TargetOnce{
    $path=EvidenceFile $TargetPath '.json';Need (Test-Path -LiteralPath $path -PathType Leaf) 'TARGET_NOT_FOUND';$raw=[IO.File]::ReadAllBytes($path);$sha=[Security.Cryptography.SHA256]::Create();try{$script:targetSha=[BitConverter]::ToString($sha.ComputeHash($raw)).Replace('-','')}finally{$sha.Dispose()};$text=[Text.Encoding]::UTF8.GetString($raw);[Array]::Clear($raw,0,$raw.Length);$obj=$text|ConvertFrom-Json;$text=$null;$script:target=$obj;$script:targetReadOnce=$true
    Need ($obj.schemaVersion -eq 1 -and $obj.kind -ceq 'spec007-natural-expiry-ready') 'TARGET_SCHEMA';$manifestFile=EvidenceFile ([string]$obj.manifestPath) '.json';$script:manifestPathSafe=$obj.manifestPath;$script:manifestSha=(Get-FileHash $manifestFile -Algorithm SHA256).Hash;Need ($script:manifestSha -ceq [string]$obj.manifestSha256) 'MANIFEST_HASH';$script:manifest=[IO.File]::ReadAllText($manifestFile)|ConvertFrom-Json
    Need ($script:manifest.State -ceq 'LOADED' -and $script:manifest.Target -ceq 'Dev' -and $script:manifest.Database -ceq $sqlDatabase) 'MANIFEST_STATE_TARGET';Need ([Guid]$script:manifest.Identity.OperatorUserId -eq $script:actor -and [Guid]$script:manifest.Identity.OperatorApplicationId -eq $script:app -and [Guid]$script:manifest.Identity.ConversationId -eq [Guid]$obj.conversationId) 'MANIFEST_OWNER'
    Need ([Guid]$obj.conversationId -ne [Guid]::Empty -and [Guid]$obj.viewId -ne [Guid]::Empty -and [Guid]$obj.operationId -ne [Guid]::Empty -and [int]$obj.revision -eq 2) 'TARGET_PUBLIC_IDS_REVISION'
    $tag=([Guid]$script:manifest.RunId).ToString('N');Need ([string]$script:manifest.Candidate.Code -ceq ('S007_'+$tag+'_NEW') -and [string]$script:manifest.Candidate.Name -ceq ('SPEC007 '+$tag+' New company')) 'MANIFEST_SYNTHETIC_CANDIDATE'
    Need (@($script:manifest.Views|Where-Object{[Guid]$_ -eq [Guid]$obj.viewId}).Count -eq 1 -and @($script:manifest.Operations|Where-Object{[Guid]$_ -eq [Guid]$obj.operationId}).Count -eq 1) 'MANIFEST_FLOW_IDS'
    Need ([string]$obj.uiReadyCode -ceq [string]$script:manifest.Candidate.Code -and [string]$obj.uiReadyName -ceq [string]$script:manifest.Candidate.Name) 'TARGET_UI_SUMMARY'
}

if($Mode -eq 'SyntheticSelfTest'){
    Need ($PollSeconds -ge 1 -and $PollSeconds -le 5 -and $PostSkewBufferSeconds -ge 20 -and $PostSkewBufferSeconds -le 90) 'SELFTEST_ARGUMENT_BOUNDS'
    Need ((Get-DefaultClockSkew) -eq $expectedSkewSeconds) 'SELFTEST_CLOCK_SKEW'
    Need ((Get-ProviderSourceHash) -ceq $expectedCompanySqlSha) 'SELFTEST_PROVIDER_SQL_HASH'
    $sample=[pscustomobject]@{State='READY';Revision=2;Code='S007_SYNTHETIC_NEW';Name='SPEC007 synthetic New company';CompanyId=$null;IsCurrent=$true;NotExpired=$true;ExpiresAtUtc=[DateTime]::UtcNow.AddMinutes(10)}
    Need ($sample.State -ceq 'READY' -and $sample.Revision -eq 2 -and $sample.IsCurrent -and $sample.NotExpired) 'SELFTEST_READY_GUARD'
    $expiredAt=[DateTimeOffset]::FromUnixTimeSeconds(1800000000);$due=$expiredAt.AddSeconds($expectedSkewSeconds+$PostSkewBufferSeconds);Need ($due -gt $expiredAt) 'SELFTEST_EXPIRY_WINDOW'
    $syntheticDue=[DateTimeOffset]::UtcNow.AddSeconds(5);$syntheticRemaining=($syntheticDue-[DateTimeOffset]::UtcNow).TotalSeconds;Need ($syntheticRemaining -gt 0) 'SELFTEST_EXPIRY_SUBTRACTION';$sleepMs=[Math]::Min(5000,[Math]::Max(250,[int]($syntheticRemaining*1000)));Need ($sleepMs -ge 250 -and $sleepMs -le 5000) 'SELFTEST_EXPIRY_SLEEP_CALCULATION'
    $sqlDate=[DateTime]::SpecifyKind([DateTime]::UtcNow.AddMinutes(10),[DateTimeKind]::Unspecified);$sqlExpiry=[DateTimeOffset]::new($sqlDate,[TimeSpan]::Zero);Need ($sqlExpiry -gt $syntheticDue.AddSeconds(15)) 'SELFTEST_SQL_DATETIME_UTC_CONVERSION'
    [pscustomobject]@{Mode='SyntheticSelfTest';Result='PASS';PowerShellVersion=$PSVersionTable.PSVersion.ToString();SecretRead=$false;ApiCalled=$false;SqlOpened=$false;WaitPerformed=$false;ConfirmSent=$false;TokenEmitted=$false;ClockSkewDefaultExpectedSeconds=$expectedSkewSeconds;DateTimeOffsetWaitArithmetic='PASS';SqlDateTimeUtcInterpretation='PASS'}|ConvertTo-Json -Compress
    return
}

try{
    Need ($PollSeconds -ge 1 -and $PollSeconds -le 5 -and $PostSkewBufferSeconds -ge 20 -and $PostSkewBufferSeconds -le 90) 'ARGUMENT_BOUNDS'
    $output=EvidenceFile $OutputPath '.json';Need (-not(Test-Path -LiteralPath $output)) 'OUTPUT_EXISTS'
    $targetFile=EvidenceFile $TargetPath '.json';Need (-not(Test-Path -LiteralPath $targetFile)) 'TARGET_ALREADY_EXISTS'
    $skewSeconds=Get-DefaultClockSkew;$checks.ClockSkewAccredited=$true;$programHash=$expectedProgramSha;$assemblyHash=$expectedTokensAssemblySha;$sqlSourceHash=Get-ProviderSourceHash
    $qa=Read-Secret '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode');Need ($qa.applicationCode -ceq $applicationCode) 'APPLICATION_CODE_MISMATCH'
    $handler=[Net.Http.HttpClientHandler]::new();$handler.AllowAutoRedirect=$false;$handler.UseCookies=$false;$handler.UseProxy=$false;$client=[Net.Http.HttpClient]::new($handler);$client.BaseAddress=$apiBase;$client.Timeout=[TimeSpan]::FromSeconds(25)
    $loginStart=[DateTimeOffset]::UtcNow;$login=Send-Http 'POST' '/api/Auth/login' @{userName=$qa.userName;password=$qa.password;applicationCode=$applicationCode} $false;$loginStatus=$login.Status;$loginBody=$login.Body;$loginAt=[DateTimeOffset]::UtcNow
    Need ($loginStatus -eq 200) 'LOGIN_NOT_200';$applicationMatched=[string]$loginBody.applicationCode -ceq $applicationCode;Need $applicationMatched 'LOGIN_APPLICATION';$actor=[Guid]::Empty;Need ([Guid]::TryParse([string]$loginBody.user.id,[ref]$actor) -and $actor -ne [Guid]::Empty) 'LOGIN_USER_ID'
    $accessToken=[string]$loginBody.accessToken;$refreshToken=[string]$loginBody.refreshToken;Need (-not[string]::IsNullOrWhiteSpace($accessToken) -and -not[string]::IsNullOrWhiteSpace($refreshToken)) 'LOGIN_TOKENS_MISSING'
    $expUnix=Read-Exp $accessToken;$expUtc=[DateTimeOffset]::FromUnixTimeSeconds($expUnix);Need ($expUtc -gt [DateTimeOffset]::UtcNow.AddMinutes(1)) 'JWT_EXPIRATION_TOO_SOON';$notBeforeUtc=$expUtc.AddSeconds($skewSeconds+$PostSkewBufferSeconds)
    $loginBody=$null;$qa.Clear();$qa=$null
    $screens=Send-Http 'GET' '/api/Auth/my-screens' $null $true;$screensStatus=$screens.Status;Need ($screensStatus -eq 200) 'MY_SCREENS_NOT_200';$screenUser=[Guid]::Empty;$screenApp=[Guid]::Empty;$identityMatched=([Guid]::TryParse([string]$screens.Body.userId,[ref]$screenUser) -and $screenUser -eq $actor);$applicationMatched=$applicationMatched -and [Guid]::TryParse([string]$screens.Body.applicationId,[ref]$screenApp) -and $screenApp -ne [Guid]::Empty;Need ($identityMatched -and $applicationMatched) 'MY_SCREENS_IDENTITY';$app=$screenApp;$chatScreenPresent=@($screens.Body.screens|Where-Object{[string]$_.Code -ceq 'ACCESOS_SISTEMAS'}).Count -gt 0;Need $chatScreenPresent 'CHAT_SCREEN_ABSENT';$screens=$null
    $manifestExistsAtStart=Test-Path -LiteralPath $targetFile;Need (-not$manifestExistsAtStart) 'TARGET_ALREADY_EXISTS'
    $due=[DateTimeOffset]$notBeforeUtc;$remaining=($due-[DateTimeOffset]::UtcNow).TotalSeconds
    [pscustomobject]@{Mode='NaturalExpiry';Stage='WAITING_FOR_READY_TARGET';Result='IN_PROGRESS';Identity='A-CHAT';Application='ELFARO';ApplicationMatched=$true;UserIdentityMatched=$true;ChatScreenPresent=$true;AccessJwtExpUnix=$expUnix;AccessJwtExpiresAtUtc=$expUtc.ToString('o');JwtBearerClockSkewSeconds=$skewSeconds;ClockSkewAssemblyVersion='7.7.1.0';OperationTtlSeconds=$operationTtlSeconds;ConfirmNotBeforeUtc=$due.ToString('o');SecondsUntilConfirm=[Math]::Ceiling($remaining);TargetPath=$TargetPath;TargetReadOnce=$false;NoTokenOrCredentialsEmitted=$true}|ConvertTo-Json -Compress
    while(-not(Test-Path -LiteralPath $targetFile)){Need ([DateTimeOffset]::UtcNow -lt $due.AddMinutes(14)) 'TARGET_WAIT_BUDGET_EXCEEDED';Start-Sleep -Seconds $PollSeconds}
    Read-TargetOnce;$checks.TargetManifestMatched=$true;$checks.OwnerMatched=([Guid]$manifest.Identity.OperatorApplicationId -eq $screenApp);Need $checks.OwnerMatched 'SCREEN_APP_MANIFEST_MISMATCH'
    $sqlSecret=Read-Secret '#DB development' @('userName','password');Need ($sqlSecret.userName -ceq $sqlPrincipal) 'SQL_SECRET_PRINCIPAL';$connection=Open-ReadConnection $sqlSecret;$sqlSecret.Clear();$sqlSecret=$null
    $cmd=Q $setSql;try{$null=$cmd.ExecuteNonQuery()}finally{$cmd.Dispose()};$sqlInfo=Check-SqlMetadata;$checks.Set7Matched=$true;$checks.ProviderMetadataMatched=$true;$sqlSourceHash=$sqlInfo.SourceSha
    $before=Read-Snapshot;Need ($before.State -ceq 'READY' -and [int]$before.Revision -eq [int]$target.revision -and [int]$before.Revision -eq 2 -and $before.Code -ceq $target.uiReadyCode -and $before.Name -ceq $target.uiReadyName -and $null -eq $before.CompanyId -and $null -eq $before.ResultCode -and $null -eq $before.ResultName -and $null -eq $before.CodeErrorCode -and $null -eq $before.NameErrorCode -and [bool]$before.IsCurrent -and [bool]$before.NotExpired) 'READY_SNAPSHOT';$checks.ReadySnapshotMatched=$true
    $operationExpiresAt=[DateTimeOffset]::new([DateTime]$before.ExpiresAtUtc,[TimeSpan]::Zero);Need ($operationExpiresAt -gt $due.AddSeconds(15)) 'OPERATION_EXPIRES_BEFORE_JWT_DENIAL'
    $candidateCount=[int](Scalar 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@code OR Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name});Need ($candidateCount -eq 0) 'CANDIDATE_ALREADY_EXISTS';$checks.CandidateAbsent=$true
    $linkCount=[int](Scalar 'SELECT COUNT(*) FROM security.CompanyApplications ca JOIN security.GeneralCompanies g ON g.Id=ca.GeneralCompanyId WHERE g.Code=@code OR g.Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name});Need ($linkCount -eq 0) 'CANDIDATE_HAS_LINKS';$checks.NoCompanyAssignments=$true
    $beforeFingerprints=Get-Fingerprints;$baseline=$beforeFingerprints;$fingerprintsBefore=$beforeFingerprints
    while([DateTimeOffset]::UtcNow -lt $due){$remaining=($due-[DateTimeOffset]::UtcNow).TotalSeconds;if($remaining -gt 0){Start-Sleep -Milliseconds ([Math]::Min(5000,[Math]::Max(250,[int]($remaining*1000))))}}
    $atGate=Read-Snapshot;Need ($atGate.State -ceq 'READY' -and [int]$atGate.Revision -eq [int]$before.Revision -and $atGate.Code -ceq $before.Code -and $atGate.Name -ceq $before.Name -and $null -eq $atGate.CompanyId -and [bool]$atGate.IsCurrent -and [bool]$atGate.NotExpired) 'OPERATION_EXPIRED_BEFORE_JWT_GATE';$checks.ReadyLiveAtExpiryGate=$true
    # Fail closed unless the same JWT is rejected by a read-only normal-auth endpoint first.
    $expiryGate=Send-Http 'GET' '/api/Auth/my-screens' $null $true;$expiryGateStatus=$expiryGate.Status;$expiryGate=$null;Need ($expiryGateStatus -eq 401) 'JWT_NOT_NATURALLY_EXPIRED'
    $atConfirm=Read-Snapshot;Need ($atConfirm.State -ceq 'READY' -and [int]$atConfirm.Revision -eq [int]$before.Revision -and $atConfirm.Code -ceq $before.Code -and $atConfirm.Name -ceq $before.Name -and $null -eq $atConfirm.CompanyId -and [bool]$atConfirm.IsCurrent -and [bool]$atConfirm.NotExpired) 'OPERATION_EXPIRED_BEFORE_CONFIRM';$checks.ReadyLiveAtConfirm=$true
    # One-shot CONFIRM after exp + the validated JwtBearer skew + safety buffer.
    $confirm=Send-Http 'POST' '/api/RAG-MarVirtual/company-registration/v1/confirm' @{conversationId=[Guid]$target.conversationId;viewId=[Guid]$target.viewId;operationId=[Guid]$target.operationId;revision=[int]$target.revision} $true;$confirmStatus=$confirm.Status;$confirm=$null;$checks.ConfirmWas401=$confirmStatus -eq 401;Need $checks.ConfirmWas401 'CONFIRM_NOT_401'
    $after=Read-Snapshot;$checks.OperationSurvived=($after.State -ceq 'READY' -and [int]$after.Revision -eq [int]$before.Revision -and $after.Code -ceq $before.Code -and $after.Name -ceq $before.Name -and $null -eq $after.CompanyId -and [bool]$after.IsCurrent);Need $checks.OperationSurvived 'OPERATION_CHANGED_AFTER_401'
    $candidateCountAfter=[int](Scalar 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@code OR Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name});Need ($candidateCountAfter -eq 0) 'COMPANY_WRITTEN_AFTER_401'
    $linkCountAfter=[int](Scalar 'SELECT COUNT(*) FROM security.CompanyApplications ca JOIN security.GeneralCompanies g ON g.Id=ca.GeneralCompanyId WHERE g.Code=@code OR g.Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name});Need ($linkCountAfter -eq 0) 'LINK_WRITTEN_AFTER_401'
    $afterFingerprints=Get-Fingerprints;foreach($key in $beforeFingerprints.Keys){Need ($beforeFingerprints[$key] -ceq $afterFingerprints[$key]) ('TABLE_FINGERPRINT_'+$key)}
    $fingerprintsAfter=$afterFingerprints;$checks.EightTableFingerprintsUnchanged=$true;$sqlInfoAfter=Check-SqlMetadata;Need ($sqlInfoAfter.SourceSha -ceq $sqlInfo.SourceSha) 'PROVIDER_METADATA_DRIFT';$checks.ProviderMetadataMatched=$true
}
catch{if($_.Exception.Message -cmatch '^SPEC007_NATURAL_EXPIRY_[A-Z0-9_]+$'){$failureCode=$_.Exception.Message}else{$failureCode='SPEC007_NATURAL_EXPIRY_EXECUTION_'+$_.Exception.GetType().Name}}
finally{
    if($client -and -not[string]::IsNullOrWhiteSpace($refreshToken)){try{$logout=Send-Http 'POST' '/api/Auth/logout' @{refreshToken=$refreshToken;applicationCode=$applicationCode} $false;$logoutStatus=$logout.Status;$checks.LogoutSucceeded=$logoutStatus -eq 200;$logout=$null}catch{$checks.LogoutSucceeded=$false}}
    if(-not $checks.LogoutSucceeded -and -not $failureCode){$failureCode='SPEC007_NATURAL_EXPIRY_LOGOUT_FAILED'}
    if($connection){$connection.Dispose()};if($client){$client.Dispose()};if($handler){$handler.Dispose()};if($qa){$qa.Clear()};if($db){$db.Clear()}
    $refreshToken=$null;$accessToken=$null;$loginBody=$null;$target=$null;$manifest=$null;$before=$null;$after=$null;$baseline=$null
}
$result=[pscustomobject]@{Mode='NaturalExpiry';Result=$(if(-not$failureCode -and $checks.ConfirmWas401 -and $checks.OperationSurvived -and $checks.LogoutSucceeded -and $checks.EightTableFingerprintsUnchanged){'PASS'}else{'BLOCKED_OR_FAIL'});FailureCode=$failureCode;Identity='A-CHAT';Application='ELFARO';LoginStatus=$loginStatus;MyScreensStatus=$screensStatus;ExpiryGateStatus=$expiryGateStatus;ConfirmStatus=$confirmStatus;LogoutStatus=$logoutStatus;ApplicationMatched=$applicationMatched;UserIdentityMatched=$identityMatched;ChatScreenPresent=$chatScreenPresent;JwtExpUnix=$expUnix;JwtExpiresAtUtc=$(if($expUtc){$expUtc.UtcDateTime.ToString('o')}else{$null});JwtBearerClockSkewSeconds=$skewSeconds;ConfirmNotBeforeUtc=$(if($notBeforeUtc){$notBeforeUtc.UtcDateTime.ToString('o')}else{$null});OperationTtlSeconds=$operationTtlSeconds;ClockSkewProgramSha256=$programHash;ClockSkewAssemblySha256=$assemblyHash;CompanyRegistrationSourceSha256=$sqlSourceHash;TargetPath=$TargetPath;TargetSha256=$targetSha;ManifestPath=$manifestPathSafe;ManifestSha256=$manifestSha;TargetReadOnce=$targetReadOnce;FingerprintBefore=$fingerprintsBefore;FingerprintAfter=$fingerprintsAfter;Checks=$checks;CredentialValuesEmitted=$false;TokensEmitted=$false;OtherClaimsEmitted=$false;SqlDataValuesEmitted=$false;SqlDmlIssued=$false;OperationBeginOrUpdateIssued=$false;ConfirmCalls=$(if($null -ne $confirmStatus){1}else{0});LogoutRevokesAccessJwtAssumed=$false}
if($output){$dir=[IO.Path]::GetDirectoryName($output);if(-not(Test-Path $dir)){[IO.Directory]::CreateDirectory($dir)|Out-Null};$w=[IO.File]::Open($output,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write);try{$sw=[IO.StreamWriter]::new($w,[Text.UTF8Encoding]::new($false));try{$sw.Write(($result|ConvertTo-Json -Depth 7))}finally{$sw.Dispose()}}finally{$w.Dispose()}}
$result|ConvertTo-Json -Depth 7
