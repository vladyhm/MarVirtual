# Modelo lógico provisional — SPEC 004

**Estado:** conceptual, no implementable todavía. Ningún esquema/columna nuevo ha sido aprobado.  
**Destino potencial:** sólo SQL DEV y por migración aprobada, si se demuestra necesario.

## Datos de negocio devueltos por la consulta

El PO proporcionó como fuentes conceptuales `Users`, `ApplicationUsers`, `UserRoles`, `Roles`, `RoleScreens` y `Screens`. Debe confirmarse el esquema real, columnas/keys/relaciones, restricciones por aplicación y estado contra SQL DEV y API activa. No es una declaración de nombres completos (schema-qualified) ni de joins.

| Concepto | Mínimo confirmado | Pendiente |
|---|---|---|
| Usuario interno | identificar la cuenta interna; todos los estados, estado visible | código/identificador y si correo/nombre se exponen; semántica de activo/bloqueado/eliminado |
| Membresía a aplicación | delimita a qué aplicación pertenece cada acceso | columnas y reglas exactas de elegibilidad/soft-delete |
| Rol | roles asignados al usuario dentro de cada aplicación | joins, estados de rol y nombres/descripciones a exponer |
| Pantalla | pantallas accesibles por roles del usuario dentro de esa aplicación | filtrado de pantallas inactivas, orden/ruta/título/código y cardinalidades |
| Aplicación | el administrador puede consultar aplicaciones administradas | catálogo autoritativo, código/ID y criterio de habilitada/inactiva |

No devolver `PasswordHash`, `PasswordSalt`, tokens, códigos de invitación, claims/secretos, atributos de otra aplicación ni campos no requeridos. El SP proyectará explícitamente atributos aprobados y filtrará a una aplicación por invocación.

## Historial conversacional por administrador

Conceptos lógicos: `Conversation` pertenece a un `UserId` autenticado; `Message` pertenece a conversación, con tipo/orden y contenido necesario para reanudarla. Sólo se conservarán tres conversaciones recientes por administrador. No se decide aquí tabla, schema, proveedor de almacenamiento, serialización, cifrado, TTL temporal ni rutina de limpieza.

Antes de crear persistencia hay que decidir:

- ¿Transcripción completa o sólo título/resumen y últimos mensajes necesarios?
- ¿Cuánto tiempo existen las tres conversaciones antes de expirar?
- ¿La respuesta del asistente puede contener datos sensibles y cómo se protege en reposo/backup?
- ¿Se debe borrar al revocar al operador, cerrar sesión o sólo por expiración/manual?
- ¿El proveedor Foundry persiste estado/hilos? Si sí, política equivalente y garantía de no asociarlo globalmente.
- ¿Se exige búsqueda sobre pregunta/título de las conversaciones del operador?

No almacenar la sesión/token en el hilo. Toda recuperación debe vincularse al `UserId` de la sesión del servidor y devolver sólo conversaciones de ese usuario.

## Integridad y transacciones

La lectura de consulta usa SP parametrizado y joins confirmados, sin SQL en Angular/Foundry. Cualquier escritura futura de historial en SQL requiere contrato, script idempotente, rollback, restricciones por operador y aprobación independiente de destino; respetará `Controller → Repository → SP → tablas`. No hay bitácora de cambios administrativos nueva.

