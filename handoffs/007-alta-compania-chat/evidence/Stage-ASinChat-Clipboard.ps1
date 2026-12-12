[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateSet('Username', 'Password', 'Probe', 'Clear', 'SyntheticSelfTest')]
    [string]$Action
)

# Compatibilidad: toda lectura y manejo de clipboard reside en el lector canónico.
# Invocación preferida: Stage-AChat-Clipboard.ps1 -Identity A-SIN-CHAT -Action ...
$ErrorActionPreference = 'Stop'
$canonical = Join-Path $PSScriptRoot 'Stage-AChat-Clipboard.ps1'
if (-not (Test-Path -LiteralPath $canonical -PathType Leaf)) { throw 'CANONICAL_QA_CLIPBOARD_HELPER_MISSING' }
& $canonical -Identity 'A-SIN-CHAT' -Action $Action