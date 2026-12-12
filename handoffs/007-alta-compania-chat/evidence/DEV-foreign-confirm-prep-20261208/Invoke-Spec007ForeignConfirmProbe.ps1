[CmdletBinding()]
param(
 [Parameter(Mandatory)][ValidateSet('ForeignConfirm','SyntheticSelfTest')][string]$Mode,
 [Guid]$ConversationId=[Guid]::Empty,[Guid]$ViewId=[Guid]::Empty,[Guid]$OperationId=[Guid]::Empty,
 [int]$Revision=0,[string]$OutputPath
)

# Solo pruebas: proxy fijo, cuenta A-CHAT existente y operación propia del manifiesto fijo.
# No ejecutar durante clicks de UI; requiere handoff exclusivo de Coordinator a Tester.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
Add-Type -AssemblyName System.Net.Http
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence=[IO.Path]::GetFullPath((Join-Path $repo 'handoffs\007-alta-compania-chat\evidence'))
$manifestPath=Join-Path $evidence 'TEST-live-ui-20261208\fixture-manifest.json'
$expectedRun=[Guid]'3963e288-3a36-4d54-af3a-fc176879ec39'
$historicalView=[Guid]'0ff8bb14-018c-4a2c-a756-7d15f0dfc53e'
$historicalOperation=[Guid]'e03f6e71-7cd5-44e6-88ac-6696ca38c85f'
$server='127.0.0.1,11433';$database='MarVirtualDb_Dev';$login='marvirtual_dev'
$setSql='SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;'
$connection=$null;$client=$null;$handler=$null;$qa=$null;$requester=$null;$requesterId=[Guid]::Empty;$db=$null;$refresh=$null;$access=$null;$destination=$null;$failure=$null
$manifest=$null;$manifestHash=$null;$before=$null;$baseline=$null;$actor=[Guid]::Empty;$app=[Guid]::Empty
$trace=[Collections.Generic.List[object]]::new()
$checks=[ordered]@{TargetMatched=$false;SetOptionsMatched=$false;MetadataMatched=$false;ActorAndApplicationMatched=$false;OwnershipMatched=$false;RequesterIdentityMatched=$false;RequesterDistinctFromOwner=$false;MyScreensZero=$false;ManifestMatched=$false;ManifestUnchanged=$false;PreconditionMatched=$false;ForeignStepUnchanged=$false;AnonymousUnauthorized=$false;OperationUnchanged=$false;HistoricalCompanyAbsent=$false;CandidateCountExpected=$false;CandidateHasZeroLinks=$false;ResultLinkedToCandidate=$false;CompanyCatalogUnchanged=$false;CompanyApplicationsUnchanged=$false;AccessFingerprintsUnchanged=$false;LogoutAttempted=$false;LogoutSucceeded=$false}

function Require([bool]$Condition,[string]$Code){if(-not $Condition){throw ('SPEC007_FOREIGN_PROBE_'+$Code)}}
function Resolve-ProbeOutput([string]$Path){
 Require (-not[string]::IsNullOrWhiteSpace($Path)) 'OUTPUT_REQUIRED'
 $proposed=[IO.Path]::GetFullPath((Join-Path $repo $Path))
 Require ($proposed.StartsWith($evidence+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase) -and [IO.Path]::GetExtension($proposed) -ceq '.json') 'OUTPUT_SCOPE'
 Require (-not(Test-Path -LiteralPath $proposed)) 'OUTPUT_ALREADY_EXISTS'
 return $proposed
}
function Read-Section([IO.TextReader]$Reader,[string]$Header,[string[]]$Keys){
 $active=$false;$found=$false;$values=@{}
 while(($line=$Reader.ReadLine()) -ne $null){$text=$line.Trim();if($text.StartsWith('#')){if($active){break};if($text -ceq $Header){$active=$true;$found=$true};continue};if(-not $active){continue};$m=[regex]::Match($text,'^([^=]+)=(.*)$');if(-not $m.Success){continue};$key=$m.Groups[1].Value.Trim();if($key -cnotin $Keys){continue};Require (-not $values.ContainsKey($key)) 'SECRET_DUPLICATE_FIELD';$value=$m.Groups[2].Value.Trim();if($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))){$value=$value.Substring(1,$value.Length-2)};$values[$key]=$value}
 Require $found 'SECRET_SECTION_MISSING';foreach($key in $Keys){Require ($values.ContainsKey($key) -and -not[string]::IsNullOrWhiteSpace([string]$values[$key])) 'SECRET_FIELD_MISSING'};return $values
}
function Read-Authorized([string]$Header,[string[]]$Keys){$path=Join-Path $repo '.secrets\Credenciales.env';Require (Test-Path -LiteralPath $path -PathType Leaf) 'SECRET_READER_UNAVAILABLE';$reader=[IO.File]::OpenText($path);try{return Read-Section $reader $Header $Keys}finally{$reader.Dispose()}}
function Query([string]$Sql,[hashtable]$Parameters=@{}){$q=$connection.CreateCommand();$q.CommandText=$Sql;$q.CommandTimeout=15;foreach($key in $Parameters.Keys){$null=$q.Parameters.AddWithValue($key,$Parameters[$key])};return $q}
function Scalar([string]$Sql,[hashtable]$Parameters=@{}){$q=Query $Sql $Parameters;try{return $q.ExecuteScalar()}finally{$q.Dispose()}}
function One-Guid([string]$Sql,[hashtable]$Parameters){$q=Query $Sql $Parameters;$ids=[Collections.Generic.List[Guid]]::new();try{$r=$q.ExecuteReader();try{while($r.Read()){$ids.Add($r.GetGuid(0))}}finally{$r.Close()}}finally{$q.Dispose()};Require ($ids.Count -eq 1 -and $ids[0] -ne [Guid]::Empty) 'IDENTITY_NOT_UNIQUE';return $ids[0]}
function Validate-Manifest([object]$Value,[Guid]$Actor,[Guid]$Application){
 Require ($Value.SchemaVersion -eq 1 -and $Value.Spec -ceq '007' -and [Guid]$Value.RunId -eq $expectedRun -and $Value.State -ceq 'LOADED') 'MANIFEST_VERSION_RUN_OR_STATE'
 Require ($Value.Target -ceq 'Dev' -and $Value.Server -ceq $server -and $Value.Database -ceq $database) 'MANIFEST_TARGET'
 Require ([Guid]$Value.Identity.OperatorUserId -eq $Actor -and [Guid]$Value.Identity.OperatorApplicationId -eq $Application -and [Guid]$Value.Identity.ConversationId -eq $ConversationId) 'MANIFEST_IDENTITY'
 $tag=$expectedRun.ToString('N');Require ($Value.Candidate.Code -ceq ('S007_'+$tag+'_NEW') -and $Value.Candidate.Name -ceq ('SPEC007 '+$tag+' New company')) 'MANIFEST_CANDIDATE'
 Require (@($Value.Views|Where-Object{[Guid]$_ -eq $ViewId}).Count -eq 1 -and @($Value.Operations|Where-Object{[Guid]$_ -eq $OperationId}).Count -eq 1) 'FLOW_NOT_TRACKED_IN_MANIFEST'
 Require (-not[string]::IsNullOrWhiteSpace([string]$Value.Candidate.Id) -and [Guid]$Value.Candidate.Id -ne [Guid]::Empty) 'COMMITTED_CANDIDATE_NOT_VERIFIED_IN_MANIFEST'
}
function Get-Snapshot {
 $q=Query @'
SELECT o.State,o.Revision,o.Code,o.Name,o.CompanyId,o.ResultCode,o.ResultName,o.CodeErrorCode,o.NameErrorCode,o.ExpiresAtUtc,o.CreatedAtUtc,o.UpdatedAtUtc,v.IsCurrent,
 CONVERT(bit,CASE WHEN o.ExpiresAtUtc>SYSUTCDATETIME() THEN 1 ELSE 0 END) AS NotExpired
FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=v.ConversationId
WHERE o.OperationId=@operation AND v.ViewId=@view AND v.ConversationId=@conversation
 AND v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND c.OwnerUserId=@actor AND c.OwnerApplicationId=@app;
'@ @{'@operation'=$OperationId;'@view'=$ViewId;'@conversation'=$ConversationId;'@actor'=$actor;'@app'=$app}
 try{$r=$q.ExecuteReader();try{Require ($r.Read()) 'FLOW_NOT_OWNED';$row=@{};for($i=0;$i -lt $r.FieldCount;$i++){$row[$r.GetName($i)]=if($r.IsDBNull($i)){$null}else{$r.GetValue($i)}};Require (-not $r.Read()) 'FLOW_NOT_UNIQUE';return [pscustomobject]$row}finally{$r.Close()}}finally{$q.Dispose()}
}
function Assert-Precondition([object]$Snapshot,[object]$Fixture){
 $tag=$expectedRun.ToString('N')
 Require ($Snapshot.Code -ceq ('S007_'+$tag+'_HIST') -and $Snapshot.Name -ceq ('SPEC007 '+$tag+' History')) 'HISTORICAL_VALUES_NOT_EXACT'
 Require ($null -eq $Snapshot.CodeErrorCode -and $null -eq $Snapshot.NameErrorCode) 'CURRENT_FIELD_ERRORS'
 Require ($Snapshot.IsCurrent -eq $false -and $Snapshot.State -cin @('CAPTURING','READY','CANCELLED','EXPIRED') -and $null -eq $Snapshot.CompanyId -and $null -eq $Snapshot.ResultCode -and $null -eq $Snapshot.ResultName) 'HISTORICAL_VIEW_NOT_OBSOLETE_OR_ALREADY_COMMITTED'
 Require ($Revision -eq 2 -and [int]$Snapshot.Revision -eq 2) 'HISTORICAL_REVISION_NOT_TWO'
}
function Snapshot-Equal([object]$One,[object]$Two){foreach($key in @('State','Revision','Code','Name','CompanyId','ResultCode','ResultName','CodeErrorCode','NameErrorCode','ExpiresAtUtc','CreatedAtUtc','UpdatedAtUtc','IsCurrent')){if($One.$key -cne $Two.$key){return $false}};return $true}

# Columnas de autorización acreditadas por DDL oficial; nunca password/hash/salt/email.
$accessTables=@(
 @{Table='Users';Columns='Id,IsActive,IsDeleted,IsBlocked,EmailActivated,SalesActivationStatus,CompanyId';Types='uniqueidentifier,bit,bit,bit,bit,bit,int';Order='Id'},
 @{Table='Applications';Columns='Id,Code,Name,IsActive,CreatedAt';Types='uniqueidentifier,nvarchar,nvarchar,bit,datetime2';Order='Id'},
 @{Table='ApplicationUsers';Columns='ApplicationId,UserId,IsActive,JoinedAt';Types='uniqueidentifier,uniqueidentifier,bit,datetime2';Order='ApplicationId,UserId'},
 @{Table='Roles';Columns='Id,ApplicationId,Name,Description';Types='int,uniqueidentifier,nvarchar,nvarchar';Order='Id'},
 @{Table='UserRoles';Columns='ApplicationId,UserId,RoleId,AssignedAt';Types='uniqueidentifier,uniqueidentifier,int,datetime2';Order='ApplicationId,UserId,RoleId'},
 @{Table='RoleScreens';Columns='RoleId,ScreenId,GrantedAt';Types='int,int,datetime2';Order='RoleId,ScreenId'},
 @{Table='Screens';Columns='Id,ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt';Types='int,uniqueidentifier,nvarchar,nvarchar,nvarchar,bit,int,datetime2';Order='Id'},
 @{Table='CompanyApplications';Columns='GeneralCompanyId,ApplicationId,IsActive';Types='uniqueidentifier,uniqueidentifier,bit';Order='GeneralCompanyId,ApplicationId'}
)
function Assert-Metadata {
 foreach($t in $accessTables){$columns=$t.Columns.Split(',');$types=$t.Types.Split(',');for($i=0;$i -lt $columns.Length;$i++){$count=[int](Scalar 'SELECT COUNT(*) FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id WHERE c.object_id=OBJECT_ID(@table,N''U'') AND c.name=@column AND t.name=@type;' @{'@table'=('security.'+$t.Table);'@column'=$columns[$i];'@type'=$types[$i]});Require ($count -eq 1) ('METADATA_'+$t.Table.ToUpperInvariant()+'_'+$columns[$i].ToUpperInvariant())}}
 Require ([int](Scalar "SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationSchemaVersion WHERE VersionKey=N'v1' AND Signature=N'SPEC007-COMPANY-REGISTRATION-V1-20261207';") -eq 1) 'SCHEMA_VERSION'
 Require ([int](Scalar "SELECT CASE WHEN CHARINDEX(N'SPEC007/CHAT_COMPANY_REGISTRATION/1',OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P')))>0 THEN 1 ELSE 0 END;") -eq 1) 'SP_NOT_ACCREDITED'
}
function Hash-Projection([string]$Table,[string]$Columns,[string]$Order){$sql="DECLARE @j nvarchar(max)=(SELECT "+$Columns+" FROM security."+$Table+" ORDER BY "+$Order+" FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',COALESCE(@j,N'[]')),2);";return [string](Scalar $sql)}
function Get-Fingerprints {
 $parts=[Collections.Generic.List[string]]::new();foreach($t in $accessTables){$parts.Add((Hash-Projection $t.Table $t.Columns $t.Order))}
 $sha=[Security.Cryptography.SHA256]::Create();try{$accessHash=[BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes(($parts -join '|'))))}finally{$sha.Dispose()}
 return [pscustomobject]@{Access=$accessHash;Companies=(Hash-Projection 'GeneralCompanies' 'Id,Code,Name,IsActive,CreatedAt' 'Id');CompanyApplications=(Hash-Projection 'CompanyApplications' 'GeneralCompanyId,ApplicationId,IsActive' 'GeneralCompanyId,ApplicationId')}
}
function Candidate-Guard([object]$Snapshot){
 $q=Query 'SELECT Id,Code,Name,IsActive FROM security.GeneralCompanies WHERE Code=@code OR Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name}
 $count=0;try{$r=$q.ExecuteReader();try{while($r.Read()){$count++;Require ($r.GetString(1) -ceq $manifest.Candidate.Code -and $r.GetString(2) -ceq $manifest.Candidate.Name -and $r.GetBoolean(3)) 'CANDIDATE_CONTENT_DRIFT';Require ($r.GetGuid(0) -eq [Guid]$manifest.Candidate.Id) 'CANDIDATE_ID_DRIFT'}}finally{$r.Close()}}finally{$q.Dispose()}
 Require ($count -eq 1) 'CANDIDATE_COUNT'
 $linked=[int](Scalar 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE o.State=''COMMITTED'' AND o.CompanyId=@candidate AND o.ResultCode=@code AND o.ResultName=@name AND v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND v.ConversationId=@conversation AND o.OperationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@operations));' @{'@candidate'=[Guid]$manifest.Candidate.Id;'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name;'@actor'=$actor;'@app'=$app;'@conversation'=$ConversationId;'@operations'=(ConvertTo-Json -InputObject @($manifest.Operations) -Compress)}) -eq 1
 Require $linked 'ORIGINAL_RESULT_NOT_CANDIDATE'
 $tag=$expectedRun.ToString('N');$historicalCount=[int](Scalar 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@code OR Name=@name;' @{'@code'=('S007_'+$tag+'_HIST');'@name'=('SPEC007 '+$tag+' History')});Require ($historicalCount -eq 0) 'HISTORICAL_COMPANY_CREATED'
 $links=[int](Scalar 'SELECT COUNT(*) FROM security.CompanyApplications ca JOIN security.GeneralCompanies g ON g.Id=ca.GeneralCompanyId WHERE g.Code=@code OR g.Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name});Require ($links -eq 0) 'CANDIDATE_HAS_ASSIGNMENTS'
 return [pscustomobject]@{CountExpected=$true;ZeroLinks=$true;ResultLinked=$linked;HistoricalAbsent=$true}
}
function Send-Json([string]$Route,[object]$Body,[bool]$Authenticated=$true){
 Require ($Route -cin @('/api/Auth/login','/api/Auth/logout','/api/RAG-MarVirtual/company-registration/v1/confirm')) 'HTTP_ROUTE_DENIED'
 $request=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::Post,$Route);$response=$null
 try{$json=$Body|ConvertTo-Json -Depth 10 -Compress;$request.Content=[Net.Http.StringContent]::new($json,[Text.Encoding]::UTF8,'application/json');$json=$null;if($Authenticated){$request.Headers.Authorization=[Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer',$access)};$response=$client.SendAsync($request).GetAwaiter().GetResult();$content=$response.Content.ReadAsStringAsync().GetAwaiter().GetResult();$parsed=$null;if(-not[string]::IsNullOrWhiteSpace($content)){try{$parsed=$content|ConvertFrom-Json}catch{}};return [pscustomobject]@{Status=[int]$response.StatusCode;Body=$parsed}}finally{if($response){$response.Dispose()};$request.Dispose()}
}
function Check-Response([string]$Label,[object]$Response,[int]$Status,[string]$Code){
 $actualCode=if($Response.Body -and $Response.Body.code -cin @('CHAT_ACCESS_DENIED','INVALID_SESSION')){[string]$Response.Body.code}else{$null}
 $trace.Add([pscustomobject]@{Step=$Label;Status=$Response.Status;ExpectedStatus=$Status;Code=$actualCode;StatusMatched=($Response.Status -eq $Status);CodeMatched=([string]::IsNullOrEmpty($Code) -or $actualCode -ceq $Code)})
 Require ($Response.Status -eq $Status) ('HTTP_'+$Label+'_STATUS');if($Code){Require ($actualCode -ceq $Code) ('HTTP_'+$Label+'_CODE')}
}
function Send-MyScreens {
 $request=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::Get,'/api/Auth/my-screens');$response=$null
 try{$request.Headers.Authorization=[Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer',$access);$response=$client.SendAsync($request).GetAwaiter().GetResult();$text=$response.Content.ReadAsStringAsync().GetAwaiter().GetResult();$body=$null;if(-not[string]::IsNullOrWhiteSpace($text)){try{$body=$text|ConvertFrom-Json}catch{}};return [pscustomobject]@{Status=[int]$response.StatusCode;Body=$body}}finally{if($response){$response.Dispose()};$request.Dispose()}
}

if($Mode -eq 'SyntheticSelfTest'){
 $fake="# Usuario ADMIN portal FARO (QA)`nuserName=synthetic`npassword=synthetic-password`napplicationCode=ELFARO`n#DB development`nuserName=marvirtual_dev`npassword=synthetic-db-password`n# not allowed`npassword=ignored"
 $reader=[IO.StringReader]::new($fake);try{$a=Read-Section $reader '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode');Require ($a.Count -eq 3 -and $a.applicationCode -ceq 'ELFARO') 'SELFTEST_READER';$a.Clear()}finally{$reader.Dispose()}
 $oldMode=$Mode;$oldRevision=$Revision;$tag=$expectedRun.ToString('N');$fixture=[pscustomobject]@{Candidate=[pscustomobject]@{Code='S007_'+$tag+'_NEW';Name='SPEC007 '+$tag+' New company'}}
 $s=[pscustomobject]@{State='EXPIRED';Revision=2;Code='S007_'+$tag+'_HIST';Name='SPEC007 '+$tag+' History';CompanyId=$null;ResultCode=$null;ResultName=$null;CodeErrorCode=$null;NameErrorCode=$null;IsCurrent=$false;NotExpired=$false;ExpiresAtUtc='synthetic';CreatedAtUtc='synthetic';UpdatedAtUtc='synthetic'}
 $Mode='ForeignConfirm';$Revision=2;foreach($state in @('EXPIRED','READY','CANCELLED','CAPTURING')){$s.State=$state;Assert-Precondition $s $fixture}
 $s.IsCurrent=$true;$rejected=$false;try{Assert-Precondition $s $fixture}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_FOREIGN_PROBE_HISTORICAL_VIEW_NOT_OBSOLETE_OR_ALREADY_COMMITTED'};Require $rejected 'SELFTEST_CURRENT_VIEW_NOT_REFUSED';$s.IsCurrent=$false
 $s.State='COMMITTED';$rejected=$false;try{Assert-Precondition $s $fixture}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_FOREIGN_PROBE_HISTORICAL_VIEW_NOT_OBSOLETE_OR_ALREADY_COMMITTED'};Require $rejected 'SELFTEST_COMMITTED_NOT_REFUSED';$s.State='EXPIRED'
 $Revision=3;$rejected=$false;try{Assert-Precondition $s $fixture}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_FOREIGN_PROBE_HISTORICAL_REVISION_NOT_TWO'};Require $rejected 'SELFTEST_REVISION_NOT_REFUSED';$Revision=2
 $same=$s|ConvertTo-Json|ConvertFrom-Json;Require (Snapshot-Equal $s $same) 'SELFTEST_SNAPSHOT';$same.UpdatedAtUtc='changed';Require (-not(Snapshot-Equal $s $same)) 'SELFTEST_TIMESTAMP_DRIFT'
 Check-Response 'SYNTHETIC_FOREIGN' ([pscustomobject]@{Status=403;Body=$null}) 403 ''
 Check-Response 'SYNTHETIC_ANONYMOUS' ([pscustomobject]@{Status=401;Body=$null}) 401 ''
 $r=[IO.StringReader]::new("# Usuario ADMIN portal FARO (QA)`nuserName=owner`npassword=not-selected`n# Usuario SIN ACCEOS portal FARO (QA)`nuserName=requester`npassword=synthetic-password`napplicationCode=ELFARO`n# other`npassword=ignored");try{$v=Read-Section $r '# Usuario SIN ACCEOS portal FARO (QA)' @('userName','password','applicationCode');Require ($v.userName -ceq 'requester' -and $v.Count -eq 3) 'SELFTEST_REQUESTER_EXACT_HEADER';$v.Clear()}finally{$r.Dispose()}
 $rejected=$false;try{$null=Resolve-ProbeOutput '../probe-should-not-be-written.json'}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_FOREIGN_PROBE_OUTPUT_SCOPE'};Require $rejected 'SELFTEST_OUTPUT_SCOPE_GUARD'
 $Mode=$oldMode;$Revision=$oldRevision
 [pscustomobject]@{Mode='SyntheticSelfTest';Result='PASS';PowerShellVersion=$PSVersionTable.PSVersion.ToString();SecretRead=$false;SqlOpened=$false;ApiCalled=$false;CredentialsEmitted=$false}|ConvertTo-Json -Compress;return
}

try{
 Require ($ConversationId -ne [Guid]::Empty -and $ViewId -ne [Guid]::Empty -and $OperationId -ne [Guid]::Empty -and $Revision -gt 0) 'PUBLIC_FLOW_AND_REVISION_REQUIRED'
 Require ($ViewId -eq $historicalView -and $OperationId -eq $historicalOperation -and $Revision -eq 2) 'FIXED_HISTORICAL_FLOW_REQUIRED'
 $destination=Resolve-ProbeOutput $OutputPath
 Require (Test-Path -LiteralPath $manifestPath -PathType Leaf) 'MANIFEST_NOT_FOUND';$manifestHash=(Get-FileHash -LiteralPath $manifestPath -Algorithm SHA256).Hash;$manifest=[IO.File]::ReadAllText($manifestPath)|ConvertFrom-Json
 $qa=Read-Authorized '# Usuario ADMIN portal FARO (QA)' @('userName');$requester=Read-Authorized '# Usuario SIN ACCEOS portal FARO (QA)' @('userName','password','applicationCode');$db=Read-Authorized '#DB development' @('userName','password')
 Require ($requester.applicationCode -ceq 'ELFARO' -and $db.userName -ceq $login) 'SECRET_APPLICATION_OR_SQL_PRINCIPAL'
 $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new();$builder['Data Source']=$server;$builder['Initial Catalog']=$database;$builder['User ID']=$login;$builder['Password']=$db.password;$builder['Pooling']=$false;$builder['Connect Timeout']=10;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='Faro_SPEC007_ForeignProbe_ReadOnly'
 $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$builder.Clear();$connection.Open();$q=Query $setSql;try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()}
 Require (([string](Scalar 'SELECT DB_NAME();')) -ceq $database -and ([string](Scalar 'SELECT ORIGINAL_LOGIN();')) -ceq $login) 'TARGET';$checks.TargetMatched=$true
 foreach($option in @('ANSI_NULLS','ANSI_PADDING','ANSI_WARNINGS','ARITHABORT','CONCAT_NULL_YIELDS_NULL','QUOTED_IDENTIFIER','NUMERIC_ROUNDABORT')){$expected=if($option -eq 'NUMERIC_ROUNDABORT'){0}else{1};Require ([int](Scalar ("SELECT CONVERT(int,SESSIONPROPERTY('"+$option+"'));")) -eq $expected) 'SET_OPTIONS'};$checks.SetOptionsMatched=$true
 Assert-Metadata;$checks.MetadataMatched=$true
 $actor=One-Guid 'SELECT Id FROM security.Users WHERE UserName=@name OR Email=@name;' @{'@name'=[string]$qa.userName};$app=One-Guid "SELECT Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;" @{}
 $requesterId=One-Guid 'SELECT Id FROM security.Users WHERE UserName=@name OR Email=@name;' @{'@name'=[string]$requester.userName};Require ($requesterId -ne $actor) 'REQUESTER_IS_OWNER';$checks.RequesterDistinctFromOwner=$true
 $q=Query 'EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId=@actor,@OperatorApplicationId=@app;' @{'@actor'=$actor;'@app'=$app};try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()};$checks.ActorAndApplicationMatched=$true
 Validate-Manifest $manifest $actor $app;$checks.ManifestMatched=$true;$before=Get-Snapshot;$checks.OwnershipMatched=$true;Assert-Precondition $before $manifest;$null=Candidate-Guard $before;$checks.PreconditionMatched=$true;$baseline=Get-Fingerprints
 $handler=[Net.Http.HttpClientHandler]::new();$handler.AllowAutoRedirect=$false;$handler.UseCookies=$false;$handler.UseProxy=$false;$client=[Net.Http.HttpClient]::new($handler);$client.BaseAddress=[Uri]'http://localhost:4200';$client.Timeout=[TimeSpan]::FromSeconds(25)
 $auth=Send-Json '/api/Auth/login' @{userName=$requester.userName;password=$requester.password;applicationCode='ELFARO'} $false
 $trace.Add([pscustomobject]@{Step='LOGIN';Status=$auth.Status;ExpectedStatus=200;StatusMatched=($auth.Status -eq 200)})
 if($auth.Body){$refresh=[string]$auth.Body.refreshToken;$access=[string]$auth.Body.accessToken}
 Require ($auth.Status -eq 200 -and -not[string]::IsNullOrWhiteSpace($refresh) -and -not[string]::IsNullOrWhiteSpace($access) -and $auth.Body.applicationCode -ceq 'ELFARO' -and [Guid]$auth.Body.user.id -eq $requesterId) 'NORMAL_LOGIN_IDENTITY';$checks.RequesterIdentityMatched=$true
 $auth=$null;$qa.Clear();$qa=$null;$requester.Clear();$requester=$null
 $screens=Send-MyScreens;$trace.Add([pscustomobject]@{Step='MY_SCREENS';Status=$screens.Status;ExpectedStatus=200;StatusMatched=($screens.Status -eq 200)})
 Require ($screens.Status -eq 200 -and [Guid]$screens.Body.userId -eq $requesterId -and [Guid]$screens.Body.applicationId -eq $app -and $screens.Body.screens -is [Array] -and $screens.Body.screens.Count -eq 0) 'MY_SCREENS_NOT_ZERO_OR_IDENTITY_MISMATCH';$checks.MyScreensZero=$true;$screens=$null
 $now=Get-Snapshot;Require (Snapshot-Equal $before $now) 'CONCURRENT_OPERATION_CHANGE';Assert-Precondition $now $manifest;$null=Candidate-Guard $now
 $body=@{conversationId=$ConversationId;viewId=$ViewId;operationId=$OperationId;revision=$Revision}
 $response=Send-Json '/api/RAG-MarVirtual/company-registration/v1/confirm' $body;Check-Response 'FOREIGN_CONFIRM' $response 403 ''
 $intermediate=Get-Snapshot;Require (Snapshot-Equal $before $intermediate) 'HISTORICAL_STEP_CHANGED_OPERATION';$null=Candidate-Guard $intermediate;$intermediateHash=Get-Fingerprints
 Require ($intermediateHash.Companies -ceq $baseline.Companies -and $intermediateHash.CompanyApplications -ceq $baseline.CompanyApplications -and $intermediateHash.Access -ceq $baseline.Access) 'FOREIGN_STEP_CHANGED_DATA';$checks.ForeignStepUnchanged=$true
 $response=Send-Json '/api/RAG-MarVirtual/company-registration/v1/confirm' $body $false;Check-Response 'ANONYMOUS_CONFIRM' $response 401 '';$checks.AnonymousUnauthorized=$true
 $response=$null
}catch{
 $ex=$_.Exception;while($ex -and -not($ex -is [Data.SqlClient.SqlException])){$ex=$ex.InnerException}
 $failure=if($ex){'SPEC007_FOREIGN_PROBE_SQL_'+$ex.Number}elseif($_.Exception.Message -cmatch '^SPEC007_FOREIGN_PROBE_[A-Z0-9_]+$'){$_.Exception.Message}else{'SPEC007_FOREIGN_PROBE_EXECUTION_'+$_.Exception.GetType().Name}
}finally{
 if($connection -and $before -and $baseline){try{$after=Get-Snapshot;$checks.OperationUnchanged=Snapshot-Equal $before $after;$candidate=Candidate-Guard $after;$checks.CandidateCountExpected=$candidate.CountExpected;$checks.CandidateHasZeroLinks=$candidate.ZeroLinks;$checks.ResultLinkedToCandidate=$candidate.ResultLinked;$checks.HistoricalCompanyAbsent=$candidate.HistoricalAbsent;Assert-Metadata;$afterHash=Get-Fingerprints;$checks.CompanyCatalogUnchanged=$afterHash.Companies -ceq $baseline.Companies;$checks.CompanyApplicationsUnchanged=$afterHash.CompanyApplications -ceq $baseline.CompanyApplications;$checks.AccessFingerprintsUnchanged=$afterHash.Access -ceq $baseline.Access;$checks.ManifestUnchanged=(Get-FileHash -LiteralPath $manifestPath -Algorithm SHA256).Hash -ceq $manifestHash;foreach($key in @('ManifestUnchanged','OperationUnchanged','HistoricalCompanyAbsent','CandidateCountExpected','CandidateHasZeroLinks','ResultLinkedToCandidate','CompanyCatalogUnchanged','CompanyApplicationsUnchanged','AccessFingerprintsUnchanged')){Require $checks[$key] ('POSTCONDITION_'+$key.ToUpperInvariant())}}catch{if(-not $failure){$failure='SPEC007_FOREIGN_PROBE_POSTCONDITION_FAILED'}}}
 if($client -and -not[string]::IsNullOrWhiteSpace($refresh)){$checks.LogoutAttempted=$true;try{$logout=Send-Json '/api/Auth/logout' @{refreshToken=$refresh;applicationCode='ELFARO'} $false;$checks.LogoutSucceeded=$logout.Status -eq 200;$trace.Add([pscustomobject]@{Step='LOGOUT';Status=$logout.Status;ExpectedStatus=200;StatusMatched=$checks.LogoutSucceeded});if(-not $checks.LogoutSucceeded -and -not $failure){$failure='SPEC007_FOREIGN_PROBE_LOGOUT_FAILED'}}catch{if(-not $failure){$failure='SPEC007_FOREIGN_PROBE_LOGOUT_FAILED'}}}
 if($client){$client.Dispose()};if($handler){$handler.Dispose()};if($connection){$connection.Dispose()};if($qa){$qa.Clear()};if($requester){$requester.Clear()};if($db){$db.Clear()};$refresh=$null;$access=$null;$auth=$null;$body=$null;$response=$null;$manifest=$null;$before=$null;$after=$null;$baseline=$null;$afterHash=$null;$requesterId=$null
}
$result=[pscustomobject]@{Mode=$Mode;Identity='A-SIN-CHAT';OwnerIdentity='A-CHAT';RecordedAt=[DateTimeOffset]::Now.ToString('o');TimeZone='America/Mexico_City';Result=$(if($failure){'FAIL'}else{'PASS'});FailureCode=$failure;Checks=$checks;Http=$trace.ToArray();CredentialValuesEmitted=$false;PrivateIdentifiersEmitted=$false;BodiesEmitted=$false;SqlDmlExecuted=$false;LoginAndLogoutAreNormalSessionOperations=$true}
if($destination -and -not(Test-Path -LiteralPath $destination)){[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination))|Out-Null;$stream=[IO.File]::Open($destination,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write);try{$writer=[IO.StreamWriter]::new($stream,[Text.UTF8Encoding]::new($false));try{$writer.Write(($result|ConvertTo-Json -Depth 8))}finally{$writer.Dispose()}}finally{$stream.Dispose()}}
$result|ConvertTo-Json -Depth 8
if($failure){throw $failure}
