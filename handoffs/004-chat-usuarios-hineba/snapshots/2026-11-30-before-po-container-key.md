# CURRENT_TASK — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City  
**Responsable:** Coordinator · **Nivel:** L3 · **Estado:** DRAFT / BLOCKED pre READY_FOR_DEV.

## Autorización y alcance

El PO pidió actualizar SPEC e implementar este flujo sólo en DEV con el deployment Azure Foundry existente (Responses v1, `faro-chat` / `gpt-6-luna` 2026-09-22; cuota reportada 10k TPM/10 RPM). Endpoint de este proyecto debe vivir en `RAG-MarVirtual`; objetos DB nuevos bajo `MARVIRTUAL`. Luna clasifica sólo intent; backend autentica/valida, consulta Mantarraya/SP y redacta. No enviar resultados SP a Luna. Sin herramientas, MCP, RAG documental, SQL generado, cambios de permisos, producción o nuevo deployment Azure.

La autorización DEV sigue vigente; no re-pedirla. Falta definir/localizar destinos y contratos materiales antes del primer cambio de código.

## Cambios documentales de Coordinator

- Se actualizaron SPEC, Clarify, Plan, Tasks, Analysis, Research, contrato, modelo, Quickstart y test plan en `specs/004-chat-usuarios-hineba/`.
- Snapshot previo: `specs/004-chat-usuarios-hineba/snapshots/2026-11-30-pre-flujo-seguro/`.
- Constitución incorpora endpoints en RAG-MarVirtual y esquema MARVIRTUAL por instrucción del PO.
- Preflight local: no se encontró `RAG-MarVirtual`; sólo se verificó `Auth_GetUserScreens` para pantallas del sujeto autenticado y no el contrato de consulta/diagnóstico para un operador. Sin consulta remota a SQL/Mac ni llamada Azure.

## Bloqueos

1. Localizar source existente o decidir ubicación/runtime/hosting de `RAG-MarVirtual`.
2. Definir contrato Mantarraya autorizado para consulta de terceros dentro del scope real del operador y diagnóstico SP. No inventar API/SP ni saltar DB por acceso directo.
3. Identificar mecanismo de secreto backend DEV sin leer/pegar valor ni cambiar `.env.dev`.
4. Confirmar el mecanismo de historial existente; si requiere objeto SQL nuevo, completar migración idempotente/reversión aprobada bajo `MARVIRTUAL`.

## HMS

| Campo | Valor |
|---|---|
| Origen | Product Owner, chat vigente |
| Destino | Product Owner para responder Clarify; luego Coordinator actualiza Analyze/puertas |
| Referencias | `specs/004-chat-usuarios-hineba/{spec,clarify,plan,tasks,analysis,research,data-model,quickstart}.md`, `contracts/chat-query.md`, `tests/test-plan.md` |
| Criterios | Resolver bloqueos técnicos sin cambiar objetivos de seguridad; mantener L3; después confirmar `READY_FOR_DEV` con Plan/Tasks concretos |
| Evidencia | Investigación local y docs Microsoft Responses v1/JSON schema; sin prueba Azure/SQL |
| Límites | Sólo documentación hasta resolver destino y contrato; no tocar API, Angular, SQL, secrets, Azure, producción o despliegue |

## Siguiente paso

PO indica dónde está `RAG-MarVirtual` (o si aún no existe, autoriza ubicación/runtime/hosting DEV) y el contrato Mantarraya autorizado para usuarios/pantallas/diagnóstico; también identifica el secret store DEV por nombre, sin valor. Después Coordinator cierra preguntas, revisa el bloque y pasa HMS a Development. **No se declara implementación iniciada.**
