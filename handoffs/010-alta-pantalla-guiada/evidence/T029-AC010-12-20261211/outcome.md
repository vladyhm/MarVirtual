# T029 / AC-010-12 — resultado focal

**Fecha observada:** 2026-12-11 19:06:14Z (runLocalQaCase; UTC).  
**Entorno:** Angular local `http://localhost:4200`, API DEV por proxy, Chromium `159.0.8154.6`, viewport 1440×900.  
**Preflight SQL estándar:** `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0` antes de la sesión.

## Resultado

`runLocalQaCase` abrió una sesión A-CHAT y ejecutó una consulta ordinaria sintética. La respuesta `/chat` fue HTTP 200, la respuesta contenía un `conversationId` GUID y una respuesta no vacía; el DOM mostró un incremento de dos mensajes y el marcador aleatorio de la pregunta apareció una vez. El recibo conserva solo el estado/cantidad y el hash del transcript, no el texto ni el identificador.

El escenario se detuvo **antes de Open** porque la lista lateral de conversaciones cambió de 3 elementos a 0 tras la consulta (`HISTORY_LIST_DELTA_INVALID`). La causa no quedó establecida. La consulta añadió los dos mensajes observados a la conversación indicada por el `conversationId` de respuesta; no se revirtió ni borró. No se inició Pantallas, no se hizo Cancel ni postcheck, y no se afirma que el estado inicial guiado estuviera limpio. El caso AC-010-12 queda `PARTIAL/BLOCKED_BEFORE_OPEN`.

El campo `authentication` del JSON automático quedó `null` porque el escenario no lo copió al recibo. La ejecución del callback implica que `runLocalQaCase` superó su guarda de autenticación; el código común cierra la sesión propia en `finally`. El resultado no conserva un código HTTP de login para reportarlo aquí.

## Matriz de comprobación

| Comprobación | Resultado observado |
|---|---|
| Consulta ordinaria | `PASS_FOCAL`: HTTP 200, conversationId presente, respuesta no vacía, dos mensajes nuevos y marcador visible una vez |
| Preservación del historial | `PARTIAL`: 3 elementos antes, 0 después; el transcript tenía el marcador una vez, pero no se pudo acreditar la conservación/lista previa |
| Open/estado inicial limpio | `NOT_RUN`: guard previo detuvo el flujo |
| Cancel y postcheck de operación Screen | `NOT_RUN`: no hubo Open ni operación Screen |
| Confirm/Guardar o limpieza de la conversación ordinaria | No ejecutados; la conversación ordinaria no se borró |

## Evidencia y hashes

- Script específico: `run-t029-ac010-12.mjs`, SHA-256 `D25E41EC13618F6D02C3FF7E40531CBBA858E9E2D94EB6DAFB8FCFF518321B36`.
- Resultado automático sin editar: `result.json`, SHA-256 `263F8DFFEF0C5E86DA51C79693ABF6BC666BBFDE8A98E2921A1A07BD0877C6C7`.
- El recibo no incluye texto de pregunta/respuesta, GUID completo, secretos ni captura de la conversación.

