# T056 — Estado del runtime Mantarraya DEV

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Developer. **Acción ejecutada:** únicamente `Mantarraya-Dev.ps1 -Accion Estado`.

## Resultado observable

- El runbook detectó el túnel hacia la Mac DEV (`192.168.3.189`) y terminó con código 0.
- Salida: `Mantarraya DEV: Swagger responde en la Mac`.
- La acción `Estado` no devuelve SHA de paquete, tag de imagen, digest de manifest ni versión de la API. Por tanto, **esta comprobación por sí sola no identifica la candidata activa**.
- Último deploy con identidad documentada en DEV_REPORT/evidencia: fix13/case48, paquete SHA-256 `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`, tag `mantarraya-dev:rel-7c520f14aa64f383f0ac5490c1fa13a9057c439273a2cc75c4cb5c6571cc0c3e`, manifest de Enviar `sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615`. Desde ese registro Development no ejecutó Enviar; la candidata pin5 sólo fue preparada y el runbook dijo que la API activa no cambió. La identidad fix13 es por ello el último estado de despliegue documentado, no una medición de digest hecha por `Estado` hoy.
- El paquete pin5 preparado continúa en staging y no se activó. No se reinició el servicio ni se cambió configuración.

## Alcance ejecutado y límite

No se ejecutó `Enviar`, `Traer`, una llamada de aplicación, Docker ni reinicio. Para confirmar digest runtime actual hace falta una vía de verificación soportada que exponga la identidad de imagen activa; `Estado` no la expone. No infiero el digest actual sólo de que Swagger responde.

**Snapshot previo de DEV_REPORT:** `evidence/snapshots/DEV_REPORT-before-T056-Estado-20261204.md`, SHA-256 `751352A52D157AA08D66DC7C4B5A9EFEAD7835A3275F385687235BC2B3155E69`.
