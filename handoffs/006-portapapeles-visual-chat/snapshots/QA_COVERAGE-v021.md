# Cobertura de coordinación — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Fuente: Coordinator; se actualiza con el preflight sintético independiente de Tester.

## Retest T034 — estado vigente

La QA abierta y el CT-006-26 PASS registrados abajo corresponden al candidato
anterior `spec006-angular-20261202-182207` y se conservan como historial.
Para T034 hay un candidato Angular nuevo exacto:
`spec006-angular-20261202-190550`, manifest SHA-256
`848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`.
Coordinator asigna a Tester el preflight independiente antes de volver a
declarar `READY_FOR_QA` o abrir `IN_QA`. La API con tar
`E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`
está desplegada; CT-006-27 sigue BLOCKED mientras falte identidad/fixture y una
consulta autenticada. El smoke Angular usa mocks y no acredita datos TURNNO.

La matriz canónica es `specs/006-portapapeles-visual-chat/tests/test-plan.md`. Estado Coordinator: `READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T18:32-06:00, tras acuse Tester T029 en candidato exacto.
Tester ejecutó una preprueba independiente de 9 checks sintéticos, con primer
intento `EBUSY` y retest completo del comando PASS. Los casos oficiales no se
marcan PASS por esa preprueba; las partes observadas se mantienen PARTIAL y sus
requisitos restantes quedan bloqueados.

### Retest independiente posterior a T033 — 2026-12-02

Tester ejecutó el runner vigente y obtuvo 10/10 PASS, incluida la ficha/inserción
USER sólo con correo, label original en la respuesta, borrador conservado sin
envío y limpieza al salir/recargar/logout. Evidencia Tester:
`evidence/TESTER-angular-smoke-user-email-box-retest.json`; reporte:
`TEST_REPORT.md`, TEST-006-006. Esto es un retest focalizado del harness y no
completa la ejecución de CT-006-03/13 según sus fixtures/casos formales; los
dictámenes de esos CT permanecen PARTIAL. Conteo formal vigente: 1 PASS, 16 PARTIAL, 10 BLOCKED. `READY_FOR_QA=YES`, `IN_QA=YES`; ejecución QA en curso con CT no demostrados aún abiertos.

| Casos | Requisito / bloque | Resultado actual | Fuente / evidencia | Limitación |
|---|---|---|---|---|
| CT-006-01..03, 05..06 | Cajas/lista/tipos/reemplazo/homónimos; B-003 | PARTIAL | Tester, retest `evidence/TESTER-angular-smoke-retest-02.json` | Smoke cubrió vacías, lista de aplicaciones, selección, seis tipos y cuentas homónimas; faltan historial F6/H6, todas las repeticiones/reemplazos, ubicaciones de grupo/histórico, requests/metadata exactos por caso. |
| CT-006-04 | Selección histórica agrupada; B-003 | PARTIAL | Tester TEST-006-007 | Se probó selección desde grupo histórico sin enviar; faltan encabezados/otras ubicaciones. |
| CT-006-07 | Idempotencia de selección repetida | BLOCKED | Plan de pruebas | No se comprobó elegir dos veces el mismo item ni el aislamiento por caja en los seis reemplazos. |
| CT-006-08, 12..13 | Inserción/no envío/recorrido | PARTIAL | Tester, retest | Se insertó en cursor final conservando prefijo y sin nuevo mensaje; faltan cursor inicio/medio, rango, requests/teclado y recorrido hasta roles/envío explícito. |
| CT-006-09..11, 14 | Cursor fallback/límites/payload | BLOCKED | Plan de pruebas | Sin cursor ausente/desactualizado, longitudes 2.000/2.001 ni inspección de payload/network. |
| CT-006-15..16, 25 | Limpieza al salir/recargar y errores | PARTIAL | Tester, retest 02 | Salida/reentrada y reload comprobados; faltan respuestas tardías, bfcache, vacío/error y preservación de historial/contexto. |
| CT-006-17 | Limpieza al logout | PARTIAL | Tester, retest 02 | Logout, navegación a login, nuevo acceso sintético y seis cajas vacías comprobados; falta baseline H6/historial del chat. |
| CT-006-18 | Historial/legacy | PARTIAL | Tester TEST-006-007 | Grupo histórico seleccionable y conversación legacy visible sin metadata, sin borrar la caja actual; falta cotejo de baseline H6/contexto completo. |
| CT-006-19..20 | No persistencia/payload y rechazo de metadata | BLOCKED | Plan de pruebas | No se inspeccionó storage/request ni se ejercitaron variantes inválidas de metadata. |
| CT-006-21/22 | Contrato/seguridad; B-002 | BLOCKED / no ejecutados | Coordinator; matriz de diseño | Esperan candidata API y pruebas aisladas. |
| CT-006-23 | Comparación visual; B-006 | PARTIAL | Tester TEST-006-007; Figma 18:350 + candidato exacto | Layout/badge revisados; capturas 1440×900 y 390×844, computed disponibles. CSS declara Inter pero CDP informa Arial con Google bloqueado; faltan otros estados/foco y renderer Inter. |
| CT-006-24 | Accesibilidad; B-006 | BLOCKED | Plan de pruebas | No se ejecutó navegación Tab/Enter/Espacio ni comprobación independiente del nombre/rol/foco. |
| CT-006-26 | Startup autónomo; B-007 | RETEST REQUERIDO para T034 (PASS histórico del candidato anterior) | Tester; candidato `spec006-angular-20261202-190550` | El preflight 3/3 del candidato `182207` no acredita el arranque de la revisión nueva. Esperar `preflight.json` y acuse Tester antes de READY_FOR_QA. |
| CT-006-27 | Integración DEV; B-007 | BLOCKED / no ejecutado | Development desplegó versión T034; E-006-DEV-20 | Runbook/Swagger confirman la release y el contrato; no se ejecutó consulta autenticada ni hay identidad/canal QA o fixture reiniciable del proveedor. Swagger no demuestra resultados del catálogo TURNNO. |

Conteos de casos únicos: PASS 1, FAIL 0, PARTIAL 16, BLOCKED 10. Ejecuciones
Tester: 8 intentos del comando hasta este corte (un FAIL de limpieza, un timeout
por socket restringido antes de llegar al flujo, seis retests exit code 0, incluidos Preflight y All del candidato exacto). No
se registra FAIL de requisito funcional; el runner inicial sí falló.

Actualización de despliegue: T025/T026 ya PASS con aprobación PO-006-DEV-002;
API DEV responde por `Estado` y RAG Swagger 200 contiene los campos SPEC006.
CT-006-27 continúa BLOCKED sólo para la integración funcional autenticada por
falta de cuenta/fixture QA. Los demás estados de la matriz no se promocionan.

## Retest del candidato tipográfico vigente

Tras PO-006-VIS-003 y el cambio a la familia Inter de la plantilla, Tester
ejecutó de nuevo por separado `node scripts/spec006-clipboard-smoke.mjs` en
Edge headless, con Google Fonts bloqueado. El intento inicial dentro del
sandbox no pudo alcanzar el loopback; la ejecución con permiso de loopback
terminó exit code 0, 9/9 checks, evidencia
`evidence/TESTER-angular-smoke-fonts-retest.json`. Confirma el recorrido
funcional sobre el workspace vigente, pero no mide familia/render computado ni
compara capturas. Conteo formal sigue 0 PASS, 13 PARTIAL, 14 BLOCKED; no se
declara `READY_FOR_QA`.

## Preprueba pedida por el PO (fuera de IN_QA)

Los nueve checks solicitados por el PO pasan en el último retest Tester: seis
cajas vacías, lista→selección→caja, reemplazo, seis entidades, homónimos, texto
conservado al insertar sin enviar, limpieza al salir, recargar y cerrar sesión
con nueva entrada y cajas vacías.
La evidencia Developer se mantiene separada. Primer intento Tester y EBUSY:
`TEST_REPORT.md` + `evidence/TESTER-angular-smoke.json`. Retest Tester:
`evidence/TESTER-angular-smoke-retest.json`; verificación ampliada más reciente:
`evidence/TESTER-angular-smoke-retest-02.json`. Este resultado no promociona
ningún CT formal a PASS ni abre QA del candidato.

Retest final de stack Inter exacta (TEST-006-005): Tester confirmó 9/9 PASS
con el workspace tras el último cambio de fuente, Edge aislado y Google Fonts
bloqueado. Evidencia `evidence/TESTER-angular-smoke-fonts-retest-02.json`.
La cobertura visual/computed sigue sin ejecutarse; el conteo formal de casos no
cambia y tampoco la puerta `READY_FOR_QA=NO`.

## Cobertura técnica Development — no promociona CT

El 2026-12-02 se extendieron unitarios Angular a 13/13 PASS y se repitió la
build Development en salida temporal con 23 archivos generados. Los checks
añadidos cubren seis ranuras/reemplazo, cursor inicial y borrador obsoleto,
teclado, no escritura a Storage y respuesta tardía tras destruir el chat.
Esto no altera el conteo formal de Tester: 0 PASS, 13 PARTIAL, 14 BLOCKED.
El nuevo intento smoke Development arrancó harness pero no completó CDP y no
produjo JSON; el retest Tester PASS 9/9 conserva su propio productor/evidencia.

Corrección: Development reintentó con la ruta Edge explícita y loopback local
habilitado; su smoke terminó PASS 9/9 y dejó `evidence/DEV-006-angular-smoke-final.json`.
Ambos productores tienen ejecución satisfactoria independiente del otro. El
conteo formal de QA no cambia: la evidencia aún no equivale al candidato,
manifiesto/reset, suite funcional/visual ni acuse CT-006-26.

T024 Development queda PASS con build/contrato/regresiones y revisión
request/storage; T025 sólo PARTIAL: paquete local validado
`evidence/SPEC006-candidate-local.tar.gz` (SHA-256
`289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`). Auto-review
rechazó enviar el tar a Mac DEV para compilar la candidata. CT-006-26/27 siguen
BLOCKED y no hay `READY_FOR_QA` ni `IN_QA`.


## Apertura de QA tras T029 — TEST-006-007

Tester inició el candidato inmutable y obtuvo Preflight 3/3 y All 17/17 PASS.
CT-006-26 pasa como acuse autónomo; los CT funcionales/visuales conservan
PARTIAL/BLOCKED conforme a cada requisito. Estado `IN_QA`; no es `QA_PASSED`
ni cierre. CT-006-27 sigue BLOCKED por cuenta/canal y fixture de API no
entregados. CT-006-23 PARTIAL porque CDP reportó Arial aunque CSS declara Inter.





