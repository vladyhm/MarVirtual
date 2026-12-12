# T016 — recuperación A-CHAT tras preflight oficial 200

**Estado:** `BLOCKED_BEFORE_AUTH`; fixture/SQL/rutas Application `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Única recuperación

El Coordinator observó que el preflight oficial inmediato anterior a este despacho devolvió `FORM_HTTP=200 FORM_VISIBLE=true`. Se ejecutó una única recuperación con el runner ya instrumentado y A-CHAT.

Salida saneada: `SESSION_BLOCKED`; `stage=open-form`; `formHttpStatus=null`; `localPath=null`; `usernameVisible=null`; `passwordVisible=null`; `passwordTypeIsPassword=null`; `failureCode=NAVIGATION_FAILED`; `loginStatus=null`; `authentication=NOT_VERIFIED`; `browserClosed=true`. La navegación volvió a fallar antes de una respuesta; no se alcanzaron selectores, lectura de identidad, submit ni callback. No se ejecutó SQL/fixture/endpoints y no hubo retry.

La lectura de preflight y este intento son observaciones separadas; no se atribuye el error a una causa no observable. No Open/Cancel/Guardar, solicitudes extra, smoke, QA, deploy, commit/push.

## Hashes

- Wrapper `local-executor.mjs`: `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`.
- Helper `login-dev.mjs`: `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B`.
- Runner `T016-HTTP-application-run-20261210.mjs`: `00E811D0FE83C8D17555C7506B30FF7EEA97A5D88B918A208926A7D24C2D57EA`.
- Wrapper SQL setup/reset preparado (no ejecutado): `4B02815394ECFF535D15ABA2D8AC9EEDFB93BA9D072CAF8E07FDD31E95641568`; SQL setup `CE4F343A3BB573E93B51B2F4DBAC97F3928E0DB1D0708FE94CEE95A1F3A7FC37`; SQL reset `1A31712B3803B1144672CA3532140A12A06F616D0F3F0EEE7C1194E949D40F02`.
