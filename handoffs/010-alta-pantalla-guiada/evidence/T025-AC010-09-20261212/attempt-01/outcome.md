# T025 / AC-010-09 — Code duplicado en la misma Aplicación

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Resultado:** `PASS_FOCAL` de Development para el conflicto por Code duplicado en la misma Aplicación.

El preflight SQL fresco pasó (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). Baseline exacto confirmó HINEBA activa única; la Screen retenida por PO-010-004 seguía siendo la única para ese Code (Id 1064), sin RoleScreens; la Route nueva no tenía Screen ni operación. La prueba usó A-CHAT y `runLocalQaCase` con Chromium 159.0.8154.6. La identidad de la imagen API no fue observada.

Se abrió una operación temporal, se seleccionó explícitamente HINEBA y se capturó el Code retenido junto con Route, Title y SortOrder sintéticos nuevos. Confirm se envió una sola vez. Respondió HTTP 409 `CODE_ALREADY_EXISTS`, campo `code`, con snapshot `PENDING` coincidente; la propuesta/revisión permaneció visible y el mensaje explicó que el código ya existe. Confirm no se reportó como guardado.

Cancel único respondió HTTP 200 `CANCELLED`, OperationId coincidente y `ResultScreenId=NULL`. Postcheck SQL exacto PASS: operación propia cancelada=1; Screen retenida exacta=1; total de Screen para el Code=1; Screen para la Route nueva=0; RoleScreens=0; conversación/mensajes propios=0. Los IDs completos se mantuvieron en memoria hasta el postcheck; el recibo conserva solo fragmentos.

Esta prueba acredita solo el duplicado dentro de la misma Aplicación. No prueba Code repetido en otra Aplicación, política negativa/alcance, ni QA independiente.

## Artefactos

- Helper adaptado del patrón T014 con `runLocalQaCase`, preflight/baseline, Cancel y postcheck correlacionados: SHA-256 `A0F147FEAC2A1BB60304A44CB854B9CC73FB0D8EBB4012229A9CD180B9AFF682`.
- Recibo `result.json`: SHA-256 `0A862E354D8A75C967E7CD48F4DEC8136F50DBFDB0A3B00FE752ABACF02D8264`.
- El primer lanzamiento del helper no llegó a preflight (import relativo incorrecto); se corrigió la ruta local, `node --check` pasó y la corrida efectiva única terminó con el resultado anterior. No hubo API/SQL antes del preflight.
