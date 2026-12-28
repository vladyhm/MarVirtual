# Contrato propuesto — user-company-application-link/v1

Base propuesta en Mantarraya compartida: `/api/RAG-MarVirtual/user-company-application-link/v1`, siguiendo el patrón de SPEC015. Cotejar el prefijo efectivo y la política con el proveedor oficial en T002.

| POST | Entrada | Salida |
|---|---|---|
| /companies/search | query o generalCompanyId | items autorizados id, name |
| /applications/search | generalCompanyId, query o applicationId | items id, code, name elegibles |
| /users/search | applicationId, query o userId | items id, name, email elegibles |
| /status | generalCompanyId, applicationId, userId | MISSING, ACTIVE, INACTIVE o INVALID |
| /save | mismos tres IDs | 201 CREATED, 200 ALREADY_LINKED o conflicto tipado |

Búsquedas paginadas y parametrizadas, sin exponer secretos. Aplicar RagMarVirtualAccessPolicy y autorización administrativa Faro vigente en todas las rutas; no aceptar actor del cliente. Guardar invoca SP versionado, revalida relaciones activas bajo transacción y protege unicidad ante concurrencia. No crea bases ni reactiva. Conflictos 409, entrada inválida 400, sesión 401, permiso 403 y servicio no disponible 503. No devolver detalles SQL. Una respuesta de guardado incierta se resuelve con /status.

