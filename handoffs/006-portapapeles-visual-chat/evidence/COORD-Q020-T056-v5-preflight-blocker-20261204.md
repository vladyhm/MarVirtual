# T056 — preflight v5 requerido desde el contenedor DEV

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Responsable:** Coordinator  
**Estado:** bloqueado antes de Enviar; T056 sigue FAIL.

## Verificación de Development

Development inició la tarea y cotejó la fuente activa con fix13. El Traer fresco SHA 31FFB9D9FBAE727ADD19491014825CD7DC82AF5D5BF6DE9ACBB6D0E2352F93D6 coincide con fix13 en 118/118 archivos API. El paquete preparado SHA D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841 difiere de esa base sólo en tres archivos previstos. Manifest SHA 34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988. Regresiones locales: focal 1/1, SPEC006 68/68; build 0 errores. El runbook Preparar pasó y Estado respondió Swagger. Ningún Enviar ocurrió y no se alteró el pin activo v4.

## Bloqueo exacto

La confirmación PO de existencia de v5 no demuestra que el runtime del contenedor pueda invocarla. La identidad autorizada está disponible dentro de mantarraya-dev, pero el acceso remoto de Development sólo expone el runbook restringido y no permite docker exec. No se usará sesión personal ni se desplegará el pin nuevo sin el gate real. Desarrollo preparó el runner tools/T056-v5-preflight/T056-v5-preflight-mac.sh, SHA 177EC952CCC8C9A46F483DA045760C3E75F39E6373A4CB6823800491965E9EF2; el propio archivo valida imagen/servicio de contenedor, hash de payload y hace una única llamada directa Responses fijada a v5 sin SQL, sin imprimir token ni texto del agente, limpiando sus temporales al salir.

## Acción mínima para destrabar

Copiar ese archivo a ~/Downloads en Terminal de la Mac y ejecutar el siguiente comando:

/bin/sh "$HOME/Downloads/T056-v5-preflight-mac.sh"

Devolver únicamente la línea JSON T056_V5_ENDPOINT_PREFLIGHT. Sólo el resultado PASS, HTTP 200, versión 5, acción reintentar, identificador sintético preservado y filtro de aplicación preservado habilita continuar con Enviar. Un IDENTITY_UNAVAILABLE, PERMISSION_DENIED, error de runner o respuesta inválida conserva el bloqueo; no se solicita ninguna credencial y no se cambia RBAC.

Después de PASS, Development ejecutará Enviar del paquete exacto a mantarraya-dev, verificará estado/pin y hará smoke por API normal. El rollback documentado es manual al paquete fix13 conocido (pin 4). Tester espera el smoke funcional PASS; T056 no se declara PASS hasta su QA independiente en Angular.

Evidencia de Development: evidence/DEV-Q020-T056-v5-candidate-verify-20261205.md; DEV_REPORT.md.  
Estado de cierre: QA_PASSED=NO; READY_TO_CLOSE=NO.
