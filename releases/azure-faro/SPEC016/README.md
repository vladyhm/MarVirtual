# SPEC016 — Cambio SQL preparado para Azure MarVirtualDb

**Preparado:** 2026-12-17, America/Mexico_City (UTC−06:00). **No ejecutado en Azure.**

Destino: `sql-mantarraya.database.windows.net` / `MarVirtualDb`.

## Archivos y orden

1. Confirmar recuperación de la base antes del cambio. El respaldo incluido aquí es la definición del procedimiento; no es un respaldo completo de los datos.
2. Ejecutar **completo** `001_INSTALAR_SPEC016_MarVirtualDb.sql` en SSMS, conectado al destino indicado. No necesita SQLCMD Mode. El resultado esperado es `INSTALACION_OK` y una firma de siete parámetros, con `@ResultCode nvarchar(32) OUTPUT` al final. Una repetición de la misma versión devuelve `YA_EN_VERSION_DESTINO`.
3. Ejecutar `002_VERIFICAR_SPEC016_MarVirtualDb.sql`, de solo lectura; resultado esperado `SPEC016_VERIFICADA`.
4. Publicar la API desde `D:/Proyectos/API_dev`, proyecto **Mantarraya.Auth.Api**, perfil **mantarraya-auth-api-test - Web Deploy**, configuración **Release**.

Publicar la API nueva antes del SP provoca incompatibilidad: la API ya envía el parámetro `@ResultCode`. La versión anterior de la API puede seguir usando el SP nuevo porque ese parámetro es opcional.

## Alcance SQL

Solo altera `security.Auth_Google_CompleteLogin`. Conserva los seis parámetros anteriores, incluido `@CompanyId`, y agrega un resultado interno opcional para distinguir autenticación correcta, identidad sin vínculo, cuenta no elegible, invitación inválida y challenge inválido.

No crea objetos persistentes, no modifica otros SP, no hace GRANT, no concede accesos y no ejecuta el login ni envía correo durante la instalación. La tabla temporal `#FaroUser` ya pertenecía al SP existente y solo se crea cuando ese SP se ejecuta normalmente.

La lógica nueva proviene de `../API_dev/DataBase/Spec016.Auth_Google_CompleteLogin.Dev.Alter.sql`, desde la raíz del workspace. No ejecutar ese archivo DEV directamente en Azure: tiene guards de base/principal/hashes de DEV.

La instalación verifica base, servidor Azure, permiso ALTER y definición previa; también coteja las dependencias Google leídas en el preflight. Todo el DDL se ejecuta en transacción y se compara la definición posterior antes del commit. Los hashes normalizan CRLF a LF y el verbo DDL anterior a `PROCEDURE`, que SQL Server puede reescribir; conservan nombre, firma y cuerpo.

Si aparece un error de preimagen/dependencia diferente, conservar el estado y conciliar nuevamente; no retirar los guards para forzar la aplicación.

## Reversa

`090_REVERTIR_SPEC016_MarVirtualDb.sql` restaura el **cuerpo y firma reales de Azure previos a esta entrega**, no la preimagen de DEV. Usa `ALTER` para restaurar el objeto existente, conservando sus permisos. Solo acepta la definición instalada por este paquete. Primero volver a una API que no requiera `@ResultCode`; después ejecutar la reversa SQL.

`RESPALDO_Auth_Google_CompleteLogin_AZURE_ANTES.sql.txt` conserva la preimagen para revisión; usar la reversa protegida para restaurar. `evidencia/DEFINICION_SPEC016.sql` es el cuerpo aislado para cotejo/sintaxis, no el instalador de Azure.

## Validación y pendientes

Los tres scripts y el cuerpo del SP pasaron parser T-SQL 160 sin errores. El cuerpo embebido se cotejó con la fuente DEV y la reversa con la definición Azure. No se ejecutó DDL ni una reversión real en Azure durante la preparación.

API_dev pasó build Release, 350 regresiones, contratos SPEC013/014/015 y pruebas focales Google; también preparación local win-x86. ACS/Google están configurados en TEST y la referencia Key Vault de ACS está `Resolved`, sin realizar envío real.

El recorrido correo/Google real sigue pendiente. ElFaro público sigue con Angular SPEC015. Antes de publicar el cliente SPEC016, alinear el manejo de **ambos** estados `INVITATION_SENT` e `INVITATION_PENDING`: el cliente local inspeccionado solo maneja explícitamente el primero. Esta entrega no modifica ni publica Angular.

Detalle y evidencias: `handoffs/publicacion-web/2026-12-17-spec016/` desde la raíz del workspace. SPEC016 sigue en desarrollo con QA L3 pendiente; la preparación para TEST no equivale a QA funcional completa.
