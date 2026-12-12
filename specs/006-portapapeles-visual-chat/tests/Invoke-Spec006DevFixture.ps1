[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('Load', 'Reset', 'Verify')]
    [string]$Action
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$secretPath = Join-Path $repoRoot '.secrets\Credenciales.env'
$sqlPath = Join-Path $PSScriptRoot 'fixtures\Chat68.SharedDev.sql'
$dbName = 'MarVirtualDb_Dev'
$dbUserExpected = 'marvirtual_dev'
$sqlServer = '127.0.0.1,11433'

if (-not (Test-Path -LiteralPath $secretPath)) {
    throw 'Falta el almacén local autorizado de secretos; no se solicitará la contraseña por chat.'
}
if (-not (Test-Path -LiteralPath $sqlPath)) { throw 'No se encontró el script versionado del fixture.' }
$sqlcmd = Get-Command 'sqlcmd.exe' -ErrorAction SilentlyContinue
if (-not $sqlcmd) { throw 'sqlcmd no está disponible en este equipo.' }

$contents = [System.IO.File]::ReadAllText($secretPath)
$section = [regex]::Match($contents, '(?ms)^\s*#?\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
if (-not $section.Success) { throw 'No está disponible la entrada local de Secrets «DB development».' }
$secretValues = @{}
foreach ($line in ($section.Groups['body'].Value -split "`r?`n")) {
    if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') {
        $secretValues[$matches[1]] = $matches[2].Trim().Trim('"').Trim("'")
    }
}
if (-not $secretValues.userName -or -not $secretValues.password) {
    throw 'La entrada local de Secrets «DB development» no tiene los campos requeridos.'
}
if ($secretValues.userName -cne $dbUserExpected) {
    throw 'La cuenta configurada no es el principal DEV esperado; no se ejecutó SQL.'
}

$previousSqlcmdPassword = $env:SQLCMDPASSWORD
try {
    $env:SQLCMDPASSWORD = $secretValues.password
    & $sqlcmd.Source -S $sqlServer -U $dbUserExpected -d $dbName -b -W -i $sqlPath -v "Action=$Action"
    if ($LASTEXITCODE -ne 0) { throw "El fixture terminó con error sqlcmd=$LASTEXITCODE; revisa el estado sin publicar credenciales." }
}
finally {
    if ($null -eq $previousSqlcmdPassword) { Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue }
    else { $env:SQLCMDPASSWORD = $previousSqlcmdPassword }
    if ($secretValues.ContainsKey('password')) { $secretValues['password'] = $null }
    $secretValues.Clear()
    $contents = $null
}
