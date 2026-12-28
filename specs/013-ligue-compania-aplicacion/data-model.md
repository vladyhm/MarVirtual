# Modelo de datos — SPEC 013 Liga guiada de Compañía y Aplicación

**Estado:** lógico preliminar; físico pendiente de cotejo.

| Entidad | Rol en flujo | Identificador esperado | Reglas conocidas / pendiente |
|---|---|---|---|
| GeneralCompanies | extremo Compañía | ID del catálogo | El modelo raíz la identifica como catálogo de compañías generales. Columnas, estado, FK y autorizaciones por verificar. |
| Applications | extremo Aplicación | ID del catálogo | Solo Aplicaciones existentes y disponibles; definir estado/criterio exacto desde esquema y API. |
| CompanyApplications | relación | CompanyId + ApplicationId (lógico, por verificar físicamente) | Debe existir como máximo una relación efectiva por par; verificar constraints y soft delete. Por C-013-01 no se reactiva ni duplica implícitamente una relación inactiva. Guardado server-side atómico. |

No escribir en `REFA.Companies`, `Users`, membresías, Roles o Screens. Los nombres y códigos sirven para presentar opciones; persistir las claves del catálogo. Esquema/índices/constraints exactos quedan pendientes de fuente vigente y lectura SQL DEV en la fase aprobada.
