# T021 / AC-010-07 — replay autenticado de la misma confirmación (2026-12-12 UTC)

Preflight SQL DEV PASS (`MarVirtualDb_Dev`, `marvirtual_dev`) y baseline exacto PASS: HINEBA activa única, Code/Route sin colisión y permisos de cleanup exacto presentes. `runLocalQaCase` autenticó A-CHAT (`HISTORY_ALLOWED`) y alcanzó `/administracion-accesos`.

En una operación sintética nueva, Open, selector, selección explícita, cuatro Capture y el gate preconfirm fueron HTTP 200/PASS. La primera Confirm UI fue HTTP 200 `COMMITTED` y la operación coincidió. Se reutilizó en memoria el mismo snapshot de REVIEW; el request observado de la primera confirmación coincidía en `conversationId`, `viewId`, `operationId` y `revision` (`sameSnapshotRequest=true`). La repetición se hizo con `screenRegistrationApi.confirm(snapshot)`, servicio Angular autenticado/interceptor, sin `fetch` ni manipular token. Replay devolvió HTTP 200 `COMMITTED`, misma OperationId y mismo ResultScreenId.

Postcheck exacto: `POSTCHECK|1|1|1|1|1|0` (una operación, una Screen exacta, una fila por Code/Route y cero `RoleScreens`). Cleanup transaccional exacto `CLEANUP|1|1`; postcheck final `ABSENT|0|0|0|0|0|0|0`. Fixture temporal eliminado. Runtime tag/digest no observado, sin atribución binaria.

Resultado `PASS_FOCAL_SAME_CONFIRM_REPLAY` para repetición de la misma confirmación e idempotencia de este flujo. **No se descartó intencionalmente la respuesta inicial**; el subcriterio de resolución después de respuesta perdida permanece NOT_RUN. No declarar AC-010-07 completa ni T021 global PASS a partir de este resultado. Los intentos previos permanecen en notas separadas y no se tocaron.

Evidencia principal: `result.json`; no conserva GUID completos ni token. Helper aislado ejecutó `node --check` PASS antes de la corrida.
