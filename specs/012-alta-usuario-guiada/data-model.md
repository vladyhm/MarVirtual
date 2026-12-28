# Modelo de datos — SPEC 012

**Estado:** modelo lógico documentado desde DDL local y cotejado con metadatos SQL DEV `PASS`, según el corte de `handoffs/012-alta-usuario-guiada/CURRENT_TASK.md` y `DEV_REPORT.md`. La evidencia primaria de algunos comandos de metadatos/migración se conserva como resultado del historial Developer, según su reporte; no se atribuye observación independiente ni se extiende a producción.

## Relaciones persistentes

| Objeto | Identidad/regla local conocida | Uso propuesto |
|---|---|---|
| `security.Users` | `Id uniqueidentifier`; `UserName nvarchar(100)` y `Email nvarchar(256)` requeridos y únicos; `Name`, `Phone`, hash y salt según campos/restricciones locales por cotejar; `CompanyId int NULL`. `EmailActivated` es `NOT NULL`, con default local 0. | Insertar solo cuando correo no corresponda a cuenta reutilizable. UserName deriva de Email; Password ingresado por control sensible se transforma en hash/salt de servidor. Cuenta nueva con `Name`, `Phone`, `CompanyId=NULL`, `EmailActivated=1`, `EmailActivatedAt=SYSUTCDATETIME()` y `SalesActivationStatus=1` por decisiones PO; no se envía correo. Cotejar longitudes y login en C-012-01. Nunca actualizar una cuenta existente. |
| `security.ApplicationUsers` | PK `(ApplicationId, UserId)`; membership de cuenta en Aplicación. | Insertar únicamente si falta; si existe activa, reusar. Si existe inactiva, detener sin reactivarla mientras no haya regla aprobada. |
| `security.UserRoles` | PK `(ApplicationId, UserId, RoleId)`; FK compuesta al Rol dentro de la Aplicación. | Insertar únicamente si falta; mantener los demás Roles. |
| `security.Roles` | Identidad numérica y vínculo a Aplicación. | Solo lectura: validar pertenece a la Aplicación elegida y que el actor pueda concederlo. |
| `security.RoleScreens` | PK `(RoleId, ScreenId)`. | Solo lectura: listar/conceder pantallas activas del Rol, con ApplicationId coincidente. No escribir. |
| `security.Screens` | Catálogo por `ApplicationId`, con `IsActive`. | Solo lectura: incluir únicamente activas de la misma Aplicación. |

## Transacción e invariantes

- En la confirmación, volver a validar actor/sesión, permiso para la Aplicación y Rol, estado activo de Aplicación/Rol/Pantallas, existencia del usuario y reglas de colisión.
- Si el usuario no existe, crear `Users`, membership `ApplicationUsers` y asignación `UserRoles` en una transacción SQL indivisible; aplicar defaults solo después del cotejo DEV. No guardar una fila Users sin todos los vínculos requeridos.
- Si existe, preservar cada dato del usuario y cada relación previa; agregar como máximo la membership y el Role solicitados. Nunca desactivar, reactivar, sustituir o limpiar accesos implícitamente.
- La misma solicitud/operación no genera duplicados bajo retry o concurrencia. La operación persistente de idempotencia debe guardar clave, actor, tipo, estado terminal y UserId/resultado; contrato y retención se fijan en Plan luego de revisar patrones.
- `RoleScreens` nunca se modifica. La lista de pantallas de revisión se recalcula en Guardar; cambios entre REVIEW y Guardar bloquean la mutación si el Role dejó de cumplir elegibilidad.
- No capturar CompanyId ni consultar `REFA.Companies`. Mantener `CompanyId=NULL` al insertar y el valor existente intacto.

## Semántica de identificación

La búsqueda por correo debe usar parámetros y semántica/collation efectivas de DEV. No normalizar ni descartar signos del correo con reglas inventadas. Si una coincidencia corresponde a cuenta bloqueada, inactiva o eliminada, o hay una incompatibilidad entre Email y UserName, fallar cerrado sin mostrar datos protegidos ni modificarla. El caso de correo previamente asociado a usuario eliminado requiere contrastar la constraint única real, ya que el DDL local declara unicidad Email sin filtro mientras que `User_Create` revisa `IsDeleted=0` antes de insertar.
