# Preparación de medición del TTL de JWT — SPEC 007

**Fecha:** 2026-12-08 (America/Mexico_City)  
**Estado:** preparado; preflight real pendiente de ejecución por Tester.

## Alcance y límites

Se preparó `specs/007-alta-compania-chat/tests/Invoke-Spec007JwtExpiryPreflight.ps1` para medir la expiración del JWT emitido por el login normal de A-CHAT en el proxy local `http://localhost:4200`. Reutiliza el selector exacto de A-CHAT y las claves `userName`, `password` y `applicationCode` del lector selectivo aprobado en el helper `Invoke-Spec007OwnedActionProbe.ps1`. La aplicación debe corresponder a `ELFARO`.

El helper solicita el login normal, verifica que la respuesta indique ELFARO y contenga un identificador de usuario válido; después llama `GET /api/Auth/my-screens`, compara el identificador de esa respuesta con el del login y exige `ACCESOS_SISTEMAS`. Solo entonces lee el valor numérico `exp` del payload JWT. No serializa ni imprime el token, otras claims, correo, identificadores o credenciales. En `finally` llama al logout normal con el refresh token de esa sesión y registra únicamente su estado. El logout no se interpreta como revocación del access JWT.

No se ejecutó el modo Preflight, no se leyó `.secrets/Credenciales.env`, no se llamó al API y no se accedió a SQL. No se modificaron autenticación, permisos, configuración de producto ni datos.

## Relación con el TTL de la operación

El Plan de SPEC 007 define caducidad de 15 minutos desde `BEGIN`, equivalente a 900 segundos, sin renovación silenciosa (`specs/007-alta-compania-chat/plan.md`, sección de ciclo de vida; también `data-model.md`, campo `ExpiresAtUtc`). El helper informa `exp` como Unix y UTC, una cota inferior/superior estimada del TTL del JWT dentro del intervalo de la llamada de login, y el tiempo restante medido después de comprobar `/my-screens`.

La comparación es observacional, no presupone el TTL de configuración del proveedor: si la vida restante observada es mayor a 900 segundos, la operación debería expirar antes que ese JWT; si es menor o igual, el JWT podría expirar primero y la persona tendría que autenticarse de nuevo. La decisión final se basa en el resultado real de Tester. El logout normal cierra la sesión de refresh reportada; este ensayo no afirma que invalide inmediatamente un access JWT ya emitido.

## Autoprueba y hash

Comando ejecutado en Windows PowerShell 5.1 con perfil omitido:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007JwtExpiryPreflight.ps1 -Mode SyntheticSelfTest
```

Resultado: `PASS`, PowerShell `5.1.26100.9818`, `SecretRead=false`, `NetworkCalled=false`, `TokensEmitted=false` y `NonExpirationClaimsEmitted=false` (exit code 0). La autoprueba cubre extracción de `exp` top-level, ignora un `exp` anidado, rechaza un JWT sin `exp` y valida presencia/ausencia sintética de la pantalla CHAT.

SHA-256 del helper: `C2C7FF9C4B84FAF871ADEDCA4D956BFACC4812CF94841428BB1D0F3D8E9147DD`.

## Procedimiento de ejecución para Tester

Ejecutar una sola vez desde la raíz del proyecto, con el proxy DEV normal disponible y sin una sesión personal. Elegir un nombre de evidencia nuevo que aún no exista:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007JwtExpiryPreflight.ps1 -Mode Preflight -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-jwt-expiry-preflight-<fecha-hora>.json
```

Compartir únicamente el JSON saneado resultante y su hash. No capturar la respuesta de login ni el token. El resultado debe mostrar estados HTTP de login, `/my-screens` y logout, coincidencia de aplicación e identidad, presencia de CHAT, `ExpUnix`, `ExpiresAtUtc`, segundos estimados/restantes y comparación con 900. Si el modo falla, reportar solo `FailureCode` y los estados disponibles; no reintentar autenticación automáticamente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Medir el TTL normal de A-CHAT | Tester | Helper preparado y autoprueba sintética PASS; login real aún no ejecutado | Ejecutar una vez `-Mode Preflight` en su turno, adjuntar JSON saneado y SHA-256; no publicar credenciales ni tokens |
| Interpretar si READY puede sobrevivir al JWT | Developer / Coordinator | Depende del resultado real anterior | Comparar segundos restantes observados con TTL de operación de 900 segundos y documentar si se requiere reautenticación antes de confirmar |

