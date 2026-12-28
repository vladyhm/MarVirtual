# Modelo de datos — SPEC 017

## Evidencia de esquema DEV
Inspección de metadatos SQL de solo lectura. Nombre físico confirmado `security.UserCompanyApplications`.

| Campo | Tipo | Regla |
|---|---|---|
| GeneralCompanyId | uniqueidentifier NOT NULL | Parte de PK y FK compuesta a CompanyApplications |
| ApplicationId | uniqueidentifier NOT NULL | Parte de PK y de ambas FK compuestas |
| UserId | uniqueidentifier NOT NULL | Parte de PK y FK compuesta a ApplicationUsers |
| IsActive | bit NOT NULL | Default 1 |
| CreatedAt | datetime2 NOT NULL | Default sysutcdatetime() |
| CreatedByUserId | uniqueidentifier NOT NULL | FK a security.Users.Id; actor de sesión |
| UpdatedAt | datetime2 NULL | No se modifica en este flujo |

PK (GeneralCompanyId, ApplicationId, UserId). FK (GeneralCompanyId, ApplicationId) a security.CompanyApplications; FK (ApplicationId, UserId) a security.ApplicationUsers. Las FK no garantizan por sí mismas que las filas estén activas. Validar estados en servidor durante la transacción. No se observaron triggers ni CHECK en la inspección.

## Estados
MISSING permite guardar si las bases están activas. ACTIVE informa existente sin escritura. INACTIVE exige revisión externa, sin reactivación. INVALID indica entidad o relación base no elegible. UNKNOWN obliga a consultar antes de reintentar.

