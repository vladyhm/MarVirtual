# T021 / AC-010-07 — revisión de mecanismo para descartar la respuesta (2026-12-12 UTC)

Revisión solo local; no se ejecutaron pruebas ni llamadas.

- `specs/010-alta-pantalla-guiada/tests/test-plan.md:16` separa Confirm repetido de respuesta descartada controladamente y pide STATUS con la misma clave.
- `handoffs/QA_LOGIN_DEV.md:65` documenta `openDevQaSession`/`withDevQaSession` para seguir usando la página autenticada y cerrarla; no documenta inyección de pérdida de respuesta.
- `tools/faro-qa-runner/src/local-executor.mjs:79-83` aplica una ruta global que continúa GET estáticos/permisos explícitos y aborta el resto; no ofrece helper para dejar llegar Confirm y descartar solo su respuesta. `runLocalQaCase` entrega la página a los casos, pero tampoco define un mecanismo de response-drop.
- La búsqueda focal de runner/evidencia encontró listeners `waitForResponse` y abortos de solicitudes no autorizadas; no encontró un patrón existente para descartar la respuesta de Confirm luego de que el servidor la procesa.
- `evidence/T021-confirm-status-client-recovery-20261211.md` acredita pruebas unitarias del flujo Angular con mocks; no es pérdida real HTTP ni replay del servidor.
- Attempt-04 acredita replay real autenticado del mismo snapshot/OperationId: ambos Confirm 200/COMMITTED, mismo ResultScreenId, una Screen/cero RoleScreens y cleanup exacto. No descartó la respuesta inicial.

Conclusión: el subcriterio de respuesta perdida y resolución por STATUS permanece `NOT_RUN`; no se inventa interceptación nueva. El replay focal puede conservarse como PASS limitado, sin declarar AC-010-07 completa.
