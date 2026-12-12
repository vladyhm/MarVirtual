# AC-008-10 — runner r5 fail-closed

r5 conserva los artefactos r1–r4 sin cambios. Un evento API inesperado o abortado se registra con el sanitizador existente (método, ruta saneada y causa) y activa una compuerta de primera falla. Cada espera/interacción del flujo compite contra esa compuerta; al dispararse, el runner termina el caso antes de avanzar a la siguiente etapa. Hay una comprobación adicional inmediatamente antes de Guardar. No se amplía la allowlist: `POST /confirm` continúa interceptado y simulado localmente, nunca reenviado al backend.

La regresión offline modela `POST /api/rag-marvirtual/conversations/list` con `NOT_ALLOWLISTED` mientras un paso está pendiente; confirma que el paso no continúa y que no hay clic de Guardar. Otra prueba comprueba la finalización normal sin eventos bloqueados. Estas pruebas ejercitan la compuerta, no Angular ni el backend.

Este runner no se ejecutó: no hubo navegador, SECRET, HTTP, login, DEV, SQL, clic funcional ni QA. r5 queda para revisión/handoff independiente.
