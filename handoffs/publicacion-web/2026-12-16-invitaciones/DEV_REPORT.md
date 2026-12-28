# Correo de invitación Google para Faro

Fecha: 2026-12-16, America/Mexico_City (-06:00). Responsable: Development. Resultado: **INVITACIÓN INICIAL ENVIADA Y CONSUMIDA; AUTOMATISMO IMPLEMENTADO Y VERIFICADO EN API_DEV, PENDIENTE PUBLICACIÓN MANUAL DE API TEST**. No QA independiente ni cierre SDD.

## Resultado inmediato del PO

Por orden expresa de enviar el correo, se reutilizaron el secreto de correo de `kv-mantarraya`, el remitente ya configurado del proveedor y `security.Auth_Google_CreateInvitation`. Se generó un código aleatorio de 256 bits, únicamente en memoria; SQL recibió su SHA-256 y el proveedor recibió el cuerpo del correo por su SDK protegido. Sin código, hash de invitación ni claves en chat, argumentos, archivos o logs. Destinatario exclusivo: cuenta del PO indicada en este chat. Sin CC/BCC ni otras cuentas.

El proveedor confirmó **Succeeded**. Evidencia `ENVIO_INICIAL.json` y `envio-inicial-final.log`. La primera compilación del auxiliar tuvo una referencia incorrecta a `EmailSendResult.Id`; se corrigió a `operation.Id` antes de ejecutar/envíar, sin cambios SQL ni correo en el intento fallido.

La comprobación posterior en Azure confirma **una identidad Google vinculada, una invitación consumida y una sesión Faro vigente**. Evidencia `../2026-12-16-acceso/SESION_GOOGLE_CONFIRMADA.json`. Esto acredita la vinculación y emisión de sesión por el backend real; no es una captura independiente del portal ni una prueba del agente/chat Foundry. La ventana automatizada no participó en esa sesión: el titular completó el acceso en su navegador. Se retiró la ventana asistida para evitar una invitación duplicada.

## Automatismo implementado

Fuentes oficiales en `../API_dev` (rutas desde raíz MarVirtualPlatform):

- `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualUserRegistrationController.cs`: después de Confirm COMMITTED de un acceso ELFARO, enviar la invitación utilizando los datos del snapshot servidor previo a la confirmación. No se toman actor/roles/identidad de usuario del cliente. Se descartan hash/salt inmediatamente después de confirmar. El envío sucede después de la transacción; un error de correo no deshace ni oculta el usuario/acceso guardado. Replay de una operación COMMITTED retorna antes del envío.
- `Mantarraya.Auth.Api/Services/FaroGoogleInvitationService.cs`: código de un uso/15min, hash SQL y código solo en correo, entrega real confirmada antes de SENT, mensajes explícitos de fallo/resultado incierto. No envía para HINEBA ni otras aplicaciones. No enlaza Google por correo: sigue siendo obligatorio el token Google firmado y el código para registrar el subject.
- `Mantarraya.Auth.Api/Data/FaroGoogleInvitationRepository.cs`: autorización SQL de administrador vigente y resolución de receptor por SP existente; transacción serializable y `sp_getapplock` por aplicación/destinatario para evitar invitaciones simultáneas. Las guardas de identidad vinculada/invitación vigente no se eluden.
- `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualGoogleInvitationsController.cs`: nueva ruta `POST /api/RAG-MarVirtual/google-invitations/v1/send`, body `{ "email": "..." }`, Bearer + policy RagMarVirtualAdmin, actor y aplicación del JWT; validación SQL adicional. Permite al administrador emitir una invitación cuando no existe una vigente o ya venció; no recupera ni sustituye silenciosamente una válida. Rechaza campos de autoridad ajenos al contrato y peticiones anónimas/otros roles/apps/GUEST.
- `Mantarraya.Auth.Api/Program.cs`: DI de repositorio, transporte que reutiliza AcsEmailService y servicio. Sin nueva dependencia NuGet ni sustitución de Faro/SkiaSharp.
- `Mantarraya.Auth.Api.Tests/FaroGoogleInvitationTests.cs` y registro en su Program: trece casos nuevos.

La orden del PO de enviar invitaciones modifica únicamente para ELFARO la decisión anterior de SPEC012 de no enviar correo en el alta. La activación de usuario, reglas de pertenencia, contraseña, persistencia y contratos previos se conservan. El snapshot solo amplía el texto Message con el resultado del correo; no retorna el código. No se modificó Angular para pedir envío anónimo al fallar Google. El alta autorizada es quien envía; no hay autorregistro ni grants por poseer una cuenta Gmail.

## Configuración TEST y Key Vault

No se creó otro Vault ni otro proveedor. La identidad SystemAssigned de TEST ya tenía permisos Secrets User en `kv-mantarraya`; **no se agregaron roles RBAC**.

Se añadieron únicamente en `mantarraya-auth-api-test`:

- `AzureCommunicationEmail__ConnectionString`: referencia Key Vault al secreto existente; no valor de conexión copiado a archivos.
- `AzureCommunicationEmail__From`: remitente público ya utilizado por el proveedor.
- `Faro__GoogleInvitations__Enabled=true`.
- `Faro__GoogleInvitations__LoginUrl=https://www.mar-virtual.com/ElFaro/#/login`.

App Service confirma la referencia de correo **Resolved**. Los metadatos están en `KEYVAULT_REFERENCIA.json`; también se comprobó por nombre `AzureCommunicationEmail__ConnectionString`, estado Resolved. La primera consulta de estado utilizó un verbo/ruta no admitidos y se corrigió a GET conforme a [la API oficial de referencias Key Vault](https://learn.microsoft.com/en-gb/rest/api/appservice/web-apps/get-app-settings-key-vault-references?view=rest-appservice-2022-03-01). Esa consulta fallida no modificó recursos. No se cambiaron JWT, CORS, conexión SQL, API HINEBA ni otros secretos.

**No se desplegó la API nueva.** La configuración está preparada, pero el automatismo de futuras altas necesita publicar desde Visual Studio la fuente API_DEV actual a TEST con el perfil `mantarraya-auth-api-test - Web Deploy` en Release. El correo inicial se envió mediante el auxiliar autorizado; no se presenta como prueba de una ruta ya desplegada.

## Validación

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Referencia Mac antes del primer cambio | Traer PASS; UserRegistrationController igual, Program diferente; se conserva API_DEV y se añaden solo DI | `MAC_COMPARISON.json`; snapshot `tmp/faro-invitation-mail/Mantarraya-Mac-before.tar.gz` |
| Build Release final | **0 errores, 54 advertencias existentes** | `build-final.log` |
| Suite API final completa | **350 PASS / 0 FAIL** (337 previas + 13 nuevas) | `suite-final.log` |
| Contrato SPEC012 | **25 PASS / 0 FAIL**, contrato/source sin DEV writes | `contrato-spec012.log` |
| Concurrencia con repositorio real y dos conexiones LocalDB | **PASS**: una creada, otra PENDING, una fila; actor distinto rechazado por SP | `concurrencia-localdb.log` |
| Fixture LocalDB | Base sintética propia eliminada; Azure no se utilizó | mismo log; `tmp/faro-invitation-mail/concurrency/Program.cs` |
| Preservación de fuente previa Faro/Skia/OCR/TURNNO | **17 fuentes protegidas idénticas**; Program de tests modificado solo para registrar casos | `FUENTES_CONSERVADAS.json` |
| Diff whitespace | PASS | `diff-check.log` |
| Proveedor real | **Succeeded**, un destinatario, código no registrado | `ENVIO_INICIAL.json` |
| Google real de la cuenta PO | Vínculo, invitación consumida y sesión vigente confirmados en lectura | reporte de acceso anterior |

Las pruebas nuevas cubren omisión de HINEBA, deshabilitado/sin configuración antes de SQL, destinatario del SP, código correo/hash SQL concordantes y sin respuesta secreta, linked/pending/ineligible/forbidden, fallo del proveedor, cancelación incierta, otra aplicación y HTTP Bearer/roles/actor/campos forjados. No se enviaron correos reales a fixtures ni se crearon usuarios de negocio para probar el automatismo.

## Límites y recuperación

Se utiliza envío directo tras la confirmación, con presupuesto de 30s. No se introduce cola durable ni almacenamiento recuperable del código en claro. Un timeout puede dejar envío incierto; el administrador debe revisar el correo antes de pedir otra invitación. Mientras exista una vigente, se conserva y no se afirma reenvío; tras 15min puede emitirse otra por la ruta protegida. No se prometen entrega en bandeja principal ni ausencia de filtros Spam a partir de Succeeded.

La comprobación integrada del alta nueva → correo automático → Google requiere republicar TEST y un fixture autorizado. No se afirma PASS de ese recorrido publicado. No se publicó API, no se tocó la API HINEBA ni hubo nuevos grants/usuarios/cambios de estado. Las siete huellas de permisos ajenos siguen idénticas después de la vinculación. El correo no cambia la autorización ni la recupera para usuarios deshabilitados.

Se conservaron originales Windows y hashes anteriores antes de editar (`tmp/faro-invitation-mail/windows-before/`, `SHA256_ANTES.json`); `SHA256_FUENTES_FINALES.json` identifica los siete archivos de la entrega. Para retirar la función se puede deshabilitar únicamente el flag de TEST; una reversión de código recuperaría exclusivamente esos originales y retiraría los cuatro archivos nuevos, bajo orden de entrega. No se ejecutó reversión. Sin commit/push.
