[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath = Join-Path $root '.secrets\Credenciales.env'
$evidencePath = Join-Path $PSScriptRoot 'DEV-negative-identity-diagnostic-20261207.json'
if (Test-Path -LiteralPath $evidencePath) { throw 'EVIDENCE_ALREADY_EXISTS' }
$result = [ordered]@{
    productor='Developer tecnico'; alias='A-SIN-CHAT'; fecha=(Get-Date).ToString('yyyy-MM-ddTHH:mm:sszzz'); zona='America/Mexico_City'
    operacion='SQL read-only parametrizado; agregados y booleanos'; etapa='LECTOR'; dictamen='BLOCKED'
    destinoVerificado=$false; principalVerificado=$false; lecturaQaPassword=$false; valoresEmitidos=$false
    querySha256=(Get-FileHash -LiteralPath (Join-Path $PSScriptRoot 'Spec007NegativeIdentityReadOnly.sql') -Algorithm SHA256).Hash
    permisos=[ordered]@{}; conteos=[ordered]@{}; condicion=$null; sqlErrorNumber=$null
    escrituras=$false; cuentasModificadas=$false; permisosModificados=$false; loginReintentado=$false
}
function Read-Fields {
    param([string]$Header, [string[]]$Allowed)
    $reader=[IO.File]::OpenText($secretPath);$found=$false;$values=@{}
    try {
        while(($line=$reader.ReadLine()) -ne $null){
            if(-not $found){if($line.Trim() -ceq $Header){$found=$true};continue}
            $trimmed=$line.Trim();if($trimmed.StartsWith('#')){break};if(-not $trimmed){continue}
            $match=[regex]::Match($trimmed,'^([^=]+)=(.*)$');if(-not $match.Success){continue}
            $key=$match.Groups[1].Value.Trim();if($key -cnotin $Allowed){continue}
            if($values.ContainsKey($key)){throw 'SECRET_DUPLICATE_FIELD'}
            $value=$match.Groups[2].Value.Trim()
            if($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))){$value=$value.Substring(1,$value.Length-2)}
            $values[$key]=$value
        }
    } finally {$reader.Dispose();$line=$null;$trimmed=$null;$match=$null;$value=$null}
    if(-not $found){throw 'SECRET_SECTION_MISSING'}
    foreach($key in $Allowed){if(-not $values.ContainsKey($key) -or [string]::IsNullOrWhiteSpace([string]$values[$key])){throw 'SECRET_REQUIRED_FIELD_MISSING'}}
    return $values
}
$sql=@{};$qa=@{};$connection=$null;$builder=$null;$lookup=$null
try {
    $qa=Read-Fields -Header '# Usuario SIN ACCEOS portal FARO (QA)' -Allowed @('userName','applicationCode')
    if($qa['applicationCode'] -cne 'ELFARO'){throw 'QA_APPLICATION_MISMATCH'}
    $lookup=[string]$qa['userName'];if($lookup.Length -gt 100){throw 'QA_IDENTIFIER_EXCEEDS_NORMAL_LOGIN_PARAMETER'}
    $sql=Read-Fields -Header '#DB development' -Allowed @('userName','password')
    if($sql['userName'] -cne 'marvirtual_dev'){throw 'SQL_PRINCIPAL_MISMATCH'}
    $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new()
    $builder['Data Source']='127.0.0.1,11433';$builder['Initial Catalog']='MarVirtualDb_Dev'
    $builder['User ID']=$sql['userName'];$builder['Password']=$sql['password'];$builder['Integrated Security']=$false
    $builder['Persist Security Info']=$false;$builder['Connect Timeout']=8;$builder['Pooling']=$false
    $builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true
    $builder['Application Name']='SPEC007 negative identity read-only diagnostic'
    $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString)
    $result.etapa='PREFLIGHT_SQL'
    $connection.Open()
    $command=$connection.CreateCommand()
    try {
        $command.CommandText="SELECT CAST(CASE WHEN DB_NAME()=N'MarVirtualDb_Dev' AND SUSER_SNAME()=N'marvirtual_dev' AND USER_NAME()=N'marvirtual_dev' THEN 1 ELSE 0 END AS bit);"
        $verified=[bool]$command.ExecuteScalar()
    } finally {$command.Dispose()}
    if(-not $verified){throw 'SQL_AUTHENTICATED_DESTINATION_MISMATCH'}
    $result.destinoVerificado=$true;$result.principalVerificado=$true
    $result.etapa='PERMISOS_LECTURA'
    $command=$connection.CreateCommand()
    try {
        $command.CommandText="SELECT HAS_PERMS_BY_NAME(N'security.Users',N'OBJECT',N'SELECT') AS UsersSelect, HAS_PERMS_BY_NAME(N'security.Applications',N'OBJECT',N'SELECT') AS ApplicationsSelect, HAS_PERMS_BY_NAME(N'security.ApplicationUsers',N'OBJECT',N'SELECT') AS ApplicationUsersSelect, HAS_PERMS_BY_NAME(N'security.UserRoles',N'OBJECT',N'SELECT') AS UserRolesSelect, HAS_PERMS_BY_NAME(N'security.Roles',N'OBJECT',N'SELECT') AS RolesSelect;"
        $reader=$command.ExecuteReader()
        try {
            if(-not $reader.Read()){throw 'READ_PERMISSION_METADATA_MISSING'}
            for($i=0;$i -lt $reader.FieldCount;$i++){$result.permisos[$reader.GetName($i)]=if($reader.IsDBNull($i)){$null}else{[int]$reader.GetValue($i)}}
        } finally {$reader.Dispose()}
    } finally {$command.Dispose()}
    if(@($result.permisos.Values | Where-Object {$_ -ne 1}).Count -gt 0){throw 'REQUIRED_SELECT_PERMISSION_UNAVAILABLE'}
    $result.etapa='DIAGNOSTICO_AGREGADOS'
    $command=$connection.CreateCommand();$command.CommandTimeout=10
    try {
        $command.CommandText=[IO.File]::ReadAllText((Join-Path $PSScriptRoot 'Spec007NegativeIdentityReadOnly.sql'))
        $parameter=$command.Parameters.Add('@Lookup',[Data.SqlDbType]::NVarChar,100);$parameter.Value=$lookup
        $reader=$command.ExecuteReader()
        try {
            if(-not $reader.Read()){throw 'DIAGNOSTIC_AGGREGATES_MISSING'}
            for($i=0;$i -lt $reader.FieldCount;$i++){$result.conteos[$reader.GetName($i)]=[int]$reader.GetValue($i)}
        } finally {$reader.Dispose()}
    } finally {$command.Dispose()}
    $c=$result.conteos
    $result.condicion=if($c.UserNameMatches -eq 0 -and $c.EmailMatches -gt 0){'ENTRY_MATCHES_EMAIL_ONLY_NORMAL_LOGIN_REQUIRES_USERNAME'}
        elseif($c.UserNameMatches -eq 0 -and $c.EmailMatches -eq 0){'ENTRY_MATCHES_NO_EXISTING_USERNAME_OR_EMAIL'}
        elseif($c.UserNameMatches -gt 1){'USERNAME_NOT_UNIQUE'}
        elseif($c.ApplicationMatches -eq 0){'ELFARO_APPLICATION_NOT_FOUND'}
        elseif($c.ActiveApplicationMatches -eq 0){'ELFARO_APPLICATION_INACTIVE'}
        elseif($c.ApplicationMemberships -eq 0){'ELFARO_MEMBERSHIP_ABSENT'}
        elseif($c.ActiveApplicationMemberships -eq 0){'ELFARO_MEMBERSHIP_INACTIVE'}
        elseif($c.DeletedUserNameMatches -gt 0){'ACCOUNT_DELETED'}
        elseif($c.BlockedUserNameMatches -gt 0){'ACCOUNT_BLOCKED'}
        elseif($c.ActiveUserNameMatches -eq 0){'ACCOUNT_INACTIVE'}
        elseif($c.EmailActivatedUserNameMatches -eq 0){'ACCOUNT_EMAIL_NOT_ACTIVATED'}
        elseif($c.ApprovedUserNameMatches -eq 0){'ACCOUNT_NOT_APPROVED'}
        else{'NORMAL_LOOKUP_PRECONDITIONS_PRESENT_RUNTIME_REQUIRES_REVIEW'}
    $result.etapa='COMPLETADA';$result.dictamen='DIAGNOSTICO_READONLY_COMPLETADO_NO_QA_WEB'
} catch {
    $safe=@('SECRET_DUPLICATE_FIELD','SECRET_SECTION_MISSING','SECRET_REQUIRED_FIELD_MISSING','QA_APPLICATION_MISMATCH','QA_IDENTIFIER_EXCEEDS_NORMAL_LOGIN_PARAMETER','SQL_PRINCIPAL_MISMATCH','SQL_AUTHENTICATED_DESTINATION_MISMATCH','READ_PERMISSION_METADATA_MISSING','REQUIRED_SELECT_PERMISSION_UNAVAILABLE','DIAGNOSTIC_AGGREGATES_MISSING')
    $result.condicion=if($safe -contains $_.Exception.Message){$_.Exception.Message}else{'SQL_OR_PROCESS_FAILURE_NO_RAW_DETAILS'}
    $exception=$_.Exception
    while($exception -and -not($exception -is [Data.SqlClient.SqlException])){$exception=$exception.InnerException}
    if($exception){$result.sqlErrorNumber=$exception.Number}
} finally {
    if($connection){$connection.Dispose()};if($builder){$builder.Clear()}
    $sql.Clear();$qa.Clear();$lookup=$null
    $result | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $evidencePath -Encoding UTF8
}
'A-SIN-CHAT diagnostic: {0}; stage={1}; condition={2}; no identity or credential values emitted.' -f $result.dictamen,$result.etapa,$result.condicion
