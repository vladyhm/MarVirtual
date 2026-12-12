[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$root=(Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$fixture=Join-Path $PSScriptRoot 'Invoke-Spec007Fixture.ps1'
$testId=[Guid]::NewGuid();$database='FaroSpec007_'+$testId.ToString('N')
$outRelative='handoffs/007-alta-compania-chat/evidence/DEV-fixture-selftest-'+$testId.ToString('N')
$out=Join-Path $root $outRelative
[IO.Directory]::CreateDirectory($out)|Out-Null
$manifestRelative=$outRelative+'/fixture.json'
$manifestPath=Join-Path $root $manifestRelative
$results=[Collections.Generic.List[object]]::new()
$master=$null;$db=$null;$created=$false;$cleaned=$false
function Exec([Data.SqlClient.SqlConnection]$Connection,[string]$Sql,[hashtable]$Parameters=@{}){
    $c=$Connection.CreateCommand();$c.CommandText=$Sql;$c.CommandTimeout=30
    foreach($k in $Parameters.Keys){$null=$c.Parameters.AddWithValue($k,$Parameters[$k])}
    try{$null=$c.ExecuteNonQuery()}finally{$c.Dispose()}
}
function Scalar([Data.SqlClient.SqlConnection]$Connection,[string]$Sql,[hashtable]$Parameters=@{}){
    $c=$Connection.CreateCommand();$c.CommandText=$Sql;$c.CommandTimeout=30
    foreach($k in $Parameters.Keys){$null=$c.Parameters.AddWithValue($k,$Parameters[$k])}
    try{return $c.ExecuteScalar()}finally{$c.Dispose()}
}
function Require([bool]$Condition,[string]$Message){if(-not $Condition){throw $Message}}
function Case([string]$Id,[scriptblock]$Body){
    try{& $Body;$results.Add([pscustomobject]@{Id=$Id;Status='PASS'});Write-Output ($Id+': PASS')}
    catch{$results.Add([pscustomobject]@{Id=$Id;Status='FAIL';Error=$_.Exception.Message});throw}
}
function ExpectBlocked([scriptblock]$Body,[string]$Code){
    $blocked=$false
    try{& $Body}catch{if($_.Exception.Message -like ('*'+$Code+'*')){$blocked=$true}else{throw}}
    Require $blocked ('Expected sanitized refusal '+$Code)
}
function ReadManifest{return ([IO.File]::ReadAllText($manifestPath)|ConvertFrom-Json)}
try{
    $master=[Data.SqlClient.SqlConnection]::new('Data Source=(localdb)\MSSQLLocalDB;Initial Catalog=master;Integrated Security=True;Pooling=False;Connect Timeout=15')
    $master.Open();Require ((Scalar $master "SELECT CONVERT(int,SERVERPROPERTY('IsLocalDB'));") -eq 1) 'LocalDB required'
    Exec $master ('CREATE DATABASE ['+$database+'];');$created=$true
    $db=[Data.SqlClient.SqlConnection]::new(('Data Source=(localdb)\MSSQLLocalDB;Initial Catalog='+$database+';Integrated Security=True;Pooling=False;Connect Timeout=15'))
    $db.Open()
    Exec $db 'SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON; SET QUOTED_IDENTIFIER ON; SET NUMERIC_ROUNDABORT OFF;'
    Exec $db 'CREATE TABLE dbo.Spec007FixtureMarker(RunId uniqueidentifier NOT NULL PRIMARY KEY); INSERT dbo.Spec007FixtureMarker VALUES(@id);' @{'@id'=$testId}
    Exec $db 'CREATE SCHEMA security;'
    Exec $db 'CREATE SCHEMA MARVIRTUAL;'
    Exec $db @'
CREATE TABLE security.GeneralCompanies(
 Id uniqueidentifier NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
 Code nvarchar(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL UNIQUE,
 Name nvarchar(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 IsActive bit NOT NULL DEFAULT(1),CreatedAt datetime2(7) NOT NULL DEFAULT SYSUTCDATETIME(),
 FaroCodeKey AS (LTRIM(RTRIM(Code)) COLLATE SQL_Latin1_General_CP1_CI_AS) PERSISTED,
 FaroNameKey AS (LTRIM(RTRIM(Name)) COLLATE SQL_Latin1_General_CP1_CI_AS) PERSISTED);
CREATE UNIQUE INDEX UX_Fixture_Code ON security.GeneralCompanies(FaroCodeKey);
CREATE UNIQUE INDEX UX_Fixture_Name ON security.GeneralCompanies(FaroNameKey);
CREATE TABLE security.CompanyApplications(GeneralCompanyId uniqueidentifier NOT NULL REFERENCES security.GeneralCompanies(Id),ApplicationId uniqueidentifier NOT NULL,IsActive bit NOT NULL DEFAULT(1),PRIMARY KEY(GeneralCompanyId,ApplicationId));
CREATE TABLE MARVIRTUAL.CompanyRegistrationViews(ViewId uniqueidentifier NOT NULL PRIMARY KEY,OperatorUserId uniqueidentifier NOT NULL,OperatorApplicationId uniqueidentifier NOT NULL,ConversationId uniqueidentifier NOT NULL,ClientViewNonce uniqueidentifier NOT NULL,IsCurrent bit NOT NULL);
CREATE TABLE MARVIRTUAL.CompanyRegistrationOperations(OperationId uniqueidentifier NOT NULL PRIMARY KEY,ViewId uniqueidentifier NOT NULL REFERENCES MARVIRTUAL.CompanyRegistrationViews(ViewId),State nvarchar(20) NOT NULL,CompanyId uniqueidentifier NULL REFERENCES security.GeneralCompanies(Id));
CREATE TABLE dbo.Spec007ForeignLink(Id uniqueidentifier NOT NULL PRIMARY KEY,CompanyId uniqueidentifier NOT NULL REFERENCES security.GeneralCompanies(Id));
'@
    $operator=[Guid]::NewGuid();$app=[Guid]::NewGuid();$conversation=[Guid]::NewGuid()
    Case 'F001-target-guard' {
        ExpectBlocked {& $fixture -Mode Load -ManifestPath ($outRelative+'/denied.json') -Database 'MarVirtualDb_Dev'} 'SPEC007_ISOLATED_TARGET_DENIED'
        Require (-not (Test-Path -LiteralPath (Join-Path $out 'denied.json'))) 'Denied target must not create manifest'
    }
    Case 'F002-load-verify-boundaries' {
        & $fixture -Mode Load -ManifestPath $manifestRelative -Database $database -OperatorUserId $operator -OperatorApplicationId $app -ConversationId $conversation
        & $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database
        $m=ReadManifest
        Require ($m.Companies.Count -eq 7) 'Seven synthetic companies required'
        Require (@($m.Companies|Where-Object{$_.Code.Length -eq 49 -and $_.Name.Length -eq 99}).Count -eq 1) '49/99 boundaries missing'
        Require (@($m.Companies|Where-Object{$_.Code.Length -eq 50 -and $_.Name.Length -eq 100}).Count -eq 1) '50/100 boundaries missing'
        Require ($m.Boundaries.Code51.Length -eq 51 -and $m.Boundaries.Name101.Length -eq 101) 'Rejected boundary inputs missing'
        Require ($m.Boundaries.CodeSurrogatePair50.Length -eq 50 -and $m.Boundaries.NameSurrogatePair100.Length -eq 100) 'UTF16 capacity vectors missing'
        Require ((Scalar $db 'SELECT COUNT(*) FROM security.CompanyApplications;') -eq 0) 'Fixture must not assign applications'
    }
    Case 'F003-control-content-blocks-reset' {
        $m=ReadManifest;$control=@($m.Companies|Where-Object{$_.Key -eq 'CONTROL'})[0]
        Exec $db 'UPDATE security.GeneralCompanies SET Name=@name WHERE Id=@id;' @{'@name'=($control.Name+' tampered');'@id'=[Guid]$control.Id}
        ExpectBlocked {& $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database} 'SPEC007_FIXTURE_SQL_ERROR_51909'
        ExpectBlocked {& $fixture -Mode Reset -ManifestPath $manifestRelative -Database $database} 'SPEC007_FIXTURE_SQL_ERROR_51909'
        Require ((Scalar $db 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 7) 'Failed reset must be atomic'
        Exec $db 'UPDATE security.GeneralCompanies SET Name=@name WHERE Id=@id;' @{'@name'=$control.Name;'@id'=[Guid]$control.Id}
    }
    Case 'F004-new-company-exact-once-and-no-assignments' {
        $m=ReadManifest
        Exec $db 'INSERT security.GeneralCompanies(Code,Name) VALUES(@code,@name);' @{'@code'=$m.Candidate.Code;'@name'=$m.Candidate.Name}
        ExpectBlocked {& $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database} 'SPEC007_FIXTURE_SQL_ERROR_51910'
        & $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database -ExpectedNewCompanyCount 1
        $m=ReadManifest;Require ([Guid]$m.Candidate.Id -ne [Guid]::Empty) 'Created candidate ID must be recorded'
        Exec $db 'INSERT security.CompanyApplications(GeneralCompanyId,ApplicationId) VALUES(@id,@app);' @{'@id'=[Guid]$m.Candidate.Id;'@app'=$app}
        ExpectBlocked {& $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database -ExpectedNewCompanyCount 1} 'SPEC007_FIXTURE_SQL_ERROR_51907'
        ExpectBlocked {& $fixture -Mode Reset -ManifestPath $manifestRelative -Database $database} 'SPEC007_FIXTURE_SQL_ERROR_51907'
        Require ((Scalar $db 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 8) 'Assignment rejection must preserve companies'
        Exec $db 'DELETE security.CompanyApplications WHERE GeneralCompanyId=@id AND ApplicationId=@app;' @{'@id'=[Guid]$m.Candidate.Id;'@app'=$app}
    }
    $ownView=[Guid]::NewGuid();$foreignView=[Guid]::NewGuid();$ownOperation=[Guid]::NewGuid();$foreignOperator=[Guid]::NewGuid()
    Case 'F005-track-owned-operations-refuse-foreign-view' {
        $m=ReadManifest
        Exec $db 'INSERT MARVIRTUAL.CompanyRegistrationViews VALUES(@own,@user,@app,@conversation,NEWID(),1),(@foreign,@foreignUser,@app,@conversation,NEWID(),0);' @{'@own'=$ownView;'@user'=$operator;'@app'=$app;'@conversation'=$conversation;'@foreign'=$foreignView;'@foreignUser'=$foreignOperator}
        Exec $db 'INSERT MARVIRTUAL.CompanyRegistrationOperations VALUES(@operation,@view,N''COMMITTED'',@company);' @{'@operation'=$ownOperation;'@view'=$ownView;'@company'=[Guid]$m.Candidate.Id}
        ExpectBlocked {& $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database -ExpectedNewCompanyCount 1 -TrackViewId $foreignView} 'SPEC007_FIXTURE_SQL_ERROR_51917'
        & $fixture -Mode Verify -ManifestPath $manifestRelative -Database $database -ExpectedNewCompanyCount 1 -TrackViewId $ownView -TrackOperationId $ownOperation
        $m=ReadManifest;Require ($m.Views.Count -eq 1 -and $m.Operations.Count -eq 1) 'Only explicit owned IDs recorded'
    }
    Case 'F006-inbound-foreign-dependency-blocks-atomically' {
        $m=ReadManifest;$control=@($m.Companies|Where-Object{$_.Key -eq 'CONTROL'})[0];$link=[Guid]::NewGuid()
        Exec $db 'INSERT dbo.Spec007ForeignLink VALUES(@link,@company);' @{'@link'=$link;'@company'=[Guid]$control.Id}
        ExpectBlocked {& $fixture -Mode Reset -ManifestPath $manifestRelative -Database $database} 'SPEC007_FIXTURE_SQL_ERROR_51922'
        Require ((Scalar $db 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@id;' @{'@id'=$ownOperation}) -eq 1) 'Failed reset must roll back deletion of owned operations'
        Exec $db 'DELETE dbo.Spec007ForeignLink WHERE Id=@id;' @{'@id'=$link}
    }
    Case 'F007-reset-only-owned-idempotent' {
        & $fixture -Mode Reset -ManifestPath $manifestRelative -Database $database
        Require ((Scalar $db 'SELECT COUNT(*) FROM security.GeneralCompanies;') -eq 0) 'Owned companies must be gone'
        Require ((Scalar $db 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations;') -eq 0) 'Owned operation must be gone'
        Require ((Scalar $db 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ViewId=@id;' @{'@id'=$foreignView}) -eq 1) 'Untracked foreign view must remain'
        & $fixture -Mode Reset -ManifestPath $manifestRelative -Database $database
    }
    Case 'F008-reset-receipt-recovery' {
        $m=ReadManifest;$m.State='RESET_PENDING'
        [IO.File]::WriteAllText($manifestPath,($m|ConvertTo-Json -Depth 12),[Text.UTF8Encoding]::new($false))
        & $fixture -Mode Reset -ManifestPath $manifestRelative -Database $database
        Require ((ReadManifest).State -eq 'RESET') 'Completed SQL reset must recover its final receipt'
        Require ((Scalar $db 'SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ViewId=@id;' @{'@id'=$foreignView}) -eq 1) 'Receipt recovery must preserve foreign view'
    }
}
finally{
    if($db){$db.Dispose()}
    if($created -and $master -and $master.State -eq 'Open'){
        Require ($database -ceq ('FaroSpec007_'+$testId.ToString('N'))) 'Cleanup exact database mismatch'
        Require ((Scalar $master "SELECT CONVERT(int,SERVERPROPERTY('IsLocalDB'));") -eq 1) 'Cleanup requires LocalDB'
        $guard=[Data.SqlClient.SqlConnection]::new(('Data Source=(localdb)\MSSQLLocalDB;Initial Catalog='+$database+';Integrated Security=True;Pooling=False'))
        try{$guard.Open();Require ((Scalar $guard 'SELECT COUNT(*) FROM dbo.Spec007FixtureMarker WHERE RunId=@id;' @{'@id'=$testId}) -eq 1) 'Cleanup ownership marker mismatch'}finally{$guard.Dispose()}
        Exec $master ('DROP DATABASE ['+$database+'];');$cleaned=$true
    }
    if($master){$master.Dispose()}
    $summary=[pscustomobject]@{Spec='007';Producer='Developer';RecordedAt=(Get-Date).ToString('o');TimeZone='America/Mexico_City';Database=$database;LocalDbOnly=$true;DatabaseRemoved=$cleaned;Cases=@($results);Scope='Fixture with representative company/index/operation schema, not API/provider end-to-end or DEV migration';Files=@{FixtureScript=(Get-FileHash -LiteralPath $fixture -Algorithm SHA256).Hash;FixtureSql=(Get-FileHash -LiteralPath (Join-Path $PSScriptRoot 'fixtures\CompanyRegistration.Dev.sql') -Algorithm SHA256).Hash}}
    [IO.File]::WriteAllText((Join-Path $out 'results.json'),($summary|ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))
}
Write-Output ('Evidence: '+$outRelative+'/results.json')
