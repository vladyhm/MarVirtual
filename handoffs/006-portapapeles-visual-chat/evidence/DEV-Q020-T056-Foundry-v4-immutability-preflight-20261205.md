# T056 — Preflight de edición de instrucciones Foundry v4

**Fecha:** 2026-12-05 UTC  
**Recurso consultado conceptualmente:** proyecto Foundry DEV, agente `faro-control-accesos`, versión guardada v4.  
**Resultado:** `BLOCKED_VERSION_IMMUTABLE`; no se hizo llamada de escritura ni se cambió recurso alguno.

## Verificación técnica

La documentación oficial de Microsoft describe las versiones guardadas de agentes como inmutables: una modificación de una versión existente requiere guardar una versión nueva. El endpoint de actualización `POST /agents/{agent_name}` crea una versión nueva cuando cambia la definición. El endpoint `PATCH /agents/{agent_name}` actualiza configuración del endpoint del agente, como selector/ruteo de versión; no permite editar las instrucciones de una versión guardada. Referencias:

- [Ciclo de vida de agentes de Foundry: inmutabilidad y versiones](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/development-lifecycle?view=foundry)
- [REST: actualizar un agente](https://learn.microsoft.com/en-us/azure/foundry/reference/rest/agents-update-agent-agents-update-agent-from-code)
- [REST: actualizar configuración del endpoint del agente](https://learn.microsoft.com/en-us/azure/foundry/reference/rest/agents-patch-agent-object)

El caller de Mantarraya envía `x-agent-version-override: 4`. Por tanto, la autorización de ajustar instrucciones de v4 no puede ejecutarse conservando esa versión: el mecanismo oficial requiere crear/publicar una versión nueva. No se creó v5 ni se editó routing, y no se cambió la API.

## Decisión/requisito mínimo

Para continuar el experimento, hace falta una aprobación de alcance que permita **crear/publicar `faro-control-accesos` v5 en Foundry DEV y cambiar el override de Mantarraya de 4 a 5**, manteniendo el mismo agente, modelo y endpoint. La alternativa es obtener un mecanismo oficialmente soportado que edite in situ las instrucciones persistidas de v4; la documentación consultada no ofrece ese mecanismo. Hasta contar con una de esas opciones aprobadas, T056 conserva **FAIL** y no se modifica Foundry ni la API.

La instrucción genérica propuesta queda limitada a conservar literalmente identificadores y filtros explícitos de la pregunta original, o pedir aclaración si no los puede preservar. No se relaja el guard de Mantarraya ni se agregan reglas específicas de typos.

## Integridad

Preflight de solo lectura basado en documentación oficial de Microsoft Learn. No se enviaron tokens/secretos, no se invocó SQL, no se alteró modelo, deployment, recurso, agente, identidad, RBAC ni producción. Snapshot previo de DEV_REPORT: `snapshots/DEV_REPORT-before-v4-immutability-preflight-20261205.md`, SHA-256 `3FC52F80224190F6B6F214EB776D59E82D96247C23C3D7D30D3C16062257EE64`.
