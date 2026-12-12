# T056 — preflight no iniciado: archivo ausente en Mac

**Fecha/zona:** 2026-12-05 · America/Mexico_City  
**Responsable:** Coordinator  
**Estado:** bloqueado antes de Enviar; T056 permanece FAIL.

El PO intentó ejecutar el preflight en Terminal. La salida fue: /bin/sh: /Users/.../Downloads/T056-v5-preflight-mac.sh: No such file or directory. Se omite el nombre del perfil local. El archivo no está en la ruta Downloads indicada; el script no arrancó. No hubo token, petición HTTP ni llamada a Foundry. El pin DEV sigue en v4 y Development no ejecutó Enviar.

El archivo está disponible en tools/T056-v5-preflight/T056-v5-preflight-mac.sh, SHA-256 177EC952CCC8C9A46F483DA045760C3E75F39E6373A4CB6823800491965E9EF2. Acción concreta: transferir ese archivo a ~/Downloads de la Mac, verificar su SHA y ejecutar el comando ya entregado. Devolver únicamente la línea JSON T056_V5_ENDPOINT_PREFLIGHT. No se requieren credenciales ni cambios de permisos.

Development queda a la espera de la ejecución válida antes de Enviar y el smoke. Tester espera el smoke PASS. QA_PASSED=NO; READY_TO_CLOSE=NO.

Referencia: CURRENT_TASK.md, snapshot v128.
