# Research — SPEC 009 Alta guiada de Aplicaciones

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** investigación documental; no se consultó SQL DEV ni se ejecutaron pruebas.

## Aplicaciones: columnas y restricciones

Fuente: `D:\Proyectos\API_dev\DataBase\security.Applications.Table.sql`.

| Columna | Regla comprobada | Decisión de captura |
|---|---|---|
| `Id` | `uniqueidentifier`, default `newsequentialid()`, PK | No solicitar; lo crea SQL. |
| `Code` | `nvarchar(50) NOT NULL`, restricción única `UQ_Applications_Code` | Solicitar; máximo de 50 unidades UTF-16; requerido; duplicado se rechaza en servidor/SQL. |
| `Name` | `nvarchar(100) NOT NULL`; el DDL no declara unicidad | Solicitar; máximo de 100 unidades UTF-16; requerido; no tratar como único sin otra regla aprobada. |
| `IsActive` | `bit NOT NULL`, default `1` | No solicitar; una aplicación nueva inicia activa por default. |
| `CreatedAt` | `datetime2(7) NOT NULL`, default `sysutcdatetime()` | No solicitar; lo genera SQL. |

No se observó una regla de trim, normalización o conversión de mayúsculas en el DDL. Por eso el diseño rechaza vacío/exceso y conserva el valor presentado, sin truncar ni normalizar silenciosamente; el contrato SP debe preservar la semántica del índice y collation vigentes.

## API y persistencia actuales

- El proyecto `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj` usa .NET 8.0.
- La inspección de la API/SQL oficial no localizó endpoint ni SP de alta de `security.Applications`; las inserciones encontradas eran semillas/datos de prueba y no constituyen una operación de producto.
- El registro guiado de Compañías existente está en `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs` y su persistencia pasa por repositorio/SP. Su endpoint y contrato de compañía no son contrato de alta de aplicaciones.
- La autorización de CHAT para registro de Compañías está enlazada al gate servidor `MARVIRTUAL.Chat_AssertFaroAdmin`. El PO definió que toda cuenta con acceso a CHAT puede realizar las acciones disponibles, incluido el alta; el gate actual debe verificarse contra esa semántica. Si la implementación técnica exige un rol adicional, alinearla a la autorización CHAT aprobada antes de despacho. Mantener comprobación en cada petición.
- No se encontró una operación de borrado explícita de conversación temporal. La operación existente de guardar un turno puede crear la conversación con el comando inicial; la relación `ChatMessages`→`ChatConversations` tiene cascada. Por tanto, borrar por un ID enviado por el navegador sería insuficiente y riesgoso.
- La propuesta registra en servidor la marca de origen temporal de la conversación al crearla para «+» sin selección, y permite borrar solo si identidad, aplicación, marca temporal y flujo cancelable coinciden. Debe comprobarse la estructura exacta de conversación en preflight/desarrollo y puede reutilizarse estructura existente si acredita las mismas garantías.

## Decisiones de diseño

1. Crear operación versionada en la API Mantarraya existente; no exponer SQL al navegador.
2. Seguir el patrón de estado transitorio de operación/vista del registro guiado existente mediante estado de Application específico, y ejecutar inserción mediante SP en `security`, manteniendo la tabla y sus constraints existentes. Validar formato en API y restricciones de negocio/integridad en SP/SQL.
3. Separar registro de propuesta de confirmación. Confirmar por `operationId` idempotente y consultar resultado ante timeout ambiguo.
4. La cancelación de chat temporal requiere marcador de servidor y comprobación de propietario/app/CHAT; limitar operación a la conversación creada por el flujo y transacción. Un estado faltante o incongruente produce rechazo seguro, no borrado por fallback.
5. Compartir el comportamiento de cancelación con Compañías mediante adaptación del endpoint/SP común o capa de servicio existente; no reutilizar el endpoint de alta de Compañías para insertar Aplicaciones.
6. No persistir auditoría administrativa. El estado técnico temporal se conserva solo lo necesario para resolver el flujo, idempotencia/expiración y limpieza segura, según retención que valide el diseño detallado.

## Brechas a verificar antes de `READY_FOR_DEV`

- Preflight SQL autenticado e independiente en DEV; validar definición efectiva, índices/collation, permisos SP y estructura real de conversaciones; no se ejecutó en este análisis documental.
- Revisar el contrato de autorización de CHAT en la rama activa de API y compatibilidad con cuentas positivas/negativas.
- Confirmar si hay una tabla/metadato reutilizable para el origen temporal; si requiere nueva tabla o SP, declarar script/rollback explícitos en el paquete aprobado.
- Captura y fuentes exactas de PreClinic Angular para la ampliación puntual del panel lateral y acción «+» de Aplicaciones; aprobación visual específica si el elemento nuevo excede el patrón aprobado.
- Fixtures sintéticos recuperables para alta `Code` libre/duplicado, cancelación y control de conversación ordinaria.
