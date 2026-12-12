# T025 — gate estático antes de la ejecución autorizada

**Fecha/zona:** 2026-12-10, America/Mexico_City. **Estado:** `BLOCKED_BEFORE_PREFLIGHT`; runner no ejecutado en este despacho.

## Hallazgos

1. El runbook de login/QA exige el `secret-reader.mjs` para resolver SECRET sin leer/copiar el archivo directamente. El runner `T025-confirm-cancel-race-run.ps1` (SHA-256 `FAFBA473110A0A855A61CF22C5ADF1E4F3C27203BBC92920FA7729AAFBBDE3C9`) usa `Get-Content -LiteralPath $secretFile` en la línea 51 para recorrer `.secrets/Credenciales.env`, extrae `password` y lo conserva en `$secretValues`; línea 57 lo asigna a `SQLCMDPASSWORD`. Aunque luego invoca `secret-reader.mjs` para el alias A-CHAT, esa lectura posterior no corrige el acceso directo previo a la credencial DB.
2. La ejecución reemplazaría evidencia T025 de intentos anteriores: `Start-SqlBackground` elimina stdout/stderr destino en línea 26; reset y summary usan `Set-Content` en líneas 144 y 159. Antes de ejecutar existen los ocho destinos `T025-confirm-cancel-{barrier-output,barrier-error,confirm-output,confirm-error,cancel-output,cancel-error,reset-output,race-summary}.txt` en la carpeta de evidencia compartida.

## Resultado

La orden no se ejecutó: no hubo SQL preflight, lookup, setup, barrier, workers, Confirm, Cancel ni cleanup. No se leyó `.secrets/Credenciales.env`; no hubo cambios a runner/SQL/evidencia de resultados previa. La carrera autorizada queda `BLOCKED_BEFORE_PREFLIGHT` por lectura de SECRET no conforme y destino de salidas sobrescribible. La acción para reanudar es un despacho que permita primero corregir el runner de caso para usar el secret-reader aprobado con `SQLCMDPASSWORD` solo en el entorno del proceso `sqlcmd`, y dirigir recibos/logs a un subdirectorio exclusivo; no se hizo esa corrección en este turno, dado que la orden prohibió editar el runner.

## Evidencia de archivos

- Runner: `evidence/T025-confirm-cancel-race-run.ps1`, SHA-256 `FAFBA473110A0A855A61CF22C5ADF1E4F3C27203BBC92920FA7729AAFBBDE3C9`.
- Setup SQL versionado sin cambios: SHA-256 `5CE36AF9CBAAC2F6CAF95E286E1A7D14207079CC38907A8F52E0AED49A231A93`.
- Verify/reset SQL versionado sin cambios: SHA-256 `FE9F0D3E7CAC25EC98E7F3706FD6CDA439AC242F7E3D1B60F87E916BE98D378E`.
- Outputs anteriores existentes: barrier output/error; confirm output/error; cancel output/error; reset output; race summary (8 archivos). Se dejaron intactos.
