# NO EJECUTADO. Esta propuesta crea una base temporal con coste S0.
# No sustituye, restaura encima ni modifica MarVirtualDb/HINEBA.
$ErrorActionPreference = 'Stop'
$taskServer = 'sql-mantarraya'
$taskGroup = 'rg-mantarraya'
$taskSource = 'MarVirtualDb'
$taskRecovery = 'MarVirtualDb_RecFaro_20261216_1910'
if ($taskRecovery -eq $taskSource -or -not $taskRecovery.StartsWith('MarVirtualDb_RecFaro_')) { throw 'Destino de recuperación inválido.' }
az sql db restore --resource-group $taskGroup --server $taskServer --name $taskSource --dest-name $taskRecovery --time '2026-12-16T19:10:00Z' --service-objective S0 --no-wait --output none --only-show-errors
if ($LASTEXITCODE -ne 0) { throw 'No se pudo iniciar la copia PITR temporal.' }
Write-Output 'Copia temporal solicitada. Falta esperar Online y recuperar solo historial propio anterior a las pruebas; no ejecutar importación general.'
# Tras extraer/verificar exclusivamente las conversaciones del propietario Faro,
# se propondrá insertar únicamente registros faltantes preservando los actuales.
# Eliminar la base temporal solo después de verificar la recuperación autorizada.
