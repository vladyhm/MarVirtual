# Revisión caso a caso de Chat68 — T044

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Rol:** Tester. **Alcance:** cotejo de los 68 resultados ya registrados para T044; no se repitió ninguna consulta.

## Fuentes y límites

- Expected por caso: `CHAT68_MATRIX_20261203.md` (matriz e-R y preguntas) y su definición de setup/contexto.
- Datos de referencia: los agregados `SELECT` read-only y Verify del fixture anotados en `TESTER-Chat68-content-review-20261203.md` (compañías activas=5, aplicaciones activas=10, HINEBA con 15 usuarios, homónimos sintéticos y asignaciones de rol, dispositivos del usuario sintético).
- Observado: `TESTER-Chat68-DEV-T044-final11-20261203.json`; HTTP 200 en 68/68, sin errores de transporte. El artefacto conserva intent, presentación, conteos, flags, setupSteps y SHA-256 del texto, pero no los textos ni filas renderizadas. El hash no sirve para recuperar los valores.
- Los estados siguientes aplican sólo al candidato histórico T044. T044 no registra un SHA de paquete inmutable comparable con fix04; por tanto no afirma aceptación en la candidata actual.

## Resumen del cotejo T044

| Estado | Casos | Cantidad | Motivo |
|---|---|---:|---|
| PASS | 35, 60 | 2 | Respuesta vacía coincide con los ceros confirmados del fixture para las relaciones sintéticas. PASS acotado al contenido esperado y T044. |
| FAIL | 27, 28, 33, 39, 42, 55 | 6 | Discrepancias observadas frente a conteos/relaciones DB; detalle por ID abajo. |
| BLOCKED | 04, 40, 41, 43, 44, 46, 48, 58, 59, 61, 62, 63, 64 | 13 | Setup de seguimiento usó mensajes normales, no selección e inserción de la respuesta; no es un recorrido equivalente. |
| PARTIAL | 01–68, excluyendo los IDs de las filas anteriores | 47 | Métricas e intent disponibles, pero faltan valores de salida para verificar filas/nombres/filtros/dirección contra DB. |

Conteo: **2 PASS / 47 PARTIAL / 6 FAIL / 13 BLOCKED = 68**. Ningún estado se promueve a PASS funcional vigente de SPEC006 por HTTP 200.

## Matriz por caso

| Caso | Estado T044 | Intent/tipo observado | Items/grupos | Setup | Cotejo / limitación | Referencia |
|---:|---|---|---:|---:|---|---|
| 01 | **PARTIAL** | clarify/clarification | 2/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#01 |
| 02 | **PARTIAL** | clarify/clarification | 2/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#02 |
| 03 | **PARTIAL** | APPLICATION_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#03 |
| 04 | **BLOCKED** | clarify/clarification | 0/0 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#04 |
| 05 | **PARTIAL** | APPLICATION_SCREEN/results | 8/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#05 |
| 06 | **PARTIAL** | APPLICATION_SCREEN/results | 8/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#06 |
| 07 | **PARTIAL** | APPLICATION_SCREEN/results | 2/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#07 |
| 08 | **PARTIAL** | clarify/clarification | 0/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#08 |
| 09 | **PARTIAL** | clarify/clarification | 2/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#09 |
| 10 | **PARTIAL** | clarify/clarification | 2/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#10 |
| 11 | **PARTIAL** | ROLE_USER/results | 5/5 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#11 |
| 12 | **PARTIAL** | ROLE_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#12 |
| 13 | **PARTIAL** | ROLE_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#13 |
| 14 | **PARTIAL** | ROLE_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#14 |
| 15 | **PARTIAL** | ROLE_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#15 |
| 16 | **PARTIAL** | ROLE_DESCRIPTION/results | 0/6 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#16 |
| 17 | **PARTIAL** | ROLE_DESCRIPTION/results | 0/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#17 |
| 18 | **PARTIAL** | APPLICATION_USER/results | 15/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#18 |
| 19 | **PARTIAL** | COMPANY_APPLICATION/results | 4/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#19 |
| 20 | **PARTIAL** | ROLE_DESCRIPTION/results | 0/3 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#20 |
| 21 | **PARTIAL** | ROLE_DESCRIPTION/results | 0/4 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#21 |
| 22 | **PARTIAL** | ROLE_DESCRIPTION/results | 0/4 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#22 |
| 23 | **PARTIAL** | SCREEN_ROLE/results | 6/6 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#23 |
| 24 | **PARTIAL** | SCREEN_ROLE/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#24 |
| 25 | **PARTIAL** | USER_PHONE/results | 0/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#25 |
| 26 | **PARTIAL** | USER_EMAIL/results | 0/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#26 |
| 27 | **FAIL** | COMPANY_APPLICATION/results | 4/0 | 0 | DB T044: 5 compañías activas; respuesta observada con 4. | `final11.json`#27 |
| 28 | **FAIL** | COMPANY_APPLICATION/results | 6/0 | 0 | DB T044: 10 aplicaciones activas; respuesta observada con 6. | `final11.json`#28 |
| 29 | **PARTIAL** | APPLICATION_SCREEN/results | 27/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#29 |
| 30 | **PARTIAL** | ROLE_DESCRIPTION/results | 0/23 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#30 |
| 31 | **PARTIAL** | APPLICATION_USER/results | 72/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#31 |
| 32 | **PARTIAL** | USER_DEVICE/results | 97/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#32 |
| 33 | **FAIL** | COMPANY_APPLICATION/results | 6/0 | 0 | DB T044: 10 aplicaciones activas; respuesta observada con 6. | `final11.json`#33 |
| 34 | **PARTIAL** | ROLE_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#34 |
| 35 | **PASS** | ROLE_USER/empty | 0/0 | 0 | PASS acotado: fixture confirma cero asignaciones de usuarios al rol sintético HINEBA; respuesta vacía esperada. | `final11.json`#35 |
| 36 | **PARTIAL** | ROLE_USER/results | 5/5 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#36 |
| 37 | **PARTIAL** | ROLE_USER/results | 5/5 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#37 |
| 38 | **PARTIAL** | ROLE_USER/results | 5/5 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#38 |
| 39 | **FAIL** | COMPANY_APPLICATION/results | 4/0 | 0 | DB T044: 5 compañías activas; respuesta observada con 4. | `final11.json`#39 |
| 40 | **BLOCKED** | clarify/clarification | 0/0 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#40 |
| 41 | **BLOCKED** | clarify/clarification | 0/0 | 2 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#41 |
| 42 | **FAIL** | clarify/clarification | 10/0 | 0 | DB T044: HINEBA tiene 4 pantallas activas; respuesta fue aclaración con 10 opciones. | `final11.json`#42 |
| 43 | **BLOCKED** | clarify/clarification | 0/0 | 2 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#43 |
| 44 | **BLOCKED** | clarify/clarification | 0/0 | 2 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#44 |
| 45 | **PARTIAL** | SCREEN_ROLE/results | 6/6 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#45 |
| 46 | **BLOCKED** | clarify/clarification | 0/0 | 2 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#46 |
| 47 | **PARTIAL** | SCREEN_ROLE/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#47 |
| 48 | **BLOCKED** | clarify/clarification | 0/0 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#48 |
| 49 | **PARTIAL** | APPLICATION_USER/results | 2/0 | 1 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#49 |
| 50 | **PARTIAL** | APPLICATION_USER/results | 1/0 | 1 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#50 |
| 51 | **PARTIAL** | USER_DEVICE/results | 1/0 | 1 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#51 |
| 52 | **PARTIAL** | USER_DEVICE/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#52 |
| 53 | **PARTIAL** | clarify/clarification | 2/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#53 |
| 54 | **PARTIAL** | clarify/clarification | 2/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#54 |
| 55 | **FAIL** | ROLE_USER/empty | 0/0 | 0 | DB T044: dos usuarios sintéticos homónimos activos y cero aristas de rol; se observó vacío en vez de aclaración. | `final11.json`#55 |
| 56 | **PARTIAL** | USER_VISIBLE_SCREENS/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#56 |
| 57 | **PARTIAL** | APPLICATION_USER/results | 2/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#57 |
| 58 | **BLOCKED** | ROLE_USER/results | 1/1 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#58 |
| 59 | **BLOCKED** | COMPANY_APPLICATION/results | 2/1 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#59 |
| 60 | **PASS** | USER_DEVICE/empty | 0/0 | 1 | PASS acotado: fixture confirma cero dispositivos del usuario sintético consultado; respuesta vacía esperada. | `final11.json`#60 |
| 61 | **BLOCKED** | COMPANY_APPLICATION/results | 2/1 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#61 |
| 62 | **BLOCKED** | clarify/clarification | 0/0 | 2 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#62 |
| 63 | **BLOCKED** | APPLICATION_USER/results | 6/1 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#63 |
| 64 | **BLOCKED** | APPLICATION_USER/results | 6/1 | 1 | La secuencia dependía de contexto/seguimiento; T044 la construyó con mensajes ordinarios y no con selección e inserción real del resultado. Requiere replay UI equivalente. | `final11.json`#64 |
| 65 | **PARTIAL** | APPLICATION_USER/results | 15/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#65 |
| 66 | **PARTIAL** | APPLICATION_USER/results | 6/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#66 |
| 67 | **PARTIAL** | APPLICATION_USER/results | 1/1 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#67 |
| 68 | **PARTIAL** | out_of_scope/message | 0/0 | 0 | Intent, tipo, conteos y presencia de marcador están registrados, pero no el texto ni las filas de salida; el hash no permite validar cada valor, filtro y dirección contra DB. | `final11.json`#68 |

## Resultado y requisito de reejecución

El cotejo histórico deja identificadas seis discrepancias funcionales y dos vacíos válidos. Los 47 PARTIAL y 13 BLOCKED no se convierten en PASS: la evidencia de T044 no contiene los valores de salida o la secuencia no reprodujo el flujo de UI. Los dictámenes históricos de T044 se conservan; este documento no altera las ejecuciones previas.

La API vigente para el trabajo actual es distinta: fix04 SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`. Para que Chat68 contribuya a la aceptación vigente se requiere una reejecución completa de los 68 casos contra ese candidato y fixture compatible: capturar valores estructurados/renderizados saneados para la comparación e-R/DB; para los 13 BLOCKED realizar el setup mediante selección/inserción real y no mensajes sustitutos. Esta asignación no hizo esa reejecución.

