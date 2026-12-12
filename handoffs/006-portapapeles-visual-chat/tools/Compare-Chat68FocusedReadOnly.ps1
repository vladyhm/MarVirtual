[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][ValidateSet('18','20','21','22','65')][string]$CaseId,
    [Parameter(Mandatory=$true)][ValidateRange(0,100000)][int]$ActualCount,
    [ValidatePattern('^[A-Fa-f0-9]{64}$')][string]$CandidateSha256 = '90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA'
)

# Read-only comparer for the five Chat68 cases. It consumes the assistant answer
# copied from Angular's visible chat via the clipboard, calls the approved SP,
# compares entity labels only in memory, and emits counts/boolean only.
$ErrorActionPreference = 'Stop'
$repo = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$secretPath = Join-Path $repo '.secrets/Credenciales.env'
$secretText = $null; $secretValues = @{}; $password = $null; $connection = $null
$responseText = $null; $responseLines = @(); $expectedLabels = @(); $matchedExpectedCount = 0
$started = [DateTimeOffset]::UtcNow
$app = if ($CaseId -in @('18','65')) { 'HINEBA' } elseif ($CaseId -eq '20') { 'HINEBA' } else { 'TURNNO' }
$relation = if ($CaseId -in @('18','65')) { 'APPLICATION_USER' } else { 'ROLE_DESCRIPTION' }
$direction = if ($relation -eq 'APPLICATION_USER') { 'RIGHT_TO_LEFT' } else { 'LEFT_TO_RIGHT' }

try {
    if (-not (Test-Path -LiteralPath $secretPath)) { throw 'DB_SECRET_UNAVAILABLE' }
    $secretText = [IO.File]::ReadAllText($secretPath)
    $section = [regex]::Match($secretText, '(?ms)^\s*#\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
    if (-not $section.Success) { throw 'DB_SECRET_UNAVAILABLE' }
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $secretValues[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
    }
    if ($secretValues.userName -cne 'marvirtual_dev' -or -not $secretValues.password) { throw 'DB_PRINCIPAL_UNAVAILABLE' }
    $password = $secretValues.password

    # Clipboard contents are never printed or written to disk. Tester copies only
    # the assistant response currently visible in Angular DEV before invoking.
    $responseText = [string](Get-Clipboard -Raw)
    if ([string]::IsNullOrWhiteSpace($responseText)) { throw 'ANGULAR_RESPONSE_CLIPBOARD_EMPTY' }

    $connectionString = "Server=127.0.0.1,11433;Database=MarVirtualDb_Dev;User ID=marvirtual_dev;Password=$password;Encrypt=False;TrustServerCertificate=True;Connect Timeout=5;Application Name=SPEC006-Chat68-readonly-comparer"
    $connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)
    $connection.Open()

    # Resolve the configured QA operator identity read-only. The approved stored
    # procedure performs its own FARO_ADMIN assertion before returning any rows.
    $operatorQuery = $connection.CreateCommand()
$operatorQuery.CommandText = @'
SELECT u.Id, a.Id
FROM security.Users u
JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.IsActive=1
JOIN security.Applications a ON a.Id=au.ApplicationId AND a.IsActive=1 AND a.Code=N'ELFARO'
WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0
  AND (u.UserName=@qa OR u.Email=@qa)
ORDER BY u.Id;
'@
    $qaName = $null
    $qaMatch = [regex]::Match($secretText, '(?ms)^\s*#\s*Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
    if (-not $qaMatch.Success) { throw 'QA_IDENTITY_CONFIG_UNAVAILABLE' }
    foreach ($line in ($qaMatch.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*userName\s*=(.*)$') { $qaName = $matches[1].Trim().Trim('"').Trim("'"); break }
    }
    if (-not $qaName) { throw 'QA_IDENTITY_CONFIG_UNAVAILABLE' }
    $p = $operatorQuery.Parameters.Add('@qa',[System.Data.SqlDbType]::NVarChar,256); $p.Value = $qaName
    $operatorReader = $operatorQuery.ExecuteReader()
    if (-not $operatorReader.Read()) { $operatorReader.Close(); throw 'QA_OPERATOR_NOT_FOUND_IN_DEV' }
    $operatorId = [Guid]$operatorReader.GetValue(0); $faroAppId = [Guid]$operatorReader.GetValue(1)
    if ($operatorReader.Read()) { $operatorReader.Close(); throw 'QA_OPERATOR_AMBIGUOUS_IN_DEV' }
    $operatorReader.Close(); $operatorQuery.Dispose()

    $cmd = $connection.CreateCommand()
    $cmd.CommandText = 'MARVIRTUAL.Chat_ExploreAccess'; $cmd.CommandType = [System.Data.CommandType]::StoredProcedure
    $cmd.CommandTimeout = 30
    foreach ($definition in @(
        @('@OperatorUserId',[System.Data.SqlDbType]::UniqueIdentifier,$operatorId),
        @('@OperatorApplicationId',[System.Data.SqlDbType]::UniqueIdentifier,$faroAppId),
        @('@RelationCode',[System.Data.SqlDbType]::VarChar,$relation),
        @('@DirectionCode',[System.Data.SqlDbType]::VarChar,$direction),
        @('@SubjectQuery',[System.Data.SqlDbType]::NVarChar,[DBNull]::Value),
        @('@CompanyQuery',[System.Data.SqlDbType]::NVarChar,[DBNull]::Value),
        @('@ApplicationQuery',[System.Data.SqlDbType]::NVarChar,$app)
    )) {
        $param = $cmd.Parameters.Add($definition[0],$definition[1]); if ($definition[1] -in @([System.Data.SqlDbType]::VarChar,[System.Data.SqlDbType]::NVarChar)) { $param.Size=100 }; $param.Value=$definition[2]
    }
    $reader = $cmd.ExecuteReader()
    while ($reader.Read()) {
        if ($relation -eq 'APPLICATION_USER') {
            $name = [string]$reader['LeftName']; $code = [string]$reader['LeftCode']
            $expectedLabels += if ([string]::IsNullOrWhiteSpace($name) -or $name -ieq $code) { $code } else { "$code ($name)" }
        } else {
            # The rendered role item may append description; compare the role
            # identity set while keeping all SQL values in memory.
            $expectedLabels += [string]$reader['LeftName']
        }
    }
    $reader.Close(); $cmd.Dispose()

    # Compare identities against the API answer text in memory. Angular may
    # render role groups and user items with different line/list semantics.
    foreach ($label in ($expectedLabels | Sort-Object -Unique)) {
        $found = $responseText.IndexOf($label,[StringComparison]::OrdinalIgnoreCase) -ge 0
        if (-not $found -and $relation -eq 'APPLICATION_USER' -and $label -match '^(?<code>.+?) \((?<name>.+)\)$') {
            $reverse = "$($matches['name']) ($($matches['code']))"
            $found = $responseText.IndexOf($reverse,[StringComparison]::OrdinalIgnoreCase) -ge 0
        }
        if ($found) { $matchedExpectedCount++ }
    }
    $expectedSet = @($expectedLabels | Sort-Object -Unique)
    $exactMatch = ($expectedLabels.Count -eq $ActualCount) -and ($expectedSet.Count -eq $ActualCount) -and ($matchedExpectedCount -eq $expectedSet.Count)
    [ordered]@{
        caseId=$CaseId; candidateSha256=$CandidateSha256.ToUpperInvariant(); database='MarVirtualDb_Dev'
        relation=$relation; direction=$direction; scope=$app; expectedCount=$expectedLabels.Count
        actualCount=$ActualCount; matchedExpectedCount=$matchedExpectedCount; exactMatch=[bool]$exactMatch; sqlWrites=0; responsePersistedByComparer=$false
        startedUtc=$started.ToString('O'); finishedUtc=[DateTimeOffset]::UtcNow.ToString('O')
    } | ConvertTo-Json -Compress
}
catch {
    $code = $_.Exception.Message
    if ($code -notmatch '^(DB_SECRET_UNAVAILABLE|DB_PRINCIPAL_UNAVAILABLE|ANGULAR_RESPONSE_CLIPBOARD_EMPTY|QA_IDENTITY_CONFIG_UNAVAILABLE|QA_OPERATOR_NOT_FOUND_IN_DEV|A network-related|Login failed|Invalid object name|Could not find stored procedure|SqlException)$') { $code = 'READ_ONLY_COMPARISON_FAILED' }
    [ordered]@{ caseId=$CaseId; candidateSha256=$CandidateSha256.ToUpperInvariant(); result='BLOCKED'; reasonCode=$code; sqlWrites=0; responsePersistedByComparer=$false } | ConvertTo-Json -Compress
    exit 2
}
finally {
    if ($connection) { $connection.Dispose() }
    $responseText=$null; $responseLines=@(); $expectedLabels=@(); $matchedExpectedCount=0; $password=$null
    $secretValues.Clear(); $secretText=$null
    Remove-Variable operatorId,faroAppId,qaName -ErrorAction SilentlyContinue
}
