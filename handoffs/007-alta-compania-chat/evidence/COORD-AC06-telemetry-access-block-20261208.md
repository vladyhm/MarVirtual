# Bloqueo de correlación de telemetría — AC06 A-SIN-CHAT

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable:** Coordinator. **Alcance:** determinar si la telemetría autorizada accesible identifica cuál operación quedó pendiente en el intento original de login A-SIN-CHAT, sin repetir login ni realizar solicitudes HTTP.

## Resultado

No fue posible correlacionar el intento original ni la consulta posterior a `my-screens`: no se obtuvo un estado, duración ni correlation ID del POST/login o de `my-screens`. La UI conserva `/login` y «Validando…», pero ese estado también puede cubrir la navegación y guard; no determina cuál llamada sigue pendiente.

## Fuente autorizada inspeccionada

- `C:/Users/vlady/Mantarraya-Dev-Acceso/LEEME-CODEX.md` define `Mantarraya-Dev.ps1 -Accion Estado` como chequeo de Swagger, y contempla `Traer`, `Empacar`, `Preparar` y `Enviar` con sus restricciones.
- El wrapper SSH restringido `C:/Users/vlady/Mantarraya-Dev-Acceso/mantarraya-dev-ssh.sh` permite `status`, `pull`, `stage` y `deploy`; las demás órdenes terminan con **`Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV`**. No expone `docker logs`, logs HTTP ni trazas de requests. No se cambió ni eludió ese wrapper.
- En el proyecto no se encontró handoff vigente que documente un lector de telemetría para el POST original. El acuse Developer de fuentes confirma que su revisión no inspeccionó red, sesión ni ejecución backend.

## Datos confirmados y límites

Los dos GET sin credenciales hechos previamente a la ruta de login devolvieron 405 por el proxy y directamente al listener. Son respuestas GET, no trazas del POST original y no determinan si el API terminó login o si el guard completó `my-screens`. No se repitió ningún POST/GET para esta correlación. No se usó SECRET ni se leyeron cuerpos, cabeceras, cookies, usuario o tokens. No se cambiaron código, permisos, cuentas ni datos.

## Acción necesaria

Para cerrar la correlación, el custodio del DEV/Mac debe proporcionar un canal **ya autorizado de solo lectura** o un extracto saneado del intervalo del intento original (aprox. 2026-12-08 07:21 America/Mexico_City). El extracto debe filtrar solamente las rutas `POST /api/Auth/login` y `GET /api/Auth/my-screens`, y contener solo timestamp, status, duración y un identificador opaco de correlación. Debe excluir payload, identidad, cookies, token y headers de autorización. Alternativamente, quien administre el API puede devolver esos mismos cuatro metadatos observados. No se requiere credencial de cuenta QA ni cambiar permisos de Faro.

La fuente y acción pendiente se registran también en SDD-007-095. Snapshots previos a esa actualización: `snapshots/TEST_REPORT-pre-root-AC06-telemetry-block-20261208-073505.md` (SHA-256 `B64446ACDD9822EBB3B03288B359F8A6A38D8285B0BF3BEAEFB4E14E4A998FD6`) y `snapshots/CURRENT_TASK-pre-root-AC06-telemetry-block-20261208-073505.md` (SHA-256 `34802089D91629FA77B62E93A9B01905A24E95008C646E0498962B5C5CC1023A`).
