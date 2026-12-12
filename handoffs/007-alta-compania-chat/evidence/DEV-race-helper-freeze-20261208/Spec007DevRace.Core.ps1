# Funciones del ejecutor de pruebas; cargar este archivo no abre SQL/API ni lee SECRET.
Add-Type -AssemblyName System.Data
Add-Type -AssemblyName System.Net.Http
function Race-Need([bool]$Value,[string]$Code){if(-not $Value){throw ('SPEC007_RACE_'+$Code)}}
function Race-Q($c,[string]$Sql,[hashtable]$Values=@{}){$q=$c.Sql.CreateCommand();$q.CommandText=$Sql;$q.CommandTimeout=30;if($c.Transaction){$q.Transaction=$c.Transaction};foreach($key in $Values.Keys){$null=$q.Parameters.AddWithValue($key,$Values[$key])};return $q}
function Race-S($c,[string]$Sql,[hashtable]$Values=@{}){$q=Race-Q $c $Sql $Values;try{return $q.ExecuteScalar()}finally{$q.Dispose()}}
function Race-X($c,[string]$Sql,[hashtable]$Values=@{}){$q=Race-Q $c $Sql $Values;try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()}}
function Race-Init($c){
 Race-X $c 'SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;'
 if($c.Target -ceq 'Dev'){Race-Need ($c.Sql.DataSource -ceq '127.0.0.1,11433' -and $c.Sql.Database -ceq 'MarVirtualDb_Dev' -and ([string](Race-S $c 'SELECT ORIGINAL_LOGIN();')) -ceq 'marvirtual_dev') 'TARGET'}
 else{Race-Need ($c.Target -ceq 'Isolated' -and $c.Sql.DataSource -ceq '(localdb)\MSSQLLocalDB' -and $c.Sql.Database -cmatch '^FaroSpec007_[0-9a-f]{32}$' -and [int](Race-S $c "SELECT CONVERT(int,SERVERPROPERTY('IsLocalDB'));") -eq 1) 'ISOLATED_TARGET'}
 foreach($name in @('ANSI_NULLS','ANSI_PADDING','ANSI_WARNINGS','ARITHABORT','CONCAT_NULL_YIELDS_NULL','QUOTED_IDENTIFIER','NUMERIC_ROUNDABORT')){$expected=if($name -eq 'NUMERIC_ROUNDABORT'){0}else{1};Race-Need ([int](Race-S $c ("SELECT CONVERT(int,SESSIONPROPERTY('"+$name+"'));")) -eq $expected) 'SET_OPTIONS'}
 Race-X $c 'EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId=@actor,@OperatorApplicationId=@app;' @{'@actor'=$c.Actor;'@app'=$c.App}
 Race-Need ([int](Race-S $c "SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationSchemaVersion WHERE VersionKey=N'v1' AND Signature=N'SPEC007-COMPANY-REGISTRATION-V1-20261207';") -eq 1) 'VERSION'
 Race-Need ([int](Race-S $c "SELECT COUNT(*) FROM sys.indexes WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name IN(N'UX_GeneralCompanies_FaroCodeKey',N'UX_GeneralCompanies_FaroNameKey') AND is_unique=1 AND is_disabled=0;") -eq 2) 'UNIQUE_INDEX_METADATA'
 Race-Need ([int](Race-S $c "SELECT COUNT(*) FROM sys.computed_columns WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name IN(N'FaroCodeKey',N'FaroNameKey') AND is_persisted=1 AND COLUMNPROPERTY(object_id,name,'IsDeterministic')=1 AND COLUMNPROPERTY(object_id,name,'IsIndexable')=1;") -eq 2) 'COMPUTED_KEY_METADATA'
 Race-Need ([int](Race-S $c "SELECT COUNT(*) FROM sys.foreign_keys WHERE parent_object_id=OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations') AND name IN(N'FK_CompanyRegistrationOperations_View',N'FK_CompanyRegistrationOperations_Company') AND is_disabled=0 AND is_not_trusted=0 AND delete_referential_action=0;") -eq 2) 'OPERATION_FK_METADATA'
 Race-Need ([int](Race-S $c "SELECT COUNT(*) FROM sys.triggers WHERE is_disabled=0 AND parent_id IN(OBJECT_ID(N'security.GeneralCompanies'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations'),OBJECT_ID(N'MARVIRTUAL.ChatConversations'),OBJECT_ID(N'MARVIRTUAL.ChatMessages'));") -eq 0) 'UNREVIEWED_TRIGGER'
}
function Race-Hash($c,[string]$Table,[string]$Columns,[string]$Order,[string]$Where='',[hashtable]$Values=@{}){return [string](Race-S $c ("DECLARE @j nvarchar(max)=(SELECT "+$Columns+" FROM security."+$Table+' '+$Where+' ORDER BY '+$Order+" FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',COALESCE(@j,N'[]')),2);") $Values)}
function Race-Hashes($c,[object[]]$OwnedIds=@()){
 $projection=@(@('Users','Id,IsActive,IsDeleted,IsBlocked,EmailActivated,SalesActivationStatus,CompanyId','Id'),@('Applications','Id,Code,Name,IsActive,CreatedAt','Id'),@('ApplicationUsers','ApplicationId,UserId,IsActive,JoinedAt','ApplicationId,UserId'),@('Roles','Id,ApplicationId,Name,Description','Id'),@('UserRoles','ApplicationId,UserId,RoleId,AssignedAt','ApplicationId,UserId,RoleId'),@('RoleScreens','RoleId,ScreenId,GrantedAt','RoleId,ScreenId'),@('Screens','Id,ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt','Id'),@('CompanyApplications','GeneralCompanyId,ApplicationId,IsActive','GeneralCompanyId,ApplicationId'))
 $parts=[Collections.Generic.List[string]]::new();foreach($p in $projection){$parts.Add((Race-Hash $c $p[0] $p[1] $p[2]))}
 $sha=[Security.Cryptography.SHA256]::Create();try{$access=[BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes(($parts -join '|'))))}finally{$sha.Dispose()}
 $json=ConvertTo-Json -InputObject @($OwnedIds|ForEach-Object{[string]$_}) -Compress
 return [pscustomobject]@{Access=$access;CompanyApplications=(Race-Hash $c 'CompanyApplications' '*' 'GeneralCompanyId,ApplicationId');Companies=(Race-Hash $c 'GeneralCompanies' 'Id,Code,Name,IsActive,CreatedAt' 'Id' 'WHERE Id NOT IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids))' @{'@ids'=$json})}
}
function Race-Save($c,$m){
 $path=[IO.Path]::GetFullPath($c.ManifestFile);$root=[IO.Path]::GetFullPath($c.EvidenceRoot).TrimEnd('\')+'\';Race-Need ($path.StartsWith($root,[StringComparison]::OrdinalIgnoreCase)) 'MANIFEST_SCOPE'
 [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))|Out-Null;$pending=$path+'.pending';Race-Need (-not(Test-Path -LiteralPath $pending)) 'PENDING_MANIFEST'
 [IO.File]::WriteAllText($pending,($m|ConvertTo-Json -Depth 18),[Text.UTF8Encoding]::new($false));Move-Item -LiteralPath $pending -Destination $path -Force
}
function Race-Validate($c,$m){
 Race-Need ($m.SchemaVersion -eq 1 -and $m.Spec -ceq '007-AC17' -and [Guid]$m.RunId -ne [Guid]::Empty -and $m.Target -ceq $c.Target -and $m.Database -ceq $c.Sql.Database -and $m.Server -ceq $c.Sql.DataSource -and [Guid]$m.Actor -eq $c.Actor -and [Guid]$m.Application -eq $c.App) 'MANIFEST_IDENTITY_TARGET'
 Race-Need (@($m.Records).Count -eq 4 -and @($m.Conversations).Count -le 2) 'MANIFEST_SHAPE'
 Race-Need (@($m.Conversations|ForEach-Object{[Guid]$_}|Sort-Object -Unique).Count -eq @($m.Conversations).Count -and @($m.Conversations|Where-Object{[Guid]$_ -eq [Guid]::Empty -or [Guid]$_ -eq [Guid]$m.ProtectedConversation}).Count -eq 0) 'MANIFEST_CONVERSATION_SET'
 Race-Need (@($m.Records|ForEach-Object{[Guid]$_.Nonce}|Sort-Object -Unique).Count -eq 4 -and @($m.Records|ForEach-Object{[Guid]$_.Request}|Sort-Object -Unique).Count -eq 4 -and @($m.Records|Where-Object{$_.Round -cnotin @('Code','Name') -or $_.Side -cnotin @('A','B')}).Count -eq 0) 'MANIFEST_REQUEST_SET'
 foreach($round in @('Code','Name')){foreach($side in @('A','B')){Race-Need (@($m.Records|Where-Object{$_.Round -ceq $round -and $_.Side -ceq $side}).Count -eq 1) 'MANIFEST_ROUND_SET'}}
 $prefix='S007R_'+([Guid]$m.RunId).ToString('N')+'_';$namePrefix='SPEC007 RACE '+([Guid]$m.RunId).ToString('N')+' '
 foreach($r in $m.Records){Race-Need (([string]$r.Code).StartsWith($prefix,[StringComparison]::Ordinal) -and ([string]$r.Name).StartsWith($namePrefix,[StringComparison]::Ordinal) -and [Guid]$r.Nonce -ne [Guid]::Empty -and [Guid]$r.Request -ne [Guid]::Empty) 'RESERVED_PROPOSAL';if($r.ConversationId){Race-Need (@($m.Conversations|Where-Object{[Guid]$_ -eq [Guid]$r.ConversationId}).Count -eq 1 -and [Guid]$r.ConversationId -ne [Guid]$m.ProtectedConversation) 'CONVERSATION_SCOPE'}}
}
function Race-Preflight($c){
 Race-Init $c
 Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 5 -and [int](Race-S $c 'SELECT COUNT(*) FROM security.CompanyApplications;') -eq 10) 'BASELINE_5_10'
 Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations WHERE IsPending=1;') -eq 0) 'OTHER_PENDING_OPERATIONS'
 # Codigo/nombre/activo del basal acreditado en el oraculo F006. No se exportan filas.
 $expected=@(@{Code='MarV01';Name='HINEBA Soluciones H y N'},@{Code='SPEC005PQA_CO_A';Name=('SPEC005PQA Compa'+[char]0xF1+[char]0xED+'a A')},@{Code='SPEC005PQA_CO_B';Name=('SPEC005PQA Compa'+[char]0xF1+[char]0xED+'a B')},@{Code='SPEC006CHAT68QA_COMPANY';Name='SPEC006CHAT68QA Company'},@{Code='MarV02';Name='TPRefacciones Refa'})
 foreach($row in $expected){Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code COLLATE Latin1_General_100_BIN2=@code AND Name COLLATE Latin1_General_100_BIN2=@name AND IsActive=1;' @{'@code'=$row.Code;'@name'=$row.Name}) -eq 1) 'BASELINE_CONTENT'}
 Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations p WHERE p.ConversationId=@protected AND p.OwnerUserId=@actor AND p.OwnerApplicationId=@app AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations c WHERE c.OwnerUserId=@actor AND c.OwnerApplicationId=@app AND (c.UpdatedAt>p.UpdatedAt OR (c.UpdatedAt=p.UpdatedAt AND c.ConversationId>p.ConversationId)));' @{'@protected'=$c.ProtectedConversation;'@actor'=$c.Actor;'@app'=$c.App}) -eq 1) 'PROTECTED_HISTORY_NOT_MOST_RECENT'
 $hash=Race-Hashes $c;if($c.Target -ceq 'Dev'){Race-Need ($c.ExpectedAssignmentsHash -cmatch '^[A-F0-9]{64}$' -and $hash.CompanyApplications -ceq $c.ExpectedAssignmentsHash) 'BASELINE_ASSIGNMENT_CONTENT'};return $hash
}
function Race-NewManifest($c,$baseline){
 $run=[Guid]::NewGuid();$prefix='S007R_'+$run.ToString('N')+'_';$name='SPEC007 RACE '+$run.ToString('N')+' '
 $rows=@(@{Round='Code';Side='A';Code=$prefix+'CODE';Name=$name+'Code A'},@{Round='Code';Side='B';Code=$prefix+'CODE';Name=$name+'Code B'},@{Round='Name';Side='A';Code=$prefix+'NAME_A';Name=$name+'Same name'},@{Round='Name';Side='B';Code=$prefix+'NAME_B';Name=$name+'Same name'})
 $records=@($rows|ForEach-Object{[pscustomobject]@{Round=$_.Round;Side=$_.Side;Code=$_.Code;Name=$_.Name;Nonce=[Guid]::NewGuid().ToString();Request=[Guid]::NewGuid().ToString();ConversationId=$null;ViewId=$null;OperationId=$null;Revision=0;CompanyId=$null;State='PLANNED';HttpStatus=$null;ErrorCode=$null}})
 foreach($r in $records){Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@code OR Name=@name;' @{'@code'=$r.Code;'@name'=$r.Name}) -eq 0) 'RESERVED_KEY_EXISTS'}
 return [pscustomobject]@{SchemaVersion=1;Spec='007-AC17';RunId=$run.ToString();Target=$c.Target;Server=$c.Sql.DataSource;Database=$c.Sql.Database;Actor=$c.Actor.ToString();Application=$c.App.ToString();ProtectedConversation=$c.ProtectedConversation.ToString();State='PREPARED';Baseline=$baseline;Conversations=@();Records=$records;Rounds=@();RecordedAt=[DateTimeOffset]::Now.ToString('o');TimeZone='America/Mexico_City'}
}
function Race-ReadOperation($c,$m,$r){
 $q=Race-Q $c 'SELECT v.ConversationId,v.ViewId,o.OperationId,o.Revision,o.State,o.Code,o.Name,o.CompanyId,o.ResultCode,o.ResultName,o.CodeErrorCode,o.NameErrorCode FROM MARVIRTUAL.CompanyRegistrationViews v JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId WHERE v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND v.ClientViewNonce=@nonce AND o.ClientRequestId=@request;' @{'@actor'=$c.Actor;'@app'=$c.App;'@nonce'=[Guid]$r.Nonce;'@request'=[Guid]$r.Request}
 try{$reader=$q.ExecuteReader();try{if(-not $reader.Read()){return $null};$v=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$v[$reader.GetName($i)]=if($reader.IsDBNull($i)){$null}else{$reader.GetValue($i)}};Race-Need (-not $reader.Read()) 'NONCE_NOT_UNIQUE';$s=[pscustomobject]$v}finally{$reader.Close()}}finally{$q.Dispose()}
 if($r.ViewId){Race-Need ([Guid]$r.ViewId -eq $s.ViewId -and [Guid]$r.OperationId -eq $s.OperationId) 'OPERATION_ID_DRIFT'};if($r.ConversationId){Race-Need ([Guid]$r.ConversationId -eq $s.ConversationId) 'OPERATION_CONVERSATION_DRIFT'}
 Race-Need ([Guid]$s.ConversationId -ne [Guid]$m.ProtectedConversation) 'PROTECTED_HISTORY_COLLISION'
 if(@($m.Conversations|Where-Object{[Guid]$_ -eq $s.ConversationId}).Count -eq 0){Race-Need (@($m.Conversations).Count -lt 2) 'TOO_MANY_CONVERSATIONS';$m.Conversations=@($m.Conversations)+@($s.ConversationId.ToString())}
 $priorState=$r.State;$r.ConversationId=$s.ConversationId.ToString();$r.ViewId=$s.ViewId.ToString();$r.OperationId=$s.OperationId.ToString();$r.Revision=$s.Revision;$r.State=$s.State
 if($s.State -ceq 'COMMITTED'){
  Race-Need ($null -ne $s.CompanyId -and $s.ResultCode -ceq $r.Code -and $s.ResultName -ceq $r.Name) 'COMMITTED_RESULT_DRIFT';if($r.CompanyId){Race-Need ([Guid]$r.CompanyId -eq $s.CompanyId) 'RECORDED_COMPANY_ID_DRIFT'}
  Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Id=@id AND Code COLLATE Latin1_General_100_BIN2=@code AND Name COLLATE Latin1_General_100_BIN2=@name AND IsActive=1;' @{'@id'=$s.CompanyId;'@code'=$r.Code;'@name'=$r.Name}) -eq 1) 'COMPANY_RESULT_DRIFT';$r.CompanyId=$s.CompanyId.ToString()
 }else{Race-Need ($null -eq $s.CompanyId -and -not $r.CompanyId -and (($s.Code -ceq $r.Code -and $s.Name -ceq $r.Name) -or ($r.Round -ceq 'Code' -and $null -eq $s.Code -and $s.Name -ceq $r.Name -and $s.CodeErrorCode -ceq 'CODE_EXISTS') -or ($r.Round -ceq 'Name' -and $s.Code -ceq $r.Code -and $null -eq $s.Name -and $s.NameErrorCode -ceq 'NAME_EXISTS') -or ($priorState -cin @('PLANNED','BEGIN_PENDING','CAPTURING') -and $s.State -ceq 'CAPTURING' -and $null -eq $s.Code -and $null -eq $s.Name))) 'DRAFT_CONTENT_DRIFT'}
 return $s
}
function Race-Post($c,[string]$Route,$Body){
 Race-Need ($Route -cin @('/api/RAG-MarVirtual/chat','/api/RAG-MarVirtual/company-registration/v1/confirm','/api/RAG-MarVirtual/company-registration/v1/reject')) 'ROUTE'
 $request=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::Post,$Route);$response=$null
 try{$request.Headers.Authorization=[Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer',$c.Access);$request.Content=[Net.Http.StringContent]::new(($Body|ConvertTo-Json -Depth 12 -Compress),[Text.Encoding]::UTF8,'application/json');$response=$c.Http.SendAsync($request).GetAwaiter().GetResult();$text=$response.Content.ReadAsStringAsync().GetAwaiter().GetResult();$json=if([string]::IsNullOrWhiteSpace($text)){$null}else{$text|ConvertFrom-Json};return [pscustomobject]@{Status=[int]$response.StatusCode;Body=$json}}finally{if($response){$response.Dispose()};$request.Dispose()}
}
function Race-PrepareRecord($c,$m,$r,[string]$conversation){
 if($conversation){$r.ConversationId=$conversation};$r.State='BEGIN_PENDING';Race-Save $c $m
 $meta=@{version=1;clientViewNonce=$r.Nonce;clientRequestId=$r.Request}
 $reply=Race-Post $c '/api/RAG-MarVirtual/chat' @{question='Dar de alta una compa'+[char]0xF1+[char]0xED+'a';conversationId=$(if($conversation){$conversation}else{$null});companyRegistration=$meta}
 Race-Need ($reply.Status -eq 200) 'BEGIN_HTTP';$s=Race-ReadOperation $c $m $r;Race-Need ($null -ne $s) 'BEGIN_NOT_RECOVERABLE';Race-Save $c $m
 $meta.viewId=$r.ViewId;$meta.operationId=$r.OperationId;$meta.revision=$r.Revision
 $reply=Race-Post $c '/api/RAG-MarVirtual/chat' @{question=('C'+[char]0xF3+'digo: '+$r.Code+' | Nombre: '+$r.Name);conversationId=$r.ConversationId;companyRegistration=$meta}
 Race-Need ($reply.Status -eq 200) 'UPDATE_HTTP';$s=Race-ReadOperation $c $m $r;Race-Need ($s.State -ceq 'READY' -and $s.Code -ceq $r.Code -and $s.Name -ceq $r.Name) 'NOT_READY';Race-Save $c $m
}
function Race-InitBarrier {
 if('Spec007RaceGate' -as [type]){return}
 Add-Type -ReferencedAssemblies @([Net.Http.HttpClient].Assembly.Location) -TypeDefinition @'
using System.Net.Http;using System.Threading.Tasks;
public static class Spec007RaceGate{
 public static Task<HttpResponseMessage[]> SendPair(HttpClient a,HttpRequestMessage x,HttpClient b,HttpRequestMessage y){var gate=new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);var first=SendAfter(gate.Task,a,x);var second=SendAfter(gate.Task,b,y);gate.SetResult(true);return Task.WhenAll(first,second);}
 static async Task<HttpResponseMessage> SendAfter(Task<bool> gate,HttpClient client,HttpRequestMessage request){await gate.ConfigureAwait(false);return await client.SendAsync(request).ConfigureAwait(false);}
}
'@
}
function Race-AssertData($c,$m){
 Race-Validate $c $m;$ids=@($m.Records|Where-Object CompanyId|ForEach-Object{[string]$_.CompanyId}|Sort-Object -Unique)
 $hash=Race-Hashes $c $ids;Race-Need ($hash.Companies -ceq $m.Baseline.Companies -and $hash.CompanyApplications -ceq $m.Baseline.CompanyApplications -and $hash.Access -ceq $m.Baseline.Access) 'NONOWNED_DATA_OR_ACCESS_CHANGED'
 $idsJson=ConvertTo-Json -InputObject $ids -Compress
 Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM security.CompanyApplications WHERE GeneralCompanyId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids));' @{'@ids'=$idsJson}) -eq 0) 'OWNED_ASSIGNMENTS'
 Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@id AND OwnerUserId=@actor AND OwnerApplicationId=@app;' @{'@id'=[Guid]$m.ProtectedConversation;'@actor'=$c.Actor;'@app'=$c.App}) -eq 1) 'PROTECTED_HISTORY_PRUNED'
}
function Race-Round($c,$m,[string]$Round){
 $rows=@($m.Records|Where-Object Round -ceq $Round);Race-Need ($rows.Count -eq 2) 'ROUND_SHAPE'
 for($i=0;$i -lt 2;$i++){$conversation=if($Round -ceq 'Name'){[string]$m.Conversations[$i]}else{''};Race-PrepareRecord $c $m $rows[$i] $conversation}
 $requests=@();$clients=@();$handlers=@();$responses=$null
 try{
  foreach($r in $rows){$h=[Net.Http.HttpClientHandler]::new();$h.AllowAutoRedirect=$false;$h.UseCookies=$false;$h.UseProxy=$false;$http=[Net.Http.HttpClient]::new($h);$http.BaseAddress=$c.Http.BaseAddress;$http.Timeout=[TimeSpan]::FromSeconds(45);$request=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::Post,'/api/RAG-MarVirtual/company-registration/v1/confirm');$request.Headers.Authorization=[Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer',$c.Access);$request.Content=[Net.Http.StringContent]::new((@{conversationId=$r.ConversationId;viewId=$r.ViewId;operationId=$r.OperationId;revision=$r.Revision}|ConvertTo-Json -Compress),[Text.Encoding]::UTF8,'application/json');$handlers+=@($h);$clients+=@($http);$requests+=@($request)}
  $m.State='CONFIRM_'+$Round.ToUpperInvariant();Race-Save $c $m;Race-InitBarrier;$responses=[Spec007RaceGate]::SendPair($clients[0],$requests[0],$clients[1],$requests[1]).GetAwaiter().GetResult()
  for($i=0;$i -lt 2;$i++){$rows[$i].HttpStatus=[int]$responses[$i].StatusCode;$body=$responses[$i].Content.ReadAsStringAsync().GetAwaiter().GetResult()|ConvertFrom-Json;$rows[$i].ErrorCode=if($body.code -cin @('CODE_EXISTS','NAME_EXISTS')){$body.code}else{$null};$null=Race-ReadOperation $c $m $rows[$i]}
 }finally{if($responses){foreach($response in $responses){$response.Dispose()}};foreach($request in $requests){$request.Dispose()};foreach($http in $clients){$http.Dispose()};foreach($h in $handlers){$h.Dispose()};Race-Save $c $m}
 $winner=@($rows|Where-Object State -ceq 'COMMITTED');$loser=@($rows|Where-Object State -cne 'COMMITTED');$error=if($Round -ceq 'Code'){'CODE_EXISTS'}else{'NAME_EXISTS'}
 Race-Need ($winner.Count -eq 1 -and $loser.Count -eq 1 -and $winner[0].HttpStatus -eq 200 -and $loser[0].HttpStatus -eq 409 -and $loser[0].ErrorCode -ceq $error) 'RACE_NOT_SINGLE_WINNER'
 $state=Race-ReadOperation $c $m $loser[0];$preserved=if($Round -ceq 'Code'){$state.Name -ceq $loser[0].Name}else{$state.Code -ceq $loser[0].Code};Race-Need $preserved 'OTHER_FIELD_LOST'
 $count=[int](Race-S $c $(if($Round -ceq 'Code'){'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@value;'}else{'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Name=@value;'}) @{'@value'=$(if($Round -ceq 'Code'){$winner[0].Code}else{$winner[0].Name})});Race-Need ($count -eq 1) 'RACE_DUPLICATED'
 $m.Rounds=@($m.Rounds)+@([pscustomobject]@{Round=$Round;Clients=2;SameBarrier=$true;Committed=1;Rejected=1;Error=$error;MatchingCompanies=$count;OtherFieldPreserved=$preserved});Race-AssertData $c $m;Race-Save $c $m
 $reply=Race-Post $c '/api/RAG-MarVirtual/company-registration/v1/reject' @{conversationId=$loser[0].ConversationId;viewId=$loser[0].ViewId;operationId=$loser[0].OperationId;revision=$loser[0].Revision};Race-Need ($reply.Status -eq 200) 'LOSER_CANCEL_HTTP';$state=Race-ReadOperation $c $m $loser[0];Race-Need ($state.State -ceq 'CANCELLED') 'LOSER_NOT_CANCELLED';Race-Save $c $m
}
function Race-Run($c){
 Race-Need (-not(Test-Path -LiteralPath $c.ManifestFile)) 'MANIFEST_EXISTS';$baseline=Race-Preflight $c;$m=Race-NewManifest $c $baseline;Race-Save $c $m
 try{Race-Round $c $m 'Code';Race-Round $c $m 'Name';$m.State='RUN_COMPLETE';Race-AssertData $c $m;Race-Save $c $m;return $m}catch{$m.State='FAILED';Race-Save $c $m;throw}
}
function Race-Verify($c,$m){
 Race-Init $c;Race-Validate $c $m
 foreach($r in $m.Records){$s=Race-ReadOperation $c $m $r;if($r.ViewId){Race-Need ($null -ne $s) 'TRACKED_OPERATION_MISSING'}};Race-AssertData $c $m;Race-Save $c $m;return $m
}
function Race-HistoryHash($c,$m){
 $ids=ConvertTo-Json -InputObject @($m.Conversations) -Compress
 $conversations=[string](Race-S $c "DECLARE @j nvarchar(max)=(SELECT c.* FROM MARVIRTUAL.ChatConversations c WHERE c.ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids)) ORDER BY c.ConversationId FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',COALESCE(@j,N'[]')),2);" @{'@ids'=$ids})
 $messages=[string](Race-S $c "DECLARE @j nvarchar(max)=(SELECT m.* FROM MARVIRTUAL.ChatMessages m WHERE m.ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids)) ORDER BY m.ConversationId,m.Sequence FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',COALESCE(@j,N'[]')),2);" @{'@ids'=$ids})
 $context=[string](Race-S $c "IF OBJECT_ID(N'MARVIRTUAL.ChatConversationContext',N'U') IS NULL SELECT N'ABSENT'; ELSE EXEC sys.sp_executesql N'DECLARE @j nvarchar(max)=(SELECT c.* FROM MARVIRTUAL.ChatConversationContext c WHERE c.ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids)) ORDER BY c.ConversationId FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT CONVERT(varchar(64),HASHBYTES(''SHA2_256'',COALESCE(@j,N''[]'')),2);',N'@ids nvarchar(max)',@ids=@ids;" @{'@ids'=$ids})
 return $conversations+'|'+$messages+'|'+$context
}
function Race-Reset($c,$m){
 if($m.State -ceq 'RESET_PENDING'){
  Race-Init $c;Race-Validate $c $m;$rows=ConvertTo-Json -InputObject @($m.Records) -Depth 8 -Compress
  $left=[int](Race-S $c 'SELECT (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Id IN(SELECT CompanyId FROM OPENJSON(@rows) WITH(CompanyId uniqueidentifier)))+(SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId IN(SELECT OperationId FROM OPENJSON(@rows) WITH(OperationId uniqueidentifier)))+(SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ViewId IN(SELECT ViewId FROM OPENJSON(@rows) WITH(ViewId uniqueidentifier)))+(SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@conversations)));' @{'@rows'=$rows;'@conversations'=(ConvertTo-Json -InputObject @($m.Conversations) -Compress)})
  if($left -eq 0){$hash=Race-Hashes $c;Race-Need ($hash.Companies -ceq $m.Baseline.Companies -and $hash.CompanyApplications -ceq $m.Baseline.CompanyApplications -and $hash.Access -ceq $m.Baseline.Access) 'RECOVERED_RESET_BASELINE';$m.State='RESET';Race-Save $c $m;return $m}
 }
 Race-Need ($m.State -cne 'RESET') 'ALREADY_RESET';$null=Race-Verify $c $m;$oldState=$m.State;$historyBefore=Race-HistoryHash $c $m;$m.State='RESET_PENDING';Race-Save $c $m
 $records=ConvertTo-Json -InputObject @($m.Records) -Depth 8 -Compress;$conversations=ConvertTo-Json -InputObject @($m.Conversations) -Compress
 $c.Transaction=$c.Sql.BeginTransaction([Data.IsolationLevel]::Serializable);$committed=$false
 try{
  Race-X $c @'
DECLARE @owner uniqueidentifier=@Actor,@application uniqueidentifier=@App;
IF EXISTS(SELECT 1 FROM sys.triggers WHERE is_disabled=0 AND parent_id IN(OBJECT_ID(N'security.GeneralCompanies'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations'))) THROW 51970,'RACE_TRIGGER',1;
IF EXISTS(SELECT 1 FROM sys.foreign_keys WHERE referenced_object_id IN(OBJECT_ID(N'security.GeneralCompanies'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations')) AND delete_referential_action<>0) THROW 51971,'RACE_CASCADE',1;
IF EXISTS(SELECT 1 FROM sys.foreign_key_columns WHERE referenced_object_id=OBJECT_ID(N'security.GeneralCompanies') AND (constraint_column_id<>1 OR COL_NAME(referenced_object_id,referenced_column_id)<>N'Id')) THROW 51976,'RACE_UNSUPPORTED_FK',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationViews v WHERE v.ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@Conversations)) AND (v.OperatorUserId<>@owner OR v.OperatorApplicationId<>@application OR NOT EXISTS(SELECT 1 FROM OPENJSON(@Records) WITH(ViewId uniqueidentifier) r WHERE r.ViewId=v.ViewId))) THROW 51972,'RACE_FOREIGN_VIEW',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@Conversations)) AND NOT EXISTS(SELECT 1 FROM OPENJSON(@Records) WITH(OperationId uniqueidentifier) r WHERE r.OperationId=o.OperationId)) THROW 51973,'RACE_UNTRACKED_OPERATION',1;
IF EXISTS(SELECT 1 FROM OPENJSON(@Records) WITH(CompanyId uniqueidentifier,Code nvarchar(50),Name nvarchar(100)) r LEFT JOIN security.GeneralCompanies g ON g.Id=r.CompanyId WHERE r.CompanyId IS NOT NULL AND (g.Id IS NULL OR g.Code COLLATE Latin1_General_100_BIN2<>r.Code OR g.Name COLLATE Latin1_General_100_BIN2<>r.Name)) THROW 51974,'RACE_COMPANY_DRIFT',1;
DELETE o FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.OperatorUserId=@owner AND v.OperatorApplicationId=@application AND o.OperationId IN(SELECT OperationId FROM OPENJSON(@Records) WITH(OperationId uniqueidentifier));
DELETE v FROM MARVIRTUAL.CompanyRegistrationViews v WHERE v.OperatorUserId=@owner AND v.OperatorApplicationId=@application AND v.ViewId IN(SELECT ViewId FROM OPENJSON(@Records) WITH(ViewId uniqueidentifier));
DECLARE @schema sysname,@table sysname,@column sysname,@sql nvarchar(max),@found bit;
DECLARE refs CURSOR LOCAL FAST_FORWARD FOR SELECT OBJECT_SCHEMA_NAME(fc.parent_object_id),OBJECT_NAME(fc.parent_object_id),COL_NAME(fc.parent_object_id,fc.parent_column_id) FROM sys.foreign_key_columns fc WHERE fc.referenced_object_id=OBJECT_ID(N'security.GeneralCompanies');
OPEN refs;FETCH NEXT FROM refs INTO @schema,@table,@column;
WHILE @@FETCH_STATUS=0 BEGIN SET @found=0;SET @sql=N'SELECT @hit=CASE WHEN EXISTS(SELECT 1 FROM '+QUOTENAME(@schema)+N'.'+QUOTENAME(@table)+N' f JOIN OPENJSON(@rows) WITH(CompanyId uniqueidentifier) r ON f.'+QUOTENAME(@column)+N'=r.CompanyId) THEN 1 ELSE 0 END;';EXEC sys.sp_executesql @sql,N'@rows nvarchar(max),@hit bit OUTPUT',@rows=@Records,@hit=@found OUTPUT;IF @found=1 BEGIN CLOSE refs;DEALLOCATE refs;THROW 51975,'RACE_FOREIGN_REFERENCE',1;END;FETCH NEXT FROM refs INTO @schema,@table,@column;END;CLOSE refs;DEALLOCATE refs;
DELETE g FROM security.GeneralCompanies g WHERE g.Id IN(SELECT CompanyId FROM OPENJSON(@Records) WITH(CompanyId uniqueidentifier) WHERE CompanyId IS NOT NULL);
'@ @{'@Actor'=$c.Actor;'@App'=$c.App;'@Records'=$records;'@Conversations'=$conversations}
  $hash=Race-Hashes $c;Race-Need ($hash.Companies -ceq $m.Baseline.Companies -and $hash.CompanyApplications -ceq $m.Baseline.CompanyApplications -and $hash.Access -ceq $m.Baseline.Access) 'RESET_BASELINE_CHANGED'
  Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 5 -and [int](Race-S $c 'SELECT COUNT(*) FROM security.CompanyApplications;') -eq 10) 'RESET_COUNTS'
  Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids));' @{'@ids'=$conversations}) -eq 0) 'RESET_VIEWS_REMAIN'
  Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId IN(SELECT OperationId FROM OPENJSON(@rows) WITH(OperationId uniqueidentifier));' @{'@rows'=$records}) -eq 0) 'RESET_OPERATIONS_REMAIN'
  Race-Need ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids)) AND OwnerUserId=@actor AND OwnerApplicationId=@app;' @{'@ids'=$conversations;'@actor'=$c.Actor;'@app'=$c.App}) -eq @($m.Conversations).Count) 'RETAINED_HISTORY_CHANGED'
  Race-Need ((Race-HistoryHash $c $m) -ceq $historyBefore) 'HISTORY_MESSAGES_OR_CONTEXT_CHANGED'
  $c.Transaction.Commit();$committed=$true;$c.Transaction.Dispose();$c.Transaction=$null;$m.State='RESET';Race-Save $c $m;return $m
 }catch{
  $originalError=$_;$rolledBack=$false
  if($c.Transaction){try{$c.Transaction.Rollback();$rolledBack=$true}catch{}finally{$c.Transaction.Dispose();$c.Transaction=$null}}
  $m.State=if($committed -or -not $rolledBack){'RESET_PENDING'}else{$oldState};try{Race-Save $c $m}catch{}
  throw $originalError
 }
}
