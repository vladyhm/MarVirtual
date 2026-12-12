# Propuesta de contrato — selector de Aplicaciones v1 (SPEC010)

**Estado:** propuesta técnica Coordinator; el API actual no tiene selector equivalente. T004 ya fija `FARO_ADMIN`/`ELFARO` y el catálogo global de Aplicaciones activas; el endpoint y su autorización aún deben implementarse y verificarse.

## Operación

`POST /api/RAG-MarVirtual/application-selector/v1/search`

- Requiere sesión Faro vigente con rol `FARO_ADMIN` en el contexto `ELFARO`. El servidor deriva la identidad de claims y ofrece el catálogo global de Aplicaciones activas, conforme al patrón actual de exploración de accesos. Este alcance global del administrador no crea grants nuevos ni agrega un vínculo usuario→Aplicación.
- Body: `{ "query": "texto de búsqueda" }`. La consulta es dedicada, acotada y no escribe turnos; no enviar aquí las respuestas de Code, Route, Title u Orden.
- Respuesta: `{ "items": [{ "applicationId": "guid", "name": "texto", "code": "texto" }] }`. Solo aplicaciones activas y seleccionables por el actor. El cliente envía el `applicationId` seleccionado; la API lo vuelve a validar al guardar.
- Coincidencias múltiples se devuelven con nombre+código y el cliente solicita elección explícita. Sin coincidencias, `items` es una lista vacía. No autoelegir ni revelar existencia de Aplicaciones inexistentes o inactivas.

## Rechazos

- Sesión inválida: `401 INVALID_SESSION`.
- Sin sesión/rol requerido: rechazo genérico `403 SCREEN_REGISTRATION_NOT_ALLOWED`. Aplicación destino inexistente o inactiva: rechazo que no permita inferir datos protegidos; nunca incluirla en resultados del selector.
- Body inválido: `400 INVALID_REQUEST`; no eco de datos no confiables.

La decisión de diseño T004 reutiliza el rol global `FARO_ADMIN` en `ELFARO` confirmado por el PO para la cuenta QA y comprobado estáticamente en los patrones de Compañías/Aplicaciones. El selector enumera Aplicaciones activas globalmente para dicho administrador; no infiere alcance por `ApplicationUsers` ni `RoleScreens`. La nueva operación debe hacer sus propios controles server-side y será verificada en runtime cuando se implemente y publique el proveedor. No modificar grants.

## Límite

Este endpoint es un contrato nuevo dentro de la API compartida Mantarraya; no es `/chat`, `Chat_ListEntities`, ni `GET /auth/my-screens`. El endpoint no está implementado ni probado. Los estilos del selector reutilizan el control/lista existentes definidos en `design-references.md`.
