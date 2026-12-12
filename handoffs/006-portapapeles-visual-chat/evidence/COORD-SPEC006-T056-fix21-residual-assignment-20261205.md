# Reconciliación de matriz residual T056 — fix21

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

La candidata vigente es fix21, paquete SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`.

## Dictamen por criterio

- **Aclaración real:** PASS API fix21. HTTP 200, una llamada Foundry, `aclarar`, mensaje válido y no genérico, cero ítems.
- **Fuera de alcance real:** PASS API fix21. HTTP 200, una llamada Foundry, `fuera_de_alcance`, mensaje válido y no genérico, cero ítems.
- **No-match natural:** BLOCKED. La consulta sintética de operación desconocida obtuvo `aclarar`; no ejecutó retry y no prueba NO_MATCH.
- **Retry aceptado con cero filas:** FAIL. Una llamada Foundry produjo `reintentar`, el catálogo aceptó el retry y devolvió cero ítems, pero Faro mostró el mensaje genérico. La fuente fix21 deja `RagChatIntent.NoMatchText` sin asignar; el controlador no copia `RagChatAgentResponse.MensajeAlUsuario` a esa propiedad. Este incumplimiento se corrige dentro de Q020/T056, cuyo test-plan requiere mostrar el NoMatchText natural de Foundry tras confirmar cero filas.
- **Error/JSON/control de fallos:** Q020 classifier 17/17 y FaultHarness 5/5 PASS usando doubles. Esos resultados prueban contrato/fallos simulados; no sustituyen ramas Foundry reales, HTTP controller ni observación del usuario en Angular.
- **Operador no autorizado:** predicate sintético 2/2 PASS. Falta prueba end-to-end de HTTP auth pipeline que demuestre cero lecturas/calls al repositorio/SP. No se requiere cuenta nueva ni cambio de permisos. Requisito exacto de harness: TestServer aislado con autenticación in-memory de un principal sintético no autorizado, autorización real del controller y repositorio/SP spy/contador que permanezca en cero.

## Siguiente handoff

Developer recibe una sola corrección focal: copiar de forma segura `MensajeAlUsuario` a `NoMatchText` únicamente para el retry aceptado cuya consulta devuelve cero filas; no llamar de nuevo al agente ni ampliar consulta. Añadir regresión que pruebe mensaje natural visible, Foundry=1 máximo, retry aceptado, cero filas/no-SP y cero segunda llamada. En la misma revisión confirmar si existe el harness TestServer descrito; si no existe, informar que el guard end-to-end queda BLOCKED por necesitar ese harness sintético, sin tocar permisos ni producción. Correr build/regresiones, preparar y smoke candidato; no Enviar hasta que gates pasen. Si el smoke falla, rollback manual a fix21. Después, Tester ejecuta Angular sólo para ramas reales factibles (incluido cero filas/mensaje natural) y no repite TEST-006-061.

T056 permanece PARTIAL; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. Evidencia principal: residual matrix SHA `F87EC2D18DD3136E4C265AACA4FCB2F1E5874F700148635A9D2BEBA6AC326907`; ramas reales SHA `A6B774EB3A728623B0AB2E6F228F58FD15B441633D5DF57EA89B8C104DD0BE8F`; no-match probe SHA `4A5CBB5ACB91F877300DFE8DD59E849C5129100DFF709814A13D263371B6CA3E`.

Snapshot previo: `snapshots/CURRENT_TASK-v155.md`, SHA `B104DD5066EBA9AC6E8306B7ED588068CDCA2E15FFEF14043B9307DDC1B0E4BD`.
