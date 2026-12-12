# T025 / AC-010-09 — mismo Code en otra Aplicación activa

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Resultado conciliado:** `PASS_FOCAL` de Development para aceptar el Code sintético de HINEBA en HINEBAAPP y limpiar exclusivamente el fixture nuevo.

El preflight SQL fresco pasó (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). El baseline confirmó ambas Aplicaciones activas, con IDs diferentes; la Screen HINEBA retenida (Id 1064) era la única con ese Code y tenía cero RoleScreens. HINEBAAPP no tenía Screen ni operación para ese Code, y la Route sintética nueva no colisionaba. El baseline también confirmó permiso de cleanup exacto.

Con `runLocalQaCase`/A-CHAT (Chromium 159.0.8154.6), Open, búsqueda/selector, selección explícita de `HINEBAAPP` y cuatro Capture respondieron HTTP 200. Confirm se envió una sola vez y respondió HTTP 200/COMMITTED. El postcheck previo a limpieza confirmó la operación y la Screen nueva en HINEBAAPP con el Code compartido, ApplicationId distinto del de HINEBA, Route/datos esperados y cero RoleScreens; la Screen retenida de HINEBA permanecía única e intacta.

Se ejecutó el cleanup transaccional exacto del nuevo fixture: borró una operación y una Screen (`CLEANUP|1|1`), con guards por todos los correladores/campos y sin RoleScreens. El postcheck final `ABSENT|0|0|0|0|0|1|1|0|0|0` confirma cero operación/Screen/Route/RoleScreen/conversación/mensajes propios en HINEBAAPP, y la Screen retenida y su Code siguen únicos en HINEBA, sin RoleScreens. No quedó persistido el fixture de esta prueba.

El recibo crudo conserva `outcome=BLOCKED_BEFORE_OPEN` y `failure=cleanupPass is not defined`, pero sus fases, Confirm, `commitPostcheck`, `CLEANUP|1|1` y postcheck de ausencia documentan el recorrido completo y exitoso. La causa es local al helper de evidencia: `cleanupPass` se declaró dentro del callback de QA y el cálculo de `result.outcome` la consultó fuera de ese ámbito, después de terminar cleanup. Se deja el recibo sin modificar y esta nota separada concilia el estado; no se repitió flujo ni consulta.

La identidad/tag/digest del API runtime no fue observada; el resultado es observación focal de DEV, no atribución a una imagen determinada ni QA independiente.

## Artefactos y hashes

- Recibo crudo `result.json`: SHA-256 `DF0386FFD118C1C73F0191B3F0636B1CAB9D08E54C655A81A775EB440B48F8ED`.
- Helper ejecutado `run-t025-cross-app-duplicate.mjs`: SHA-256 `F04B321DC47A76F6810D6259222C255C602293BBB81789BB0751E278954216F9`.
- El helper pasó `node --check` antes de la corrida. El único intento de runtime completó preflight, baseline, operación, cleanup y postcheck; no hubo retry.
