[CmdletBinding()]
param(
  [ValidateSet('Preflight', 'Functional', 'All')]
  [string]$Mode = 'All',
  [string]$BrowserPath = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
  [string]$CandidatePath
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$webRoot = Join-Path $repoRoot 'MarVirtualWeb'
$runner = Join-Path $webRoot 'scripts\spec006-clipboard-smoke.mjs'
$serverScript = Join-Path $PSScriptRoot 'Serve-Spec006Harness.py'
$evidenceRoot = Join-Path $repoRoot 'handoffs\006-portapapeles-visual-chat\evidence'
$runStamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$runRoot = Join-Path $evidenceRoot "suite-$Mode-$runStamp"
$candidateRoot = Join-Path $runRoot 'candidate-angular'
$baseUrl = 'http://127.0.0.1:4306/administracion-accesos'
$serverProcess = $null

if (-not (Test-Path -LiteralPath $BrowserPath -PathType Leaf)) {
  throw "BrowserPath does not identify an installed browser: $BrowserPath"
}
if (-not (Test-Path -LiteralPath $runner -PathType Leaf)) { throw "Smoke driver missing: $runner" }
if (-not (Test-Path -LiteralPath $serverScript -PathType Leaf)) { throw "Static server missing: $serverScript" }
$python = Get-Command python -ErrorAction Stop

# Fail without touching a process if the contractual port is already occupied.
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse('127.0.0.1'), 4306)
try { $listener.Start() } catch { throw 'Port 4306 is occupied; no process was stopped.' } finally { $listener.Stop() }

if ($CandidatePath) {
  $candidatePath = (Resolve-Path -LiteralPath $CandidatePath -ErrorAction Stop).Path
  $candidateManifest = Get-Content -Raw -LiteralPath $candidatePath | ConvertFrom-Json
  $candidateHash = [string]$candidateManifest.manifestSha256
  $servedRoot = (Resolve-Path -LiteralPath ([string]$candidateManifest.candidateRoot) -ErrorAction Stop).Path
  $allowedRoot = (Resolve-Path -LiteralPath $evidenceRoot).Path.TrimEnd('\') + '\'
  if (-not $servedRoot.StartsWith($allowedRoot, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'CandidateRoot is outside the SPEC006 evidence directory.'
  }
  $assets = @($candidateManifest.assets)
  if ($assets.Count -eq 0 -or $assets.Count -ne [int]$candidateManifest.assetCount) {
    throw 'Candidate manifest has no complete asset list.'
  }
  foreach ($asset in $assets) {
    $relative = ([string]$asset.path).Replace('/', '\')
    $assetPath = [System.IO.Path]::GetFullPath((Join-Path $servedRoot $relative))
    if (-not $assetPath.StartsWith(($servedRoot.TrimEnd('\') + '\'), [StringComparison]::OrdinalIgnoreCase)) {
      throw "Candidate manifest contains a path outside its root: $($asset.path)"
    }
    if (-not (Test-Path -LiteralPath $assetPath -PathType Leaf)) { throw "Candidate asset is missing: $($asset.path)" }
    $actualHash = (Get-FileHash -LiteralPath $assetPath -Algorithm SHA256).Hash
    if ($actualHash -ne [string]$asset.sha256) { throw "Candidate asset hash mismatch: $($asset.path)" }
  }
  $runRoot = Join-Path $evidenceRoot "retest-$Mode-$runStamp"
} else {
  New-Item -ItemType Directory -Path $candidateRoot -Force | Out-Null
  Push-Location $webRoot
  try {
    npm run ng -- build --configuration spec006-harness --output-path $candidateRoot
    if ($LASTEXITCODE -ne 0) { throw "Angular harness build failed with exit code $LASTEXITCODE." }
  } finally { Pop-Location }

  $servedRoot = Join-Path $candidateRoot 'browser'
  if (-not (Test-Path -LiteralPath (Join-Path $servedRoot 'index.html') -PathType Leaf)) { $servedRoot = $candidateRoot }
  $assets = @(Get-ChildItem -LiteralPath $servedRoot -File -Recurse | Sort-Object FullName | ForEach-Object {
    $relative = $_.FullName.Substring($servedRoot.Length).TrimStart('\').Replace('\', '/')
    [ordered]@{ path = $relative; bytes = $_.Length; sha256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash }
  })
  if ($assets.Count -eq 0) { throw 'Build produced no candidate assets.' }
  $package = Get-Content -Raw -LiteralPath (Join-Path $webRoot 'package.json') | ConvertFrom-Json
  $candidateManifest = [ordered]@{
    feature = 'SPEC006 Portapapeles visual del chat'
    candidateId = "spec006-angular-$runStamp"
    createdAt = (Get-Date).ToString('yyyy-MM-ddTHH:mm:sszzz')
    mode = $Mode
    url = $baseUrl
    angularVersion = $package.dependencies.'@angular/core'
    candidateRoot = $servedRoot
    assetCount = $assets.Count
    assets = $assets
  }
  $manifestJson = $candidateManifest | ConvertTo-Json -Depth 8
  $candidateHash = [Convert]::ToHexString([System.Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($manifestJson)))
  $candidateManifest['manifestSha256'] = $candidateHash
  $candidatePath = Join-Path $runRoot 'candidate.json'
  Set-Content -LiteralPath $candidatePath -Value ($candidateManifest | ConvertTo-Json -Depth 8) -Encoding utf8
}
New-Item -ItemType Directory -Path $runRoot -Force | Out-Null

$serverProcess = Start-Process -FilePath $python.Source -ArgumentList @($serverScript, '--root', $servedRoot, '--host', '127.0.0.1', '--port', '4306') -WorkingDirectory $repoRoot -WindowStyle Hidden -PassThru
$driverExit = 1
$oldEnvironment = @{
  SPEC006_BASE_URL = $env:SPEC006_BASE_URL
  SPEC006_MODE = $env:SPEC006_MODE
  SPEC006_EDGE_PATH = $env:SPEC006_EDGE_PATH
  SPEC006_EVIDENCE_PATH = $env:SPEC006_EVIDENCE_PATH
  SPEC006_VISUAL_PATH = $env:SPEC006_VISUAL_PATH
}
try {
  $ready = $false
  for ($attempt = 0; $attempt -lt 80; $attempt++) {
    if ($serverProcess.HasExited) { throw "Python harness server exited with $($serverProcess.ExitCode)." }
    try { $null = Invoke-WebRequest -Uri "$baseUrl/" -TimeoutSec 1; $ready = $true; break } catch { Start-Sleep -Milliseconds 250 }
  }
  if (-not $ready) { throw 'Static harness did not become ready on 127.0.0.1:4306.' }

  $env:SPEC006_BASE_URL = $baseUrl
  $env:SPEC006_MODE = $Mode
  $env:SPEC006_EDGE_PATH = $BrowserPath
  $env:SPEC006_EVIDENCE_PATH = Join-Path $runRoot "$Mode-evidence.json"
  if ($Mode -eq 'All') { $env:SPEC006_VISUAL_PATH = Join-Path $runRoot 'visuals' }
  else { Remove-Item Env:SPEC006_VISUAL_PATH -ErrorAction SilentlyContinue }

  Push-Location $webRoot
  try { node $runner; $driverExit = $LASTEXITCODE } finally { Pop-Location }
  if ($driverExit -ne 0) { throw "SPEC006 browser driver failed with exit code $driverExit." }

  $smoke = Get-Content -Raw -LiteralPath $env:SPEC006_EVIDENCE_PATH | ConvertFrom-Json
  $caseRows = @($smoke.checks | ForEach-Object -Begin { $index = 0 } -Process {
    $index++
    [ordered]@{ caseId = ('S006-{0:D2}' -f $index); mode = $Mode; result = 'PASS'; check = $_; candidateId = $candidateManifest.candidateId }
  })
  $casesJson = Join-Path $runRoot 'cases.json'
  $casesCsv = Join-Path $runRoot 'cases.csv'
  Set-Content -LiteralPath $casesJson -Value ($caseRows | ConvertTo-Json -Depth 5) -Encoding utf8
  $caseRows | Export-Csv -LiteralPath $casesCsv -NoTypeInformation -Encoding utf8
  $summary = [ordered]@{
    mode = $Mode
    result = $smoke.result
    candidateId = $candidateManifest.candidateId
    manifestSha256 = $candidateHash
    candidatePath = $candidatePath
    evidencePath = $env:SPEC006_EVIDENCE_PATH
    casesJson = $casesJson
    casesCsv = $casesCsv
    browserVersion = $smoke.browser
    checkCount = $caseRows.Count
    computedStyles = $smoke.computedPath
    screenshots = $smoke.screenshotPaths
  }
  Set-Content -LiteralPath (Join-Path $runRoot 'summary.json') -Value ($summary | ConvertTo-Json -Depth 6) -Encoding utf8
  Write-Output "SPEC006 $Mode PASS ($($caseRows.Count) checks)"
  Write-Output "Candidate: $candidatePath"
  Write-Output "Manifest SHA-256: $candidateHash"
  Write-Output "Evidence: $runRoot"
} finally {
  foreach ($name in $oldEnvironment.Keys) {
    $previous = $oldEnvironment[$name]
    if ($null -eq $previous) { Remove-Item "Env:$name" -ErrorAction SilentlyContinue }
    else { Set-Item "Env:$name" $previous }
  }
  if ($serverProcess -and -not $serverProcess.HasExited) {
    # The process was started above by this invocation; never terminate an unrelated port owner.
    Stop-Process -Id $serverProcess.Id -Force
    $serverProcess.WaitForExit()
  }
}
