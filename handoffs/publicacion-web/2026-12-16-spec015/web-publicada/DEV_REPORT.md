# SPEC015 — Angular publicado en ElFaro y API TEST verificada

**Fecha:** 2026-12-16, 20:59, America/Mexico_City (UTC−06:00).  
**Resultado:** PUBLICADO_Y_VERIFICADO dentro del alcance de entrega.  
**Autorización:** orden directa del PO registrada en `CURRENT_TASK.md`: verificar la API TEST ya publicada por el PO, compilar/publicar Angular en ElFaro, conservar Google y HINEBA.

URL principal: `https://www.mar-virtual.com/ElFaro/#/login`. También se verificó `https://mar-virtual.com/ElFaro/#/login`.

## API TEST publicada por el PO

Se consultaron los Swagger públicos y se cotejaron sus rutas/operaciones/esquemas con los candidatos de la revisión anterior. Todos coinciden: Auth 19 rutas, RAG-INVENTORY 22, RAG-TURNNO 13 y RAG-MarVirtual 49.

Las cuatro rutas de SPEC015 están desplegadas, todas POST bajo `/api/RAG-MarVirtual/user-role-link/v1`:

| Ruta | Sin Bearer | Preflight desde `https://www.mar-virtual.com` |
|---|---|---|
| `users/search` | 401 | 200; origen y encabezados `authorization,content-type` admitidos. |
| `roles/search` | 401 | 200; origen y encabezados admitidos. |
| `status` | 401 | 200; origen y encabezados admitidos. |
| `save` | 401 | 200; origen y encabezados admitidos. |

El método POST es un método simple de CORS; la ausencia de `Access-Control-Allow-Methods` en estas respuestas no bloquea ese método. Los encabezados no simples requeridos sí están admitidos. No se enviaron credenciales ni se alcanzó una escritura de negocio con estas comprobaciones sin Bearer. La revisión anterior acreditó SP y permiso EXECUTE del principal real; no se repitieron migraciones ni grants.

## Compilación y publicación Angular

- Fuente: `MarVirtualWeb/`, con cambios SPEC015 ya existentes. No fue necesario modificar código del producto.
- Suite `npm run test -- --watch=false`: **18 archivos, 202 pruebas PASS**.
- Build `npm run build -- --configuration production --base-href /ElFaro/`: PASS. Se conservan advertencias existentes de estilos/presupuesto, sin errores.
- Build revisado: **22 archivos, 3 265 486 bytes**, salida `MarVirtualWeb/dist/marvirtual-faro/browser/`.
- Comprobaciones de build: API TEST y Client ID Google correctos, base `/ElFaro/`, endpoint SPEC015 incluido, sin formulario password/login DEV, sin URL API localhost y sin mapas de fuentes.
- Destino exclusivo: cuenta `marvirtualweb`, contenedor `$web`, prefijo `ElFaro/`.
- Se subieron primero los recursos y al final `index.html`, con `no-cache, no-store, must-revalidate` para el índice. No se eliminaron blobs ni se modificó configuración global de Storage.
- Lectura HTTP posterior: **22/22 archivos correctos por SHA-256 en cada dominio; 44/44 comprobaciones correctas**.

## Google, interfaz y rutas protegidas

Se usaron contextos Chrome QA nuevos, sin sesión del PO ni credenciales Google, en escritorio 1366×900 y móvil 390×844; adicionalmente se comprobó el dominio sin www.

- Botón real de Google renderizado con su iframe, no solo el botón de espera.
- Preparación de login Google: **HTTP 200** en las tres vistas.
- Cero campos de usuario/email y contraseña en el login.
- Sin overflow horizontal, errores de página ni recursos propios fallidos.
- Intentar abrir `/administracion-accesos` sin sesión redirige a `#/login` en los tres contextos.
- Se inspeccionaron las capturas desktop/mobile; no se cambió el diseño.

El primer intento del probe evaluó `page.url()` inmediatamente después de una navegación que solo cambiaba el hash y marcó falsamente la redirección como incompleta. Se conservó en `BROWSER_SMOKE-PRIMER_INTENTO.json`; el probe corregido espera explícitamente la URL final del guard. El retest pasó en los tres contextos. No se modificó el guard ni el código publicado para resolver la comprobación.

No se completó OAuth con una cuenta real, no se vinculó ninguna cuenta y no se realizó una asignación de Rol en Azure. La comprobación acredita renderizado Google, preparación y protección de rutas, no un login E2E ni Save autenticado.

## Preservación HINEBA y recuperación

- Antes de publicar se descargaron y verificaron los **23 archivos previos** de `ElFaro/`, incluido `Test.txt`.
- Respaldo: `tmp/spec015-web-release/respaldo-anterior/ElFaro/`; inventario y SHA-256 en `ANTES_Y_RESPALDO.json`.
- Los **234 blobs de otros prefijos** conservan nombre, ETag y tamaño exactos antes/después.
- El índice público de HINEBA y sus Swagger Auth/RAG-INVENTORY respondieron 200 y conservaron exactamente su SHA-256 anterior.
- No se publicó API, no se modificó HINEBA ni su configuración, no se cambiaron secretos, permisos o infraestructura; no hubo SQL de negocio, usuarios temporales, correos o conversaciones.
- Los archivos antiguos de ElFaro no reemplazados por este build siguen presentes. Para volver a la versión anterior, restaurar únicamente los archivos del respaldo dentro de `ElFaro/`, recursos primero e índice al final; no hace falta eliminar otros prefijos. No se ejecutó una reversión.

## Evidencia y estado

`API_TEST_VERIFICADA.json`, Swagger publicados, `TEST.json`, `BUILD.json`, `BUILD_CHECKS.json`, `MANIFIESTO_WEB.json`, `SHA256_FUENTES.json`, `ANTES_Y_RESPALDO.json`, `PUBLICACION.json`, `HTTP_PUBLICADO.json`, `PRESERVACION_HINEBA.json`, `BROWSER_SMOKE.json`, capturas y logs en esta carpeta. Scripts en `tmp/spec015-web-release/`. Las rutas de este reporte parten de la raíz del workspace.

La entrega de ambiente está completa. El cierre por excepción de SPEC015 y su QA L3 `PARTIAL` original no se promueven a PASS: siguen fuera de esta verificación los casos pendientes de login efectivo del usuario sintético en la aplicación destino, fallo transaccional/respuesta perdida y matriz integral de alertas/accesibilidad. Git `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`, con cambios previos; sin commit/push.
