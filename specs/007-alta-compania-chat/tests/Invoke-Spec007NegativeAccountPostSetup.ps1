[CmdletBinding()]
param(
    [ValidateSet('Tester','Developer')][string]$Producer = 'Tester',
    [Parameter(Mandatory)][string]$OutputPath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidenceRoot = [IO.Path]::GetFullPath((Join-Path $repoRoot 'handoffs\007-alta-compania-chat\evidence'))
$outputFile = [IO.Path]::GetFullPath((Join-Path $repoRoot $OutputPath))
if (-not $outputFile.StartsWith($evidenceRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'SPEC007_NEGATIVE_OUTPUT_MUST_BE_UNDER_EVIDENCE'
}
if (Test-Path -LiteralPath $outputFile) { throw 'SPEC007_NEGATIVE_OUTPUT_ALREADY_EXISTS' }
if (Test-Path -LiteralPath ($outputFile + '.pending')) { throw 'SPEC007_NEGATIVE_PENDING_OUTPUT_EXISTS' }

$secretPath = Join-Path $repoRoot '.secrets\Credenciales.env'
$apiBase = 'http://localhost:4200/api'
$sqlServer = '127.0.0.1,11433'
$sqlDatabase = 'MarVirtualDb_Dev'
$sqlLogin = 'marvirtual_dev'
$result = [ordered]@{
    Spec = '007'; Task = 'T026/T031'; Producer = $Producer; Mode = 'API_NEGATIVE_ONLY';
    RecordedAt = (Get-Date).ToString('o'); TimeZone = 'America/Mexico_City';
    ApiProxy = $apiBase; ApplicationCodeMatched = $false; LoginStatus = $null;
    MyScreensStatus = $null; MyScreensCount = $null; ConversationsListStatus = $null;
    RegistrationViewWithoutSessionStatus = $null; RegistrationViewWithSessionStatus = $null;
    LogoutStatus = $null; LogoutAttempted = $false; NoCredentialsEmitted = $true;
    DatabaseBefore = $null; DatabaseAfter = $null; CatalogCountsUnchanged = $false;
    CompanyApplicationsUnchanged = $false; FailureType = $null
}

function Read-ExactSection([string]$Header, [string[]]$AllowedKeys) {
    if (-not (Test-Path -LiteralPath $secretPath -PathType Leaf)) { throw 'SPEC007_NEGATIVE_SECRET_READER_UNAVAILABLE' }
    $reader = [IO.File]::OpenText($secretPath)
    $active = $false; $found = 0; $values = @{}; $counts = @{}
    foreach ($key in $AllowedKeys) { $counts[$key] = 0 }
    try {
        while (($line = $reader.ReadLine()) -ne $null) {
            if ($line.TrimStart().StartsWith('#')) {
                $active = ($line.Trim() -ceq $Header)
                if ($active) { $found++ }
                continue
            }
            if ($active -and $line -match '^\s*([^=]+?)\s*=\s*(.*)$') {
                $key = $Matches[1].Trim()
                if ($counts.ContainsKey($key)) {
                    $counts[$key]++
                    $values[$key] = $Matches[2].Trim().Trim('"').Trim("'")
                }
            }
        }
    } finally { $reader.Dispose() }
    if ($found -ne 1 -or @($counts.Values | Where-Object { $_ -ne 1 }).Count -gt 0) {
        $values.Clear()
        throw 'SPEC007_NEGATIVE_SECRET_SECTION_INVALID'
    }
    return $values
}

function Read-DatabaseCounts([hashtable]$DbSecret) {
    if ($DbSecret.userName -cne $sqlLogin) { throw 'SPEC007_NEGATIVE_SQL_PRINCIPAL_MISMATCH' }
    Add-Type -AssemblyName System.Data
    $builder = [Data.SqlClient.SqlConnectionStringBuilder]::new()
    $builder['Data Source'] = $sqlServer; $builder['Initial Catalog'] = $sqlDatabase
    $builder['User ID'] = $sqlLogin; $builder['Password'] = $DbSecret.password
    $builder['Encrypt'] = $true; $builder['TrustServerCertificate'] = $true
    $builder['Connect Timeout'] = 8; $builder['Pooling'] = $false
    $connection = [Data.SqlClient.SqlConnection]::new($builder.ConnectionString)
    $builder.Clear()
    try {
        $connection.Open()
        $set = $connection.CreateCommand()
        $set.CommandText = 'SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON; SET NUMERIC_ROUNDABORT OFF; SET NOCOUNT ON; SELECT DB_NAME()+''|''+SUSER_SNAME()+''|''+USER_NAME();'
        $identity = [string]$set.ExecuteScalar(); $set.Dispose()
        if ($identity -cne 'MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev') { throw 'SPEC007_NEGATIVE_SQL_TARGET_GUARD' }
        $query = $connection.CreateCommand()
        $query.CommandText = 'SELECT (SELECT COUNT_BIG(*) FROM security.GeneralCompanies) AS CompanyCount,(SELECT COUNT_BIG(*) FROM security.CompanyApplications) AS AssignmentCount;'
        $row = $query.ExecuteReader()
        try {
            if (-not $row.Read()) { throw 'SPEC007_NEGATIVE_SQL_COUNTS_MISSING' }
            return [pscustomobject]@{ GeneralCompanies = [int64]$row.GetValue(0); CompanyApplications = [int64]$row.GetValue(1) }
        } finally { $row.Close(); $query.Dispose() }
    } finally { $connection.Dispose() }
}

function Invoke-Json([Net.Http.HttpClient]$Client, [string]$Method, [string]$Path, [object]$Body = $null) {
    $request = [Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::new($Method), ($apiBase + $Path))
    if ($null -ne $Body) {
        $json = ConvertTo-Json -InputObject $Body -Depth 8 -Compress
        $request.Content = [Net.Http.StringContent]::new($json, [Text.Encoding]::UTF8, 'application/json')
    }
    try {
        $response = $Client.SendAsync($request).GetAwaiter().GetResult()
        $text = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        $data = $null
        if ($text) { try { $data = $text | ConvertFrom-Json } catch { } }
        return [pscustomobject]@{ Status = [int]$response.StatusCode; Body = $data }
    } finally {
        if ($response) { $response.Dispose() }
        $request.Dispose()
    }
}

$qa = $null; $db = $null; $http = $null; $anonymous = $null; $refreshToken = $null
$loginResponse = $null; $loginData = $null
try {
    $qa = Read-ExactSection '# Usuario SIN ACCEOS portal FARO (QA)' @('userName','password','applicationCode')
    $db = Read-ExactSection '#DB development' @('userName','password')
    $result.DatabaseBefore = Read-DatabaseCounts $db
    $result.ApplicationCodeMatched = ($qa.applicationCode -ceq 'ELFARO')
    if (-not $result.ApplicationCodeMatched) { throw 'SPEC007_NEGATIVE_APPLICATION_CODE_MISMATCH' }

    $http = [Net.Http.HttpClient]::new()
    $loginBody = @{ userName = $qa.userName; password = $qa.password; applicationCode = 'ELFARO' }
    $loginResponse = Invoke-Json $http 'POST' '/Auth/login' $loginBody
    $result.LoginStatus = $loginResponse.Status
    if ($loginResponse.Status -eq 200) {
        $loginData = $loginResponse.Body
        $refreshToken = [string]$loginData.refreshToken
        $accessToken = [string]$loginData.accessToken
        if ([string]::IsNullOrWhiteSpace($accessToken) -or [string]::IsNullOrWhiteSpace($refreshToken)) { throw 'SPEC007_NEGATIVE_LOGIN_SESSION_MISSING' }
        $http.DefaultRequestHeaders.Authorization = [Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $accessToken)

        $screens = Invoke-Json $http 'GET' '/Auth/my-screens'
        $result.MyScreensStatus = $screens.Status
        if ($screens.Body.screens -is [array]) { $result.MyScreensCount = $screens.Body.screens.Count }

        $list = Invoke-Json $http 'POST' '/RAG-MarVirtual/conversations/list' @{}
        $result.ConversationsListStatus = $list.Status

        $viewRequest = @{ conversationId = [guid]::NewGuid().ToString(); clientViewNonce = [guid]::NewGuid().ToString() }
        $view = Invoke-Json $http 'POST' '/RAG-MarVirtual/company-registration/v1/view' $viewRequest
        $result.RegistrationViewWithSessionStatus = $view.Status

        $anonymous = [Net.Http.HttpClient]::new()
        $noSession = Invoke-Json $anonymous 'POST' '/RAG-MarVirtual/company-registration/v1/view' $viewRequest
        $result.RegistrationViewWithoutSessionStatus = $noSession.Status
    }
} catch {
    $result.FailureType = $_.Exception.GetType().Name
} finally {
    if ($http -and $refreshToken) {
        $result.LogoutAttempted = $true
        try {
            $logout = Invoke-Json $http 'POST' '/Auth/logout' @{ refreshToken = $refreshToken; applicationCode = 'ELFARO' }
            $result.LogoutStatus = $logout.Status
        } catch { if (-not $result.FailureType) { $result.FailureType = $_.Exception.GetType().Name } }
    }
    if ($http) { $http.Dispose() }
    if ($anonymous) { $anonymous.Dispose() }
    if ($qa) { $qa.Clear() }
    if ($db) { $db.Clear() }
    $refreshToken = $null; $accessToken = $null; $loginBody = $null; $loginData = $null; $loginResponse = $null
}

try {
    $dbForPost = Read-ExactSection '#DB development' @('userName','password')
    $result.DatabaseAfter = Read-DatabaseCounts $dbForPost
    $result.CatalogCountsUnchanged = ($result.DatabaseBefore.GeneralCompanies -eq $result.DatabaseAfter.GeneralCompanies)
    $result.CompanyApplicationsUnchanged = ($result.DatabaseBefore.CompanyApplications -eq $result.DatabaseAfter.CompanyApplications)
} catch { if (-not $result.FailureType) { $result.FailureType = $_.Exception.GetType().Name } }
finally { if ($dbForPost) { $dbForPost.Clear() } }

$result.LoginAllowed = ($result.LoginStatus -eq 200)
$result.ChatScreensEmpty = ($result.MyScreensStatus -eq 200 -and $result.MyScreensCount -eq 0)
$result.ChatHistoryDenied = ($result.ConversationsListStatus -eq 403)
$result.DirectRegistrationDenied = ($result.RegistrationViewWithSessionStatus -eq 403)
$result.MissingSessionDenied = ($result.RegistrationViewWithoutSessionStatus -eq 401)
$result.SessionClosed = ($result.LogoutAttempted -and $result.LogoutStatus -eq 200)
$result.Passed = ($result.ApplicationCodeMatched -and $result.LoginAllowed -and $result.ChatScreensEmpty -and $result.ChatHistoryDenied -and $result.DirectRegistrationDenied -and $result.MissingSessionDenied -and $result.SessionClosed -and $result.CatalogCountsUnchanged -and $result.CompanyApplicationsUnchanged)

$parent = Split-Path -Parent $outputFile
[IO.Directory]::CreateDirectory($parent) | Out-Null
$tempFile = $outputFile + '.pending'
[IO.File]::WriteAllText($tempFile, ($result | ConvertTo-Json -Depth 8), [Text.UTF8Encoding]::new($false))
Move-Item -LiteralPath $tempFile -Destination $outputFile
$result | ConvertTo-Json -Depth 8
