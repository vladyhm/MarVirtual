# SPEC016 — Angular corregido, publicado y verificado en ElFaro

**Fecha:** 2026-12-17, 14:37, America/Mexico_City (UTC−06:00).  
**Resultado de entrega:** PUBLICADO_Y_VERIFICADO.  
**Autorización:** PO confirmó DB/API publicadas y ordenó «Adelante con el Angular», en continuación de DB→API→Angular. Bloque y límites en `CURRENT_TASK.md` de esta carpeta.

URL: `https://www.mar-virtual.com/ElFaro/#/login`. Dominio sin www también verificado. Destino exclusivo: `marvirtualweb/$web/ElFaro/`; API TEST existente. Las rutas del reporte parten de la raíz del workspace.

## Correcciones del cliente

- `MarVirtualWeb/src/app/core/auth/auth-session.service.ts`: reconoce ambos resultados 202 `INVITATION_SENT` e `INVITATION_PENDING`, devuelve estados separados y no crea una sesión con ellos. Un 202 desconocido se rechaza aunque incluya un campo token. Se conserva el camino de sesión autenticada.
- `MarVirtualWeb/src/app/core/auth/google-login-feedback.ts`: mensajes compartidos. Enviado usa Success e invita a revisar el correo; pendiente usa Warning e indica que hay un código vigente y no se envió otro correo. Se mantienen denegación exacta «Sin acceso a ELFARO», código inválido y fallo de entrega separados.
- `MarVirtualWeb/src/app/features/login/pages/login-page.production.ts` y `login-page.ts`: muestran el campo de código en enviado/pendiente, permanecen en login y solicitan un challenge nuevo antes del siguiente clic de Google. El challenge del callback previo ya fue consumido por el servidor. Si falla la preparación del siguiente intento, se conserva el mensaje de invitación/campo y se indica recargar, sin afirmar una nueva entrega.
- `google-login-feedback.spec.ts` y nueva `auth-session.service.spec.ts`: validan ambos estados, feedback y rechazo de un 202 desconocido sin crear sesión.
- Se reutilizan las variantes existentes Default Alerts y el campo de invitación de SPEC016. No se agregaron estilos ni se rediseñó el login. El login usuario/password DEV conserva su comportamiento local y queda excluido del build production por la ruta production existente.

## Proveedores publicados por el PO

- Preflight SQL autenticado y consulta de metadatos en conexiones independientes: servidor/base Azure esperados. `security.Auth_Google_CompleteLogin` coincide con la definición preparada para SPEC016 y presenta el séptimo parámetro `@ResultCode nvarchar(32) OUTPUT`. No se ejecutó login ni DDL.
- Swagger TEST coincide con el candidato local SPEC016: Auth 19 rutas, RAG-INVENTORY 22, RAG-TURNNO 13 y RAG-MarVirtual 49. Se conserva SPEC015 y se publica el 202 de Google.
- Las cuatro rutas SPEC015 devolvieron 401 sin Bearer; CORS acepta el origen www y los encabezados authorization/content-type. Las peticiones de comprobación no alcanzaron escrituras de negocio.
- No se publicó API ni se aplicó SQL/configuración en esta entrega Angular.

## Pruebas propias y preparación

| Verificación | Resultado |
|---|---|
| Suite Angular `npm run test -- --watch=false` | PASS: 20 archivos, **211 pruebas**. |
| Build `npm run build -- --configuration production --base-href /ElFaro/` | PASS. Advertencias existentes de estilos y presupuestos, sin errores. |
| Build revisado | **22 archivos / 3 267 543 bytes**; API TEST, Client ID y base correctos; incluye SPEC015/016; sin formulario password, login DEV, API localhost ni mapas de fuentes. |
| Cliente production servido localmente con GIS/API simulados | **12/12 PASS**, seis escenarios por escritorio 1366×900 y móvil 390×844. Ninguna petición simulada llegó a API/Google reales. |
| Publicación HTTP | **44/44 hashes correctos**: 22 archivos en cada dominio. |
| Preservación externa | **236 blobs de otros prefijos idénticos**, más índice y Swagger HINEBA idénticos por SHA-256. |

Escenarios simulados: invitación enviada, vigente, acceso denegado, proveedor de correo no disponible, código inválido después de una invitación pendiente y fallo de renovación del challenge después de envío confirmado. Se verificaron el tipo de alerta, campo de código, permanencia en login, ausencia de sesión/refresh y de password, ausencia de overflow y nonces distintos. Enviado/pendiente usan dos challenges; el reintento con código inválido termina con tres nonces distintos. El fallo de preparación conserva la invitación sin crear sesión.

Se inspeccionaron capturas recortadas de las alertas reales del build, en variantes Success/Warning/Danger existentes. Los valores calculados de color, fondo y tipografía y sus capturas están en `CLIENTE_ESTADOS_SIMULADOS.json` y `simulado-*.png`. Son pruebas del cliente con transporte simulado; no acreditan Google/ACS/SQL E2E.

## Publicación y comprobación pública

Se respaldaron primero los **25 archivos existentes** en `ElFaro/`, con SHA-256 y presencia local confirmados. El upload verificó las huellas del build antes de subir; recursos primero e índice al final. Cache del índice: no-cache/no-store/must-revalidate. No hubo eliminaciones ni cambios globales de Storage, API, Google, ACS, permisos o secretos.

Chrome con contextos QA nuevos comprobó el sitio público en escritorio/móvil con www y escritorio sin www:

- Botón Google real con iframe visible y preparación de challenge HTTP **200**.
- Cero campos de usuario/email y contraseña.
- Sin errores de página/recursos propios ni overflow horizontal.
- Abrir la administración sin sesión redirige a `#/login`.
- Capturas `desktop.png`, `mobile.png` y `sin-www.png`; se inspeccionó la vista móvil final.

## Conservación y recuperación

`PRESERVACION_HINEBA.json` coteja antes/después nombres, ETags y tamaños de todos los blobs fuera de `ElFaro/`. Los 236 coinciden; índice HINEBA y Swagger Auth/RAG-INVENTORY devolvieron 200 y la misma huella. No se alteraron esos recursos ni su API. Los archivos antiguos de ElFaro no reemplazados siguen presentes.

Respaldo: `tmp/spec016-web-release/respaldo-anterior/ElFaro/`; inventario en `ANTES_Y_RESPALDO.json`. Una reversión restauraría solamente esos archivos al mismo prefijo, recursos antes del índice, sin tocar HINEBA ni eliminar otros prefijos. No se ejecutó reversión.

## Límites y evidencia

No se inició sesión con una cuenta Google real, no se recibió correo real, no se crearon usuarios temporales ni se enviaron invitaciones reales de prueba; tampoco se ejecutó Guardar o se crearon conversaciones. La renovación de challenge se probó con GIS/API simulados; en público se acreditaron el proveedor Google visible, preparación y guard. La QA L3 funcional original sigue pendiente y no se promueve a PASS por esta publicación.

Evidencia en esta carpeta: `API_TEST_VERIFICADA.json`, `SQL_AZURE_PUBLICADA.json`, `DB_VERIFICADA.json`, `TEST.json`, `BUILD.json`, `BUILD_CHECKS.json`, `CLIENTE_ESTADOS_SIMULADOS.json`, `MANIFIESTO_WEB.json`, huellas de fuentes, `ANTES_Y_RESPALDO.json`, `PUBLICACION.json`, `HTTP_PUBLICADO.json`, `BROWSER_SMOKE.json`, `PRESERVACION_HINEBA.json`, logs y capturas. Scripts de soporte en `tmp/spec016-web-release/`.

Git `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`, con cambios previos de otras SPEC conservados. Sin commit/push. Esta entrega resuelve el pendiente `INVITATION_PENDING` identificado en la preparación de Azure; no modifica los artefactos de decisión o reportes originales de SPEC016.
