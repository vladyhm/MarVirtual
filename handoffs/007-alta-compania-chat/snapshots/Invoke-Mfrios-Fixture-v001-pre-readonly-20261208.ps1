[CmdletBinding()]
param([ValidateSet('Apply','Verify','Reset','Preview')][string]$Mode='Preview')
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath=Join-Path $root '.secrets\Credenciales.env'
$folder=Join-Path $PSScriptRoot 'DEV-negative-account-fixture-A-MFRIOS-20261208'
$manifestPath=Join-Path $folder 'fixture-manifest.json'
$queryPath=Join-Path $PSScriptRoot 'Spec007MfriosFixture.sql'
$stampModule=Join-Path $PSScriptRoot 'Spec007FixtureStamp.ps1'
$usernameModule=Join-Path $PSScriptRoot 'Spec007ExactUsernameLookup.ps1'
$approvalPath=Join-Path $root 'handoffs\007-alta-compania-chat\AUTHORIZATIONS.md'
. $stampModule
. $usernameModule
if(-not ([IO.File]::ReadAllText($approvalPath).Contains('PO-007-DEV-026'))){throw 'FIXTURE_APPROVAL_RECORD_MISSING'}
if($Mode -eq 'Apply' -and (Test-Path -LiteralPath $manifestPath)){throw 'FIXTURE_MANIFEST_EXISTS_USE_VERIFY'}
if($Mode -in @('Verify','Reset') -and -not(Test-Path -LiteralPath $manifestPath)){throw 'FIXTURE_MANIFEST_REQUIRED'}
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$runId=if($Mode -in @('Apply','Preview')){[guid]::NewGuid().ToString('D')}else{$null}
$stamp=[DateTime]::UtcNow
$result=[ordered]@{productor='Developer';alias='A-MFRIOS';approval='PO-007-DEV-026';mode=$Mode;fecha=(Get-Date).ToString('o');zona='America/Mexico_City';status='BLOCKED';sqlErrorNumber=$null;condition=$null;rowsChanged=0;membershipCount=$null;activeMembershipCount=$null;inactiveMembershipCount=$null;exactFixtureRowCount=$null;applicationRoleCount=$null;credentialsEmitted=$false;identityValuesEmitted=$false;manifestPath='evidence/DEV-negative-account-fixture-A-MFRIOS-20261208/fixture-manifest.json';querySha256=(Get-FileHash -LiteralPath $queryPath -Algorithm SHA256).Hash}
function Read-DbFields {
    param([string]$Header,[string[]]$Allowed)
    $reader=[IO.File]::OpenText($secretPath);$found=$false;$values=@{}
    try{while(($line=$reader.ReadLine()) -ne $null){
        if(-not$found){if($line.Trim() -ceq $Header){$found=$true};continue}
        $text=$line.Trim();if($text.StartsWith('#')){break};$match=[regex]::Match($text,'^([^=]+)=(.*)$');if(-not$match.Success){continue}
        $key=$match.Groups[1].Value.Trim();if($key -cnotin $Allowed){continue};if($values.ContainsKey($key)){throw 'SECRET_DUPLICATE_FIELD'}
        $value=$match.Groups[2].Value.Trim();if($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))){$value=$value.Substring(1,$value.Length-2)};$values[$key]=$value
    }}finally{$reader.Dispose();$line=$null;$text=$null;$match=$null;$value=$null}
    if(-not$found){throw 'SECRET_SECTION_MISSING'};foreach($key in $Allowed){if(-not$values.ContainsKey($key)-or[string]::IsNullOrWhiteSpace([string]$values[$key])){throw 'SECRET_FIELD_MISSING'}};return $values
}
function Write-NewJson {
    param([string]$Path,$Value)
    $bytes=[Text.UTF8Encoding]::new($false).GetBytes(($Value|ConvertTo-Json -Depth 7))
    $file=[IO.File]::Open($Path,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
    try{$file.Write($bytes,0,$bytes.Length)}finally{$file.Dispose()}
}
$qa=$null;$db=$null;$connection=$null;$transaction=$null;$builder=$null;$committed=$false;$manifest=$null;$manifestJson=$null;$identityProof=$null
try{
    $qa=Find-Spec007ExactUsernameInSecret -Path $secretPath -ExpectedUserName 'mfrios@gmail.com'
    $db=Read-DbFields '#DB development' @('userName','password')
    if($db['userName'] -cne 'marvirtual_dev'){throw 'FIXTURE_APPROVED_DESTINATION_MISMATCH'}
    if($Mode -in @('Verify','Reset')){
        $manifestJson=[IO.File]::ReadAllText($manifestPath)
        $manifest=$manifestJson|ConvertFrom-Json
        if($manifest.alias -ne 'A-MFRIOS'-or$manifest.approval -ne 'PO-007-DEV-026'){throw 'FIXTURE_MANIFEST_INVALID'}
        if($manifest.querySha256 -cne $result.querySha256){throw 'FIXTURE_QUERY_HASH_CHANGED'}
        $runId=[string]$manifest.runId
        $stamp=ConvertFrom-Spec007FixtureSeedStamp -ManifestJson $manifestJson
    }
    $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new()
    $builder['Data Source']='127.0.0.1,11433';$builder['Initial Catalog']='MarVirtualDb_Dev';$builder['User ID']=$db['userName'];$builder['Password']=$db['password'];$builder['Integrated Security']=$false;$builder['Persist Security Info']=$false;$builder['Connect Timeout']=8;$builder['Pooling']=$false;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='SPEC007 A-MFRIOS temporary fixture PO-026'
    $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$connection.Open()
    $preflight=$connection.CreateCommand()
    try{$preflight.CommandText="SELECT CAST(CASE WHEN DB_NAME()=N'MarVirtualDb_Dev' AND SUSER_SNAME()=N'marvirtual_dev' AND USER_NAME()=N'marvirtual_dev' THEN 1 ELSE 0 END AS bit);";if(-not[bool]$preflight.ExecuteScalar()){throw 'FIXTURE_SQL_PREFLIGHT_MISMATCH'}}finally{$preflight.Dispose()}
    $transaction=$connection.BeginTransaction([Data.IsolationLevel]::Serializable)
    $command=$connection.CreateCommand();$command.Transaction=$transaction;$command.CommandTimeout=10
    try{
        $command.CommandText=[IO.File]::ReadAllText($queryPath)
        $command.Parameters.Add('@Mode',[Data.SqlDbType]::VarChar,10).Value=$Mode
        $command.Parameters.Add('@Lookup',[Data.SqlDbType]::NVarChar,100).Value=[string]$qa['userName']
        $command.Parameters.Add('@RunId',[Data.SqlDbType]::NVarChar,36).Value=$runId
        $seed=$command.Parameters.Add('@SeedJoinedAtUtc',[Data.SqlDbType]::DateTime2);$seed.Scale=7;$seed.Value=$stamp
        $proof=$command.Parameters.Add('@ExpectedProof',[Data.SqlDbType]::VarChar,64);$proof.Value=if($manifest){[string]$manifest.identityProof}else{[DBNull]::Value}
        $reader=$command.ExecuteReader()
        try{if(-not$reader.Read()){throw 'FIXTURE_RESULT_MISSING'};$result.rowsChanged=[int]$reader['RowsChanged'];$result.membershipCount=[int]$reader['MembershipCount'];$result.activeMembershipCount=[int]$reader['ActiveMembershipCount'];$result.inactiveMembershipCount=[int]$reader['InactiveMembershipCount'];$result.exactFixtureRowCount=[int]$reader['ExactFixtureRowCount'];$result.applicationRoleCount=[int]$reader['ApplicationRoleCount'];$identityProof=[string]$reader['IdentityProof']}finally{$reader.Dispose()}
    }finally{$command.Dispose()}
    if($Mode -eq 'Apply'){
        if($result.rowsChanged -ne 1-or$result.membershipCount -ne 1-or$result.activeMembershipCount -ne 1-or$result.inactiveMembershipCount -ne 0-or$result.exactFixtureRowCount -ne 1-or$result.applicationRoleCount -ne 0){throw 'FIXTURE_POSTCONDITION_FAILED'}
        $manifest=[ordered]@{alias='A-MFRIOS';approval='PO-007-DEV-026';runId=$runId;seedJoinedAtUtc=$stamp.ToString('o');identityProof=$identityProof;beforeMemberships=0;expectedAfterMemberships=1;expectedRoleLinks=0;querySha256=$result.querySha256;purpose='Temporary DEV QA SIN-CHAT membership; reset only after authorized QA completes; no clear identity values'}
    }elseif($Mode -eq 'Reset'){
        if($result.rowsChanged -ne 1-or$result.membershipCount -ne 0-or$result.activeMembershipCount -ne 0-or$result.inactiveMembershipCount -ne 0-or$result.exactFixtureRowCount -ne 0-or$result.applicationRoleCount -ne 0){throw 'FIXTURE_RESET_POSTCONDITION_FAILED'}
    }elseif($Mode -eq 'Verify'){
        if($result.rowsChanged -ne 0-or$result.membershipCount -ne 1-or$result.activeMembershipCount -ne 1-or$result.inactiveMembershipCount -ne 0-or$result.exactFixtureRowCount -ne 1-or$result.applicationRoleCount -ne 0){throw 'FIXTURE_VERIFY_STATE_CHANGED'}
    }else{
        if($result.rowsChanged -ne 0){throw 'FIXTURE_PREVIEW_CHANGED_ROWS'}
    }
    $transaction.Commit();$committed=$true
    if($Mode -eq 'Apply'){Write-NewJson $manifestPath $manifest}
    $result.status=if($Mode -eq 'Apply'){'APPLIED_WAITING_FOR_QA'}elseif($Mode -eq 'Reset'){'RESET_BASELINE_RESTORED'}elseif($Mode -eq 'Verify'){'VERIFIED_PRESENT_NO_ROLES'}elseif($result.membershipCount -eq 1 -and $result.activeMembershipCount -eq 1 -and $result.inactiveMembershipCount -eq 0 -and $result.applicationRoleCount -eq 0){'PREVIEW_ACCESS_ACTIVE_NO_ROLES'}else{'PREVIEW_REQUIRES_REVIEW'}
}catch{
    if($transaction -and -not$committed){try{$transaction.Rollback()}catch{}}
    $e=$_.Exception;while($e -and -not($e -is[Data.SqlClient.SqlException])){$e=$e.InnerException}
    if($e){$result.sqlErrorNumber=$e.Number}
    $safe=@('SECRET_LOOKUP_INVALID','SECRET_LOOKUP_READ_FAILED','SECRET_LOOKUP_DUPLICATE','SECRET_LOOKUP_NOT_FOUND','SECRET_DUPLICATE_FIELD','SECRET_SECTION_MISSING','SECRET_FIELD_MISSING','FIXTURE_APPROVED_DESTINATION_MISMATCH','FIXTURE_MANIFEST_INVALID','FIXTURE_QUERY_HASH_CHANGED','FIXTURE_MANIFEST_STAMP_MISSING','FIXTURE_MANIFEST_STAMP_INVALID','FIXTURE_SQL_PREFLIGHT_MISMATCH','FIXTURE_RESULT_MISSING','FIXTURE_POSTCONDITION_FAILED','FIXTURE_RESET_POSTCONDITION_FAILED','FIXTURE_VERIFY_STATE_CHANGED','FIXTURE_MANIFEST_EXISTS_USE_VERIFY','FIXTURE_MANIFEST_REQUIRED','FIXTURE_APPROVAL_RECORD_MISSING','FIXTURE_MEMBERSHIP_ALREADY_EXISTS','FIXTURE_PREVIEW_CHANGED_ROWS')
        $result.condition=if($safe -contains$_.Exception.Message){$_.Exception.Message}elseif($e -and $e.Number -eq 8178){'FIXTURE_SQL_PARAMETER_MISSING'}else{'FIXTURE_SQL_OR_PROCESS_FAILURE_NO_RAW_DETAILS'}
    if($e -and $e.Number -eq 51790){$sqlSafe=@('FIXTURE_DESTINATION_MISMATCH','FIXTURE_MODE_INVALID','FIXTURE_SCHEMA_CHANGED','FIXTURE_TRIGGER_REVIEW_REQUIRED','FIXTURE_ACCOUNT_NOT_UNIQUE','FIXTURE_ACCOUNT_STATE_CHANGED','FIXTURE_APPLICATION_STATE_CHANGED','FIXTURE_UNEXPECTED_ROLE_LINK','FIXTURE_IDENTITY_CHANGED','FIXTURE_APPLY_HAS_EXISTING_PROOF','FIXTURE_MEMBERSHIP_ALREADY_EXISTS','FIXTURE_INSERT_COUNT_INVALID','FIXTURE_RESET_REQUIRES_MANIFEST','FIXTURE_RESET_ROW_CHANGED','FIXTURE_DELETE_COUNT_INVALID');if($sqlSafe -contains$e.Message){$result.condition=$e.Message}}
    if($committed){$result.status='COMMITTED_RESULT_RECORDING_FAILED_REVIEW_MANIFEST'}
}finally{
    if($transaction){$transaction.Dispose()};if($connection){$connection.Dispose()};if($builder){$builder.Clear()};if($db){$db.Clear()};$qa=$null;$identityProof=$null;$manifestJson=$null
    $resultFile=Join-Path $folder ($Mode.ToLowerInvariant()+'-'+[DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffffff')+'.json')
    Write-NewJson $resultFile $result
}
'A-MFRIOS fixture {0}: {1}; rows changed={2}; membership={3}; roles={4}; manifest/evidence only sanitized.' -f $Mode,$result.status,$result.rowsChanged,$result.membershipCount,$result.applicationRoleCount
