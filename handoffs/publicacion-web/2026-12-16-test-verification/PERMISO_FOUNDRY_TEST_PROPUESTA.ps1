# PROPUESTA NO EJECUTADA. Requiere autorización PO para esta asignación RBAC.
$ErrorActionPreference = 'Stop'
$taskPrincipal = '8502332a-aeab-4719-9b43-d8c0ebf77dc9'
$taskProject = '/subscriptions/9caa224f-dfff-4d5e-83cc-efcffbe32735/resourceGroups/rg-mantarraya/providers/Microsoft.CognitiveServices/accounts/marvi-mno3bsdf-eastus2/projects/marvi-mno3bsdf-eastus2-project'
$taskAgent = $taskProject + '/agents/faro-control-accesos'
$taskRole = 'eed3b665-ab3a-47b6-8f48-c9382fb1dad6' # Foundry Agent Consumer, solo endpoints/interact/action
$taskIdentity = az webapp identity show -g rg-mantarraya -n mantarraya-auth-api-test -o json --only-show-errors | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $taskIdentity.principalId -ne $taskPrincipal) { throw 'La identidad TEST cambió; detener.' }
$taskAssignments = az role assignment list --assignee $taskPrincipal --scope $taskAgent --role $taskRole -o json --only-show-errors | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'No se pudieron consultar asignaciones existentes.' }
if (@($taskAssignments).Count -eq 0) {
    az role assignment create --assignee-object-id $taskPrincipal --assignee-principal-type ServicePrincipal --role $taskRole --scope $taskAgent --output none --only-show-errors
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la asignación acotada.' }
}
Write-Output 'Permiso de invocación asignado únicamente a TEST sobre faro-control-accesos; requiere prueba funcional posterior.'
