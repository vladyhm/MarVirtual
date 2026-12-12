[CmdletBinding()]
param(
 [Parameter(Mandatory)][ValidateSet('StaleConfirm','ForbiddenPayloads','CommittedReplay','SyntheticSelfTest')][string]$Mode,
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
$server='127.0.0.1,11433';$database='MarVirtualDb_Dev';$login='marvirtual_dev'
$setSql='SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;'
$connection=$null;$client=$null;$handler=$null;$qa=$null;$db=$null;$refresh=$null;$access=$null;$destination=$null;$failure=$null
$manifest=$null;$manifestHash=$null;$before=$null;$baseline=$null;$actor=[Guid]::Empty;$app=[Guid]::Empty
$trace=[Collections.Generic.List[object]]::new()
$checks=[ordered]@{TargetMatched=$false;SetOptionsMatched=$false;MetadataMatched=$false;ActorAndApplicationMatched=$false;OwnershipMatched=$false;ManifestMatched=$false;ManifestUnchanged=$false;PreconditionMatched=$false;OperationUnchanged=$false;CandidateCountExpected=$false;CandidateHasZeroLinks=$false;ResultLinkedToCandidate=$false;CompanyCatalogUnchanged=$false;CompanyApplicationsUnchanged=$false;AccessFingerprintsUnchanged=$false;LogoutAttempted=$false;LogoutSucceeded=$false}

function Require([bool]$Condition,[string]$Code){if(-not $Condition){throw ('SPEC007_OWNED_PROBE_'+$Code)}}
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
 if($Mode -eq 'CommittedReplay'){Require (-not[string]::IsNullOrWhiteSpace([string]$Value.Candidate.Id) -and [Guid]$Value.Candidate.Id -ne [Guid]::Empty) 'COMMITTED_CANDIDATE_NOT_VERIFIED_IN_MANIFEST'}
}
function Get-Snapshot {
 $q=Query @'
SELECT o.State,o.Revision,o.Code,o.Name,o.CompanyId,o.ResultCode,o.ResultName,o.CodeErrorCode,o.NameErrorCode,v.IsCurrent,
 CONVERT(bit,CASE WHEN o.ExpiresAtUtc>SYSUTCDATETIME() THEN 1 ELSE 0 END) AS NotExpired
FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=v.ConversationId
WHERE o.OperationId=@operation AND v.ViewId=@view AND v.ConversationId=@conversation
 AND v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND c.OwnerUserId=@actor AND c.OwnerApplicationId=@app;
'@ @{'@operation'=$OperationId;'@view'=$ViewId;'@conversation'=$ConversationId;'@actor'=$actor;'@app'=$app}
 try{$r=$q.ExecuteReader();try{Require ($r.Read()) 'FLOW_NOT_OWNED';$row=@{};for($i=0;$i -lt $r.FieldCount;$i++){$row[$r.GetName($i)]=if($r.IsDBNull($i)){$null}else{$r.GetValue($i)}};Require (-not $r.Read()) 'FLOW_NOT_UNIQUE';return [pscustomobject]$row}finally{$r.Close()}}finally{$q.Dispose()}
}
function Assert-Precondition([object]$Snapshot,[object]$Fixture){
 Require ($Snapshot.Code -ceq $Fixture.Candidate.Code -and $Snapshot.Name -ceq $Fixture.Candidate.Name) 'CURRENT_VALUES_NOT_CANDIDATE'
 Require ($null -eq $Snapshot.CodeErrorCode -and $null -eq $Snapshot.NameErrorCode) 'CURRENT_FIELD_ERRORS'
 if($Mode -eq 'CommittedReplay'){Require ($Snapshot.State -ceq 'COMMITTED' -and $null -ne $Snapshot.CompanyId -and $Snapshot.ResultCode -ceq $Fixture.Candidate.Code -and $Snapshot.ResultName -ceq $Fixture.Candidate.Name -and $Revision -eq [int]$Snapshot.Revision) 'COMMITTED_PRECONDITION'}
 else{Require ($Snapshot.State -ceq 'READY' -and $Snapshot.IsCurrent -eq $true -and $Snapshot.NotExpired -eq $true -and $null -eq $Snapshot.CompanyId) 'READY_PRECONDITION';if($Mode -eq 'StaleConfirm'){Require ($Revision -gt 0 -and $Revision -lt [int]$Snapshot.Revision) 'REVISION_NOT_STALE'}else{Require ($Revision -eq [int]$Snapshot.Revision) 'REVISION_NOT_CURRENT'}}
}
function Snapshot-Equal([object]$One,[object]$Two){foreach($key in @('State','Revision','Code','Name','CompanyId','ResultCode','ResultName','CodeErrorCode','NameErrorCode','IsCurrent')){if($One.$key -cne $Two.$key){return $false}};return $true}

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
 $count=0;$linked=$false;try{$r=$q.ExecuteReader();try{while($r.Read()){$count++;Require ($r.GetString(1) -ceq $manifest.Candidate.Code -and $r.GetString(2) -ceq $manifest.Candidate.Name -and $r.GetBoolean(3)) 'CANDIDATE_CONTENT_DRIFT';$linked=$null -ne $Snapshot.CompanyId -and $r.GetGuid(0) -eq [Guid]$Snapshot.CompanyId;if($manifest.Candidate.Id){Require ($r.GetGuid(0) -eq [Guid]$manifest.Candidate.Id) 'CANDIDATE_ID_DRIFT'}}}finally{$r.Close()}}finally{$q.Dispose()}
 $expected=if($Mode -eq 'CommittedReplay'){1}else{0};Require ($count -eq $expected) 'CANDIDATE_COUNT';if($expected -eq 1){Require $linked 'RESULT_NOT_CANDIDATE'}
 $links=[int](Scalar 'SELECT COUNT(*) FROM security.CompanyApplications ca JOIN security.GeneralCompanies g ON g.Id=ca.GeneralCompanyId WHERE g.Code=@code OR g.Name=@name;' @{'@code'=[string]$manifest.Candidate.Code;'@name'=[string]$manifest.Candidate.Name});Require ($links -eq 0) 'CANDIDATE_HAS_ASSIGNMENTS'
 return [pscustomobject]@{CountExpected=$true;ZeroLinks=$true;ResultLinked=($expected -eq 1 -and $linked)}
}
function Send-Json([string]$Route,[object]$Body,[bool]$Authenticated=$true){
 Require ($Route -cin @('/api/Auth/login','/api/Auth/logout','/api/RAG-MarVirtual/company-registration/v1/confirm','/api/RAG-MarVirtual/company-registration/v1/reject')) 'HTTP_ROUTE_DENIED'
 $request=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::Post,$Route);$response=$null
 try{$json=$Body|ConvertTo-Json -Depth 10 -Compress;$request.Content=[Net.Http.StringContent]::new($json,[Text.Encoding]::UTF8,'application/json');$json=$null;if($Authenticated){$request.Headers.Authorization=[Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer',$access)};$response=$client.SendAsync($request).GetAwaiter().GetResult();$content=$response.Content.ReadAsStringAsync().GetAwaiter().GetResult();$parsed=$null;if(-not[string]::IsNullOrWhiteSpace($content)){try{$parsed=$content|ConvertFrom-Json}catch{}};return [pscustomobject]@{Status=[int]$response.StatusCode;Body=$parsed}}finally{if($response){$response.Dispose()};$request.Dispose()}
}
function Check-Response([string]$Label,[object]$Response,[int]$Status,[string]$Code){
 $actualCode=if($Response.Body -and $Response.Body.code -cin @('SUMMARY_STALE','INVALID_REQUEST','ALREADY_COMMITTED')){[string]$Response.Body.code}else{$null}
 $trace.Add([pscustomobject]@{Step=$Label;Status=$Response.Status;ExpectedStatus=$Status;Code=$actualCode;StatusMatched=($Response.Status -eq $Status);CodeMatched=([string]::IsNullOrEmpty($Code) -or $actualCode -ceq $Code)})
 Require ($Response.Status -eq $Status) ('HTTP_'+$Label+'_STATUS');if($Code){Require ($actualCode -ceq $Code) ('HTTP_'+$Label+'_CODE')}
}
function Assert-PublicReplay([object]$Value,[object]$Snapshot){Require ($Value.state -ceq 'COMMITTED' -and $Value.replayed -eq $true -and [Guid]$Value.conversationId -eq $ConversationId -and [Guid]$Value.viewId -eq $ViewId -and [Guid]$Value.operationId -eq $OperationId -and [int]$Value.revision -eq [int]$Snapshot.Revision -and $Value.code -ceq $manifest.Candidate.Code -and $Value.name -ceq $manifest.Candidate.Name) 'REPLAY_PUBLIC_RESULT'}

if($Mode -eq 'SyntheticSelfTest'){
 $fake="# Usuario ADMIN portal FARO (QA)`nuserName=synthetic`npassword=synthetic-password`napplicationCode=ELFARO`n#DB development`nuserName=marvirtual_dev`npassword=synthetic-db-password`n# not allowed`npassword=ignored"
 $reader=[IO.StringReader]::new($fake);try{$a=Read-Section $reader '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode');Require ($a.Count -eq 3 -and $a.applicationCode -ceq 'ELFARO') 'SELFTEST_READER';$a.Clear()}finally{$reader.Dispose()}
 $oldMode=$Mode;$oldRevision=$Revision;$tag=$expectedRun.ToString('N');$fixture=[pscustomobject]@{Candidate=[pscustomobject]@{Code='S007_'+$tag+'_NEW';Name='SPEC007 '+$tag+' New company'}}
 $s=[pscustomobject]@{State='READY';Revision=3;Code=$fixture.Candidate.Code;Name=$fixture.Candidate.Name;CompanyId=$null;ResultCode=$null;ResultName=$null;CodeErrorCode=$null;NameErrorCode=$null;IsCurrent=$true;NotExpired=$true}
 $Mode='StaleConfirm';$Revision=2;Assert-Precondition $s $fixture;$Revision=3;$rejected=$false;try{Assert-Precondition $s $fixture}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_OWNED_PROBE_REVISION_NOT_STALE'};Require $rejected 'SELFTEST_STALE_GUARD'
 $Mode='ForbiddenPayloads';Assert-Precondition $s $fixture;$s.Code='not-candidate';$rejected=$false;try{Assert-Precondition $s $fixture}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_OWNED_PROBE_CURRENT_VALUES_NOT_CANDIDATE'};Require $rejected 'SELFTEST_CANDIDATE_GUARD';$s.Code=$fixture.Candidate.Code
 $same=$s|ConvertTo-Json|ConvertFrom-Json;Require (Snapshot-Equal $s $same) 'SELFTEST_SNAPSHOT';$same.Revision=4;Require (-not(Snapshot-Equal $s $same)) 'SELFTEST_REVISION_DRIFT'
 Check-Response 'SYNTHETIC_STALE' ([pscustomobject]@{Status=409;Body=[pscustomobject]@{code='SUMMARY_STALE'}}) 409 'SUMMARY_STALE'
 Check-Response 'SYNTHETIC_FORBIDDEN' ([pscustomobject]@{Status=400;Body=[pscustomobject]@{code='INVALID_REQUEST'}}) 400 'INVALID_REQUEST'
 Check-Response 'SYNTHETIC_REJECT' ([pscustomobject]@{Status=409;Body=[pscustomobject]@{code='ALREADY_COMMITTED'}}) 409 'ALREADY_COMMITTED'
 $Mode='CommittedReplay';$s.State='COMMITTED';$s.CompanyId=[Guid]::NewGuid();$s.ResultCode=$s.Code;$s.ResultName=$s.Name;Assert-Precondition $s $fixture
 $s.State='READY';$rejected=$false;try{Assert-Precondition $s $fixture}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_OWNED_PROBE_COMMITTED_PRECONDITION'};Require $rejected 'SELFTEST_UNCOMMITTED_REPLAY_GUARD'
 $rejected=$false;try{$null=Resolve-ProbeOutput '../probe-should-not-be-written.json'}catch{$rejected=$_.Exception.Message -ceq 'SPEC007_OWNED_PROBE_OUTPUT_SCOPE'};Require $rejected 'SELFTEST_OUTPUT_SCOPE_GUARD'
 $payload=@{conversationId=[Guid]::NewGuid();viewId=[Guid]::NewGuid();operationId=[Guid]::NewGuid();revision=3;entityType='APPLICATION';applications=@();users=@();roles=@();permissions=@()}|ConvertTo-Json -Depth 5 -Compress|ConvertFrom-Json
 Require ($payload.entityType -ceq 'APPLICATION' -and $payload.applications -is [Array] -and $payload.applications.Count -eq 0 -and $payload.users -is [Array] -and $payload.users.Count -eq 0 -and $payload.roles -is [Array] -and $payload.roles.Count -eq 0 -and $payload.permissions -is [Array] -and $payload.permissions.Count -eq 0) 'SELFTEST_SAFE_PAYLOAD'
 $Mode=$oldMode;$Revision=$oldRevision
 [pscustomobject]@{Mode='SyntheticSelfTest';Result='PASS';PowerShellVersion=$PSVersionTable.PSVersion.ToString();SecretRead=$false;SqlOpened=$false;ApiCalled=$false;CredentialsEmitted=$false}|ConvertTo-Json -Compress;return
}

try{
 Require ($ConversationId -ne [Guid]::Empty -and $ViewId -ne [Guid]::Empty -and $OperationId -ne [Guid]::Empty -and $Revision -gt 0) 'PUBLIC_FLOW_AND_REVISION_REQUIRED'
 $destination=Resolve-ProbeOutput $OutputPath
 Require (Test-Path -LiteralPath $manifestPath -PathType Leaf) 'MANIFEST_NOT_FOUND';$manifestHash=(Get-FileHash -LiteralPath $manifestPath -Algorithm SHA256).Hash;$manifest=[IO.File]::ReadAllText($manifestPath)|ConvertFrom-Json
 $qa=Read-Authorized '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode');$db=Read-Authorized '#DB development' @('userName','password')
 Require ($qa.applicationCode -ceq 'ELFARO' -and $db.userName -ceq $login) 'SECRET_APPLICATION_OR_SQL_PRINCIPAL'
 $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new();$builder['Data Source']=$server;$builder['Initial Catalog']=$database;$builder['User ID']=$login;$builder['Password']=$db.password;$builder['Pooling']=$false;$builder['Connect Timeout']=10;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='Faro_SPEC007_OwnedProbe_ReadOnly'
 $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$builder.Clear();$connection.Open();$q=Query $setSql;try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()}
 Require (([string](Scalar 'SELECT DB_NAME();')) -ceq $database -and ([string](Scalar 'SELECT ORIGINAL_LOGIN();')) -ceq $login) 'TARGET';$checks.TargetMatched=$true
 foreach($option in @('ANSI_NULLS','ANSI_PADDING','ANSI_WARNINGS','ARITHABORT','CONCAT_NULL_YIELDS_NULL','QUOTED_IDENTIFIER','NUMERIC_ROUNDABORT')){$expected=if($option -eq 'NUMERIC_ROUNDABORT'){0}else{1};Require ([int](Scalar ("SELECT CONVERT(int,SESSIONPROPERTY('"+$option+"'));")) -eq $expected) 'SET_OPTIONS'};$checks.SetOptionsMatched=$true
 Assert-Metadata;$checks.MetadataMatched=$true
 $actor=One-Guid 'SELECT Id FROM security.Users WHERE UserName=@name OR Email=@name;' @{'@name'=[string]$qa.userName};$app=One-Guid "SELECT Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;" @{}
 $q=Query 'EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId=@actor,@OperatorApplicationId=@app;' @{'@actor'=$actor;'@app'=$app};try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()};$checks.ActorAndApplicationMatched=$true
 Validate-Manifest $manifest $actor $app;$checks.ManifestMatched=$true;$before=Get-Snapshot;$checks.OwnershipMatched=$true;Assert-Precondition $before $manifest;$null=Candidate-Guard $before;$checks.PreconditionMatched=$true;$baseline=Get-Fingerprints
 $handler=[Net.Http.HttpClientHandler]::new();$handler.AllowAutoRedirect=$false;$handler.UseCookies=$false;$handler.UseProxy=$false;$client=[Net.Http.HttpClient]::new($handler);$client.BaseAddress=[Uri]'http://localhost:4200';$client.Timeout=[TimeSpan]::FromSeconds(25)
 $auth=Send-Json '/api/Auth/login' @{userName=$qa.userName;password=$qa.password;applicationCode='ELFARO'} $false
 $trace.Add([pscustomobject]@{Step='LOGIN';Status=$auth.Status;ExpectedStatus=200;StatusMatched=($auth.Status -eq 200)})
 if($auth.Body){$refresh=[string]$auth.Body.refreshToken;$access=[string]$auth.Body.accessToken}
 Require ($auth.Status -eq 200 -and -not[string]::IsNullOrWhiteSpace($refresh) -and -not[string]::IsNullOrWhiteSpace($access) -and $auth.Body.applicationCode -ceq 'ELFARO' -and [Guid]$auth.Body.user.id -eq $actor) 'NORMAL_LOGIN_IDENTITY'
 $auth=$null;$qa.Clear();$qa=$null
 $now=Get-Snapshot;Require (Snapshot-Equal $before $now) 'CONCURRENT_OPERATION_CHANGE';Assert-Precondition $now $manifest;$null=Candidate-Guard $now
 $body=@{conversationId=$ConversationId;viewId=$ViewId;operationId=$OperationId;revision=$Revision}
 if($Mode -eq 'StaleConfirm'){$response=Send-Json '/api/RAG-MarVirtual/company-registration/v1/confirm' $body;Check-Response 'STALE_CONFIRM' $response 409 'SUMMARY_STALE'}
 elseif($Mode -eq 'ForbiddenPayloads'){$body.entityType='APPLICATION';$body.applications=@();$body.users=@();$body.roles=@();$body.permissions=@();$response=Send-Json '/api/RAG-MarVirtual/company-registration/v1/confirm' $body;Check-Response 'FORBIDDEN_PAYLOAD' $response 400 'INVALID_REQUEST'}
 else{$response=Send-Json '/api/RAG-MarVirtual/company-registration/v1/confirm' $body;Check-Response 'COMMITTED_REPLAY' $response 200 '';Assert-PublicReplay $response.Body $before;$response=$null;$response=Send-Json '/api/RAG-MarVirtual/company-registration/v1/reject' $body;Check-Response 'LATE_REJECT' $response 409 'ALREADY_COMMITTED'}
 $response=$null
}catch{
 $ex=$_.Exception;while($ex -and -not($ex -is [Data.SqlClient.SqlException])){$ex=$ex.InnerException}
 $failure=if($ex){'SPEC007_OWNED_PROBE_SQL_'+$ex.Number}elseif($_.Exception.Message -cmatch '^SPEC007_OWNED_PROBE_[A-Z0-9_]+$'){$_.Exception.Message}else{'SPEC007_OWNED_PROBE_EXECUTION_'+$_.Exception.GetType().Name}
}finally{
 if($connection -and $before -and $baseline){try{$after=Get-Snapshot;$checks.OperationUnchanged=Snapshot-Equal $before $after;$candidate=Candidate-Guard $after;$checks.CandidateCountExpected=$candidate.CountExpected;$checks.CandidateHasZeroLinks=$candidate.ZeroLinks;$checks.ResultLinkedToCandidate=$candidate.ResultLinked;Assert-Metadata;$afterHash=Get-Fingerprints;$checks.CompanyCatalogUnchanged=$afterHash.Companies -ceq $baseline.Companies;$checks.CompanyApplicationsUnchanged=$afterHash.CompanyApplications -ceq $baseline.CompanyApplications;$checks.AccessFingerprintsUnchanged=$afterHash.Access -ceq $baseline.Access;$checks.ManifestUnchanged=(Get-FileHash -LiteralPath $manifestPath -Algorithm SHA256).Hash -ceq $manifestHash;foreach($key in @('ManifestUnchanged','OperationUnchanged','CandidateCountExpected','CandidateHasZeroLinks','CompanyCatalogUnchanged','CompanyApplicationsUnchanged','AccessFingerprintsUnchanged')){Require $checks[$key] ('POSTCONDITION_'+$key.ToUpperInvariant())}}catch{if(-not $failure){$failure='SPEC007_OWNED_PROBE_POSTCONDITION_FAILED'}}}
 if($client -and -not[string]::IsNullOrWhiteSpace($refresh)){$checks.LogoutAttempted=$true;try{$logout=Send-Json '/api/Auth/logout' @{refreshToken=$refresh;applicationCode='ELFARO'} $false;$checks.LogoutSucceeded=$logout.Status -eq 200;$trace.Add([pscustomobject]@{Step='LOGOUT';Status=$logout.Status;ExpectedStatus=200;StatusMatched=$checks.LogoutSucceeded});if(-not $checks.LogoutSucceeded -and -not $failure){$failure='SPEC007_OWNED_PROBE_LOGOUT_FAILED'}}catch{if(-not $failure){$failure='SPEC007_OWNED_PROBE_LOGOUT_FAILED'}}}
 if($client){$client.Dispose()};if($handler){$handler.Dispose()};if($connection){$connection.Dispose()};if($qa){$qa.Clear()};if($db){$db.Clear()};$refresh=$null;$access=$null;$auth=$null;$body=$null;$response=$null;$manifest=$null;$before=$null;$after=$null;$baseline=$null;$afterHash=$null
}
$result=[pscustomobject]@{Mode=$Mode;Identity='A-CHAT';RecordedAt=[DateTimeOffset]::Now.ToString('o');TimeZone='America/Mexico_City';Result=$(if($failure){'FAIL'}else{'PASS'});FailureCode=$failure;Checks=$checks;Http=$trace.ToArray();CredentialValuesEmitted=$false;PrivateIdentifiersEmitted=$false;BodiesEmitted=$false;SqlDmlExecuted=$false;LoginAndLogoutAreNormalSessionOperations=$true}
if($destination -and -not(Test-Path -LiteralPath $destination)){[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination))|Out-Null;$stream=[IO.File]::Open($destination,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write);try{$writer=[IO.StreamWriter]::new($stream,[Text.UTF8Encoding]::new($false));try{$writer.Write(($result|ConvertTo-Json -Depth 8))}finally{$writer.Dispose()}}finally{$stream.Dispose()}}
$result|ConvertTo-Json -Depth 8
if($failure){throw $failure}
