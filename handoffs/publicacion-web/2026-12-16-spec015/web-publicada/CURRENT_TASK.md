# Publicación autorizada — Angular SPEC015 en ElFaro

**Fecha:** 2026-12-16, America/Mexico_City (UTC−06:00).  
**Estado:** PUBLICADO_Y_VERIFICADO, 2026-12-16 20:59 America/Mexico_City.  
**Orden directa PO:** «Listo, ya publiqué la API en TEST. Verifica las rutas de SPEC 15 y compila y publica Angular en ElFaro, conservando el acceso solo con Google y sin afectar HINEBA».

La orden autoriza verificar API TEST y publicar el build production de `MarVirtualWeb/` en `marvirtualweb/$web/ElFaro/`. Se conserva `/ElFaro/` como base, hash routing, API TEST y login exclusivo de Google. No incluye publicar API, migrar SQL, cambiar secretos/permisos/infraestructura, crear usuarios o asignaciones, enviar correos, crear conversaciones ni modificar HINEBA.

La publicación se limita a ese prefijo, con respaldo local previo, recursos antes del índice, sin eliminar blobs, cotejo HTTP por SHA-256 y comparación antes/después de todos los otros prefijos y de los recursos públicos HINEBA. Git `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`, con cambios preexistentes; sin commit/push.

El estado y la autorización de esta entrega de ambiente se conservan aquí, sin reabrir ni promover a PASS el cierre por excepción y QA L3 PARTIAL original de SPEC015. Resultados finales en `DEV_REPORT.md` y `RESULTADO.json`.

Entrega concluida: API TEST cotejada, cuatro rutas SPEC015 presentes/protegidas y CORS correcto; Angular production compilado y publicado, 202 pruebas PASS, 22 archivos por origen/44 huellas correctas, Google visible y challenge 200 en escritorio/móvil y ambos dominios, guard redirige a login. Respaldo previo completo de 23 archivos. Los 234 blobs de otros prefijos y los recursos públicos HINEBA quedaron idénticos. No se completó autenticación Google con una cuenta real ni Guardar en Azure.
