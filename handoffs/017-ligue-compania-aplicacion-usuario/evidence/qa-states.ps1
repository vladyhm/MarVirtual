param([string]$Receipt)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$b=[System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev'
$b['Password']=$env:FARO_SQL_TEMP_PASSWORD;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true
$c=[System.Data.SqlClient.SqlConnection]::new($b.ConnectionString)
$tx=$null
try {
 $f=Get-Content -Raw $Receipt|ConvertFrom-Json
 $c.Open();$cmd=$c.CreateCommand();$cmd.CommandText="SELECT DB_NAME()+'|'+USER_NAME()"
 if($cmd.ExecuteScalar() -ne 'MarVirtualDb_Dev|marvirtual_dev'){throw 'DB_CONTEXT_MISMATCH'}
 $cmd.CommandText="SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=@n"
 [void]$cmd.Parameters.AddWithValue('@u',[guid]$f.userId);[void]$cmd.Parameters.AddWithValue('@n','qa017_'+$f.marker)
 if($cmd.ExecuteScalar() -ne 1){throw 'OWNERSHIP_UNVERIFIED'}
 $cmd.Parameters.Clear()
 $tx=$c.BeginTransaction();$cmd.Transaction=$tx
 $cmd.CommandType=[System.Data.CommandType]::StoredProcedure;$cmd.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
 [void]$cmd.Parameters.AddWithValue('@Action','SAVE');[void]$cmd.Parameters.AddWithValue('@ActorId',[guid]$f.userId)
 [void]$cmd.Parameters.AddWithValue('@GeneralCompanyId',[guid]$f.companyId);[void]$cmd.Parameters.AddWithValue('@ApplicationId',[guid]$f.applicationId);[void]$cmd.Parameters.AddWithValue('@UserId',[guid]$f.userId)
 $reader=$cmd.ExecuteReader();if(-not $reader.Read() -or $reader.GetString(0) -ne 'CREATED'){throw 'BASELINE_FAILED'};$reader.Close()
 $cmd.Parameters.Clear();$cmd.CommandType=[System.Data.CommandType]::Text
 $cmd.CommandText="UPDATE security.UserCompanyApplications SET IsActive=0 WHERE GeneralCompanyId=@c AND ApplicationId=@a AND UserId=@u; SELECT @@ROWCOUNT"
 [void]$cmd.Parameters.AddWithValue('@c',[guid]$f.companyId);[void]$cmd.Parameters.AddWithValue('@a',[guid]$f.applicationId);[void]$cmd.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($cmd.ExecuteScalar() -ne 1){throw 'EXPECTED_OWNED_LINK'}
 $cmd.Parameters.Clear()
 [void]$cmd.Parameters.AddWithValue('@GeneralCompanyId',[guid]$f.companyId)
 [void]$cmd.Parameters.AddWithValue('@ApplicationId',[guid]$f.applicationId)
 [void]$cmd.Parameters.AddWithValue('@UserId',[guid]$f.userId)
 foreach($action in 'STATUS','SAVE'){
  $cmd.CommandType=[System.Data.CommandType]::StoredProcedure;$cmd.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
  [void]$cmd.Parameters.AddWithValue('@Action',$action);[void]$cmd.Parameters.AddWithValue('@ActorId',[guid]$f.userId)
  $reader=$cmd.ExecuteReader();if(-not $reader.Read()){throw 'NO_RESULT'}
  $state=$reader.GetString(0);$reader.Close()
  if($state -ne 'INACTIVE'){throw 'INACTIVE_NOT_PRESERVED'}
  "$action|$state";$cmd.Parameters.RemoveAt('@Action');$cmd.Parameters.RemoveAt('@ActorId')
 }
 $tx.Rollback();$tx=$null
 'OUTER_TRANSACTION|ROLLED_BACK'
} finally {if($tx){try{$tx.Rollback()}catch{}};$c.Dispose();$b.Clear();Remove-Item Env:FARO_SQL_TEMP_PASSWORD -ErrorAction SilentlyContinue}
