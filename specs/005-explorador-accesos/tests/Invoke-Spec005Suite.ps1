#requires -Version 7.0
[CmdletBinding()]
param(
    [string]$ApiSource,
    [string]$ReportDirectory
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
if (!$ApiSource) { $ApiSource = Join-Path (Split-Path $repo) 'API_dev' }
if (!$ReportDirectory) {
    $ReportDirectory = Join-Path ([IO.Path]::GetTempPath()) ('Faro-SPEC005-' + [guid]::NewGuid().ToString('N'))
}
if (Test-Path -LiteralPath $ReportDirectory) { throw 'Usa un directorio nuevo para conservar la evidencia anterior.' }
New-Item -ItemType Directory -Path $ReportDirectory | Out-Null
$reports = (Resolve-Path -LiteralPath $ReportDirectory).Path
$angular = Join-Path $repo 'MarVirtualWeb'
$apiTests = Join-Path $ApiSource 'Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj'
$cases = [Collections.Generic.List[object]]::new()

function Add-Case($phase, $status, $caseName) {
    $cases.Add([pscustomobject]@{ Phase = $phase; Status = $status; Case = $caseName })
}

function Run-Phase($name, $folder, $command, [string[]]$arguments) {
    Push-Location -LiteralPath $folder
    try {
        $PSNativeCommandUseErrorActionPreference = $false
        $out = & $command @arguments 2>&1
        $code = $LASTEXITCODE
        $out | Set-Content -LiteralPath (Join-Path $reports "$name.log") -Encoding utf8
        foreach ($line in $out) {
            if ([string]$line -match '^(PASS|FAIL|BLOCKED) (.+)$') { Add-Case $name $Matches[1] $Matches[2] }
        }
        if ($code) { Add-Case $name FAIL "Ejecutor terminó con código $code. Consultar log." }
        return $code
    } catch {
        Add-Case $name BLOCKED $_.Exception.Message
        return 1
    } finally {
        Pop-Location
    }
}

try {
    $versionFiles = @(
        Get-ChildItem (Join-Path $ApiSource 'Mantarraya.Auth.Api') -File -Recurse -Filter '*RagMarVirtual*.cs'
        Get-Item (Join-Path $ApiSource 'Mantarraya.Auth.Api/Models/RagMarVirtual/RagChatContracts.cs')
        Get-ChildItem (Join-Path $ApiSource 'Mantarraya.Auth.Api.Tests') -File -Filter 'Spec005LocalChatTests.cs'
        Get-ChildItem (Join-Path $ApiSource 'DataBase/RAG-MarVirtual') -File -Filter '*.sql'
        Get-ChildItem (Join-Path $angular 'src/app/features/access-admin') -File -Recurse
        Get-Item (Join-Path $angular 'package-lock.json')
    )
    $versionFiles | Sort-Object FullName | Get-FileHash -Algorithm SHA256 |
        Export-Csv -LiteralPath (Join-Path $reports 'version.csv') -NoTypeInformation -Encoding utf8
} catch {
    Add-Case 'Versión' BLOCKED $_.Exception.Message
}

if (Test-Path -LiteralPath $apiTests -PathType Leaf) {
    $build = Run-Phase 'Mantarraya-build' $repo dotnet @('build', $apiTests)
    if ($build -eq 0) {
        Run-Phase 'Mantarraya-LocalDB' $repo dotnet @('run', '--no-build', '--project', $apiTests, '--', '--spec005-local', $ApiSource) | Out-Null
        Run-Phase 'Mantarraya-SPEC005' $repo dotnet @('run', '--no-build', '--project', $apiTests, '--', '--filter', 'SPEC005') | Out-Null
        Run-Phase 'Mantarraya-SPEC004' $repo dotnet @('run', '--no-build', '--project', $apiTests, '--', '--filter', 'SPEC004') | Out-Null
    } else {
        Add-Case 'Mantarraya-LocalDB' BLOCKED 'No compiló la candidata.'
    }
} else {
    Add-Case 'Mantarraya' BLOCKED 'Falta la solución candidata en ApiSource.'
}

$angularReport = Join-Path $reports 'angular.json'
if (Test-Path -LiteralPath (Join-Path $angular 'node_modules/vitest/package.json')) {
    Run-Phase 'Angular' $angular npm @('test', '--', '--watch=false', '--reporters=json', "--output-file=$angularReport") | Out-Null
    if (Test-Path -LiteralPath $angularReport) {
        $results = Get-Content -LiteralPath $angularReport -Raw | ConvertFrom-Json
        foreach ($test in $results.testResults) {
            foreach ($assertion in $test.assertionResults) {
                $status = switch ($assertion.status) { passed { 'PASS' }; failed { 'FAIL' }; default { 'BLOCKED' } }
                Add-Case 'Angular' $status $assertion.fullName
            }
        }
    } else { Add-Case 'Angular' BLOCKED 'El ejecutor no generó resultados por caso.' }
} else {
    Add-Case 'Angular' BLOCKED 'Ejecuta npm ci en MarVirtualWeb para instalar las dependencias fijadas.'
}

$cases | Export-Csv -LiteralPath (Join-Path $reports 'cases.csv') -NoTypeInformation -Encoding utf8
$cases | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $reports 'cases.json') -Encoding utf8
$cases | Group-Object Phase,Status | Select-Object Name,Count | Format-Table
Write-Host "Evidencia: $reports"
if ($cases.Status -contains 'FAIL' -or $cases.Status -contains 'BLOCKED') { exit 1 }