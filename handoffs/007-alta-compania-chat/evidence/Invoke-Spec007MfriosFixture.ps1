[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath=Join-Path $root '.secrets\Credenciales.env'
$folder=Join-Path $PSScriptRoot 'DEV-negative-account-fixture-A-MFRIOS-20261208'
$queryPath=Join-Path $PSScriptRoot 'Spec007MfriosFixture.sql'
$approvalPath=Join-Path $root 'handoffs\007-alta-compania-chat\AUTHORIZATIONS.md'
. (Join-Path $PSScriptRoot 'Spec007ExactUsernameLookup.ps1')
if(-not ([IO.File]::ReadAllText($approvalPath).Contains('PO-007-DEV-026'))){throw 'FIXTURE_APPROVAL_RECORD_MISSING'}
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$result=[ordered]@{productor='Developer';alias='A-MFRIOS';approval='PO-007-DEV-026';mode='Preview';fecha=(Get-Date).ToString('o');zona='America/Mexico_City';status='BLOCKED';sqlErrorNumber=$null;condition=$null;rowsChanged=0;membershipCount=$null;activeMembershipCount=$null;inactiveMembershipCount=$null;applicationRoleCount=$null;credentialsEmitted=$false;identityValuesEmitted=$false;manifestOwned=$false;querySha256=(Get-FileHash -LiteralPath $queryPath -Algorithm SHA256).Hash}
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
$qa=$null;$db=$null;$connection=$null;$builder=$null
try{
    $qa=Find-Spec007ExactUsernameInSecret -Path $secretPath -ExpectedUserName 'mfrios@gmail.com'
    $db=Read-DbFields '#DB development' @('userName','password')
    if($db['userName'] -cne 'marvirtual_dev'){throw 'FIXTURE_APPROVED_DESTINATION_MISMATCH'}
    $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new()
    $builder['Data Source']='127.0.0.1,11433';$builder['Initial Catalog']='MarVirtualDb_Dev';$builder['User ID']=$db['userName'];$builder['Password']=$db['password'];$builder['Integrated Security']=$false;$builder['Persist Security Info']=$false;$builder['Connect Timeout']=8;$builder['Pooling']=$false;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='SPEC007 A-MFRIOS read-only access preview'
    $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$connection.Open()
    $preflight=$connection.CreateCommand()
    try{$preflight.CommandText="SELECT CAST(CASE WHEN DB_NAME()=N'MarVirtualDb_Dev' AND SUSER_SNAME()=N'marvirtual_dev' AND USER_NAME()=N'marvirtual_dev' THEN 1 ELSE 0 END AS bit);";if(-not[bool]$preflight.ExecuteScalar()){throw 'FIXTURE_SQL_PREFLIGHT_MISMATCH'}}finally{$preflight.Dispose()}
    $command=$connection.CreateCommand();$command.CommandTimeout=10
    try{
        $command.CommandText=[IO.File]::ReadAllText($queryPath)
        $command.Parameters.Add('@Lookup',[Data.SqlDbType]::NVarChar,100).Value=[string]$qa['userName']
        $reader=$command.ExecuteReader()
        try{if(-not$reader.Read()){throw 'FIXTURE_RESULT_MISSING'};$result.membershipCount=[int]$reader['MembershipCount'];$result.activeMembershipCount=[int]$reader['ActiveMembershipCount'];$result.inactiveMembershipCount=[int]$reader['InactiveMembershipCount'];$result.applicationRoleCount=[int]$reader['ApplicationRoleCount']}finally{$reader.Dispose()}
    }finally{$command.Dispose()}
    $result.status=if($result.membershipCount -eq 1-and$result.activeMembershipCount -eq 1-and$result.inactiveMembershipCount -eq 0-and$result.applicationRoleCount -eq 0){'PREVIEW_ACCESS_ACTIVE_NO_ROLES'}else{'PREVIEW_REQUIRES_REVIEW'}
}catch{
    $e=$_.Exception;while($e -and -not($e -is[Data.SqlClient.SqlException])){$e=$e.InnerException}
    if($e){$result.sqlErrorNumber=$e.Number}
    $safe=@('SECRET_LOOKUP_INVALID','SECRET_LOOKUP_READ_FAILED','SECRET_LOOKUP_DUPLICATE','SECRET_LOOKUP_NOT_FOUND','SECRET_DUPLICATE_FIELD','SECRET_SECTION_MISSING','SECRET_FIELD_MISSING','FIXTURE_APPROVED_DESTINATION_MISMATCH','FIXTURE_SQL_PREFLIGHT_MISMATCH','FIXTURE_RESULT_MISSING','FIXTURE_APPROVAL_RECORD_MISSING')
    $result.condition=if($safe -contains$_.Exception.Message){$_.Exception.Message}else{'READ_ONLY_SQL_OR_PROCESS_FAILURE_NO_RAW_DETAILS'}
    if($e -and $e.Number -eq 51790){$sqlSafe=@('FIXTURE_DESTINATION_MISMATCH','FIXTURE_ACCOUNT_NOT_UNIQUE','FIXTURE_ACCOUNT_STATE_CHANGED','FIXTURE_APPLICATION_STATE_CHANGED');if($sqlSafe -contains$e.Message){$result.condition=$e.Message}}
}finally{
    if($connection){$connection.Dispose()};if($builder){$builder.Clear()};if($db){$db.Clear()};$qa=$null
    $resultFile=Join-Path $folder ('preview-'+[DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffffff')+'.json')
    Write-NewJson $resultFile $result
}
'A-MFRIOS read-only Preview: {0}; membership={1}; active={2}; inactive={3}; roles={4}; no credentials emitted.' -f $result.status,$result.membershipCount,$result.activeMembershipCount,$result.inactiveMembershipCount,$result.applicationRoleCount
