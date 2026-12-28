# SPEC016 — DB preparada para Azure y API_dev revisada

**Fecha:** 2026-12-17, 12:50, America/Mexico_City (UTC−06:00).  
**Resultado:** preparación SQL completada; API_dev contiene SPEC016 y pasa validación técnica para publicar en TEST después del cambio DB. QA funcional integral pendiente.  
**Orden y alcance:** `CURRENT_TASK.md` de esta carpeta. Las rutas del reporte parten de la raíz del workspace, salvo indicación contraria.

## Funcionalidad nueva

SPEC016 extiende el callback `POST /api/Auth/login/google`. Tras validar Google y challenge, si la identidad ya está vinculada conserva el login; si no está vinculada, el correo está verificado y la cuenta tiene acceso ELFARO elegible, genera una invitación y espera confirmación terminal ACS antes del commit. El usuario sigue teniendo que introducir el código para vincularse; no se autorregistra ni se concede acceso por el correo.

Respuestas de invitación: 202 `INVITATION_SENT` o `INVITATION_PENDING`; denegación genérica 403 `NO_ELFARO_ACCESS`; fallo del envío 503 `INVITATION_UNAVAILABLE`. No agrega endpoint público. La invitación al guardar un alta administrativa, implementada antes, se conserva como flujo adicional.

## DB: diferencia y archivos entregados

Azure todavía tiene la versión anterior de `security.Auth_Google_CompleteLogin`, con seis parámetros. La nueva versión conserva esos seis, incluido `@CompanyId`, y añade `@ResultCode NVARCHAR(32)=NULL OUTPUT`. Distingue `AUTHENTICATED`, `UNLINKED`, `NOT_ELIGIBLE`, `INVITATION_INVALID` y `CHALLENGE_INVALID` sin cambiar el conjunto de filas del login previo.

No se agregan tablas/columnas/índices/SP persistentes, permisos, usuarios, memberships ni Roles. Solo se altera el SP existente; la tabla temporal interna ya existía en él.

| Archivo bajo `releases/azure-faro/SPEC016/` | Uso |
|---|---|
| `001_INSTALAR_SPEC016_MarVirtualDb.sql` | Instalación en Azure, completa y protegida; resultado esperado `INSTALACION_OK`. |
| `002_VERIFICAR_SPEC016_MarVirtualDb.sql` | Verificación de solo lectura; resultado `SPEC016_VERIFICADA`. |
| `090_REVERTIR_SPEC016_MarVirtualDb.sql` | Reversa protegida, basada en la preimagen real de Azure. Restaurar primero una API que no requiera el parámetro nuevo. |
| `RESPALDO_Auth_Google_CompleteLogin_AZURE_ANTES.sql.txt` | Respaldo de la definición actual, no un respaldo de datos. |
| `MANIFIESTO.json`, `VALIDACION_SINTAXIS.json`, `evidencia/` y `README.md` | Huellas, sintaxis, cuerpo aislado y ejecución/recuperación. |

Conciliación: los scripts DEV tienen guards para `MarVirtualDb_Dev/marvirtual_dev` y una preimagen distinta. No se entregan para ejecución directa en Azure. La definición Azure y la preimagen DEV difieren en formato y prefijos de errores; la reversa se obtuvo de Azure, conservando su firma y cuerpo, con verbo ALTER sobre el objeto existente.

El instalador verifica servidor/base, permiso ALTER, preimagen y dependencias Google; aplica DDL transaccional y coteja la definición posterior. Los hashes normalizan únicamente finales de línea y verbo DDL antes de PROCEDURE; SQL Server reescribe la cabecera almacenada. No se eliminan diferencias de nombre, firma o cuerpo.

Validaciones realizadas:

- Preflight autenticado independiente en Azure: base/servidor esperados, autenticación y VIEW DEFINITION disponibles. La consulta siguiente leyó metadatos/definiciones, sin ejecutar SP.
- Preimagen y sus guards verificados también mediante SELECT en Azure: coincidencia y permiso ALTER confirmados.
- Existencia de dependencias Google y tablas consultadas; índice único de `security.Users.Email` presente. Se cotejó la elegibilidad y TTL del SP de invitación vigente.
- Sintaxis T-SQL 160: cero errores en instalación, verificación, reversa y cuerpo aislado del SP.
- Cuerpo nuevo cotejado con DEV y reversa con Azure; sin referencias de destino DEV en scripts ejecutables.
- DDL, rollback real y prueba funcional SQL de la versión nueva en Azure: **NO EJECUTADOS**. El respaldo de definición no reemplaza la recuperación de datos/PITR que debe confirmarse antes del cambio.

## API_dev: contenido y conservación

Archivos relativos a `../API_dev/Mantarraya.Auth.Api/`:

1. `Controllers/AuthController.cs`: tratamiento de identidad vinculada/no vinculada, email verificado y respuestas de invitación.
2. `Data/AuthRepository.cs`: `CompleteFaroGoogleLoginAsync` con output `@ResultCode`; conserva el camino RUTTO con `@CompanyId` y métodos anteriores.
3. `Models/Auth/GoogleLoginModels.cs`: identidad verificada con `Email`/`EmailVerified` opcionales.
4. `Services/GoogleIdTokenValidator.cs`: lectura de claims después de firma/issuer/audience/expiración; conserva validación RUTTO.
5. `Services/FaroGoogleCallbackInvitationService.cs`: nuevo servicio, lock por aplicación/correo, código aleatorio/hash, transacción, ACS terminal y rollback ante fallo.
6. `Program.cs`: registro DI del servicio nuevo, conservando los repositorios, correo administrativo y registros anteriores.

Pruebas focales en `../API_dev/Mantarraya.Auth.Api.Tests/GoogleAuthContractTests.cs`. No fue necesario cambiar código de producto: todo estaba incorporado en Windows.

Se comparó con `.scratch/spec016-staging/`: servicio nuevo y modelos coinciden por hash. Los otros archivos completos difieren porque Windows conserva integración RUTTO y registros previos de Faro/HINEBA que no estaban en la base Mac. No se sustituyó API_dev ni se propone publicar el paquete de la Mac, que tampoco representa la migración previa a SkiaSharp de Windows. Se verificó la integración SPEC016 en Windows mediante revisión y pruebas.

Las **21 huellas protegidas** de HINEBA, OCR, TURNNO, SkiaSharp, parser y pruebas anteriores coinciden exactamente. No se detectaron cambios en esas fuentes. La fuente SPEC015 y sus registros también siguen presentes y sus contratos pasan.

## Verificación técnica propia

| Comprobación | Resultado |
|---|---|
| Build Release API + pruebas + Hineba.AlphaInventory | PASS: 0 errores, 54 advertencias. |
| Suite completa local | PASS: 350 pruebas. |
| Contratos SPEC013 / SPEC014 / SPEC015 | PASS: 19/19, 31/31 y 30/30. |
| Google focal `--spec003-google-auth` | PASS: token/auth, email verificado, linked/unlinked, pendiente, denegación y regresión tradicional, con dependencias simuladas. No equivale a entrega real de correo. |
| `dotnet publish` local Release/win-x86/framework-dependent | PASS, solo salida local. No MSDeploy ni publicación remota. |
| Contenido local | API, Hineba.AlphaInventory, SkiaSharp/nativa, seis HTML y avisos presentes; sin ImageSharp. |
| Perfil Visual Studio | `mantarraya-auth-api-test - Web Deploy`, Release, apunta a API TEST; sin modificaciones. |

OpenAPI generado sin iniciar API ni conectar SQL y cotejado por GET:

- API TEST RAG-INVENTORY: 22 rutas y esquemas existentes idénticos.
- API TEST RAG-MarVirtual: 49 rutas y esquemas idénticos; conserva SPEC015.
- API TEST RAG-TURNNO: 13 rutas y esquemas idénticos.
- API TEST Auth: 19 rutas, sin pérdidas ni cambios de esquemas; única diferencia pública respecto a la versión actual: documenta 202 en `/api/Auth/login/google`.
- Instancia utilizada por HINEBA: inventario de 22 rutas idéntico. Auth conserva sus 17 rutas/esquemas; la candidata suma Google y documenta 503 en logout, diferencias ya existentes antes de SPEC016. No se propone publicar sobre esa instancia.

## Configuración efectiva de TEST

Leída de forma acotada y solo en memoria: `DefaultConnection` apunta a `sql-mantarraya/MarVirtualDb`; el principal real tiene EXECUTE en `Auth_Google_CompleteLogin`, `Auth_Google_CreateInvitation` y el SP SPEC015. No se aplicó GRANT.

Faro Google Invitations está Enabled, LoginUrl HTTPS de ElFaro, sender y conexión ACS presentes, Client ID Google presente. La conexión ACS referencia Key Vault y su estado es **Resolved**. Runtime TEST: .NET 8 y proceso de 32 bits. No se imprimieron ni persistieron cadenas de conexión o secretos y no se cambió configuración.

## Secuencia y pendientes materiales

1. Recuperación/preflight del destino; ejecutar instalación y verificación DB.
2. Publicar desde Visual Studio el proyecto **Mantarraya.Auth.Api**, **Release**, perfil **mantarraya-auth-api-test - Web Deploy**. Publicar la API antes del SP sería incompatible por el parámetro nuevo.
3. Coordinar cliente y prueba de producto. El índice público ElFaro todavía coincide exactamente con la publicación SPEC015. Esta solicitud no incluye modificar/publicar Angular.

**Hallazgo del cliente local:** `MarVirtualWeb/src/app/core/auth/auth-session.service.ts` reconoce explícitamente 202 `INVITATION_SENT`, pero no `INVITATION_PENDING`; ese segundo estado llega al camino que espera token y lanza `GOOGLE_LOGIN_RESPONSE_INVALID`. Debe alinearse antes de publicar Angular SPEC016. Se registra sin corregir porque la orden actual se limita a DB/API.

**QA funcional pendiente:** la SPEC original sigue IN_DEVELOPMENT; aún faltan recepción en buzón/Google real sintéticos, expiración/replay/rate-limit, fallos ACS/SQL integrados y QA L3 independiente. No se enviaron correos ni se crearon usuarios temporales; tampoco se usó la sesión Google del PO. La configuración presente y tests en memoria no acreditan entrega real ni ausencia absoluta de impacto. Se conserva el riesgo documentado de correo aceptado por ACS y commit SQL posterior fallido.

## Evidencia y control de cambios

En esta carpeta: `SQL_AZURE_PREPARACION.json`, `GUARDS_AZURE_SOLO_LECTURA.json`, `PAQUETE_SQL.json`, comparación DEV/Azure y snapshot de preimagen, `ANGULAR_PUBLICADO_ACTUAL.json`, `COMPARACION_CANDIDATA_DEV*.json`, `RESULTADO.json`. En `api-lista-test/`: logs, build/tests, OpenAPI candidatos/publicados, comparación de contratos, configuración/permiso sin secretos, fuentes protegidas y huellas locales.

Git raíz `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`; API `codex/spec014-role-screen-link`, HEAD `229e1985310e22a262cdaf3c4cc2e3805fd12743`. Árboles con cambios previos. Sin commit/push. No se modificó la SPEC, sus decisiones o reportes originales; no se migró ni publicó nada en Azure.
