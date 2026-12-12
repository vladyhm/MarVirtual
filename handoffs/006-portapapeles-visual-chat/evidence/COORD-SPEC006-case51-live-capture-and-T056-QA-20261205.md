# Coordinación SPEC006: reproducción caso51 y retest T056

**Fecha/zona:** 2026-12-05 10:35 · America/Mexico_City.

## Caso51

Development revisó `DEV-Chat68-case51-log-correlation-20261205.md` y el código/configuración de logs. El retest fix12 está acotado a `01:46:04.144Z–01:46:26.803Z`, respondió HTTP 503, `Foundry=0`, pero no guardó body ni requestId. Los dos filtros del PO dieron `SIN_COINCIDENCIAS`. El catch SQL del chat registra el marcador conocido y código SQL; `ErrorLogsRepository` no está conectado al chat, y `Microsoft.AspNetCore` está en Warning, por lo que request start/finish no es fuente alternativa. Causa no demostrada; no se hizo parche.

La acción mínima pendiente es una reproducción sintética única en Angular DEV coordinada con captura local en vivo del contenedor. El PO devuelve únicamente excepción/tipo y código más status; si no existe evento de aplicación, `SIN_EVENTO_DE_APLICACION` más status. No compartir logs completos, cuerpo, tokens, nombres, correos ni PII. Caso52 permanece bloqueado hasta que caso51 produzca una referencia DEVICE sintética seleccionable.

## T056 / Tester

Tester ejecutó el preflight propio en Angular; login/ruta pasaron. El catálogo directo devolvió dos aplicaciones sintéticas con Foundry=0. En la consulta typo observó HTTP 200, ROLE_USER/results, una llamada, retry `ACCEPTED`, un resultado y REVANNCHA sin marcador HINEBA. El probe inicial reporta cero usuarios/email en el DTO observado, así que el resultado esperado no queda acreditado. Tester está afinando el probe estructural; no se declara PASS ni se repite la llamada al agente salvo necesidad del probe y con contador controlado. La asignación sobre fix20 y luego casos base sigue activa conforme a la autorización PO; se preservan T072/T073 y los dictámenes históricos por SHA.

T056 mantiene `PASS_SMOKE_ONLY` para Development y espera dictamen independiente. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. Snapshot previo: `snapshots/CURRENT_TASK-v145.md`, SHA-256 `165FB1A0E9EA2F74CB9B1AF5EBA16407221707EDC0DCD19195274627ED56563F`.
