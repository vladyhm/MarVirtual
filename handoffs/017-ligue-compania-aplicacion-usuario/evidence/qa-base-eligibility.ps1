param([string]$Receipt)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$f=Get-Content -Raw $Receipt|ConvertFrom-Json
$b=[System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev'
$b['Password']=$env:FARO_SQL_TEMP_PASSWORD;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true
$c=[System.Data.SqlClient.SqlConnection]::new($b.ConnectionString);$tx=$null
try {
 $c.Open();$q=$c.CreateCommand();$q.CommandText="SELECT DB_NAME()+'|'+USER_NAME()"
 if($q.ExecuteScalar() -ne 'MarVirtualDb_Dev|marvirtual_dev'){throw 'DB_CONTEXT_MISMATCH'}
 $q.CommandText="SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=@n"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId);[void]$q.Parameters.AddWithValue('@n','qa017_'+$f.marker)
 if($q.ExecuteScalar() -ne 1){throw 'OWNERSHIP_UNVERIFIED'}
 $q.Parameters.Clear();$q.CommandText="SELECT COUNT(*) FROM security.UserCompanyApplications WHERE UserId=@u"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($q.ExecuteScalar() -ne 0){throw 'BASELINE_NOT_EMPTY'}
 $tx=$c.BeginTransaction();$q.Transaction=$tx;$q.Parameters.Clear()
 $q.CommandText="UPDATE security.ApplicationUsers SET IsActive=0 WHERE UserId=@u AND ApplicationId=@a; SELECT @@ROWCOUNT"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId);[void]$q.Parameters.AddWithValue('@a',[guid]$f.applicationId)
 if($q.ExecuteScalar() -ne 1){throw 'OWNED_BASE_MISSING'}
 $q.Parameters.Clear();$q.CommandType=[System.Data.CommandType]::StoredProcedure;$q.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
 [void]$q.Parameters.AddWithValue('@Action','SAVE');[void]$q.Parameters.AddWithValue('@ActorId',[guid]$f.userId)
 [void]$q.Parameters.AddWithValue('@GeneralCompanyId',[guid]$f.companyId)
 [void]$q.Parameters.AddWithValue('@ApplicationId',[guid]$f.applicationId);[void]$q.Parameters.AddWithValue('@UserId',[guid]$f.userId)
 try{[void]$q.ExecuteNonQuery();throw 'INACTIVE_BASE_ACCEPTED'}
 catch [System.Data.SqlClient.SqlException] {if($_.Exception.Number -ne 51703){throw};'INACTIVE_APPLICATION_USER|REJECTED'}
 try{$tx.Rollback()}catch{};$tx=$null;$q.Transaction=$null;$q.Parameters.Clear();$q.CommandType=[System.Data.CommandType]::Text
 $q.CommandText="SELECT COUNT(*) FROM security.UserCompanyApplications WHERE UserId=@u"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($q.ExecuteScalar() -ne 0){throw 'PARTIAL_LINK'}
 'POSTCHECK|NO_LINK'
} finally {if($tx){try{$tx.Rollback()}catch{}};$c.Dispose();$b.Clear();Remove-Item Env:FARO_SQL_TEMP_PASSWORD -ErrorAction SilentlyContinue}
