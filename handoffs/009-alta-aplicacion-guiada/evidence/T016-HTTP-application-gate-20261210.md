# T016-HTTP — gate de sesión antes de fixture Application

**Estado:** `BLOCKED`; fixture, preflight SQL y endpoints Application `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Capability gate único

Se abrió una única sesión oficial `runLocalQaCase` con A-CHAT y allowlist: `POST /api/RAG-MarVirtual/conversations/list`, Application `view`, `capture`, `confirm`. El callback solo inspeccionaría ruta/componente/servicios; no generó requests.

Resultado allowlisted: `CAPABILITY_BLOCKED`, `stage=open-form`, `loginStatus=null`, auth `NOT_VERIFIED`, `browserClosed=true`. No se llegó a leer identidad, enviar login ni abrir Access Admin; el fallo ocurrió en navegación/carga/espera del formulario. Conforme al despacho, se detuvo antes del preflight SQL, fixture o endpoints de negocio. No se reintentó.

El PO comunicó que un preflight previo de otra ejecución devolvió HTTP 200/visible; este intento de sesión separado no alcanzó esa fase y no se repitió el GET. Los resultados no se fusionan: la capacidad de login/Angular en esta sesión sigue sin pasar.

## Límites y hashes

- Wrapper `tools/faro-qa-runner/src/local-executor.mjs`: SHA-256 `AC65C3663E4457646B8D34700350CCB0AA3EE31BF987D04D472585ED15AB610F`.
- Helper `tools/faro-qa-runner/src/login-dev.mjs`: SHA-256 `3813419924F39BC6EDDC050360FDEECFD635B38F7B4CD159574C747D2C1AF521`.
- Hash de esta evidencia y DEV_REPORT registrado en `DEV_REPORT.md`.

Sin SQL, fixture, rutas View/Capture/Confirm, Open/Cancel, Guardar, smoke, QA Tester, despliegue, commit ni push.
