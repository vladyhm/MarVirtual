#!/bin/sh
# Corrige solo los identificadores públicos; conserva el secreto sin mostrarlo.
set +x
set -eu
umask 077
docker=/Applications/Docker.app/Contents/Resources/bin/docker
root="$HOME/Mantarraya-Unificado-DEV"
file="$HOME/.config/mantarraya-dev/faro-agent.env"
temporary=''
echo_disabled=0
fail() { printf 'Q020_IDENTITY_IDS=%s\n' "$1"; exit 2; }
cleanup() {
  if [ "$echo_disabled" = 1 ]; then /bin/stty echo </dev/tty || :; fi
  [ -z "$temporary" ] || /bin/rm -f -- "$temporary"
  unset tenant client row
}
trap cleanup EXIT
trap 'exit 130' INT TERM HUP
[ -x "$docker" ] && [ -f "$root/compose.yaml" ] && [ -f "$file" ] || fail CONFIGURATION_NOT_FOUND
/usr/bin/grep -q '^# FARO_T052_DEV_IDENTITY' "$root/compose.override.yaml" || fail REVIEW_EXISTING_OVERRIDE
[ "$("$docker" inspect --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' mantarraya-dev 2>/dev/null)" = "$root" ] || fail WRONG_DEV_PROJECT
[ -r /dev/tty ] || fail TERMINAL_REQUIRED
image_before=$("$docker" inspect --format '{{.Image}}' mantarraya-dev)
[ "$("$docker" image inspect --format '{{.Id}}' mantarraya-dev:mac-arm64 2>/dev/null)" = "$image_before" ] || fail IMAGE_REFERENCE_CHANGED
/usr/bin/awk -F= '
$1=="AZURE_TENANT_ID" {t++}
$1=="AZURE_CLIENT_ID" {c++}
$1=="AZURE_CLIENT_SECRET" {s++; if(length($0)>length($1)+1) present=1}
END {exit !(t==1 && c==1 && s==1 && present==1)}' "$file" || fail REVIEW_IDENTITY_FILE_FORMAT
printf 'En Entra > App registrations > aplicación que pasó T052 > Overview,\ncopia Directory (tenant) ID y Application (client) ID.\nNo uses Subscription ID ni Object ID. El secreto se conservará sin mostrarlo.\nSe recreará solo mantarraya-dev con la misma imagen.\n' >/dev/tty
/bin/stty -echo </dev/tty
echo_disabled=1
printf 'Directory (tenant) ID: ' >/dev/tty
IFS= read -r tenant </dev/tty || fail INPUT_CANCELLED
printf '\nApplication (client) ID: ' >/dev/tty
IFS= read -r client </dev/tty || fail INPUT_CANCELLED
printf '\n' >/dev/tty
/bin/stty echo </dev/tty
echo_disabled=0
for identifier in "$tenant" "$client"; do
  printf '%s' "$identifier" | /usr/bin/grep -Eq '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$' || fail INVALID_IDENTIFIER
done
temporary=$(/usr/bin/mktemp "$HOME/.config/mantarraya-dev/.ids.XXXXXXXX")
while IFS= read -r row || [ -n "$row" ]; do
  case "$row" in
    AZURE_TENANT_ID=*) printf 'AZURE_TENANT_ID=%s\n' "$tenant";;
    AZURE_CLIENT_ID=*) printf 'AZURE_CLIENT_ID=%s\n' "$client";;
    *) printf '%s\n' "$row";;
  esac
done < "$file" > "$temporary"
/bin/chmod 600 "$temporary"
/bin/mv "$temporary" "$file"
temporary=''
unset tenant client row identifier
(cd "$root" && "$docker" compose config -q >/dev/null 2>&1) || fail COMPOSE_INVALID_IDS_FILE_RETAINED
(cd "$root" && "$docker" compose up -d --no-build --pull never --no-deps --force-recreate mantarraya-dev >/dev/null 2>&1) || fail DEV_RECREATE_FAILED
[ "$("$docker" inspect --format '{{.Image}}' mantarraya-dev)" = "$image_before" ] || fail IMAGE_CHANGED_REVIEW_REQUIRED
attempt=0
while [ "$attempt" -lt 20 ]; do
  if /usr/bin/curl -fsS --max-time 3 http://127.0.0.1:15008/swagger/Auth/swagger.json >/dev/null 2>&1; then
    printf 'Q020_IDENTITY_IDS=UPDATED_SECRET_PRESERVED_IMAGE_UNCHANGED\n'
    exit 0
  fi
  attempt=$((attempt+1))
  /bin/sleep 1
done
fail DEV_HEALTH_NOT_CONFIRMED
