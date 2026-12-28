# Contrato de relación Compañía–Aplicación v1

**Estado:** contrato aprobado en el paquete SPEC013 por PO-013-DEV-001; implementación pendiente.
**Autenticación/autorización:** Bearer de la sesión vigente de Faro. Toda ruta usa `RagMarVirtualAccessPolicy`; sólo sesión autenticada `FARO_ADMIN` en `ELFARO`. La autorización se vuelve a validar al guardar. Sin escritura directa desde Angular.

## Rutas

Base: `/api/RAG-MarVirtual/company-application-link/v1`

| Método/ruta | Propósito |
|---|---|
| `POST /companies/search` | Buscar Compañías activas por nombre/código para la selección faltante. Cuerpo `{ "query": "..." }`; devuelve `{ "items": [{ "companyId": "guid", "name": "...", "code": "..." }] }`. |
| `POST /applications/search` | Buscar Aplicaciones activas por nombre/código. Mismo shape, `applicationId`. Se prefiere el selector existente si T002 confirma que cumple la misma policy, elegibilidad y envelope. |
| `POST /status` | Consultar sin mutación el estado de la pareja después de respuesta incierta. Cuerpo `{ "companyId": "guid", "applicationId": "guid" }`; estado `MISSING`, `ACTIVE` o `INACTIVE`. |
| `POST /save` | Crear la relación después de Guardar, con validación y una transacción. Cuerpo `{ "companyId": "guid", "applicationId": "guid" }`. |

Todos los cuerpos rechazan propiedades desconocidas, IDs vacíos, query vacía o más de 200 caracteres, parámetros en URL y payloads fuera del límite. Las búsquedas no leen ni muestran vínculos inactivos.

## Guardado e idempotencia

- `201 Created`, `{ "state": "CREATED", "companyId": "...", "applicationId": "..." }`: relación nueva confirmada en la transacción.
- `200 OK`, `{ "state": "ALREADY_ACTIVE", ... }`: el vínculo activo ya estaba guardado; no inserta.
- `409 Conflict`, `{ "code": "LINK_INACTIVE", "message": "El vínculo existe, pero está inactivo. No se reactivó." }`: la clave compuesta ya existe con `IsActive=0`; no inserta ni reactiva.
- `400 Bad Request` `INVALID_REQUEST`; `401 Unauthorized` `INVALID_SESSION`; `403 Forbidden` `FARO_ADMIN_REQUIRED`; `404 Not Found` `ENTITY_NOT_ELIGIBLE` para extremos inexistentes/inactivos; `503 Service Unavailable` `PERSISTENCE_UNAVAILABLE` o `OPERATION_UNKNOWN` saneado.
- La pareja `(GeneralCompanyId, ApplicationId)` es la clave de idempotencia natural existente. El procedimiento usa transacción y bloqueo serializable por esa clave; la PK física es la última defensa ante concurrencia. Un conflicto concurrente se vuelve a leer y se traduce a `ALREADY_ACTIVE` o `LINK_INACTIVE`.
- Si `/save` pierde respuesta, el cliente no muestra éxito y primero llama `/status`; sólo si devuelve `MISSING` puede ofrecer Guardar de nuevo. Incluso si llega un reintento, el servidor no duplica.

## Persistencia

El API usa consultas/procedimientos parametrizados; la escritura y estado se implementan en un procedimiento versionado en `MARVIRTUAL` que opera exclusivamente `security.CompanyApplications`. No se agrega tabla ni se cambia esquema. El SP valida `security.GeneralCompanies.IsActive=1`, `security.Applications.IsActive=1`, consulta el par bajo bloqueo, inserta sólo cuando no existe y confirma resultado. No modifica ninguna entidad ni borra/reactiva filas.

## Errores y sensibilidad

No incluir SQL, datos de otras entidades ni excepciones internas en respuestas. Registrar sólo código de error saneado y correlación técnica no sensible. El resultado del catálogo incluye IDs para identidad de selección y nombre/código para mostrar; el cliente nunca envía el texto como identidad.
