[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$CandidateName)
$ErrorActionPreference='Stop'
if($CandidateName -notmatch '^SPEC006-Q023-[A-Za-z0-9-]+$'){throw 'Nombre de candidata inválido'}
$repo=Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
$evidence=Join-Path $repo 'handoffs/006-portapapeles-visual-chat/evidence'
$stage=Join-Path $evidence ($CandidateName+'-stage')
$package=Join-Path $evidence ($CandidateName+'.tar.gz')
if((Test-Path -LiteralPath $stage) -or (Test-Path -LiteralPath $package)){throw 'La candidata ya existe, no se sobrescribe'}
$mappings=@(
 @{Source='D:\Proyectos\API_dev\Mantarraya.Auth.Api';Target='MarVirtualPlatform/API/Mantarraya.Auth.Api'},
 @{Source='D:\Proyectos\API_dev\Utilerias';Target='MarVirtualPlatform/API/Utilerias'},
 @{Source='D:\Proyectos\Hineba\Shared\Hineba.AlphaInventory';Target='Hineba/Shared/Hineba.AlphaInventory'}
)
$files=@()
foreach($map in $mappings){
 foreach($file in Get-ChildItem -LiteralPath $map.Source -File -Recurse){
  $rel=[IO.Path]::GetRelativePath($map.Source,$file.FullName).Replace('\','/')
  if($rel -match '(^|/)(bin|obj|\.git|\.vs|\.secrets|Properties|ServiceDependencies)(/|$)'){continue}
  if($file.Extension -notin '.cs','.csproj','.props','.targets','.resx','.html','.http','.ps1'){continue}
  if($file.Name -match '(?i)secret.*\.(json|env)$|^appsettings|^\.env|\.(key|pem|pfx|p12|user)$'){throw 'Archivo no permitido en staging'}
  $target=Join-Path $stage ($map.Target+'/'+$rel)
  New-Item -ItemType Directory -Path (Split-Path $target -Parent) -Force | Out-Null
  Copy-Item -LiteralPath $file.FullName -Destination $target
  $sourceHash=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
  if((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $sourceHash){throw 'El staging no coincide con el source'}
  $files+=[pscustomobject]@{Path=$map.Target+'/'+$rel;Sha256=$sourceHash}
 }
}
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Empacar -Codigo $stage -Paquete $package
if($LASTEXITCODE){throw 'Error al empaquetar'}
$archiveEntries=@(& tar.exe -tzf $package)
if($LASTEXITCODE){throw 'Error al listar tar'}
foreach($entry in $archiveEntries){
 if($entry -match '(?i)(^|/)(bin|obj|Properties|ServiceDependencies|\.secrets|\.env[^/]*|appsettings[^/]*\.json)(/|$)|\.(key|pem|pfx|p12|pubxml|user)$'){throw 'Paquete contiene ruta no permitida'}
}
$manifest=[pscustomobject]@{Candidate=$CandidateName;GeneratedUtc=[DateTimeOffset]::UtcNow.ToString('O');Source='D:\Proyectos\API_dev';Git='NO_DISPONIBLE';Package=$CandidateName+'.tar.gz';Sha256=(Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash;Files=$files}
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $evidence ($CandidateName+'-manifest.json')) -Encoding utf8
$manifest | Select-Object Candidate,Package,Sha256,@{n='Files';e={$_.Files.Count}}



