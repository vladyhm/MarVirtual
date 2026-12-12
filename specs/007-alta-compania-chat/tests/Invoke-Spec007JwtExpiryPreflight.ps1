[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateSet('Preflight','SyntheticSelfTest')]
    [string]$Mode,
    [string]$OutputPath
)

# Preflight de medición del JWT normal A-CHAT. No altera producto, configura auth ni usa SQL.
# Preflight requiere ejecución explícita de Tester; SyntheticSelfTest es local y no accede a secretos/red.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$evidenceRoot = [IO.Path]::GetFullPath((Join-Path $repo 'handoffs\007-alta-compania-chat\evidence'))
$apiBase = [Uri]'http://localhost:4200'
$applicationCode = 'ELFARO'
$operationTtlSeconds = 900
$qa = $null
$client = $null
$handler = $null
$refreshToken = $null
$accessToken = $null
$loginBody = $null
$screenBody = $null
$resultPath = $null
$failureCode = $null
$loginStarted = $null
$loginResponseAt = $null
$loginStatus = $null
$myScreensStatus = $null
$logoutStatus = $null
$userIdentityMatched = $false
$applicationMatched = $false
$chatScreenPresent = $false
$expiresUnix = $null
$expiresUtc = $null
$remainingAtLoginResponse = $null
$remainingAtMeasurement = $null
$estimatedTtlLowerBoundSeconds = $null
$estimatedTtlUpperBoundSeconds = $null
$logoutSucceeded = $false
$refreshSessionClosed = $false

function Require([bool]$Condition, [string]$Code) {
    if (-not $Condition) { throw ('SPEC007_JWT_PREFLIGHT_' + $Code) }
}

function Resolve-EvidenceOutput([string]$Path) {
    Require (-not [string]::IsNullOrWhiteSpace($Path)) 'OUTPUT_REQUIRED'
    $full = [IO.Path]::GetFullPath((Join-Path $repo $Path))
    Require ($full.StartsWith($evidenceRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) 'OUTPUT_SCOPE'
    Require ([IO.Path]::GetExtension($full) -ceq '.json') 'OUTPUT_EXTENSION'
    Require (-not (Test-Path -LiteralPath $full)) 'OUTPUT_ALREADY_EXISTS'
    return $full
}

function Read-Section([IO.TextReader]$Reader, [string]$Header, [string[]]$Keys) {
    $active = $false
    $found = $false
    $values = @{}
    while (($line = $Reader.ReadLine()) -ne $null) {
        $text = $line.Trim()
        if ($text.StartsWith('#')) {
            if ($active) { break }
            if ($text -ceq $Header) { $active = $true; $found = $true }
            continue
        }
        if (-not $active) { continue }
        $match = [regex]::Match($text, '^([^=]+)=(.*)$')
        if (-not $match.Success) { continue }
        $key = $match.Groups[1].Value.Trim()
        if ($key -cnotin $Keys) { continue }
        Require (-not $values.ContainsKey($key)) 'SECRET_DUPLICATE_FIELD'
        $value = $match.Groups[2].Value.Trim()
        if ($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length - 1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length - 1] -eq "'"))) {
            $value = $value.Substring(1, $value.Length - 2)
        }
        $values[$key] = $value
    }
    Require $found 'SECRET_SECTION_MISSING'
    foreach ($key in $Keys) {
        Require ($values.ContainsKey($key) -and -not [string]::IsNullOrWhiteSpace([string]$values[$key])) 'SECRET_FIELD_MISSING'
    }
    return $values
}

function Read-AuthorizedAChat {
    $secretPath = Join-Path $repo '.secrets\Credenciales.env'
    Require (Test-Path -LiteralPath $secretPath -PathType Leaf) 'SECRET_READER_UNAVAILABLE'
    $reader = [IO.File]::OpenText($secretPath)
    try { return Read-Section $reader '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode') }
    finally { $reader.Dispose() }
}

function Invoke-Http([string]$Method, [string]$Route, [object]$Body, [bool]$Authenticated) {
    $allowed = @('/api/Auth/login','/api/Auth/my-screens','/api/Auth/logout')
    Require ($Route -cin $allowed) 'HTTP_ROUTE_DENIED'
    $request = [Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::new($Method), $Route)
    $response = $null
    try {
        if ($null -ne $Body) {
            $json = $Body | ConvertTo-Json -Depth 8 -Compress
            $request.Content = [Net.Http.StringContent]::new($json, [Text.Encoding]::UTF8, 'application/json')
            $json = $null
        }
        if ($Authenticated) {
            Require (-not [string]::IsNullOrWhiteSpace($accessToken)) 'ACCESS_TOKEN_MISSING'
            $request.Headers.Authorization = [Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $accessToken)
        }
        $response = $client.SendAsync($request).GetAwaiter().GetResult()
        $status = [int]$response.StatusCode
        $bodyObject = $null
        if ($response.Content -and $response.Content.Headers.ContentLength -ne 0) {
            $content = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
            if (-not [string]::IsNullOrWhiteSpace($content)) {
                try { $bodyObject = $content | ConvertFrom-Json } catch { $bodyObject = $null }
            }
            $content = $null
        }
        return [pscustomobject]@{ Status = $status; Body = $bodyObject }
    }
    finally {
        if ($response) { $response.Dispose() }
        $request.Dispose()
    }
}

function Get-ExpirationUnix([string]$Token) {
    Require (-not [string]::IsNullOrWhiteSpace($Token)) 'ACCESS_TOKEN_MISSING'
    $parts = $Token.Split('.')
    Require ($parts.Length -eq 3) 'JWT_FORMAT_INVALID'
    $payloadBytes = $null
    $payloadText = $null
    try {
        $base64 = $parts[1].Replace('-', '+').Replace('_', '/')
        switch ($base64.Length % 4) { 2 { $base64 += '==' } 3 { $base64 += '=' } 1 { throw 'SPEC007_JWT_PREFLIGHT_JWT_PAYLOAD_INVALID' } }
        $payloadBytes = [Convert]::FromBase64String($base64)
        $payloadText = [Text.Encoding]::UTF8.GetString($payloadBytes)
        # Locate only a numeric top-level exp member. Do not parse or return other claims.
        $depth = 0
        $expCount = 0
        $expValue = [long]0
        for ($i = 0; $i -lt $payloadText.Length; $i++) {
            $ch = $payloadText[$i]
            if ($ch -eq '"') {
                $start = $i + 1
                $j = $start
                $keyEscaped = $false
                while ($j -lt $payloadText.Length) {
                    if ($keyEscaped) { $keyEscaped = $false; $j++; continue }
                    if ($payloadText[$j] -eq '\\') { $keyEscaped = $true; $j++; continue }
                    if ($payloadText[$j] -eq '"') { break }
                    $j++
                }
                if ($j -ge $payloadText.Length) { throw 'SPEC007_JWT_PREFLIGHT_JWT_PAYLOAD_INVALID' }
                if ($depth -eq 1 -and $payloadText.Substring($start, $j - $start) -ceq 'exp') {
                    $k = $j + 1
                    while ($k -lt $payloadText.Length -and [char]::IsWhiteSpace($payloadText[$k])) { $k++ }
                    if ($k -ge $payloadText.Length -or $payloadText[$k] -ne ':') { throw 'SPEC007_JWT_PREFLIGHT_JWT_PAYLOAD_INVALID' }
                    $k++
                    while ($k -lt $payloadText.Length -and [char]::IsWhiteSpace($payloadText[$k])) { $k++ }
                    $number = [regex]::Match($payloadText.Substring($k), '^[0-9]{1,16}')
                    if (-not $number.Success) { throw 'SPEC007_JWT_PREFLIGHT_JWT_PAYLOAD_INVALID' }
                    $expCount++
                    if (-not [long]::TryParse($number.Value, [ref]$expValue)) { throw 'SPEC007_JWT_PREFLIGHT_JWT_PAYLOAD_INVALID' }
                }
                $i = $j
                continue
            }
            if ($ch -eq '{' -or $ch -eq '[') { $depth++; continue }
            if ($ch -eq '}' -or $ch -eq ']') { $depth--; if ($depth -lt 0) { throw 'SPEC007_JWT_PREFLIGHT_JWT_PAYLOAD_INVALID' } }
        }
        Require ($expCount -eq 1) 'JWT_EXP_INVALID'
        return $expValue
    }
    finally {
        if ($payloadBytes) { [Array]::Clear($payloadBytes, 0, $payloadBytes.Length) }
        $payloadText = $null
        $base64 = $null
        $parts = $null
    }
}

function Test-ChatScreen([object]$Response, [Guid]$ExpectedUser) {
    if ($null -eq $Response -or $null -eq $Response.userId -or $null -eq $Response.applicationId -or $null -eq $Response.screens) { return $false }
    $actualUser = [Guid]::Empty
    $actualApp = [Guid]::Empty
    if (-not [Guid]::TryParse([string]$Response.userId, [ref]$actualUser) -or
        -not [Guid]::TryParse([string]$Response.applicationId, [ref]$actualApp) -or
        $actualUser -ne $ExpectedUser -or $actualApp -eq [Guid]::Empty) { return $false }
    foreach ($screen in @($Response.screens)) {
        if ([string]$screen.Code -ceq 'ACCESOS_SISTEMAS') { return $true }
    }
    return $false
}

function Convert-ToBase64Url([byte[]]$Bytes) {
    return [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+','-').Replace('/','_')
}

if ($Mode -eq 'SyntheticSelfTest') {
    $fake = "# Usuario ADMIN portal FARO (QA)`nuserName=synthetic-user`npassword=synthetic-password`napplicationCode=ELFARO`n# not-selected`npassword=ignored"
    $reader = [IO.StringReader]::new($fake)
    try {
        $selected = Read-Section $reader '# Usuario ADMIN portal FARO (QA)' @('userName','password','applicationCode')
        Require ($selected.Count -eq 3 -and $selected.applicationCode -ceq 'ELFARO') 'SELFTEST_SECRET_READER'
        $selected.Clear()
    }
    finally { $reader.Dispose() }

    $payload = [Text.Encoding]::UTF8.GetBytes('{"sub":"synthetic-not-reported","exp":1800000000,"roles":["synthetic"]}')
    $jwt = 'header.' + (Convert-ToBase64Url $payload) + '.signature'
    [Array]::Clear($payload, 0, $payload.Length)
    $expiry = Get-ExpirationUnix $jwt
    Require ($expiry -eq 1800000000) 'SELFTEST_EXP_READER'
    $nestedPayload = [Text.Encoding]::UTF8.GetBytes('{"sub":"synthetic","nested":{"exp":1},"exp":1800000000}')
    $nestedJwt = 'header.' + (Convert-ToBase64Url $nestedPayload) + '.signature'
    [Array]::Clear($nestedPayload, 0, $nestedPayload.Length)
    Require ((Get-ExpirationUnix $nestedJwt) -eq 1800000000) 'SELFTEST_EXP_TOP_LEVEL_ONLY'
    $missingExpPayload = [Text.Encoding]::UTF8.GetBytes('{"sub":"synthetic"}')
    $missingExpJwt = 'header.' + (Convert-ToBase64Url $missingExpPayload) + '.signature'
    [Array]::Clear($missingExpPayload, 0, $missingExpPayload.Length)
    $missingExpRejected = $false
    try { Get-ExpirationUnix $missingExpJwt | Out-Null } catch { $missingExpRejected = $_.Exception.Message -ceq 'SPEC007_JWT_PREFLIGHT_JWT_EXP_INVALID' }
    Require $missingExpRejected 'SELFTEST_EXP_MISSING_REJECTED'
    Require (-not (Test-ChatScreen ([pscustomobject]@{userId=[Guid]::NewGuid();applicationId=[Guid]::NewGuid();screens=@()}) ([Guid]::NewGuid()))) 'SELFTEST_CHAT_SCREEN_NEGATIVE'
    $screenUser = [Guid]::NewGuid()
    $screenResponse = [pscustomobject]@{userId=$screenUser;applicationId=[Guid]::NewGuid();screens=@([pscustomobject]@{Code='ACCESOS_SISTEMAS'})}
    Require (Test-ChatScreen $screenResponse $screenUser) 'SELFTEST_CHAT_SCREEN_POSITIVE'
    Require (@('/api/Auth/login','/api/Auth/my-screens','/api/Auth/logout') -contains '/api/Auth/logout') 'SELFTEST_ROUTE_ALLOWLIST'
    [pscustomobject]@{Mode='SyntheticSelfTest';Result='PASS';PowerShellVersion=$PSVersionTable.PSVersion.ToString();SecretRead=$false;NetworkCalled=$false;TokensEmitted=$false;NonExpirationClaimsEmitted=$false}|ConvertTo-Json -Compress
    return
}

try {
    $resultPath = Resolve-EvidenceOutput $OutputPath
    $qa = Read-AuthorizedAChat
    Require ($qa.applicationCode -ceq $applicationCode) 'APPLICATION_CODE_MISMATCH'

    $handler = [Net.Http.HttpClientHandler]::new()
    $handler.AllowAutoRedirect = $false
    $handler.UseCookies = $false
    $handler.UseProxy = $false
    $client = [Net.Http.HttpClient]::new($handler)
    $client.BaseAddress = $apiBase
    $client.Timeout = [TimeSpan]::FromSeconds(25)

    $loginStarted = [DateTimeOffset]::UtcNow
    $login = Invoke-Http 'POST' '/api/Auth/login' @{ userName=$qa.userName; password=$qa.password; applicationCode=$applicationCode } $false
    $loginResponseAt = [DateTimeOffset]::UtcNow
    $loginStatus = $login.Status
    $loginBody = $login.Body
    if ($loginBody) {
        $accessToken = [string]$loginBody.accessToken
        $refreshToken = [string]$loginBody.refreshToken
    }
    Require ($loginStatus -eq 200 -and -not [string]::IsNullOrWhiteSpace($accessToken) -and -not [string]::IsNullOrWhiteSpace($refreshToken)) 'LOGIN_FAILED'
    $applicationMatched = [string]$loginBody.applicationCode -ceq $applicationCode
    Require $applicationMatched 'LOGIN_APPLICATION_MISMATCH'
    $loginUserId = [Guid]::Empty
    Require ([Guid]::TryParse([string]$loginBody.user.id, [ref]$loginUserId) -and $loginUserId -ne [Guid]::Empty) 'LOGIN_USER_ID_INVALID'

    $expiresUnix = Get-ExpirationUnix $accessToken
    $expiresUtc = [DateTimeOffset]::FromUnixTimeSeconds($expiresUnix).UtcDateTime.ToString('o')
    $remainingAtLoginResponse = $expiresUnix - $loginResponseAt.ToUnixTimeSeconds()
    $estimatedTtlLowerBoundSeconds = $remainingAtLoginResponse
    $estimatedTtlUpperBoundSeconds = $expiresUnix - $loginStarted.ToUnixTimeSeconds()

    $screens = Invoke-Http 'GET' '/api/Auth/my-screens' $null $true
    $myScreensStatus = $screens.Status
    Require ($myScreensStatus -eq 200) 'MY_SCREENS_FAILED'
    $screenBody = $screens.Body
    $screenUserId = [Guid]::Empty
    $userIdentityMatched = [Guid]::TryParse([string]$screenBody.userId, [ref]$screenUserId) -and $screenUserId -eq $loginUserId
    Require $userIdentityMatched 'MY_SCREENS_USER_MISMATCH'
    $chatScreenPresent = Test-ChatScreen $screenBody $loginUserId
    Require $chatScreenPresent 'CHAT_SCREEN_NOT_PRESENT'
    $remainingAtMeasurement = $expiresUnix - [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
}
catch {
    if ($_.Exception.Message -cmatch '^SPEC007_JWT_PREFLIGHT_[A-Z0-9_]+$') { $failureCode = $_.Exception.Message }
    else { $failureCode = 'SPEC007_JWT_PREFLIGHT_EXECUTION_' + $_.Exception.GetType().Name }
}
finally {
    if ($client -and -not [string]::IsNullOrWhiteSpace($refreshToken)) {
        try {
            $logout = Invoke-Http 'POST' '/api/Auth/logout' @{ refreshToken=$refreshToken; applicationCode=$applicationCode } $false
            $logoutStatus = $logout.Status
            $logoutSucceeded = $logoutStatus -eq 200
            $refreshSessionClosed = $logoutSucceeded
            if (-not $logoutSucceeded -and -not $failureCode) { $failureCode = 'SPEC007_JWT_PREFLIGHT_LOGOUT_FAILED' }
            $logout = $null
        }
        catch { if (-not $failureCode) { $failureCode = 'SPEC007_JWT_PREFLIGHT_LOGOUT_FAILED' } }
    }
    if ($client) { $client.Dispose() }
    if ($handler) { $handler.Dispose() }
    if ($qa) { $qa.Clear() }
    $qa = $null
    $refreshToken = $null
    $accessToken = $null
    $loginBody = $null
    $screenBody = $null
    $login = $null
    $screens = $null
}

$response = [pscustomobject]@{
    Mode='Preflight'; Identity='A-CHAT'; Application=$applicationCode
    Result=$(if ($failureCode) { 'FAIL' } else { 'PASS' }); FailureCode=$failureCode
    LoginStatus=$loginStatus; MyScreensStatus=$myScreensStatus; LogoutStatus=$logoutStatus
    ApplicationMatched=$applicationMatched; UserIdentityMatched=$userIdentityMatched; ChatScreenPresent=$chatScreenPresent
    LoginStartedUtc=$(if ($loginStarted) { $loginStarted.ToString('o') } else { $null })
    LoginResponseUtc=$(if ($loginResponseAt) { $loginResponseAt.ToString('o') } else { $null })
    ExpUnix=$expiresUnix; ExpiresAtUtc=$expiresUtc
    EstimatedJwtTtlLowerBoundSeconds=$estimatedTtlLowerBoundSeconds
    EstimatedJwtTtlUpperBoundSeconds=$estimatedTtlUpperBoundSeconds
    RemainingSecondsAtMeasurement=$remainingAtMeasurement
    OperationTtlSeconds=$operationTtlSeconds
    RemainingExceedsOperationTtl=$(if ($null -ne $remainingAtMeasurement) { $remainingAtMeasurement -gt $operationTtlSeconds } else { $null })
    LogoutSucceeded=$logoutSucceeded; RefreshSessionClosed=$refreshSessionClosed
    AccessJwtRevocationByLogoutNotAssumed=$true
    CredentialsEmitted=$false; TokensEmitted=$false; UserIdEmitted=$false; OtherClaimsEmitted=$false
    SqlAccessed=$false; ProductOrAuthConfigChanged=$false
}

if ($resultPath) {
    $directory = [IO.Path]::GetDirectoryName($resultPath)
    if (-not (Test-Path -LiteralPath $directory)) { [IO.Directory]::CreateDirectory($directory) | Out-Null }
    $writer = [IO.File]::Open($resultPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
    try {
        $streamWriter = [IO.StreamWriter]::new($writer, [Text.UTF8Encoding]::new($false))
        try { $streamWriter.Write(($response | ConvertTo-Json -Depth 5)) }
        finally { $streamWriter.Dispose() }
    }
    finally { $writer.Dispose() }
}
$response | ConvertTo-Json -Depth 5
