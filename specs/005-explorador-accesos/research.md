# Research — SPEC 005 Explorador de accesos

**Fecha/zona:** 2026-12-01 · America/Mexico_City  
**Fuente primaria:** consulta de metadatos de `MarVirtualDb_Dev` por túnel local,
con credenciales de `.secrets` no impresas. Resultado PASS de conexión; lectura
de `sys.*`, catálogo de aplicaciones y metadata de objetos únicamente.

## Comparación de código activo previa a implementación

- `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182` completado
  2026-12-01 18:30 hora local. Snapshot: `comparaciones/spec005-20261201-183035/`;
  archivo `Mantarraya-Mac-20261201-183035.tar.gz`, SHA-256
  `19CCB5DA7C2BCFCC8814DBF7F9942028CB5F3DE5F38B0CC84E360C0E8A35256B`.
- `RagMarVirtualController.cs`, `RagMarVirtualRepository.cs`,
  `RagChatContracts.cs` y `FoundryRagChatIntentClassifier.cs` coinciden con la
  referencia activa. `Utilerias` coincide 6/6 archivos y
  `Hineba.AlphaInventory` 2/2. La API principal tiene diferencias preservadas
  en `HinebaCatalogRepository.cs`, `CatalogContracts.cs`,
  `HinebaCatalogSqlErrorMapper.cs` y `Mantarraya.Auth.Api.csproj`; no se
  sobrescriben ni se declaran homologadas.
- El snapshot contiene los tres componentes del mapeo Docker. `API_dev/.git`
  está vacío y `git -C API_dev` no reconoce un repositorio; estado registrado
  como `NO_DISPONIBLE`, sin inicializar Git.
- La persistencia actual de conversaciones contiene dueño/aplicación/título y
  mensajes/intención, sin contexto estructurado; requiere tabla/SP propios en
  `MARVIRTUAL` según Q-003.

## Código activo local revisado

- Faro Angular: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` y `.html`; llamadas en `features/access-admin/services/access-admin-chat.service.ts`.
- Mantarraya: `D:\Proyectos\API_dev\Mantarraya.Auth.Api`.
- Controlador actual: `Controllers/Rag/RagMarVirtualController.cs`, ruta
  `api/RAG-MarVirtual`, `[Authorize(Policy = RagMarVirtualAccessPolicy.Name)]`.
- Servicio Foundry: `Services/FoundryRagChatIntentClassifier.cs`; hoy sólo
  clasifica `listar_pantallas`, `diagnosticar_acceso` o `fuera_de_alcance` y
  envía únicamente la pregunta actual.
- Repositorio: `Data/RagMarVirtualRepository.cs`; consulta
  `[MARVIRTUAL].[Chat_QueryUserAccess]` y SP de historial.
- Contratos: `Models/RagMarVirtual/RagChatContracts.cs`; el request actual
  contiene `Question` y `ConversationId`.
- Autorización de chat vigente: política `RagMarVirtualAccessPolicy` y SP
  `MARVIRTUAL.Chat_AssertFaroAdmin`; exige sesión de `ELFARO`, rol
  `FARO_ADMIN`, identidad activa/no bloqueada/no eliminada y activaciones
  requeridas. Revalidar en cada nueva consulta.

## Aplicaciones activas en el catálogo DEV

| Code | Name en DEV |
|---|---|
| `ELFARO` | `ELFARO` |
| `HINEBA` | `HINEBA` |
| `HINEBAAPP` | `HINEBAAPP` |
| `REVANNCHA` | `REVANNCHA` |
| `TPREFACCIONES` | `TPRefacciones` |
| `TURNNO` | `TURNNO` |

Los códigos/nombres se usan literalmente como aparecen en el catálogo. El PO
confirmó que no se creen alias Web/App ni mapeos manuales; la consulta lista los
registros activos conforme al catálogo, incluido ELFARO si está activo.

## Modelo físico relevante confirmado

| Tabla DEV | Identificadores / restricciones relevantes | Relación usada |
|---|---|---|
| `security.GeneralCompanies` | `Id` PK; `Code` único; `Name`, `IsActive` | Empresa general |
| `security.CompanyApplications` | PK compuesta `(GeneralCompanyId, ApplicationId)`; FK a ambas tablas; `IsActive` | Compañía ↔ Aplicación |
| `security.Applications` | `Id` PK; `Code` único; `Name`, `IsActive` | Aplicación |
| `security.Screens` | `Id` PK; FK `ApplicationId`; `(ApplicationId, Code)` único; `IsActive` | Aplicación → Pantallas |
| `security.Roles` | `Id` PK; FK `ApplicationId`; únicos `(ApplicationId, Id)` y `(ApplicationId, Name)`; no tiene `IsActive` | Aplicación → Roles |
| `security.RoleScreens` | PK compuesta `(RoleId, ScreenId)`; FK a Roles y Screens | Pantalla ↔ Rol |
| `security.UserRoles` | PK `(ApplicationId, UserId, RoleId)`; FK a User y FK compuesta de rol/aplicación | Rol ↔ Usuario por aplicación |
| `security.ApplicationUsers` | PK compuesta `(ApplicationId, UserId)`; ambos FK; `IsActive` | Aplicación ↔ Usuario/membresía |
| `security.Users` | `Id` PK; `UserName` y `Email` únicos; campos de estado | Usuario |
| `security.DeviceRegistrations` | `Id` PK; FK `UserId`; `InstallationId`, `PushToken`, `Platform`, `IsActive`, `LastSeen`, `AppVersion`, marcas de tiempo | Usuario ↔ Registro de dispositivo |

La imagen y estas FK/PK coinciden para las seis relaciones descritas. No hay una
relación E-R en DEV entre `security.Users` y `security.GeneralCompanies`:
`Users.CompanyId` es `int` y referencia `REFA.Companies(id)`, otro catálogo. Por
ello `CompanyApplications` no prueba que un usuario o su membresía pertenezca a
esa compañía. No unir los catálogos ni filtrar usuarios por compañía sin una
decisión y modelo aprobados.

## SP y contratos existentes encontrados

| SP | Estado / reutilización posible |
|---|---|
| `MARVIRTUAL.Chat_AssertFaroAdmin` | Existe; apropiado para revalidar administrador Faro en el flujo RAG. |
| `MARVIRTUAL.Chat_QueryUserAccess` | Existe; únicas reglas actuales de chat que calculan `HasEffectiveAccess` y motivos de acceso. Acepta dos intents antiguos; debe refactorizarse para el camino del explorador. La selección join puede repetir una pantalla por rol; backend hoy la agrupa, pero la salida SQL no es canónica/deduplicada. |
| `security.Auth_GetUserScreens` | Existe, toma usuario y aplicación y devuelve `DISTINCT` pantallas activas con membresía activa. No valida operador administrador ni revisa todos los estados de elegibilidad usados por `Chat_QueryUserAccess`; no sustituir el cálculo sin reconciliar criterios. |
| `security.DeviceRegistrations_GetActiveFcmTokensByUser` | Existe, pero devuelve `PushToken`; prohibido reutilizarlo para respuesta del chat. |
| `security.DeviceRegistration_Upsert` | Escritura de registro con token; fuera de alcance. Metadata y definición revisadas en DEV: `IsActive` es `bit`, `AppVersion` es `nvarchar(20)` y `LastSeen` es `datetime2`; el SP asigna `SYSDATETIME()` a `LastSeen` al insertar y actualizar. Semántica: fecha/hora local SQL de la última alta/actualización del registro de notificaciones. No se leyeron registros. |
| `REFA.GetActiveCompanies` | Devuelve `REFA.Companies`; no sirve para compañías generales de la relación de acceso. |

No se encontraron SP de lectura para consultar las seis relaciones generales.
La API sólo consume actualmente `Chat_QueryUserAccess` más los SP de historial.
Si no aparecen consumidores/contratos adicionales al hacer `Traer` antes de
cambiar API, serán necesarios SP de lectura parametrizados y bajo `MARVIRTUAL`
para las relaciones faltantes. No se definieron nombres, firmas, joins ni tablas
nuevas en esta fase.

## Hallazgos que guían diseño

1. El endpoint actual `POST /api/RAG-MarVirtual/chat` es el punto único de
   consulta y ya usa Bearer/session y `FARO_ADMIN`. Se propone extenderlo; los
   endpoints `conversations/list` y `conversations/open` ya existen.
2. La intención actual de diagnóstico directo no es genérica; el classifier y
   `BuildAnswer` tienen una rama exclusiva `diagnosticar_acceso`. Se eliminará
   como camino de producto y se conservará/refactorizará sólo el cálculo
   compartido de acceso efectivo para la relación Usuario → Aplicación →
   Pantallas.
3. La implementación actual del SP de acceso efectivo contiene duplicados
   posibles por múltiples roles, mientras la API deduplica en memoria. La regla
   única debe quedar en SP conforme a la Constitución y el SP debe devolver una
   pantalla una sola vez.
4. No se altera ninguna tabla ni SP durante este análisis. DB response fue sólo
   catálogo/metadata; no se leyeron datos personales ni tokens.

## Pendiente de verificación antes de primer cambio API

Con la aprobación del SPEC, Development ejecutará
`Mantarraya-Dev.ps1 -Accion Traer` a una carpeta aparte, cotejará la versión
activa con `D:\Proyectos\API_dev`, validará mapeo Docker y volverá a contrastar
firmas/definiciones. El digest actual de la Mac no se presume por el último
reporte de SPEC 004.

## Git / estado de workspace

`MarVirtualPlatform` está en Git, rama `main`, HEAD
`469a8b19274cc729180b4f3e11f6936b812d645d`. El árbol ya contiene cambios y
borrados ajenos a esta SPEC; no se limpiaron, descartaron ni se les atribuyó
autoría. La implementación futura de API usará una rama SPEC en
`D:\Proyectos\API_dev` si Git está disponible allí; volver a verificar su rama,
HEAD y árbol antes de cualquier edición.
