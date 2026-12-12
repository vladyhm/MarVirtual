# T019 / AC-010-05 — Código vacío y subcasos no persistentes

Fecha: 2026-12-11 (America/Mexico_City). Ejecución única por `runLocalQaCase`/A-CHAT, Chromium 159.0.8154.6, desktop 1440×900. Preflight SQL antes del caso y antes del postcheck: `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.

## Resultados focales

- Open HTTP 200; creación con `creationRequestId` nuevo. Selector HINEBA tuvo un match exacto entre dos resultados; se seleccionó la Aplicación y el paso avanzó a Código.
- Código vacío: al dejar el campo vacío, el botón de envío permaneció deshabilitado, la Aplicación seleccionada siguió visible y no se emitió `Capture` adicional (0 requests). No apareció mensaje de error separado; permaneció el prompt `¿Cuál es el código de la pantalla?`. Esto acredita el guard de UI; la validación server-side de un valor vacío queda `NOT_RUN`, porque no se envió ese valor al API.
- Unicode: Código `Ñandú-84d95165`, Ruta `/qa/t019/ñandú/a3c9e392` y Título `Pantalla Ñandú` avanzaron y aparecieron en el resumen.
- Desde REVIEW se corrigió Ruta a `/qa/t019/ñandú/a3c9e392-v2`; el resumen volvió a REVIEW y conservó Aplicación, Código, Título y Orden omitido. No se confirmó ni guardó.
- Cancel una vez: HTTP 200, estado `CANCELLED`, OperationId coincidente. Postcheck exacto `PASS_FOCAL`: una operación cancelada, `ResultScreenId=NULL`, cero Screen, cero conversación temporal y cero mensajes temporales.

Sin `/chat` de negocio; `confirm/save` requests=0. Código vacío obtiene `PASS_FOCAL` para el bloqueo preventivo de UI; AC-010-05/T019 general permanece `PARTIAL`: validación server-side vacía no ejecutada, defaults persistidos no comprobados (sin Guardar), identidad/test independiente pendiente. No se repitieron límites, selector sin resultados/ambiguo ni REVIEW base ya acreditados.

## Evidencia

- Resultado saneado `code-empty-and-unverified-result.json` SHA-256 `A694BF175349084339013AA88A0101F6658AF56273D0F712D73A713457885ACD`.
- Script específico `run-code-empty-and-pending-ui.mjs` SHA-256 `0229DC3BF4F84FA2BA28023ACD63483E3B1ED4ECD83FBF52B8B1B73EC3997F0D`.
- Captura campo vacío `code-empty-visible-1440x900.png` SHA-256 `14C90D70FB7E5974720F2BC9008AD2471189A1EB5FA3D38CD6E080A66612359D`.
- Captura resumen Unicode antes de corrección `unicode-review-before-edit-1440x900.png` SHA-256 `EE25E0EBDBFF0154CD8F26F0157C021F8D43071D30109E698BC09916CEB0A0F3`.
- Captura resumen tras corregir Ruta `unicode-review-after-edit-1440x900.png` SHA-256 `93173CE3E269A86BEC1A4E044C7B984751094685E6F74093CE0BE7425B1297F8`.