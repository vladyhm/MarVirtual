# Coordinación T056 — v5 confirmada y asignación a Development

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Responsable:** Coordinator  
**Estado SPEC:** abierto; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

## Confirmación recibida

El Product Owner confirma que `faro-control-accesos` v5 ya existe en `marvi-mno3bsdf-eastus2-project`; el endpoint compartido sigue fijado 100% a v4. `faro-chat` y `vision-model` no se modificaron, y no se desplegó el pin nuevo.

## Candidata y estado antes de enviar

Development recibe la tarea de verificar cuál es la candidata vigente y el SHA antes de cualquier envío. El paquete preparado disponible es `D:\Proyectos\API_dev\staging\SPEC006-chat68-q011-pin5-fixes-20261204.tar.gz`, SHA-256 local verificado por Coordinator: `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`; manifest SHA-256 `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`. La verificación local no prueba que el paquete sea la candidata vigente del runtime ni que v5 responda; Development debe comparar contra el estado DEV actual y detenerse si el artefacto no contiene la base/cambios esperados.

## Handoff a Development

Asignación enviada en Tribu 06 a Development para:

1. verificar candidata/base activa, pin v5 y SHA/manifest; producir candidato actualizado por runbook si el paquete preparado no es la revisión vigente;
2. verificar respuesta de la versión v5 por el endpoint autorizado sin cambiar el selector compartido;
3. desplegar únicamente a `mantarraya-dev`, con rollback manual documentado al pin 4;
4. ejecutar API smoke normal DEV: consulta determinista conocida con cero llamadas Foundry; caso T056 con exactamente una invocación v5, reformulación que conserve IDs/filtros literales, un solo reintento al catálogo y resultado esperado;
5. registrar respuesta/cotejo funcional, contadores, versión fijada, SHA, estado y reversión manual.

No se autorizó ni pidió cambio a v4, endpoint compartido, `faro-chat`, `vision-model`, SQL/SP, datos, permisos, UI, producción ni infraestructura adicional. Tester queda condicionado a que Development entregue smoke PASS; T056 no se marca PASS hasta su dictamen independiente Angular.

**Estado al registrar:** ASIGNADO a Development; aún no consta acuse/inicio, envío ni smoke. Runtime se considera v4 hasta evidencia de despliegue. Tester aún no asignado.
