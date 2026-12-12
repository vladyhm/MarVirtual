[CmdletBinding()]
param([Parameter(Mandatory)][ValidateSet('Preflight','Run','Verify','Reset','SyntheticSelfTest')][string]$Mode,[string]$ManifestPath,[string]$ProtectedManifestPath='handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/fixture-manifest.json',[switch]$ExecutionWindowGranted)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'Spec007DevRace.Core.ps1')
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence=[IO.Path]::GetFullPath((Join-Path $repo 'handoffs\007-alta-compania-chat\evidence'))
$sql=$null;$http=$null;$handler=$null;$qa=$null;$db=$null;$refresh=$null;$access=$null;$failure=$null;$manifest=$null;$context=$null;$logoutOk=$false;$resetFromPending=$false
function Race-ProtectedManifest([string]$RelativePath){
 Race-Need (-not[string]::IsNullOrWhiteSpace($RelativePath)) 'PROTECTED_MANIFEST_REQUIRED'
 $file=[IO.Path]::GetFullPath($(if([IO.Path]::IsPathRooted($RelativePath)){$RelativePath}else{Join-Path $repo $RelativePath}))
 Race-Need ($file.StartsWith($evidence+'\',[StringComparison]::OrdinalIgnoreCase) -and [IO.Path]::GetExtension($file) -ceq '.json' -and (Test-Path -LiteralPath $file -PathType Leaf)) 'PROTECTED_MANIFEST_SCOPE_OR_MISSING'
 $value=[IO.File]::ReadAllText($file)|ConvertFrom-Json
 Race-Need ($value.SchemaVersion -eq 1 -and $value.State -ceq 'RESET' -and $value.Spec -ceq '007' -and $value.Target -ceq 'Dev' -and $value.Server -ceq '127.0.0.1,11433' -and $value.Database -ceq 'MarVirtualDb_Dev') 'PRIMARY_FIXTURE_NOT_RESET'
 Race-Need ([Guid]$value.RunId -ne [Guid]::Empty -and [Guid]$value.Identity.OperatorUserId -ne [Guid]::Empty -and [Guid]$value.Identity.OperatorApplicationId -eq [Guid]'B412433E-F36B-1410-89C1-007ABD9C3A9B' -and [Guid]$value.Identity.ConversationId -ne [Guid]::Empty -and $value.CompanyApplicationsDigest -cmatch '^[A-F0-9]{64}$') 'PROTECTED_MANIFEST_METADATA'
 return $value
}
function Race-ReadSection([IO.TextReader]$Reader,[string]$Header,[string[]]$Keys){$active=$false;$found=$false;$v=@{};while(($line=$Reader.ReadLine()) -ne $null){$text=$line.Trim();if($text.StartsWith('#')){if($active){break};if($text -ceq $Header){$active=$true;$found=$true};continue};if(-not $active){continue};$m=[regex]::Match($text,'^([^=]+)=(.*)$');if(-not $m.Success){continue};$key=$m.Groups[1].Value.Trim();if($key -cnotin $Keys){continue};Race-Need (-not $v.ContainsKey($key)) 'SECRET_DUPLICATE';$value=$m.Groups[2].Value.Trim();if($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))){$value=$value.Substring(1,$value.Length-2)};$v[$key]=$value};Race-Need $found 'SECRET_SECTION_MISSING';foreach($key in $Keys){Race-Need ($v.ContainsKey($key) -and -not[string]::IsNullOrWhiteSpace([string]$v[$key])) 'SECRET_FIELD_MISSING'};return $v}
function Race-Secret([string]$Header,[string[]]$Keys){$reader=[IO.File]::OpenText((Join-Path $repo '.secrets\Credenciales.env'));try{return Race-ReadSection $reader $Header $Keys}finally{$reader.Dispose()}}
function Race-AuthPost([string]$Route,$Body){Race-Need ($Route -cin @('/api/Auth/login','/api/Auth/logout')) 'AUTH_ROUTE';$request=[Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::Post,$Route);$response=$null;try{$request.Content=[Net.Http.StringContent]::new(($Body|ConvertTo-Json -Compress),[Text.Encoding]::UTF8,'application/json');$response=$http.SendAsync($request).GetAwaiter().GetResult();$text=$response.Content.ReadAsStringAsync().GetAwaiter().GetResult();$json=$null;if(-not[string]::IsNullOrWhiteSpace($text)){try{$json=$text|ConvertFrom-Json}catch{}};return [pscustomobject]@{Status=[int]$response.StatusCode;Body=$json}}finally{if($response){$response.Dispose()};$request.Dispose()}}
if($Mode -eq 'SyntheticSelfTest'){
 Race-InitBarrier
 $reader=[IO.StringReader]::new("# Usuario ADMIN portal FARO (QA)`nuserName=synthetic`npassword=synthetic-password`napplicationCode=ELFARO`n# other`npassword=ignored");try{$v=Race-ReadSection $reader '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode');Race-Need ($v.Count -eq 3 -and $v.applicationCode -ceq 'ELFARO') 'SELFTEST_READER';$v.Clear()}finally{$reader.Dispose()}
 $folder=Join-Path $evidence ('DEV-protected-anchor-selftest-'+[Guid]::NewGuid().ToString('N'));[IO.Directory]::CreateDirectory($folder)|Out-Null
 $sample=[pscustomobject]@{SchemaVersion=1;Spec='007';State='RESET';Target='Dev';Server='127.0.0.1,11433';Database='MarVirtualDb_Dev';RunId=[Guid]::NewGuid().ToString();Identity=[pscustomobject]@{OperatorUserId=[Guid]::NewGuid().ToString();OperatorApplicationId='B412433E-F36B-1410-89C1-007ABD9C3A9B';ConversationId=[Guid]::NewGuid().ToString()};CompanyApplicationsDigest=('A'*64)}
 $old=Join-Path $folder 'old.json';$next=Join-Path $folder 'current.json';[IO.File]::WriteAllText($old,($sample|ConvertTo-Json -Depth 5));$oldHash=(Get-FileHash -LiteralPath $old -Algorithm SHA256).Hash;$oldConversation=$sample.Identity.ConversationId
 $sample.RunId=[Guid]::NewGuid().ToString();$sample.Identity.ConversationId=[Guid]::NewGuid().ToString();[IO.File]::WriteAllText($next,($sample|ConvertTo-Json -Depth 5))
 $selected=Race-ProtectedManifest $next;Race-Need ($selected.Identity.ConversationId -ceq $sample.Identity.ConversationId -and $selected.Identity.ConversationId -cne $oldConversation) 'SELFTEST_CURRENT_ANCHOR_NOT_SELECTED';Race-Need ((Get-FileHash -LiteralPath $old -Algorithm SHA256).Hash -ceq $oldHash) 'SELFTEST_OLD_MANIFEST_CHANGED'
 $sample.State='LOADED';[IO.File]::WriteAllText($next,($sample|ConvertTo-Json -Depth 5));$blocked=$false;try{$null=Race-ProtectedManifest $next}catch{$blocked=$_.Exception.Message -ceq 'SPEC007_RACE_PRIMARY_FIXTURE_NOT_RESET'};Race-Need $blocked 'SELFTEST_LOADED_ANCHOR_NOT_REFUSED'
 $sample.State='RESET';$sample.Target='Isolated';[IO.File]::WriteAllText($next,($sample|ConvertTo-Json -Depth 5));$blocked=$false;try{$null=Race-ProtectedManifest $next}catch{$blocked=$_.Exception.Message -ceq 'SPEC007_RACE_PRIMARY_FIXTURE_NOT_RESET'};Race-Need $blocked 'SELFTEST_WRONG_TARGET_NOT_REFUSED'
 $sample.Target='Dev';$sample.Identity.OperatorApplicationId=[Guid]::NewGuid().ToString();[IO.File]::WriteAllText($next,($sample|ConvertTo-Json -Depth 5));$blocked=$false;try{$null=Race-ProtectedManifest $next}catch{$blocked=$_.Exception.Message -ceq 'SPEC007_RACE_PROTECTED_MANIFEST_METADATA'};Race-Need $blocked 'SELFTEST_WRONG_APP_NOT_REFUSED'
 $blocked=$false;try{$null=Race-ProtectedManifest '../outside-anchor.json'}catch{$blocked=$_.Exception.Message -ceq 'SPEC007_RACE_PROTECTED_MANIFEST_SCOPE_OR_MISSING'};Race-Need $blocked 'SELFTEST_ANCHOR_SCOPE_NOT_REFUSED'
 [pscustomobject]@{Result='PASS';PowerShellVersion=$PSVersionTable.PSVersion.ToString();BarrierCompiled=$true;ProtectedAnchorChecks=6;OldManifestUnchanged=$true;SecretRead=$false;SqlOpened=$false;ApiCalled=$false;SyntheticEvidenceDirectory=$folder.Substring($repo.Length+1)}|ConvertTo-Json -Compress;return
}
try{
 Race-Need (-not[string]::IsNullOrWhiteSpace($ManifestPath)) 'MANIFEST_PATH_REQUIRED'
 $path=[IO.Path]::GetFullPath((Join-Path $repo $ManifestPath));Race-Need ($path.StartsWith($evidence+'\',[StringComparison]::OrdinalIgnoreCase) -and [IO.Path]::GetExtension($path) -ceq '.json') 'MANIFEST_SCOPE'
 if($Mode -cin @('Run','Reset')){Race-Need $ExecutionWindowGranted.IsPresent 'EXCLUSIVE_GO_REQUIRED'}
 if($Mode -cin @('Run','Preflight')){Race-Need (-not(Test-Path -LiteralPath $path)) 'MANIFEST_EXISTS'}else{Race-Need (Test-Path -LiteralPath $path -PathType Leaf) 'MANIFEST_NOT_FOUND'}
 # No puede iniciarse mientras el fixture principal siga vivo. No ejecuta su Reset.
 $rootManifest=Race-ProtectedManifest $ProtectedManifestPath
 $qaKeys=if($Mode -ceq 'Run'){@('userName','password','applicationCode')}else{@('userName')};$qa=Race-Secret '# Usuario ADMIN portal FARO (QA)' $qaKeys;$db=Race-Secret '#DB development' @('userName','password');Race-Need ($db.userName -ceq 'marvirtual_dev' -and ($Mode -cne 'Run' -or $qa.applicationCode -ceq 'ELFARO')) 'SECRET_APPLICATION_PRINCIPAL'
 $b=[Data.SqlClient.SqlConnectionStringBuilder]::new();$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev';$b['Password']=$db.password;$b['Pooling']=$false;$b['Connect Timeout']=10;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true;$b['Application Name']='Faro_SPEC007_AC17_DevRace';$sql=[Data.SqlClient.SqlConnection]::new($b.ConnectionString);$b.Clear();$sql.Open()
 $context=[pscustomobject]@{Sql=$sql;Transaction=$null;Target='Dev';Actor=[Guid]::Empty;App=[Guid]'B412433E-F36B-1410-89C1-007ABD9C3A9B';ProtectedConversation=[Guid]$rootManifest.Identity.ConversationId;ManifestFile=$path;EvidenceRoot=$evidence;ExpectedAssignmentsHash=[string]$rootManifest.CompanyApplicationsDigest;Http=$null;Access=$null}
 Race-X $context 'SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;'
 $q=Race-Q $context 'SELECT Id FROM security.Users WHERE UserName=@name OR Email=@name;' @{'@name'=[string]$qa.userName};$ids=[Collections.Generic.List[Guid]]::new();try{$r=$q.ExecuteReader();try{while($r.Read()){$ids.Add($r.GetGuid(0))}}finally{$r.Close()}}finally{$q.Dispose()};Race-Need ($ids.Count -eq 1 -and $ids[0] -eq [Guid]$rootManifest.Identity.OperatorUserId -and $context.App -eq [Guid]$rootManifest.Identity.OperatorApplicationId) 'ACTOR_APP_MANIFEST';$context.Actor=$ids[0]
 Race-Init $context
 if($Mode -ceq 'Run'){
  $handler=[Net.Http.HttpClientHandler]::new();$handler.AllowAutoRedirect=$false;$handler.UseCookies=$false;$handler.UseProxy=$false;$http=[Net.Http.HttpClient]::new($handler);$http.BaseAddress=[Uri]'http://localhost:4200';$http.Timeout=[TimeSpan]::FromSeconds(45)
  # Preflight de solo lectura antes de abrir una sesion o crear conversaciones.
  $null=Race-Preflight $context
  $auth=Race-AuthPost '/api/Auth/login' @{userName=$qa.userName;password=$qa.password;applicationCode='ELFARO'}
  if($auth.Body){$refresh=[string]$auth.Body.refreshToken;$access=[string]$auth.Body.accessToken}
  Race-Need ($auth.Status -eq 200 -and $auth.Body.applicationCode -ceq 'ELFARO' -and [Guid]$auth.Body.user.id -eq $context.Actor -and -not[string]::IsNullOrWhiteSpace($refresh) -and -not[string]::IsNullOrWhiteSpace($access)) 'NORMAL_LOGIN_IDENTITY'
  $auth=$null;$qa.Clear();$qa=$null;$context.Http=$http;$context.Access=$access;$manifest=Race-Run $context
 }elseif($Mode -ceq 'Preflight'){$null=Race-Preflight $context}
 else{$manifest=[IO.File]::ReadAllText($path)|ConvertFrom-Json;Race-Need ([Guid]$manifest.ProtectedConversation -eq $context.ProtectedConversation) 'PROTECTED_ANCHOR_CHANGED_FOR_EXISTING_RACE';if($Mode -ceq 'Verify'){$manifest=Race-Verify $context $manifest}else{$resetFromPending=$manifest.State -ceq 'RESET_PENDING';$manifest=Race-Reset $context $manifest}}
}catch{$ex=$_.Exception;while($ex -and -not($ex -is [Data.SqlClient.SqlException])){$ex=$ex.InnerException};$failure=if($ex){'SPEC007_RACE_SQL_'+$ex.Number}elseif($_.Exception.Message -cmatch '^SPEC007_RACE_[A-Z0-9_]+$'){$_.Exception.Message}else{'SPEC007_RACE_EXECUTION_'+$_.Exception.GetType().Name}}
finally{
 if($http -and -not[string]::IsNullOrWhiteSpace($refresh)){try{$logout=Race-AuthPost '/api/Auth/logout' @{refreshToken=$refresh;applicationCode='ELFARO'};$logoutOk=$logout.Status -eq 200;if(-not $logoutOk -and -not $failure){$failure='SPEC007_RACE_LOGOUT_FAILED'}}catch{if(-not $failure){$failure='SPEC007_RACE_LOGOUT_FAILED'}}}
 if($http){$http.Dispose()};if($handler){$handler.Dispose()};if($sql){$sql.Dispose()};if($qa){$qa.Clear()};if($db){$db.Clear()};$access=$null;$refresh=$null;if($context){$context.Access=$null}
}
$summary=[pscustomobject]@{Mode=$Mode;Identity='A-CHAT';RecordedAt=[DateTimeOffset]::Now.ToString('o');TimeZone='America/Mexico_City';Result=$(if($failure){'FAIL'}else{'PASS'});FailureCode=$failure;State=$(if($manifest){$manifest.State}else{$null});Rounds=$(if($manifest){@($manifest.Rounds)}else{@()});ManifestConversationCount=$(if($manifest){@($manifest.Conversations).Count}else{0});ConversationCountSource='MANIFEST_ONLY';HistoryPreservationChecked=($Mode -ceq 'Reset' -and -not $resetFromPending -and -not $failure);ResetPendingRecovery=$resetFromPending;OwnedZeroExcludesHistories=$true;LogoutSucceeded=$logoutOk;CredentialsOrPrivateIdsEmitted=$false;ManifestPath=$ManifestPath;ProtectedManifestPath=$ProtectedManifestPath}
$summary|ConvertTo-Json -Depth 8
if($failure){throw $failure}
