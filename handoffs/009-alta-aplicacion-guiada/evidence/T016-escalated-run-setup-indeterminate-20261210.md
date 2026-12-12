# T016-HTTP — ejecución elevada y setup indeterminado

**Estado:** sesión/capability PASS implícito; setup fixture `INDETERMINATE`; View/Capture/Confirm/Reset `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Ejecución

Se invocó una sola vez el runner focal existente mediante `exec_command` con `sandbox_permissions=require_escalated`. Justificación registrada: QA DEV localhost:4200 y proxy API de SPEC009; sin secretos en argumentos. El resultado fue:

`{"state":"FIXTURE_SETUP_BLOCKED","setup":{"state":"FAILED","stage":"setup","code":"SANITIZED_FAILURE"}}`

El callback solo llega a setup tras autenticación A-CHAT y tras verificar los booleanos del componente/servicios; por ello la sesión y capability gate pasaron, aunque no se registró un status numérico de login. El wrapper PowerShell devolvió fallo genérico y no permite distinguir si ocurrió en lector/credencial, sqlcmd, setup SQL o al interpretar el resultado. En consecuencia, no se puede afirmar si el fixture se creó o si el script alcanzó su CATCH de limpieza; estado del fixture/reset queda indeterminado. No se llamó ninguna ruta de negocio ni se ejecutó el reset por separado. No reintento.

No se imprimió ni registró el valor del secreto. Sin embargo, la revisión del wrapper reveló que lee `SQLCMDPASSWORD` directamente con `Get-Content` sobre `.secrets/Credenciales.env`, fuera del mecanismo Secret-reader aprobado; se documenta como incumplimiento y no debe repetirse. La salida no prueba en qué instrucción se produjo el fallo. El fixture puede existir y su cleanup está `INDETERMINATE`; no se afirma que quede limpio. El lookup de estado/cleanup requiere una vía Secret-reader aprobada antes de cualquier SQL posterior.

El reset preparado incluye `DELETE FROM security.Applications WHERE Code=@Code`; no se ejecutó. El Coordinator determinó que ese DELETE es innecesario y representa riesgo de reset; debe retirarse antes de un uso futuro del reset. No se ejecutó ninguna ruta API ni el reset independiente.

## Hashes

- Wrapper oficial `local-executor.mjs`: `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`.
- Helper `login-dev.mjs`: `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B`.
- Runner Node: `00E811D0FE83C8D17555C7506B30FF7EEA97A5D88B918A208926A7D24C2D57EA`.
- Wrapper SQL: `4B02815394ECFF535D15ABA2D8AC9EEDFB93BA9D072CAF8E07FDD31E95641568`.
- SQL setup/reset: `CE4F343A3BB573E93B51B2F4DBAC97F3928E0DB1D0708FE94CEE95A1F3A7FC37` / `1A31712B3803B1144672CA3532140A12A06F616D0F3F0EEE7C1194E949D40F02`.

Sin reintento, llamadas View/Capture/Confirm, Open/Cancel/Guardar, smoke, QA Tester, deploy, commit o push.
