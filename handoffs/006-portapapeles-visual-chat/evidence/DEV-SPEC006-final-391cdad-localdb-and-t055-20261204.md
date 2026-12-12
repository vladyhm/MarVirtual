# DEV-SPEC006 final candidate 391cdad — LocalDB and T055

**Fecha:** 2026-12-04 · America/Mexico_City. **Candidato API desplegado:** paquete `D:\Proyectos\API_dev\staging\SPEC006-final-20261204.tar.gz`, SHA-256 `391CDAD144B7ABA2206047A514A4BF61662241E2012FFC919290E7C511A55AA0`; tag `mantarraya-dev:rel-391cdad144b7aba2206047a514a4bf61662241e2012ffc919290e7c511a55aa0`. El manifiesto reportado al enviar fue `sha256:89abf4d8974919795da74a6fba8d58469f2e13f025dc4cc05865dc0c8d33a0c6`. `Enviar` validó Swagger y `Estado` reportó que Swagger responde.

## Diagnóstico LocalDB del listado de descripción de rol

Consulta reproducida: `Dame la descripcion del ROL User en la aplicacion EL FARO`. Antes del arreglo, `ResolveDeterministicIntent` escogía la relación genérica `APPLICATION_ROLE/LEFT_TO_RIGHT`, sin `SubjectQuery` y con `ApplicationQuery='EL FARO'`. El LocalDB sintético tenía el SP SPEC005 007, que admite `ROLE_DESCRIPTION` y no admite `APPLICATION_ROLE`; SQL lanzó `51602` en `MARVIRTUAL.Chat_ExploreAccess` (`Unsupported explorer relation.`) y el controlador devolvió HTTP 503. El error 51605 citado anteriormente no correspondía a esta reproducción concreta.

Se corrigió la prioridad del resolver explícito `ROLE_DESCRIPTION` antes del parser genérico y se conservó el nombre `User` original. El repositorio solicita `IncludePresentation=true` solo para `ROLE_DESCRIPTION`, recuperando el nombre de aplicación que el test exige, mediante el parámetro ya soportado por el SP. No se cambió SQL/SP, datos/fixture ni permisos.

Regresión `SPEC005 role description query is resolved as a role and presented by application` PASS; la ejecución completa `--spec005-local D:\Proyectos\API_dev` terminó exitosa, incluyendo el caso de descripción `User` filtrado a `ELFARO`, la presentación `Faro QA` y sin llamada Foundry. No se modificó fixture ni SP.

## Suites locales del candidato

- Build `dotnet build Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore`: 0 errores; advertencias preexistentes de paquetes/análisis.
- SPEC006: 62/62 PASS.
- SPEC005: 35/35 PASS.
- SPEC004: 7/7 PASS.
- Q022: 5/5 PASS.
- Chat68 failed queries: 2/2 PASS.
- Homónimos email-only selectable: 1/1 PASS.
- LocalDB SPEC005 + SPEC006: todos los casos PASS; código de salida 0.

## Smoke real T055 sobre el candidato enviado

Runner: `tools/Invoke-Q020DevSmoke-T055-final-391cdad-20261204.ps1`. El login y logout por proxy `http://localhost:4200/api` devolvieron HTTP 200. Tres consultas sintéticas al API normal devolvieron HTTP 503 `ACCESS_DATA_UNAVAILABLE`: consulta de catálogo directa (Foundry=0), consulta directa sin filas (Foundry=0) y fallback de lenguaje al agente (una llamada; `X-Faro-Agent-Action=reintentar`, catálogo `ACCEPTED`). Por tanto el smoke está **FAIL** y no acredita resultado de SQL ni T055 PASS. Evidencia JSON saneada `DEV-Q020-T055-final-391cdad-20261204.json` (UTC 23:50:56–23:51:00), con SHA candidato y conteos de llamadas; no almacena tokens/secretos.

El preflight SQL independiente read-only confirmó que `MARVIRTUAL.Chat_ListEntities` existe, marker Q021=1 y principal `marvirtual_dev` con EXECUTE del esquema y procedimientos comprobados. La definición de `Chat_ListEntities` tuvo SHA-256 `9B9E09D2439932FD12DBD9EF3926739D81457AE0FFBAF5F91A131A1E4C34A00C`. Esto no demuestra qué principal/configuración usa el contenedor ni determina la excepción de API.

La lectura de logs sigue BLOQUEADA por el wrapper SSH limitado: solo habilita `status`, `pull`, `stage` y `deploy`; no permite `docker logs`, y Developer no tiene Docker CLI en Windows. No se eludió el wrapper ni se modificó infraestructura. Se necesita que el operador autorizado de la Mac devuelva la salida saneada de:

```sh
docker logs --since 2026-12-04T23:50:50Z --timestamps mantarraya-dev 2>&1 | grep -F 'RAG-MarVirtual SQL operation failed.' | tail -n 20
```

La excepción API no está instrumentada con código SQL en la respuesta y el logger registra únicamente el número SQL; la salida del contenedor es necesaria para discriminar el fallo. No solicitar correlation ID ni secreto. Mantener T055 FAIL y no atribuir la causa sin el log.

## Siguiente paso

| Pendiente | Responsable | Dependencia/estado | Siguiente acción | Candidata/evidencia |
|---|---|---|---|---|
| Identificar SQL error de los tres 503 de T055 | PO / operador con Docker en Mac | Bloqueado: wrapper no expone logs | Entregar únicamente el filtro read-only de logs de arriba, sin secretos | API SHA `391CDAD144B7ABA2206047A514A4BF61662241E2012FFC919290E7C511A55AA0`; `DEV-Q020-T055-final-391cdad-20261204.json` |
| Corregir causa concreta si resulta defecto API; repetir smoke T055 | Development | En espera del número/cause del log; no corregir por hipótesis | Reproducir excepción, añadir regresión y volver a probar las consultas esperadas por API normal | Candidato activo tag `mantarraya-dev:rel-391cdad...` |
| Retest caso55 desde Angular | Tester | No habilitado mientras API candidata no dé respuesta funcional | Esperar smoke API PASS y handoff de Coordinator | No se declaró QA PASS |
