# T021 / AC-010-07 — preparación bloqueada antes de Open (2026-12-12 UTC)

El helper del intento 03 pasó `node --check` y fue ajustado para reutilizar el servicio Angular real (`screenRegistrationApi.confirm(snapshot)`), capturar las rutas sin sensibilidad a mayúsculas y resolver Cancel/STATUS mediante el mismo servicio. No se modificó el runner.

Preflight SQL DEV y baseline exacto PASS. `runLocalQaCase` abrió el formulario/login con HTTP 200, pero A-CHAT quedó `PROTECTED_ROUTE_NOT_REACHED` y el navegador permaneció en `/login`. El guard detuvo el caso antes de Open. No hubo Open, captura, Confirm/replay, Cancel, SQL de negocio ni fixture persistido; no se necesitó cleanup. No se reintentará dentro de este encargo.

AC-010-07 sigue `NOT_RUN` para replay autenticado. El resultado 401 del intento 02 tampoco prueba idempotencia, porque esa llamada manual omitió el interceptor. El intento 01 conserva estado/cleanup desconocidos y no fue consultado ni tocado.

**Evidencia:** `result.json`, login HTTP 200 pero ruta protegida no alcanzada; `helperSha256` adjunto. Solo proyección saneada, sin secretos ni GUID completos.
