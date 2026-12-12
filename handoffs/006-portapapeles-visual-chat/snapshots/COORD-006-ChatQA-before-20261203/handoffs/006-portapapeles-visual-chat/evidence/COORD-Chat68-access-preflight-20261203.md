# Preflight de acceso y datos — Chat68 DEV

Fecha/zona: 2026-12-03 · America/Mexico_City. Coordinación; no es dictamen Tester.

## Evidencia ejecutada

- Túnel SSH existente a `192.168.3.188`: forwards activos a API `127.0.0.1:15009` y SQL `127.0.0.1:11433`.
- Angular: GET `http://localhost:4200/login` → 200; GET `/administracion-accesos` → 200.
- API desplegada: GET Swagger RAG → 200, `RAG-MarVirtual v1`, endpoint chat presente. Versión T042; tar SHA-256 `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`.
- Inicio OAuth de ELFARO: POST por Angular proxy `/api/auth/login/google/challenge`, Origin `http://localhost:4200`, JSON `applicationCode=ELFARO` → HTTP 200. Se descartó el cuerpo/nonce; no se autenticó usuario.
- Chat anónimo: POST `/api/RAG-MarVirtual/chat` con `{}` → HTTP 401. No se envió texto de consulta ni se leyeron resultados.
- Código revisado: la UI de Angular sólo presenta Google Identity Services y envía el credential de Google a `/auth/login/google`; no hay formulario local usuario/contraseña. El API mantiene el login tradicional aparte, que la UI no utiliza. El challenge 200 confirma configuración/origen/app, no la vinculación Google, sesión ni privilegios de ADMIN.

## Secretos / identidad

- El lector PowerShell SecretManagement no está instalado y las herramientas disponibles en esta sesión no ofrecen un conector Secret Manager. La credencial `DB development` local está en `.secrets/Credenciales.env`, archivo ignorado por Git y documentado para el preflight anterior. El loader oficial indica que el último par usuario/contraseña se usa para SQL; no se imprimió ningún valor.
- El OAuth client de servidor está presente y el challenge respondió 200; no equivale a una credencial Google de usuario. No se encontró una entrada QA nombrada en Windows Credential Manager ni una credencial Google de ADMIN accesible por canal Secrets en esta sesión. No se usó ninguna cuenta de Vlady ni el navegador personal.
- Por lo tanto, no se pudo comprobar que la identidad de ADMIN esté vinculada a Google, que emita una sesión `ELFARO`, o que sus permisos se limiten al chat. No se intentó el login tradicional ni se usó la cuenta ADMIN con un secreto de otro propósito.

## Preflight SQL

- Destino/base/principal prescritos comprobados sin mostrar valores: `127.0.0.1,11433` / `MarVirtualDb_Dev` / `marvirtual_dev`. SQL TCP está accesible.
- Dos intentos de preflight se abortaron antes de ejecutar `sqlcmd`: el primero usó parseo incorrecto de comillas y no envió consulta; el siguiente, con el parser de `Run-Dev.ps1`, detectó SSMS abierto y se detuvo. En una lectura posterior SSMS figuró cerrado, pero al repetir el preflight volvió a aparecer abierto. No se cerró una aplicación del usuario ni se consultó la base; no hay resultado de autenticación, DB_NAME/USER_NAME ni permisos.

## Fixture y bloqueo

- No se encontró un cargador/reset DEV de Chat68 ya preparado.
- El fixture local de SPEC 005 (`Invoke-ChatDbFixtureSmoke.ps1`) usa una única transacción revertida y ejecuta las pruebas dentro de esa transacción. Es un ejemplo de reset seguro, pero una API externa no vería los datos no confirmados; no se puede entregar como comando para esta integración.
- No se creó ni ejecutó un seed/reset en DEV. Falta completar preflight, inspeccionar metadata/permiso del principal y diseñar/validar una carga con IDs sintéticos exclusivos y reset por esos IDs. Antes de Chat68 hay que demostrar que el acceso/query no devuelve datos reales: varias preguntas amplias pueden listar todo el catálogo actual de DEV.

## Acción mínima / responsables

1. **Custodio de identidad/Secrets:** publicar en el Secret Manager conectado la credencial Google del ADMIN QA o confirmar que ya existe una identidad Google vinculada a ADMIN y habilitar el acceso a esa entrada por el canal autorizado. No compartir credenciales en chat. Confirmar que esa identidad está autorizada sólo para la superficie del chat.
2. **Usuario con SSMS abierto:** cerrarlo durante el preflight; Development puede entonces autenticar `marvirtual_dev` y registrar sólo base/usuario/permisos. No se reutilizará una sesión SQL de SSMS.
3. **Development + proveedor de datos QA:** preparar, validar y entregar un comando `Load/Reset/Verify` con namespace/IDs propios; comprobar idempotencia y que Reset sólo elimine sus propios datos. Tester debe ejecutarlo por cuenta propia antes de cualquier consulta integrada.
4. **Tester:** tras acceso y fixture, iniciar sesión desde perfil aislado en Angular, ejecutar una consulta permitida, hacer Reset y repetirla; comparar la respuesta sintética exacta. Sólo si ese smoke pasa, ejecutar los 68 casos y actualizar su propio TEST_REPORT.

Mientras falten 1–3, el smoke autenticado, reset, repetición y las 68 consultas integradas siguen BLOCKED. No usar respuestas simuladas como reemplazo, no cambiar Google Login, no crear `LOGINTESTER`, no consultar datos reales, no cambiar esquema/SP, `.env.dev` ni producción.
