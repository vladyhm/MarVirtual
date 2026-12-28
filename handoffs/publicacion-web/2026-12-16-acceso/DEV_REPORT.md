# Aprovisionamiento ELFARO autorizado y preparación de acceso Google

Fecha: 2026-12-16, America/Mexico_City (-06:00). Responsable: Development. Estado: **ADMINISTRADOR APROVISIONADO; LOGIN GOOGLE BLOCKED**. No cierre SDD ni QA independiente.

## Ejecución autorizada

Orden PO: ejecutar la propuesta 050, habilitar ELFARO y asignar FARO_ADMIN a la cuenta existente indicada, luego verificar Google sin afectar HINEBA. Se ejecutó exactamente `../2026-12-16-web/PROPUESTA_050_ACCESO_NO_EJECUTAR.sql`; ese nombre identifica el archivo preparado antes de la autorización, no su estado actual. Su ejecución real y SHA constan en `APLICACION.json`.

Antes se revalidaron por conexión SQL autenticada servidor `sql-mantarraya`, base `MarVirtualDb`, identidad autenticada y una única cuenta elegible. Azure reportó DB Online y PITR disponible desde 2026-12-09T18:16:47.705942+00:00. No fue necesario cambiar el estado de usuario ni crear otra cuenta.

La transacción terminó correctamente con `ACCESO_APROVISIONADO_NO_EQUIVALE_LOGIN_VERIFICADO`. Después se confirmó:

- Aplicación ELFARO activa con identidad que requiere la policy API.
- Un rol FARO_ADMIN, pantalla ACCESOS_SISTEMAS y relaciones autorizadas.
- Una membresía activa y una asignación FARO_ADMIN a la cuenta existente del PO.
- Siete huellas protegidas idénticas antes/después: estados de usuarios y aplicaciones, roles, pantallas, membresías, roles por usuario y relaciones rol/pantalla de todos los otros sistemas, incluidas HINEBA/HINEBAAPP.

Evidencia: `before.json`, `after.json`, `PERMISOS_AJENOS_CONSERVADOS.json`. No se modificaron permisos HINEBA, datos de inventario, SQL grants del principal API, configuración de sus servicios ni binarios.

## Verificación de acceso

El challenge Google publicado pasó de 401 a **HTTP200**, con nonce y expiración válidos (valores no registrados). En Chrome aislado escritorio/móvil, la pantalla prepara Google, sigue sin campos usuario/password y sin desbordamiento horizontal. Se conservaron capturas sin cuentas ni credenciales. Evidencia: `GOOGLE_CHALLENGE.json`, `BROWSER_SMOKE.json`, `desktop.png`, `mobile.png`.

Esto no acredita autenticación completa. Quedan dos bloqueos reales:

### G-01 — origen OAuth

Google Identity Services informa que el origen no está permitido para el Client ID de Faro. El origen canónico que se debe agregar al cliente Web existente es `https://mar-virtual.com`, sin `/ElFaro/` ni fragmento. El PO autorizó expresamente agregarlo. El Client ID público actual coincide con el usado en Angular/API TEST; no se necesita Client Secret ni crear Vault para este ajuste.

La herramienta CUA falló dos veces al inicializar sus assets, incluso después de reset; no se obtuvo sesión ni API de takeover. No se pudo operar Google Cloud por esa vía. Como alternativa se abrió una ventana Chrome aislada, con perfil propio protegido por ACL y exclusión de Git; está en `accounts.google.com` solicitando autenticación del titular. Se pidió al PO iniciar sesión con la cuenta administradora del cliente OAuth, sin compartir secretos en chat. No se editó aún el cliente Google, no se usó un perfil personal existente y no se extrajeron credenciales.

La configuración correcta de orígenes está documentada oficialmente en [Google Identity Services](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid). La acción sobre Google Cloud sigue pendiente de acceso del titular.

### G-02 — dependencia SQL ajena dentro del SP de elegibilidad

Al ejecutar en lectura los SP reales para comprobar la sesión:

- `MARVIRTUAL.Chat_AssertFaroAdmin` completó la validación.
- `security.Auth_Google_GetEligibleSessionUser` falló con SQL208: `Invalid object name 'RUTTO.Operador'`.

Se respaldó la definición viva en `DEFINICION_ACTUAL.json` y se comprobó que esa tabla no existe en Azure. La consulta única del SP mezcla ELFARO con RUTTO y SQL intenta resolver la dependencia ajena. No se creó una tabla RUTTO ni se alteraron SP para ocultar el error. `after-ERROR.txt` documenta la ejecución fallida; no es PASS de sesión ni ausencia válida de filas.

Se preparó `PROPUESTA_061_AISLAR_ELFARO_NO_EJECUTAR.sql`: agrega una rama temprana para ELFARO activo con las mismas condiciones de elegibilidad/membresía y las mismas columnas de salida. La rama original permanece íntegra después; no introduce SQL dinámico, cambios de permisos, tablas o configuración HINEBA. `061_DIFF.patch` permite revisar la adición exacta y `REVERTIR_061_NO_EJECUTAR.sql` conserva la definición anterior.

Prueba ejecutada en LocalDB, solo tablas y SP temporales de sesión con datos sintéticos: **3 PASS** (ELFARO elegible con dependencia ausente, usuario inactivo rechazado, membresía inactiva rechazada). La sesión temporal desaparece al cerrar; no se tocaron Azure ni datos locales existentes. Evidencia `PRUEBA_061_LOCALDB.log`; fuente reproducible `tmp/habilitar-elfaro/proof-061-local.sql`.

La propuesta 061 **NO se aplicó**. Se solicitó autorización adicional porque la orden anterior aprobó exactamente el script de aprovisionamiento 050 y no la modificación de un SP compartido. La autorización para agregar el origen en Google Cloud no se interpreta como autorización de ese cambio SQL.

## Siguiente paso verificable

Resolver acceso a Google Cloud y guardar el origen autorizado; con aprobación aplicar 061 y repetir la comprobación real de elegibilidad. Luego preparar la invitación de vinculación de un solo uso para la cuenta existente, únicamente mediante el SP aprobado; el código debe permanecer en memoria/campo del formulario y no en logs/chat/reportes. No se ha generado una invitación que pueda caducar mientras se atienden los bloqueos.

La cuenta tiene cero identidades Google vinculadas: no se asociará por correo sin verificar el subject del token Google. El titular deberá completar el popup Google; solo después se podrán acreditar login, claims, pantallas y acceso al portal. No se fabricó token, no se relajó validación OAuth y no se afirma que pueda entrar todavía.

La Web continúa publicada en `https://mar-virtual.com/ElFaro/#/login` consumiendo API TEST. No hubo nuevas publicaciones, commit ni push.

## Actualización de origen OAuth — 2026-12-16T12:35:28.454772-06:00

El PO confirma haber agregado https://mar-virtual.com en ElFaroWeb. Se repitió la comprobación desde Chrome limpio en escritorio y móvil: challenge API200, iframe/botón Google200, sin error de origen, cero campos usuario/password y sin overflow. Evidencia: origen-google-123503/BROWSER_SMOKE.json y capturas de ese directorio. G-01 queda RESUELTO. No se modificó Google Cloud desde Codex. G-02 SQL208 continúa pendiente de autorización para aplicar 061; la vinculación Google todavía no está completada y no se afirma login integral.

## Corrección autorizada y popups — 2026-12-16T12:41:39.265143-06:00

El PO ordena «Si corrige» y confirma que accede mediante www; se anunció que se aplicaría también 061 antes de ejecutarla. Se revalidó el preflight y se comprobó que la definición viva coincidía por SHA-256 con la respaldada. 061 se aplicó dentro de una transacción que ejecutó la comprobación real de sesión antes de COMMIT: assertFaroAdmin PASS, una fila de sesión elegible y FARO_ADMIN presente. Evidencia APPLICACION_061.json, SQL061_after.json y PERMISOS_AJENOS_POST_061.json (siete huellas ajenas iguales). No se alteraron otros permisos. La primera instantánea050 de before.json se reconstruyó desde su salida original de herramienta tras reutilizar accidentalmente ese nombre en el preflight061; su procedencia está marcada. before061.json conserva la revalidación exacta para esta migración.

El PO agregó además https://www.mar-virtual.com en Google. Se verificó apertura real de popup en ambos dominios: cuentas Google /v3/signin/identifier, sin origin_mismatch ni página oauth/error. La comprobación anterior de iframe200 era insuficiente para afirmar aceptación del popup; se corrigió el criterio. Evidencia POPUP_ORIGIN_POST_CONFIG.json. Se retiró la redirección canónica que se estaba preparando, al no ser necesaria; no se publicó esa candidata transitoria y ambos dominios conservan su URL.

Se abrió una ventana Chrome propia protegida para completar Google con la cuenta indicada. El controlador verifica coincidencia del email antes de reenviar el credential y mantiene validación Google/nonce en servidor. Solo si el primer intento de la cuenta correcta devuelve401 por falta de vínculo, creará mediante el SP vigente una invitación de15min cuyo valor quedará en memoria y en el campo del formulario, nunca en archivos, logs o chat. Aún no se afirma vinculación ni login completo. Estado en VERIFICACION_INTERACTIVA.json; se solicitó participación del titular.

La fuente SQL final adicional está en releases/azure-faro/2026-12-16/061_auth_google_eligibility_elfaro.sql; no se altera silenciosamente el instalador anterior. El respaldo de reversión se conserva.

## Invitación por correo y sesión confirmada — 2026-12-16T13:01:53.182311-06:00

El PO solicitó envío por correo y automatismo para futuras altas. Se envió una única invitación con el proveedor existente (Succeeded); SQL confirma una invitación consumida, identidad Google vinculada y sesión Faro vigente, sin devolver subject ni tokens. Evidencia SESION_GOOGLE_CONFIRMADA.json y ../2026-12-16-invitaciones/ENVIO_INICIAL.json. Se cerró la ventana asistida sin emitir otra invitación. Los bloqueos de origen y elegibilidad quedan resueltos; no hay captura independiente del portal ni PASS del chat Foundry. El automatismo para futuras altas está implementado y probado en API_DEV, pendiente de publicación manual TEST; ver reporte de invitaciones.
