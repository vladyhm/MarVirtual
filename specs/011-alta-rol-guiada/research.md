# Research — SPEC 011 Alta guiada de Roles

**Fecha:** 2026-12-12 · America/Mexico_City  
**Tipo:** lectura estática local; sin consulta a SQL DEV, API runtime ni cambios.

## Hallazgos

1. `D:/Proyectos/API_dev/DataBase/security.Roles.Table.sql` define `Id int IDENTITY`, `Name nvarchar(50) NOT NULL`, `Description nvarchar(200) NULL`, `ApplicationId uniqueidentifier NOT NULL`, FK a `security.Applications` y unicidad `(ApplicationId, Name)`.
2. `security.RoleScreens` es una tabla de asignación aparte, con PK `(RoleId, ScreenId)`. El alta no debe escribirla.
3. En los controladores/repositorios revisados no se encontró endpoint de alta del catálogo de Roles. `AuthRepository` invoca `security.User_AssignRole`, que asigna un Rol existente y no crea la entidad del catálogo.
4. La política `RagMarVirtualAccessPolicy` identifica una sesión Faro con `FARO_ADMIN`; la policy general no demuestra por sí sola el alcance específico permitido para crear un Rol.
5. SPEC010 aporta patrones de captura temporal, selección estructurada de Aplicación y manejo de respuesta incierta, pero su implementación y pruebas parciales no son prueba de SPEC011. Se reusarán componentes/contratos solo después de confirmar compatibilidad.

## Consecuencia de diseño

La inspección estática no halló operación equivalente; el Plan propone agregarla a la API compartida y persistir mediante la capa/recurso SQL existente, sin API paralela ni acceso SQL desde Angular. El contrato exacto, SP, estado temporal e idempotencia se cotejan con los patrones existentes después de aprobar y completar el preflight. No se modifica la tabla ni se añade una segunda restricción única.

## Límites

Esta revisión no inspeccionó estado de DEV ni filas de negocio, no ejecutó procedimientos, no desplegó, no validó contraseña/credenciales y no confirmó autorización real en runtime.

