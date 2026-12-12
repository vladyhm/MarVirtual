$ErrorActionPreference = 'Stop'
$secretPath = Resolve-Path '.secrets/Credenciales.env'
$secretLines = [System.IO.File]::ReadAllLines($secretPath)
$inDbSection = $false
$dbUser = ''
$dbPassword = ''
foreach ($raw in $secretLines) {
  $line = $raw.Trim()
  if ($line.StartsWith('#')) { $inDbSection = ($line -eq '#DB development'); continue }
  if (-not $inDbSection -or -not $line.Contains('=')) { continue }
  $split = $line.IndexOf('=')
  $key = $line.Substring(0, $split).Trim()
  $value = $line.Substring($split + 1).Trim().Trim('"').Trim("'")
  if ($key -eq 'userName') { $dbUser = $value }
  if ($key -eq 'password') { $dbPassword = $value }
}
if (-not $dbUser -or -not $dbPassword) { throw 'AUTHORIZED_DB_SECRET_NOT_FOUND' }
$previousSqlPassword = $env:SQLCMDPASSWORD
try {
  $env:SQLCMDPASSWORD = $dbPassword
  & sqlcmd -S 127.0.0.1,11433 -U $dbUser -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;"
  if ($LASTEXITCODE -ne 0) { throw 'SQL_PREFLIGHT_FAILED' }

  $objects = @(
    @{ schema = 'MARVIRTUAL'; name = 'Chat_GuidedConversationLifecycle'; source = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\001_GuidedConversationLifecycle.sql' },
    @{ schema = 'MARVIRTUAL'; name = 'Chat_ApplicationRegistration'; source = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\002_ApplicationRegistration.sql' },
    @{ schema = 'security'; name = 'Application_Create'; source = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC009\002_ApplicationRegistration.sql' },
    @{ schema = 'MARVIRTUAL'; name = 'Chat_AssertFaroAdmin'; source = 'D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\002_RAGMarVirtual_ChatProcedures.sql' }
  )
  $metadataQuery = "SET NOCOUNT ON; SELECT s.name+'.'+o.name,CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),m.definition)),2),LEN(m.definition),HAS_PERMS_BY_NAME(QUOTENAME(s.name)+N'.'+QUOTENAME(o.name),N'OBJECT',N'EXECUTE') FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id JOIN sys.sql_modules m ON m.object_id=o.object_id WHERE (s.name=N'MARVIRTUAL' AND o.name IN(N'Chat_GuidedConversationLifecycle',N'Chat_ApplicationRegistration',N'Chat_AssertFaroAdmin')) OR (s.name=N'security' AND o.name=N'Application_Create') ORDER BY s.name,o.name;"
  & sqlcmd -S 127.0.0.1,11433 -U $dbUser -d MarVirtualDb_Dev -b -W -s '|' -Q $metadataQuery
  if ($LASTEXITCODE -ne 0) { throw 'SQL_MODULE_METADATA_READ_FAILED' }
  $chunksQuery = "SET NOCOUNT ON; WITH target AS (SELECT s.name AS schemaName,o.name AS objectName,m.definition FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id JOIN sys.sql_modules m ON m.object_id=o.object_id WHERE (s.name=N'MARVIRTUAL' AND o.name IN(N'Chat_GuidedConversationLifecycle',N'Chat_ApplicationRegistration',N'Chat_AssertFaroAdmin')) OR (s.name=N'security' AND o.name=N'Application_Create')), pieces AS (SELECT schemaName,objectName,definition,0 AS piece FROM target UNION ALL SELECT schemaName,objectName,definition,piece+1 FROM pieces WHERE (piece+1)*90<LEN(definition)) SELECT schemaName,objectName,piece,CONVERT(VARCHAR(MAX),(SELECT CONVERT(VARBINARY(MAX),SUBSTRING(definition,piece*90+1,90)) FOR XML PATH(''),BINARY BASE64)) FROM pieces ORDER BY schemaName,objectName,piece OPTION (MAXRECURSION 0);"
  $rawOutput = & sqlcmd -S 127.0.0.1,11433 -U $dbUser -d MarVirtualDb_Dev -b -h -1 -W -s '|' -w 1024 -Q $chunksQuery
  if ($LASTEXITCODE -ne 0) { throw 'SQL_DEFINITION_READ_FAILED' }
  $chunkMap = @{}
  foreach ($row in $rawOutput) {
    $fields = ([string]$row).Split('|')
    if ($fields.Length -ne 4 -or $fields[2] -notmatch '^\d+$') { continue }
    $key = "$($fields[0]).$($fields[1])"
    if (-not $chunkMap.ContainsKey($key)) { $chunkMap[$key] = @{} }
    $chunkMap[$key][[int]$fields[2]] = $fields[3]
  }
  $liveDefinitions = @{}
  foreach ($key in $chunkMap.Keys) {
    $builder = [System.Text.StringBuilder]::new()
    foreach ($piece in ($chunkMap[$key].Keys | Sort-Object)) {
      $bytes = [Convert]::FromBase64String($chunkMap[$key][$piece])
      [void]$builder.Append([System.Text.Encoding]::Unicode.GetString($bytes))
    }
    $liveDefinitions[$key] = $builder.ToString()
  }

  foreach ($item in $objects) {
    $key = "$($item.schema).$($item.name)"
    if (-not $liveDefinitions.ContainsKey($key)) { Write-Output "$key|LIVE_DEFINITION_NOT_FOUND"; continue }
    $sourceText = [System.IO.File]::ReadAllText($item.source) -replace "`r", ''
    $pattern = '(?ims)^[ \t]*CREATE\s+OR\s+ALTER\s+PROCEDURE\s+(?:\[?' + [regex]::Escape($item.schema) + '\]?\.)?\[?' + [regex]::Escape($item.name) + '\]?.*?^[ \t]*GO\s*$'
    $match = [regex]::Match($sourceText, $pattern)
    if (-not $match.Success) { Write-Output "$($item.schema).$($item.name)|SOURCE_DEFINITION_NOT_FOUND"; continue }
    $sourceLines = $match.Value -split "`n"
    while ($sourceLines.Length -gt 0 -and $sourceLines[0].Trim() -eq '') { $sourceLines = $sourceLines[1..($sourceLines.Length - 1)] }
    $last = $sourceLines.Length - 1
    while ($last -gt 0 -and $sourceLines[$last].Trim() -eq '') { $last-- }
    $sourceBody = ($sourceLines[1..($last - 1)] -join "`n")
    $liveText = ([string]$liveDefinitions[$key]) -replace "`r", ''
    $liveLines = $liveText -split "`n"
    while ($liveLines.Length -gt 0 -and $liveLines[0].Trim() -eq '') { $liveLines = $liveLines[1..($liveLines.Length - 1)] }
    $liveBody = ($liveLines[1..($liveLines.Length - 1)] -join "`n").TrimEnd("`n")
    $sourceBodyHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::Unicode.GetBytes($sourceBody)))
    $liveBodyHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::Unicode.GetBytes($liveBody)))
    $srcLines = $sourceBody -split "`n"
    $devLines = $liveBody -split "`n"
    $max = [Math]::Max($srcLines.Length, $devLines.Length)
    $diffs = @()
    for ($i = 0; $i -lt $max; $i++) {
      $src = if ($i -lt $srcLines.Length) { $srcLines[$i].TrimEnd() } else { '<EOF>' }
      $dev = if ($i -lt $devLines.Length) { $devLines[$i].TrimEnd() } else { '<EOF>' }
      if ($src -cne $dev) {
        $diffs += [pscustomobject]@{ line = $i + 1; source = $src; dev = $dev }
      }
    }
    $verdict = if ($sourceBodyHash -eq $liveBodyHash) { 'BODY_MATCH' } else { 'BODY_DIFF' }
    Write-Output "$key|$verdict|sourceChars=$($sourceBody.Length)|devChars=$($liveBody.Length)|sourceBodySha256=$sourceBodyHash|devBodySha256=$liveBodyHash"
    $changeSet = @(Compare-Object -ReferenceObject $srcLines -DifferenceObject $devLines -SyncWindow 4)
    Write-Output "  DiffRows=$($changeSet.Count)"
    foreach ($diff in $changeSet) {
      $text = [string]$diff.InputObject -replace '\s+', ' '
      if ($text.Length -gt 200) { $text = $text.Substring(0, 200) }
      Write-Output "  $($diff.SideIndicator) $text"
    }
  }
} finally {
  $env:SQLCMDPASSWORD = $previousSqlPassword
  $dbPassword = ''
  $secretLines = $null
}
