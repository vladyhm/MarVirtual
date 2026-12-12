#!/bin/sh
# Solo presencia de variables; no imprime valores, no invoca Azure/SQL ni cambia servicios.
exec /Applications/Docker.app/Contents/Resources/bin/docker exec mantarraya-dev /bin/sh -c '
for key in AZURE_TENANT_ID AZURE_CLIENT_ID AZURE_CLIENT_SECRET AZURE_CLIENT_CERTIFICATE_PATH AZURE_FEDERATED_TOKEN_FILE IDENTITY_ENDPOINT MSI_ENDPOINT; do
  if [ -n "$(printenv "$key")" ]; then
    printf "%s=CONFIGURADA\n" "$key"
  else
    printf "%s=AUSENTE\n" "$key"
  fi
done'
