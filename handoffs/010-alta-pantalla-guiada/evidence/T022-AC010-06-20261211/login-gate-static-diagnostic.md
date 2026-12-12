# T022 — diagnóstico estático del error saneado de login

Fecha: 2026-12-11 (America/Mexico_City). Revisión local únicamente; no se leyó SECRET ni configuración sensible y no hubo otra conexión.

El recibo generado por la única ejecución de A-CHAT (`evidence/qa-login/login-2026-12-12T00-12-49-635Z/result.json`) registra `formHttpStatus=200`, username/password visibles, `failureCode=NONE`, `stage=submit-login`, `submitCount=1`, `authentication=NOT_RUN`, `loginStatus` ausente/null, `events=[]` y `browserClosed=true`. Esto acota el fallo: ocurrió en la etapa de envío, antes de que el helper registrara una respuesta de login. No determina si el click falló, si hubo navegación/evento pendiente o si la respuesta se perdió.

En `login-dev.mjs:538-546`, el stage se establece en `submit-login`; `submitCount` se incrementa, luego se espera el click, y solo después el stage cambia a `login-response`. El `catch` interno descarta la excepción y registra únicamente `SANITIZED_ERROR_AT_RECORDED_STAGE` (`:576-579`); el `catch` CLI escribe `LOGIN_DEV_ERROR SANITIZED` y exit 3 (`:606-609`). `local-executor.mjs:141-148` propaga el exit code del hijo sin restaurar detalle. Así que el texto genérico es intencional y no conserva el error de bajo nivel.

La guía `handoffs/QA_LOGIN_DEV.md` indica un submit por intento y corregir la causa observada antes de reintentar; como el recibo no contiene una causa concreta ni existe una vía rutinaria alternativa documentada, no se recomienda ni se ejecutó otra tentativa. La única conclusión recuperable es el límite de etapa descrito; la causa subyacente no se conserva.
