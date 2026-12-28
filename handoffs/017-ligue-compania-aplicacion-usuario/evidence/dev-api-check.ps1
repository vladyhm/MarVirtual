param([string]$Receipt)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$b=[System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev'
$b['Password']=$env:FARO_SQL_TEMP_PASSWORD;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true
$c=[System.Data.SqlClient.SqlConnection]::new($b.ConnectionString)
try {
 $f=Get-Content -Raw $Receipt|ConvertFrom-Json
 foreach($v in @($f.companyId,$f.applicationId,$f.userId)){[void][guid]::Parse($v)}
 $c.Open();$cmd=$c.CreateCommand();$cmd.CommandText="SELECT DB_NAME()+'|'+USER_NAME()"
 if($cmd.ExecuteScalar() -ne 'MarVirtualDb_Dev|marvirtual_dev'){throw 'DB_CONTEXT_MISMATCH'}
 $cmd.CommandText="SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=@n"
 [void]$cmd.Parameters.AddWithValue('@u',[guid]$f.userId)
 [void]$cmd.Parameters.AddWithValue('@n','qa017_'+$f.marker)
 if($cmd.ExecuteScalar() -ne 1){throw 'OWNERSHIP_UNVERIFIED'}
 $cmd.Parameters.Clear()
 foreach($action in 'STATUS','SAVE','SAVE'){
  $cmd.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
  $cmd.CommandType=[System.Data.CommandType]::StoredProcedure
  [void]$cmd.Parameters.AddWithValue('@Action',$action)
  [void]$cmd.Parameters.AddWithValue('@GeneralCompanyId',[guid]$f.companyId)
  [void]$cmd.Parameters.AddWithValue('@ApplicationId',[guid]$f.applicationId)
  [void]$cmd.Parameters.AddWithValue('@UserId',[guid]$f.userId)
  [void]$cmd.Parameters.AddWithValue('@ActorId',[guid]$f.userId)
  # Solo repetición de la fila sintética existente; el actor no se persiste.
  $reader=$cmd.ExecuteReader(); if(-not $reader.Read()){throw 'NO_RESULT'}
  $state=$reader.GetString(0);$reader.Close()
  if(($action -eq 'STATUS' -and $state -ne 'ACTIVE') -or ($action -eq 'SAVE' -and $state -ne 'ALREADY_LINKED')){throw 'UNEXPECTED_STATE'}
  "$action|$state";$cmd.Parameters.Clear()
 }
} finally {$c.Dispose();$b.Clear();Remove-Item Env:FARO_SQL_TEMP_PASSWORD -ErrorAction SilentlyContinue}
