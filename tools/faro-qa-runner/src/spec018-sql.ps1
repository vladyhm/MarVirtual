param([string]$SqlFile)
$ErrorActionPreference = 'Stop'
try {
$stage = 'builder'
$builder = [System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$stage = 'source'; $builder['Data Source'] = '127.0.0.1,11433'
$stage = 'catalog'; $builder['Initial Catalog'] = 'MarVirtualDb_Dev'
$stage = 'user'; $builder['User ID'] = 'marvirtual_dev'
$stage = 'password'; $builder['Password'] = $env:FARO_SQL_EPHEMERAL
$builder['Encrypt'] = 'True'
$stage = 'trust'; $builder['TrustServerCertificate'] = $true
$stage = 'timeout'; $builder['Connect Timeout'] = 12
$stage = 'connection'
$connection = [System.Data.SqlClient.SqlConnection]::new($builder.ConnectionString)
  $stage = 'open'; $connection.Open()
  $stage = 'query'
  $command = $connection.CreateCommand()
  $command.CommandText = "SELECT DB_NAME(), USER_NAME(), SUSER_SNAME(), HAS_PERMS_BY_NAME('MARVIRTUAL','SCHEMA','ALTER'), OBJECT_ID('security.UserCompanyApplications')"
  $reader = $command.ExecuteReader()
  if (!$reader.Read()) { throw 'NO_CONTEXT' }
  $db = $reader.GetString(0); $user = $reader.GetString(1); $login = $reader.GetString(2)
  $canAlter = $reader.GetValue(3); $objectId = $reader.GetValue(4)
  $reader.Close()
  if ($db -ne 'MarVirtualDb_Dev' -or $user -ne 'marvirtual_dev' -or $login -ne 'marvirtual_dev' -or $objectId -is [DBNull]) { throw 'WRONG_CONTEXT' }
  Write-Output "DB_CONTEXT_OK|$db|$user|SCHEMA_ALTER=$canAlter|LINK_PRESENT=1"
  if ($SqlFile) {
    if ($canAlter -ne 1) { throw 'NO_SCHEMA_ALTER' }
    $script = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $SqlFile))
    foreach ($batch in [regex]::Split($script, '(?im)^\s*GO\s*$')) {
      if ([string]::IsNullOrWhiteSpace($batch)) { continue }
      $command.CommandText = $batch
      $command.ExecuteNonQuery() | Out-Null
    }
    Write-Output 'SQL_MIGRATION_OK'
  }
} catch {
  [Console]::Error.WriteLine('SQL_CLIENT_FAILURE|' + $_.Exception.GetType().FullName + '|' + $stage)
  throw
} finally { if ($connection) { $connection.Dispose() }; if ($builder) { $builder.Clear() }; $env:FARO_SQL_EPHEMERAL = '' }
