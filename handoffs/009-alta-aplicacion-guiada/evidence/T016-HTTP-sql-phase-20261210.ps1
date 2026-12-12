param([Parameter(Mandatory=$true)][ValidateSet('setup','reset')][string]$Action)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
[Console]::Out.WriteLine('{"state":"BLOCKED","stage":"retired-wrapper","code":"USE_T016_NODE_RUNNER"}')
exit 2
