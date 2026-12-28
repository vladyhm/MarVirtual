# Publicación de API Faro en DEV

**Fecha:** 2026-12-15 · America/Mexico_City  
**Destino:** `mantarraya-dev` en la Mac mini, vía túnel DEV existente.  
**Autorización:** instrucción explícita del PO en este chat: «Publica la API con lo necesario para que funcione el sistema».  
**Alcance:** restauración/publicación del paquete de API DEV para Faro. Sin producción, migraciones, cambios SQL, cambios de permisos ni operaciones de negocio.

## Procedencia y paquete

- Se obtuvo una instantánea read-only de la API activa de la Mac mini con `Mantarraya-Dev.ps1 -Accion Traer` y se comparó con `D:\Proyectos\API_dev`.
- Para el candidato se usó la instantánea activa como fuente de `Mantarraya.Auth.Api`, `Utilerias` y `Hineba.AlphaInventory`, evitando incluir módulos locales ajenos a Faro y archivos de configuración/secretos.
- Build Release del staging: **PASS**, 0 errores y advertencias registradas en la salida de build (incluye auditoría de NuGet sin acceso a nuget.org).
- Paquete enviado: `tmp/api-recovery-20261215/Faro-API-restore-20261215.tar.gz`.
- SHA-256 del paquete antes y después de `Enviar`: `CFBD1ABB51FDEE49C141CBB199512CF886659B2453570986159AC2741A931256`.
- `Preparar` informó imagen preparada sin cambiar la API activa; manifest del candidato: `sha256:069f957f9822c2bcc66b65627b6b832efdc3a00ad4b0e3fa636c66fec6f4c52d`.

## Verificación posterior

- `Mantarraya-Dev.ps1 -Accion Estado`: informó que Swagger responde en la Mac mini.
- `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json`: HTTP 200.
- El documento OpenAPI publicado contiene, entre otras, estas rutas: `catalog/summary`, `application-selector/v1/search`, `screen-registration/v1/*`, `role-registration/v1/*`, `user-registration/v1/*` y `company-application-link/v1/*`.
- `GET /api/RAG-MarVirtual/catalog/summary` sin sesión: HTTP 401. Esto confirma respuesta protegida de la ruta; no es una comprobación funcional autenticada.

## Límites del resultado

La publicación de rutas y el build no equivalen a QA funcional ni a `QA L3 PASS`. No se hizo login, escritura, consulta SQL, migración, fixture, cleanup ni prueba de alta. La prueba de contrato ejecutada contra el árbol local de `API_dev` no pudo iniciar por una referencia de paquete malformada (`Microsoft.Pasame Data.SqlClient`); no se corrigió el árbol ni se reporta como PASS. Se mantiene evidencia separada para que el consumidor valide en DEV los flujos autenticados que le correspondan.

No se modifican los cierres históricos de SPEC011, SPEC012 ni SPEC013 por esta publicación operativa.
