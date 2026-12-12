[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('Assert','SyntheticSelfTest')][string]$Mode,
    [string]$ManifestPath,
    [string]$OutputPath
)

# Lector separado: solo SET/SELECT y la asercion oficial de acceso, sin API ni limpieza.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidence=[IO.Path]::GetFullPath((Join-Path $repo 'handoffs\007-alta-compania-chat\evidence'))
$server='127.0.0.1,11433';$database='MarVirtualDb_Dev';$principal='marvirtual_dev'
$connection=$null;$qa=$null;$db=$null

function Need([bool]$Value,[string]$Code){if(-not $Value){throw ('SPEC007_REJECTED_BASELINE_'+$Code)}}
function Require-Guid([object]$Value,[string]$Code){
    $parsed=[Guid]::Empty
    Need ([Guid]::TryParse([string]$Value,[ref]$parsed) -and $parsed -ne [Guid]::Empty) $Code
    return $parsed
}
function Safe-Path([string]$Value,[bool]$Existing,[bool]$NewFile){
    Need (-not[string]::IsNullOrWhiteSpace($Value)) 'PATH_REQUIRED'
    Need ($Value -cnotmatch '^[A-Za-z]:[^\\/]') 'PATH_DRIVE_RELATIVE'
    try{$full=if([IO.Path]::IsPathRooted($Value)){[IO.Path]::GetFullPath($Value)}else{[IO.Path]::GetFullPath((Join-Path $repo $Value))}}
    catch{throw 'SPEC007_REJECTED_BASELINE_PATH_INVALID'}
    Need ($full.StartsWith($evidence+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) 'PATH_OUTSIDE_EVIDENCE'
    Need ([IO.Path]::GetExtension($full) -ieq '.json' -and -not $full.Substring([IO.Path]::GetPathRoot($full).Length).Contains(':')) 'PATH_NOT_JSON_OR_ADS'
    $cursor=$full
    while($cursor.Length -ge $evidence.Length){
        if(Test-Path -LiteralPath $cursor){
            $item=Get-Item -LiteralPath $cursor -Force
            Need (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0) 'PATH_REPARSE_POINT'
        }
        if($cursor -ieq $evidence){break}
        $cursor=[IO.Path]::GetDirectoryName($cursor)
    }
    if($Existing){Need (Test-Path -LiteralPath $full -PathType Leaf) 'MANIFEST_NOT_FOUND'}
    if($NewFile){Need (-not(Test-Path -LiteralPath $full)) 'OUTPUT_ALREADY_EXISTS'}
    return $full
}
function Save-Result([string]$Path,[object]$Value){
    $destination=Safe-Path $Path $false $true
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination))|Out-Null
    $null=Safe-Path $destination $false $true
    $stream=[IO.File]::Open($destination,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
    try{$writer=[IO.StreamWriter]::new($stream,[Text.UTF8Encoding]::new($false));try{$writer.Write(($Value|ConvertTo-Json -Depth 6))}finally{$writer.Dispose()}}finally{$stream.Dispose()}
}
function Read-Section([IO.TextReader]$Reader,[string]$Header,[string[]]$Keys){
    $active=$false;$found=$false;$values=@{}
    while(($line=$Reader.ReadLine()) -ne $null){
        $text=$line.Trim()
        if($text.StartsWith('#')){if($active){break};if($text -ceq $Header){$active=$true;$found=$true};continue}
        if(-not $active){continue}
        $match=[regex]::Match($text,'^([^=]+)=(.*)$');if(-not $match.Success){continue}
        $key=$match.Groups[1].Value.Trim();if($key -cnotin $Keys){continue}
        Need (-not $values.ContainsKey($key)) 'SECRET_DUPLICATE'
        $value=$match.Groups[2].Value.Trim()
        if($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))){$value=$value.Substring(1,$value.Length-2)}
        $values[$key]=$value
    }
    Need $found 'SECRET_SECTION_MISSING'
    foreach($key in $Keys){Need ($values.ContainsKey($key) -and -not[string]::IsNullOrWhiteSpace([string]$values[$key])) 'SECRET_FIELD_MISSING'}
    return $values
}
function Secret([string]$Header,[string[]]$Keys){$reader=[IO.File]::OpenText((Join-Path $repo '.secrets\Credenciales.env'));try{return Read-Section $reader $Header $Keys}finally{$reader.Dispose()}}
function Q([string]$Sql,[hashtable]$Values=@{}){$q=$connection.CreateCommand();$q.CommandText=$Sql;$q.CommandTimeout=15;foreach($key in $Values.Keys){$null=$q.Parameters.AddWithValue($key,$Values[$key])};return $q}
function S([string]$Sql,[hashtable]$Values=@{}){$q=Q $Sql $Values;try{return $q.ExecuteScalar()}finally{$q.Dispose()}}
function One([string]$Sql,[hashtable]$Values){
    $q=Q $Sql $Values;$ids=[Collections.Generic.List[Guid]]::new()
    try{$reader=$q.ExecuteReader();try{while($reader.Read()){$ids.Add($reader.GetGuid(0))}}finally{$reader.Close()}}finally{$q.Dispose()}
    Need ($ids.Count -eq 1 -and $ids[0] -ne [Guid]::Empty) 'IDENTITY_NOT_UNIQUE';return $ids[0]
}
function Timestamp([object]$Value,[string]$Code){
    $time=[DateTime]::MinValue
    Need ([DateTime]::TryParse([string]$Value,[Globalization.CultureInfo]::InvariantCulture,([Globalization.DateTimeStyles]::AssumeUniversal -bor [Globalization.DateTimeStyles]::AdjustToUniversal),[ref]$time)) $Code
    return $time
}
function Validate([object]$m){
    Need ($null -ne $m -and $m.SchemaVersion -eq 1 -and $m.Spec -ceq '007' -and $m.State -ceq 'RESET') 'MANIFEST_NOT_RESET_V1'
    $run=Require-Guid $m.RunId 'MANIFEST_RUN_INVALID'
    Need ($m.Target -ceq 'Dev' -and $m.Server -ceq $server -and $m.Database -ceq $database) 'MANIFEST_TARGET'
    Need (@($m.Companies).Count -eq 7 -and $null -ne $m.Candidate) 'MANIFEST_SEED_COUNT'
    $items=@($m.Companies);Need ($items.Count -eq 7) 'MANIFEST_COMPANY_COUNT'
    $ids=@();$tag=$run.ToString('N')
    foreach($item in $items){
        $ids+=(Require-Guid $item.Id 'MANIFEST_COMPANY_ID').ToString('D')
        Need ($item.Code -is [string] -and $item.Name -is [string] -and $item.Code.Length -le 50 -and $item.Name.Length -le 100 -and
            $item.Code.StartsWith('S007_'+$tag+'_',[StringComparison]::Ordinal) -and
            $item.Name.StartsWith('SPEC007 '+$tag+' ',[StringComparison]::Ordinal)) 'MANIFEST_OWNERSHIP'
    }
    Need (@($ids|Sort-Object -Unique).Count -eq 7) 'MANIFEST_IDS_NOT_UNIQUE'
    Need (@($m.Candidate.PSObject.Properties|Where-Object Name -ceq 'Id').Count -eq 1 -and @($m.Candidate.PSObject.Properties|Where-Object Name -ceq 'CreatedAt').Count -eq 1) 'MANIFEST_CANDIDATE_NULL_METADATA_REQUIRED'
    Need ($null -eq $m.Candidate.Id -and $null -eq $m.Candidate.CreatedAt) 'MANIFEST_CANDIDATE_MUST_BE_NULL'
    Need ($m.Candidate.Code -is [string] -and $m.Candidate.Name -is [string] -and $m.Candidate.Code -ceq ('S007_'+$tag+'_NEW') -and $m.Candidate.Name -ceq ('SPEC007 '+$tag+' New company')) 'MANIFEST_CANDIDATE_CODE_NAME'
    $loaded=Timestamp $m.LoadedAtUtc 'MANIFEST_LOAD_TIME'
    $verified=Timestamp $m.LastVerification 'MANIFEST_VERIFICATION_TIME'
    Need ($verified -ge $loaded) 'MANIFEST_VERIFICATION_ORDER'
    foreach($seed in $m.Companies){$seedCreated=Timestamp $seed.CreatedAt 'MANIFEST_SEED_NOT_VERIFIED';Need ($seedCreated -le $loaded) 'MANIFEST_SEED_TIME_AFTER_LOAD'}
    foreach($key in @('OperatorUserId','OperatorApplicationId','ConversationId')){$null=Require-Guid $m.Identity.$key 'MANIFEST_IDENTITY'}
    Need (@($m.Views).Count -gt 0 -and @($m.Operations).Count -gt 0) 'MANIFEST_FLOW_IDS_MISSING'
    foreach($set in @(@{Values=@($m.Views)},@{Values=@($m.Operations)})){
        $flowIds=@();foreach($id in $set.Values){$flowIds+=(Require-Guid $id 'MANIFEST_FLOW_ID_INVALID').ToString('D')}
        Need (@($flowIds|Sort-Object -Unique).Count -eq $flowIds.Count) 'MANIFEST_FLOW_IDS_NOT_UNIQUE'
    }
    Need ($m.CompanyApplicationsDigest -is [string] -and $m.CompanyApplicationsDigest -cmatch '^[0-9A-F]{64}$') 'MANIFEST_ORIGINAL_DIGEST'
    return $run
}
function Clone([object]$Value){return ($Value|ConvertTo-Json -Depth 12|ConvertFrom-Json)}
function Self-Reject([object]$Sample,[scriptblock]$Mutate,[string]$Expected){
    $copy=Clone $Sample;& $Mutate $copy;$blocked=$false
    try{$null=Validate $copy}catch{$blocked=$_.Exception.Message -ceq ('SPEC007_REJECTED_BASELINE_'+$Expected)}
    Need $blocked 'SELFTEST_GUARD_FAILED'
}
function Synthetic-Manifest{
    $run=[Guid]::NewGuid();$tag=$run.ToString('N');$now=[DateTime]::UtcNow
    return [pscustomobject]@{SchemaVersion=1;Spec='007';RunId=$run.ToString();State='RESET';Target='Dev';Server=$server;Database=$database;
        LoadedAtUtc=$now.AddMinutes(-2).ToString('o');LastVerification=$now.ToString('o');CompanyApplicationsDigest=('A'*64);
        Identity=[pscustomobject]@{OperatorUserId=[Guid]::NewGuid().ToString();OperatorApplicationId=[Guid]::NewGuid().ToString();ConversationId=[Guid]::NewGuid().ToString()};
        Views=@([Guid]::NewGuid().ToString());Operations=@([Guid]::NewGuid().ToString());
        Companies=@(0..6|ForEach-Object{[pscustomobject]@{Id=[Guid]::NewGuid().ToString();Code='S007_'+$tag+'_'+$_;Name='SPEC007 '+$tag+' '+$_;CreatedAt=$now.AddMinutes(-3).ToString('o')}});
        Candidate=[pscustomobject]@{Id=$null;Code='S007_'+$tag+'_NEW';Name='SPEC007 '+$tag+' New company';CreatedAt=$null}}
}

try{
    if($Mode -eq 'SyntheticSelfTest'){
        Need ([string]::IsNullOrWhiteSpace($ManifestPath)) 'SELFTEST_EXTERNAL_MANIFEST_DENIED'
        if(-not[string]::IsNullOrWhiteSpace($OutputPath)){$null=Safe-Path $OutputPath $false $true}
        $sample=Synthetic-Manifest;$first=Validate $sample;$other=Validate (Synthetic-Manifest);Need ($first -ne $other) 'SELFTEST_DYNAMIC_RUN'
        Self-Reject $sample {$args[0].State='LOADED'} 'MANIFEST_NOT_RESET_V1'
        Self-Reject $sample {$args[0].State='RESET_PENDING'} 'MANIFEST_NOT_RESET_V1'
        Self-Reject $sample {$args[0].RunId=[Guid]::Empty.ToString()} 'MANIFEST_RUN_INVALID'
        Self-Reject $sample {$args[0].Target='Production'} 'MANIFEST_TARGET'
        Self-Reject $sample {$args[0].Companies=@($args[0].Companies|Select-Object -First 6)} 'MANIFEST_SEED_COUNT'
        Self-Reject $sample {$args[0].Companies[0].Id=$null} 'MANIFEST_COMPANY_ID'
        Self-Reject $sample {$args[0].Candidate.Id=[Guid]::NewGuid().ToString()} 'MANIFEST_CANDIDATE_MUST_BE_NULL'
        Self-Reject $sample {$args[0].Candidate.CreatedAt='2000-01-01T00:00:00Z'} 'MANIFEST_CANDIDATE_MUST_BE_NULL'
        Self-Reject $sample {$args[0].Candidate.Id=''} 'MANIFEST_CANDIDATE_MUST_BE_NULL'
        Self-Reject $sample {$args[0].Candidate.PSObject.Properties.Remove('Id')} 'MANIFEST_CANDIDATE_NULL_METADATA_REQUIRED'
        Self-Reject $sample {$args[0].Candidate.PSObject.Properties.Remove('CreatedAt')} 'MANIFEST_CANDIDATE_NULL_METADATA_REQUIRED'
        Self-Reject $sample {$args[0].LastVerification='2000-01-01T00:00:00Z'} 'MANIFEST_VERIFICATION_ORDER'
        Self-Reject $sample {$args[0].Companies[0].CreatedAt=$null} 'MANIFEST_SEED_NOT_VERIFIED'
        Self-Reject $sample {$args[0].Companies[0].CreatedAt=[DateTime]::UtcNow.AddDays(1).ToString('o')} 'MANIFEST_SEED_TIME_AFTER_LOAD'
        Self-Reject $sample {$args[0].Companies[0].Id=$args[0].Companies[1].Id} 'MANIFEST_IDS_NOT_UNIQUE'
        Self-Reject $sample {$args[0].Candidate.Code='foreign'} 'MANIFEST_CANDIDATE_CODE_NAME'
        Self-Reject $sample {$args[0].Candidate.Name='foreign'} 'MANIFEST_CANDIDATE_CODE_NAME'
        Self-Reject $sample {$args[0].Identity.OperatorUserId=[Guid]::Empty.ToString()} 'MANIFEST_IDENTITY'
        Self-Reject $sample {$args[0].Views=@()} 'MANIFEST_FLOW_IDS_MISSING'
        Self-Reject $sample {$args[0].Operations=@('invalid')} 'MANIFEST_FLOW_ID_INVALID'
        Self-Reject $sample {$args[0].Views=@($args[0].Views[0],$args[0].Views[0])} 'MANIFEST_FLOW_IDS_NOT_UNIQUE'
        Self-Reject $sample {$args[0].CompanyApplicationsDigest='invalid'} 'MANIFEST_ORIGINAL_DIGEST'
        $badPaths=@('handoffs\007-alta-compania-chat\evidence-other\bad.json','handoffs\007-alta-compania-chat\evidence\..\outside.json','C:relative.json','handoffs\007-alta-compania-chat\evidence\bad.txt','handoffs\007-alta-compania-chat\evidence\bad.json:alternate')
        foreach($bad in $badPaths){$blocked=$false;try{$null=Safe-Path $bad $false $true}catch{$blocked=$_.Exception.Message -cmatch '^SPEC007_REJECTED_BASELINE_PATH_'};Need $blocked 'SELFTEST_PATH_GUARD'}
        $syntheticPath=Join-Path $evidence ('DEV-rejected-baseline-selftest-'+[Guid]::NewGuid().ToString('N')+'.json')
        $null=Safe-Path $syntheticPath $false $true
        $stream=[IO.File]::Open($syntheticPath,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write);$stream.Dispose()
        $null=Safe-Path $syntheticPath $true $false
        $blocked=$false;try{$null=Safe-Path $syntheticPath $false $true}catch{$blocked=$_.Exception.Message -ceq 'SPEC007_REJECTED_BASELINE_OUTPUT_ALREADY_EXISTS'};Need $blocked 'SELFTEST_OVERWRITE_GUARD'
        $reader=[IO.StringReader]::new("# Usuario ADMIN portal FARO (QA)`nuserName=synthetic`npassword=not-selected`n# other`npassword=ignored")
        try{$value=Read-Section $reader '# Usuario ADMIN portal FARO (QA)' @('userName');Need ($value.Count -eq 1 -and -not $value.ContainsKey('password')) 'SELFTEST_SECRET_SCOPE';$value.Clear()}finally{$reader.Dispose()}
        $result=[pscustomobject]@{Mode=$Mode;Result='PASS';PowerShellVersion=$PSVersionTable.PSVersion.ToString();DynamicRunsValidated=2;ManifestNegativeGuards=22;PathNegativeGuards=5;CandidateIdAndCreatedAtMustBeNull=$true;CandidateSelectedByExactCodeAndName=$true;ExistingManifestAndNoOverwriteGuards=$true;SelectiveReaderChecked=$true;ReparseGuardImplemented=$true;ReparseFilesystemExercise=$false;SecretRead=$false;SqlOpened=$false;ApiCalled=$false;PrivateIdentifiersEmitted=$false}
        if(-not[string]::IsNullOrWhiteSpace($OutputPath)){Save-Result $OutputPath $result};$result|ConvertTo-Json -Depth 5;return
    }
    $proposed=Safe-Path $OutputPath $false $true;$manifestFile=Safe-Path $ManifestPath $true $false
    Need ((Get-Item -LiteralPath $manifestFile).Length -le 1048576) 'MANIFEST_TOO_LARGE'
    $m=[IO.File]::ReadAllText($manifestFile)|ConvertFrom-Json;$run=Validate $m;$manifestHash=(Get-FileHash -LiteralPath $manifestFile -Algorithm SHA256).Hash
    $qa=Secret '# Usuario ADMIN portal FARO (QA)' @('userName');$db=Secret '#DB development' @('userName','password');Need ($db.userName -ceq $principal) 'PRINCIPAL_SOURCE'
    $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new();$builder['Data Source']=$server;$builder['Initial Catalog']=$database;$builder['User ID']=$principal;$builder['Password']=$db.password;$builder['Pooling']=$false;$builder['Connect Timeout']=10;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='Faro_SPEC007_RejectedBaseline_ReadOnly'
    $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$builder.Clear();$connection.Open()
    $q=Q 'SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;';try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()}
    Need (([string](S 'SELECT DB_NAME();')) -ceq $database -and ([string](S 'SELECT ORIGINAL_LOGIN();')) -ceq $principal -and ([string](S 'SELECT SUSER_SNAME();')) -ceq $principal) 'TARGET'
    foreach($option in @('ANSI_NULLS','ANSI_PADDING','ANSI_WARNINGS','ARITHABORT','CONCAT_NULL_YIELDS_NULL','QUOTED_IDENTIFIER','NUMERIC_ROUNDABORT')){$expected=if($option -eq 'NUMERIC_ROUNDABORT'){0}else{1};Need ([int](S ("SELECT CONVERT(int,SESSIONPROPERTY('"+$option+"'));")) -eq $expected) 'SET_OPTIONS'}
    $actor=One 'SELECT Id FROM security.Users WHERE UserName=@name OR Email=@name;' @{'@name'=[string]$qa.userName}
    $app=One "SELECT Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;" @{}
    Need ($actor -eq [Guid]$m.Identity.OperatorUserId -and $app -eq [Guid]$m.Identity.OperatorApplicationId) 'ACTOR_APP_MANIFEST'
    $q=Q 'EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId=@actor,@OperatorApplicationId=@app;' @{'@actor'=$actor;'@app'=$app};try{$null=$q.ExecuteNonQuery()}finally{$q.Dispose()}
    $values=@{'@actor'=$actor;'@app'=$app;'@conversation'=[Guid]$m.Identity.ConversationId}
    Need ([int](S 'SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@conversation AND OwnerUserId=@actor AND OwnerApplicationId=@app;' $values) -eq 1) 'CONVERSATION_NOT_OWNED'
    $values['@own']=ConvertTo-Json -InputObject @(@($m.Companies)+@($m.Candidate)|ForEach-Object{[pscustomobject]@{Id=$_.Id;Code=$_.Code;Name=$_.Name}}) -Compress
    $values['@views']=ConvertTo-Json -InputObject @($m.Views) -Compress;$values['@operations']=ConvertTo-Json -InputObject @($m.Operations) -Compress
    $ownedCompanies=[int](S 'SELECT COUNT(*) FROM security.GeneralCompanies g WHERE EXISTS(SELECT 1 FROM OPENJSON(@own) WITH(Id uniqueidentifier,Code nvarchar(50),Name nvarchar(100)) f WHERE g.Id=f.Id OR g.Code=f.Code OR g.Name=f.Name);' $values)
    $ownedViews=[int](S 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews v WHERE v.ViewId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@views)) OR (v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND v.ConversationId=@conversation);' $values)
    $ownedOperations=[int](S 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations o LEFT JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE o.OperationId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@operations)) OR o.ViewId IN(SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@views)) OR (v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND v.ConversationId=@conversation);' $values)
    $ownedLinks=[int](S 'SELECT COUNT(*) FROM security.CompanyApplications ca JOIN security.GeneralCompanies g ON g.Id=ca.GeneralCompanyId WHERE EXISTS(SELECT 1 FROM OPENJSON(@own) WITH(Id uniqueidentifier,Code nvarchar(50),Name nvarchar(100)) f WHERE g.Id=f.Id OR g.Code=f.Code OR g.Name=f.Name);' $values)
    $candidateRows=[int](S 'SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@code OR Name=@name;' @{'@code'=[string]$m.Candidate.Code;'@name'=[string]$m.Candidate.Name})
    $companies=[int](S 'SELECT COUNT(*) FROM security.GeneralCompanies;');$assignments=[int](S 'SELECT COUNT(*) FROM security.CompanyApplications;')
    $appsDigest=[string](S "DECLARE @j nvarchar(max)=(SELECT ca.* FROM security.CompanyApplications ca ORDER BY ca.GeneralCompanyId,ca.ApplicationId FOR JSON PATH,INCLUDE_NULL_VALUES);SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',COALESCE(@j,N'[]')),2);")
    Need ($candidateRows -eq 0) 'UNEXPECTED_CANDIDATE_EXISTS'
    Need ($ownedCompanies -eq 0 -and $ownedViews -eq 0 -and $ownedOperations -eq 0 -and $ownedLinks -eq 0) 'OWNED_RECORDS_REMAIN'
    Need ($companies -eq 5 -and $assignments -eq 10) 'BASELINE_NOT_5_10';Need ($appsDigest -ceq $m.CompanyApplicationsDigest) 'ASSIGNMENTS_DIGEST_CHANGED'
    $null=Safe-Path $manifestFile $true $false;Need ((Get-FileHash -LiteralPath $manifestFile -Algorithm SHA256).Hash -ceq $manifestHash) 'MANIFEST_CHANGED'
    $result=[pscustomobject]@{Identity='A-CHAT';RecordedAt=[DateTimeOffset]::Now.ToString('o');TimeZone='America/Mexico_City';Result='PASS';TargetMatched=$true;SetOptionsMatched=$true;ManifestRunDerived=$true;ManifestResetAndActorMatched=$true;SevenSeedIdsVerified=$true;CandidateIdAndCreatedAtNull=$true;VerificationAtOrAfterLoad=$true;CandidateRowsByExactCodeOrName=$candidateRows;ConversationOwned=$true;BaselineCompanies=$companies;BaselineCompanyApplications=$assignments;OwnedCompanies=$ownedCompanies;OwnedViews=$ownedViews;OwnedOperations=$ownedOperations;OwnedCompanyApplications=$ownedLinks;CompanyApplicationsDigestUnchanged=$true;ManifestUnchanged=$true;ReadOnly=$true;ApiCalled=$false;CredentialsEmitted=$false;PrivateIdentifiersEmitted=$false}
    Save-Result $proposed $result;$result|ConvertTo-Json -Depth 5
}catch{
    $failure=$_.Exception;while($failure -and -not($failure -is [Data.SqlClient.SqlException])){$failure=$failure.InnerException}
    if($failure){throw ('SPEC007_REJECTED_BASELINE_SQL_'+$failure.Number)}
    if($_.Exception.Message -cmatch '^SPEC007_REJECTED_BASELINE_[A-Z0-9_]+$'){throw $_.Exception.Message}
    throw ('SPEC007_REJECTED_BASELINE_EXECUTION_'+$_.Exception.GetType().Name)
}finally{if($connection){$connection.Dispose()};if($qa){$qa.Clear()};if($db){$db.Clear()}}
