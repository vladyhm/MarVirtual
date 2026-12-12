# Chat68 caso49 — reproducción local de filtro y proyección

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Candidata de referencia:** fix23, paquete SHA-256 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`. **Alcance:** local y sintético; no hubo conexión al SQL compartido, DML, cambios de SP/datos/fixtures persistentes, despliegue ni modificación de fuentes de producto.

## Hallazgo reproducible

Se ejecutó el harness de LocalDB con el controlador API del snapshot fuente fix23. La fixture temporal contenía App A con nombre acentuado y dos memberships elegibles. La frase de diagnóstico equivalente fue: “¿Qué usuarios están habilitados en esta aplicación SPEC005PQA Aplicación A?”

Salida saneada:

- Resolver: `APPLICATION_USER`, `RIGHT_TO_LEFT`, `ListEntityOnly=true`.
- `ApplicationQuery` capturada: `esta aplicacion spec005pqa aplicacion a`.
- Parámetros de `BuildExploreParameters`: el objeto incluye exactamente los siete campos del SP; Dapper recibe `ApplicationQuery` sin cambios.
- `Chat_ExploreAccess` con el filtro capturado: 0 filas.
- La misma operación con `ApplicationQuery` igual al nombre exacto sintético de App A: 2 filas.
- Con esas dos filas, la proyección `APPLICATION_USER/RIGHT_TO_LEFT/ListEntityOnly` produce `Kind=results`, `items=2`, `groups=0`.
- Colación de la LocalDB temporal: `SQL_Latin1_General_CP1_CI_AS`.

El caso por código `SPEC005PQA_APP_A` pasó en la misma ejecución; el caso equivalente por nombre visible reprodujo el fallo. El suite LocalDB completo reportó además un fallo existente no relacionado en `T005-29`; no se atribuye PASS global a esa ejecución. El fallo del escenario de nombre fue una aserción diagnóstica añadida únicamente en una copia temporal del test project; no quedó en el repositorio ni en el producto.

## Causa confirmada

`TryResolveEnabledApplicationUsersQuestion` aplica `NormalizeText` a la consulta completa antes de ejecutar la regex. Esa normalización convierte todo el texto a minúsculas y elimina acentos. La regex contempla `la aplicación`, `aplicación` o `app` después de `en`, pero no contempla el deíctico `esta`. Por ello, en “en esta aplicación …”, el grupo `application` captura también `esta aplicacion` y retiene un valor ya normalizado. `CanonicalizeApplicationQuery` sólo cambia alias conocidos; para App A devuelve ese literal recortado. El constructor Dapper enlaza el valor sin transformación. El SP busca `@ApplicationQuery` por igualdad exacta contra código o nombre, así que el filtro compuesto no coincide y el SP devuelve cero filas. La respuesta vacía ocurre antes del mapeo/presentación; al pasar el nombre exacto, Dapper mapea y el proyector presenta ambas memberships.

Referencias del snapshot fix23:

- `RagMarVirtualController.cs`: `NormalizeText` líneas 1128–1132; `TryResolveEnabledApplicationUsersQuestion` líneas 1405–1417; `CanonicalizeApplicationQuery` líneas 1052–1061.
- `RagMarVirtualRepository.cs`: `BuildExploreParameters` líneas 39–48; el valor `intent.ApplicationQuery` se enlaza directamente al séptimo parámetro.
- Contrato live cotejado previamente: filtro de `APPLICATION_USER` acepta `a.Code=@a OR a.Name=@a`; no era una falla Name-vs-Code ni de dirección.

## Dictamen y límites

La causa de caso49 en fix23 está reproducida en LocalDB sintética: el parser absorbe “esta aplicación” dentro del filtro y el SP recibe el valor equivocado. Dirección y mapeo de filas se comportan correctamente cuando el filtro es el nombre exacto. No se editó API, test compartido, SP, fixture persistente ni datos; no se preparó ni desplegó candidato. Caso49 permanece **FAIL** hasta que Development aplique una corrección/regresión dentro del alcance aprobado y Tester vuelva a validar desde Angular sobre la candidata identificada.

**Fuente/runner:** copia temporal `Case49Fix23Replay` bajo `%TEMP%`, con referencia compilada al API `staging/T056-fix23-active-source-20261205`; las pruebas LocalDB usaron el DDL de `D:\Proyectos\API_dev\DataBase` y una DB aleatoria eliminada por el harness. Salida focal saneada: `captured=0|exactName=2|items=2`; no se guardaron filas, correos ni IDs.
