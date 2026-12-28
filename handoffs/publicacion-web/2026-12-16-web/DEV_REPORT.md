# Publicación Angular ElFaro con API TEST

Fecha: 2026-12-16, America/Mexico_City (-06:00). Responsable: Development.
Resultado: **WEB PUBLICADA Y VERIFICADA; ACCESO GOOGLE BLOQUEADO POR APROVISIONAMIENTO PENDIENTE**. No cierre SDD ni QA independiente.

URL: `https://mar-virtual.com/ElFaro/#/login`. Recursos en `marvirtualweb/$web/ElFaro/`. API: `https://mantarraya-auth-api-test-h0h3aqepcjfpg5gv.canadacentral-01.azurewebsites.net/api`. La orden directa PO, alcance y criterios están en `CURRENT_TASK.md`. La posterior disponibilidad del PO para credenciales/Vault no requiere crear ese recurso: Google GIS solo utiliza el Client ID público en navegador; no se emplea Client Secret.

## Cambios y publicación

- `MarVirtualWeb/src/app/core/config/environment.ts`: API TEST y Client ID público existente de Faro.
- `MarVirtualWeb/src/app/app.config.ts`: hash routing únicamente en producción; base href `/ElFaro/` al compilar. Evita necesitar cambios globales de fallback de Storage que afectarían otros sitios.
- Se reutiliza sin rediseño `app.routes.production.ts` y `login-page.production.*`: solo Google, sin formulario usuario/password ni ruta DEV. No se modificó el login local DEV.
- En TEST se agregaron cuatro App Settings públicos necesarios: `Auth__Google__ClientId` y `Cors__AllowedOrigins__0/1/2` para mar-virtual.com, www.mar-virtual.com y el origen Storage. Antes no estaban definidos. El CORS de plataforma ya contenía esos orígenes y se conservó. No se cambiaron secretos, SQL, grants, código API ni la API que utiliza HINEBA.
- Se respaldó el único archivo previo `ElFaro/Test.txt` en `tmp/publicacion-elfaro/Test.txt.before`; se conservó también remotamente. Se subieron primero 21 recursos y finalmente index.html con no-cache/no-store. No se borraron blobs ni se tocaron otros prefijos.

## Verificaciones reales

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Build producción con base `/ElFaro/` | PASS; advertencias de tamaño y @import de estilos existentes | `build.log` |
| Suite Angular final | **197 PASS / 0 FAIL**, 18 archivos | `tests-final.log` |
| Bundles | API TEST/Client ID correctos; sin formulario contraseña ni dependencia del login DEV | `BUILD_CHECKS.json` |
| HTTP publicado | **22 de 22 archivos con SHA-256 correcto**, índice HINEBA idéntico al previo | `HTTP_PUBLICADO.json`, `MANIFIESTO_WEB.json` |
| Chrome aislado escritorio/móvil | 0 campos usuario/password, solo Google, sin overflow horizontal; muestra error real de preparación del login | `BROWSER_SMOKE.json`, `desktop.png`, `mobile.png` |
| SQL preflight autenticado de lectura | Servidor/base Azure esperados; SELECT catálogo disponible; definición del resolver revisada | `SQL_PREFLIGHT.txt` |
| Cuenta indicada por PO y ELFARO | Cuenta existente: 1; aplicación ELFARO: 0; membresías Faro: 0; FARO_ADMIN: 0 | `SQL_USER_CHECK.json` |
| Preparación de login Google en TEST | **401 GOOGLE_LOGIN_DENIED** desde ambos orígenes; no se recibe nonce | `GOOGLE_PREFLIGHT.json` |

Comandos: `ng build --configuration production --base-href /ElFaro/`; `ng test --watch=false`. Se publicó la salida `MarVirtualWeb/dist/marvirtual-faro/browser`, no una compilación DEV ni un harness. No se afirma login Google completo, autorización Faro ni operación del chat.

## Conciliación de dos fallos de pruebas

La primera suite dio 195 PASS/2 FAIL. No eran regresiones provocadas por el entorno ni fallos nuevos de producto. En `access-admin-page.spec.ts` una aserción exigía filtros cruzados en la resolución independiente de tarjetas, aunque el contrato admite filtros opcionales y el producto necesita detectar aplicaciones distintas para explicarlas; se conserva la validación posterior de pareja en `/status` y la prueba negativa de cruce de aplicación. Ahora se comprueba la llamada real por cada ID y la consulta de estado con ambos.

La segunda esperaba paso SCREEN al seleccionar un rol cuando ya había pantalla precargada; el comportamiento vigente consulta el estado y pasa a REVIEW. Se ajustó a REVIEW con aserción de pantalla preservada y `/status(17,28)`, y fixture de respuesta correspondiente a esa pareja. No se debilitó el guard de escritura, no se eliminaron casos ni se cambió código de producto de SPEC014. Se conservaron los otros cambios previos del archivo. La repetición completa pasó 197/197.

## Bloqueo confirmado de Google

En Azure MarVirtualDb no existe la aplicación `ELFARO`. `Auth_GetApplicationIdByCode` solo devuelve aplicaciones con ese Code y activas; la ruta Google requiere poder resolverla. El rechazo sucede antes de elegir una cuenta Google. Además, la cuenta existente indicada por el PO todavía no tiene membresía ni rol FARO_ADMIN. La verificación no devolvió contraseñas, hashes, subject Google, tokens ni datos personales adicionales.

El alta del administrador y los permisos API se dejaron pendientes por orden previa del PO. La publicación Web no cambia esos permisos. TEST comparte SQL con HINEBA: no se creó la aplicación, roles, membresías, ligues, invitaciones, usuarios ni grants durante esta tarea.

Se dejó una propuesta concreta y **NO EJECUTADA** en `PROPUESTA_050_ACCESO_NO_EJECUTAR.sql`, basada en el script 050 del paquete Azure anterior. Resuelve exclusivamente por email la cuenta existente indicada por el PO, exige unicidad/elegibilidad, crea si faltan la aplicación con el ID de policy vigente, rol/pantalla Faro y sus relaciones. Es transaccional, idempotente y no reactiva usuarios ni cambia su estado. Requiere autorización del PO para levantar el pendiente anterior; no concede permisos SQL al principal API ni vincula automáticamente Google por email. La vinculación Google deberá seguir el mecanismo de invitación/subject aprobado y la verificación posterior de OAuth/orígenes.

Aún no se acreditó la autorización del dominio publicado en Google Cloud, la vinculación de la cuenta Google ni permisos efectivos Foundry del runtime. La falta de aplicación impide llegar a probarlos; no se presume PASS. Las capturas muestran el estado bloqueado real. No se cambió el cliente OAuth en Google ni se creó Vault.

## Recuperación y preservación

El prefijo estaba sin aplicación previa; el archivo Test.txt se conserva. Un retiro de esta entrega consistiría en eliminar únicamente los 22 nombres del manifiesto publicado con orden expresa, sin tocar otros blobs. Para revertir los cambios públicos de TEST, retirar únicamente las cuatro claves añadidas, conservando las restantes. No se ejecutó ninguna reversión.

Git raíz: main, HEAD 5476fe7b99fb2f415d708b510d432cf010bfef5a; árbol ya modificado antes de la tarea. No commit ni push. No se atribuyen a esta tarea los cambios previos de SPEC014 ni se altera su CURRENT_TASK/selector.
