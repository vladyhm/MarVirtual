# T019 / AC-010-04 — Aplicaciones inactivas y selector (2026-12-12 UTC)

Acuse e inicio registrados. Preflight SQL DEV oficial PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). La lectura mínima encontró **0 Aplicaciones inactivas**. No había fixture compatible para verificar su exclusión del selector, así que autenticación y llamada al selector quedaron NOT_RUN; no se abrió sesión de negocio, no se llamó `/chat` y no hubo escritura ni cambios de datos.

Resultado: `NOT_RUN_NO_INACTIVE_APPLICATION_FIXTURE`. Este subcriterio no demuestra comportamiento del selector frente a una Aplicación inactiva; se reanuda si existe una inactiva de prueba ya disponible, sin crear ni modificar Aplicaciones para este caso.

Evidencia: `result.json`, preflight PASS, conteo inactivo 0; el recibo no incluye IDs, códigos ni nombres.
