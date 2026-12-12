[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$ScriptPath)
$ErrorActionPreference='Stop'
$repo=Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$sqlcmd=Get-Command sqlcmd.exe -ErrorAction Stop
$secretText=[IO.File]::ReadAllText((Join-Path $repo '.secrets/Credenciales.env'))
$section=[regex]::Match($secretText,'(?ms)^\s*#?\s*DB development\s*\r?\n(?<body>.*?)(?=^\s*#\s*\S|\z)')
if(-not $section.Success){throw 'Canal DB development no disponible'}
$values=@{}
foreach($line in ($section.Groups['body'].Value -split "`r?`n")){
 if($line -match '^\s*([^#=\s]+)\s*=(.*)$'){$values[$matches[1]]=$matches[2].Trim().Trim('"').Trim("'")}
}
if($values.userName -cne 'marvirtual_dev' -or -not $values.password){throw 'Principal DEV no disponible; no se usará otra identidad'}
$prior=$env:SQLCMDPASSWORD
try{
 $env:SQLCMDPASSWORD=$values.password
 & $sqlcmd.Source -S '127.0.0.1,11433' -U marvirtual_dev -d MarVirtualDb_Dev -b -W -i $ScriptPath
 if($LASTEXITCODE){throw 'La operación SQL terminó con error; revisar evidencia saneada'}
}finally{
 if($null -eq $prior){Remove-Item Env:SQLCMDPASSWORD -ErrorAction SilentlyContinue}else{$env:SQLCMDPASSWORD=$prior}
 $values.Clear();$secretText=$null;$section=$null
}
