# Corrección del helper de expiración natural — SPEC 007

**Fecha/zona:** 2026-12-08, America/Mexico_City  
**Estado:** helper corregido y autoprueba sintética PASS; ninguna repetición remota ejecutada.

## Primer intento conservado

La evidencia original permanece sin cambios en `TEST-natural-expiry-20261208/result.json`, SHA-256 `C293CAAA377AC430A35B6181109ACE87519C3C1EC15DCF17EB07BC9FAE086A54`. Reporta `MethodException`; login, `/my-screens` y logout fueron HTTP 200. `ExpiryGateStatus` y `ConfirmStatus` son null, `ConfirmCalls=0`, y no hubo DML ni BEGIN/UPDATE. La propuesta READY, revisión 2, y el conteo de candidata cero pasaron antes del fallo.

La revisión estática localizó la excepción en la resta del bucle de espera: `$due` era `DateTime`, mientras que `DateTimeOffset.UtcNow` era `DateTimeOffset`; la comparación inicial convertía, pero la resta dentro del bucle no tenía operandos de la misma clase. El primer fallo se conserva; su evidencia no se sustituyó.

## Corrección y autoprueba

`Invoke-Spec007NaturalJwtExpiry.ps1` ahora mantiene `exp`, `due` y el reloj en `DateTimeOffset` de extremo a extremo. El `datetime2` del resultado SQL se interpreta explícitamente como UTC antes de compararlo con la fecha límite. La compuerta aún exige que la operación esté READY y no expirada antes de esperar, antes de la verificación 401 y justo antes del único CONFIRM. El flag `EightTableFingerprintsUnchanged` solo puede activarse después de cotejar fingerprints antes/después.

El modo `SyntheticSelfTest` ahora ejercita la misma resta de fechas, calcula el mismo intervalo de pausa en milisegundos y convierte un `DateTime` SQL sintético sin abrir conexión. Se ejecutó:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NaturalJwtExpiry.ps1 -Mode SyntheticSelfTest
```

Resultado: `PASS`, Windows PowerShell 5.1.26100.9818; `SecretRead=false`, `ApiCalled=false`, `SqlOpened=false`, `WaitPerformed=false`, `ConfirmSent=false`; `DateTimeOffsetWaitArithmetic=PASS` y `SqlDateTimeUtcInterpretation=PASS`.

SHA-256 del helper corregido: `E486080AABE65A1CC55E55F91C6FA68157AED84F704C1D7242BA3C16FAA44F8D`.

No se ejecutó el modo `NaturalExpiry`, login, HTTP/API, conexión SQL, espera real o CONFIRM. El intento siguiente requiere que Root termine el reset del run anterior y publique un target nuevo, más GO operativo. La fecha/hora `exp + 300s skew + 30s buffer`, las guardas READY, el endpoint de expiración y las postcondiciones se mantienen como estaban.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Limpiar/reiniciar el fixture fallido y autorizar otro intento | Coordinator | No se creó compañía; CONFIRM no se llamó; el JWT ya se cerró con logout HTTP 200 | Crear fixture/target nuevo después del reset confirmado y entregar GO para una sola ejecución del helper corregido |
| Ejecutar autoprueba natural en nueva ventana | Developer | Helper corregido; la primera evidencia fallida permanece | Ejecutar una vez con target nuevo; detenerse sin CONFIRM si falla el gate expirado o READY ya caducó |
