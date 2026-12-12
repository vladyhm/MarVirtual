[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$CandidateSha256,
    [ValidatePattern('^[A-Za-z0-9.-]+$')]
    [string]$EvidenceSuffix = 'r4'
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$evidence = Join-Path $repo "handoffs/006-portapapeles-visual-chat/evidence/DEV-Q022-smoke-$EvidenceSuffix.json"
if (Test-Path -LiteralPath $evidence) { throw 'Q022 smoke evidence already exists; use a new evidence filename.' }

$base = 'http://localhost:4200'
$report = [ordered]@{
    CandidateSha256 = $CandidateSha256.ToUpperInvariant()
    Layer = 'QA login → Angular proxy → Mantarraya DEV → SQL DEV'
    LoginStatus = $null
    LogoutStatus = $null
    Cases = @()
    Result = 'BLOCKED'
}
$refresh = $null
$access = $null
$secretText = $null
$values = @{}

try {
    $secretText = [IO.File]::ReadAllText((Join-Path $repo '.secrets/Credenciales.env'))
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') {
            $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'")
        }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }

    $login = Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType 'application/json' `
        -Body (@{ userName = $values.userName; password = $values.password; applicationCode = 'ELFARO' } | ConvertTo-Json) `
        -SkipHttpErrorCheck -TimeoutSec 45
    $report.LoginStatus = [int]$login.StatusCode
    if ($login.StatusCode -ne 200) { throw 'QA_LOGIN_FAILED' }
    $tokens = $login.Content | ConvertFrom-Json
    $access = $tokens.accessToken
    if (-not $access) { $access = $tokens.token }
    $refresh = $tokens.refreshToken
    if (-not $access -or -not $refresh) { throw 'QA_TOKEN_UNAVAILABLE' }

    $secretText = $null
    $values.Clear()
    $tokens = $null
    $login = $null

    $cases = @(
        @{ Name='global-companies'; Question='Dame las compañías'; Marker='TPRefacciones Refa'; Intent='COMPANY_APPLICATION' },
        @{ Name='global-applications'; Question='Tráeme las aplicaciones'; Marker='SPEC006CHAT68QA App Orphan'; Intent='COMPANY_APPLICATION' },
        @{ Name='global-screens'; Question='Muéstrame las pantallas'; Marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; Intent='APPLICATION_SCREEN' },
        @{ Name='global-roles'; Question='Dame todos los roles'; Marker='SPEC006CHAT68QA_ADMIN'; Intent='ROLE_DESCRIPTION' },
        @{ Name='global-users'; Question='Dime los usuarios'; Marker='SPEC006CHAT68QA'; Intent='APPLICATION_USER' },
        @{ Name='global-devices'; Question='Pásame los dispositivos'; Marker='SPEC006QA'; Intent='USER_DEVICE' },
        @{ Name='company-to-applications'; Question='Traime aplicaciones de la compañía SPEC006CHAT68QA_COMPANY'; Marker='SPEC006CHAT68QA App A'; Intent='COMPANY_APPLICATION' },
        @{ Name='application-to-companies'; Question='Dime compañías de la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA Company'; Intent='COMPANY_APPLICATION' },
        @{ Name='application-to-screens'; Question='Dame pantallas de la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; Intent='APPLICATION_SCREEN' },
        @{ Name='screen-to-applications-filtered'; Question='Pásame aplicaciones de la pantalla SPEC006CHAT68QA_SCREEN en la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA App A'; Intent='APPLICATION_SCREEN' },
        @{ Name='screen-to-roles'; Question='Enumérame roles de la pantalla SPEC006CHAT68QA_SCREEN en la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA_ADMIN'; Intent='SCREEN_ROLE' },
        @{ Name='role-to-screens'; Question='Muéstrame pantallas del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; Intent='SCREEN_ROLE' },
        @{ Name='role-to-users'; Question='Dame usuarios del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA_VLADY'; Intent='ROLE_USER' },
        @{ Name='user-to-roles'; Question='Tráeme los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA_ADMIN'; Intent='ROLE_USER' },
        @{ Name='application-to-users'; Question='Dime usuarios de la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA_VLADY'; Intent='APPLICATION_USER' },
        @{ Name='user-to-applications'; Question='Enséñame aplicaciones del usuario qa.chat68.vlady@example.test'; Marker='SPEC006CHAT68QA App A'; Intent='APPLICATION_USER' },
        @{ Name='user-to-devices'; Question='Lístame dispositivos del usuario qa.chat68.01@example.test'; Marker='SPEC006QA'; Intent='USER_DEVICE' },
        @{ Name='device-to-users'; Question='Enumérame usuarios del dispositivo SPEC006QA'; Marker='SPEC006CHAT68QA_USER01'; Intent='USER_DEVICE' },
        @{ Name='user-to-visible-screens'; Question='Muéstrame pantallas visibles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A'; Marker='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; Intent='USER_VISIBLE_SCREENS' }
    )

    foreach ($case in $cases) {
        $response = Invoke-WebRequest "$base/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' `
            -Headers @{ Authorization = "Bearer $access" } `
            -Body (@{ question = $case.Question; conversationId = $null } | ConvertTo-Json) `
            -SkipHttpErrorCheck -TimeoutSec 60
        $data = $null
        try { $data = $response.Content | ConvertFrom-Json } catch { }
        $calls = [string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
        $intent = [string]$data.intent
        $answer = [string]$data.answer
        $markerVisible = $response.Content.Contains($case.Marker)
        $pass = ($response.StatusCode -eq 200 -and $calls -eq '0' -and $intent -eq $case.Intent -and $markerVisible)
        $answerHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($answer)))
        $report.Cases += @{
            Case = $case.Name
            Status = [int]$response.StatusCode
            Intent = $intent
            ExpectedIntent = $case.Intent
            AgentCalls = $calls
            ExpectedAgentCalls = '0'
            ExpectedMarkerVisible = $markerVisible
            AnswerSha256 = $answerHash
            Result = $(if ($pass) { 'PASS' } else { 'FAIL' })
        }
    }
    if (@($report.Cases | Where-Object Result -ne 'PASS').Count -eq 0) { $report.Result = 'PASS_SMOKE_ONLY' } else { $report.Result = 'FAIL' }
}
catch {
    $report.Result = 'BLOCKED'
    $report.FailureType = $_.Exception.GetType().Name
}
finally {
    if ($refresh) {
        try {
            $logout = Invoke-WebRequest "$base/api/auth/logout" -Method Post -ContentType 'application/json' `
                -Body (@{ refreshToken = $refresh; applicationCode = 'ELFARO' } | ConvertTo-Json) `
                -SkipHttpErrorCheck -TimeoutSec 30
            $report.LogoutStatus = [int]$logout.StatusCode
        }
        catch { $report.LogoutStatus = 'UNVERIFIED' }
    }
    $refresh = $null
    $access = $null
    $secretText = $null
    $tokens = $null
    $values.Clear()
    $report.FinishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $report | ConvertTo-Json -Depth 7 | Set-Content -LiteralPath $evidence -Encoding utf8
    $report | ConvertTo-Json -Depth 7
}

if ($report.Result -ne 'PASS_SMOKE_ONLY') { exit 1 }
