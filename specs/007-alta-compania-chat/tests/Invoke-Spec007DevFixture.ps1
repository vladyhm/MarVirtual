[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('DryRunIdentity','AssertConversation','Load','Verify','Reset','SyntheticSelfTest')][string]$Mode,
    [ValidateSet('A-CHAT')][string]$Identity='A-CHAT',
    [string]$ManifestPath,
    [Guid]$ConversationId=[Guid]::Empty,
    [Guid]$ViewId=[Guid]::Empty,
    [Guid]$OperationId=[Guid]::Empty,
    [ValidateRange(0,1)][int]$ExpectedNewCompanyCount=0
)

# Wrapper de pruebas DEV: los valores de SECRET/actor no son argumentos de proceso ni salida.
$ErrorActionPreference='Stop'
$repoRoot=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath=Join-Path $repoRoot '.secrets\Credenciales.env'
$fixturePath=Join-Path $PSScriptRoot 'Invoke-Spec007Fixture.ps1'
$server='127.0.0.1,11433';$database='MarVirtualDb_Dev';$readerLogin='marvirtual_dev'
$options='SET ANSI_NULLS ON;SET ANSI_PADDING ON;SET ANSI_WARNINGS ON;SET ARITHABORT ON;SET CONCAT_NULL_YIELDS_NULL ON;SET QUOTED_IDENTIFIER ON;SET NUMERIC_ROUNDABORT OFF;'
$connection=$null;$qa=$null;$dbSecret=$null;$previousPassword=$null;$passwordStaged=$false

function Read-Section([IO.TextReader]$Reader,[string]$Header,[string[]]$AllowedKeys){
    $active=$false;$found=$false;$values=@{}
    while(($line=$Reader.ReadLine()) -ne $null){
        $text=$line.Trim()
        if($text.StartsWith('#')){
            if($active){break}
            if($text -ceq $Header){$active=$true;$found=$true}
            continue
        }
        if(-not $active){continue}
        $match=[regex]::Match($text,'^([^=]+)=(.*)$')
        if(-not $match.Success){continue}
        $key=$match.Groups[1].Value.Trim()
        if($key -cnotin $AllowedKeys){continue}
        if($values.ContainsKey($key)){throw 'SPEC007_DEV_SECRET_DUPLICATE_FIELD'}
        $value=$match.Groups[2].Value.Trim()
        if($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))){$value=$value.Substring(1,$value.Length-2)}
        $values[$key]=$value
    }
    if(-not $found){throw ('SPEC007_DEV_SECRET_SECTION_MISSING: '+$Header)}
    foreach($key in $AllowedKeys){if(-not $values.ContainsKey($key) -or [string]::IsNullOrWhiteSpace([string]$values[$key])){throw 'SPEC007_DEV_SECRET_FIELD_MISSING'}}
    return $values
}
function Read-AuthorizedSection([string]$Header,[string[]]$Keys){
    if(-not(Test-Path -LiteralPath $secretPath -PathType Leaf)){throw 'SPEC007_DEV_SECRET_READER_UNAVAILABLE'}
    $reader=[IO.File]::OpenText($secretPath)
    try{return Read-Section $reader $Header $Keys}finally{$reader.Dispose()}
}
function Command([string]$Sql,[hashtable]$Parameters=@{}){
    $command=$connection.CreateCommand();$command.CommandText=$Sql;$command.CommandTimeout=15
    foreach($key in $Parameters.Keys){$null=$command.Parameters.AddWithValue($key,$Parameters[$key])}
    return $command
}
function Scalar([string]$Sql,[hashtable]$Parameters=@{}){$command=Command $Sql $Parameters;try{return $command.ExecuteScalar()}finally{$command.Dispose()}}
function Resolve-OneGuid([string]$Sql,[hashtable]$Parameters){
    $command=Command $Sql $Parameters;$rows=[Collections.Generic.List[Guid]]::new()
    try{$reader=$command.ExecuteReader();try{while($reader.Read()){$rows.Add($reader.GetGuid(0))}}finally{$reader.Close()}}finally{$command.Dispose()}
    if($rows.Count -ne 1 -or $rows[0] -eq [Guid]::Empty){throw 'SPEC007_DEV_IDENTITY_NOT_UNIQUE_OR_UNAVAILABLE'}
    return $rows[0]
}
function Normalize-Procedure([string]$Definition){
    $normalized=[regex]::Replace($Definition.Trim(),'^(?:CREATE\s+OR\s+ALTER|CREATE|ALTER)\s+PROCEDURE\s+','PROCEDURE ',[Text.RegularExpressions.RegexOptions]::IgnoreCase)
    return [regex]::Replace($normalized,'\s+',' ').ToUpperInvariant()
}
function Conversation-ProcedureEvidence([string]$Effective,[string]$Source){
    $match=[regex]::Match($Source,"EXEC sys\.sp_executesql N'(?<body>ALTER PROCEDURE MARVIRTUAL\.Chat_GetConversation(?:[^']|'')*)';")
    $approved=if($match.Success){$match.Groups['body'].Value.Replace("''", "'")}else{''}
    $same=-not[string]::IsNullOrWhiteSpace($Effective) -and $match.Success -and (Normalize-Procedure $Effective) -ceq (Normalize-Procedure $approved)
    $ownerFilters=[regex]::Matches($approved,'WHERE\s+(?:c\.)?ConversationId\s*=\s*@ConversationId\s+AND\s+(?:c\.)?OwnerUserId\s*=\s*@OperatorUserId\s+AND\s+(?:c\.)?OwnerApplicationId\s*=\s*@OperatorApplicationId',[Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
    $assert=$approved -match 'EXEC\s+MARVIRTUAL\.Chat_AssertFaroAdmin\s+@OperatorUserId\s*,\s*@OperatorApplicationId\s*;'
    return [pscustomobject]@{MetadataAvailable=(-not[string]::IsNullOrWhiteSpace($Effective));ApprovedSourceAvailable=$match.Success;MatchesApprovedSource=$same;AuthorizationGuardAccredited=($same -and $assert);OwnershipFiltersAccredited=($same -and $ownerFilters -eq 3)}
}
function Resolve-ManifestFile {
    if([string]::IsNullOrWhiteSpace($ManifestPath)){throw 'SPEC007_DEV_MANIFEST_REQUIRED'}
    $file=[IO.Path]::GetFullPath((Join-Path $repoRoot $ManifestPath));$evidence=[IO.Path]::GetFullPath((Join-Path $repoRoot 'handoffs\007-alta-compania-chat\evidence'))
    if(-not $file.StartsWith($evidence+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)){throw 'SPEC007_DEV_MANIFEST_SCOPE_INVALID'}
    return $file
}
function Synthetic-Data([object]$Manifest){
    $run=[Guid]$Manifest.RunId;$codePrefix='S007_'+$run.ToString('N')+'_';$namePrefix='SPEC007 '+$run.ToString('N')+' '
    foreach($item in @($Manifest.Companies)+@($Manifest.Candidate)){
        if(-not ([string]$item.Code).StartsWith($codePrefix,[StringComparison]::OrdinalIgnoreCase) -or -not ([string]$item.Name).StartsWith($namePrefix,[StringComparison]::OrdinalIgnoreCase)){throw 'SPEC007_DEV_SYNTHETIC_OUTPUT_GUARD_FAILED'}
    }
    $allowed=@('Code51','Name101','CodeLowerCase','NameUpperCase','CodeWithSpaces','NameWithSpaces','CodeUnaccented','CodeAccented','NameUnaccented','NameAccented','CodeSurrogatePair50','NameSurrogatePair100','Blank')
    foreach($property in $Manifest.Boundaries.PSObject.Properties){
        if($property.Name -cnotin $allowed){throw 'SPEC007_DEV_SYNTHETIC_OUTPUT_GUARD_FAILED'}
        $value=[string]$property.Value
        if($property.Name -ceq 'Blank'){if($value -cne '   '){throw 'SPEC007_DEV_SYNTHETIC_OUTPUT_GUARD_FAILED'};continue}
        $trimmed=$value.Trim(' ')
        if(-not $trimmed.StartsWith($codePrefix,[StringComparison]::OrdinalIgnoreCase) -and -not $trimmed.StartsWith($namePrefix,[StringComparison]::OrdinalIgnoreCase)){throw 'SPEC007_DEV_SYNTHETIC_OUTPUT_GUARD_FAILED'}
    }
    return [pscustomobject]@{RunId=$Manifest.RunId;Candidate=[pscustomobject]@{Code=$Manifest.Candidate.Code;Name=$Manifest.Candidate.Name};
        Seeded=@($Manifest.Companies|ForEach-Object{[pscustomobject]@{Key=$_.Key;Code=$_.Code;Name=$_.Name;IsActive=$_.IsActive}});
        Boundaries=$Manifest.Boundaries}
}

try{
    if($Mode -eq 'SyntheticSelfTest'){
        $fake="# Usuario ADMIN portal FARO (QA)`nuserName=synthetic-user`npassword=not-selected`n#DB development`nuserName=marvirtual_dev`npassword=synthetic-db-password`n# Another section`npassword=not-selected"
        $a=[IO.StringReader]::new($fake);$b=[IO.StringReader]::new($fake)
        try{$one=Read-Section $a '# Usuario ADMIN portal FARO (QA)' @('userName');$two=Read-Section $b '#DB development' @('userName','password')
            if($one.Count -ne 1 -or $one.ContainsKey('password') -or $two.Count -ne 2 -or $two.userName -cne $readerLogin){throw 'SPEC007_DEV_SYNTHETIC_PARSER_FAILED'}
            $one.Clear();$two.Clear()
        }finally{$a.Dispose();$b.Dispose()}
        $fakeRun=[Guid]::NewGuid();$tag=$fakeRun.ToString('N')
        $sample=[pscustomobject]@{RunId=$fakeRun.ToString();Companies=@([pscustomobject]@{Key='CONTROL';Code='S007_'+$tag+'_C';Name='SPEC007 '+$tag+' Control';IsActive=$true});Candidate=[pscustomobject]@{Code='S007_'+$tag+'_NEW';Name='SPEC007 '+$tag+' New'};Boundaries=[pscustomobject]@{Blank='   ';Code51='S007_'+$tag+'_51'}}
        $null=Synthetic-Data $sample
        $sample.Candidate.Code='not-owned';$rejected=$false
        try{$null=Synthetic-Data $sample}catch{if($_.Exception.Message -ceq 'SPEC007_DEV_SYNTHETIC_OUTPUT_GUARD_FAILED'){$rejected=$true}else{throw}}
        if(-not $rejected){throw 'SPEC007_DEV_SYNTHETIC_SCOPE_TEST_FAILED'}
        $proc="ALTER PROCEDURE MARVIRTUAL.Chat_GetConversation AS BEGIN EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId; SELECT 1 WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId; SELECT 1 WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId; SELECT 1 WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId; END;"
        $source="EXEC sys.sp_executesql N'"+$proc+"';"
        $proof=Conversation-ProcedureEvidence ($proc -replace '^ALTER','CREATE OR ALTER') $source
        if(-not $proof.MatchesApprovedSource -or -not $proof.OwnershipFiltersAccredited -or -not $proof.AuthorizationGuardAccredited){throw 'SPEC007_DEV_SYNTHETIC_PROCEDURE_EVIDENCE_FAILED'}
        $proof=Conversation-ProcedureEvidence ($proc.Replace('OwnerUserId=@OperatorUserId','OwnerUserId=OwnerUserId')) $source
        if($proof.MatchesApprovedSource -or $proof.OwnershipFiltersAccredited){throw 'SPEC007_DEV_SYNTHETIC_PROCEDURE_DRIFT_NOT_REFUSED'}
        $proof=Conversation-ProcedureEvidence '' $source
        if($proof.MetadataAvailable -or $proof.OwnershipFiltersAccredited){throw 'SPEC007_DEV_SYNTHETIC_PROCEDURE_MISSING_NOT_REFUSED'}
        [pscustomobject]@{Mode=$Mode;Result='PASS';SecretRead=$false;SqlOpened=$false;CredentialValuesEmitted=$false}|ConvertTo-Json -Compress
        return
    }
    $manifestFile=$null;$manifest=$null
    if($Mode -eq 'AssertConversation'){
        if($ConversationId -eq [Guid]::Empty){throw 'SPEC007_DEV_CONVERSATION_ID_REQUIRED_BEFORE_READ'}
        if($ViewId -ne [Guid]::Empty -or $OperationId -ne [Guid]::Empty -or -not[string]::IsNullOrWhiteSpace($ManifestPath)){throw 'SPEC007_DEV_CONVERSATION_READ_ONLY_ARGUMENTS_INVALID'}
    }
    if($Mode -in @('Load','Verify','Reset')){$manifestFile=Resolve-ManifestFile}
    if($Mode -eq 'Load' -and ($ConversationId -eq [Guid]::Empty -or $ViewId -eq [Guid]::Empty -or $OperationId -eq [Guid]::Empty)){throw 'SPEC007_DEV_OWN_FLOW_IDS_REQUIRED_BEFORE_LOAD'}
    if($Mode -in @('Verify','Reset')){
        if(-not(Test-Path -LiteralPath $manifestFile -PathType Leaf)){throw 'SPEC007_DEV_MANIFEST_NOT_FOUND'}
        $manifest=[IO.File]::ReadAllText($manifestFile)|ConvertFrom-Json
        if($manifest.Target -cne 'Dev' -or $manifest.Server -cne $server -or $manifest.Database -cne $database){throw 'SPEC007_DEV_MANIFEST_TARGET_MISMATCH'}
        $originalConversation=[Guid]$manifest.Identity.ConversationId
        if($ConversationId -eq [Guid]::Empty){$ConversationId=$originalConversation}
        if($ConversationId -ne $originalConversation){throw 'SPEC007_DEV_CONVERSATION_MANIFEST_MISMATCH'}
        $null=Synthetic-Data $manifest
    }
    $qa=Read-AuthorizedSection '# Usuario ADMIN portal FARO (QA)' @('userName')
    $dbSecret=Read-AuthorizedSection '#DB development' @('userName','password')
    if($dbSecret.userName -cne $readerLogin){throw 'SPEC007_DEV_SQL_PRINCIPAL_SOURCE_MISMATCH'}
    Add-Type -AssemblyName System.Data
    $builder=[Data.SqlClient.SqlConnectionStringBuilder]::new()
    $builder['Data Source']=$server;$builder['Initial Catalog']=$database;$builder['User ID']=$readerLogin;$builder['Password']=$dbSecret.password
    $builder['Pooling']=$false;$builder['Connect Timeout']=10;$builder['Encrypt']=$true;$builder['TrustServerCertificate']=$true;$builder['Application Name']='Faro_SPEC007_DEV_Fixture'
    $connection=[Data.SqlClient.SqlConnection]::new($builder.ConnectionString);$builder.Clear();$connection.Open()
    $command=Command $options;try{$null=$command.ExecuteNonQuery()}finally{$command.Dispose()}
    if(([string](Scalar 'SELECT DB_NAME();')) -cne $database -or ([string](Scalar 'SELECT ORIGINAL_LOGIN();')) -cne $readerLogin){throw 'SPEC007_DEV_EFFECTIVE_TARGET_MISMATCH'}
    $actor=Resolve-OneGuid 'SELECT Id FROM security.Users WHERE UserName=@name OR Email=@name;' @{'@name'=[string]$qa.userName}
    $application=Resolve-OneGuid "SELECT Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;" @{}
    $command=Command 'EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId=@actor,@OperatorApplicationId=@app;' @{'@actor'=$actor;'@app'=$application}
    try{$null=$command.ExecuteNonQuery()}finally{$command.Dispose()}
    if($manifest -and ([Guid]$manifest.Identity.OperatorUserId -ne $actor -or [Guid]$manifest.Identity.OperatorApplicationId -ne $application)){throw 'SPEC007_DEV_MANIFEST_ACTOR_MISMATCH'}
    $setNames=@('ANSI_NULLS','ANSI_PADDING','ANSI_WARNINGS','ARITHABORT','CONCAT_NULL_YIELDS_NULL','QUOTED_IDENTIFIER','NUMERIC_ROUNDABORT');$sets=@{}
    foreach($name in $setNames){$value=[int](Scalar ("SELECT CONVERT(int,SESSIONPROPERTY('"+$name+"'));"));$sets[$name]=$value;if($value -ne $(if($name -eq 'NUMERIC_ROUNDABORT'){0}else{1})){throw 'SPEC007_DEV_SET_OPTIONS_INVALID'}}
    if($Mode -eq 'AssertConversation'){
        $owned=[int](Scalar 'SELECT CASE WHEN EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@conversation AND OwnerUserId=@actor AND OwnerApplicationId=@app) THEN 1 ELSE 0 END;' @{'@conversation'=$ConversationId;'@actor'=$actor;'@app'=$application}) -eq 1
        if(-not $owned){throw 'SPEC007_DEV_CONVERSATION_NOT_OWNED_OR_NOT_AVAILABLE'}
        $definition=[string](Scalar "SELECT OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_GetConversation',N'P'));")
        $approvedSource=Join-Path $repoRoot '..\API_dev\DataBase\RAG-MarVirtual\006_SPEC005_Presentation.sql'
        $source=if(Test-Path -LiteralPath $approvedSource -PathType Leaf){[IO.File]::ReadAllText($approvedSource)}else{''}
        $proof=Conversation-ProcedureEvidence $definition $source
        $definition=$null;$source=$null
        [pscustomobject]@{Mode=$Mode;Identity=$Identity;Result='PASS';TargetMatched=$true;ReaderPrincipalMatched=$true;ChatAuthorized=$true;ActorResolved=$true;ApplicationResolved=$true;ConversationOwnershipChecked=$true;ConversationOwned=$owned;ProcedureMetadataAvailable=$proof.MetadataAvailable;ProcedureApprovedSourceAvailable=$proof.ApprovedSourceAvailable;ProcedureMatchesApprovedSource=$proof.MatchesApprovedSource;ProcedureAuthorizationGuardAccredited=$proof.AuthorizationGuardAccredited;ProcedureOwnershipFiltersAccredited=$proof.OwnershipFiltersAccredited;SessionOptions=$sets;ReadOnly=$true;CredentialValuesEmitted=$false;RealContentEmitted=$false}|ConvertTo-Json -Depth 4
        return
    }
    $companies=[int](Scalar 'SELECT COUNT(*) FROM security.GeneralCompanies;');$assignments=[int](Scalar 'SELECT COUNT(*) FROM security.CompanyApplications;')
    $flowChecked=$false
    if($ViewId -ne [Guid]::Empty -or $OperationId -ne [Guid]::Empty){
        if($ConversationId -eq [Guid]::Empty -or $ViewId -eq [Guid]::Empty -or $OperationId -eq [Guid]::Empty){throw 'SPEC007_DEV_COMPLETE_FLOW_IDS_REQUIRED'}
        $sql='SELECT CASE WHEN EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationViews v JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId WHERE v.OperatorUserId=@actor AND v.OperatorApplicationId=@app AND v.ConversationId=@conversation AND v.ViewId=@view AND o.OperationId=@operation'
        if($Mode -eq 'Load'){$sql+=" AND v.IsCurrent=1 AND o.State IN('CAPTURING','READY') AND o.ExpiresAtUtc>SYSUTCDATETIME() AND EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations c WHERE c.ConversationId=v.ConversationId AND c.OwnerUserId=@actor AND c.OwnerApplicationId=@app)"}
        $sql+=') THEN 1 ELSE 0 END;'
        if([int](Scalar $sql @{'@actor'=$actor;'@app'=$application;'@conversation'=$ConversationId;'@view'=$ViewId;'@operation'=$OperationId}) -ne 1){throw 'SPEC007_DEV_FLOW_NOT_OWNED_OR_NOT_CURRENT'}
        $flowChecked=$true
    }
    if($Mode -eq 'DryRunIdentity'){
        [pscustomobject]@{Mode=$Mode;Identity=$Identity;Result='PASS';TargetMatched=$true;ReaderPrincipalMatched=$true;ChatAuthorized=$true;ActorResolved=$true;ApplicationResolved=$true;ConversationOwnershipChecked=$false;FlowOwnershipChecked=$flowChecked;BaselineCompanies=$companies;BaselineCompanyApplications=$assignments;SessionOptions=$sets;Writes=0;CredentialValuesEmitted=$false}|ConvertTo-Json -Depth 4
        return
    }
    if($Mode -eq 'Load' -and ($companies -ne 5 -or $assignments -ne 10)){throw 'SPEC007_DEV_INITIAL_BASELINE_CHANGED'}
    $connection.Dispose();$connection=$null
    $previousPassword=[Environment]::GetEnvironmentVariable('SPEC007_SQL_PASSWORD','Process');[Environment]::SetEnvironmentVariable('SPEC007_SQL_PASSWORD',[string]$dbSecret.password,'Process');$passwordStaged=$true
    $common=@{Target='Dev';ServerInstance=$server;Database=$database;ManifestPath=$ManifestPath;OperatorUserId=$actor;OperatorApplicationId=$application;ConversationId=$ConversationId}
    if($Mode -eq 'Load'){
        & $fixturePath @common -Mode Load -DevWriteAuthorized | Out-Null
        & $fixturePath @common -Mode Verify -ExpectedNewCompanyCount 0 -TrackViewId @($ViewId) -TrackOperationId @($OperationId) | Out-Null
    }elseif($Mode -eq 'Verify'){
        $track=@{};if($flowChecked){$track.TrackViewId=@($ViewId);$track.TrackOperationId=@($OperationId)}
        & $fixturePath @common @track -Mode Verify -ExpectedNewCompanyCount $ExpectedNewCompanyCount | Out-Null
    }else{& $fixturePath @common -Mode Reset -DevWriteAuthorized | Out-Null}
    $saved=[IO.File]::ReadAllText($manifestFile)|ConvertFrom-Json
    $data=if($Mode -ne 'Reset'){Synthetic-Data $saved}else{$null}
    [pscustomobject]@{Mode=$Mode;Identity=$Identity;Result='PASS';ManifestPath=$ManifestPath;State=$saved.State;ExpectedNewCompanyCount=$ExpectedNewCompanyCount;FlowOwnershipChecked=$flowChecked;RawDataSource=$data;CredentialValuesEmitted=$false}|ConvertTo-Json -Depth 8
}
catch{
    $ex=$_.Exception;while($ex -and -not($ex -is [Data.SqlClient.SqlException])){$ex=$ex.InnerException}
    if($ex){throw ('SPEC007_DEV_FIXTURE_SQL_ERROR_'+$ex.Number)}
    if($_.Exception.Message -in @('SPEC007_DEV_SECRET_SECTION_MISSING: # Usuario ADMIN portal FARO (QA)','SPEC007_DEV_SECRET_SECTION_MISSING: #DB development')){throw $_.Exception.Message}
    if($_.Exception.Message -match '^SPEC007_(DEV|FIXTURE|MANIFEST|PENDING|RUN|ISOLATED|DATABASE|EFFECTIVE|SECRET|TARGET|RECORDED|CANDIDATE|FOREIGN|COMPANY|OPERATION|TRIGGER|CASCADE|METADATA|RESET|SYNTHETIC|CONTROL|ASSIGNMENTS|RESERVED|OWNERSHIP|INBOUND|UNSUPPORTED)[A-Z0-9_: #\-()]*$'){throw $_.Exception.Message}
    throw ('SPEC007_DEV_FIXTURE_EXECUTION_FAILED_'+$_.Exception.GetType().Name+'_LINE_'+$_.InvocationInfo.ScriptLineNumber)
}
finally{
    if($connection){$connection.Dispose()}
    if($passwordStaged){[Environment]::SetEnvironmentVariable('SPEC007_SQL_PASSWORD',$previousPassword,'Process')}
    if($qa){$qa.Clear()};if($dbSecret){$dbSecret.Clear()};$previousPassword=$null
}
