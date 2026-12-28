param([string]$Receipt)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$f=Get-Content -Raw $Receipt|ConvertFrom-Json
$b=[System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev'
$b['Password']=$env:FARO_SQL_TEMP_PASSWORD;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true
$cs=$b.ConnectionString
$c=[System.Data.SqlClient.SqlConnection]::new($cs)
try {
 $c.Open();$q=$c.CreateCommand();$q.CommandText="SELECT DB_NAME()+'|'+USER_NAME()"
 if($q.ExecuteScalar() -ne 'MarVirtualDb_Dev|marvirtual_dev'){throw 'DB_CONTEXT_MISMATCH'}
 $q.CommandText="SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=@n"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId);[void]$q.Parameters.AddWithValue('@n','qa017_'+$f.marker)
 if($q.ExecuteScalar() -ne 1){throw 'OWNERSHIP_UNVERIFIED'}
 $q.Parameters.Clear()
 $q.CommandText="SELECT COUNT(*) FROM security.UserCompanyApplications WHERE UserId=@u"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($q.ExecuteScalar() -ne 0){throw 'BASELINE_NOT_EMPTY'}
 $jobs=@()
 try {
  for($i=0;$i -lt 4;$i++){
   $conn=[System.Data.SqlClient.SqlConnection]::new($cs);$conn.Open()
   $cmd=$conn.CreateCommand();$cmd.CommandType=[System.Data.CommandType]::StoredProcedure
   $cmd.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
   [void]$cmd.Parameters.AddWithValue('@Action','SAVE');[void]$cmd.Parameters.AddWithValue('@ActorId',[guid]$f.userId)
   [void]$cmd.Parameters.AddWithValue('@GeneralCompanyId',[guid]$f.companyId)
   [void]$cmd.Parameters.AddWithValue('@ApplicationId',[guid]$f.applicationId)
   [void]$cmd.Parameters.AddWithValue('@UserId',[guid]$f.userId)
   $jobs+=@{connection=$conn;task=$cmd.ExecuteScalarAsync()}
  }
  $states=@($jobs|ForEach-Object {$_.task.GetAwaiter().GetResult()})
  if(@($states|Where-Object {$_ -eq 'CREATED'}).Count -ne 1 -or @($states|Where-Object {$_ -eq 'ALREADY_LINKED'}).Count -ne 3){throw 'CONCURRENCY_FAILED'}
  if($q.ExecuteScalar() -ne 1){throw 'DUPLICATE_COUNT'}
  'CONCURRENT|CREATED=1|ALREADY_LINKED=3|ROWS=1'
 } finally {foreach($job in $jobs){$job.connection.Dispose()}}
} finally {$c.Dispose();$b.Clear();$cs='';Remove-Item Env:FARO_SQL_TEMP_PASSWORD -ErrorAction SilentlyContinue}
