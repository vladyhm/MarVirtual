#!/bin/sh
# Configuración local de la identidad ya probada; nunca imprime sus valores.
set +x
set -eu
umask 077
docker=/Applications/Docker.app/Contents/Resources/bin/docker
root="$HOME/Mantarraya-Unificado-DEV"
credentials_dir="$HOME/.config/mantarraya-dev"
credentials_file="$credentials_dir/faro-agent.env"
override="$root/compose.override.yaml"
tmp_secret=''
tmp_override=''
echo_disabled=0
fail() { printf 'T052_CONFIG=%s\n' "$1"; exit 2; }
cleanup() {
  if [ "$echo_disabled" = 1 ]; then /bin/stty echo </dev/tty || :; fi
  [ -z "$tmp_secret" ] || /bin/rm -f -- "$tmp_secret"
  [ -z "$tmp_override" ] || /bin/rm -f -- "$tmp_override"
  unset tenant client secret
}
trap cleanup EXIT
trap 'exit 130' INT TERM HUP
[ -x "$docker" ] || fail DOCKER_CLI_UNAVAILABLE
[ -f "$root/compose.yaml" ] || fail COMPOSE_NOT_FOUND
[ -r /dev/tty ] || fail TERMINAL_REQUIRED
[ -z "${COMPOSE_FILE-}" ] || fail REVIEW_COMPOSE_FILE_OVERRIDE
if [ -f "$root/.env" ] && /usr/bin/grep -Eq '^[[:space:]]*(export[[:space:]]+)?COMPOSE_FILE[[:space:]]*=' "$root/.env"; then
  fail REVIEW_COMPOSE_FILE_OVERRIDE
fi
[ ! -e "$override" ] && [ ! -e "$root/compose.override.yml" ] || fail REVIEW_EXISTING_COMPOSE_OVERRIDE
[ ! -e "$credentials_file" ] || fail REVIEW_EXISTING_IDENTITY_FILE
[ "$("$docker" inspect --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' mantarraya-dev 2>/dev/null)" = "$root" ] || fail WRONG_DEV_PROJECT
[ "$("$docker" inspect --format '{{.State.Running}}' mantarraya-dev 2>/dev/null)" = true ] || fail DEV_NOT_RUNNING
compose_version=$("$docker" compose version --short 2>/dev/null) || fail COMPOSE_UNAVAILABLE
printf '%s' "$compose_version" | /usr/bin/awk -F. '{gsub(/^v/,"",$1); exit !(($1+0)>2 || (($1+0)==2 && ($2+0)>=30))}' || fail COMPOSE_2_30_REQUIRED_NO_INSTALL_PERFORMED
image_before=$("$docker" inspect --format '{{.Image}}' mantarraya-dev)
configured_image=$(cd "$root" && "$docker" compose config --images mantarraya-dev 2>/dev/null) || fail IMAGE_REFERENCE_UNAVAILABLE
[ "$("$docker" image inspect --format '{{.Id}}' "$configured_image" 2>/dev/null)" = "$image_before" ] || fail IMAGE_REFERENCE_CHANGED_BEFORE_SETUP
printf 'Usa la identidad de aplicación que pasó T052.\nSe guardará en un archivo privado DEV y se recreará solo mantarraya-dev con la misma imagen.\nNo pegues valores en el chat. Todos los campos se capturan sin eco.\n' >/dev/tty
/bin/stty -echo </dev/tty
echo_disabled=1
printf 'AZURE_TENANT_ID: ' >/dev/tty
IFS= read -r tenant </dev/tty || fail INPUT_CANCELLED
printf '\nAZURE_CLIENT_ID: ' >/dev/tty
IFS= read -r client </dev/tty || fail INPUT_CANCELLED
printf '\nAZURE_CLIENT_SECRET (valor de la credencial existente): ' >/dev/tty
IFS= read -r secret </dev/tty || fail INPUT_CANCELLED
printf '\n' >/dev/tty
/bin/stty echo </dev/tty
echo_disabled=0
for identifier in "$tenant" "$client"; do
  printf '%s' "$identifier" | /usr/bin/grep -Eq '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$' || fail INVALID_IDENTIFIER
done
[ -n "$secret" ] || fail EMPTY_CREDENTIAL
/bin/mkdir -p "$credentials_dir"
/bin/chmod 700 "$credentials_dir"
tmp_secret=$(/usr/bin/mktemp "$credentials_dir/.faro-agent.XXXXXXXX")
printf 'AZURE_TENANT_ID=%s\nAZURE_CLIENT_ID=%s\nAZURE_CLIENT_SECRET=%s\n' "$tenant" "$client" "$secret" > "$tmp_secret"
/bin/chmod 600 "$tmp_secret"
unset tenant client secret identifier
# raw preserva $ y comillas; reset quita solo mapas vacíos heredados.
tmp_override=$(/usr/bin/mktemp "$root/.compose-faro-agent.XXXXXXXX")
/bin/cat > "$tmp_override" <<EOF
# FARO_T052_DEV_IDENTITY — sin secretos en YAML.
services:
  mantarraya-dev:
    env_file:
      - path: '$credentials_file'
        format: raw
    environment:
      AZURE_TENANT_ID: !reset null
      AZURE_CLIENT_ID: !reset null
      AZURE_CLIENT_SECRET: !reset null
EOF
/bin/mv "$tmp_secret" "$credentials_file"
tmp_secret=''
if ! (cd "$root" && "$docker" compose -f compose.yaml -f "$tmp_override" config -q >/dev/null 2>&1); then
  fail COMPOSE_VALIDATION_FAILED_PRIVATE_IDENTITY_FILE_RETAINED
fi
/bin/mv "$tmp_override" "$override"
tmp_override=''
if ! (cd "$root" && "$docker" compose up -d --no-build --pull never --no-deps --force-recreate mantarraya-dev >/dev/null 2>&1); then
  fail DEV_RECREATE_FAILED_CONFIG_RETAINED
fi
[ "$("$docker" inspect --format '{{.Image}}' mantarraya-dev)" = "$image_before" ] || fail IMAGE_CHANGED_REVIEW_REQUIRED
healthy=0
attempt=0
while [ "$attempt" -lt 20 ]; do
  if /usr/bin/curl -fsS --max-time 3 http://127.0.0.1:15008/swagger/Auth/swagger.json >/dev/null 2>&1; then healthy=1; break; fi
  attempt=$((attempt+1))
  /bin/sleep 1
done
[ "$healthy" = 1 ] || fail DEV_HEALTH_NOT_CONFIRMED
"$docker" exec mantarraya-dev /bin/sh -c '
for key in AZURE_TENANT_ID AZURE_CLIENT_ID AZURE_CLIENT_SECRET; do
  if [ -n "$(printenv "$key")" ]; then printf "%s=CONFIGURADA\n" "$key";
  else printf "%s=AUSENTE\n" "$key"; exit 2; fi
done' || fail RUNTIME_IDENTITY_STILL_MISSING
printf 'T052_CONFIG=PERSISTENT_RUNTIME_CONFIGURED_IMAGE_UNCHANGED\n'
