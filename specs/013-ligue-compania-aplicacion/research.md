# Research — SPEC 013 Liga guiada de Compañía y Aplicación

**Fecha:** 2026-12-14 · America/Mexico_City
**Estado:** T002 completada con comparación de fuente DEV y consulta SQL autenticada de metadatos; no se leyeron filas de negocio ni se modificó la base.

## Fuentes revisadas

- `AGENTS.md`: catálogo general de empresas y aplicaciones reside conceptualmente en `GeneralCompanies` / `CompanyApplications`; relación usuario-empresa no está demostrada.
- `specs/008-alta-compania-guiada/data-model.md`: no insertar Company ni sus vínculos antes de Guardar en el alta de Company. Esto no determina el contrato para el vínculo independiente.
- `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html` y `.ts`: diagrama de tarjetas, selection badges y outputs de altas; el conector mostrado no expone hoy un evento de ligue en el componente inspeccionado.
- Constitution/WORKFLOW: permisos y reglas de datos se validan en servidor/API, SQL vía SP/repositorio; API DEV compartida y Angular local por túnel.
- API_dev (rama `main`, HEAD `a735d268602867efff16be2985753791ab0a41aa`) y copia activa de la Mac obtenida por `Mantarraya-Dev.ps1 -Accion Traer` el 2026-12-14: hay lecturas existentes de `CompanyApplications` para consultas de catálogo/RUTTO, pero no se encontró operación HTTP/SP de escritura para el ligue independiente. La ruta RAG está protegida por `RagMarVirtualAccessPolicy` (`FARO_ADMIN` en `ELFARO`); la política cubre la administración Faro, no un alcance por compañía.
- Preflight oficial de SQL DEV (2026-12-14): `MarVirtualDb_Dev`, usuario efectivo `marvirtual_dev`, PASS. Script: [`evidence/sql-preflight-spec013.mjs`](../handoffs/013-ligue-compania-aplicacion/evidence/sql-preflight-spec013.mjs); no conserva credencial.
- Inspección read-only de `sys.columns`, `sys.indexes` y `sys.foreign_keys`: `security.CompanyApplications(GeneralCompanyId uniqueidentifier NOT NULL, ApplicationId uniqueidentifier NOT NULL, IsActive bit NOT NULL DEFAULT(1), EnabledAt datetime2 NOT NULL DEFAULT SYSUTCDATETIME())`; PK única compuesta `(GeneralCompanyId, ApplicationId)` y FK a `security.GeneralCompanies(Id)` / `security.Applications(Id)`. Ambos catálogos exponen `Id`, `Code`, `Name`, `IsActive`, `CreatedAt`; ambos tienen claves únicas registradas. No se encontró procedimiento SQL para creación del vínculo.

## Hechos y límites

La evidencia confirma esquema y claves en DEV; no existe operación compatible de escritura observada. La operación nueva debe usar la clave compuesta existente, validar ambos catálogos activos y autorización Faro en servidor, y tratar un vínculo inactivo como conflicto no reactivable por este flujo. No se requiere tabla ni cambio de esquema. La escritura debe persistir por un procedimiento almacenado parametrizado conforme a la arquitectura.
