[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('Load','Verify','Reset')][string]$Mode,
    [Parameter(Mandatory)][string]$ManifestPath,
    [ValidateSet('Isolated','Dev')][string]$Target = 'Isolated',
    [string]$ServerInstance = '(localdb)\MSSQLLocalDB',
    [string]$Database,
    [Guid]$RunId = [Guid]::Empty,
    [switch]$DevWriteAuthorized,
    [ValidateRange(0,1)][int]$ExpectedNewCompanyCount = 0,
    [Guid]$OperatorUserId = [Guid]::Empty,
    [Guid]$OperatorApplicationId = [Guid]::Empty,
    [Guid]$ConversationId = [Guid]::Empty,
    [Guid[]]$TrackViewId = @(),
    [Guid[]]$TrackOperationId = @()
)

# Test-only fixture. No SECRET reader, no account mutation, no API, no prefix deletes.
$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidenceRoot = [IO.Path]::GetFullPath((Join-Path $repoRoot 'handoffs\007-alta-compania-chat\evidence'))
$manifestFile = [IO.Path]::GetFullPath((Join-Path $repoRoot $ManifestPath))
if (-not $manifestFile.StartsWith($evidenceRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'SPEC007_MANIFEST_MUST_BE_UNDER_EVIDENCE'
}
$manifest = $null
$connection = $null
$sqlTransaction = $null

function Write-Manifest([object]$Value) {
    $parent = Split-Path -Parent $manifestFile
    [IO.Directory]::CreateDirectory($parent) | Out-Null
    $temp = $manifestFile + '.pending'
    if (Test-Path -LiteralPath $temp) { throw 'SPEC007_PENDING_MANIFEST_EXISTS' }
    [IO.File]::WriteAllText($temp, ($Value | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))
    Move-Item -LiteralPath $temp -Destination $manifestFile -Force
}

function New-FixtureManifest {
    if ($RunId -eq [Guid]::Empty) { $script:RunId = [Guid]::NewGuid() }
    $tag = $RunId.ToString('N')
    $codePrefix = 'S007_' + $tag + '_'
    $namePrefix = 'SPEC007 ' + $tag + ' '
    $companies = @()
    foreach ($item in @(@('CONTROL',1),@('DUP_CODE_ACTIVE',1),@('DUP_CODE_INACTIVE',0),@('DUP_NAME_ACTIVE',1),@('DUP_NAME_INACTIVE',0))) {
        $key = [string]$item[0]
        $suffix = switch ($key) { 'CONTROL' {'CTRL'} 'DUP_CODE_ACTIVE' {'CA'} 'DUP_CODE_INACTIVE' {'CI'} 'DUP_NAME_ACTIVE' {'NA'} 'DUP_NAME_INACTIVE' {'NI'} }
        $companies += [pscustomobject]@{Key=$key;Id=$null;Code=$codePrefix+$suffix;Name=$namePrefix+$key;IsActive=[bool]$item[1];CreatedAt=$null}
    }
    $companies += [pscustomobject]@{Key='LIMIT_49_99';Id=$null;Code=($codePrefix+'49').PadRight(49,'a');Name=($namePrefix+'99').PadRight(99,'a');IsActive=$true;CreatedAt=$null}
    $companies += [pscustomobject]@{Key='LIMIT_50_100';Id=$null;Code=($codePrefix+'50').PadRight(50,'b');Name=($namePrefix+'100').PadRight(100,'b');IsActive=$true;CreatedAt=$null}
    return [pscustomobject]@{
        SchemaVersion=1;Spec='007';RunId=$RunId.ToString();Target=$Target;Server=$ServerInstance;Database=$Database;
        State='PREPARING';LoadedAtUtc=$null;RecordedAt=(Get-Date).ToString('o');TimeZone='America/Mexico_City';
        Companies=$companies;
        Candidate=[pscustomobject]@{Key='NEW';Code=$codePrefix+'NEW';Name=$namePrefix+'New company';Id=$null;IsActive=$true;CreatedAt=$null};
        Boundaries=[pscustomobject]@{Code51=($codePrefix+'51').PadRight(51,'c');Name101=($namePrefix+'101').PadRight(101,'c');
            CodeLowerCase=($codePrefix+'CA').ToLowerInvariant();NameUpperCase=($namePrefix+'DUP_NAME_ACTIVE').ToUpperInvariant();
            CodeWithSpaces=' '+$codePrefix+'CA'+' ';NameWithSpaces=' '+$namePrefix+'DUP_NAME_ACTIVE'+' ';
            CodeUnaccented=$codePrefix+'Mapa';CodeAccented=$codePrefix+'M'+[char]0x00E1+'pa';
            NameUnaccented=$namePrefix+'Mapa';NameAccented=$namePrefix+'M'+[char]0x00E1+'pa';
            CodeSurrogatePair50=($codePrefix+'S').PadRight(48,'s')+[char]0xD83D+[char]0xDE80;
            NameSurrogatePair100=($namePrefix+'S').PadRight(98,'s')+[char]0xD83D+[char]0xDE80;Blank='   '};
        Identity=[pscustomobject]@{OperatorUserId=$OperatorUserId.ToString();OperatorApplicationId=$OperatorApplicationId.ToString();ConversationId=$ConversationId.ToString()};
        Views=@();Operations=@();CompanyApplicationsDigest=$null;LastVerification=$null
    }
}

try {
    if ($Mode -eq 'Load') {
        if (Test-Path -LiteralPath $manifestFile) { throw 'SPEC007_MANIFEST_ALREADY_EXISTS' }
        if ([string]::IsNullOrWhiteSpace($Database)) { throw 'SPEC007_DATABASE_REQUIRED' }
        $manifest = New-FixtureManifest
    } else {
        if (-not (Test-Path -LiteralPath $manifestFile -PathType Leaf)) { throw 'SPEC007_MANIFEST_NOT_FOUND' }
        $manifest = [IO.File]::ReadAllText($manifestFile) | ConvertFrom-Json
        if ($manifest.SchemaVersion -ne 1 -or $manifest.Spec -cne '007') { throw 'SPEC007_MANIFEST_VERSION_INVALID' }
        $RunId = [Guid]$manifest.RunId
        if ($RunId -eq [Guid]::Empty) { throw 'SPEC007_RUN_ID_INVALID' }
        if ([string]::IsNullOrWhiteSpace($Database)) { $Database = [string]$manifest.Database }
        if ($manifest.Database -cne $Database -or $manifest.Server -cne $ServerInstance -or $manifest.Target -cne $Target) { throw 'SPEC007_MANIFEST_TARGET_MISMATCH' }
        if ($manifest.State -eq 'RESET') {
            if ($Mode -eq 'Reset') { Write-Output 'SPEC007 Reset: already reset; no database changes.'; return }
            throw 'SPEC007_MANIFEST_ALREADY_RESET'
        }
    }

    if ($Target -eq 'Isolated') {
        if ($ServerInstance -cne '(localdb)\MSSQLLocalDB' -or $Database -cnotmatch '^FaroSpec007_[0-9a-fA-F]{32}$') { throw 'SPEC007_ISOLATED_TARGET_DENIED' }
    } else {
        if ($ServerInstance -cne '127.0.0.1,11433' -or $Database -cne 'MarVirtualDb_Dev') { throw 'SPEC007_DEV_TARGET_DENIED' }
        if ($Mode -ne 'Verify' -and -not $DevWriteAuthorized) { throw 'SPEC007_DEV_WRITE_GATE_NOT_ACKNOWLEDGED' }
        # This acknowledgment does not grant authorization; T004/T010 must already be approved.
    }

    Add-Type -AssemblyName System.Data
    $builder = [System.Data.SqlClient.SqlConnectionStringBuilder]::new()
    $builder['Data Source']=$ServerInstance; $builder['Initial Catalog']=$Database; $builder['Connect Timeout']=10
    $builder['Application Name']='Faro_SPEC007_Fixture'; $builder['Pooling']=$false
    if ($Target -eq 'Isolated') { $builder['Integrated Security']=$true }
    else {
        $password=[Environment]::GetEnvironmentVariable('SPEC007_SQL_PASSWORD','Process')
        if ([string]::IsNullOrWhiteSpace($password)) { throw 'SPEC007_DEV_CREDENTIAL_PROCESS_ENV_REQUIRED' }
        $builder['User ID']='marvirtual_dev';$builder['Password']=$password;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true
        $password=$null
    }
    $connection=[System.Data.SqlClient.SqlConnection]::new($builder.ConnectionString)
    $builder.Clear();$connection.Open()
    $check=$connection.CreateCommand()
    $check.CommandText='SELECT DB_NAME(),CONVERT(int,SERVERPROPERTY(''IsLocalDB''));'
    $checkReader=$check.ExecuteReader();$null=$checkReader.Read();$observedDatabase=$checkReader.GetString(0)
    $isLocal=if($checkReader.IsDBNull(1)){0}else{$checkReader.GetInt32(1)}
    $checkReader.Close();$check.Dispose()
    if($observedDatabase -cne $Database -or ($Target -eq 'Isolated' -and $isLocal -ne 1)){throw 'SPEC007_EFFECTIVE_DATABASE_MISMATCH'}

    # Do not let captured SET options of a caller break indexed computed keys.
    $init=$connection.CreateCommand()
    $init.CommandText='SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON; SET QUOTED_IDENTIFIER ON; SET NUMERIC_ROUNDABORT OFF;'
    $null=$init.ExecuteNonQuery();$init.Dispose()
    if($Mode -eq 'Load'){Write-Manifest $manifest}
    $sqlTransaction=$connection.BeginTransaction([Data.IsolationLevel]::Serializable)
    $command=$connection.CreateCommand();$command.Transaction=$sqlTransaction;$command.CommandTimeout=45
    $command.CommandText=[IO.File]::ReadAllText((Join-Path $PSScriptRoot 'fixtures\CompanyRegistration.Dev.sql'))
    foreach($pair in @(@('@Mode',$Mode),@('@ManifestJson',($manifest|ConvertTo-Json -Depth 12 -Compress)),@('@TrackViews',(ConvertTo-Json -InputObject @($TrackViewId|ForEach-Object{$_.ToString()}) -Compress)),@('@TrackOperations',(ConvertTo-Json -InputObject @($TrackOperationId|ForEach-Object{$_.ToString()}) -Compress)))){
        $p=$command.Parameters.Add([string]$pair[0],[Data.SqlDbType]::NVarChar,-1);$p.Value=[string]$pair[1]
    }
    $null=$command.Parameters.Add('@ExpectedNewCompanyCount',[Data.SqlDbType]::Int);$command.Parameters['@ExpectedNewCompanyCount'].Value=$ExpectedNewCompanyCount
    $adapter=[Data.SqlClient.SqlDataAdapter]::new($command);$data=[Data.DataSet]::new();$null=$adapter.Fill($data)
    if($data.Tables.Count -ne 1 -or $data.Tables[0].Rows.Count -ne 1){throw 'SPEC007_FIXTURE_RESULT_INVALID'}
    $result=([string]$data.Tables[0].Rows[0]['ManifestJson'])|ConvertFrom-Json
    # Keep IDs recoverable before commit, but never publish RESET before SQL confirms it.
    $finalState=[string]$result.State
    $result.State=if($Mode -eq 'Reset'){'RESET_PENDING'}else{'PENDING_COMMIT'}
    Write-Manifest $result
    $sqlTransaction.Commit();$sqlTransaction.Dispose();$sqlTransaction=$null
    $result.State=$finalState
    Write-Manifest $result
    Write-Output ('SPEC007 {0}: PASS; RunId={1}; synthetic records and invariants verified.' -f $Mode,$RunId)
}
catch {
    if($sqlTransaction){try{$sqlTransaction.Rollback()}catch{};$sqlTransaction.Dispose()}
    $failure=$_.Exception
    while($failure -and -not ($failure -is [System.Data.SqlClient.SqlException])){$failure=$failure.InnerException}
    if($failure){throw ('SPEC007_FIXTURE_SQL_ERROR_{0}_LINE_{1}' -f $failure.Number,$failure.LineNumber)}
    if($_.Exception.Message -match '^SPEC007_[A-Z0-9_]+$'){throw $_.Exception.Message}
    throw ('SPEC007_FIXTURE_EXECUTION_FAILED_{0}_LINE_{1}' -f $_.Exception.GetType().Name,$_.InvocationInfo.ScriptLineNumber)
}
finally {if($connection){$connection.Dispose()}}
