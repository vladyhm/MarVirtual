param([string]$Receipt)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Data
$f=Get-Content -Raw $Receipt|ConvertFrom-Json
$b=[System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$b['Data Source']='127.0.0.1,11433';$b['Initial Catalog']='MarVirtualDb_Dev';$b['User ID']='marvirtual_dev'
$b['Password']=$env:FARO_SQL_TEMP_PASSWORD;$b['Encrypt']=$true;$b['TrustServerCertificate']=$true
$a=[System.Data.SqlClient.SqlConnection]::new($b.ConnectionString)
$c=[System.Data.SqlClient.SqlConnection]::new($b.ConnectionString)
$tx=$null
try {
 $a.Open();$c.Open();$q=$a.CreateCommand();$q.CommandText="SELECT DB_NAME()+'|'+USER_NAME()"
 if($q.ExecuteScalar() -ne 'MarVirtualDb_Dev|marvirtual_dev'){throw 'DB_CONTEXT_MISMATCH'}
 $q.CommandText="SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=@n"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId);[void]$q.Parameters.AddWithValue('@n','qa017_'+$f.marker)
 if($q.ExecuteScalar() -ne 1){throw 'OWNERSHIP_UNVERIFIED'}
 $q.Parameters.Clear();$q.CommandText="SELECT COUNT(*) FROM security.UserCompanyApplications WHERE UserId=@u"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($q.ExecuteScalar() -ne 0){throw 'BASELINE_NOT_EMPTY'}
 $q.Parameters.Clear();$q.CommandText="SELECT TOP(1) Id FROM security.Users WHERE IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND Id<>@u ORDER BY Id"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId);$actor=$q.ExecuteScalar()
 if($null -eq $actor){throw 'NO_ACTIVE_ACTOR'}
 $tx=$a.BeginTransaction();$q.Transaction=$tx;$q.Parameters.Clear()
 $q.CommandText="SELECT Id FROM security.Users WITH(XLOCK,ROWLOCK,HOLDLOCK) WHERE Id=@u"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($null -eq $q.ExecuteScalar()){throw 'LOCK_FAILED'}
 $r=$c.CreateCommand();$r.CommandText='SET LOCK_TIMEOUT 700';[void]$r.ExecuteNonQuery()
 $r.CommandType=[System.Data.CommandType]::StoredProcedure;$r.CommandText='MARVIRTUAL.UserCompanyApplicationLink_v1'
 [void]$r.Parameters.AddWithValue('@Action','SAVE');[void]$r.Parameters.AddWithValue('@ActorId',[guid]$actor)
 [void]$r.Parameters.AddWithValue('@GeneralCompanyId',[guid]$f.companyId)
 [void]$r.Parameters.AddWithValue('@ApplicationId',[guid]$f.applicationId)
 [void]$r.Parameters.AddWithValue('@UserId',[guid]$f.userId)
 try {[void]$r.ExecuteNonQuery();throw 'EXPECTED_LOCK_TIMEOUT'}
 catch [System.Data.SqlClient.SqlException] {if($_.Exception.Number -ne 1222){throw};'TRANSACTION|LOCK_TIMEOUT_1222'}
 $tx.Rollback();$tx=$null;$q.Transaction=$null;$q.Parameters.Clear()
 $q.CommandText="SELECT COUNT(*) FROM security.UserCompanyApplications WHERE UserId=@u"
 [void]$q.Parameters.AddWithValue('@u',[guid]$f.userId)
 if($q.ExecuteScalar() -ne 0){throw 'PARTIAL_LINK'}
 'POSTCHECK|NO_LINK'
} finally {if($tx){try{$tx.Rollback()}catch{}};$a.Dispose();$c.Dispose();$b.Clear();Remove-Item Env:FARO_SQL_TEMP_PASSWORD -ErrorAction SilentlyContinue}
