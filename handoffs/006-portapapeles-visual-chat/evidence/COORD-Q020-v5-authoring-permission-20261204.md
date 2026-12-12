# T056 — Requisito documentado de autoría para v5

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Alcance:** consulta documental de permisos; no se llamó a Foundry ni se modificaron roles, agentes, endpoint o configuración.

## Hallazgo

La documentación oficial de Microsoft distingue la autoría de agentes del consumo del endpoint:

- Crear/editar agentes requiere `Foundry User`. Para integrantes de desarrollo, la guía RBAC describe `Foundry User` en el scope del proyecto y `Reader` en el recurso Foundry.
- Consumir un endpoint Responses requiere sólo `Foundry Agent Consumer`; esa identidad no obtiene capacidad de authoring.
- Publicar una **Agent Application** es otra operación y requiere como mínimo `Foundry Project Manager` según su scope documentado. El cambio aprobado aquí versiona el agente existente para su endpoint Responses; no crea una Agent Application.

Fuentes primarias:

- [Configurar el entorno de Foundry Agent Service — permisos requeridos](https://learn.microsoft.com/en-us/azure/ai-foundry/agents/environment-setup?view=foundry)
- [RBAC de Microsoft Foundry — scopes y roles](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry)
- [Agent Applications — publicación y permisos](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/publish-agent?view=foundry)

## Consecuencia para T056

El runtime de Mantarraya DEV está autorizado para invocar, pero el preflight disponible no acredita identidad de autoría. La autorización PO-006-Q020-003 permite v5 y pin API 4→5, pero prohíbe ampliar RBAC como parte de este trabajo. Por tanto, la acción inmediata es que una persona ya autorizada en el proyecto `marvi-mno3bsdf-eastus2-project` cree la versión v5 con las instrucciones aprobadas. El handoff vigente no identifica por nombre a esa persona.

Development puede preparar el cambio de pin 4→5, build, regresiones y paquete DEV mientras espera; no debe enviarlo ni activarlo hasta verificar que v5 existe y responde en el endpoint. No usar sesión personal de Azure, crear permisos, tocar v4, `faro-chat`, SQL, datos, producción ni otros recursos.

**Estado:** T056 sigue FAIL/BLOCKED en integración; la prueba de Playground o la existencia del paquete API no sustituye la llamada normal desde Mantarraya y QA Angular.
