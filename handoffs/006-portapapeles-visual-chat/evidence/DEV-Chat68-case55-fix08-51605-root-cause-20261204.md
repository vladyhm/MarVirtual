# Developer — causa SQL 51605 de Chat68 caso55/fix08

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Fuente:** logs saneados entregados por el PO en el chat y copiados en `evidence/COORD-006-case55-log-excerpt-20261204.md`. **Entorno:** Mantarraya DEV / `MarVirtualDb_Dev`. La evidencia recibida registra tres `POST /api/RAG-MarVirtual/chat` con HTTP 503 y SQL 51605 entre 22:27:00Z y 22:28:51Z; no contiene contenido de excepción ni parámetros SQL.

## Causa confirmada en el código de fix08

La guarda de `DataBase/RAG-MarVirtual/011_Q023_Chat68QueryContracts.sql` lanza 51605 cuando una operación requiere filtro de origen o aplicación y el parámetro queda nulo. Para la búsqueda sintética de homónimos de `¿Qué roles tiene Homonimo en HINEBA?`, el flujo consulta primero `ROLE_USER/RIGHT_TO_LEFT`. Como USER01/USER02 no tienen roles en HINEBA, esa consulta debe devolver cero filas y el controlador usa `BuildRoleHomonymLookup` para buscar las cuentas mediante `APPLICATION_USER/LEFT_TO_RIGHT`.

En el paquete exacto fix08 `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`, `BuildRoleHomonymLookup` construía esa segunda intención con `ApplicationQuery = null`. El contrato SQL exige `ApplicationQuery` para `APPLICATION_USER/LEFT_TO_RIGHT`; por tanto la llamada de búsqueda de homónimos activa la guarda 51605 y el controlador convierte el error SQL a HTTP 503. Esto explica los tres 503 registrados.

## Verificación del fix ya presente en la candidata posterior

El snapshot de código activo obtenido después del candidato API 391cdad fue conservado sin sobrescribir el repositorio y tiene SHA-256 `1C6A50B8DA1B97DB13E8CF3B278E580A6A3AC3553A8CB3AA6F87E4C4317C36AB`. En ese snapshot, `BuildRoleHomonymLookup` asigna `ApplicationQuery = roleIntent.ApplicationQuery`, preservando el filtro explícito HINEBA. La prueba focal `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter "Chat68 failed queries preserve context"` terminó con exit code 0 y `PASS SPEC006 Chat68 failed queries preserve context, app filters and selectable homonyms` (1/1). La consulta posterior T055 no reproduce el 51605 de esta ruta en esa versión; T055, sin embargo, sigue FAIL por respuestas HTTP 503 de sus tres preguntas.

## Limitación y hallazgo separado

El extracto de logs solo trae el número SQL, no `RelationCode` ni presencia/nulidad de parámetros; la atribución anterior se confirma por el bug concreto presente en el paquete fix08 y el flujo homónimo previsto. En la candidata 391cdad se encontró además que `RagMarVirtualRepository.ExploreAsync` envía `IncludePresentation` como parámetro adicional aunque la definición/runtime de `MARVIRTUAL.Chat_ExploreAccess` inspeccionada en DEV expone solo siete parámetros. Ese desajuste puede causar un error de parámetros no admitidos en consultas de exploración que llegan al procedimiento, pero no es el origen del SQL 51605 y requiere diagnóstico separado antes de afirmarlo como causa de los 503 T055.

**Sin cambios de SQL/SP, datos/fixture, DML, permisos, Angular/diseño/login, Foundry, secretos, infraestructura ni producción.** La prueba focal citada es de Developer y no sustituye QA Angular independiente.
