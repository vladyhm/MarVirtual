# Adenda SDD aprobada — liberación SQL Faro en Azure

Fecha: 2026-12-16T10:40:32.995584-06:00; zona America/Mexico_City. Estado: **APROBADA POR EL PO — A-AZURE-20261216-01**. Riesgo L3: base Azure compartida, esquema de autenticación y migración DDL. No modifica la Constitution ni las decisiones funcionales de las SPEC de origen.

## Objetivo, alcance y destino propuestos

Liberar exclusivamente la instalación SQL de Faro preparada en `releases/azure-faro/2026-12-16/`, con rutas de esta adenda relativas a la raíz del proyecto. Destino: Azure SQL `sql-mantarraya.database.windows.net`, base `MarVirtualDb`, grupo `rg-mantarraya`. La ampliación propuesta afecta solo el destino de liberación de estos artefactos; las SPEC anteriores aprobadas para DEV no constituyen por sí solas autorización Azure.

Incluye crear esquema MARVIRTUAL si falta, 13 tablas MARVIRTUAL, 3 tablas security para Google, 30 SP (23 MARVIRTUAL, Application_Create y 6 Auth_Google), índices/restricciones de esas tablas, 29 CHECK, dos columnas calculadas de security.GeneralCompanies y sus índices únicos, y la fila técnica de versión SPEC007. Los 46 objetos se enumeran al final.

El cambio usa las definiciones DEV ya conciliadas. No incluye traslado de filas de negocio o cuentas, eliminación de datos/objetos, actualizaciones masivas, API/Web, infraestructura, costos nuevos, pruebas de negocio en producción ni cierre global de SPEC. Scripts 050 y 060 quedan excluidos de esta aplicación porque no se han fijado operador y principal API de destino; requerirán esos parámetros y ejecución separada autorizada.

## Paquete exacto y plan

- Entrada: `releases/azure-faro/2026-12-16/INSTALAR.sql`.
- SHA256 del manifiesto de huellas `SHA256.json`: `aa08c5cb40ac32dc1aacb9db2cae57496305565cebc509048a54fbed77e46c14`.
- El ZIP y los componentes conservan las huellas verificadas; no se modifican para el despliegue.
- Secuencia: comprobar hashes y respaldo → preflight 000 PASS → transacción única 010 estructura, 020 restricciones, 030 SP y 040 versión → COMMIT → verificación 090 y comprobaciones read-only de definiciones/índices/FK/CHECK.
- Ejecutar mediante sqlcmd con parada al primer error, sin credenciales en argumentos. Repetir preflight fresco antes de aplicar, ya que el anterior no se toma como garantía indefinida.
- Los fallos SQL interrumpen el proceso; desconexión revierte transacción no confirmada. No reintentar a ciegas ante resultado de COMMIT incierto: leer estado real antes.

## Bloque y tareas de liberación

| Tarea | Responsable | Criterio de salida | Estado real |
|---|---|---|---|
| AZ-01 Verificar respaldo/PITR y hashes | Development | BACPAC íntegro, PITR dentro de retención, huellas coincidentes | PASS observado |
| AZ-02 Preflight Azure solo lectura | Development | exit 0 / PREFLIGHT_OK | PASS 2026-12-16 10:39:32 México |
| AZ-03 Aplicar instalación transaccional | Development | comando autorizado inicia, COMMIT y verificación sin errores | BLOCKED_AUTO_REVIEW, no iniciado |
| AZ-04 Comprobar estructura y conciliación efectiva | Development | 46 objetos, columnas e índices/restricciones correctos; SP equivalentes al paquete | PENDIENTE, depende AZ-03 |
| AZ-05 Reportar entrega SQL y pendientes de integración | Development / PO | reporte verificable, sin PASS global API/Web | Reporte parcial preparado |

No se usa Azure como laboratorio de fixtures, regresiones o pruebas destructivas. La presencia/compilación de objetos es validación de despliegue SQL, no QA funcional independiente ni validación de seguridad integral. Se conserva la ausencia de ensayo de restauración y de migración en base desechable; su aceptación para esta liberación debe formar parte de la aprobación de esta adenda. Cualquier prueba funcional posterior corresponde a la liberación API/Web y su entorno acordado.

## Recuperación y riesgos

Respaldo local verificado: `../DataBase/Recovery/MarVirtualDb-20261216T163513Z/MarVirtualDb-20261216T163513Z.bacpac`, SHA256 `e3b91d88ffa41036e00b0c1efa885902f13cfc126576d413986e2c9ec6033378`. Exportación lógica de base activa, no certifica consistencia transaccional. PITR Azure verificado: 2026-12-16T16:20:00Z (10:20 México), retención 7 días; revalidar vigencia antes de aplicar. Evidencia: `../DataBase/Recovery/`. Restauración a base NUEVA no ensayada; crearla genera recursos y requiere decisión independiente ante recuperación. No reemplazar ni borrar base original automáticamente.

Riesgos: bloqueos DDL/carga temporal en base compartida, falla de compilación/dependencias, unicidad de compañías, compatibilidad de SP de autenticación compartidos y configuración API aún no desplegada. La transacción limita aplicación parcial; el preflight detiene objetos preexistentes o columnas incompatibles. No acredita ausencia de carga concurrente ni sustituye monitoreo. Después del COMMIT la recuperación se decide por separado, utilizando PITR o reversión revisada; no ejecutar DROP automático de objetos con datos.

## Antecedente del requisito documental

Regla raíz `AGENTS.md`: «No cambiar la API compartida, SQL, aplicaciones cliente, producción, secretos ni infraestructura sin que el SDD aprobado declare expresamente esos destinos y cambios». `specs/014-ligue-rol-pantalla/plan.md` y `spec.md` vigentes excluyen producción. La revisión automática rechazó el comando antes de iniciarlo, aun reconociendo la autorización de ejecución del PO en este chat. No se intenta otra vía para eludirla.

La aprobación explícita del PO llegó en este chat el 2026-12-16T10:41:39.829506-06:00, ID A-AZURE-20261216-01: «Apruebo la adenda SDD para aplicar el paquete SQL de Faro en Azure MarVirtualDb. Ejecuta la instalación y reporta los resultados; deja pendientes el administrador y los permisos API.». Cubre el bloque AZ-01–AZ-05, destino y huellas exactos y las limitaciones documentadas. Los scripts 050/060 permanecen pendientes por orden expresa. No modifica el paquete aprobado ni la Constitution. El estado de tareas previo al inicio que consta arriba es histórico; los resultados de ejecución se registran en RESULTADO.md y evidencia JSON.

## Inventario de objetos

- `MARVIRTUAL.ApplicationRegistrationOperations`
- `MARVIRTUAL.ApplicationRegistrationViews`
- `MARVIRTUAL.ChatConversationContext`
- `MARVIRTUAL.ChatConversations`
- `MARVIRTUAL.ChatMessages`
- `MARVIRTUAL.CompanyRegistrationOperations`
- `MARVIRTUAL.CompanyRegistrationSchemaVersion`
- `MARVIRTUAL.CompanyRegistrationViews`
- `MARVIRTUAL.GuidedConversationCancellations`
- `MARVIRTUAL.GuidedConversationLifecycle`
- `MARVIRTUAL.RoleRegistrationOperations`
- `MARVIRTUAL.ScreenRegistrationOperations`
- `MARVIRTUAL.UserRegistrationOperations`
- `security.GoogleLoginChallenges`
- `security.GoogleLoginInvitations`
- `security.UserExternalIdentities`
- `MARVIRTUAL.Chat_ApplicationRegistration`
- `MARVIRTUAL.Chat_AssertFaroAdmin`
- `MARVIRTUAL.Chat_CompanyRegistration`
- `MARVIRTUAL.Chat_ContextClear`
- `MARVIRTUAL.Chat_ContextGet`
- `MARVIRTUAL.Chat_ContextSave`
- `MARVIRTUAL.Chat_ExploreAccess`
- `MARVIRTUAL.Chat_GetConversation`
- `MARVIRTUAL.Chat_GuidedConversationLifecycle`
- `MARVIRTUAL.Chat_ListConversations`
- `MARVIRTUAL.Chat_ListEntities`
- `MARVIRTUAL.Chat_RoleRegistration`
- `MARVIRTUAL.Chat_SaveConversationTurn`
- `MARVIRTUAL.Chat_UserRegistration`
- `MARVIRTUAL.CompanyApplicationLink_v1`
- `MARVIRTUAL.RoleScreenLink_v1`
- `MARVIRTUAL.ScreenRegistration_Cancel`
- `MARVIRTUAL.ScreenRegistration_Capture`
- `MARVIRTUAL.ScreenRegistration_Confirm`
- `MARVIRTUAL.ScreenRegistration_Open`
- `MARVIRTUAL.ScreenRegistration_SearchApplications`
- `MARVIRTUAL.ScreenRegistration_Status`
- `MARVIRTUAL.ScreenRegistration_View`
- `security.Application_Create`
- `security.Auth_Google_BootstrapAccess`
- `security.Auth_Google_CompleteLogin`
- `security.Auth_Google_CreateInvitation`
- `security.Auth_Google_GetEligibleSessionUser`
- `security.Auth_Google_RevertBootstrapAccess`
- `security.Auth_Google_StoreChallenge`
