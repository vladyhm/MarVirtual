# Plan — SPEC 001 Plataforma de control de accesos

**Estado:** DRAFT · **Nivel propuesto:** L3 · **Bloquea implementación hasta aprobación PO.**

## Arquitectura propuesta

```text
MarVirtualWeb/ (Angular, navegador)
  ├─ core: sesión, cliente HTTP, guardas, interceptores, configuración
  ├─ features: login, dashboard, users, applications, roles, screens
  └─ shared: piezas visuales realmente compartidas
          │ HTTPS / JSON; contratos autenticados aprobados
          ▼
API/ (API propio de Marvirtual, basado en Mantarraya; .NET 8 / ASP.NET Core)
  ├─ controladores de administración central
  ├─ aplicación: validación de casos de uso y autorización
  ├─ repositorios Dapper/SqlClient con parámetros
  └─ autenticación/autorización existente; errores seguros
          │ procedimientos almacenados
          ▼
SQL Server: esquema security compartido en ambiente DEV durante esta etapa
```

Angular nunca accede directamente a SQL. El API de Marvirtual se mantiene en `API/`, deriva de la base existente Mantarraya y apunta a DEV por ahora. Para UI, HINEBA aporta la estructura por dominios y el patrón de pantallas habilitadas desde `my-screens`; para API, el patrón existente usa ASP.NET Core .NET 8, Dapper y `Microsoft.Data.SqlClient` y SP. No copiar código acoplado a HINEBA sin extraer sus contratos genéricos. El conocimiento RAG de este producto residirá en el RAG nuevo `RAG-MarVirtual`; definir en la tarea técnica su implementación y fuentes.

## Dominios Angular sugeridos

- `core`: configuración por ambiente sin secretos, cliente HTTP, modelo de sesión, guards/interceptors alineados con Auth.
- `features/auth`: acceso administrativo, sólo si el contrato de autenticación actual lo soporta.
- `features/dashboard`: resumen.
- `features/users`: búsqueda, detalle y membresías por sistema.
- `features/applications`: selector y metadatos de aplicaciones.
- `features/roles`: catálogo de roles y asignaciones a usuarios.
- `features/screens`: catálogo de pantallas y matriz rol-pantalla.
- `shared`: tabla, diálogo, estados, controles comunes reutilizados entre dominios.

Las rutas autenticadas del portal también deberán configurarse en la BD y ser devueltas al usuario por el contrato de pantallas correspondiente, si la misma política `my-screens` se extiende a este portal. Definirlo antes de implementación; nunca permitir acceso sólo porque una ruta exista en Angular.

## Modelo de información existente

| Entidad | Uso propuesto |
|---|---|
| `security.Users` | Identidad global, estado, datos básicos. Nunca se exponen hash/salt. `CompanyId` refiere a REFA y no decide acceso general. |
| `security.Applications` | Catálogo de sistemas corporativos. |
| `security.ApplicationUsers` | Membresía/estado del usuario en una aplicación; último acceso. |
| `security.Roles` | Roles pertenecientes a una aplicación. |
| `security.UserRoles` | Asignación de roles en el contexto de una aplicación. |
| `security.Screens` | Código, ruta, título, orden y estado de pantalla por aplicación. |
| `security.RoleScreens` | Permisos de pantalla del rol. |
| `security.GeneralCompanies`, `CompanyApplications` | Catálogo y habilitación de sistemas por empresa; fuera de la decisión de usuario en MVP sin vínculo definido. |
| `security.RefreshTokens`, `PasswordRecoveryCodes`, `DeviceRegistrations`, `ErrorLogs` | Fuera del MVP inicial según alcance acordado. |

La BD tiene restricciones para pertenencia de `UserRoles` a la aplicación, pero `RoleScreens` vincula rol/pantalla por separado y no fuerza en la FK que ambas pertenezcan a la misma aplicación. API debe validarlo y el diseño de datos debe decidir si se añade una restricción compuesta. No crear tablas de auditoría.

## Contratos API por definir en Analyze

- Lectura paginada de aplicaciones y usuarios; búsqueda/filtros.
- Detalle de cuenta y membresías, roles y pantallas efectivas.
- Alta/edición de cuenta usando flujo de contraseña seguro ya existente.
- Habilitar/deshabilitar membresía por aplicación.
- Asignar/quitar roles del usuario por aplicación.
- CRUD controlado de roles; CRUD controlado de pantallas.
- Reemplazo/actualización transaccional de las pantallas de un rol.
- Autorización central explícita, códigos de error, concurrencia, paginación, idempotencia y límites de lote.

No afirmar rutas ni payloads hasta revisar controladores, repositorios y SP existentes. Preferir contratos de caso de uso pequeños y DTOs allowlist; evitar endpoints que expongan directamente entidades SQL.

## Controles de seguridad y consistencia

- Autenticar mediante servicio existente y autorizar servidor-side cada operación administrativa.
- El portal no eleva privilegios de quien lo usa, no permite autoasignación del rol administrador, y aplica mínimo privilegio.
- Validar estado global, membresía y aplicación según reglas acordadas; aclarar atomicidad y efecto de sesiones activas.
- Verificar pertenencia usuario↔aplicación, rol↔aplicación y pantalla↔aplicación en API y en restricciones SP/BD aplicables.
- Operaciones compuestas de altas/asignaciones y matriz rol-pantalla son transaccionales; no se ejecuta SQL dinámico con identificadores o valores concatenados.
- Angular sólo muestra pantallas devueltas por autorización vigente. Direct URL y solicitudes manuales deben ser rechazadas por servidor.
- Proteger acciones de bloqueo/desactivación con confirmación que nombre el ámbito exacto.
- Errores al cliente genéricos y correlacionables; no loguear body sensible, tokens ni datos de autenticación.
- Sin bitácora funcional de cambios, conforme a requerimiento PO.

## Fases sugeridas

1. **Fundación e identidad:** repositorios `MarVirtualWeb/` y `API/`, conexión configurada al ambiente DEV, resolución de identidad administrativa, alta/entrada segura, aplicaciones reconocidas y permisos de acceso al portal; acordar creación/configuración de `RAG-MarVirtual`.
2. **Usuarios y membresías:** búsqueda, ficha, alta/edición aprobada, estado global y estado por aplicación.
3. **Roles y pantallas:** catálogo por aplicación, asignaciones usuario-rol y rol-pantalla, validaciones cruzadas.
4. **Resumen y operación:** indicadores, UX de error/carga y accesibilidad; completar integración y pruebas.
5. **TURNNO dispositivos:** SPEC posterior, fuera del MVP actual.

## Migración y despliegue

No se planean cambios destructivos ni migración de usuarios. Plan de implementación debe identificar SP existentes reutilizables y nuevos, ordenar despliegues API/SQL/Angular, compatibilidad hacia atrás, rollback y ambiente no productivo autorizado. Sin despliegue o cambios sobre servidor hasta autorización expresa del alcance y destino.

## Estrategia de verificación propuesta

- API: unidad para políticas y validación de pertenencia por aplicación; integración SQL aislada para SP y transacciones; contrato de errores/paginación.
- Seguridad: autenticación requerida, admin autorizado/no autorizado, IDOR/cambio de aplicación, rol/pantalla cruzados, acceso a ruta directa, datos secretos ausentes.
- Web: flujos a anchos escritorio/móvil, estados vacío/error/carga, navegación por permisos devueltos, diálogo de alcance global vs aplicación.
- Datos: contrastar conteos y muestras agregadas con snapshot sin extraer contraseñas, tokens ni códigos.
- L3: revisión independiente de seguridad y Tester con ambiente/fixture aprobados; nunca usar producción como prueba.

## Supuestos de tecnología

HINEBA Web está en Angular 22.2.5; la API existente documentada en HINEBA usa .NET 8, ASP.NET Core, Dapper 2.1.66, Microsoft.Data.SqlClient 6.1.3 y autenticación JWT. Versions son evidencia del referente y deben revalidarse contra el proyecto API que finalmente alojará la plataforma antes de fijar versiones.

