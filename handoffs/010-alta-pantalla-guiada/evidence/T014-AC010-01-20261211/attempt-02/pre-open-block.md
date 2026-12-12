# T014 / AC-010-01 — detenido por baseline antes de Open

Fecha: 2026-12-11 · America/Mexico_City. Developer acusó e inició la preparación de la única operación sintética autorizada.

El helper `run-t014-e2e-attempt-02.mjs` ejecutó el preflight SQL estándar y obtuvo `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`. Después, el baseline localizó una condición no satisfecha y el proceso registró `SYNTHETIC_BASELINE_FAILED`. El helper no preservó conteos del baseline, por lo que la causa específica queda indeterminada; no se atribuye a una colisión, Aplicación ni otra hipótesis.

La ejecución se detuvo antes de iniciar `runLocalQaCase`: no hubo login, Open, API, operación nueva, screenshot ni correladores. No se intentó otra consulta ni retry. La solicitud autorizada no avanzó porque el baseline obligatorio no pasó.

Estado: `BLOCKED_BEFORE_OPEN`; AC-010-01 sigue sin ejecutar en este intento. Para continuar se requiere autorización nueva para una lectura baseline exacta con salida saneada de los conteos, si el PO desea resolver la causa. No se repetirá el baseline dentro de este encargo.

Helper: `run-t014-e2e-attempt-02.mjs`, SHA-256 `1DACD13483CD8D4B7B3129F615DB0578D4E1F87FBE5BA2B7B00021A514B22827`.
Recibo: `result.json`, SHA-256 `250281E1FC146CF43B3D7439511E42550A24929800DFB821050E016146E72A98`.
