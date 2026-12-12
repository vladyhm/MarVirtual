# Coordinación — smoke fix22 no alcanzó el fallback; consulta correcta

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Development desplegó fix22 temporalmente, pero el smoke no ejercitó `NoMatchText`: la entrada etiquetada ZeroRows se resolvió como `COMPANY_APPLICATION`, Foundry=0, sin acción/retry y cero ítems. El resultado es inválido como prueba de la corrección; no se debe usar para declarar PASS o FAIL del comportamiento nuevo. El catálogo directo sí pasó (HTTP 200, dos marcadores, Foundry=0).

Rollback manual terminó; runtime vuelve a fix21/pin5, paquete SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, Estado confirmó Swagger. Fix22 se conserva como candidata preparada SHA `9DA46B5649F84F532E9C0FF78EDE21D95C01AD9DBE381F336E36C8D017075EAE`, no activa.

## Consulta sintética segura para el siguiente smoke

El escenario aprobado por SC-023/tests es una pregunta de roles con el typo `usasario`, correo de dominio reservado `.test` y aplicación explícita. Usar exactamente:

`Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?`

Criterio previo en fix21/API normal: `ROLE_USER`, Foundry=1, `reintentar`, `CatalogRetry=ACCEPTED`, cero ítems. El historial de fix21 registra el caso `synthetic-absent-user-role-typo` con esos marcadores, pero la evidencia anterior no conserva el literal de la consulta; el texto anterior se deriva de la plantilla textual aprobada SC-023 (`spec.md`) y del test-plan typo.

Reusar el mismo texto en el smoke de la corrección: tras el retry aceptado y cero filas, la respuesta debe mostrar el `mensajeAlUsuario` natural validado, no el genérico; máximo una llamada y sin segundo retry. No hacer variaciones arbitrarias. Si con este exacto texto la API no llega al branch o encuentra filas, registrar action/intent/Foundry/retry/count y parar; el bloqueo será conseguir un trigger natural de v5 con esos filtros y cero filas, no un permiso/credencial.

## Bloqueo independiente de autorización

El predicate auth sintético 2/2 no prueba la denegación antes de datos por HTTP. Para satisfacer ese criterio hace falta un TestServer/harness aislado con autenticación in-memory de un principal sintético no autorizado y repositorio/SP falso con contador que permanezca en cero. No requiere cuenta real, permisos nuevos, SQL DEV o cambios de producción.

Evidencia fix22 smoke: `evidence/DEV-Q020-T056-fix22-api-smoke-20261205.json`, SHA `286D654DDFF669536C68D8E3D44CE48D4CF33FB186ACFAC3632F9E8B1AD77B2C`. Reversión a fix21 está confirmada. Fix22 permanece no aceptada y no hay handoff Tester para ella. T056 sigue PARTIAL.

Snapshot previo: `snapshots/CURRENT_TASK-v156.md`, SHA `D84CAADDA5275784BAF61DB9FCA846B3C037210440372B4A1A0960617123C4F7`.
