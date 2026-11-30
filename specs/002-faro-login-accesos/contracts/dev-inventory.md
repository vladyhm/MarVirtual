# Inventario local de contratos DEV y brechas — SPEC 002

**Fecha:** 2026-11-28 · Zona: `America/Mexico_City`.  
**Productor:** Coordinator · **Método:** lectura estática de código/DDL.
**Destino de integración futura:** Mantarraya existente en DEV.

No se ejecutaron API, SQL, autenticación, despliegues ni consultas remotas.
«Encontrado» significa presente en la copia local; no acredita despliegue,
conectividad, permiso EXECUTE o compatibilidad de la instancia DEV.
Ningún contrato de este inventario se consume en el prototipo L1.

## Fuentes y límites

- `API/Mantarraya.Auth.Api/Controllers/AuthController.cs`.
- `API/Mantarraya.Auth.Api/Data/AuthRepository.cs`.
- `API/Mantarraya.Auth.Api/Program.cs` y `Mantarraya.Auth.Api.csproj`.
- `API/DataBase/security.*.sql` y `API/DataBase/security/`.
- Controladores `API/Mantarraya.Auth.Api/Controllers/Rag/`.

El proyecto local es ASP.NET Core net8.0 con Dapper/SqlClient y autenticación
JWT. Sus versiones se constataron en el csproj, no se actualizaron.
El csproj referencia `Shared/Hineba.AlphaInventory/`, no localizado bajo
la raíz actual: una compilación futura requiere resolver esa dependencia.
`MarVirtualWeb/` está vacío al revisar; no se constató versión Angular
instalada. No se fija una versión por extrapolación desde HINEBA.

No se inspeccionaron valores de secretos ni cadenas de conexión.
Base URL DEV, CORS para Faro, registro OAuth, redirecciones y disponibilidad
real siguen sin validación. `Auth:ApplicationId` es una clave de configuración
usada por el código, no autorización para utilizar su valor.

## HTTP existente y reutilización potencial

Todas las rutas siguientes proceden de `AuthController.cs`, cuyo prefijo
es `api/[controller]`. No son endpoints nuevos ni contratos Faro aprobados.

| ID | Método/ruta local | Entrada/salida observada | SP / limitación para Faro |
|---|---|---|---|
| CT-001 | POST `api/Auth/login` (línea 138) | `UserName`, `Password`, `ApplicationCode`; retorna `token`/`accessToken`, refresh, usuario, código y roles. | Resuelve app y membresía con `Auth_GetApplicationIdByCode`, `Auth_GetApplicationCodeById`, `Auth_GetUserWithRoles`; guarda refresh. Es login por contraseña, no recibe identidad Google. La rama GUEST existente no es acceso Faro. |
| CT-002 | POST `api/Auth/refresh` (260) | `RefreshToken`, `ApplicationCode`; rota access/refresh. | `Auth_GetRefreshToken`, `Auth_GetUserById`, `Auth_GetUserWithRoles`, `Auth_RevokeRefreshToken`, `Auth_SaveRefreshToken`, `Auth_LogLogin`. Revalida membresía y estados; no acredita política Faro aún. |
| CT-003 | POST `api/Auth/logout` (327) | Mismo DTO de refresh; 200 al terminar. | Busca/revoca refresh de la aplicación; el código no invalida un access JWT ya emitido. No cierra la cuenta Google. |
| CT-004 | GET `api/Auth/my-screens` (589), `[Authorize]` | Toma sujeto y `applicationId` del JWT; retorna `userId`, `applicationId`, `screens`. | `Auth_GetUserScreens(@UserId,@ApplicationId)`; devuelve Id, Code, Route, Title, SortOrder. Consulta pantallas del propio sujeto/app, no permisos administrables de terceros ni alcance Faro. |
| CT-005 | POST `api/Auth/register` (56) | `UserName, Email, Password, RoleName, ApplicationCode, Name, Phone, CompanyId`. | `User_Create`, `User_AssignRole` y confirmación de correo. No tiene `[Authorize]` en método/clase; bloquea rol público SysAdmin, restringe app configurada y envía confirmación TPRefacciones. No reutilizar como autorregistro Faro ni alta administrativa general. |
| CT-006 | PUT `api/Auth/user-lock-unlock`, `user-delete-restore`, `sales-activation`, `user-status-action` | `[Authorize]`; actor desde JWT, TargetUserId y valor/acción; resultado con éxito/mensaje/campos operativos. | SP `User_UpdateBlockedStatus`, `User_UpdateDeletedStatus`, `User_UpdateSalesActivation`, `User_UpdateByAction`. Su autorización por nombres Admin/Sales sin delimitar aplicación objetivo no acredita autoridad Faro. No consumir sin revisión y alcance aprobado. |
| CT-007 | GET `api/Auth/pending-sales-activation-users`, `sales-activated-users` | Listas específicas de activación comercial. | `User_GetPendingSalesActivation`, `User_GetSalesActivatedUsers`; no son búsqueda administrativa general paginada. |

Tokens y secretos son metadatos del contrato, nunca valores de evidencia.
El transporte/almacenamiento de sesión Faro queda pendiente de diseño L3;
no mostrar, registrar ni usar credenciales reales en el prototipo.

## Tablas y relaciones verificadas en los scripts

| Objeto / fuente en `API/DataBase/` | Hallazgo verificable | Límite |
|---|---|---|
| `security.Users.Table.sql` | Users con Id GUID, username/correo únicos, IsActive/IsBlocked/IsDeleted y campos de activación; contraseña interna obligatoria; CompanyId apunta a REFA.Companies. | No aparece vínculo a identificador Google. No leer/exportar datos sensibles. |
| `security.Applications.Table.sql` | Applications con Id GUID, Code único, Name e IsActive. | No se constata registro/código Faro ni CRUD general. |
| `security.ApplicationUsers.Table.sql` | PK (ApplicationId, UserId), IsActive y FKs hacia Users/Applications. | Membresía en una aplicación no autoriza otra ni demuestra facultad de operador Faro. |
| `security.Roles.Table.sql` y `security.UserRoles.Table.sql` | Roles por ApplicationId, nombre único por app; UserRoles usa ApplicationId y FK compuesta hacia Roles(ApplicationId,Id). | UserRoles no tiene FK compuesta hacia ApplicationUsers; no demuestra membresía activa por sí solo. |
| `security.Screens.Table.sql` | Pantallas con ApplicationId, Code único por app, Route, Title, IsActive y SortOrder. | No prueba rutas Faro ni catálogo completo TURNNO. |
| `security.RoleScreens.Table.sql` | PK RoleId/ScreenId; FKs individuales hacia Roles y Screens. | DDL leído no impone misma app en esas FKs. Un comentario menciona trigger, pero no se encontró su definición; verificar DEV antes de concluir que existe. |
| `security.RefreshTokens.Table.sql` y SP Auth_* | Sesiones/renovación separadas por aplicación en parámetros. | No equivalen a administración de sesiones ni logout inmediato del JWT. |

`GeneralCompanies`/`CompanyApplications` se conservan como contexto aportado
por PO; no se localizaron sus DDL en esta copia. No inventar relación con Users.

## SP presentes y límites

- `Auth_GetApplicationIdByCode(@ApplicationCode)`: catálogo activo por código.
  `Auth_GetApplicationCodeById(@ApplicationId)` está definido en
  `API/DataBase/security/AuthApplicationCatalog.sql`; su comentario lo llama
  script preparado, no aplicado. Verificar existencia efectiva en DEV.
- `Auth_GetUserWithRoles(@UserName,@ApplicationId)`: hay archivos CREATE y
  ALTER; filtran ApplicationUsers activo y roles de esa aplicación. No se
  puede determinar cuál está desplegado sólo desde el nombre del archivo.
- `Auth_GetUserScreens(@UserId,@ApplicationId)`: une membresía, UserRoles,
  RoleScreens y Screens con filtro de app/actividad. No consulta Users para
  validar estado global ni prueba autorización administrativa por operación.
- `User_Create`: inserta Users y ApplicationUsers; `User_AssignRole` busca
  rol por nombre/app y evita duplicado. No contienen política Faro ni una
  transacción explícita que cubra alta + membresía + rol. El segundo no
  acredita membresía activa del destinatario.
- Los SP de estado conservan quién bloqueó/activó/eliminó cuando operan.
  Eso no autoriza una nueva bitácora. Revisar errores, aislamiento y política
  global antes de cualquier reutilización.

## Brechas documentadas para una futura fase funcional L3

| ID | Brecha real / incertidumbre | Cierre requerido antes de implementar |
|---|---|---|
| GAP-001 | No se encontró login Google en AuthController, Program, repositorio o dependencias del proyecto. Google encontrado en Firebase corresponde a mensajería, no inicio de sesión. | Definir integración en la API Mantarraya existente y vínculo con cuenta previamente autorizada; contrato todavía sin nombre/ruta. |
| GAP-002 | No se encontró vínculo estable de sujeto Google a Users ni registro/permiso Faro demostrado. | Definir cuentas/dominio, bootstrap y modelo sin autorregistro; cualquier cambio SQL requiere especificación y aprobación. |
| GAP-003 | JWT valida firma/emisor/audiencia/vigencia; política default excluye GUEST. No se encontró política administrativa Faro. | Autorizar por operación y aplicación objetivo con estado vigente; un nombre de rol compartido no basta. |
| GAP-004 | No se localizaron contratos generales para buscar usuarios, listar/crear aplicaciones, cambiar membresías, administrar roles o CRUD de pantallas. | Definir sólo operaciones aprobadas, paginación, DTOs, SP, errores, atomicidad e idempotencia; no inventar endpoints existentes. |
| GAP-005 | Login/refresh contienen elegibilidad comercial/estado en Controller. | Revisar futura adecuación a Constitution 1.1.0: reglas sobre datos en SP; API conserva identidad/sesión, formato y autorización. No copiar reglas comerciales TPRefacciones a Faro. |
| GAP-006 | Logout revoca refresh; falta política de JWT restante y revocación al cambiar estado/roles. | Resolver C-003/C-007 y comprobar CF-004/CF-005 en DEV autorizado. |
| GAP-007 | Scripts/comentarios discrepan sobre trigger RoleScreens y despliegue del catálogo Auth. | Preflight real en destino autorizado; conservar restricciones existentes; nunca afirmar instalación por leer un comentario. |
| GAP-008 | No se encontró RAG-MarVirtual ni contrato de consulta de accesos con alcance por operador. | Fase posterior. RAG de refacciones y TURNNO no son sustitutos; `RagDataController` incluye cambios de carrito/pedidos. |
| GAP-009 | DEV operativo, CORS, OAuth y dependencia Shared sin verificar/resolver. | Fijar destino sin secretos y validar sólo después de aprobación; no ejecutar suites heredadas que puedan tocar servicios. |

Como referencia técnica para la fase futura, Google requiere verificación del
ID token en servidor (firma, audiencia, emisor, expiración y dominio cuando
aplique), y recomienda `sub` como identificador estable; el correo o su sufijo
no sustituyen la comprobación de identidad. Esto no selecciona un flujo ni
autoriza autorregistro.
[Documentación oficial de Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

## Dictamen de inventario

Reutilización **potencial** de sesión/pantallas del API existente, con brechas
materiales para identidad Google y administración Faro. No hay demostración
de compatibilidad DEV de extremo a extremo. El diseño L1 no depende de resolver
estas brechas y no puede presentarse como seguridad funcional entregada.
