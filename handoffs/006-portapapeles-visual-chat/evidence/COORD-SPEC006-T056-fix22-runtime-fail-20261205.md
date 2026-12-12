# Coordinación — FAIL de fix22 con el trigger canónico

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Development ejecutó el trigger aprobado `Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?` primero en fix21 y luego en fix22. En ambas candidatas el flujo llegó a HTTP 200, una llamada a Foundry, acción `reintentar`, retry `ACCEPTED`, intent ROLE_USER y cero ítems. En fix21 la respuesta fue genérica; fix22 debía resolverlo pero también devolvió genérico (`GenericMessage=true`, `SafeNaturalMessage=false`). Esto es FAIL de integración runtime para fix22, no problema de enrutamiento. El smoke previo que cayó en COMPANY_APPLICATION/Foundry=0 permanece como evidencia separada e inválida para esta rama.

Fix22 se revirtió manualmente. Runtime confirmado por Developer: fix21/pin5, paquete SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`; Swagger/Estado responde. Fix22 evaluado SHA `9DA46B5649F84F532E9C0FF78EDE21D95C01AD9DBE381F336E36C8D017075EAE`.

## Siguiente acción

**Responsable: Development.** Rastrear en ejecución el valor del `MensajeAlUsuario` validado desde la respuesta del agente, su asignación a `NoMatchText`, el resultado del retry vacío y la construcción/serialización HTTP final. Aislar la razón concreta por la que Faro recibe el mensaje genérico aunque el retry fue aceptado y no hubo filas. Añadir una regresión que cubra el branch completo y la respuesta serializada. No registrar el texto del agente; preservar guardas y límites existentes. No desplegar otra candidata hasta que la causa esté demostrada y los gates locales pasen; después ejecutar el trigger canónico como smoke API, con rollback a fix21 si falla. Tester recibe handoff sólo tras smoke PASS.

**Bloqueo separado:** guard HTTP para operador no autorizado permanece BLOCKED hasta test harness aislado con autenticación in-memory y repository/SP spy que demuestre denegación y cero accesos. No es la causa de la respuesta genérica de T056.

**Estado:** T056 PARTIAL; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

**Evidencia:** fix21 trigger `evidence/DEV-Q020-T056-exact-trigger-fix21-20261205.json`, SHA `1506E1FDB1A74915BDD99C34A8D5287386A17D581BF1C94C01E71356ADD414DC`; fix22 exact smoke `evidence/DEV-Q020-T056-fix22-exact-trigger-smoke-20261205.json`, SHA `B442ABCFEFF5FCE9078F100DF18E64202E1E8063A9EE80D2BD3669AE4C5BA037`; fuente técnica `DEV_REPORT.md` addendum exact-trigger.