# Modelo de datos — SPEC 003 Login Google Faro

**Estado:** modelo lógico provisional L3; los objetos reales se confirman en
`MarVirtualDb_Dev` antes de preparar/aplicar scripts mutables.

## Entidades y procedencia

| Entidad | Estado | Campos/relaciones permitidos por la evidencia |
|---|---|---|
| Usuario interno | Existe en scripts locales; DEV por verificar. | `security.Users.Id` es `uniqueidentifier` en el script local. No agregar columnas. Estados localmente observados: activo, eliminado, bloqueado, email activado y `SalesActivationStatus`. |
| Membresía de aplicación | Modelo local observado; DEV por verificar. | `security.ApplicationUsers` relaciona UserId y ApplicationId e incluye estado activo según scripts locales. Faro debe tener su propia membership; no se deduce un `ApplicationCode`. |
| Aplicación | Catálogo verificado en `MarVirtualDb_Dev`. | El GUID provisto existe como `Id` activo; su código es `ELFARO`. No crear aplicación duplicada. |
| Roles y pantallas | Metadata y relaciones DEV verificadas. | `ELFARO` tiene cero roles y cero pantallas; el PO aprobó crear explícitamente `FARO_ADMIN` y `ACCESOS_SISTEMAS` y concederlos al operador en DEV, de forma reversible. Aún no aplicado. |
| Identidad externa | Requisito confirmado; candidato condicional. | Tabla `security.UserExternalIdentities`: `UserId` FK a `security.Users(Id)`, `Provider`, `ProviderSubject` textual, `CreatedAt` UTC; PK compuesta `(Provider, ProviderSubject)`. Campos obligatorios. Sólo crear si falta equivalente compatible. No guarda token, contraseña ni secreto. |
| Invitación | Requisito; esquema no identificado. | Debe estar ligada a UserId interno y ELFARO, código aleatorio almacenado como hash, destinatario verificado, vencimiento y consumo de un uso. El PO aprobó entrega inicial por la cola de correo existente; revisar configuración DEV antes de enviar. |
| Challenge/nonce | Control aprobado por PO; equivalencia DEV pendiente de implementación. | Un uso, vencimiento corto, asociado a Faro e invitación opcional; persistido si no hay mecanismo equivalente. No fijar columnas antes del preflight. |
| Sesión Mantarraya | Contrato local; API local designada por PO. | PO aprobó access token en memoria y refresh en `sessionStorage` hasta cierre de pestaña; challenge persistido de un uso. Google ID token sólo se valida en login y no se usa después como bearer. |

## Restricciones de integridad y autorización

- `(Provider, ProviderSubject)` identifica un solo usuario externo y debe ser
  único globalmente por proveedor.
- `UserId` debe referir a usuario interno existente; PK/FK preservan integridad.
- SP crea vínculo y consume invitación/challenge requerida en una transacción.
- El SP comprueba existencia, estado y elegibilidad del usuario/membership para
  Faro en login y renovación con los mismos criterios.
- Una membresía/rol de una aplicación no autoriza otra aplicación.
- No se registra ni transporta `UserId`, `ApplicationId`, email, permisos,
  invitation code, credential ni token en path/query.

## No inferido

No se agregan nombres de tablas/SP para invitación o nonce, relación de correo,
política de unicidad del correo, entidad de operadores Faro, tiempo de sesión,
ni códigos de estado SQL. Se fijan tras inspección y respuestas en `clarify.md`.
