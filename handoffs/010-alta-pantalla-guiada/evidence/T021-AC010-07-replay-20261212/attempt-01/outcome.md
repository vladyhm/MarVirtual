# T021 / AC-010-07 — primer intento detenido antes de Capture (2026-12-12 UTC)

Preflight SQL DEV y baseline exacto pasaron. `runLocalQaCase` autenticó A-CHAT; Open respondió HTTP 200. El helper falló al correlacionar el request porque comparó la ruta observada en minúsculas contra el path esperado con casing mixto. No llegó a selección, Capture, Confirm ni replay.

El recibo local de este intento conserva solo estado/fixture sintético parcial, el HTTP 200 y la categoría `OPEN_CORRELATION_INVALID`; no contiene GUID completos ni request body. Por instrucción de seguridad, no hice una lectura SQL de búsqueda por Code/Route, no envié Cancel y no abrí otro flujo. La operación temporal puede haber quedado pendiente; su estado exacto y cleanup no están verificados. AC-010-07 queda `BLOCKED_AFTER_OPEN`, no PASS. Se necesita un correlador íntegro local del mismo Open o una autorización explícita para una recuperación exacta por filtro limitado antes de cualquier limpieza o nuevo intento.

No se simularon pérdida de respuesta ni timeout. No se ejecutó primera Confirm ni replay. No hubo otras escrituras/requests de negocio aparte del Open observado.

**Evidencia:** `result.json` registra `OPEN_CORRELATION_INVALID`; helper `run-confirm-replay.mjs` contiene el defecto de comparación de casing. No se alteró el recibo del intento.
