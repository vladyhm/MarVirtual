# T022 — `pageActive` y orden Open→Cancel

Fecha: 2026-12-11 (America/Mexico_City). Inspección estática local; sin pruebas ni llamadas.

En `access-admin-page.ts:176`, `pageActive` inicia en `true`. La única escritura del campo es `pageActive=false` en `ngOnDestroy()` (`:1219`); no se cambia en `startScreenRegistration`, captura, `ScreenRegistrationFlow.cancel()` ni `cancelScreenRegistration()`.

Orden de Open: `startScreenRegistration()` guarda el contexto de retorno y llama `screenRegistration.open()` (`:431-452`). Tras el await retorna si la página fue destruida; si Open queda PENDING, selecciona la conversación, activa el panel (`screenRegistrationActive=true`, `:469`) y limpia el composer. Por tanto, en una instancia que sigue montada al momento de Cancel, `pageActive` permanece true salvo que `ngOnDestroy()` haya ocurrido.

Orden de Cancel: `cancelScreenRegistration()` espera `screenRegistration.cancel()` y luego tiene el guard `if (!pageActive || !result || result === 'BLOCKED') return` (`:653-655`). Los demás resultados llegan a `finishScreenRegistration()` (`:656-664`). Esa función restaura contexto y desactiva el panel sincrónicamente al inicio (`:667-672`), antes de cargar conversaciones (`:691`).

El early-return por `pageActive=false` es técnicamente alcanzable si Angular ejecutó `ngOnDestroy()` antes de resolver Cancel; el código de flujo no lo provoca por sí mismo. La ejecución observada conserva el panel después de Cancel, pero el recibo no registra `pageActive`, enum retornado ni evento de destrucción. La captura de un panel visible tampoco prueba por sí sola qué instancia Angular conserva. No se confirma que el guard de página causara el fallo. También queda sin observación si `cancel()` retornó `BLOCKED` (por rechazo del snapshot completo u otro error) o `CANCELLED`; el listener solo vio la respuesta HTTP. Root cause no confirmado.
