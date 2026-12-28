param([string]$Receipt)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$f=Get-Content -Raw $Receipt|ConvertFrom-Json
$b=[System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev'
$b['Password']=$env:FARO_SQL_TEMP_PASSWORD;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true
$c=[System.Data.SqlClient.SqlConnection]::new($b.ConnectionString);$tx=$null
try{
 $c.Open();$q=$c.CreateCommand();$q.CommandText="SELECT DB_NAME()+'|'+USER_NAME()"
 if($q.ExecuteScalar() -ne 'MarVirtualDb_Dev|marvirtual_dev'){throw 'DB_CONTEXT_MISMATCH'}
 $q.CommandText="SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=@n"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId);[void]$q.Parameters.AddWithValue('@n','qa017_'+$f.marker)
 if($q.ExecuteScalar() -ne 1){throw 'OWNERSHIP_UNVERIFIED'}
 foreach($case in 'INACTIVE_COMPANY','INACTIVE_APP','CROSSED'){
  $tx=$c.BeginTransaction();$q.Transaction=$tx;$q.Parameters.Clear()
  $company=[guid]::NewGuid();$app=[guid]::NewGuid()
  $q.CommandType=[System.Data.CommandType]::Text
  $q.CommandText="INSERT security.GeneralCompanies(Id,Code,Name,IsActive) VALUES(@c,@code,@code,0); INSERT security.Applications(Id,Code,Name,IsActive) VALUES(@a,@code,@code,0);"
  [void]$q.Parameters.AddWithValue('@c',$company);[void]$q.Parameters.AddWithValue('@a',$app)
  [void]$q.Parameters.AddWithValue('@code','QA017_'+$f.marker)
  [void]$q.ExecuteNonQuery()
  if($case -eq 'CROSSED'){
   $q.CommandText="UPDATE security.Applications SET IsActive=1 WHERE Id=@a";[void]$q.ExecuteNonQuery()
  }
  $q.Parameters.Clear();$q.CommandType=[System.Data.CommandType]::StoredProcedure;$q.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
  [void]$q.Parameters.AddWithValue('@Action','SAVE');[void]$q.Parameters.AddWithValue('@ActorId',[guid]$f.userId)
  [void]$q.Parameters.AddWithValue('@GeneralCompanyId',$(if($case -eq 'INACTIVE_COMPANY'){$company}else{[guid]$f.companyId}))
  [void]$q.Parameters.AddWithValue('@ApplicationId',$(if($case -eq 'INACTIVE_APP' -or $case -eq 'CROSSED'){$app}else{[guid]$f.applicationId}))
  [void]$q.Parameters.AddWithValue('@UserId',[guid]$f.userId)
  try{[void]$q.ExecuteNonQuery();throw 'INELIGIBLE_ACCEPTED'}
  catch [System.Data.SqlClient.SqlException]{if($_.Exception.Number -ne 51703){throw};"$case|REJECTED"}
  # El procedimiento revierte la transacción exterior al detectar el error.
  try{$tx.Rollback()}catch{};$tx=$null;$q.Transaction=$null
  $q.CommandType=[System.Data.CommandType]::Text;$q.Parameters.Clear()
  $q.CommandText="SELECT (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Id=@c)+(SELECT COUNT(*) FROM security.Applications WHERE Id=@a)+(SELECT COUNT(*) FROM security.UserCompanyApplications WHERE UserId=@u)"
  [void]$q.Parameters.AddWithValue('@c',$company);[void]$q.Parameters.AddWithValue('@a',$app);[void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
  if($q.ExecuteScalar() -ne 0){throw 'RESIDUE'}
 }
 'POSTCHECK|NO_RESIDUE'
}finally{if($tx){try{$tx.Rollback()}catch{}};$c.Dispose();$b.Clear();Remove-Item Env:FARO_SQL_TEMP_PASSWORD -ErrorAction SilentlyContinue}
