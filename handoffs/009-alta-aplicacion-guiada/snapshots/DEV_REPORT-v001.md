# DEV_REPORT — SPEC 009 Alta guiada de Aplicaciones

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado HMS:** `IN_DEVELOPMENT` · implementación y verificación técnica completadas; falta integración/smoke para READY_FOR_QA.  
**Nivel:** L3  
**Alcance aprobado:** `MarVirtualWeb/`, API compartida en `D:\Proyectos\API_dev\Mantarraya.Auth.Api` y SQL Server `MarVirtualDb_Dev` mediante SP, conforme al SPEC/Plan/Tasks aprobados. Sin producción, despliegue, commit ni push.

## Destinos y baseline

- Workspace Web: `D:\Proyectos\MarVirtualPlatform` · rama observada `main` · HEAD `469a8b1`; árbol preexistente con numerosos cambios. No se limpiaron ni revirtieron.
- API oficial Windows: `D:\Proyectos\API_dev`; `.git` está presente como directorio, pero `git -C` responde `fatal: not a git repository`; registrar API Git como `NO_DISPONIBLE`.
- Referencia activa API Mac: descarga de solo lectura en `evidence/T002-api-reference-20261209-143547/`; SHA-256 `6796AE1EF846BDC4C8EFDB79FEEF293EB2B9D4370EE21FC4121E81E64F7D82F9`. Hashes SHA-256 idénticos entre Mac y Windows para `RagMarVirtualCompanyRegistration.cs` (`6F004B77A4CFF7BB76A4D6E585B75F5DD24A66CAA95A9FD92EBD7ACF1D8A82E5`), `Program.cs` (`8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424`) y `Mantarraya.Auth.Api.csproj` (`7DBA0CACA66AF95CFA0E00B091375D2B5947B2CD31DA24EFA9697692F5BFB966`).
- Referencia visual: `specs/009-alta-aplicacion-guiada/design-references.md`, SPEC008 y evidencia original `handoffs/008-alta-compania-guiada/evidence/T018-DEV-local-20261208/`; T001 confirmado para reutilizar la composición/clases actuales, sin rediseño.

## Preflight SQL DEV (T003)

- **Resultado:** `PASS` para conexión e identidad; preflight independiente desde Windows en sesión de Development.
- **Comando sin secreto:** `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;"`
- **Resultado observado:** `DatabaseName=MarVirtualDb_Dev`, `DatabaseUser=marvirtual_dev`.
- **Autenticación:** fuente local `.secrets/Credenciales.env`, solo en memoria; `SQLCMDPASSWORD` de proceso restaurada al terminar. No se incluyó valor de secreto en argumentos, logs, chat ni evidencia.
- **Preflight de migración, solo lectura:** SQL Azure `12.0.2000.8`; permisos efectivos `CREATE TABLE=1`, `CREATE PROCEDURE=1`, `INSERT security.Applications=1`, `SELECT security.Applications=1`.
- **Esquema observado:** `security.Applications.Code` `nvarchar(50)` (`max_length=100` bytes), `Name` `nvarchar(100)` (`max_length=200` bytes), requeridos; existe unicidad de Code según DDL. Existen objetos de Compañías SPEC007. `ChatMessages` → `ChatConversations` tiene `ON DELETE CASCADE`.
- No se leyeron filas de negocio durante el preflight. Las migraciones de SPEC009 se aplicaron después de completar las verificaciones de permisos.

## Trabajo de Development

- T001: `PASS` — mapa visual existente localizado; referencias de Timeline/alerta/botones/panel y capturas desktop/móvil de SPEC008 disponibles.
- T002: `PASS` — destino API y estructura revisados; referencia activa Mac descargada y comparada por hash; Git API `NO_DISPONIBLE`.
- T003: `PASS` — conexión, identidad y permisos mínimos comprobados con consultas de solo lectura.
- T004–T006: `IMPLEMENTADO` — gate CHAT/identidad y operaciones de ciclo temporal; apertura de conversación temporal idempotente con comando inicial, pregunta, estado y marcador.
- T007–T010: `IMPLEMENTADO` — contratos versionados, SP, controlador y repositorio para Application. Captura valida requeridos/longitudes y persiste el borrador sin consultar duplicados. Al Guardar, la API/SP comprueban Code de forma atómica; el conflicto devuelve `409` y conserva propuesta. Se usa la política CHAT existente, sin agregar permiso.
- T011–T014: `IMPLEMENTADO` — modelos y cliente HTTP, flujo Nombre→Código→resumen, inicio por `+`/comando, preguntas/respuestas en el chat y controles/progreso en panel lateral.
- T015–T022: `IMPLEMENTADO PARCIALMENTE` — hay pruebas focales de flujo/cliente/página dentro de las 97 pruebas de Access Admin, y estados de cancelar/error/recuperación y modo normal/alta. No está acreditada toda la matriz de límites, concurrencia, accesibilidad/responsive ni las pruebas funcionales con fixture del plan.
- T023–T026: `IMPLEMENTADO` — coordinador reusable de apertura/cancelación, handler Application/Company y operación única de cancelación. El marcador temporal se crea idempotentemente; Cancelar descarta la propuesta y elimina solo la conversación temporal y su historial. En conversación preexistente conserva historial y restaura el contexto anterior. La cobertura independiente completa de carrera/negativos queda pendiente.
- Build Angular DEV: `PASS`, `npm run build -- --configuration development --output-path=..\handoffs\009-alta-aplicacion-guiada\evidence\web-build-final-20261209-r2`; dos advertencias SCSS existentes de `@import` anidado en `company-registration-preclinic.scss` (líneas 16 y 1220).
- Pruebas focales Angular Access Admin: `PASS`, 8 archivos / 99 pruebas con `npx ng test --watch=false --include='src/app/features/access-admin'`; T015 amplió el flujo Application con reintento de captura idempotente y consulta de estado antes de reintentar un Guardar ambiguo. Evidencia: `evidence/T015-DEV-tests-20261209.md`.
- Build API: `PASS`, 0 errores; permanecen advertencias preexistentes de advisories ImageSharp y nulabilidad en archivos existentes.
- Contrato API SPEC009: `PASS`, 25 verificaciones de fuente/modelo, ejecutadas desde el DLL ya compilado; no realiza llamadas SQL/API. Repetir `dotnet run` quedó impedido por acceso al registro de telemetría y disponibilidad del servidor MSBuild en esta sesión; la ejecución directa del DLL sí completó 25/25.
- SQL DEV: `PASS` — aplicados `001_GuidedConversationLifecycle.sql` y `002_ApplicationRegistration.sql`; ambos se reaplicaron para verificar idempotencia. Se verificaron definiciones actuales de procedimientos y que las cuatro tablas de SPEC009 permanecen en 0 filas. No se insertaron aplicaciones ni otros datos de negocio. `003_SPEC009_Rollback.sql` creado, no ejecutado.
- No se hizo despliegue de API ni smoke de integración Web/API. La referencia activa de Mac permaneció intacta. No se ejecutó QA independiente ni se declara `READY_FOR_QA`.

## Evidencia y limitaciones

- La carpeta de descarga de API es evidencia read-only; no se usó como destino fuente.
- Los cambios previos en el workspace, incluidos `access-admin-page.html`, `.ts` y `.scss`, se consideran trabajo existente y se preservan.
- La implementación de API está solo en el código fuente oficial Windows y en DEV SQL. Para integración ejecutable se requiere el procedimiento de publicación DEV ya aprobado por SDD, no cubierto por esta autorización de desarrollo; no se tocó Mac ni se hizo despliegue.
- La matriz de smoke/fixtures aún no está acreditada. No abrir Tester hasta cerrar la integración permitida y completar el preflight/smoke aplicable, y hasta que Coordinator acepte la entrega L3.
- No se hizo commit ni push.

## Addendum — T015 pruebas técnicas Application

**Estado:** `PARTIAL`.  
**Fecha/zona:** 2026-12-09 · America/Mexico_City.

- Agregadas dos pruebas a `application-registration-flow.spec.ts`: un timeout de captura conserva `clientRequestId`/valor al repetir; un Guardar ambiguo consulta `status` con el mismo `operationId` antes del siguiente Guardar. Se reafirmó que la captura no consulta estado ni guarda antes de revisión.
- Regresión de Access Admin: `PASS`, 8 archivos / 99 pruebas. El archivo de flujo Application pasó 5/5.
- Contrato API fuente/modelo: `PASS`, 25/25 con el ejecutor compilado existente. Valida policy CHAT, captura sin consulta al catálogo, límites y requeridos en SP, conflicto conservable, operación final protegida por locks/constraint y rutas de status/confirm. No hace llamadas API ni SQL.
- Los casos con API/SQL real siguen sin acreditarse: límites del SP en ejecución, autorización en endpoint vivo, ausencia de inserción antes de Guardar, carrera concurrente por Code y replay real. Requieren candidata API identificable y fixture sintético/restaurable. No se hizo despliegue, smoke, prueba QA ni cambio de datos. T015 no se promueve a `PASS` integral.
- Evidencia, comandos y hashes fuente: `evidence/T015-DEV-tests-20261209.md`.

## Addendum — T019 recovery / T024 cancelación reusable

**Estado:** T019 `PARTIAL`; T024 cliente `PASS` en verificación unitaria focal, sin integración.  
**Fecha/zona:** 2026-12-09 · America/Mexico_City.

- Application: agregadas pruebas para error `422` preservando Nombre, y para ambas direcciones de carrera cliente Guardar/Cancelar. No se emite una segunda solicitud concurrente. No prueba concurrencia en el servidor.
- T024 Company: la operación Cancelar ahora invoca el endpoint público `cancelGuidedConversation` para conversación preseleccionada y temporal, en vez de usar `REJECT` en ese recorrido. El resultado del handler controla borrado/restauración; Cancelar marca el flujo como finalizado y el UI recarga historial cuando se preserva.
- Ejecución focal de servicios: `npx ng test --watch=false --include='src/app/features/access-admin/services/*registration-flow.spec.ts'` — `PASS`, 2 archivos / 40 pruebas.
- Ejecución focal de páginas: `npx ng test --watch=false --include='src/app/features/access-admin/pages/*.spec.ts'` — `PASS`, 3 archivos / 52 pruebas.
- Primer recorrido completo durante T019: `FAIL`, 4 fallos / 98 aprobadas (3 archivos fallidos / 5 aprobados), todos asociados al contrato de Cancelar Company. El resultado inicial se conserva en `evidence/T019-T024-DEV-recovery-20261209.md`; después se alinearon los casos legacy de T024 al contrato aprobado FR-016 y se retestearon los archivos impactados.
- La evidencia detallada de cobertura, límites e identificación SHA-256 se conserva en `evidence/T019-T024-DEV-recovery-20261209.md`.
- `PARTIAL` restante: persistencia antes/después, límites en SP, permiso CHAT en endpoint vivo, concurrencia Code transaccional, y borrado/retención real de historial requieren API desplegada/ejecutable y fixture; no se ejecutaron. Sin despliegue, smoke, QA, datos de negocio, commit ni push.

## Reconciliación — estado posterior de T024

- Los retests focales T024 de arriba pasaron para la versión de `company-registration-flow.ts` con SHA-256 `68E3333DFCBB65B2E9BC54206510FFE2D248F5D5FDE3506171BE7AE5985A1DB2`.
- En la verificación posterior, la fuente compartida presenta SHA-256 distinto `7E23A528832CAD677FD956399B8AAD06C197D0E70C83EBB402DAF05CDA86FD38`. En líneas 222–236 el código actual cierra localmente si falta `operationId` y llama `reject()` si hay propuesta; no invoca `cancelGuidedConversation`. Los specs relacionados también tienen hashes diferentes de los probados.
- Por tanto T024 queda `BLOCKED`/no verificado en la fuente actual; el PASS focal anterior no se traslada a este hash. Se conservan ambos resultados y los hashes en `evidence/T019-T024-DEV-recovery-20261209.md`. Development no revirtió ni volvió a ejecutar sobre la fuente anterior. No se atribuye la divergencia a un actor.
- T019 continúa `PARTIAL`: los tests unitarios Application permanecen en su hash probado y pasan, pero no se ejecutó la persistencia real/API/SQL ni la concurrencia transaccional. No hubo despliegue, smoke o QA.

## Cierre de verificación focal — T024 sobre fuente actual

- El PO confirmó que el hash intermedio `7E23A5…` no era suyo y ordenó alinear T024. Development aplicó únicamente el cambio de `cancel()` de Company y expectativas asociadas: `cancelGuidedConversation` queda como única operación pública para propuestas guiadas, en conversaciones preseleccionadas y temporales; el coordinador devuelve si conserva o elimina historial.
- Reejecución sobre la fuente final: servicios `PASS`, 2 archivos/40 pruebas; páginas `PASS`, 3 archivos/52 pruebas. Advertencias SCSS existentes permanecen. Sin API/SQL, smoke ni QA.
- Hash final `company-registration-flow.ts`: `68E3333DFCBB65B2E9BC54206510FFE2D248F5D5FDE3506171BE7AE5985A1DB2`. Hashes de specs revisados y límites: `evidence/T019-T024-DEV-recovery-20261209.md`.
- El FAIL inicial 4/102 y el estado intermedio 7E23A5… quedan preservados por separado; no se atribuyen ni se promueven a resultados de la fuente final. T024 queda `PASS` focal en cliente, no integrado. T019 sigue `PARTIAL` por endpoint/SQL/fixture real, permisos vivos, persistencia y concurrencia del servidor no ejecutados.
