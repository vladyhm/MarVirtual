# Identidad Environment ausente en runtime recreado

Fecha/zona: 2026-12-03 · America/Mexico_City. Fuente: salida aportada por el PO desde Terminal Mac, `docker exec mantarraya-dev sh -c ...`.

```text
AZURE_TENANT_ID=AUSENTE
AZURE_CLIENT_ID=AUSENTE
AZURE_CLIENT_SECRET=AUSENTE
```

La comprobación usa `printenv` dentro de `test -n` y publica solo presencia, nunca valores. Confirma que el entorno actual no puede usar el mecanismo EnvironmentCredential app que pasó T052. No comprueba los otros mecanismos/recursos, el contenido de `.env.dev`, la forma exacta de la ejecución anterior ni RBAC. No afirma que la identidad de Entra haya sido eliminada. Es compatible con el smoke r3 token60s→504 y contadorResponses0. T052 anterior PASS se conserva; la habilitación integrada T055/T056 permanece pendiente.

## Entrega correctiva concreta

Preparada `../tools/T052/Configure-Entra-Dev-Mac.sh`, SHA-256 `0A73E5480F7AF2FA417C58F97728AFFD71BDB00243DB1EA97C807C0A8D8088BC`. No ejecutada en Mac; source revisado por Development y sintaxis shell `bash -n` exit0. Revisión corrigió uso de `--pull never` y añadió comprobación previa de que el tag Compose resuelve a la imagen activa. No se modificó API ni la Mac al preparar el script.

La utilidad solicita por `/dev/tty`, sin eco, los tres valores de la identidad ya probada en T052. No los solicita por chat ni como argumentos y desactiva tracing. Guarda un archivo local privado `~/.config/mantarraya-dev/faro-agent.env` (directorio700/archivo600); crea un `~/Mantarraya-Unificado-DEV/compose.override.yaml` sin secretos que agrega solo ese `env_file` raw al servicio y elimina posibles entradas Azure heredadas vacías mediante `!reset null`. No sobrescribe un override o archivo de identidad preexistente. Si detecta `COMPOSE_FILE` o Compose<2.30 se detiene antes de pedir valores; no instala nada.

Antes de aplicar valida proyecto, servicio activo, misma imagen y configuración Compose (`config -q`, sin renderizar secretos). Recrea únicamente `mantarraya-dev` con `--no-build --pull never --no-deps --force-recreate`. No reinicia Docker, SQL, SSH o túnel; no cambia la imagen ni agentes/modelos/RBAC. Comprueba misma imagen, Swagger y presencia de las tres variables después de aplicar. Un éxito de configuración no sustituye la prueba real de adquisición de token ni QA.

El override usa el nombre automático que el runbook `docker compose` ya carga por defecto, de modo que la configuración se aplica también en futuras recreaciones normales. No se edita `.env.dev` ni se copia su contenido. Los dos archivos nuevos quedan únicamente en Mac, fuera del repositorio y paquetes del API. Si Compose ya usa otro override, se devuelve `REVIEW_EXISTING_COMPOSE_OVERRIDE` sin tocarlo; se debe revisar cómo integrar la identidad con esa configuración antes de aplicar.

## Ejecución y salida a devolver

Copiar `Configure-Entra-Dev-Mac.sh` a Descargas de Mac y ejecutar:

```sh
/bin/sh "$HOME/Downloads/Configure-Entra-Dev-Mac.sh"
```

Ingresar únicamente allí tenant ID, client ID y **valor** de client secret de la app que pasó T052 (no el ID del secreto ni la API key del modelo). Si ya no se dispone de la credencial por canal seguro, detenerse: no crear otra app ni enviar el valor por chat. No se requiere crear una identidad ni ampliar permisos a partir de estas tres líneas.

Devolver únicamente las tres líneas `CONFIGURADA` y `T052_CONFIG=PERSISTENT_RUNTIME_CONFIGURED_IMAGE_UNCHANGED`, o el código de bloqueo `T052_CONFIG=...`. Si config-q falla, el archivo privado se conserva para revisión local, sin activar el override; si la recreación falla, se conservan ambos para diagnóstico sin borrar credenciales o ejecutar reversiones opacas.

Después Coordinator/Development repite smoke del candidato r3; tras PASS, Tester completa ramas integradas T056. No se promueve READY_FOR_QA/QA_PASSED/cierre ahora.

Fuentes: [override automático Compose](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/), [reset de variables heredadas](https://docs.docker.com/reference/compose-file/merge/), [env_file raw](https://docs.docker.com/reference/compose-file/container-spec/).
