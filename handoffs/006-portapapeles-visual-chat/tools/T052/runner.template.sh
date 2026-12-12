#!/bin/sh
# T052: ejecutable .NET 8 independiente, empaquetado sin configuración ni secretos.
set -eu
umask 077
docker=/Applications/Docker.app/Contents/Resources/bin/docker
container=mantarraya-dev
fail() { printf '{"prueba":"T052","resultado":"RUNNER_ERROR","detalle":"%s"}\n' "$1"; exit 2; }
[ -x "$docker" ] || fail 'Docker CLI existente no localizado.'
[ "$("$docker" inspect --format '{{.State.Running}}' "$container" 2>/dev/null)" = true ] || fail 'mantarraya-dev no está ejecutándose.'
[ "$("$docker" inspect --format '{{index .Config.Labels "com.docker.compose.service"}}' "$container" 2>/dev/null)" = mantarraya-dev ] || fail 'El servicio no corresponde a Mantarraya DEV.'
host_tmp=$(/usr/bin/mktemp -d /tmp/faro-t052.XXXXXXXX) || fail 'No se creó temporal local.'
container_tmp=''
cleanup() {
  if [ -n "$container_tmp" ]; then
    "$docker" exec "$container" sh -c 'case "$1" in /tmp/faro-t052.*) rm -rf -- "$1";; esac' sh "$container_tmp" >/dev/null 2>&1 || :
  fi
  case "$host_tmp" in /tmp/faro-t052.*) /bin/rm -rf -- "$host_tmp";; esac
}
trap cleanup EXIT
trap 'exit 130' INT TERM HUP
/usr/bin/awk 'p {print} /^__T052_PAYLOAD__$/ {p=1}' "$0" | /usr/bin/base64 -D > "$host_tmp/payload.tar.gz" || fail 'No se decodificó el ejecutable.'
[ "$(/usr/bin/shasum -a 256 "$host_tmp/payload.tar.gz" | /usr/bin/awk '{print $1}')" = '@PAYLOAD_SHA@' ] || fail 'El hash de la utilidad no coincide.'
/usr/bin/tar -xzf "$host_tmp/payload.tar.gz" -C "$host_tmp" || fail 'No se extrajo el ejecutable.'
container_tmp=$("$docker" exec "$container" sh -c 'umask 077; mktemp -d /tmp/faro-t052.XXXXXXXX' 2>/dev/null) || fail 'No se creó temporal en contenedor.'
case "$container_tmp" in /tmp/faro-t052.*) ;; *) fail 'Ruta temporal inválida.';; esac
"$docker" exec -i "$container" tar --no-same-owner --no-same-permissions -xzf - -C "$container_tmp" --strip-components=1 < "$host_tmp/payload.tar.gz" || fail 'No se pudo extraer la prueba en el contenedor.'
endpoint='https://marvi-mno3bsdf-eastus2.services.ai.azure.com/api/projects/marvi-mno3bsdf-eastus2-project'
if [ -r /dev/tty ]; then
  printf 'URL del proyecto Foundry o Responses del agente (Enter para usar el proyecto confirmado): ' >/dev/tty
  endpoint_input=''
  IFS= read -r endpoint_input </dev/tty || :
  [ -z "$endpoint_input" ] || endpoint="$endpoint_input"
fi
set +e
"$docker" exec "$container" dotnet "$container_tmp/T052.dll" "$endpoint" 2>"$host_tmp/runtime.err"
result=$?
set -e
if [ "$result" -ne 0 ] && [ -s "$host_tmp/runtime.err" ]; then
  printf '{"prueba":"T052","resultado":"RUNTIME_ERROR","detalle":"Revisar disponibilidad de .NET 8 en contenedor; stderr omitido."}\n'
fi
exit "$result"
__T052_PAYLOAD__
