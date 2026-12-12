# Clarify — SPEC 005 Explorador de accesos

**Fecha/zona:** 2026-12-01 · America/Mexico_City · **Nivel:** L3  
**Estado:** decisiones Q-001..Q-005 resueltas; SPEC autorizado para Development
el 2026-12-01 y `READY_FOR_DEV` satisfecho.

## Confirmado por el Product Owner

| ID | Decisión confirmada |
|---|---|
| C-001 | Las seis relaciones y direcciones son las del diagrama «Explorador de accesos» enviado en este chat. El modelo E-R de la base es la fuente a contrastar y debe coincidir con el diagrama. |
| C-002 | El chat inicia por cualquier relación; no hay catálogo fijo de frases ni secuencia obligatoria. |
| C-003 | Respuesta primero, luego continuación contextual; soporta búsqueda de usuario y seguimiento Roles/Aplicaciones/Dispositivos, homónimos y cambios de selección. |
| C-004 | «Todas» se limita a lo que el administrador está autorizado a consultar. Se distingue no encontrado de consulta no ejecutable. |
| C-005 | Sólo lectura; dispositivos son registros, no sesiones; nunca exponer tokens/credenciales. |
| C-006 | La ruta Usuario → Aplicaciones → Pantallas visibles usa el cálculo de acceso efectivo de SPEC 004; se elimina del producto el flujo independiente `diagnosticar_acceso` al implementar SPEC 005. SPEC 004 permanece cerrada e inmutable. |
| C-007 | Reutilizar Angular, Mantarraya y la plantilla aprobada; sin cambios visuales no autorizados ni API paralela. Backend se trabaja en `D:\Proyectos\API_dev` y el candidato se prueba en DEV de Mac tras aprobar SDD. |
| C-008 | El permiso del chat no filtra al operador por su compañía. Cualquier operador con permiso vigente de chat puede consultar cualquier compañía y sus aplicaciones; Mantarraya revalida en cada consulta/seguimiento/API. La selección sólo acota la consulta. |
| C-009 | Aplicaciones se presentan tal como están en catálogo, sin alias ni mapeo manual; incluye los registros activos allí, incluido ELFARO si está activo. |
| C-010 | Excluir registros inactivos según las columnas de estado existentes. No inventar ni presentar estado para entidades/asignaciones sin columna de actividad; aplicar los filtros activos que sí existan en entidades relacionadas. |
| C-011 | Mantarraya guarda contexto estructurado por usuario autenticado y conversación: IDs internos seleccionados y selección pendiente; caduca y se limpia al cerrar sesión. Selecciones incompatibles se descartan. Seguimientos deterministas no vuelven a llamar Foundry; preguntas libres envían sólo el mensaje nuevo y una pista genérica opcional, nunca historial completo, IDs internos o resultados SQL. |
| C-012 | Se retira del producto el flujo exclusivo `diagnosticar_acceso` de SPEC 004 y las pantallas visibles se consultan desde Usuario → Aplicaciones → Pantallas visibles. No se alteran los artefactos cerrados de SPEC 004 ni se eliminan componentes/SP compartidos. |
| C-013 | No se atribuye un dispositivo a una aplicación si no hay relación física; el registro no representa sesión y nunca se expone su token. |

## Verificado en DEV (sólo lectura)

- `MarVirtualDb_Dev` abrió por el túnel local; se consultaron únicamente
  `sys.tables`, columnas, FK, PK/UQ, firmas/definiciones de SP y catálogo de
  aplicaciones. No se consultaron usuarios ni dispositivos ni se cambió SQL.
- El modelo físico y las diferencias conocidas están en `research.md` y
  `data-model.md`. En particular, `security.Users.CompanyId` apunta a
  `REFA.Companies(id)`; no hay FK entre `security.Users` y
  `security.GeneralCompanies`.

## Decisiones del Product Owner

| ID | Decisión / pregunta | Estado |
|---|---|---|
| Q-001 | Compañía sólo delimita `CompanyApplications`; el operador autorizado consulta todas las compañías, no sólo la propia. No hay relación usuario–GeneralCompany. | Resuelta por PO; sin migración para membresía usuario-compañía. API autoriza; compañía es filtro. |
| Q-002 | Usar las aplicaciones tal como están en catálogo, sin alias; las activas, incluido ELFARO, son consultables. | Resuelta por PO. |
| Q-003 | Contexto estructurado server-side por operador/conversación, con expiración/limpieza; sin volver a Foundry para «Roles»/aclaraciones deterministas; no mandar registros SQL ni IDs al modelo. | Resuelta por nota PO. El esquema/código actual de conversación sólo guarda dueño, título, mensajes e intención; no tiene persistencia estructurada. SPEC 005 autoriza tabla/SP de contexto bajo `MARVIRTUAL`; expiración alineada al `exp` del Bearer y limpieza al cerrar sesión desde Faro. |
| Q-004 | Excluir registros marcados inactivos; separar membresía de estado de usuario. Para tablas sin estado propio no inventar un estado y aplicar sólo filtros existentes en entidades relacionadas. | Resuelta por PO; debe reflejarse explícitamente en criterios y expected de las pruebas. |
| Q-005 | Mostrar estado del registro, versión registrada y fecha del último registro de notificaciones sólo con columnas disponibles y semántica confirmada. Excluir tokens e identificadores de instalación; un registro no es una sesión activa. | **Resuelta y validada en DEV:** `IsActive` (`bit`), `AppVersion` (`nvarchar(20)`) y `LastSeen` (`datetime2`). El SP `security.DeviceRegistration_Upsert` escribe `LastSeen = SYSDATETIME()` en inserción y actualización; representa el último registro/actualización del registro de notificaciones, en hora local SQL, no UTC. |

## Resultado de Clarify

Las relaciones están definidas conceptualmente y contrastadas con DEV. Q-001 a
Q-005 tienen decisión del PO; Q-005 se validó en la conexión activa a
`MarVirtualDb_Dev` con consultas sólo de metadata y definición del SP, sin leer
filas personales ni tokens. Como T006 cubre las seis relaciones, no se separa
el bloque de dispositivos. El preflight del snapshot activo de Mac se completó
antes de editar API: los cuatro archivos de RAG coinciden con `API_dev`; las
diferencias en cuatro archivos compartidos de catálogo se preservan. El código
actual carece de persistencia estructurada, por lo que se añadirá el objeto bajo
`MARVIRTUAL` conforme a Q-003. No inventar relaciones, permisos, aliases ni
campos de estado.
