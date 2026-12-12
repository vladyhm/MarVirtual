[CmdletBinding()]
param(
    [ValidateSet('Iniciar', 'Estado')]
    [string]$Accion = 'Iniciar'
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$webRoot = Join-Path $repoRoot 'MarVirtualWeb'
$outputRoot = Join-Path $webRoot 'dist\spec005-harness\browser'
$url = 'http://127.0.0.1:4305/administracion-accesos'

if ($Accion -eq 'Estado') {
    $available = Test-NetConnection -ComputerName 127.0.0.1 -Port 4305 -InformationLevel Quiet -WarningAction SilentlyContinue
    if ($available) { "RUNNING url=$url" } else { 'STOPPED' }
    exit 0
}

Push-Location $webRoot
try {
    npm run build -- --configuration spec005-harness
    if ($LASTEXITCODE -ne 0) { throw "Angular build failed with exit code $LASTEXITCODE" }
}
finally { Pop-Location }

if (-not (Test-Path -LiteralPath (Join-Path $outputRoot 'index.html'))) {
    throw "Harness build output not found at $outputRoot"
}

$python = Get-Command python.exe -ErrorAction SilentlyContinue
if (-not $python) { throw 'python.exe not found; install Python or run the documented server script bound to 127.0.0.1:4305.' }

$hash = (Get-FileHash -LiteralPath (Join-Path $outputRoot 'index.html') -Algorithm SHA256).Hash
"Build index SHA256=$hash"
"Harness disponible en $url. El servidor permanecerá en primer plano; detenerlo con Ctrl+C. Si el puerto está ocupado, detén el servidor previo con Ctrl+C y vuelve a ejecutar el comando."
'Reset: recarga la pestaña para reiniciar conversación/selección en memoria. No hay fixtures persistentes; las respuestas son deterministas.'
'Aislamiento: respuestas y autorización sintéticas exclusivamente en esta configuración de build; sin Faro DEV, Google, Foundry o SQL.'

& $python.Source (Join-Path $PSScriptRoot 'Serve-Spec005Harness.py') $outputRoot
