# Decisiones y autorizaciones — SPEC 005

Registro append-only de decisiones del proceso SDD, no bitácora administrativa del producto.
Fuente: instrucciones expresas del Product Owner en el chat vigente.

| ID | Fecha/zona | Decisión / autorización verificable | Alcance y límite |
|---|---|---|---|
| PO-005-CLOSE-001 | 2026-12-02T17:43:20-06:00 · America/Mexico_City | El PO ordena «ya adelante con el CIERRE» después de informar que realizó T034/SC-013 y T043. Autoriza el cierre formal de SPEC 005 como excepción, sin requerir otra ejecución. | Transición `IN_DEVELOPMENT` → `CLOSED` por excepción PO, sin pasar por `READY_TO_CLOSE` ni `QA_PASSED`. Se acepta el riesgo residual de que no se archivó evidencia de esa ejecución en el handoff y no puede verificarse independientemente. Se conservan T034 `PARTIAL` y T043 `BLOCKED` como dictámenes de Tester; la declaración del PO queda registrada, pero no se convierte en `PASS`. T028/T038 conservan sus resultados con evidencia. No cambia funcionalidad, código, API, SQL, login, permisos, despliegue, alcance ni el selector que continúa en SPEC 006. Producción excluida. |
