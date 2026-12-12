# T019 / AC-010-05 — prueba por interfaz real, attempt-16

- Preflight SQL y baseline exactos PASS; A-CHAT login 200, `HISTORY_ALLOWED`, `/administracion-accesos`.
- Se usó exclusivamente la interfaz visible, sin `window.ng` ni invocación directa de servicios. Open, selector, Application, Code y Captures se enviaron por los controles UI. La solicitud del selector no fue a `/chat`; contador `/chat`=0.
- Ruta sintética de patrón T014, longitud 51: Capture UI HTTP200, revisión 3→4, estado PENDING y paso TITLE_OPTIONAL. En contraste, los helpers que llamaban directamente al servicio desde DevTools habían registrado 400 para rutas de ese formato; la interfaz real sí avanzó. No se atribuye causa interna del desajuste entre métodos.
- Título121 (121 caracteres) y Orden no entero fueron rechazados por validación local de UI; no generaron requests de negocio para esos valores. Título120 fue aceptado por Capture HTTP200 y llevó a SORT_ORDER_OPTIONAL. Orden entero `42` fue aceptado por Capture HTTP200 y llevó a REVIEW.
- No hubo Confirm ni Guardar. Cancel UI HTTP200/CANCELLED, correlación exacta y ResultScreenId null; postcheck `POSTCHECK|1|1|0|0|0|0` PASS. Archivo privado de correlación eliminado.
- Resultado `PASS_FOCAL_ROUTE_TITLE_SORT_UI`, limitado a interacción UI y valores aceptados. Título121/Sort inválido no prueban validación del servidor; siguen NOT_RUN en la capa API. La identidad del runtime sigue `NOT_OBSERVED`.

## Hashes

- `run-route-ui.mjs` SHA-256 `2D7959AA4AD27EDF012F295F5662F62019542AC79B60DA376D3E6E1141D33E0B`.
- `result.json` SHA-256 `C85502AECE2B2DF3AC14086C258241A87C204326A9FCD7B3406925AB7ACDA546`.
