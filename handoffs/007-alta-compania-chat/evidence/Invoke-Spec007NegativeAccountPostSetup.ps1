[CmdletBinding()]
param()

# QA DEV real, identidad A-SIN-CHAT única. No acepta valores de secretos por CLI.
$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath = Join-Path $repoRoot '.secrets\Credenciales.env'
$outputPath = Join-Path $PSScriptRoot 'DEV-negative-account-postsetup-preflight-20261207.json'
if (Test-Path -LiteralPath $outputPath) { throw 'EVIDENCE_ALREADY_EXISTS' }
$baseUrl = 'http://localhost:4200'
$result = [ordered]@{
    productor = 'Developer tecnico'; alias = 'A-SIN-CHAT'; fecha = (Get-Date).ToString('yyyy-MM-ddTHH:mm:sszzz'); zona = 'America/Mexico_City'
    destino = $baseUrl; metodo = 'API normal DEV mediante proxy Angular; no QA WEB'
    fuente = [ordered]@{ applicationCodeValidado = $false; identidadResultadoCoincide = $null; authControllerSha256 = (Get-FileHash -LiteralPath 'D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\AuthController.cs' -Algorithm SHA256).Hash; imagenApiObservada = 'NO_DISPONIBLE' }
    login = [ordered]@{ http = $null; resultado = 'NO_EJECUTADO'; motivo = $null }
    pantallas = [ordered]@{ http = $null; cantidad = $null; accesoAdministracion = $null }
    chat = [ordered]@{ http = $null; accesoDenegado = $null; companiaCreada = $false; consultaEnviada = $false }
    cierre = [ordered]@{ rutaVerificada = '/api/Auth/logout'; http = $null; revocacionRefreshConfirmada = $false; expiresAtUtc = $null }
    valoresEmitidos = $false; sqlDirecto = $false; permisosModificados = $false; rolQaTester = $false
    etapa = 'LECTOR'; dictamen = 'BLOCKED'
}

Add-Type -AssemblyName System.Net.Http
$handler = [Net.Http.HttpClientHandler]::new()
$handler.AllowAutoRedirect = $false
$client = [Net.Http.HttpClient]::new($handler)
$client.Timeout = [TimeSpan]::FromSeconds(30)
$fields = @{}
$token = $null
$refreshToken = $null
$login = $null

function Invoke-ApiRequest {
    param([string]$Method, [string]$Path, [hashtable]$Body, [string]$AccessToken)
    $request = [Net.Http.HttpRequestMessage]::new([Net.Http.HttpMethod]::new($Method), ($baseUrl + $Path))
    try {
        if ($Body) {
            $json = $Body | ConvertTo-Json -Compress
            $request.Content = [Net.Http.StringContent]::new($json, [Text.Encoding]::UTF8, 'application/json')
        } elseif ($Method -eq 'POST') {
            $request.Content = [Net.Http.StringContent]::new('{}', [Text.Encoding]::UTF8, 'application/json')
        }
        if ($AccessToken) { $request.Headers.Authorization = [Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $AccessToken) }
        return $client.SendAsync($request).GetAwaiter().GetResult()
    }
    finally { $request.Dispose(); $json = $null }
}

function Get-SafeLoginReason {
    param([string]$Body)
    $known = @{
        'No se pudo iniciar sesion.' = 'LOGIN_GENERIC_REJECTION'
        'No encontramos un usuario registrado con esos datos.' = 'ACCOUNT_NOT_RESOLVED_FOR_APPLICATION'
        'Tu cuenta fue eliminada. Si crees que es un error, contacta a soporte.' = 'ACCOUNT_DELETED'
        'Tu cuenta esta inactiva. Contacta a soporte para reactivarla.' = 'ACCOUNT_INACTIVE'
        'Tu cuenta aun no ha sido verificada por un administrador.' = 'ACCOUNT_NOT_VERIFIED'
        'Tu cuenta no fue aprobada por un administrador.' = 'ACCOUNT_NOT_APPROVED'
        'Confirma tu cuenta. Te enviamos un correo para activarla.' = 'EMAIL_NOT_ACTIVATED'
        'Tu cuenta se encuentra bloqueada. Contacta a soporte.' = 'ACCOUNT_BLOCKED'
        'La contrasena es invalida.' = 'CREDENTIAL_REJECTED'
    }
    $text = $Body.Trim().Trim('"')
    if ($known.ContainsKey($text)) { return $known[$text] }
    return 'UNCLASSIFIED_LOGIN_RESPONSE_NO_BODY_RECORDED'
}

try {
    if (-not (Test-Path -LiteralPath $secretPath -PathType Leaf)) { throw 'SECRET_SOURCE_UNAVAILABLE' }
    $reader = [IO.File]::OpenText($secretPath)
    $found = $false
    try {
        while (($line = $reader.ReadLine()) -ne $null) {
            if (-not $found) {
                if ($line.Trim() -ceq '# Usuario SIN ACCEOS portal FARO (QA)') { $found = $true }
                continue
            }
            $trimmed = $line.Trim()
            if ($trimmed.StartsWith('#')) { break }
            if (-not $trimmed) { continue }
            $match = [regex]::Match($trimmed, '^([^=]+)=(.*)$')
            if (-not $match.Success) { continue }
            $name = $match.Groups[1].Value.Trim()
            if ($name -cnotin @('userName', 'password', 'applicationCode')) { continue }
            if ($fields.ContainsKey($name)) { throw 'SECRET_DUPLICATE_FIELD' }
            $value = $match.Groups[2].Value.Trim()
            if ($value.Length -ge 2 -and (($value[0] -eq '"' -and $value[$value.Length-1] -eq '"') -or ($value[0] -eq "'" -and $value[$value.Length-1] -eq "'"))) { $value = $value.Substring(1, $value.Length-2) }
            $fields[$name] = $value
        }
    } finally { $reader.Dispose(); $line = $null; $trimmed = $null; $match = $null; $value = $null }
    if (-not $found) { throw 'SECRET_SECTION_MISSING' }
    foreach ($name in @('userName', 'password', 'applicationCode')) {
        if (-not $fields.ContainsKey($name) -or [string]::IsNullOrWhiteSpace([string]$fields[$name])) { throw 'SECRET_REQUIRED_FIELD_MISSING' }
    }
    if ($fields['applicationCode'] -cne 'ELFARO') { throw 'SECRET_APPLICATION_MISMATCH' }
    $result.fuente.applicationCodeValidado = $true
    $result.etapa = 'LOGIN'
    $response = Invoke-ApiRequest -Method 'POST' -Path '/api/Auth/login' -Body @{ userName = $fields['userName']; password = $fields['password']; applicationCode = 'ELFARO' }
    try {
        $result.login.http = [int]$response.StatusCode
        $body = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        if ([int]$response.StatusCode -ne 200) {
            $result.login.resultado = 'RECHAZADO'
            $result.login.motivo = Get-SafeLoginReason -Body $body
        } else {
            $login = $body | ConvertFrom-Json
            $token = if ($login.accessToken) { [string]$login.accessToken } else { [string]$login.token }
            $refreshToken = [string]$login.refreshToken
            if (-not $token -or -not $refreshToken -or $login.applicationCode -cne 'ELFARO') { throw 'LOGIN_SESSION_RESPONSE_INVALID' }
            $result.fuente.identidadResultadoCoincide = [string]::Equals([string]$fields['userName'], [string]$login.user.userName, [StringComparison]::OrdinalIgnoreCase) -or [string]::Equals([string]$fields['userName'], [string]$login.user.email, [StringComparison]::OrdinalIgnoreCase)
            if (-not $result.fuente.identidadResultadoCoincide) { throw 'LOGIN_IDENTITY_MISMATCH' }
            $roleCount = @($login.roles).Count
            $result.fuente['sessionRolesCount'] = $roleCount
            if ($roleCount -ne 0) { throw 'LOGIN_SESSION_ROLES_UNEXPECTED' }
            $result.login.resultado = 'AUTENTICADA'
        }
    } finally { $response.Dispose(); $response = $null; $body = $null }

    if ($result.login.resultado -eq 'AUTENTICADA') {
        $result.etapa = 'PANTALLAS'
        $response = Invoke-ApiRequest -Method 'GET' -Path '/api/Auth/my-screens' -AccessToken $token
        try {
            $result.pantallas.http = [int]$response.StatusCode
            if ([int]$response.StatusCode -eq 200) {
                $body = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
                $screens = $body | ConvertFrom-Json
                $result.pantallas.cantidad = @($screens.screens).Count
                $result.pantallas.accesoAdministracion = @($screens.screens | Where-Object { $_.Code -eq 'ACCESOS_SISTEMAS' }).Count -gt 0
            }
        } finally { $response.Dispose(); $response = $null; $body = $null; $screens = $null }
        $result.etapa = 'CHAT'
        $response = Invoke-ApiRequest -Method 'POST' -Path '/api/RAG-MarVirtual/conversations/list' -AccessToken $token
        try {
            $result.chat.http = [int]$response.StatusCode
            $result.chat.accesoDenegado = [int]$response.StatusCode -eq 403
        } finally { $response.Dispose(); $response = $null }
        $result.dictamen = if ($result.chat.accesoDenegado -and $result.pantallas.http -eq 200 -and $result.pantallas.cantidad -eq 0) { 'PASS_TECNICO_NEGATIVO' } else { 'FAIL_NEGATIVE_ACCOUNT_EXPECTATIONS_NOT_MET' }
        $result.etapa = 'COMPLETADA'
    }
} catch {
    $allowed = @('SECRET_SOURCE_UNAVAILABLE','SECRET_DUPLICATE_FIELD','SECRET_SECTION_MISSING','SECRET_REQUIRED_FIELD_MISSING','SECRET_APPLICATION_MISMATCH','LOGIN_SESSION_RESPONSE_INVALID','LOGIN_IDENTITY_MISMATCH','LOGIN_SESSION_ROLES_UNEXPECTED')
    $safeError = if ($allowed -contains $_.Exception.Message) { $_.Exception.Message } else { 'REQUEST_OR_PROCESS_FAILED_NO_DETAILS_RECORDED' }
    $result.login.motivo = $safeError
    $result.dictamen = 'BLOCKED'
} finally {
    if ($refreshToken) {
        try {
            $response = Invoke-ApiRequest -Method 'POST' -Path '/api/Auth/logout' -Body @{ refreshToken = $refreshToken; applicationCode = 'ELFARO' }
            try {
                $result.cierre.http = [int]$response.StatusCode
                $result.cierre.revocacionRefreshConfirmada = [int]$response.StatusCode -eq 200
            } finally { $response.Dispose(); $response = $null }
        } catch { $result.cierre.revocacionRefreshConfirmada = $false }
        if (-not $result.cierre.revocacionRefreshConfirmada -and $token) {
            try {
                $segment = $token.Split('.')[1].Replace('-', '+').Replace('_', '/')
                $segment = $segment.PadRight($segment.Length + ((4 - $segment.Length % 4) % 4), '=')
                $claims = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($segment)) | ConvertFrom-Json
                $result.cierre.expiresAtUtc = [DateTimeOffset]::FromUnixTimeSeconds([long]$claims.exp).UtcDateTime.ToString('o')
            } catch {} finally { $segment = $null; $claims = $null }
        }
    }
    if ($result.login.resultado -eq 'AUTENTICADA' -and -not $result.cierre.revocacionRefreshConfirmada) { $result.dictamen = 'PARTIAL_SESSION_CLOSURE_NOT_CONFIRMED' }; $fields.Clear(); $token = $null; $refreshToken = $null; $login = $null; $client.Dispose(); $handler.Dispose()
    $result | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $outputPath -Encoding UTF8
}
'A-SIN-CHAT: login HTTP {0}; pantallas HTTP {1}; chat-list HTTP {2}; logout HTTP {3}; {4}. No secret values emitted.' -f $result.login.http, $result.pantallas.http, $result.chat.http, $result.cierre.http, $result.dictamen
