[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$CandidateSha256)

$ErrorActionPreference = 'Stop'
$repo = 'D:\Proyectos\MarVirtualPlatform'
$baseUrl = 'http://localhost:4200'
$evidencePath = Join-Path $repo 'handoffs\006-portapapeles-visual-chat\evidence\DEV-Chat68-case48-49-fix27-api-smoke-20261205.json'
$expectedCandidate = 'B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D'
if ($CandidateSha256 -ne $expectedCandidate) { throw 'CANDIDATE_SHA_MISMATCH' }

function Find-UserEntities($value, [System.Collections.Generic.List[object]]$found) {
    if ($null -eq $value) { return }
    if ($value -is [array]) { foreach ($child in $value) { Find-UserEntities $child $found }; return }
    if ($value -is [System.Management.Automation.PSCustomObject]) {
        $names = @($value.PSObject.Properties.Name)
        if (($names -contains 'entityType') -and ([string]$value.entityType -eq 'USER')) { [void]$found.Add($value) }
        foreach ($property in $value.PSObject.Properties) { Find-UserEntities $property.Value $found }
    }
}

function Get-Sha256([string]$value) {
    $hasher = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($hasher.ComputeHash([Text.Encoding]::UTF8.GetBytes($value)))).Replace('-', '') }
    finally { $hasher.Dispose() }
}

function Invoke-ChatQuery([string]$token, [string]$question, [string]$caseId) {
    $queryHash = Get-Sha256 $question
    $response = Invoke-WebRequest "$baseUrl/api/RAG-MarVirtual/chat" -Method Post -ContentType 'application/json' `
        -Headers @{ Authorization = "Bearer $token" } `
        -Body (@{ question = $question; conversationId = $null } | ConvertTo-Json) -SkipHttpErrorCheck
    $data = $response.Content | ConvertFrom-Json
    $agentCalls = [string]($response.Headers['X-Faro-Agent-Calls'] -join ',')
    if ([string]::IsNullOrWhiteSpace($agentCalls)) { $agentCalls = '0' }
    $presentation = $data.presentation
    $presentationItems = @($presentation.items)
    $groups = @($presentation.groups)
    $groupItemCount = 0
    foreach ($group in $groups) { $groupItemCount += @($group.items).Count }
    $userEntities = [System.Collections.Generic.List[object]]::new()
    Find-UserEntities $data.presentation.selectableContent $userEntities
    $serialized = $response.Content
    $entityEmailOnly = $false
    if ($caseId -eq '48') {
        $entityEmailOnly = @($userEntities | Where-Object { [string]$_.insertionText -eq 'qa.chat68.vlady@example.test' -and [string]$_.displayLabel -eq 'qa.chat68.vlady@example.test' }).Count -eq 1
    } else {
        $entityEmailOnly = @($userEntities | Where-Object { ([string]$_.insertionText -match '^[^@\s]+@example\.test$') -and ([string]$_.displayLabel -eq [string]$_.insertionText) }).Count -eq 2
    }
    $referenceProjection = @($userEntities | ForEach-Object {
        $ins = [string]$_.insertionText
        $label = [string]$_.displayLabel
        $isEmailOnly = ($ins -match '^[^@\s]+@example\.test$') -and ($label -eq $ins)
        $expectedReference = if ($caseId -eq '48') {
            $ins -eq 'qa.chat68.vlady@example.test' -and $label -eq $ins
        } else {
            $ins -in @('qa.chat68.01@example.test','qa.chat68.vlady@example.test') -and $label -eq $ins
        }
        [ordered]@{
            entityTypeUser = ([string]$_.entityType -eq 'USER')
            expectedSyntheticReference = $expectedReference
            emailOnly = $isEmailOnly
        }
    })
    $answerText = [string]$data.answer
    $answerHash = Get-Sha256 $answerText
    $itemCount = if ($presentationItems.Count -gt 0) { $presentationItems.Count } else { $groupItemCount }
    $result = [ordered]@{
        caseId = $caseId
        questionSha256 = $queryHash
        httpStatus = [int]$response.StatusCode
        intent = [string]$data.intent
        foundryCalls = $agentCalls
        presentationKind = [string]$presentation.kind
        resultItems = $itemCount
        resultGroups = $groups.Count
        selectableUserReferences = $userEntities.Count
        referenceProjection = $referenceProjection
        expectedSyntheticValuesPresent = if ($caseId -eq '48') { $serialized.Contains('SPEC006CHAT68QA_ADMIN') -and $serialized.Contains('SPEC006CHAT68QA App A') } else { $serialized.Contains('SPEC006CHAT68QA_USER01') -and $serialized.Contains('SPEC006CHAT68QA_VLADY') }
        q011EmailOnlyApplies = $true
        userReferencesEmailOnly = $entityEmailOnly
        responseSha256 = $answerHash
        outcome = 'FAIL'
    }
    $expectedShape = if ($caseId -eq '48') {
        $result.httpStatus -eq 200 -and $result.intent -eq 'ROLE_USER' -and $result.foundryCalls -eq '0' -and
            $result.presentationKind -eq 'results' -and $result.resultItems -eq 1 -and $result.resultGroups -eq 1 -and
            $result.selectableUserReferences -eq 1 -and $result.expectedSyntheticValuesPresent -and $result.userReferencesEmailOnly
    } else {
        $result.httpStatus -eq 200 -and $result.intent -eq 'APPLICATION_USER' -and $result.foundryCalls -eq '0' -and
            $result.presentationKind -eq 'results' -and $result.resultItems -eq 2 -and $result.selectableUserReferences -eq 2 -and
            $result.expectedSyntheticValuesPresent -and $result.userReferencesEmailOnly
    }
    $result.outcome = if ($expectedShape) { 'PASS_API_FOCAL' } else { 'FAIL_API_FOCAL' }
    return [pscustomobject]$result
}

$report = [ordered]@{
    startedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    candidatePackageSha256 = $CandidateSha256
    target = 'Angular proxy localhost:4200 -> Mantarraya DEV API'
    loginStatus = $null
    case48 = $null
    case49 = $null
    logoutStatus = $null
    result = 'BLOCKED'
}
$accessToken = $null
$refreshToken = $null
$secretText = $null
try {
    $secretText = [IO.File]::ReadAllText((Join-Path $repo '.secrets\Credenciales.env'))
    $section = [regex]::Match($secretText, '(?ms)^\s*# Usuario ADMIN portal FARO \(QA\)\s*\r?\n(?<body>.*?)(?=^\s*#|\z)')
    if (-not $section.Success) { throw 'QA_ENTRY_UNAVAILABLE' }
    $values = @{}
    foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
        if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $values[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'") }
    }
    if (-not $values.userName -or -not $values.password) { throw 'QA_ENTRY_INCOMPLETE' }
    $login = Invoke-WebRequest "$baseUrl/api/auth/login" -Method Post -ContentType 'application/json' `
        -Body (@{ userName = $values.userName; password = $values.password; applicationCode = 'ELFARO' } | ConvertTo-Json) -SkipHttpErrorCheck
    $report.loginStatus = [int]$login.StatusCode
    if ($login.StatusCode -ne 200) { throw 'QA_LOGIN_FAILED' }
    $tokens = $login.Content | ConvertFrom-Json
    $accessToken = $tokens.accessToken
    if (-not $accessToken) { $accessToken = $tokens.token }
    $refreshToken = $tokens.refreshToken
    if (-not $accessToken) { throw 'QA_TOKEN_UNAVAILABLE' }
    $secretText = $null; $values.Clear(); $tokens = $null; $login = $null

    $report.case48 = Invoke-ChatQuery $accessToken 'Dame los roles de qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA App A' '48'
    $report.case49 = Invoke-ChatQuery $accessToken '¿Qué usuarios están habilitados en esta aplicación SPEC006CHAT68QA App A?' '49'
    $report.result = if ($report.case48.outcome -eq 'PASS_API_FOCAL' -and $report.case49.outcome -eq 'PASS_API_FOCAL') { 'PASS_API_FOCAL' } else { 'FAIL_API_FOCAL' }
} catch {
    $report.result = 'BLOCKED'
    $report.failureType = $_.Exception.GetType().Name
} finally {
    if ($refreshToken) {
        try {
            $logout = Invoke-WebRequest "$baseUrl/api/auth/logout" -Method Post -ContentType 'application/json' `
                -Body (@{ refreshToken = $refreshToken; applicationCode = 'ELFARO' } | ConvertTo-Json) -SkipHttpErrorCheck
            $report.logoutStatus = [int]$logout.StatusCode
        } catch { $report.logoutStatus = 'UNVERIFIED' }
    }
    $accessToken = $null; $refreshToken = $null; $secretText = $null
    $report.finishedUtc = [DateTimeOffset]::UtcNow.ToString('O')
    $report | ConvertTo-Json -Depth 7 | Set-Content -LiteralPath $evidencePath -Encoding utf8
    $report | ConvertTo-Json -Depth 7
}
if ($report.result -ne 'PASS_API_FOCAL') { exit 1 }



