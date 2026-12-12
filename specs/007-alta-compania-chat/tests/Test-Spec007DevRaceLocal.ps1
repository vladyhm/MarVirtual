# Solo harness: contexto efimero recibido por stdin; nunca SECRET/DEV. No imprimir stdin.
$ErrorActionPreference='Stop'
$private=[Console]::In.ReadToEnd()|ConvertFrom-Json
. (Join-Path $PSScriptRoot 'Spec007DevRace.Core.ps1')
Race-Need ($private.Database -cmatch '^FaroSpec007_[0-9a-f]{32}$' -and ([Uri]$private.Url).Host -ceq '127.0.0.1') 'LOCAL_TEST_SCOPE'
$sql=[Data.SqlClient.SqlConnection]::new('Data Source=(localdb)\MSSQLLocalDB;Initial Catalog='+$private.Database+';Integrated Security=True;Pooling=False;Connect Timeout=10;TrustServerCertificate=True')
$handler=[Net.Http.HttpClientHandler]::new();$handler.AllowAutoRedirect=$false;$handler.UseCookies=$false;$handler.UseProxy=$false;$http=[Net.Http.HttpClient]::new($handler);$http.BaseAddress=[Uri]$private.Url;$http.Timeout=[TimeSpan]::FromSeconds(45)
$dir=[IO.Path]::GetFullPath($private.EvidenceDirectory);[IO.Directory]::CreateDirectory($dir)|Out-Null
$c=[pscustomobject]@{Sql=$sql;Transaction=$null;Target='Isolated';Actor=[Guid]$private.Actor;App=[Guid]$private.Application;ProtectedConversation=[Guid]::Empty;ManifestFile=(Join-Path $dir 'manifest-one.json');EvidenceRoot=$dir;Http=$http;Access=[string]$private.Token}
$private=$null;$checks=[Collections.Generic.List[object]]::new();$failure=$null
function Check([bool]$Value,[string]$Id){Race-Need $Value ('TEST_'+$Id);$checks.Add([pscustomobject]@{Id=$Id;Result='PASS'});Write-Output ($Id+': PASS')}
function Protected {
 $q=Race-Q $c 'EXEC MARVIRTUAL.Chat_SaveConversationTurn @OperatorUserId=@u,@OperatorApplicationId=@a,@ConversationId=NULL,@Question=N''Synthetic protected history'',@Answer=N''Synthetic'',@Intent=N''clarify'',@PresentationJson=NULL;' @{'@u'=$c.Actor;'@a'=$c.App};try{return [Guid]$q.ExecuteScalar()}finally{$q.Dispose()}
}
function SqlNumber($error){$e=$error.Exception;while($e -and -not($e -is [Data.SqlClient.SqlException])){$e=$e.InnerException};if($e){return $e.Number};return 0}
try{
 $sql.Open();$c.ProtectedConversation=Protected;$m=Race-Run $c
 Check ($m.State -ceq 'RUN_COMPLETE' -and @($m.Rounds).Count -eq 2 -and @($m.Conversations).Count -eq 2 -and @($m.Records|Where-Object CompanyId).Count -eq 2 -and @($m.Rounds|Where-Object{ -not $_.SameBarrier -or -not $_.OtherFieldPreserved -or $_.MatchingCompanies -ne 1}).Count -eq 0) 'R001-TWO-REAL-HTTP-RACES'
 $m=Race-Reset $c $m
 Check ($m.State -ceq 'RESET' -and [int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 5 -and [int](Race-S $c 'SELECT COUNT(*) FROM security.CompanyApplications;') -eq 10 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations;') -eq 0 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews;') -eq 0) 'R002-EXACT-RESET-BASELINE'
 Check ([int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ids));' @{'@ids'=(ConvertTo-Json -InputObject @($m.Conversations) -Compress)}) -eq 2) 'R003-RETAINS-TWO-HISTORIES'
 $m.State='RESET_PENDING';Race-Save $c $m;$lateView=[Guid]::NewGuid();Race-X $c 'INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent) VALUES(@v,@u,@a,@conv,NEWID(),1);' @{'@v'=$lateView;'@u'=$c.Actor;'@a'=$c.App;'@conv'=[Guid]$m.Conversations[0]}
 $blocked=$false;try{$null=Race-Reset $c $m}catch{$blocked=$true};Check ($blocked -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ViewId=@id;' @{'@id'=$lateView}) -eq 1) 'R009-RECOVERY-UNTRACKED-VIEW-REFUSED';Race-X $c 'DELETE MARVIRTUAL.CompanyRegistrationViews WHERE ViewId=@id;' @{'@id'=$lateView};$m.State='RESET_PENDING';$m=Race-Reset $c $m;Check ($m.State -ceq 'RESET') 'R004-POSTCOMMIT-RECEIPT-RECOVERY'
 $c.ProtectedConversation=Protected;$c.ManifestFile=Join-Path $dir 'manifest-two.json';$m=Race-Run $c
 $record=@($m.Records|Where-Object CompanyId)[0];$injected=[Guid]::NewGuid()
 Race-X $c 'INSERT MARVIRTUAL.CompanyRegistrationOperations(OperationId,ViewId,ClientRequestId,Revision,State,ExpiresAtUtc) VALUES(@id,@view,NEWID(),1,''CAPTURING'',DATEADD(minute,15,SYSUTCDATETIME()));' @{'@id'=$injected;'@view'=[Guid]$record.ViewId}
 $number=0;try{$null=Race-Reset $c $m}catch{$number=SqlNumber $_}
 Check ($number -eq 51973 -and [int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 7 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations;') -eq 5) 'R005-UNTRACKED-OPERATION-REFUSED'
 Race-X $c 'DELETE MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@id;' @{'@id'=$injected}
 Race-X $c 'CREATE TABLE security.Spec007RaceForeignRef(Id int PRIMARY KEY,CompanyId uniqueidentifier REFERENCES security.GeneralCompanies(Id));INSERT security.Spec007RaceForeignRef VALUES(1,@id);' @{'@id'=[Guid]$record.CompanyId}
 $number=0;try{$null=Race-Reset $c $m}catch{$number=SqlNumber $_}
 Check ($number -eq 51975 -and [int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 7 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations;') -eq 4 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews;') -eq 4) 'R006-FOREIGN-FK-ROLLBACK-ATOMIC'
 Race-X $c 'DROP TABLE security.Spec007RaceForeignRef;'
 Race-X $c 'CREATE TABLE security.Spec007RaceUnsupportedRef(Code nvarchar(50) REFERENCES security.GeneralCompanies(Code));';$number=0;try{$null=Race-Reset $c $m}catch{$number=SqlNumber $_};Check ($number -eq 51976 -and [int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 7 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations;') -eq 4) 'R010-UNSUPPORTED-FK-REFUSED';Race-X $c 'DROP TABLE security.Spec007RaceUnsupportedRef;'
 $savedId=$record.CompanyId;$record.CompanyId=[string](Race-S $c "SELECT Id FROM security.GeneralCompanies WHERE Code=N'MarV01';");$blocked=$false;try{$null=Race-Reset $c $m}catch{$blocked=$_.Exception.Message -cmatch 'SPEC007_RACE_RECORDED_COMPANY_ID_DRIFT'}
 Check ($blocked -and [int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 7) 'R007-TAMPERED-COMPANY-ID-REFUSED';$record.CompanyId=$savedId
 $m=Race-Reset $c $m;Check ($m.State -ceq 'RESET' -and [int](Race-S $c 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 5 -and [int](Race-S $c 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations;') -eq 0) 'R008-CLEANUP-AFTER-FAULT-REMOVAL'
}catch{$failure=if($_.Exception.Message -cmatch '^SPEC007_RACE_[A-Z0-9_]+$'){$_.Exception.Message}else{'LOCAL_'+$_.Exception.GetType().Name};Write-Output ('FAIL '+$failure)}finally{$c.Access=$null;$sql.Dispose();$http.Dispose();$handler.Dispose()}
[pscustomobject]@{RecordedAt=[DateTimeOffset]::Now.ToString('o');TimeZone='America/Mexico_City';Result=$(if($failure){'FAIL'}else{'PASS'});FailureCode=$failure;Cases=$checks.ToArray();Limit='Real API/controller/repository/SP and exact race core in own LocalDB; ephemeral test JWT, not normal DEV login or shared DEV';SecretRead=$false;DevConnected=$false;PrivateValuesEmitted=$false}|ConvertTo-Json -Depth 7|Set-Content -LiteralPath (Join-Path $dir 'technical-results.json') -Encoding UTF8
if($failure){exit 1}
