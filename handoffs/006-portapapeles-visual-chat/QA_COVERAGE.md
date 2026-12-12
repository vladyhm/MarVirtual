# Cobertura de coordinación — SPEC 006

## Chat68: adjudicación del inventario diez casos — TEST-006-058 — fix13 — 10 FAIL

Preflight Tester confirmó Angular `/login` 200, Swagger 200 y accesibilidad de 4200/15009. SHA del paquete `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`. PO reportó readback Docker `image=mantarraya-dev:mac-arm64`, `imageId=sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615`; Development confirmó que es el manifest del último Enviar fix13 y que después sólo hubo Preparar pin5. Runtime atribuido a fix13.

| Caso | Observación Angular/API saneada | Estado del retest de candidato |
|---|---|---|
| 03 | `APPLICATION_USER`, 1 item, Foundry=0; selección sin envío; inserción no email-only (Q-011). | FAIL |
| 10 | `clarify`, sin referencias USER, Foundry=1. | FAIL |
| 15 | `ROLE_USER`, 1 rol, Foundry=1 (expected cero). | FAIL |
| 34 | `clarify`, 0 items, Foundry=0; falta usuario esperado. | FAIL |
| 35 | `clarify`, 0 items, Foundry=0; falta resultado determinista vacío `ROLE_USER`. | FAIL |
| 49 | Selección App A sin envío; `APPLICATION_USER` como mensaje, 0 usuarios vs. 2 esperados, Foundry=0. | FAIL |
| 50 | Selección USER sin envío; `APPLICATION_USER`, 6 items sin cotejo App A/B y Foundry=1. | FAIL |
| 51 | Selección USER sin envío; consulta dispositivos HTTP 503 sin intent/items. | FAIL |
| 54 | `clarify`, no entrega dos referencias USER, Foundry=1. | FAIL |
| 56 | `clarify`, no entrega pantallas esperadas, Foundry=1. | FAIL |

Evidencia de ejecución `evidence/TESTER-Chat68-targeted-fix13-20261205.json` (SHA `7ACF80CD224577BDEECE7B2E7329D72278B7559084AC03C0FC33B4B650DAC327`); adjudicación de candidato `evidence/TESTER-Chat68-targeted-fix13-adjudication-20261205.json` (SHA `E61DB240BD2C1BC298A1D55D5815A8DE288BCDD66472D6BAA86265122CBCA811`). Los diez casos se adjudican FAIL en fix13; los históricos fix12 permanecen intactos. No SQL, fixture, Reset, DML, T056, T073, T072 ni caso52.

## Retest independiente focal caso48 — API DEV SHA 7C520F14 (2026-12-04 America/Mexico_City)

| Criterio | Resultado | Evidencia observada |
|---|---|---|
| Preflight Angular/proxy | PASS | `localhost:4200/login` HTTP 200; Swagger `127.0.0.1:15009` HTTP 200; ambos puertos accesibles; la ejecución funcional fue por Angular y `/api`. |
| Candidata | PASS | Tester recalculó el paquete staging y obtuvo SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; tag/manifest activos se cotejaron con DEV_REPORT. |
| Relación rol→usuarios | PASS | `ROLE_USER`, filtros rol+App A, 1 usuario sintético esperado, Foundry=0; resultado cotejado en memoria. |
| Q-011 referencia y selección | PASS | Tipo USER e ID opaco; referencia y valor insertado correo-only; selección/clic y operación de caja no enviaron solicitudes. |
| Seguimiento usuario→roles en App A | PASS | Borrador explícito USER+App A, sin texto del rol retenido en el input; envío deliberado produjo `ROLE_USER`, 1 rol Admin de App A, Foundry=0, una solicitud. |
| Dictamen focal caso48 | **PASS** | TEST-006-057. Resultado válido sólo para esta candidata; el FAIL histórico fix12 queda preservado y el pase focal no actualiza gates globales. |

API DEV package SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; Angular build SHA `NO_DISPONIBLE`; SQL/SP no consultado. Evidencia Tester `evidence/TESTER-Chat68-case48-direction-20261205.json`, SHA `F47D52C7B4635E1F8E8A1985BC58A5DBEAF6C549FB10ED99829E849FC46D768B`; runner `evidence/TESTER-Chat68-case48-direction-20261205.mjs`, SHA `A2A0C940E3408C43AE0E54E87ACEFE34293A91BCD90890CA626AAEFC1DDBA099`. Perfil Edge aislado limpiado; sin SQL/Verify/Load/Reset/DML. `QA_PASSED` y `READY_TO_CLOSE` no se derivan de este retest focal.

## Reapertura T037 por reproducciones PO — 2026-12-02

El PO reportó (a) que el header USER de `ROLE_USER/RIGHT_TO_LEFT` ya no puede
subirse a Usuarios, (b) que el listado HINEBA muestra `Aplicaciones disponibles`
y (c) que la forma “El usuario correo, ¿qué roles tiene en la aplicación EL
FARO?” no encuentra registros. Coordinator identificó dirección T036 incorrecta
(`APPLICATION_USER/LEFT_TO_RIGHT` lista el lado Aplicación) y patrón de sujeto
no cubierto por normalizador. El túnel 15009 apunta a `.188`; `.152` es sólo el
HostKeyAlias, según inspección de argumentos y aclaración PO.

CT-31 y CT-34 reabiertos; CT-36 agregado para la forma EL FARO. TEST-006-012
conserva su ejecución histórica y no prueba estos criterios corregidos. El
paquete T037 ya está desplegado; Preflight Tester propio 3/3 y All 22/22 PASS
en el manifest exacto. `READY_FOR_QA=YES`, `IN_QA=YES` sólo para la QA sintética
focalizada disponible. CT-29 real permanece BLOCKED. No `QA_PASSED`.

## Asignación vigente T036 — 2026-12-02

Development completó correcciones DEV-006-025/026. Tester completó acuse y retest
autónomo del candidato `spec006-angular-20261202-210214`, manifest SHA-256
`F9D22E44A3DA7138B695CC8498D2FBCBF94573E2E3960A8A616A67475C9F3B8B`;
resultados vigentes constan abajo en TEST-006-012. Casos disponibles están en QA;
CT-29 real sigue `BLOCKED` por falta de identidad/canal/fixture. No `QA_PASSED`
ni cierre. La API T036 está desplegada bajo SHA `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B`; runbook y Swagger pasan (DEV-006-027). CT-29 integrado con catálogo real requiere todavía identidad/canal/fixture QA.

**Resultado Tester TEST-006-011 (candidato anterior):** CT-006-26 Preflight PASS 3/3; Functional
PASS 19 checks; API sintética SPEC006 PASS 17/17; CT-31/32 PASS sólo E-API
sintética; CT-33 PASS; CT-28/30 PASS para harness sintético; CT-34 PARTIAL
porque falta probar en Angular la no selección del encabezado USER agrupador;
CT-29 real continúa BLOCKED por cuenta/canal/fixture. Coordinator devuelve
CT-34 a Development para prueba unitaria/harness y candidato actualizado.
`READY_FOR_QA=NO`, `IN_QA=NO` hasta el nuevo candidato y retest CT-34.

Development agregó cobertura Angular de CT-34 y regeneró candidato final; el
retest independiente anterior no se transfiere a este manifest. Esperar nuevo
Preflight de Tester antes de `IN_QA`.

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Fuente: Coordinator; se actualiza con el preflight sintético independiente de Tester.

## Retest T034 — estado vigente

La QA abierta y el CT-006-26 PASS registrados abajo corresponden al candidato
anterior `spec006-angular-20261202-182207` y se conservan como historial.
Para T034 hay un candidato Angular nuevo exacto:
`spec006-angular-20261202-190550`, manifest SHA-256
`848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`.
Tester completó el preflight independiente y el smoke sintético del candidato
T034. Coordinator declara `READY_FOR_QA=YES` e `IN_QA=YES` para continuar
los casos independientes. La API con tar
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
| CT-006-23 | Comparación visual; B-006 | PARTIAL | Tester TEST-006-018 retest; Figma 1:40 / badge 25:1096, Q-003 y PreClinic Angular | Retest confirma padding 4px 7.2px y vertical-align middle tras corrección local; conserva TEST-006-017 FAIL histórico. Inter CSS declara Inter pero el renderer aislado usa Arial al bloquear Google; faltan apariencia tipográfica Inter y cotejo de todos los estados/foco. Ver evidence/TESTER-Chat68-visual-diff-20261202.md y computed/screenshots en evidence/retest-All-20261202-234527/. |
| CT-006-24 | Accesibilidad; B-006 | PARTIAL | Tester TEST-006-021, Edge aislado; `TESTER-Chat68-keyboard-20261203.json` | Enter y Espacio activan referencias de aplicación con `role=button` y `tabindex=0`, reemplaza la caja correctamente y no envía. Falta recorrido Tab real, comprobación completa de nombre accesible y foco visible. |
| CT-006-26 | Startup autónomo; B-007 | PASS (preparación únicamente) | Tester TEST-006-008; candidato spec006-angular-20261202-190550 | Preflight propio 3/3 y smoke Functional 17/17; hash, Edge, fixtures/reset y recorrido lista→caja→inserción verificados. No acredita los CT funcionales restantes. |
| CT-006-27 | Integración DEV; B-007 | BLOCKED para flujo funcional | Tester TEST-006-019; r6 SHA `7C8C67AD…F73D8B65`; Swagger RAG-MarVirtual HTTP 200 y POST anónimo 401 | Angular localhost:4200 HTTP 200; proxy `/api/RAG-MarVirtual/chat` llega y devuelve 401 anónimo. Falta identidad/canal QA y fixture sintético reiniciable para el recorrido autenticado; no se consultó catálogo ni SQL. |

Conteos de casos únicos vigentes: PASS 1, FAIL 0, PARTIAL 17, BLOCKED 9 (tras TEST-006-021; el histórico anterior se conserva en snapshots). Ejecuciones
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






## Retest del delta T035 posterior a despliegue — TEST-006-009

- API observada en el túnel DEV: RAG Swagger HTTP 200, v1; contrato contiene `selectionVersion`, `selectableContent`, `displayLabel`, `insertionText`. La versión del tar activo y el digest se toman del handoff Development; el swagger no expone el SHA de imagen, así que Tester no pudo enlazarlo por sí mismo al runtime.
- Angular: candidato inmutable `spec006-angular-20261202-190550`, manifest SHA-256 `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`. Preflight propio 3/3 PASS y Functional propio 17/17 PASS, Edge 158.0.4370.45, perfil aislado y Google Fonts bloqueado. La ruta es harness sintético, independiente del API; cubre regresión general del portapapeles.

| Caso | Estado T035 | Evidencia | Límite / dependencia |
|---|---|---|---|
| CT-006-26 | PASS (sólo arranque Angular sintético) | TEST-006-009; Preflight evidence 3/3 | No prueba API ni reemplaza CT funcionales. |
| CT-006-27 | BLOCKED | Swagger observado; no consulta autenticada | Proveedor QA debe entregar identidad/canal y fixture/reset; sin datos reales personales. |
| CT-006-28 | BLOCKED | Developer API tests 15/15 son evidencia Development, no Tester | Fixture/candidato actual no contiene `ADMIN`–`TURNNO` ni rol bajo otra aplicación; preparar respuesta/fixture sintética representativa. |
| CT-006-29 | BLOCKED | Developer parser/projection tests pasan; Tester no ejecutó consulta de catálogo | Fixture/canal autenticado para usuario sintético con roles en REVANNCHA y TURNNO. |
| CT-006-30 | BLOCKED | Functional 17/17 es regresión general y no usa el nuevo label | Fixture UI/API debe exponer referencia ROLE `ADMIN-TURNNO` y otra aplicación para probar caja, reemplazo y cero solicitudes. |

Conteo del alcance original (CT-01..27): 1 PASS, 16 PARTIAL, 10 BLOCKED (sin cambio por este retest). Conteo del delta T035 (CT-28..30): 0 PASS, 0 PARTIAL, 3 BLOCKED. Total actual: 1 PASS, 16 PARTIAL, 13 BLOCKED. `READY_FOR_QA=NO` específicamente para integración T035: antes de abrir ese gate, resolver fixture/escenario verificable; después ejecutar Tester desde la combinación API T035 + candidato Angular y los casos disponibles. No `QA_PASSED` ni cierre.

## QA focalizada T035 tras preflight del candidato exacto — TEST-006-010

Tester completó Preflight propio 3/3 en candidato Angular `spec006-angular-20261202-202523`, manifest SHA-256 `1BB168A7830F7B813CA54E8442C91D577697F8700EF0435C0C1A89551222CA45`, con perfil Edge aislado y Google Fonts bloqueado. El harness reiniciable ahora incluye ROLE visible `ADMIN · Descripción: Administrador TURNNO` con referencia estructurada `ADMIN-TURNNO` y homónimo en REVANNCHA/ID distinto. API T035 esperada: tar SHA `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`, manifest `sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256` según Development; Swagger no expone hash runtime.

- **CT-006-26:** PASS de arranque del candidato sintético; no promueve CT de producto.
- **CT-006-28/30:** QA asignada y `IN_QA` para validar el flujo T035 contra este fixture. Todavía sin dictamen Tester final.
- **CT-006-29:** BLOCKED por falta de identidad/canal QA y fixture/reset autenticados para consulta de usuario en varias aplicaciones.
- **Gates:** `READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T20:28-06:00, limitado a casos T035 disponibles. No `QA_PASSED`, no `READY_TO_CLOSE`, no cierre.
- **TEST_REPORT:** `TEST-006-009` documenta regresión previa y límites; `TEST-006-010` evidencia del preflight. Tester debe agregar Functional/CT-28/30 propios después de la ejecución asignada.
-
## Retest independiente final T036 — TEST-006-012

Tester ejecutó Preflight 3/3 y Functional 19/19, además de All 20/20, sobre el manifest exacto `spec006-angular-20261202-210214` (SHA-256 `F9D22E44A3DA7138B695CC8498D2FBCBF94573E2E3960A8A616A67475C9F3B8B`). CT-31/32 pasan sólo en API sintética (17/17, evidencia TEST-006-011); CT-33 pasa por selección de correo; CT-34 pasa con 16/16 unitarios independientes (header USER inerte, ROLE actualiza sólo Roles); CT-28/30 pasan para fixture sintético ADMIN-TURNNO. Evidencias propias: `evidence/retest-Preflight-20261202-210521/`, `evidence/retest-Functional-20261202-210542/`, `evidence/retest-All-20261202-210654/`, `evidence/TEST-006-012-angular-unit.txt`.

CT-29 sigue BLOCKED: falta identidad/canal y fixture-reset autorizado para catálogo integrado real. CT-23 permanece PARTIAL; capturas propias desktop/móvil y computed styles muestran Arial efectiva aunque la regla declara Inter. No hay QA_PASSED ni cierre. En los defectos T036, comportamiento sintético verificado pero API sin enviar a DEV.

## Retest T037 independiente — TEST-006-013 — 2026-12-02

- Tester ejecutó Preflight 3/3 y All 22/22 con Edge headless/perfil temporal propio, Google Fonts bloqueado y candidato `spec006-angular-20261202-214504` (manifest `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`). Evidencia: `evidence/retest-Preflight-20261202-214827/` y `evidence/retest-All-20261202-214928/`.
- CT-31: PASS en resolver API sintético (`APPLICATION_USER/RIGHT_TO_LEFT`) y fixture Angular HINEBA que presenta/selecciona USER por email; sin ejecución de catálogo real integrado.
- CT-34/35: PASS en Angular sintético, encabezado USER selecciona sólo correo y ROLE modifica sólo Roles, sin envío; todas las demás cajas/respuesta se conservan.
- CT-36: PASS en resolver sintético; forma prefijada extrae correo y canoniza `EL FARO` a `ELFARO`. CT-006-26 Preflight PASS 3/3.
- CT-29 integrado con datos reales permanece BLOCKED por falta de identidad/canal/fixture-reset QA; no se usaron datos personales ni sesión PO. Suite API amplia tuvo 16 fallos en pruebas ajenas por rutas de otros repositorios ausentes; los casos SPEC006 revisados pasan. Ver `TEST_REPORT.md` TEST-006-013.
- API DEV: tar exacto `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`, imagen `sha256:ab4ed64f0678921d7b932df281aeee7e116564e834962dfcbb1d7291fbc463bb`; Swagger 200/v1 comprobado. Swagger no sustituye CT-29 funcional.
- **Dictamen focalizado:** PARTIAL para SPEC006 integrado; no `QA_PASSED`, no `READY_TO_CLOSE`, no cierre.

## QA independiente pendiente — T038–T040

Los casos CT-006-37..48 cubren las seis frases de catálogo, filtros explícitos, usuarios por rol con etiqueta `ROL-APLICACION`, aplicación HINEBA sin FARO_ADMIN y roles de correo. Development ejecutó sus verificaciones API sintéticas; Tester aún no tiene una candidata nueva activa, por lo que los 12 casos permanecen **BLOCKED** para QA. `mantarraya-dev` conserva T037 hasta autorización/despliegue de SHA T038–T040; después requiere arranque independiente y retest Tester. No `READY_FOR_QA`, `IN_QA` ni `QA_PASSED`.

## Revisión independiente posterior y Chat68 — 2026-12-02

- **Angular/B:** manifest `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; Tester Preflight 3/3 y All 22/22 PASS en Edge aislado. Evidencia `retest-Preflight-20261202-224224/` y `retest-All-20261202-224236/`. Pasa interacción de clipboard con respuestas controladas; no es consulta exacta de cada prompt ni integración C.
- **API/A:** suite SPEC006 23/23, LocalDB efímera 40/40 después de corregir la precedencia del follow-up y regresiones SPEC005 43/43 / SPEC004 7/7. Evidencia de Development en TEST-006-014; el retest de API/LocalDB no se presenta como Tester QA independiente de los controladores.
- **Defecto confirmado:** resolver de catálogos genéricos interceptaba un seguimiento contextual “Roles”. Primer resultado 39/40 conservado; código corrigió el orden de prioridad y la regresión repite PASS. Ver `DEFECTS.md` y `T038-T040-followup-fix-localdb.txt`.
- **Matriz Chat68:** `evidence/CHAT68_MATRIX_20261202.md`, 68 IDs originales y casos/estados por capa. Ninguna entrada se declara integrada PASS. La mayoría es PARTIAL por evidencia A/B indirecta y C bloqueada; filas sin caso sintético exacto quedan BLOCKED. El reporte especifica caso, evidencia y dependencia.
- **C/Integración:** BLOCKED; puerto local `127.0.0.1:11433` no responde, no se acreditó identidad/canal de QA ni fixture sintético con reset. No se usaron usuarios reales. Responsable: proveedor/administrador QA; condición de salida: restablecer túnel, proveer identidad y mecanismo autorizado de reset, después smoke y ejecución Tester de los casos.
- **Paquete API T038–T040 r4:** SHA `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864`, 145 entradas saneadas; sin Preparar/Enviar. Se requiere autorización del hash exacto para el envío; T037 desplegado es anterior.
- **Fases:** Tester pudo ejecutar su propio arranque del candidato Angular local. No es preflight de integración a DEV. Mantener `READY_FOR_QA=NO`, `IN_QA=NO` para el bloque L3 integrado, y `QA_PASSED=NO`.

## CT-49/50 T041 — retest independiente sintético

Tester reconstruyó fixture LocalDB y ejecutó CT-49/50: **PASS** para capa A (41/41 casos del harness), ver `TEST_REPORT.md` TEST-006-015 y `evidence/TESTER-T041-LocalDB.txt`. CT-49 conserva filtro de aplicación y relación en “Todas”, sin llamada Foundry; CT-50 aclara sin contexto y exige repetir selección con contexto expirado, sin resultados previos/fallback global. La interfaz Angular no tuvo cambios; el retest B del manifest anterior es sólo selección/control del chat. La integración C permanece BLOCKED: DEV `.188` sin puerto 11433 accesible, sin identidad/canal ni fixture autorizado. No promover READY_FOR_QA/IN_QA/QA_PASSED.

## T041 final tras hardening de respuesta “Roles” — 2026-12-02

Development y Tester ejecutaron LocalDB sintética final 41/41; la segunda verifica que una contestación incompleta “Roles” a la aclaración por “Todas” sin contexto mantiene la aclaración sin Foundry. SPEC006 23/23, regresión SPEC005 43/43, SPEC004 7/7 PASS. El source API final hash comienza `EC93A471…`; paquete r6 `7C8C67AD…` limpio, no preparado ni enviado. C sigue BLOCKED por el túnel/cuenta/fixture. CT49/50 PASS sólo capa A. No subir gate integrado.



## Estado después del despliegue r6 — 2026-12-03

El API r6 ya está desplegado en mantarraya-dev y el swagger RAG responde 200; Tester confirmó que la ruta de chat protegida devuelve 401 sin identidad. Por ello se elimina el bloqueo de disponibilidad/versión, pero CT-006-27 queda BLOCKED para la prueba funcional autenticada: no hay listener Angular en localhost:4200, identidad de prueba ni fixture sintético reiniciable. Esta evidencia no ejecuta ninguna de las 68 preguntas; conteos globales y C por entrada no cambian. CT-006-23 permanece PARTIAL por Inter/foco. No `READY_FOR_QA`, `QA_PASSED` ni cierre.

## Actualización de bloqueos ambientales — 2026-12-03

El túnel DEV no es el bloqueo actual: el endpoint del API (15009) y el puerto TCP SQL (11433) responden; Swagger RAG responde HTTP 200. Aun así, SQL preflight autenticado sigue pendiente porque SSMS está abierto y `Get-Secret` no está instalado/disponible. No usar la sesión abierta ni acceder a la contraseña. `localhost:4200` está cerrado; CT-006-27 requiere además cliente Angular, identidad de prueba y fixture sintético reiniciable. La corrección de estos insumos es del administrador/proveedor QA y Development según el elemento.


### Actualización QA accesibilidad B-006 — TEST-006-021

Tester probó referencias sintéticas de aplicaciones en Edge aislado: role button/tabindex 0, Enter selecciona y Space reemplaza sin incrementar solicitudes. Harness Angular de código fuente aislado; el manifest DA67FAAD… es una referencia y el CandidatePath estático no se sirvió en esta comprobación. Evidencia JSON/script en `evidence/TESTER-Chat68-keyboard-{20261203.json,smoke.mjs}`. CT-006-24 ahora PARTIAL, no PASS: no se verificó navegación Tab real, nombre accesible completo ni contorno/indicador de foco. Los conteos formales actualizados son 1 PASS / 17 PARTIAL / 9 BLOCKED; Chat68 68 y sus conteos por capa no cambian.



## Angular/proxy disponible; fixture QA sigue faltante — 2026-12-03

El listener `localhost:4200` y el proxy `/api/RAG-MarVirtual/chat` quedan verificados por Tester (HTTP 200 página; HTTP 401 con POST anónimo protegido). El listener está en IPv6 loopback `::1`; usar `localhost`, ya que `127.0.0.1:4200` no responde. Este smoke no prueba una consulta funcional: falta identidad QA autorizada y fixture sintético reiniciable. Capa C sigue 68 BLOCKED.

## Despliegue T042 — QA integrado pendiente — 2026-12-03

La versión activa de mantarraya-dev corresponde al tar T042 SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640` (manifest `sha256:a8150bc64e05ec94da92706af7c1c38d52a443c17b5682dd8f728581f86832df`). Swagger HTTP 200/v1/chat verificado tras enviar. Esto sólo prueba disponibilidad/versión. Los casos de consulta integrados 03, 14 y 65 requieren retest de Tester desde Angular contra el proxy con identidad QA y datos sintéticos reiniciables; ambos insumos siguen pendientes con administrador/proveedor QA y proveedor de datos. Los 68 estados C no cambian; no `READY_FOR_QA`, `QA_PASSED` ni cierre.

## Revisión de acceso para Chat68 — 2026-12-03

Coordinator comprobó Angular login/ruta protegida 200, challenge OAuth de ELFARO 200 y endpoint chat anónimo 401 sobre T042. No se obtuvo sesión ADMIN. El SQL preflight no se ejecutó porque SSMS estaba abierto; no se consultó catálogo ni se cargaron datos. No existe comando DEV de seed/reset Chat68 listo. Los 68 C permanecen BLOCKED. Acción mínima: custodio habilita por Secret Manager una identidad Google QA existente y su alcance; SSMS se cierra; Development valida DB y fixture/reset; Tester ejecuta smoke antes de la suite. Ver `evidence/COORD-Chat68-access-preflight-20261203.md`.

## Q-018 — identidad QA existente y origen sintético integrado

| Caso | Estado | Requisito mínimo pendiente | Responsable |
|---|---|---|---|
| CT-006-51 — login de la identidad QA en Angular→API DEV | PARTIAL | Tester TEST-006-024 completó login/ruta protegida; falta consulta→reset→consulta idéntica con fuente sintética | Custodio de datos/API; Development; Tester |
| CT-006-52 — alcance DEV de la cuenta QA | PASS (alcance acotado) | Tester TEST-006-024; Edge aislado, login→refresh→my-screens/logout HTTP 200 por localhost:4200→proxy DEV. No se accedió a producción; roles existentes preservados | `evidence/TESTER-ChatQA-auth-preflight-20261203.json` |
| CT-006-53 — consulta→reset→respuesta repetible | BLOCKED | Loader sintético T045 preparado y parseado, pero no ejecutado: SSMS abierto hace que el guard termine antes de sqlcmd; cerrar SSMS, mantener túnel y completar Load/Verify/Reset | Usuario local cierra SSMS; Development ejecuta loader; Tester smoke |

Tester ejecutó el login y arranque en Edge aislado: CT-51 queda PARTIAL porque no envió una consulta sin fuente sintética; CT-52 pasa sólo para confirmar destino DEV y autorización de ruta, sin cambios a los roles actuales. CT-53 sigue BLOCKED. Los totales Chat68 no cambian: capa C continúa 0 PASS / 0 PARTIAL / 68 BLOCKED. No se consulta la base compartida con prompts Chat68.

### Ajuste de destino y estado del fixture — 2026-12-03

El PO confirmó la base `MarVirtualDb_Dev` compartida; se retiró el requisito de DB paralela. Development preparó el loader con alcance exacto `SPEC006CHAT68QA` y T-SQL PARSEONLY PASS. La ejecución `Load` aún no empieza: el guard detectó SSMS abierto, condición que bloquea la operación por `AGENTS.md`/`WORKFLOW.md`. C=68 sigue BLOCKED; no se lanzó consulta Chat68 a la API. Evidencia `evidence/DEV-Chat68-SharedFixture-preflight-20261203.md`.



### Estado actualizado del fixture y smoke — 2026-12-03

T-SQL final `PARSEONLY` PASS; el intento de `Load` se detuvo al detectar SSMS abierto, antes de `sqlcmd`, sin conexión SQL ni DML. Tester preparó `evidence/TESTER-ChatQA-reset-smoke.mjs` (`node --check` PASS), pero no lo ejecutó sin fixture cargado/verificado. Desbloqueo mínimo: usuario local cierra SSMS y mantiene túnel; Development ejecuta `Load` + `Verify`; Tester corre consulta→Reset→Verify→misma consulta. C=68 continúa BLOCKED.

## Addendum de cobertura T044 — CT-006-54

CT-006-54 PASS focalizado en integración Angular→API DEV para R1/R2/R3; evidencia y criterios observados en `TEST_REPORT.md` TEST-006-026 y `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`. La suite completa Chat68 tiene ejecución observada 68/68 HTTP 200 y permanece `EXECUTED_REQUIRES_EXPECTED_RESULT_REVIEW`, no PASS funcional global. Mantener `QA_PASSED=NO` y `READY_TO_CLOSE=NO`.

## Reconciliación de CT-006-53 — retest T044

El estado histórico BLOCKED de los párrafos anteriores queda supersedido. TEST-006-027 ejecutó desde Angular autenticado la consulta sintética, Reset, Verify y repetición idéntica; ambas respuestas fueron HTTP 200 con SHA-256 coincidente. CT-006-53 PASS acotado. Evidencia `evidence/TESTER-ChatQA-reset-smoke-20261203.json`. La suite Chat68 completa continúa en revisión de expected result; no `QA_PASSED` ni cierre.

## Cotejo de resultados Chat68 con DB DEV — TEST-006-028

El Tester cotejó la corrida T044 con la matriz, el modelo e-R y agregados read-only de `MarVirtualDb_Dev`. Se detectaron seis FAIL (casos 27, 28, 33, 39, 42, 55), dos PASS acotados (35, 60) y 60 PARTIAL por falta de texto/filas persistidos o setup de secuencia distinto al clic/inserción de ficha. Detalle por ID en `evidence/TESTER-Chat68-content-review-20261203.md`; defectos DEF-006-012..014. El caso 65 queda limitado a lista de usuarios HINEBA (15 en DB y respuesta); no se esperan roles ni pantallas. Los 68 HTTP 200 son transporte/render solamente. `QA_PASSED=NO`; SPEC006 permanece abierto.

## Preparación de cobertura Q-022 — no ejecutada

| Caso | Requisito | Resultado | Ejecutado por / fuente | Fecha/zona | Evidencia | Limitación |
|---|---|---|---|---|---|---|
| CT-006-67 | SC-033/034; 17 realizaciones textuales de 13 patrones × seis listados globales | BLOCKED — SDD por aprobar | Coordinator / definición | 2026-12-03 · America/Mexico_City | `specs/006-portapapeles-visual-chat/tests/test-plan.md`, Q022-P01..P13 | Caso planeado; ninguna ejecución atribuida |
| CT-006-68 | SC-033/034; 17 realizaciones textuales de 13 patrones × 13 relaciones dirigidas permitidas | BLOCKED — SDD por aprobar | Coordinator / definición | 2026-12-03 · America/Mexico_City | `specs/006-portapapeles-visual-chat/tests/test-plan.md`, Q022-P01..P13 | Caso planeado; ninguna ejecución atribuida |
| CT-006-69 | SC-035; matriz Angular DEV, filtros, equivalencias y Foundry=0 | BLOCKED — SDD por aprobar | Coordinator / definición | 2026-12-03 · America/Mexico_City | `specs/006-portapapeles-visual-chat/tests/test-plan.md` | Requiere aprobación, candidato exacto y acuse independiente Tester; no DML directo al catálogo/fixture; la persistencia normal del chat se conserva |
| CT-006-70 | SC-036; ambigüedad, ausencia, precedencia, homónimos y rutas rechazadas | BLOCKED — SDD por aprobar | Coordinator / definición | 2026-12-03 · America/Mexico_City | `specs/006-portapapeles-visual-chat/tests/test-plan.md` | Caso planeado; no se han ejecutado consultas |


## Q-022 / T066 — aceptación focal independiente — TEST-006-038

Esta entrada supersede el estado histórico “Preparación Q-022 — no ejecutada” que antecede, sólo para Q-022/T066. El candidato activo r5 fue verificado por Tester 126/126 archivos; Angular DEV login/logout 200; listados 102/102, relaciones Q022 221/221 y focales 13/13; Foundry=0. Evidencia independiente y límites exactos en `TEST_REPORT.md` TEST-006-038 y `evidence/TESTER-Q022-r5-summary-20261203.json`. **No acredita Q023 ni QA/cierre global de SPEC006.**

## Q-023 — cruces e-R, límites y limpieza post-auditoría — cobertura planeada

| Caso | Requisito | Resultado | Ejecutado por / fuente | Fecha/zona | Evidencia requerida | Limitación |
|---|---|---|---|---|---|---|
| CT-006-71 | SC-037/038; 19 sentidos con resultado de datos, direcciones y filtros | NOT RUN | Development + Tester | Planeado 2026-12-03 · America/Mexico_City | Matriz 30 sentidos post-cleanup; fuente sintética/intent/result hash | T067 preflight, operaciones y candidato DEV pendientes |
| CT-006-72 | SC-038/039; compañía transitiva, roles sin asignación y usuario habilitado≠rol/membresía | NOT RUN | Development + Tester | Planeado 2026-12-03 · America/Mexico_City | Fixture/manifiesto, agrupación AppName y expected | Fixture actual por confirmar en T067; no ejecutar DML directo |
| CT-006-73 | SC-039; diez límites de cinco pares no soportados y dirección dispositivo→usuario sin ID aprobado | NOT RUN | Development + Tester | Planeado 2026-12-03 · America/Mexico_City | Copy visible, SP=0, ID/token ausentes, Foundry=0 | No equivalen a respuestas sin filas |
| CT-006-74 | SC-040; precedencia/contexto, homónimos y regresión tras limpieza de reglas | NOT RUN | Development → Tester | Planeado 2026-12-03 · America/Mexico_City | Inventario/diff T071 y corrida Angular completa post-cleanup | Ninguna prueba pre-cleanup se acepta como final |
| CT-006-75 | FR-065; usuarios habilitados por empresa sólo tras aceptación/petición explícita de alternativa | NOT RUN | Development + Tester | Planeado 2026-12-03 · America/Mexico_City | Follow-up agrupado por app con disclaimer, Q023-FUP-01 | No inferir pertenencia desde CompanyApplications |

**Actualización de integración T072 — 2026-12-04:** el smoke de Development detectó HTTP 500 para cinco consultas relacionales del endpoint chat del candidato r4. El listado general directo fue HTTP 200/Foundry 0 y el SP read-only devuelve el vínculo sintético; falta la excepción del contenedor para localizar la falla HTTP. Estos CT permanecen **NOT RUN como QA independiente**; T073 está bloqueada por T072, no sustituida por la prueba de Development. Detalle y requisito mínimo: `handoffs/006-portapapeles-visual-chat/evidence/DEV-Q023-T072-http-smoke-failure-20261204.md`.

Los 30 sentidos y dos formulaciones por sentido están especificados en `specs/006-portapapeles-visual-chat/q023-relation-matrix.md` y `tests/test-plan.md`. La evidencia Q022/T066 se mantiene en su propio dictamen y no satisface estos CT.

## T072 — Development PASS / handoff independiente T073 — 2026-12-04

Development completó T072 en fix03 SHA `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`: API de DEV con 30/30 casos (19 relaciones con resultados y 11 límites/explicaciones), Foundry=0, Swagger/login/logout 200, fixture Verify PASS. Esto no es dictamen Tester. **T073 no ejecutada todavía.** Se habilita handoff L3 a Tester en `localhost:4200` vía proxy `/api` a `127.0.0.1:15009` para dos formas por cada sentido y follow-ups FUP-01/02; requiere preflight propio de versión, proxy y cuenta QA antes de pasar `IN_QA=YES`. `QA_PASSED=NO`; SPEC006 abierto.
## Dictamen independiente Q023 / T073 — TEST-006-039 — 2026-12-04

Este addendum supersede el estado “T073 no ejecutada” y CT planeados del bloque Q023, sin cambiar el historial de T072 ni Q022:

| Caso | Resultado | Evidencia / alcance |
|---|---|---|
| CT-006-71 — 19 sentidos con resultados, dirección y filtros (30 consultas en dos formas) | **PASS** | 60/60 Angular HTTP 200, intent/marker esperados, pares equivalentes, Foundry=0; evidencia `TESTER-Q023-T073-Angular-retest2-20261204.json`. |
| CT-006-72 — cruces compañía, rol sin asignaciones, habilitación ≠ rol/pertenencia | **PASS** | FUP-01 agrupó App A/B con advertencia; FUP-02 conservó no-pertenencia; rol sintético HINEBA sin usuarios devolvió vacío; evidencia `TESTER-Q023-T073-supplemental-final-20261204.json`. |
| CT-006-73 — 11 explicaciones/límites y reversas no soportadas | **PASS** | Q023-20..30 × dos formulaciones, copy esperado visible, Foundry=0; misma matriz núcleo. |
| CT-006-74 — filtros explícitos/contexto, homónimos y limpieza post-auditoría | **FAIL** | El filtro APP_B explícito prevaleció; el rol homónimo sin app terminó en `clarify` pero no pidió aplicación. 9/10 suplementos; detalle T073. |
| CT-006-75 — alternativa explícita compañía→usuarios habilitados | **PASS** | 2/2 formulaciones, exactamente dos grupos sintéticos App A/App B, disclaimer, Foundry=0. |

**Dictamen del bloque:** T073 `FAIL` por CT-74; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. Fixture Verify Tester antes y después PASS; no Load/Reset/DML. **Observación adicional para cierre de SPEC006:** los 38 mensajes de datos de las relaciones no incluyeron referencias estructuradas tipadas/ID opaco; aunque el contenido/marcador relacional pasa CT-71, no se pudo demostrar selección→caja en esas respuestas. Desarrollo debe evaluar este contrato frente a FR-004/CT-006-03 y dejar fix o evidencia de no-aplicabilidad antes del cierre. Responsable Development.

## Q023 — retest fix04 independiente — 2026-12-04

Esta entrada supersede para la candidata fix04 el dictamen T073 fix03 `FAIL` del CT-006-74; no borra los registros anteriores y no modifica el estado de los CT base de portapapeles.

| Caso | Requisito | Resultado actual | Ejecutado por / fuente | Evidencia / condición |
|---|---|---|---|---|
| CT-006-71 | 19 direcciones con datos y filtros, dos formas equivalentes | PASS 60/60 | Tester Angular→API DEV fix04 | `TESTER-Q023-T073-Angular-fix04-20261204.json`; Foundry=0 |
| CT-006-72 | Cruces de compañía, rol sin asignación y no inferir membresía empresarial | PASS 10/10 suplementos | Tester Angular→API DEV fix04 | `TESTER-Q023-T073-supplemental-fix04-20261204.json` |
| CT-006-73 | 11 explicaciones/límites y direcciones no soportadas | PASS dentro de 60/60 | Tester Angular→API DEV fix04 | Matriz T073; Foundry=0 |
| CT-006-74 | Filtro explícito/contexto, rol homónimo con aclaración de aplicación y metadata seleccionable | PASS 8/8 flujo caja, 10/10 suplementos | Tester Angular→API DEV fix04 | `TESTER-Q023-T073-clipboard-fix04-rerun-20261204.json`; aclaración homónimo en suplemento |
| CT-006-75 | Alternativa company→users habilitados, dos agrupaciones y límites declarados | PASS | Tester Angular→API DEV fix04 | Suplemento T073 |

**Estado Q023:** T072 PASS Development + T073 PASS Tester; aceptación Q023 PASS en fix04. `QA_PASSED=NO` y `READY_TO_CLOSE=NO` permanecen para SPEC006 completo. Chat68 aún requiere cotejo funcional de 68 expected; Q020 T055/T056 y CT base PARTIAL/BLOCKED siguen fuera de este pase.

## Chat68 — retest focal de cotejo contra SP — TEST-006-044 — 2026-12-04

Este addendum supersede sólo los estados PARTIAL de los casos indicados en TEST-006-043, sobre la misma candidata fix04 + SP 011. No recalcula la ejecución completa de 68 casos ni cambia otros casos/gates.

| Caso | Resultado focal vigente | Evidencia |
|---|---|---|
| 18 — usuarios de HINEBA | PASS; conteo 15/15, `exactMatch=true`, Foundry=0 | `TEST_REPORT.md` TEST-006-044; `evidence/TESTER-Chat68-focused-readonly-20261204.json` |
| 20 — roles de HINEBA | PASS; conteo 3/3, `exactMatch=true`, Foundry=0 | `TEST_REPORT.md` TEST-006-044; evidencia focal JSON |
| 21 — roles de TURNNO | PASS; conteo 4/4, `exactMatch=true`, Foundry=0 | `TEST_REPORT.md` TEST-006-044; evidencia focal JSON |
| 22 — roles de TURNNO | PASS; conteo 4/4, `exactMatch=true`, Foundry=0 | `TEST_REPORT.md` TEST-006-044; evidencia focal JSON |
| 65 — usuarios de HINEBA | PASS; conteo 15/15, `exactMatch=true`, Foundry=0 | `TEST_REPORT.md` TEST-006-044; evidencia focal JSON |

El fixture Verify read-only pasó antes/después y no se ejecutó Load/Reset/DML. La herramienta compara en memoria y no conserva valores ni hashes de contenido; el endpoint conserva el historial conversacional por su comportamiento normal, sin limpieza manual en este retest. Los demás casos Chat68/Q020/CT base mantienen estados anteriores. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 permanece abierto.

## Chat68 fix05 — retest focal TEST-006-045 (2026-12-04)

Sobre la candidata `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`, Tester ejecutó 12 casos desde Angular DEV con Edge aislado. Preflight login/logout HTTP 200; 12/12 llamadas HTTP 200, Foundry=0. El cotejo focal produjo 9 PASS, 1 FAIL y 2 BLOCKED (caso 42 por mezcla de catálogo no-fixture; caso 63 por identidad/precondición incongruente entre matriz y opciones sintéticas). Caso 55 falla porque no desambigua dos usuarios sintéticos habilitados. Evidencia completa y límites en `TEST_REPORT.md` TEST-006-045 y `evidence/TESTER-Chat68-fix05-retest-20261204.json`. Los dictámenes de otras candidatas no se recalculan; SPEC006 permanece abierto.

## Caso 55 fix08 — retest focal TEST-006-047 (2026-12-04)

El candidato fix08 (`4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`) quedó desplegado y Swagger responde, pero Tester obtuvo HTTP 503 en tres consultas desde Angular DEV. Login/logout QA 200; `X-Faro-Agent-Calls=0`; cero referencias USER y ninguna respuesta renderizada. **Caso 55 permanece FAIL**, ahora retestado en fix08; el FAIL anterior en fix07 se conserva como historial. Falta diagnóstico de Development con logs del contenedor en ventanas UTC 22:27–22:29 del 2026-12-04. Evidencia: `TEST_REPORT.md` TEST-006-047 y `evidence/TESTER-Chat68-case55-fix08-summary-20261204.json`. No se alteraron los casos 42/63 ni los gates globales.

## Tester — base cases independientes en fix08 (TEST-006-048)

**Fecha/zona:** 2026-12-04 · America/Mexico_City. API fix08 SHA-256 `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`. Angular `localhost:4200` activo pero build/manifest SHA no fijado. No se usó SQL directo, Verify, DML, Load o Reset. Evidencia completa y saneada en `evidence/TESTER-Chat68-base-cases-fix08-20261204.md`.

| Casos/CT | Dictamen de esta ejecución | Evidencia / límite |
|---|---|---|
| CT clipboard smoke | PASS 21/21 sólo en harness Angular sintético aislado; no sustituye integración | `evidence/TESTER-Chat68-clipboard-smoke-20261204.json`; los CT formales conservan sus estados globales por criterio incompleto. |
| 40, 41, 48 | FAIL funcionales | 40 devuelve intent APPLICATION_USER/message y Foundry=1; 41 devuelve COMPANY_APPLICATION pero Foundry=1; 48 devuelve APPLICATION_USER en lugar de ROLE_USER. Candidata fix08. |
| 42, 43, 44, 46, 57 | PARTIAL | Respuestas/relaciones sintéticas observadas; 42 incluye marcador de pantalla y Foundry=0. No hubo `exactMatch` de etiquetas contra expected/DB porque el runner conserva HMAC; fixture Verify quedó omitido por límite de ejecución. |
| 55, 63, T073, T056, Chat68 global | No ejecutados en esta asignación | 55/63 esperan corrección de homónimos; T073 no se avanzó; T056/global esperan sus gates/candidata común. |

No se modifican dictámenes históricos de otros candidatos ni se promueven estados globales.

## Chat68 caso 55 fix09 — retest focal TEST-006-049 (2026-12-04)

Dictamen Tester focal: **PASS** en API fix09 SHA `A7AD21BF332A7F4D86C8DA180DDBB9F4682E8179629947EC698DEAD8C2FACEE5`. Desde Angular DEV, consulta de homónimos devolvió aclaración HTTP 200 con dos USER sintéticos seleccionables, `X-Faro-Agent-Calls=0`; clic separado en cada opción insertó el valor en la caja sin solicitudes adicionales, y la segunda reemplazó la primera. Login/logout 200 y perfil temporal limpio. Evidencia: `TEST_REPORT.md` TEST-006-049, `evidence/TESTER-Chat68-case55-fix09-20261204.json` (SHA `79E72BA4776DB22BD718B80A0F621D56C3401F425963D6A8E72F2DCB053A13AF`). TEST-006-047 conserva el FAIL histórico de fix08; esta aprobación focal no actualiza T072/global ni cierre. Angular build SHA `NO_DISPONIBLE`; API candidate SHA se verificó contra el paquete de release y el registro DEV de Development.

## Corrección del dictamen caso 55 fix09 por Q-011 — TEST-006-050

La revisión de correo-only desde Angular DEV actualiza el resultado focal global de fix09 a **FAIL**. El subresultado de aclaración con dos botones USER distintos, selección individual, reemplazo y no-envío permanece PASS. Para USER01 y USER02: `cardEmailOnly=false`, `matchEmailOnly=false`, `insertedHasUsername=true`; las referencias estructuradas de presentación e inserción tampoco son correo-only. La evidencia conserva booleanos sin persistir texto de correo: `evidence/TESTER-Chat68-case55-fix09-q011-20261204.json`, SHA-256 `42B48670E7C570823EE835AF1F862EB5265DA4A3F84777840529C493C1FD3304`. TEST-006-049 queda como historial del subcriterio anterior, corregido por TEST-006-050 para el dictamen overall. Requiere que Development alinee ficha y `insertionText` USER al correo solamente y entregue candidata para nuevo retest; no hubo cambio de código ni despliegue en esta revisión.

## Caso55 fix10 — retest independiente Chat68/Q-011 TEST-006-051 (2026-12-05)

**PASS focal** sobre API fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E` (paquete staging recalculado por Tester; tag/manifest y activación provienen del registro DEV de Development). Angular DEV mostró aclaración HTTP 200, dos referencias USER distintas y Foundry=0. Q-011 correo-only verificado en ficha, `insertionText` y valor literal insertado para cada opción mediante comparación en memoria; la evidencia sólo registra booleanos. Seleccionar no envió; reemplazo de caja correcto. En dos conversaciones separadas, el seguimiento creado desde cada selección conservó exactamente esa identidad, resolvió `ROLE_USER` HTTP 200 con Foundry=0 y vacío esperado para HINEBA del fixture. Evidencia: `TEST_REPORT.md` TEST-006-051 y `evidence/TESTER-Chat68-case55-fix10-q011-20261205.json` SHA-256 `B1972C6B37AE556022EB2A9815CD996B0FA0E4C710799ED4EC86AE0934018E1F`. TEST-006-050/fix09 permanece como FAIL histórico. No equivale a QA global, T056/T073 ni cierre; Angular build SHA `NO_DISPONIBLE`.

La adjudicación independiente excluye dos aserciones obsoletas: esperar marcador interno en la etiqueta cuando Q-011 exige correo-only, y esperar una referencia USER tras `ROLE_USER` sin filas HINEBA. El seguimiento sí se valida por el correo seleccionado, la consulta compuesta exacta, intent `ROLE_USER`, vacío esperado y Foundry=0. Detalle booleano sin valores en `evidence/TESTER-Chat68-case55-fix10-q011-adjudication-20261205.json` SHA-256 `C9EC463ADD99A22BFBE48705178D0D4BC383CF55AA19A0C479201A2E38E0F559`.

## Q022 relaciones seleccionadas — TEST-006-052, fix10 API (2026-12-05)

| Caso | Expected vs observado | Foundry | Dictamen |
|---|---|---:|---|
| 40 | 2 aplicaciones sintéticas esperadas y observadas; filtro compañía preservado; selección sin envío | 0 | PASS |
| 41 | 2 compañías esperadas y observadas; dirección aplicación→compañías preservada; selección sin envío | 0 | PASS |
| 48 | Se esperaba 1 usuario sintético activo; API `ROLE_USER` devolvió 0 con filtros de rol y App A intactos | 0 | FAIL funcional |

Candidata API fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`; Angular build SHA `NO_DISPONIBLE`. Evidencia saneada de Tester: `evidence/TESTER-Chat68-relations-fix10-20261205.json` (original), más `evidence/TESTER-Chat68-relations-fix10-adjudication-20261205.json`. No SQL/Verify/Load/Reset/DML. Mantener FAIL caso48; QA global y cierre continúan NO.

## Casos independientes Chat68 42/43/44/46/57/63/64 — TEST-006-053 fix10

| Caso | Dictamen Tester | Hallazgo |
|---|---|---|
| 42 | PARTIAL | 4 pantallas; marcador sintético esperado presente, pero no se fijó el expected-set completo del catálogo para comparar exactMatch. |
| 43 | PASS exactMatch | Pantalla→aplicación devuelve App A. |
| 44 | PASS exactMatch | Pantalla→rol devuelve Admin de App A. |
| 46 | PASS exactMatch | Rol Admin y aplicación explícita devuelven la pantalla de App A; ambos filtros se conservan. |
| 57 | PASS exactMatch | App A devuelve USER01 y USER04 sintéticos (2 referencias). |
| 63 | PASS exactMatch | USER01 email-only tras aclaración; selección no envía; seguimiento explícito HINEBA da vacío esperado. |
| 64 | PASS exactMatch | USER02 distinto de USER01; email-only; no envío; seguimiento HINEBA da vacío esperado. |

Consultas reconocidas: Foundry=0. API fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`; Angular build SHA `NO_DISPONIBLE`. Variantes de consulta anteriores no aprobadas quedaron separadas y no se suman a aceptación. Evidencia de Tester: `evidence/TESTER-Chat68-independent-cases-fix10-adjudication-20261205.json`, SHA-256 `240E298A20FA1EF5B9CBC637FCCA0849FAE4723CF11E8241EC30D1FA72B19395`. Sin SQL, cambios de fixture ni mutaciones. No acredita T056 ni reconciliación global.

## Q020 T056 fix10 — TEST-006-054

| Escenario | Estado | Observado |
|---|---|---|
| Catálogo directo | PASS | COMPANY_APPLICATION, marcador sintético, Foundry=0 |
| Reformulación real → resultado del catálogo/SP | FAIL | Una llamada; el agente aclaró en vez de retornar reformulación aceptada |
| Aclaración | PASS | Mensaje de aclaración, una llamada |
| Fuera de alcance | PASS | Mensaje visible, una llamada |
| Regresión determinista | PASS | ROLE_USER esperado, Foundry=0 |
| Determinista sin filas | PASS | ROLE_USER vacío esperado, Foundry=0 |
| Reintento que sigue fuera del catálogo | BLOCKED | No hubo salida natural v4 para esta rama; sin mocks |
| Error / JSON inválido | BLOCKED | Requiere condición real reproducible con el agente inmutable; sin manipular agente ni simular integración |
| Operador no autorizado | BLOCKED | Falta principal QA existente con acceso a ELFARO y denegación específica de la operación; no se tocaron permisos |

API fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`; Angular build SHA `NO_DISPONIBLE`; SQL/SP SHA registrada en handoff `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` (no consultada por Tester). Fixture Verify/Reset/Verify, Swagger y login/logout pasaron en la ejecución. Evidencia: `evidence/TESTER-Q020-T056-fix10-20261205.json` SHA `ABCC2D548049B56B146DC5827CDA891DE3AC412E0BC5A6184178DEADDC88522D`; adjudicación `evidence/TESTER-Q020-T056-fix10-adjudication-20261205.json`. T056 queda PARTIAL; no `QA_PASSED` ni `READY_TO_CLOSE`.

### T056 — limpieza perfil Edge aislado

Estado BLOCKED: el perfil único del runner bajo `%TEMP%` (prefijo `spec006-q020-tester-`) ya no tenía procesos Edge, pero la ejecución de `Remove-Item -LiteralPath` al destino exacto fue rechazada por la política antes de ejecutar el comando. No se intentó ninguna ruta alterna; no se reportaron cookies/tokens. La remoción requiere un canal de limpieza autorizado.

| Limpieza aislada T056 | BLOCKED | Requisito: intervención local del PO para borrar únicamente `C:\Users\vlady\AppData\Local\Temp\spec006-q020-tester-pGG2Hk`, o un canal local autorizado para `Remove-Item -LiteralPath`. Verificación actual: la carpeta existe y no tiene procesos Edge; dos intentos fueron rechazados por política antes de ejecutar PowerShell. No se intentaron rutas alternas ni se listó contenido. |

## Retest Tester independiente Chat68 fix12 — TEST-006-055 (2026-12-04 America/Mexico_City)

API DEV fix12 package SHA verificado `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`; Angular localhost por proxy `/api`; build Angular SHA `NO_DISPONIBLE`; SQL no consultado por Tester, SP011 SHA referida en el handoff `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`. QA con Edge headless aislado, login/logout 200. Sin SQL, Verify, Load, Reset, DML, cambios de fixture ni código.

| Caso | Dictamen fix12 | Evidencia funcional |
|---|---|---|
| 40, 41 | PASS | Direcciones Company→Applications y Application→Companies exactas; 2 referencias esperadas en cada relación; selección/inserción no envía. |
| 42 | PARTIAL | `APPLICATION_SCREEN`, 1 grupo/4 items, marcador de pantalla sintética esperado presente, Foundry=0; baseline del listado completo no disponible. |
| 43, 44, 46 | PASS exactMatch | Pantalla→app, pantalla→rol y rol+app→pantalla cotejados con expected sintético. |
| 48 | FAIL funcional focal | Resultado inicial rol+app→USER esperado y exacto; Q-011 selecciona USER04 por tipo/ID y sólo correo, sin envío. El seguimiento input contiene usuario/email+App A, no contiene el rol seleccionado; cajas USER/APPLICATION/ROLE presentes. API responde `APPLICATION_ROLE` y no `ROLE_USER`; Foundry=0. No se infiere causa, pero la intención/dirección no cumple el expected. |
| 55 | PASS focal Q-011 | Aclaración con dos USER distintos, ficha/inserción correo-only, clic sin envío, reemplazo y seguimiento independiente por identidad exacta; vacío HINEBA esperado. |
| 57 | PASS exactMatch (rerun) | App A devuelve las dos identidades sintéticas esperadas; `APPLICATION_USER`, conteo 2, Foundry=0. El primer JSON contenía matcher obsoleto y queda historial, no dictamen. |
| 63, 64 | PASS exactMatch | USER01/USER02 seleccionados por separado, email-only y no-send; seguimiento explícito a HINEBA devuelve cero roles como espera el fixture. |

Evidencia saneada/hashes detallados, comandos y subresultados en `TEST_REPORT.md` TEST-006-055. Case55 evidence SHA `68F8B25D0A68ECFDE958BD535BB284B681B7BE59A65401B18F5D8655124AF02E`; relation/base SHA `FDC0A5FCB064BD759DF90C97972719694A4DBBBFF6871B8ADF2C61942DEBBB57`; caso48 seguimiento SHA `B74AFCE6152A8210517856617336295CB15C0007BC2DD56966C4053FA239ACEE`; casos independientes SHA `65AF1F057A25134CE56E81F06956E3D90084BDA6892B4A7E5385D63268D8C927`; caso42 mínimo SHA `1ADD928E1F99A65F10E33F3669D1E3E895EF45DBC2151F76CA6EF9C82385E4CB`; caso57 adjudicado SHA `EB9AE52CAB0F825AF64893DC844CFCB83FD3B107A9E804CB9236D617F4E52B5D`.

No se ejecutó suite global/T056/T073. Caso48 FAIL y caso42 PARTIAL impiden acreditar cierre global. No promover a `QA_PASSED` ni `READY_TO_CLOSE`.

## Cotejo independiente adicional Chat68 — fix12 (2026-12-04 America/Mexico_City)

Candidata API: fix12 SHA-256 `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`; Angular `localhost:4200`→`/api` Mantarraya DEV; Angular build SHA `NO_DISPONIBLE`; SP011 SHA reportado `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`. Login/logout QA HTTP 200, Edge aislado. Sin sesión personal, SQL, Load/Reset/Verify/DML ni fixture.

| Alcance | PASS | FAIL | BLOCKED | PARTIAL |
|---|---:|---:|---:|---:|
| 22 casos base nuevos | 15 | 7 | 0 | 0 |
| Caso42 tras baseline T067 | 1 | 0 | 0 | 0 |
| Casos49–52 follow-up sintético | 0 | 3 | 1 | 0 |
| Total ejecuciones | 16 | 10 | 1 | 0 |

Caso42: exactMatch de 4/4 etiquetas esperado/observado (`Familias`, `Marcas`, `ConsultaCatalogo`, `SPEC006CHAT68QA Screen HINEBA`), `APPLICATION_SCREEN`, Foundry=0. Evidencia Tester `TESTER-Chat68-case42-canonical-fix12-T067-final-20261205.json`, SHA `61BDEF006B0EB3B0E4B7AF0CD672EC61659DE3B6EDC22D708FB45ADD7773735C`; mapeo de códigos a labels sólo fue referencia read-only de Developer `DEV-Chat68-case42-screen-code-labels-readonly-20261205.json`, SHA `EF0424FD0B943CE0EC8024E678B86E3CE79BB4D2AA73DDDFF6F37EFEA7AAFF56`. El resultado de Development en fix16 permanece separado.

FAIL nuevos focales: 03 (Q-011 no inserta solo correo), 10 (variante equivalente de apps no aclara con opciones y llama Foundry), 15 (correo+TURNNO no retorna ROLE_USER), 34/35 (rol+aplicación explícitos no retornan expected), 54 (búsqueda equivalente de Vladimir llama Foundry sin opciones), 56 (usuario+REVANNCHA no devuelve pantalla), 49 (App A no devuelve sus dos usuarios sintéticos), 50 (membresía de usuario aclara con Foundry=1), 51 (USER_DEVICE HTTP503). Caso52 conserva BLOCKED sólo para el setup interactivo: Q023-05/FR-060/SC-039 esperan la explicación local exacta «Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico.», SP=0 y Foundry=0; no implementar esa ruta inversa. Falta que caso51 entregue una referencia DEVICE sintética segura seleccionable; después Tester valida explicación/SP/Foundry. Adjudicación documental Tester (sin nueva ejecución): `evidence/TESTER-Chat68-case52-expected-adjudication-20261205.json`. Véase TEST_REPORT para detalle y dependencia.

Evidencia de adjudicación/tester-owned runner: `evidence/TESTER-Chat68-independent-pending-fix12-adjudication-20261205.json` SHA `323C250D1507ADB45FBA43E9E988D312CDB02E4A016F0B4876031E5E294ABC12`. Capturas iniciales y retests no se sobrescribieron; hashes y rutas constan en ese JSON.

Casos omitidos y requisitos exactos: caso04 espera corregir 03; 05–07 requieren expected-set seguro de pantallas; 16–17 requieren rol `User` sintético; 18–21, 27–33, 39 y 65 requieren source aislada sintética para no exponer catálogo/usuarios compartidos; 22 necesita decisión de intención; 23–24/45 necesitan baseline de la relación rol-pantalla; 58–62 requieren setup conversacional; 66–68 requieren confirmar expected vigente del flujo retirado. Responsables y acciones detalladas por fila en TEST_REPORT.

T056/T073 y reconciliación global no se ejecutaron. Mantener `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.


## Preparación Tester — rollback pin4 y cotejo Q023/Chat68 — 2026-12-05

Estado `WAITING_FOR_CANDIDATE`: Development reportó pin5 smoke FAIL y rollback a pin4 en curso. No hay SHA/imageId de rollback verificados por Tester; runtime `NO_VERIFICABLE`. Pin5 se excluye de cualquier resultado fix13. T073 runner existente fija SHA fix03 y no se ejecutó; requiere gate de identidad del candidato. Chat68 caso51 no ejecutado; caso52 BLOCKED hasta tener DEVICE sintético seleccionable de 51. Sin consultas, SQL, fixture, Load/Reset o DML. Evidencia propia: `evidence/TESTER-Q023-T072-T073-preparation-rollback-20261205.json`. QA T073 y QA global permanecen sin PASS.

**Gate adicional:** el caso51 espera logs/causa y candidata corregida de Development; confirmar rollback pin4 por sí solo no autoriza ejecutar 51. Caso52 espera además una referencia DEVICE sintética seleccionable que produzca el 51. Las consultas T072/T073 independientes esperan confirmación de rollback pin4 y preflight Tester propio.

## Retest independiente T073 y Chat68 — TEST-006-059 — fix13/pin4 — 2026-12-05

Candidata vinculada por Development al rollback pin4: código SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`, tar rollback SHA `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459`, image ID `sha256:b4f22335dc1b999eeb1ac83a82236d907bbb1d162d2ea8d8f84286283b433c9e`. Fuente runtime: DEV_REPORT rollback + evidencia post-rollback; el preflight Tester confirma rutas, no inspecciona Docker. Angular build SHA `NO_DISPONIBLE`. Preflight propio Angular/Swagger/login/logout 200 en Edge aislado.

| Grupo | Estado Tester fix13/pin4 | Evidencia / límite |
|---|---|---|
| Q023 T073 no-device | PASS focal 56/56 formulaciones, 28/28 parejas equivalentes tras re-adjudicar ambas formas de Q023-11 por Q-011 email-only | Raw inicial 54/56 por marker desactualizado; retest focal `matchEmailOnly=true`, ROLE_USER/App A/ROLE esperados, USER estructurado, Foundry=0. Evidence original preservada. |
| Q023 T073 suplemento | PASS 10/10, Foundry=0 | Sigue PARTIAL T073 global: cuatro formulaciones de dispositivos se mantienen sin ejecutar. |
| Chat68 43,44,46,57 | PASS focal 4/4, resultados y filtros sintéticos exactos, Foundry=0 | No modificar ni mezclar resultados históricos de otras SHAs. |
| Chat68 51/52 | BLOCKED / HELD | Coordinator indica caso51 `SIN_COINCIDENCIAS`; caso52 requiere DEVICE sintético seleccionable. No ejecutados en este pase. |
| Chat68 42 / 63–64 | NO RUN / BLOCKED | 42 sin expected-set completo; 63/64 dependen de desambiguación seleccionable que falta. |
| T056 | BLOCKED para Tester QA | Pin5 falló smoke; espera corrección y nueva candidata + smoke API PASS. |

Dictamen de consolidación y hashes completos: `evidence/TESTER-Q023-T073-fix13-adjudication-20261205.json` (SHA `63FEB5FA068C809BF4BC6F9345EB91F297D70463F6621DBCF82AA7F515583926`). `QA_PASSED=NO`; `READY_TO_CLOSE=NO`; SPEC006 continúa abierto.

### Adenda TEST-006-059 — Chat68 casos 40/41, fix13/pin4

Casos 40 y 41 pasan focalmente desde Angular DEV: resultado sintético Company→Applications / Application→Companies, caja y borrador exactos, click/inserción sin envío, HTTP 200 y Foundry=0. Evidencia `evidence/TESTER-Chat68-fix13-context-relations-20261205.json` SHA `40206602CDBD4D3496F6652221FD0A6B8CFFC06656D3337D8C6BEFF171935605`. Seis casos independientes Chat68 PASS en fix13: 40/41/43/44/46/57. No promueve la matriz global. Consolidación actualizada: `evidence/TESTER-Q023-T073-fix13-adjudication-20261205-r2.json` SHA `CB26088448938213A8962518775EF5634D940A888318FD9B66AAC7FDE57CB6C7`; T073 sigue PARTIAL y `QA_PASSED=NO`.


### Espera de rollback durante T056 — Tester

No hubo consultas nuevas mientras Development ejecutaba temporalmente T056. Casos Chat68 preparados para pin4 tras confirmación de rollback: 11/12/13/14/36/37/38/47, todos sin dependencia del flujo de dispositivo; no se repiten 40/41/43/44/46/57. Caso42 sin expected-set completo; 51/52 y 63/64 continúan en sus gates. Ningún resultado adicional se atribuye al candidato temporal.

## Tester independiente — T056 fix20 y Chat68 base disponibles — TEST-006-060 — 2026-12-05

Candidata declarada por Development: fix20/pin5, paquete SHA-256 `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`; Tester rehashó el paquete local staging y coincidió. No se obtuvo digest runtime desde el navegador; la atribución del servicio activo proviene del handoff DEV. Angular `/login`, Swagger y ruta chat, QA login/logout dieron 200. Perfil Edge aislado y limpiado. Sin SQL directo, Load/Reset/Verify/DML.

| Cobertura en fix20 | Dictamen Tester | Evidencia/limitación |
|---|---|---|
| T056 catálogo conocido | PASS | `COMPANY_APPLICATION/results`, dos apps sintéticas, Foundry=0. |
| T056 typo de ROLE_USER, v5 según pin DEV | PARTIAL | HTTP 200, `ROLE_USER/results`, una llamada de agente, retry `ACCEPTED`, una ref ROLE/ítem en REVANNCHA, sin marcador de otra app. No se encontró registro/referencia USER ni correo sintético en DTO/presentación/burbuja; por ello el filtro correo no queda independientemente corroborado. No inferir defecto del producto sólo por la ausencia del correo en presentación. |
| Chat68 11/12/13/14/36/37/38 | 13/14 formulaciones PASS; 1 FAIL | Caso14 segunda formulación invocó Foundry=1 frente al esperado 0; salida visible coincide con primera forma (HMAC igual), rol único y aplicación esperada. Metadata heredada contradictoria en raw role JSON aclarada en archivo de adjudicación; no repetir consultas. |
| Chat68 42 | PASS focal | Expected T067 de cuatro pantallas, exactMatch 4/4, HTTP200, `APPLICATION_SCREEN`, Foundry=0. |
| Chat68 51/52, 63/64 y demás no cubiertos | Sin cambio | Se conservan sus estados previos; no incluidos en este pase. |

Evidencias: T056 y retest, `evidence/TESTER-Q020-T056-fix20-adjudication-20261205.json`; Chat68 roles, `evidence/TESTER-Chat68-fix20-role-cases-adjudication-20261205.json`; caso42, `evidence/TESTER-Chat68-case42-fix20-run01-20261205.json`. Los hashes y la secuencia reproducible constan en `TEST_REPORT.md` TEST-006-060.

Los dictámenes se limitan a esta candidata reportada y los escenarios enumerados; no equivalen a `T056 PASS`, QA global Chat68 ni cierre de SPEC006. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Adenda — Chat68 caso 47 en fix20 — TEST-006-060

| Caso | Resultado | Comprobación |
|---|---|---|
| 47 | PASS focal | `SCREEN_ROLE`, pantalla TURNNO sintética única, rol TURNNO estructurado, HTTP 200, Foundry=0. Sin SQL, fixture, Load/Reset/Verify o DML. Evidencia `evidence/TESTER-Chat68-case47-fix20-run01-20261205.json` SHA-256 `AD6DCEC9B4FB07BD82611D8C29BC4D7CA8CF784686C3AC38A237003A92896EB6`. |

Se suma sólo este resultado focal a la cobertura fix20; no se combinan PASS históricos de fix13 y no se declara QA global ni cierre de SPEC006.

### T056 final triage — TEST-006-060 — fix20

| Señal API (capturada antes de render) | Resultado | Señal UI / flujo |
|---|---:|---|
| Referencia USER estructurada | 1 | `apiHasUserEmailReference=false`; `uiShowsExpectedUserEmail=false` |
| Agente y retry | 1 llamada | `catalogRetry=ACCEPTED` |
| Salida relacional | 1 grupo / 1 ítem | REVANNCHA=true; marcador de otra app=false |
| Integridad de ejecución | HTTP 200, ROLE_USER/results | Se ejecutó sólo una consulta desde Angular; no se guardó body/correo ni se usó SQL/fixture. |

T056 permanece PARTIAL: la referencia USER existe, pero la respuesta del API no la identifica con el correo solicitado y la burbuja no lo muestra. Evidencia `evidence/TESTER-Q020-T056-fix20-final-triage-20261205.json`, SHA-256 `D3D5B6496CC6D07CB3A2187C09AAB0FA4FFA091645F38E40259BD0DA6882B620`. Sin cambios a `QA_PASSED=NO` ni `READY_TO_CLOSE=NO`.

### TEST-006-061 — T056 fix21, Angular — 2026-12-05

| Criterio focal | Resultado | Evidencia saneada |
|---|---|---|
| Candidata y ruta | PASS | Fix21 paquete SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`; manifest `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`; Angular `/login`, Swagger/ruta chat, QA login/logout 200. Fuente de identidad de candidata: handoff Coordinator/Development; el digest no se observa por respuesta Angular. |
| Referencia USER correo-only | PASS | 1 referencia estructurada; tipo USER y el mismo ID opaco entre API, referencia de respuesta y ficha; label e insertion son exactamente el correo sintético esperado. No se almacenaron el correo ni el ID. |
| Ficha e inserción | PASS | Ficha Usuarios contiene sólo el correo; insertar produce exactamente ese valor en el borrador; el texto de la burbuja no cambia. |
| No envío al seleccionar/insertar | PASS | Una consulta total. Después de ambos clics el contador de chat sigue en 1. |
| Resultado de consulta | PASS focal | HTTP 200 `ROLE_USER/results`, Foundry=1, retry `ACCEPTED`, 1 grupo/ítem REVANNCHA, sin marcador de otra app. |

Dictamen `PASS_FOCUSED_T056_FIX21`. Evidencia Tester `evidence/TESTER-Q020-T056-fix21-angular-20261205.json`, SHA-256 `D4F9A94A153A03DD4E0076ED0FAC498C0B402A4FDA81F079F52AE8DC448A2A50`; runner `evidence/TESTER-Q020-T056-fix21-angular-20261205.mjs`, SHA-256 `7C1F4031A679A000692B367552DEB14C13D38B5773359007F94EDC98F35B47AE`. Esto es un retest focal y no completa la aceptación global T056 ni SPEC006: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-062 — Chat68 role phrasing, fix21

| Casos | Resultado Tester | HTTP/Foundry | Cobertura |
|---|---|---|---|
| 11, 12, 13, 36, 37, 38 (dos formulaciones c/u) | Bloque PARTIAL por contador agregado del arnés; 12/12 subcasos PASS | 12/12 HTTP 200; 12/12 Foundry=0 | `ROLE_USER`; grupos de cinco aplicaciones para consultas generales, rol esperado en ELFARO para los dos filtros explícitos; pares semánticamente equivalentes. Caso14 excluido por triage T056/fix22. |

Raw `evidence/TESTER-Chat68-role-phrasing-fix21-20261205.json` SHA `F5D3E3C93E22454BA9FAB84B5B703CBA41F2C2DB25CABE9CA6203604D11A5514`; adjudicación real de seis pares/doce requests `evidence/TESTER-Chat68-role-phrasing-fix21-adjudication-20261205.json` SHA `848C596A7C54C068A0AD2C290C26EF3FCCF0E5B83BDA39FFC7B8A162E568CEFB`. El agregado raw imprime 7/14 por usar el total estático de filas; el conteo explícito por ejecución es 6/12. No se alteró raw ni se repitió el bloque.

### TEST-006-063 — Chat68 relation context, fix21

| Caso | Resultado | HTTP | Foundry | Resultado esperado / interacción |
|---|---|---:|---:|---|
| 43 | PASS focal | 200 | 0 | Pantalla sintética seleccionada → aplicación App A exacta; draft correcto; selección/inserción no envía. |
| 44 | PASS focal | 200 | 0 | Pantalla sintética seleccionada → rol App A exacto; draft correcto; selección/inserción no envía. |
| 46 | PASS focal | 200 | 0 | App + rol sintéticos seleccionados → pantalla App A exacta; ambos filtros/draft correctos; no autoenvío. |

Siete solicitudes de setup/resultado, Foundry=0 en todas; los clics no añadieron solicitudes. Preflight Angular, Swagger/ruta y QA login/logout 200; candidato fix21/pin5 con SHA/manifest y fuente en TEST_REPORT TEST-006-063. Evidencia raw `evidence/TESTER-Chat68-context-relations-fix21-20261205.json` SHA `E945AE791DB159704ECC069F4DA6BB8D9AD0F2E836475D18324764866D8C5D36`; adjudicación booleana SHA `3041053203A584FBC12AC6723499309F906F3C0002BD494AFE9CE17BAA42C03A`.

Ambos dictámenes son focales; no promueven T056 global, 51/52, T073, Chat68 completo, `QA_PASSED` ni cierre. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-064 — ventana de despliegue fix21→fix23

| Ítem | Resultado | Tratamiento |
|---|---|---|
| Chat68 47 | HTTP 200, `SCREEN_ROLE`, Foundry=0, expected sintético pasó funcionalmente | No atribuir: inició 18:43:48Z, después del smoke fix23 18:42:56.881Z; raw runner conservado bajo etiqueta fix21 pero digest runtime no disponible. `BLOCKED_CANDIDATE_ATTRIBUTION`. |
| Chat68 57 | HTTP 200, `APPLICATION_USER`, 2 USER refs sintéticas, Foundry=0, expected funcional pasó | No atribuir por la misma ventana; inicio 18:44:49Z. Raw preservado, no contabilizado como PASS de ninguna candidata. |
| Bloque previo fix21 | Casos 11,12,13,36,37,38: 12/12 subcasos PASS con el bloque PARTIAL por metadato estático 7/14; casos 43,44,46: PASS focal | Se conserva separado de fix23, conforme TEST-006-062/063. |

Evidencia de atribución `evidence/TESTER-Chat68-candidate-window-adjudication-20261205.json`, SHA `ED4B6865EF75D5B7EDAA79E909EEAE915F2A4304998C22F067DB4F3453B06EFC`. Pendiente inmediato: T056 fix23 focal; luego retest de 47/57 bajo runtime inequívoco. No se mezclan candidatas; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-065 — T056 fallback natural, fix23

| Criterio | Resultado |
|---|---|
| Ruta/candidata | Angular→proxy→Mantarraya DEV; fix23 según handoff de despliegue. Digest de runtime no visible por respuesta Angular. |
| Catálogo/Foundry | Rama no coincidente; Foundry=1, retry ACCEPTED. |
| Resultado | HTTP 200, ROLE_USER/message, cero grupos y cero ítems. |
| Mensaje | Presente/no vacío, no genérico; burbuja visible coincide con el mensaje API. El contenido se mantuvo en memoria y no se guardó. |
| Repetición | 1 solicitud de chat; no hubo segunda llamada. |
| Integridad | Sin SQL, fixture, Load/Reset/Verify o DML; perfil aislado limpiado. |

Dictamen PASS_FOCUSED_T056_FIX23_NATURAL_NO_MATCH; evidencia evidence/TESTER-Q020-T056-fix23-angular-20261205.json SHA B0584DCBEEBD0DB66BF596EF2E8CEB3E1A97B49A2552CFB307B6B820D2353AE0; runner SHA D01E49CF6BF316B2952E8E6E82BCA2FDF545F5D091153C0C4B91560AAC866576. T056 global sigue PARTIAL por la guarda HTTP de operador no autorizado pendiente; QA_PASSED=NO, READY_TO_CLOSE=NO.

### TEST-006-066 — Chat68 47/57 fix23

| Caso | Expected funcional | HTTP | Foundry | Dictamen |
|---|---|---:|---:|---|
| 47 | SCREEN_ROLE; rol y pantalla sintéticos TURNNO esperados | 200 | 0 | PASS focal |
| 57 | APPLICATION_USER; dos referencias USER sintéticas esperadas | 200 | 0 | PASS focal |

Candidata por handoff fix23: paquete SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`; digest runtime no visible por request. Evidencia y runner saneados con hashes en TEST_REPORT TEST-006-066. El primer intento de caso57 fue excluido por metadata copiada fix21 y su JSON sobrescrito por el retest limpio; adjudicación: `evidence/TESTER-Chat68-case57-fix23-adjudication-20261205.json`. Sin SQL/fixture/Load/Reset/Verify/DML. Esto no cierra T056 global ni SPEC006: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-067 — Q020 rama fuera de alcance, fix23

| Medición | Resultado |
|---|---|
| API Angular DEV | HTTP 200; un chat request; Foundry=1. |
| Respuesta | `presentation=message`, mensaje no genérico visible e igual al API; cero grupos/ítems. |
| Clasificación observable | `X-Faro-Catalog-Retry=NOT_REQUESTED`; `clarificationRequired=false`; intent no nulo. DTO no expone la acción del agente. |
| Dictamen | PARTIAL; no se demuestra específicamente `fuera_de_alcance`. No se guarda prompt ni mensaje. |

Evidencia/arnés citados en TEST_REPORT TEST-006-067. Bloqueo mínimo: señal permitida y saneada de la acción del agente en la respuesta/evidencia para distinguir fuera de alcance de otra respuesta natural; no se fabricaron mocks. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-068 — Q020 rama aclaración, fix23

| Medición | Resultado |
|---|---|
| API Angular DEV | HTTP 200; una petición; Foundry=1. |
| Salida | Mensaje visible, no genérico, igual al API; cero grupos/ítems. |
| Clasificación observable | `clarificationRequired=false`, `presentation=message` no corroborado, catálogo `NOT_REQUESTED`, intent saneado `OTHER`. No se observa `accion=aclarar`. |
| Dictamen | PARTIAL; rama de aclaración no demostrada. |

Evidencia y arnés: TEST_REPORT TEST-006-068. Falta una señal saneada que distinga `aclarar` de un mensaje natural de otra acción; no se usaron mocks. Global `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-070 — T056 fuera de alcance, fix23

| Comprobación | Resultado |
|---|---|
| Acción observada | `X-Faro-Agent-Action=fuera_de_alcance`; `X-Faro-Catalog-Retry=NOT_REQUESTED`. |
| Integración | HTTP 200, Foundry=1, una petición, cero grupos/ítems. |
| Texto esperado | Booleanos: mensaje visible/no genérico, mismo que API, señala límite de alcance y redirige a pregunta de acceso. Texto no persistido. |
| Dictamen | PASS focal para la rama fuera de alcance. |

Evidencia/arnés y hashes en TEST_REPORT TEST-006-070.

### TEST-006-072 — T056 aclaración de identificador faltante, fix23

| Comprobación | Resultado |
|---|---|
| Acción observada | `X-Faro-Agent-Action=aclarar`; `X-Faro-Catalog-Retry=NOT_REQUESTED`. |
| Integración | HTTP 200, Foundry=1, una petición, cero grupos/ítems. |
| Texto esperado | Burbuja natural visible e igual al API; booleano no confirma que solicite el identificador faltante; `clarificationRequired=false`. |
| Dictamen | PARTIAL; no afirmar “pide sólo el filtro faltante”. |

Evidencia/arnés y hashes en TEST_REPORT TEST-006-072. Los errores/timeout/JSON inválido reales no fueron inducibles con el proveedor/agente inmutable y quedan BLOCKED; no se usaron mocks como sustitución. La denegación de operador la prueba Development en su harness HTTP aislado. T056 global continúa PARTIAL; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Retests de rama Q020 con X-Faro-Agent-Action — fix23

| Caso | Acción | Contenido esperado | Integración | Dictamen |
|---|---|---|---|---|
| 067 → 070 | `fuera_de_alcance`; retry `NOT_REQUESTED` | Booleanos confirman límite de alcance y redirección a acceso; visible, no genérico | HTTP200, Foundry=1, 0 grupos/ítems, 1 petición | PASS focal |
| 068 → 073 | `aclarar`; retry `NOT_REQUESTED` | Pregunta por aplicación=true, por usuario=false; no solicita el filtro de usuario faltante | HTTP200, Foundry=1, 0 grupos/ítems, 1 petición | PARTIAL |

Evidencias y hashes en TEST_REPORT, addendum de adjudicación TEST-006-070/073. No se guardó contenido raw. Error/timeout/JSON inválido no se pudo inducir con proveedor inmutable sin mock/fault injection; queda pendiente. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-074 — relaciones 43/44/46 sobre fix23

| Caso | Resultado | Foundry | Cotejo de contenido | Caja/draft/no autoenvío |
|---|---|---:|---|---|
| 43 | PASS focal, HTTP200, `APPLICATION_SCREEN` | 0 | Pantalla → aplicación App A exacta | PASS |
| 44 | PASS focal, HTTP200, `SCREEN_ROLE` | 0 | Pantalla → rol App A exacto | PASS |
| 46 | PASS focal, HTTP200, `SCREEN_ROLE` | 0 | Aplicación + rol → pantalla App A exacta | PASS; ambos filtros preservados |

Preflight Angular/Swagger 200; QA login/logout 200/200; selección/inserción sin solicitudes extra. Paquete fix23 SHA y manifest, evidencia JSON/runner con hashes: TEST_REPORT TEST-006-074. Sin SQL/fixtures/DML/Load/Reset/Verify. Sigue `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Adjudicación documental — TEST-006-073

El prompt omitía aplicación y usuario. El expected anterior estaba sobreespecificado al exigir que el primer mensaje pidiera usuario y no aplicación. CT-006-57 sólo exige acción `aclarar`, mensaje válido/visible, cero SP y ausencia de permisos inventados; no establece el orden ni que se pidan todos los campos omitidos a la vez. El header `X-Faro-Agent-Action=aclarar` y la pregunta por aplicación son una aclaración segura y pertinente. Se preserva el PARTIAL histórico, pero no por esa elección de campo: la evidencia Angular no contiene un contador directo de SP=0. No se hizo otra llamada ni se guardó texto raw.

### Adjudicación focal — TEST-006-073 aclaración

| Capa | Evidencia | Resultado |
|---|---|---|
| Angular DEV con agente real | TESTER evidence AE5F68BD…F594: una petición, action `aclarar`, retry `NOT_REQUESTED`, HTTP200, mensaje visible y no genérico, 0 grupos/ítems. | PASS capa proveedor/UI |
| Controller de fuente fix23 | Controller SHA `2472DE67…AFE341F`; test `ClarificationSkipsDataCatalogProcedures`, fuente de test SHA `1AEB3D7A…10CA63B4`, log SHA `15DEA9B2…FFCA79DC`; classifier=1, action clarify, no retry, Explore/ListEntities/SaveContext=0, SavedTurn=1. | PASS capa API/repositorio |
| Expected textual | Prompt omitía aplicación y usuario; preguntar primero la aplicación es aclaración segura. No se exige preguntar todos los datos omitidos en un turno. | Cumple CT-006-57 |
| Dictamen focal | El PARTIAL histórico se conserva; la adjudicación actual cubre la limitación de SP=0 con evidencia por capa. | PASS_FOCUSED_T056_CLARIFICATION_BRANCH |

El `SaveConversationTurn=1` corresponde a persistencia normal del turno; no es acceso a datos de catálogo. Sin nueva consulta Angular ni cambios. T056 global y SPEC006 continúan abiertos.

## Tester — retest focal fix23 T056 ROLE_USER y Chat68 42/48/55 — TEST-006-075

Candidata atribuida al handoff fix23/pin5 de Development: paquete SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`; manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. Preflight propio por caso: paquete local rehashado, Angular `/login` 200, Swagger 200, login/logout QA 200. Digest runtime no observable en cada respuesta Angular.

| Subcaso | Estado y evidencia funcional |
|---|---|
| T056 ROLE_USER | PASS focal: 1 solicitud, HTTP200, Foundry=1, retry `ACCEPTED`, resultado ROLE_USER sintético único filtrado por REVANNCHA; referencia/ficha/inserción USER email-only y sin autoenvío. Evidencia `TESTER-Q020-T056-fix23-ROLE_USER-angular-20261205.json`, SHA `2D264D826AAF7D7AB0405A7891F9C638E3ACA9C288458ACB78B905394CEDE173`. |
| Chat68 42 / T067 | PASS focal exactMatch: `APPLICATION_SCREEN`, 4/4 pantallas esperadas, sin extra, Foundry=0. Cotejo de códigos canónicos con labels visibles mapeados por fuente read-only Developer. Evidencia `TESTER-Chat68-case42-fix23-T067-20261205.json`, SHA `EE3094119BBFA612AE346C634560369DCEBC4FECA84559359C955571AABAD24E`. |
| Chat68 48 / USER04 + App A → Admin/App A | FAIL focal funcional: el usuario sintético USER04 y App A fueron seleccionables, ambos clics sin envío; caja USER/inserción conservó alias compuesto y no el correo-only requerido por Q-011; la consulta quedó ROLE_USER HTTP200 con cero ítems frente al rol esperado. Evidencia `TESTER-Chat68-case48-USER04-AppA-fix23-run03-20261205.json`, SHA `EAD04ADB1A3697DFD2CC54C68F52E9BC924FB4FF9F70F6BBFF675309E88A140F`. |
| Chat68 55 / Q-011 | PASS focal: aclaración, 2 referencias USER con IDs distintos, ambas email-only, reemplazo de caja, clics sin nuevas solicitudes; alcance sin seguimiento. Evidencia `TESTER-Chat68-case55-q011-fix23-20261205.json`, SHA `F5E869E97844B89D1CBF22D68A5948E4EC0626D8E68A870563271A4991CE2BAC`. |

Los primeros dos preparativos del caso48 se conservan excluidos: uno terminó en aclaración sin referencia y el siguiente no hizo match en el selector visual. El run03 seleccionó USER04 por marcador sintético. No se consultó información de personas reales, no se persiste el correo sintético literal, no SQL/DML/fixture/Load/Reset/Verify. Runners, comandos e hashes completos constan en `TEST_REPORT.md` TEST-006-075.

Los PASS son focales, separados por candidata y no promueven T056 global, Chat68 68/68, ni el SPEC. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
### TEST-006-076 — cobertura independiente Chat68 fix23/pin5 — 2026-12-05

| Casos | Contenido cotejado | HTTP / Foundry | Estado |
|---|---|---:|---|
| 36–38 | ROLE_USER, cinco roles sintéticos esperados por consulta. | 200 / 0 cada uno | PASS focal |
| 40 | Compañía→aplicaciones, dos resultados exactos; selección no envía. El primer intento agotó 18 s; retest con espera de 60 s satisface aserciones. | 200 / 0 | PASS focal |
| 41 | Aplicaciones→compañías, dos resultados esperados. | 200 / 0 | PASS focal |
| 49 | App A→usuarios/membresías esperaba USER01 y USER04; recibió cero. | 200 / 0 | FAIL focal |

Candidata atribuida al handoff fix23/pin5: paquete SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`; manifest `477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. Runtime digest no observable en Angular. Preflight Angular/Swagger y QA login/logout HTTP200; perfil aislado. Sin SQL, DML ni cambios de fixture. La etiqueta agregada PARTIAL del JSON de retest 40 es un defecto de metadato del runner heredado (caso42); se preserva raw, el subregistro 40 pasa. El FAIL 49 es funcional y queda para Development.

Adjudicación JSON: `evidence/TESTER-Chat68-independent36-41-49-adjudication-fix23-20261205.json`; hashes SHA-256 de evidencias y runners allí. Mantener `QA_PASSED=NO`, `READY_TO_CLOSE=NO` para SPEC006.

### TEST-006-077 — homónimos Chat68 casos 63/64 sobre fix23 — 2026-12-05

| Caso | Expected y resultado | HTTP / Foundry | Estado |
|---|---|---:|---|
| 63 | USER01 sintético distinto de USER02, ficha/inserción email-only, filtro HINEBA conservado, cero roles esperado; click sin envío. | 200 / 0 | PASS focal |
| 64 | USER02 sintético distinto de USER01, ficha/inserción email-only, filtro HINEBA conservado, cero roles esperado; click sin envío. | 200 / 0 | PASS focal |

SHA candidata fix23 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`; manifest `477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`; Angular/Swagger/login/logout 200; digest de runtime no disponible al Tester. Evidencia y runner con hashes en TEST_REPORT TEST-006-077. Sin SQL, DML, Load/Reset/Verify, personas reales ni contenido raw. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Disposición de casos no ejecutados tras TEST-006-076/077 — 2026-12-05

- 39: BLOCKED para cotejo de contenido; falta oráculo seguro del catálogo de compañías autorizado (marcadores/conteo/hash, sin persistir valores DEV). Dueño: Development + Coordinator; Tester espera expected versionado.
- 45: BLOCKED; falta vínculo sintético exacto entre la pantalla nombrada y sus roles. Dueño: Development/fixture owner; no se infirió del texto.
- 50: BLOCKED; falta expected de membresías para la identidad seleccionable y una secuencia aprobada; el conteo seis de un runner anterior no es fuente de verdad. Dueño: Coordinator + Development.
- 56: BLOCKED; falta usuario sintético seleccionado y expected deduplicado de pantallas efectivas REVANNCHA. Dueño: Development/Coordinator.

Caso49 queda FAIL focal fix23, HTTP200, `APPLICATION_USER`, cero resultados frente a dos memberships sintéticas esperadas; Development debe revisar. No SQL, DML, Load, Reset o Verify. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-078 — Chat68 casos48/49 fix26 — Tester independiente

| Caso | Expected vs observado | HTTP / Foundry | Dictamen |
|---|---|---:|---|
| 49 | App A preservada; USER01+USER04 correctos (2); USER type/IDs distintos y caja preservada; seleccionables sin envío. La referencia, ficha e inserción no son email-only como exige Q-011. | 200 / 0 | FAIL focal |
| 48 | USER04 + App A seleccionados; cajas no envían solas. El envío explícito devuelve ROLE_USER vacío (0 vs 1 Admin/App A). | 200 / 0 | FAIL focal |

Fix26 reportado por Development: paquete `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`, manifest `109149dc0b2920f1bfbbb9a01c2de7b999626b5dc9aacbe5ac1684e2abc89642`. Tester rehashó el archivo local; runtime SHA no es observable desde Angular. Preflight Angular/Swagger y QA login/logout 200. Detalle y hashes en TEST_REPORT TEST-006-078. Sin SQL/DML/fixtures/Load/Reset. Los fallos fix23 permanecen históricos y sólo son reemplazados en estos dos casos focales por el resultado fix26. Global `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Hash SHA-256 de la adjudicación Tester TEST-006-078: `958EA5C24F1BB5C3EFF3B009AEE7D157563B54CB29BF2A723842255DCF7438E6` (`evidence/TESTER-Chat68-case48-49-fix26-adjudication-20261205.json`).

### Adjudicación Coordinator — TEST-006-078 fix26, casos48/49 — 2026-12-05

Se aceptan por separado los dos dictámenes focales FAIL de Tester; no se reejecuta fix26 ni se cambian los históricos fix23. Caso48: selección USER04 + App A y no-autoenvío pasan; ROLE_USER HTTP200/Foundry0 devolvió cero resultados frente a un Admin esperado y no preservó USER como email-only. Caso49: APPLICATION_USER HTTP200/Foundry0 devolvió los dos usuarios esperados y preservó App A, tipos/IDs y no-autoenvío; fallan email-only en referencias API, fichas e inserciones conforme a Q-011. Candidata reportada fix26 paquete SHA `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`; runtime digest no es observable desde Angular.

Adjudicación Tester SHA `958EA5C24F1BB5C3EFF3B009AEE7D157563B54CB29BF2A723842255DCF7438E6`; evidencia principal SHA `C99C426A6610835DB207BF10CB4F32E482DD945EA5B848619CEB0807942E1B8B`. Siguiente handoff: Development corrige ambos casos en una sola candidata y entrega regresiones 48/49, build/suites, SHA y smoke API de ambos; sólo después Tester hace retest Angular. Sin SQL/SP/datos/fixtures/permisos/UI/Foundry/producción. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
### Coordinator — fix27 pre-QA smoke para casos48/49 — 2026-12-05

Development reportó build Release sin errores, regresiones focales 48/49 PASS, SPEC006 72/72 y SPEC005 35/35 PASS; candidato API fix27 paquete SHA `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`, desplegado sólo a Mantarraya DEV. Runbook `Preparar/Enviar/Estado` validó Swagger; tag `mantarraya-dev:rel-b2d985ec5958decef68a2e2709146f5424ba83eb515fed58ab12da3084191d6d`; manifest imagen `sha256:2ebdf8b77c4f2f47a1fa16056d953bb549de990c4febb67443ab416f3e07f334`.

Smoke API normal de Development, vía proxy Angular: caso48 `ROLE_USER`, un resultado sintético Admin/App A, referencia USER email-only, Foundry=0; caso49 `APPLICATION_USER`, dos usuarios esperados, App A conservada, referencias USER email-only, Foundry=0. Ambos `PASS_API_FOCAL`. Evidencia JSON SHA `01DC0418351AF6FC58B85DA9AD7A14261CC8C78714799E0C2316A4B228AE7517`; runner SHA `BEBF08333076F6D7AED5B3CB0667B3FEAE2A402B4B1F0D7761C0C42CE95D334B`. Esto es pre-QA de Development; no es dictamen Tester ni global. Se asigna el retest focal Angular independiente. Mantener `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
| TEST-006-079 | Chat68 casos 48/49, fix27 | 48 PASS focal: ROLE_USER, 1 Admin/App A, filtros conservados, clic sin autoenvío, Foundry 0. 49 FAIL focal: APPLICATION_USER devuelve 2 referencias pero falta USER01 esperado; Q-011 USER04, tipo/IDs, filtro App A, no-autoenvío pasan. | Paquete `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; Angular/Swagger 200; runtime digest no observable | QA_PASSED=NO; READY_TO_CLOSE=NO |

### Coordinator — TEST-006-079 fix27: aceptación por caso — 2026-12-05

Se acepta caso48 como PASS focal y caso49 como FAIL focal, ambos ligados a fix27 SHA B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D. Caso48 devuelve Admin/App A exacto con USER04, email-only, no autoenvío y Foundry=0. Caso49 devuelve 2 referencias, USER04 presente y falta USER01; Q-011 pasa en esta ejecución. La evidencia señala simultáneamente appAFilterPreserved=true y fixtureAppA=false; requiere diagnóstico Developer contra el expected y smoke API. Adjudicación SHA 1B27B672…39AB225; evidencia JSON SHA 63BD3C6D525ABDF92E8647D16317C88F6B4068CDE658FA743610941CD9758A10. Se conserva dictamen sin promover HTTP200. QA_PASSED=NO, READY_TO_CLOSE=NO.

### Coordinator — diagnóstico de medición caso49 fix27 — 2026-12-05

Se conserva TEST-006-079: caso48 PASS focal y caso49 FAIL focal como resultado emitido. Development no demuestra defecto API: el checker busca USER01 por username pese a Q-011 email-only y el indicador fixtureAppA no mide si la consulta recibió el filtro; el smoke API tampoco asocia cada email al EntityId. El estado del expected-set queda sin verificar, no se cambia a PASS. Tester tiene asignado un suplemento en Angular para comprobar el conjunto de correos sintéticos USER01+USER04 en memoria, asociación a IDs opacos y click/no-send, dejando sólo booleanos/conteos. La interpretación final depende del suplemento. Fix27 sigue siendo la candidata; sin cambio de API ni datos. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
| TEST-006-080 | Suplemento caso49 email-only en fix27 | PASS suplementario focal: 2/2 correos sintéticos esperados comparados en memoria; USER y EntityIds distintos asociados; ambas fichas/inserciones email-only, clic por referencia sin envío; App A en borrador enviado, selección no autoenvía; Foundry 0. TEST-006-079 permanece histórico. | Paquete `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; Angular/Swagger 200; runtime digest no observable | QA_PASSED=NO; READY_TO_CLOSE=NO |

### Coordinator — reconciliación TEST-006-080 y siguientes gates — 2026-12-05

Se reconoce TEST-006-080 como PASS suplementario focal del caso49 en fix27; TEST-006-079 queda intacto como resultado del matcher inicial. Caso48 continúa PASS focal en TEST-006-079. La cobertura 48/49 no eleva QA global. La adjudicación 080 confirma 2/2 identidades esperadas por comparación en memoria, relación correo↔EntityId opaco, fichas e inserciones email-only, clicks sin petición, App A en el borrador y Foundry=0. Sin PII persistida ni mutaciones SQL/fixture.

La QA Angular de los casos restantes con expected aprobado se asignó a Tester contra fix27; Tester confirmó inicio de revisión del alcance/preflight, aún sin ejecución reportada. Casos39/45/50/56, 51/52 y caso22 permanecen bloqueados por oráculo, log o precondición indicada en CURRENT_TASK. Development recibió la verificación read-only T072 sobre fix27, incluyendo DB/SP vigente y 19 direcciones + 11 explicaciones; aún no hay acuse ni evidencia técnica. T073 queda en espera hasta T072 PASS sobre esa misma candidata. T056 global permanece PARTIAL; el PASS focal ROLE_USER de fix23 no se reabre ni mezcla. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Evidencia primaria: `evidence/TESTER-Chat68-case49-fix27-supplement-run03-20261205.json` SHA-256 `B9F760B880A5A74BEA32D9473A49928591001698EE5E96C0B5E81C4667A0E7FB`; adjudicación Tester `evidence/TESTER-Chat68-case49-fix27-supplement-adjudication-20261205.json` SHA-256 `DF97AA7F6219EA75D22E6D80B601A01FD72E6BB1627241DA96D9C2F1FEC5061F`; reconciliación Coordinator `evidence/COORD-Chat68-test080-fix27-reconciliation-20261205.md`.

### Coordinator — T072 fix27 y TEST-006-081 — 2026-12-05

T072 de Development sobre fix27 queda **FAIL 27/30**: Q023-07/11/19 devuelven en `answer` valores email en vez de conservar el texto esperado; Q-011 limita email-only a ficha/inserción USER. La causa concreta es `RagMarVirtualPresentation.ProjectItems`, donde `userEmailByName` modifica el texto del resultado. Preflight read-only SQL DEV PASS; base `MarVirtualDb_Dev`, principal `marvirtual_dev`, SP firmado con siete parámetros y definición SHA `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`. Las 30 consultas tuvieron HTTP200 e intent esperado, Foundry=0. Se conserva 27 PASS; Developer tiene asignada únicamente la corrección/regresión de los tres casos, sin SQL. T073 permanece sin ejecutar hasta T072 30/30 PASS en la candidata corregida y DB/SP vigente.

TEST-006-081 en fix27: PASS focal 11–15,36–38,40–44,46–47,55 Q-011 y 63–64; caso42 exactMatch PASS. Caso03 PARTIAL porque el probe no halló el control USER para verificar ficha/inserción, pese a referencia de API y click sin envío; se asignó suplemento de medición, sin cambio UI. Casos39/45/50/56,51/52 y22 continúan bloqueados según expected, logs y precondiciones. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Evidencia T072 Development: `evidence/DEV-Q023-T072-fix27-readonly-20261205.md` SHA `21DBF620DA621501932ACB4D5E71AE4FAC2367F6EC0699C284E0AA52AD424FE6`; matriz SHA `63DFEF6E53BDFC0E0356C9F89E4669BFB448CB7A17F9D564C634829AC9AC1E65`. Evidencia Tester TEST-006-081: adjudicación SHA `11917A98ABB0111A9520E8EC6FE5318572E34EA856FFCB122CC6DAB51205B3D8`; ejecución SHA `EAECACA73F677E96EB05CB242305803ADD0E6F3CD7421F591692DF2581D5ECB1`. Reconciliación: `evidence/COORD-T072-fix27-fail-and-TEST081-20261205.md`.

### Tester — TEST-006-081 Chat68 fix27: retest focal y T073 preparado — 2026-12-05

Fix27 paquete `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; preflight propio Angular/Swagger/login/logout HTTP200, perfil Edge aislado y limpio. Resultados focales de Tester: 11–15, 36–38, 40–44, 46–47, 55 (Q-011 suplementario), 63–64 PASS; caso03 PARTIAL porque el probe no ubicó un control USER seleccionable para comprobar ficha/inserción email-only. Case03 no se promueve como defecto confirmado sin inspección de representación DOM. Ver hashes/evidencia y detalle por fila en TEST_REPORT TEST-006-081. No runtime digest observable desde Angular.

Casos 39/45/50/56 quedan BLOCKED por expected/setup sintético incompleto (Coordinator/Development deben publicar oráculos versionados); 51 depende de logs/causa y candidato corregido de Development, 52 de DEVICE sintético seleccionable en 51; caso22 requiere expected y precondiciones aprobados por Coordinator. No se ejecutaron. T073 está PREPARADO (30 direcciones × 2 formulaciones) pero BLOQUEADO hasta smoke T072 completo de Development en la misma fix27 + DB/SP vigente; no se ejecutó ninguna parte de esa matriz.

Sin SQL/DML/Load/Reset/Verify, datos reales ni cambios de fixture. Sólo resultados focales; no se acredita QA global. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Tester — TEST-006-082 caso03 Q-011, diagnóstico del selector — 2026-12-05

Retest focal fix27 SHA `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`: API `APPLICATION_USER`, 1 referencia USER esperada, Foundry=0. El control existe y se encontró por `aria-label`; tipo/ID de referencia coinciden con la caja, inserción email-only y clic sin request. La ficha visual incluye más que el correo, por lo que Q-011 falla: **FAIL focal caso03**. El primer PARTIAL de TEST-006-081 se conserva sin editar y se precisa con esta evidencia. JSON y hashes en TEST_REPORT TEST-006-082.

Higiene: se redactaron 2 literales de cuentas reales del TEST_REPORT histórico; se conservaron 2 sintéticos `example.test`. Escaneo de TEST-006-081/082 y evidencias asociadas: 0 correos literales. Sin cambio UI/producto/datos/fixture ni SQL/DML. T073 espera el smoke completo T072 en la candidata/DB vigentes. QA global permanece NO.

### Coordinación T072/T073 fix28 — 2026-12-05

Development/API T072 fix28: 30/30 PASS (19 direcciones + 11 límites), Foundry=0; Q-011 en Q023-07/11/19 PASS focal. Paquete ECB64EC90C8B89895F098B15534CC081D74E5A31F3C4BBCFF335158511796946. Pendiente dictamen independiente Angular; no marcar gate QA PASS aún. Tester asignado en paralelo a T073 (60 combinaciones, expected por fila) y Chat68 ejecutable, priorizando caso03, 48/49 y Q023-07/11/19. Casos sin expected/precondición/log permanecen bloqueados. Referencia: evidence/COORD-T072-fix28-and-tester-handoff-20261205.md. QA_PASSED=NO; READY_TO_CLOSE=NO.

Acuse Tester: inició en Tribu 06 el preflight Angular y revisión del oráculo T073. Estado INICIADO; ejecución/dictamen fix28 aún pendiente. Los resultados se registrarán por candidata, sin usar resultados fix27 como sustituto.

| TEST-006-083 | T073 60 combinaciones y Chat68 03/48/49, Q023-07/11/19 Q-011 | fix28: T073 PASS focal 60/60 con oráculo disponible (sin aserción de cardinalidad/full-set); Chat68 03 y 48 PASS focal; 49 FAIL por USER01 faltante; Q-011 referencias/caja/inserción/no-envío PASS pero PARTIAL/FAIL de presentación porque el DOM Angular omite username/displayName que sí están en la respuesta API. Foundry=0 en todas las rutas de catálogo. | Paquete `ECB64EC90C8B89895F098B15534CC081D74E5A31F3C4BBCFF335158511796946`, manifest plataforma `bb7784adbd260a82e5db33c7696025eaaf2e788f621e815e8412dafcf579810a`; digest runtime no observable | `QA_PASSED=NO`; `READY_TO_CLOSE=NO`; casos 39/45/50/56/51/52/22 excluidos/BLOCKED |

### Coordinación TEST-006-083 y handoff diagnóstico fix28 — 2026-12-05

Se acepta el registro de Tester sin elevar resultados focales a cobertura global: T073 PASS focal 60/60 bajo el oráculo disponible, sin full-set/cardinalidad; casos03/48 PASS focal; caso49 FAIL por falta de USER01; Q023-07/11/19 PARTIAL/FAIL de presentación API→Angular. La tabla vigente asigna únicamente diagnóstico API_dev de caso49 y de la discrepancia Q-011 a Development, sin parche especulativo, despliegue ni cambios SQL/datos/expected. TEST-006-083 adjudicación SHA 0FAEFEC80110F21611AD652C3C9A25D041411C79FAEA4A9C0FADD045021A59FF; reconciliación Coordinator en vidence/COORD-TEST083-fix28-case49-q011-followup-20261205.md. Se mantienen QA_PASSED=NO, READY_TO_CLOSE=NO.

### Conciliación SDD y asignación focal tras TEST-006-083 — 2026-12-05

Coordinator resolvió el conflicto de dirección usando el delta posterior Q023-07: aplicación→usuarios APPLICATION_USER/LEFT_TO_RIGHT, set esperado SC038 USER01+USER04; Q-010/FR-030/SC-014 históricos se armonizaron en clarify.md, spec.md y plan.md. Q-011 exige answer original visible y selectables como complemento; el renderer actual omite texto de answer al elegir selectableContent. Development asignado a corregir ambos defectos con regresiones, sin SQL/SP/datos/fixtures/diseño. Tester retesteará sólo tras candidata DEV identificada. Evidencia: vidence/COORD-SDD-case49-Q011-reconciliation-20261205.md. QA global NO; READY_TO_CLOSE NO.

Acuse Developer: diagnóstico case49/Q-011 evolucionó a implementación local focal. Cambiará en conjunto la dirección/parser y proyección de lado USER para Q023-07; para Q-011 vinculará el texto visible de presentation sin alterar referencias seleccionables. Aún sin paquete ni deploy; QA Tester espera candidato y smokes.

Avance Development local: SPEC006 73/73, SPEC005 35/35 y Angular access-admin 17/17 PASS con regresión de respuesta completa visible + referencia USER email-only/click sin envío. Build Release, build Angular, smokes, paquete y deploy DEV aún pendientes; no habilitar Tester.

Hito fix29: API Release build 0 errores, Angular production build OK; SPEC004 7/7, SPEC006 73/73, SPEC005 35/35 y Angular unit 17/17 PASS. El primer Preparar rechazó el paquete antes de carga debido a directorios históricos PublishProfiles/ServiceDependencies con espacios; no se envió ni alteró runtime. Development prepara tar limpio y vuelve a verificar SHA; smokes/despliegue siguen pendientes.

### Fix29 DEV y handoff Tester — 2026-12-05

Fix29 activa: paquete SHA 64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7, manifest-list sha256:7c886b239a74e4833aa574f875243d71dbdc7b785ccc5d77efb6d580a9584622; Enviar/Estado Swagger PASS. Suites Development: API SPEC006 73/73, SPEC005 35/35, SPEC004 7/7, Angular 17/17 y production build PASS. Sin smoke API autenticado Developer por falta de sesión QA. Tester inició Angular DEV: QA de caso49 + Q-011 visible + pares Q023-07/08 y T072 full si su ruta lo permite. Dictamen pendiente; QA global NO.

### Fix29 — corrección de referencia del reporte DEV — 2026-12-05

Development corrigió únicamente el addendum fix29 en DEV_REPORT.md: ruta de evidencia saneada vidence/DEV-Chat68-case49-fix29-20261205.json, SHA 4209FBFD793CF90104436804393F944FF928184B0750E45218524C287F6CB081; eliminó el placeholder $evSha y un carácter de control. DEV_REPORT SHA-256: ABA6BA2D097E7A9898D7BCA0A6103F7B2E4C59111F18345E14EB32256B28E77F. No cambió código/runtime. Tester sigue con QA Angular de fix29; sin dictamen nuevo, QA global sigue NO.

### QA Angular fix29 — T072/T073 Q023 60 envíos — 2026-12-05

Tester reporta preflight independiente PASS: paquete local coincide con fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`, Swagger/login/logout 200, Edge aislado, sin SQL/Verify/Load/Reset/DML ni persistencia de raw/PII. La matriz Angular contiene 30 pares y 60 envíos: 60/60 PASS, Foundry=0 y formulaciones equivalentes; Q023-07/08 y sus filtros/direcciones reportan PASS. La evidencia no define `expectedGroupCount`, por lo que no prueba cardinalidad/full-set T073. Caso49/Q-011 conserva retest focal pendiente: referencias exactas USER01/USER04, email-only, answer visible y clic sin envío. JSON `evidence/TESTER-Q023-T072-T073-Angular-fix29-20261205.json` SHA-256 `5178D415D013F07B5A37951AECF8ED77C6571070E8D31DDBEA074CBE0D29FDF7`; preflight `evidence/TESTER-Q023-fix29-preflight-20261205.json` SHA-256 `4DDF0037539361F013F3D597DB0FE0CD580D722CB4D10BFDCB304F84DAAA2A67`. Dictamen focal caso49 aún no emitido; QA global NO.
| TEST-006-084 | T072/T073 fix29 + Chat68 caso49 + Q-011 Q023-07/11/19 | Preflight PASS. T072 focal 30/30; T073 focal 60/60; Q023-07/08 ambas formulaciones PASS. Caso49 PASS focal: USER01+USER04 exactos; referencias/IDs/cajas/inserciones email-only; answer visible íntegra; clic sin envío; Foundry=0. Q-011 07/11/19 PASS focal 6/6: respuesta original visible completa y selección USER email-only/ID preservado/sin autoenvío; Foundry=0. Límite T073: no se cotejó cardinalidad/full-set exacto de todas las relaciones. | Paquete `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; manifest-list `7c886b239a74e4833aa574f875243d71dbdc7b785ccc5d77efb6d580a9584622`; runtime digest no observable desde Angular | `QA_PASSED=NO`; `READY_TO_CLOSE=NO`; no eleva SPEC006 global |

### Nota Coordinator — caso49/Q-011 fix29 r2 en adjudicación — 2026-12-05

El artefacto `evidence/TESTER-Chat68-case49-Q011-fix29-r2-20261205.json` (SHA-256 `E65C38F79C40397D8DDE8E27C69111FE97D5B112F753357D97BE739DC1B20CC6`) registra como true los checks focales de expected USER01/USER04, filtro explícito, IDs distintos/preservados, referencias/tarjetas/inserciones email-only, answer original visible, selección sin envío y Foundry=0. También reporta `relationAcceptance.pass=false`, `fixtureAppA=false`, `fixtureAppB=false`, `groupCount=0` y `rawEmailFoundInCapture=true`. No se interpreta como PASS hasta que Tester concilie si son métricas/probe derivado o fallo funcional y confirme que no se persistieron valores de correo/identificadores. El paquete local observado coincide con fix29; QA global sigue NO.
Nota Tester TEST-006-084: `relationAcceptance.pass=false` es el retorno por defecto del helper genérico, que no implementa una rama de caso49; no invalida los checks focales específicos, todos true. `fixtureAppA/B=false` y `groupCount=0` son métricas diagnósticas (marcadores ausentes en el answer plano y lista sin grupos), no el verificador de filtro. App A está en el borrador enviado y el set exacto USER01+USER04 coincide con el expected aprobado. `rawEmailFoundInCapture=true` detectó sólo los correos sintéticos de la fixture examinados en memoria; los JSON persistidos no contienen correos literales ni IDs UUID.
### Coordinator — adjudicación fix29 y siguiente gate full-set — 2026-12-05

Tester emitió TEST-006-084 sobre fix29 (paquete SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`): T072 30/30 focal, T073 60/60 focal con limitación de cardinalidad/full-set, caso49 PASS focal exacto, y Q-011 para Q023-07/11/19 PASS 6/6. Adjudicación saneada `evidence/TESTER-fix29-T072-T073-Chat68-adjudication-20261205.json`, SHA `96BBC64DF98C7979BE38CD42627D2DB5C96DB91D5B85672CFA5E3CA7C19B0215`; TEST_REPORT SHA `A5EB36446303078825022765EA93FD27899708FF8B61EFAFCF82F76C1A943A4C`.

Coordinator preparó el oráculo exacto del fixture T073 en `evidence/COORD-T073-fix29-exact-fixture-oracle-20261205.md`. El baseline live se asignó a Development en modo read-only; Tester ejecutará la comparación full-set al quedar confirmado. En paralelo Tester recibe caso03/caso48 y smoke T056 v5 sobre fix29. Chat68 casos39/45/22 esperan un baseline read-only para fijar expected; 50/56 tienen expected sintético estático pendiente de Verify read-only. Casos51/52 conservan bloqueos separados. QA global y cierre siguen NO.
### Coordinator — resolución de señales r2 caso49 fix29 — 2026-12-05

Se acepta el dictamen independiente TEST-006-084: caso49 PASS focal. `exactMatch=true` y los checks específicos confirman dos usuarios esperados, aplicación/dirección correctas, filtro App A en el borrador, IDs USER distintos/preservados, tarjetas e inserciones email-only, answer visible, no-envío y Foundry=0. La bandera `relationAcceptance=false` era el default del helper genérico sin branch de caso49; `fixtureAppA/B=false` probaba marcador en answer plano y no el filtro; `groupCount=0` corresponde a la respuesta plana. `rawEmailFoundInCapture=true` detectó sólo emails sintéticos en memoria; el JSON persistido no tiene emails literales ni UUIDs. Adjudicación consolidada `TESTER-fix29-T072-T073-Chat68-adjudication-20261205.json` SHA `96BBC64DF98C7979BE38CD42627D2DB5C96DB91D5B85672CFA5E3CA7C19B0215`.
### Coordinator — baseline read-only T073 + Chat68 cases 22/39/45/50/56 — fix29

Development verificó `VERIFY_PASS` en `MarVirtualDb_Dev`, principal `marvirtual_dev`, sin DML/Load/Reset. Conteos por marcador confirman las cardinalidades Q023-01..19. Baselines Chat68: caso39 son 5 compañías generales activas (incluye TPRefacciones Refa); caso45: título único `Accesos a sistemas` en ELFARO, con FARO_ADMIN; caso22: cuatro roles TURNNO (ADMIN, KIOSK, SPEC006CHAT68QA_ADMIN, SysAdmin); caso50: USER04 tiene 6 aplicaciones; caso56: Carlos/USER03 tiene 1 pantalla efectiva en REVANNCHA. Evidencia `evidence/DEV-T073-fix29-fixture-baseline-20261205.md`, SHA `63FBB50DF1F7BA8E6C446F21DED044535A1A0D2BD47DBA838AC8CEE247F46EB4`. Esto fija el expected, no es QA funcional; Tester recibió handoff para cotejo Angular exacto en fix29.

### Coordinator — triage fix29 posterior a TEST-006-084 — 2026-12-05

El SDD no deja ambigüedad pendiente: Q023-07 define app→usuarios como APPLICATION_USER/LEFT_TO_RIGHT; Q-010 quedó supersedido. Q-011, ampliado por PO-006-Q011-001, cubre también refs USER de resultados APPLICATION_USER y exige caja/inserción email-only con ID conservado; el answer original sigue visible y selectableContent lo complementa. Sobre fix29 Tester informó provisionalmente caso03 PASS focal, caso48 PARTIAL provisional: primera selección USER tipo/ID opaco correctos, inserción email-only/no-send; EntityId equality quedó sin comprobar y el probe del seguimiento buscó por email-label, sin hallar control. No se ha demostrado defecto de producto, T056 PARTIAL (una llamada Foundry/retry aceptado/filtro REVANNCHA, pero el probe no comprobó el rol desde el ítem estructurado). No elevar T056; no reabrir el caso49 PASS focal. Developer activado para revisar caso48 sin parche hasta demostrar incumplimiento de Q-011; Tester continúa los casos independientes y T073 full-set. Evidencia final Tester aún pendiente.


### Coordinator — seguimiento Tester paralelo fix29, evidencia provisional — 2026-12-05

El artefacto focal de caso48 indica una referencia USER estructurada con ID opaco, selección sin request, inserción email-only y correspondencia del valor insertado con la referencia. No cotejó igualdad del ID porque expectedEntityId fue null; el booleano cardEmailOnly=false describe el label visible del control y no es criterio Q-011. El follow-up no halló botón porque el runner lo buscó por email-label; queda PARTIAL hasta que Tester use metadata/ARIA y determine si hay fallo real. Caso03 está PASS focal. T056 permanece PARTIAL porque el probe no validó el rol exacto desde el ítem estructurado, aunque HTTP200/Foundry1/retry ACCEPTED y filtro REVANNCHA se observaron. QA adicional informado: 22 FAIL focal (aclaración/Foundry1), 39 FAIL de cotejo exacto (5 refs, pares no acreditados), 45 PASS focal, 50 FAIL (aclaración pese a usuario seleccionado/Foundry1), 56 PARTIAL (1 pantalla/REVANNCHA, marcador esperado no confirmado). Estos estados esperan el registro final de Tester; no elevarlos por HTTP200. T073 full-set sigue en curso: Q023-01 exacto PASS; Q023-02-1 timeout; Tester continúa sin repetir esos intentos. Candidata única: fix29 paquete SHA 64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7.


### Coordinator — cierre del diagnóstico Developer caso48 fix29 — 2026-12-05

Development trazó el código y no confirmó incumplimiento Q-011: la primera selección USER tiene tipo correcto/ID opaco, inserción email-only y no-envío. El artefacto Tester dejó expectedEntityId=null, así que no comprobó igualdad del ID; el follow-up no seleccionó porque el probe buscó la ref por email-label. cardEmailOnly=false no es criterio SDD. No quedó cambio de API/UI ni candidato. Caso48 permanece PARTIAL hasta suplemento Tester con captura de EntityId en memoria, localización por USER+ID/ARIA, comprobación del chip/correo/no-request y resultado Admin/App A/filtros. Evidencia Coordinator: evidence/COORD-case48-fix29-probe-diagnosis-20261205.md. QA_PASSED=NO, READY_TO_CLOSE=NO.


### Coordinator — T073 full-set fix29, provisional — 2026-12-05

Tester informa 60/60 formulaciones de Q023-01..30 cotejadas en Angular DEV fix29. Q023-01 2/2; Q023-02 inicial tuvo timeout y se repitió en 2/2; Q023-03..30 completos, con ocho falsos negativos por el matcher de código-vs-label (SPEC006CHAT68QA_SCREEN vs SPEC006CHAT68QA Screen) retesteados focalmente en Q023-03/10/15/18, 8/8 PASS. La suite final debe integrar ejecuciones preservadas/hashes. Estado provisional T073 60/60; no implica cardinalidad full DB salvo lo que cada oracle comparó ni QA global. Fix29 SHA 64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7.


### Coordinator — adjudicación final T073 exact-set fix29 — 2026-12-05

Adjudicación de Tester en Angular DEV: evidence/TESTER-Q023-T073-fullset-Angular-fix29-final-20261205.json, SHA-256 64294804352CB648B3C0F2F0F459F82064EBA9A148052524E87F8CB2055895C9. Resultado PASS_Q023_T073_60_OF_60_EXACT_SET: 30 pares/60 submissions; 60 exact sets PASS, 0 FAIL; misma fix29 para todas las corridas. Q023-02 timeout se retesteó; ocho falsos negativos de matcher código-vs-label se corrigieron y se verificaron focalmente. Esto completa el gate T073 en fix29, sujeto a su addendum TEST_REPORT; T056 y Chat68 68/68 mantienen estados separados. QA_PASSED=NO, READY_TO_CLOSE=NO.

### Coordinator — suplemento caso48 fix29 detenido por arnés — 2026-12-05

El intento inicial del arnés tuvo `CASE48_FOCAL_INCOMPLETE`/`inserted_is_not_defined` con hash transitorio `7268C49BBE...`; su mismo path se sobrescribió con el JSON final PASS y no se conservó el contenido inicial. Fue un bloqueo del probe, no un FAIL del producto; el PASS final sobre fix29 lo supersede.
### Coordinator — caso48 Q-011 suplemento PASS fix29 — 2026-12-05

El suplemento independiente de Tester pasa el caso48 focal sobre fix29: referencia USER04 tipo USER con ID opaco; el mismo EntityId se selecciona y preserva en chip; chip e inserción sólo correo y valor coincide con la referencia; el click no crea request; filtros explícitos de usuario/App A y resultado Admin/App A exactos; Foundry=0. HTTP200/ROLE_USER/un ítem. Evidencia saneada `evidence/TESTER-Chat68-case48-USER04-AppA-fix29-EntityId-supplement-20261205.json`, SHA `BD8572FE7601DCEAD2C73E5E23D8F8F9FEFDE9FEE7ED10E2AFC35493C16CC6CF`. No hubo cambio de producto. TEST_REPORT addendum de Tester aún pendiente.
### Tester — TEST-006-085 — fix29 — 2026-12-05

| Alcance | Estado Tester | Resultado / límite |
|---|---|---|
| Caso48 Q-011 + ROLE_USER Admin/App A | PASS focal | Tipo e ID USER conservados referencia→caja; caja/inserción email-only; clic no envía; filtros USER04/App A; un resultado Admin/App A; HTTP 200, Foundry 0. |
| Caso03 Q-011 | PASS focal | Referencia y selección USER con ID preservado, caja/inserción email-only y no-send; HTTP 200, Foundry 0. |
| Casos22/39/45/50/56 | 1 PASS, 2 FAIL, 2 PARTIAL | 22 FAIL (aclaración vs 4 roles); 39 FAIL de set (cinco refs, pares esperados no exactos); 45 PASS (FARO_ADMIN para título único); 50 FAIL (aclaración vs 6 apps); 56 PARTIAL (una pantalla/filtro correctos, marcador esperado no confirmado). |
| T056 fix29 | PARTIAL | Foundry 1, retry ACCEPTED, ROLE_USER, REVANNCHA, una respuesta; rol exacto no inspeccionado desde ítem estructurado. No se repitió. |
| T073 Q023-01..30 | PASS focal exact-set 60/60 | Todas las 60 formulaciones cotejadas contra el oráculo exact-set fix29; 0 fallos, Foundry 0. Timeout Q023-02 y falsos negativos de matcher quedan resueltos con retests documentados y misma candidata. |

Candidata: paquete SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`, manifest-list `sha256:7c886b239a74e4833aa574f875243d71dbdc7b785ccc5d77efb6d580a9584622`. Runtime digest no observable desde Angular. Sin SQL/DML/fixtures/Load/Reset/Verify; sin persistencia de correos/UUIDs, respuestas raw, credenciales o tokens. Dictámenes históricos de otras candidatas no se trasladan. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Coordinator — estado vigente tras TEST-006-085 — fix29 — 2026-12-05

Dictámenes de Tester en Angular sobre paquete fix29 (`64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`): T073 PASS exact-set 60/60; T072 PASS focal 30/30 (TEST-006-084); casos03/48 PASS focal Q-011; caso45 PASS focal. Casos22 y 50 FAIL por aclaración inesperada y Foundry=1; caso39 FAIL de set exacto (5 refs pero pares código/nombre no exactos); caso56 PARTIAL (1 pantalla/filtro REVANNCHA correctos, expected exacto no confirmado); T056 PARTIAL porque no se cotejó el rol exacto en el resultado estructurado. Ver TEST-006-085 en TEST_REPORT y JSON por caso referidos en CURRENT_TASK. Caso51 permanece bloqueado por falta de causa del 503; caso52 depende de una referencia DEVICE seleccionable de caso51. Developer tiene activo diagnóstico de 22/39/50 sin alterar runtime y lectura read-only para obtener el marcador exacto de 56. Tester tiene activo un retest focal T056 en Angular fix29, inspeccionando el rol desde el ítem estructurado. No se desplegará mientras QA ejecuta sobre fix29. Todo permanece separado por candidata. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
### Tester — TEST-006-086 — T056 fix29 focal

| Verificación | Resultado |
|---|---|
| Referencia estructurada ROLE | Un rol exacto `SPEC006CHAT68QA_ADMIN`, aplicación REVANNCHA acreditada en la respuesta estructurada |
| Integración | HTTP200; Foundry=1; retry `ACCEPTED`; 1 grupo/1 ítem; respuesta visible, caja/inserción conservadas, sin segunda petición por selección |
| Agente | Candidato fix29 pin v5; una llamada observada. La respuesta no expone versión runtime, se atribuye al pin del paquete |
| Dictamen | PASS focal para el escenario T056 ejecutado; no cierra otras ramas ni QA global |

Candidata fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; evidencia `evidence/TESTER-Q020-T056-fix29-structured-angular-20261205.json`, SHA `EA74379A1005AACE39E09D0001D2156A8F662726B0530965BEAAC4D42B9291B3`. Sin SQL/DML/fixture/Load/Reset/Verify ni persistencia de PII/secretos. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
`n**Estado consolidado T056:** T056 global permanece PARTIAL por criterios/ramas residuales pendientes ya documentados; el PASS anterior sólo cubre typo→ROLE_USER sobre fix29.

### Tester — TEST-006-087 — fix29 — casos56/39

| Caso | Expected/observado | Resultado |
|---|---|---|
| 56 | Una pantalla efectiva; respuesta Angular contiene 1 SCREEN con el label esperado; REVANNCHA conservado, 200, Foundry0. El flag previo comparó código literal contra label visible; el cotejo correcto confirma el set visible exacto. | PASS focal visible |
| 39 | Pares de referencia cotejados como `(entityCode,label)` en memoria; 5 esperados, 5 observados; conjunto exacto falso; Foundry0. | FAIL focal |

Fix29 paquete SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`. Evidencia caso56 `evidence/TESTER-Chat68-case56-fix29-same-run-adjudication-20261206.json` SHA `FA45AEA652F3C23B009D39BDB6C78C44823215FDD5E37298DFF46CD2B8C58193`; caso39 `evidence/TESTER-Chat68-case39-fix29-exact-pairs-20261206.json` SHA `6BAA005577E07D449584D99AB665F564EB92438B0378812405E7A5B5BBC09C10`. Cero datos raw/PII/UUID/nombres/códigos persistidos; no SQL/DML/Load/Reset/Verify. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-088 — retest canónico caso22 — fix29

| Caso | Cotejo | Estado |
|---|---|---|
| 22 | Frase canónica de matriz; catálogo esperaba 4 ROLE, observó 4, el conjunto exacto no coincidió; Foundry 0. | FAIL focal |
| 39 | Comparación por entidad `(entityCode,label)`: 5 esperados/observados, conjunto exacto falso; Foundry 0. No se persisten valores del catálogo. | FAIL focal |
| 56 | Reutiliza el mismo run: una SCREEN/una fila, label esperado exacto, aplicación REVANNCHA, 200, visible, Foundry 0. El falso negativo histórico venía del matcher código-vs-label. | PASS focal visible |
| T056 | Una consulta typo; referencia ROLE exacta, aplicación REVANNCHA, Foundry 1, retry ACCEPTED y no-send por selección. | PASS focal del escenario; T056 global permanece PARTIAL |

Fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`. Evidencia caso22 `evidence/TESTER-Chat68-case22-fix29-canonical-20261206.json`, SHA `10A6A548A6315F6328BEB6CE969EE1417B59D0BB71F3E0D72A027C0083CCD6DC`; caso39 y caso56 en TEST-006-087. Sin resultados de candidatas previas combinados; sin datos raw/PII/UUID/nombres/códigos persistidos. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

**Limitación de subcampos caso22/39:** Los objetos de respuesta estructurados sólo existieron en memoria durante cada proceso y ya no están disponibles. No se persistieron nombres, códigos ni valores por entidad. Se conservan los conteos y los resultados exactRoleSet=false/exactPairSet=false; no es posible derivar sin otra consulta los desgloses structuredNameSetExact, visibleLabelSetExact, entityCodeSetExact, displayNameSetExact y codeLabelPairSetExact. No se repiten solicitudes.

### Tester — TEST-006-089 — labels visibles caso22/39 — fix29

| Caso | Criterio corregido SDD | Observado | Foundry | Resultado |
|---|---|---:|---:|---|
| 22 | Cuatro nombres ROLE visibles, sin exigir código interno | 4; label-name set exacto=false | 0 | FAIL focal conservado |
| 39 | Cinco nombres COMPANY visibles, sin exigir código interno | 5; visible label set exacto=false | 0 | FAIL focal conservado; discrepancia con `expectedCompanyLabelSetExact=true` del artefacto previo TEST-006-088, pendiente conciliación |

Candidata fix29, package SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; preflight Angular/Swagger/login QA 200. Evidencia caso22 `evidence/TESTER-Chat68-case22-fix29-visible-labels-20261206.json`, SHA-256 `1A393DFD95EDC4F9D6F78B95505C282B62B0317CCF633943647C01D998F781BB`; caso39 `evidence/TESTER-Chat68-case39-fix29-visible-labels-20261206.json`, SHA-256 `E1292B74600EAB5D354A6759D5029345ED1CFA6442D5901EA24B1FED09D442A0`. Escaneo: 0 emails, 0 UUIDs, 0 caracteres de control. No hubo SQL, DML, fixture, Load, Reset ni Verify. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Limitación de capa: los JSON registran únicamente el cotejo de labels de referencias tipadas; no contienen un indicador separado del answer plano. No se conserva respuesta raw ni objetos en memoria y no se repitió el caso. Para aislar si el desajuste es de presentación o de referencia hace falta una nueva autorización de ejecución con runner que compare ambos canales por separado, persistiendo sólo los booleanos/conteos.

### Tester — TEST-006-090 — answer vs referencias — casos22/39 — fix29

| Caso | HTTP / intent | Conteo | Answer expected set | Ref label set | UI visible set | Foundry | Estado focal |
|---|---|---:|---|---|---|---:|---|
| 22 | 200 / ROLE_DESCRIPTION | 4/4 | false | true | true | 0 | PARTIAL: API answer field no exacto; UI y referencias sí exactas |
| 39 | 200 / COMPANY_APPLICATION | 5/5 | true | true | true | 0 | PASS focal listado global; conversación vacía, texto sin filtro |

Candidata atribuida por el paquete fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; el runtime no expone digest independiente. La consulta de caso39 omitió sólo el punto final, no los términos; el booleano de forma exacta se conserva según el runner. Los probes de TEST-006-089 se invalidan como lectura de producto por escapes Unicode duplicados y una pregunta no canónica en 22; sus artefactos quedan sólo como historial. Evidencia caso22 `evidence/TESTER-Chat68-case22-fix29-answer-reference-canonical-20261206.json`, SHA `B97567883D97D93C65E4B524CF9D0FB5A907A206EECFF25D4601DEE502F6423A`; caso39 `evidence/TESTER-Chat68-case39-fix29-answer-reference-20261206.json`, SHA `8B86F52388DD75C037E391AD54CBCFF8C1163C2FD5AF99901243CE194FEE9735`. Escaneo: cero correos/UUIDs/caracteres de control. Sin SQL/DML/fixture/Load/Reset/Verify. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Git local disponible: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; reportes y evidencia son archivos sin seguimiento.

### Tester — TEST-006-091 — adjudicación Q-007/CT-006-32/Q-011 — caso22

La diferencia `assistantAnswerExpectedNameSetExact=false` no es por sí misma un fallo contractual: la aceptación aplicable requiere listado de roles visible y referencia estructurada, ambos exactos en TEST-006-090 (4/4, Foundry=0), y no obliga a duplicar los nombres en el campo API `answer`. Q-011 concierne a referencias USER y no se ejercitó selección USER. Dictamen **PASS focal de la discrepancia**; se conserva el PARTIAL histórico de TEST-006-090, sin cierre global ni nueva consulta.

Evidencia de adjudicación `evidence/TESTER-Chat68-case22-fix29-Q007-CT32-adjudication-20261206.json`, SHA `B6029583A3C66F123A284358FA9FA0567FE3C4531D50E026011155D69AE3F4E5`; fuente `evidence/TESTER-Chat68-case22-fix29-answer-reference-canonical-20261206.json`, SHA `B97567883D97D93C65E4B524CF9D0FB5A907A206EECFF25D4601DEE502F6423A`. Cero correos, UUIDs y caracteres de control. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-092 — caso50 fix30 Angular DEV

| Verificación | Resultado |
|---|---|
| Candidata / ruta | Fix30 package SHA `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`, manifest `sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c`; runbook `Preparar/Enviar/Estado` PASS; Angular proxy a `127.0.0.1:15009` |
| Caso50 | HTTP 200, intent `APPLICATION_USER`; expected/observed=6, seis nombres exactos visibles; USER04 del borrador conservado; Foundry=0 |
| Click / envío | 2 requests (búsqueda + consulta); selección/inserción no enviaron otra consulta |
| Tipo por elemento | No se usó como criterio de aceptación; el contrato DTO no lo exige |
| Dictamen | **PASS focal** en fix30; FAIL/PARTIAL históricos fix29 se mantienen separados |

La aserción `userEmailOnlyInsertion=false` del JSON fue extra al alcance y quedó asociada al primer paso de selección con `expectedInsertion=null`; no se interpreta como fallo de producto ni como evidencia Q-011. El marcador de consola `FIX29...` es literal heredado del runner; metadata y hash fuente confirman fix30. No SQL/DML/Load/Reset/Verify ni datos modificados.

Evidencia de ejecución `evidence/TESTER-Chat68-case50-fix30-angular-20261206.json`, SHA `11525AC2698733D92A8B9C71995796895493B70449CE0D8386DAF558E25DBE3A`; adjudicación `evidence/TESTER-Chat68-case50-fix30-adjudication-20261206.json`, SHA `CC07028F05B8821A4AD529D16929FB89DA57FDCFA8AF17632CE0A0BE051D5729`. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

| TEST-006-093 / fix30 | Catálogo directo | 1 Angular request; HTTP200 COMPANY_APPLICATION, App A+B exactas, Foundry=0 | PASS focal |
| TEST-006-093 / fix30 | T056 ROLE_USER | 1 Angular request; acción reintentar, retry ACCEPTED, Foundry=1, rol estructurado exacto, REVANNCHA/1 ítem; click USER no envía | PASS focal |
| TEST-006-093 / fix30 | Aclarar / fuera de alcance | Mensaje del agente visible, no genérico, acción correcta, Foundry=1 y retry no solicitado | PARTIAL focal: SP=0 no observado por Angular |
| TEST-006-093 / fix30 | No-match / error JSON / operador denegado | No ejecutado | BLOCKED: falta disparador sintético no catalogable; mecanismo real de error; principal QA denegado autorizado |

T056 global permanece PARTIAL. Evidencia saneada: `TESTER-Q020-T056-fix30-branches-adjudication-20261206.json` SHA `70D6BCC6B48640D33A28C1055AE1A06A510EEF705C9D4DCBC6E07AD3EB2068E4`. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
Directo: un intento de probe bloqueado antes de request fue corregido; no cuenta como caso producto. Evidencia de harness `TESTER-Q020-T056-fix30-direct-probe-setup-20261206.json` SHA `A0727096B8A1EA9F566480A9799A1BD44E7C2D3B675AD1A9B86677620ACCD676`; el retest corregido es PASS focal.

| TEST-006-094 / fix30 | No-match post retry | HTTP200 ROLE_USER, una llamada, `reintentar`, `ACCEPTED`, 0 resultados; mensaje genérico visible en vez del mensaje natural del agente | **FAIL focal** |

El estímulo sintético aprobado elimina el bloqueo previo de no-match. Evidencia `TESTER-Q020-T056-fix30-no-match-angular-20261206.json` SHA `BC5FCD9FADC9495CA65258F584F1EDD782799BC21FAB7CF9E8EC2C45B1005302`; adjudicación SHA `8C3C0216EC1FBACC827C0DDF141A1962E6FDA3315BAAFD105734873EFEF20456`. T056 global permanece PARTIAL/FAIL; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

| TEST-006-095 / fix30 | Chat68 caso49 | APPLICATION_USER, USER01+USER04 exactos, App A/filter preservados, tipos/IDs distintos, referencias/tarjetas/inserciones email-only, respuesta visible íntegra, no-send, Foundry=0 | PASS focal |
| TEST-006-095 / fix30 | Q023-07 | 2 formulaciones equivalentes; APPLICATION_USER, referencias USER y clipboard email-only, no-send, Foundry=0 | PASS 2/2 |
| TEST-006-095 / fix30 | Q023-11 | 2 formulaciones equivalentes; ROLE_USER, referencias USER y clipboard email-only, no-send, Foundry=0 | PASS 2/2 |
| TEST-006-095 / fix30 | Q023-19 | 2 formulaciones equivalentes; USER_VISIBLE_SCREENS, referencias USER y clipboard email-only, no-send, Foundry=0 | PASS 2/2 |

La telemetría adicional del accessible label en caso49 no forma parte del expected; fichas/inserciones Q-011 sí pasaron. Evidencia conjunta `TESTER-Chat68-Q023-Q011-case49-Q023-07-11-19-fix30-adjudication-20261206.json`, SHA `28715848A8ECC80F2118ABA43EBAD2FD663C1D940C5C4D92B76D48D58A0E53B8`. PASS focal no promueve T073 full-set ni QA global; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
Nota: el JSON bruto caso49 conserva indicadores estáticos del runner fix29; sus SHA observado y case record son fix30. Se mantienen sin alteración y excluidos de la adjudicación, que coteja SHA del paquete fix30 y el manifest de DEV. No se repiten consultas.
El `candidateManifestPlatformSha256` estático heredado del JSON Q023 no se usó como assert; paquete fix30 rehashado coincide y la adjudicación cita el manifest DEV vigente. JSON fuente preservado.

### QA independiente Tester — TEST-006-096 / fix32 — 2026-12-06

| Alcance | Casos/medida | Estado | Evidencia |
|---|---|---|---|
| Preflight QA | package SHA fix32 verificado; Angular `/login` 200; Swagger 200; login/logout QA 200/200 en perfil aislado | PASS | `evidence/TESTER-Q023-T073-fullset-Angular-fix32-preflight-20261206.json` |
| T073 Angular | Q023-01..30, 2 formulaciones por sentido; 60/60 funcionales, HTTP200, Foundry=0 | PASS focal completo sobre fix32 | `evidence/TESTER-Q023-T073-fullset-Angular-fix32-20261206.json` |
| Chat68 PASS | 01, 02, 08, 11–15, 25, 26, 34–38, 40–49, 53–56, 59, 61, 63, 64 | 33 PASS | `evidence/TESTER-Chat68-fix32-20261206.json` y focos case45/context |
| Chat68 FAIL | 09, 10 — aclaración de homónimos sin las dos referencias USER aprobadas | 2 FAIL | `evidence/TESTER-Chat68-fix32-20261206.json` |
| Chat68 PARTIAL | 03, 21, 22, 50, 57 — limitaciones de matcher/setup indicadas por caso en TEST_REPORT | 5 PARTIAL | JSON de ejecución y adjudicación |
| Chat68 BLOCKED | 04–07, 16–20, 23–24, 27–33, 39, 51–52, 58, 60, 62, 65–68 | 28 BLOCKED | Expected/precondición/responsable en TEST_REPORT y adjudicación |
| Caso55 Q-011 | referencias distintas, ficha e inserción email-only, asociación ID, reemplazo, click sin enviar, Foundry=0 | PASS focal | `evidence/TESTER-Chat68-fix32-20261206.json` |
| Caso58 | El arnés falló antes de enviar la consulta objetivo; no se atribuye producto | BLOCKED | `evidence/TESTER-Chat68-context-fix32-20261206.json` |

Candidata común: package SHA-256 `1C58E93BEE651172B5985D5FF734B6EBF2CAA0CC9473A0C012486F6951505F89`, manifest-list `sha256:f6c4e7f89ee524eeb34a8938257aba87bd9222755d13520a6773602ec903ff58`, config `sha256:212176916de7648a72d5e2d9860f0cc54c2307a408841a99c000d1a0444cb4ef`. Angular no expone un digest runtime independiente. Caso51/52 y T056 no-match siguen fuera por instrucción del PO. No se usa evidencia previa de otros SHA. Evidencia consolidada `evidence/TESTER-fix32-T073-Chat68-adjudication-20261206.json`. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

| TEST-006-097 / fix34 | Chat68 09 | Angular DEV: aclaración visible, dos USER sintéticos esperados, IDs opacos distintos, ambas referencias seleccionables, tarjeta/inserción email-only, clic sin envío, Foundry=0 | **PASS focal** |
| TEST-006-097 / fix34 | Chat68 10 | Angular DEV: aclaración visible, dos USER sintéticos distinguibles, IDs opacos distintos, ambas referencias seleccionables, tarjeta/inserción email-only, clic sin envío, Foundry=0 | **PASS focal** |

Evidencia QA independiente y hashes están en el addendum TEST-006-097 de `TEST_REPORT.md`. El FAIL de fix32 se conserva como histórico y separado. No eleva QA global: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

| TEST-006-098 / fix34 | Q023/T073 — 30 sentidos × 2 formulaciones | 60/60 PASS en Angular DEV; 30/30 parejas equivalentes; HTTP200, expected de resultado/dirección/filtro, Foundry=0 | **PASS independiente T073** |

Evidencias saneadas y hashes en el addendum TEST-006-098 de `TEST_REPORT.md` y `evidence/TESTER-Q023-T073-fullset-Angular-fix34-20261206.json`. Candidata fix34 atribuida al paquete rehashado y al handoff `Traer` sin diferencias; Angular no expone digest OCI. Este PASS cubre sólo T073, no otros casos ni QA global: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

| TEST-006-099 / fix34 | Chat68 casos 01, 02, 08, 11–15, 25–26, 34–38, 40–49 (excepto 39), 53–56, 59, 61, 63–64 | 33 ejecuciones Angular, HTTP200, expected funcional por caso, Foundry=0 | **PASS focal por caso** |

Case 55 PASS usa Q-011 card/inserción email-only; el aria-label más descriptivo no es criterio. Casos 59/61 PASS se derivan del relationAcceptance del run; el campo agregado del arnés quedó PARTIAL sin alterar el JSON original. Preflight y evidencia por caso, hashes y detalles se encuentran en TEST-006-099 del TEST_REPORT. Casos 09/10 no se repitieron y conservan TEST-006-097. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-100 / Chat68 residual / fix34 — 2026-12-05

Candidata API SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`; tag `mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8`.

| Caso | Expected | Observado en Angular DEV | Dictamen |
|---|---|---|---|
| 03 | Carlos sintético, referencia USER/ID, ficha e inserción email-only, click sin enviar | Todas las condiciones comprobadas; HTTP 200, Foundry=0 | PASS focal |
| 21 | Roles de TURNNO; cuatro valores y ROLE refs exactos, filtro visible, Foundry=0 | Set textual y filtro visibles; refs por tipo no preservadas; `itemCount=0` | PARTIAL |
| 22 | ROLE_DESCRIPTION para TURNNO; cuatro valores y ROLE refs exactos, Foundry=0 | Set textual y filtro visibles; refs por tipo no preservadas; `itemCount=0` | PARTIAL |
| 27 | Cinco compañías generales con pares código-etiqueta; sin filtro relacional | Cinco refs, intención COMPANY_APPLICATION, pares no acreditados, Foundry=0 | FAIL |
| 39 | Mismo listado general mediante formulación equivalente | Cinco refs, intención COMPANY_APPLICATION, pares no acreditados, Foundry=0 | FAIL |
| 50 | USER04 seleccionado; seis aplicaciones; filtro/identidad/no-send y email-only | Seis aplicaciones/identidad/no-send/Foundry=0; helper no acreditó comparación exacta email-only | PARTIAL |
| 57 | App A → USER01 y USER04; refs/fichas/inserciones email-only, IDs, no-send, Foundry=0 | Set sintético exacto; refs/inserciones email-only; fichas no email-only | FAIL |
| 58 | Setup real App A+USER04; `Roles` conserva filtros y devuelve Admin | ROLE_USER, un Admin, filtros conservados, selección no envía, Foundry=0 | PASS focal |

Ejecución: `evidence/TESTER-Chat68-fix34-residual-20261205.json`, SHA-256 `220C6592A9FA238B9625E9393E0A8F5C5E2B7141AA035956DFF66760102ED7CD`. Adjudicación: `evidence/TESTER-Chat68-fix34-residual-adjudication-20261205.json`, SHA-256 `D6F60E0A1720D4EA3CF6870441ABF242A68BF9666D6300BB142231086BE28D08`. Runner aislado: `evidence/TESTER-Chat68-fix34-residual-20261205.mjs`, SHA-256 `7886FA0FDFE4563215BEE8EB836F1941E0B2CB0632D3769546DD03F3E7137815`. Los snapshots previos y sus SHA se mantienen junto al reporte. No se trasladan PASS de otros candidatos. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

**Corrección del agregado TEST-006-100:** 8 casos = 2 PASS, 3 FAIL, 3 PARTIAL, 0 BLOCKED; coincide con los dictámenes por caso. Runner preparado para futuras comparaciones de 21/22/50 (sin ejecución): captura separada de conteo/flags ROLE, cuatro refs ROLE exactas sin duplicación en `answer`, y comprobación de tarjeta/caja/inserción email-only con expected sólo en memoria. Runner SHA-256 `7886FA0FDFE4563215BEE8EB836F1941E0B2CB0632D3769546DD03F3E7137815`; snapshot anterior SHA-256 `DC1A3F4E30ACE0CFDB861E6487B317857795A6F02FD9B706B97C1A946B76F797`. Diff: `evidence/TESTER-Chat68-fix34-residual-runner-comparator-20261205.diff` (SHA-256 `0C57F834F854F0BF8F16716860456F6B0D3A44E655A87F6F643ED7DCAA3EEC6E`).
### TEST-006-101 / Chat68 casos 27/39/57 / fix35 — 2026-12-06

Candidata API SHA-256 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; tag `mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814c17a32d332`; manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`.

| Caso | Resultado Angular DEV | Dictamen |
|---|---|---|
| 27 | COMPANY global, cinco compañías esperadas, cinco refs COMPANY con IDs opacos distintos, sin filtro extra, respuesta visible íntegra, Foundry=0 | **PASS focal** |
| 39 | Igual listado general COMPANY por formulación equivalente; mismas cinco compañías y refs, Foundry=0 | **PASS focal** |
| 57 | APPLICATION_USER: dos usuarios sintéticos exactos; refs/fichas/inserciones email-only; IDs preservados; ambas selecciones sin envío ni request extra; Foundry=0. La respuesta visible no coincide con `answer` normalizada | **FAIL focal** (Q-011 UI/answer) |

Evidencia y hashes por ejecución/runner en TEST-006-101 de `TEST_REPORT.md`. No se trasladan resultados de otros SHA ni de T072/T073 fix34. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-102 / Chat68 casos 21/22/50 / fix35 — 2026-12-06

Candidata API SHA-256 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`.

| Caso | Resultado Angular DEV | Dictamen |
|---|---|---|
| 21 | TURNNO visible, HTTP200, cuatro ROLE refs, Foundry=0; nombres de referencias esperados no acreditados por comparador | **PARTIAL** |
| 22 | Cuatro nombres esperados visibles, cuatro ROLE refs, HTTP200, Foundry=0; labels de refs no asociables al set aprobado | **PARTIAL** |
| 50 | La consulta tras seleccionar USER responde `clarify`, Foundry=1, sin las seis aplicaciones | **FAIL** |

Ejecución, adjudicación y hashes detallados en TEST-006-102 de `TEST_REPORT.md`. No se trasladan estados de fix34 ni T072/T073. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-103 / caso57 / fix35 — re-adjudicación sin reejecución

El FAIL anterior provenía de comparar `answer` con toda la burbuja UI, incluidos los selectables; no demuestra pérdida del answer. Referencias/tarjetas/inserciones email-only, IDs, no-send, request único y Foundry=0 quedaron acreditados. Evidencia saneada no conserva `apiAnswerMatchesDedicatedAnswerParagraph` ni un HMAC del bloque dedicado. Dictamen revisado: **PARTIAL**, pendiente un solo retest focal con ese booleano calculado en memoria. Véase TEST-006-103 en `TEST_REPORT.md`; sin nueva consulta, no se eleva a PASS.

### TEST-006-104 / Chat68 caso57 / fix35 — 2026-12-06

PASS focal: la igualdad `RagChatResponse.answer` ↔ primer párrafo dedicado de respuesta Angular es true. Dos refs USER email-only con IDs opacos preservados; fichas/inserciones email-only; selección sin envío ni request extra; Foundry=0. Este resultado sustituye PARTIAL TEST-006-103 únicamente para caso57 en fix35. Detalle y SHA en TEST_REPORT y `evidence/TESTER-Chat68-case57-fix35-answer-block-adjudication-20261206.json`. No eleva QA global.

### TEST-006-105 / casos21/22 / fix35 — re-adjudicación semántica sin consulta

Q-007/CT-006-32 no exige repetir roles en API `answer` ni etiquetas sin sufijo; requiere refs ROLE `ROL-APLICACION` con el ámbito TURNNO. La evidencia fix35 contiene conteos/flags, no los labels/codes exactos por ref, por lo que no se puede recalcular el comparador semántico. Casos21/22 permanecen **PARTIAL**. Retest mínimo propuesto para cada uno con booleanos/conteos solamente; no ejecutado. Evidencia: `evidence/TESTER-Chat68-cases21-22-fix35-semantic-readjudication-20261206.json`.

### TEST-006-106 / fix35 / Chat68 casos 21, 22 y 50

Dictamen por la misma candidata fix35 (`60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`):

| Caso | Expected resumido | Resultado Tester | Estado |
|---|---|---|---|
| 21 | Roles TURNNO, al menos dos refs `ROL-APLICACION`, filtro y Foundry=0 | Cuatro ROLE refs aprobadas y asociadas semánticamente a TURNNO; filtro visible; Foundry=0 | PASS focal |
| 22 | Cuatro refs con roles aprobados para TURNNO; Foundry=0 | Cuatro refs; cuatro flags de labels scoped a TURNNO; Foundry=0 | PASS focal |
| 50 | USER04 seleccionado, email-only/no-send, seis aplicaciones esperadas, conversationId y Foundry=0 | Setup canónico encontró USER; query final una vez, APPLICATION_USER, seis aplicaciones/nombres expected, email-only, no-send, conversationId y Foundry=0 | PASS focal |

Adjudicación: `evidence/TESTER-Chat68-cases21-22-50-fix35-adjudication-20261206.json`, SHA-256 `73E95E14B9951E5B988A8059B76740075A78D94C697AEF3B25D143DC2EEAF014`. La corrida cruda de caso50 tenía un error en el agregador Tester (`exactMatch=false` pese a todas las flags funcionales verdaderas); se corrigió el comparator sin repetir la consulta y la enmienda conserva source hashes. Los estados PARTIAL de TEST-006-102/105 quedan como históricos; TEST-006-106 acredita PASS focal únicamente en fix35. T072/T073 PASS siguen ligados a fix34. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-107 / Q023 T073 / fix35 — 2026-12-06

T073 independiente de Tester: **PASS 60/60** (30 pares de formulación) sobre paquete fix35 SHA `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`, manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. Angular DEV y Swagger disponibles, login/logout 200, 60 envíos HTTP200, Foundry=0, 30/30 pares equivalentes. Los comparadores Tester se corrigieron por adjudicación focal sin cambiar el producto; 07/11/19 confirman answer↔párrafo dedicado y 15/17 confirman dos grupos DOM App A/B con su hijo esperado. Evidencia focal y hashes en TEST_REPORT TEST-006-107; dictamen final `evidence/TESTER-Q023-T073-fix35-final-adjudication-20261206.json`, SHA `732B1DDB71A584ECB0DCEFCC2D2365AD3913A7DF7C883B8A3FC1A0CDE30EDAA0`. T072 30/30 sigue siendo resultado Development de fix35. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`; Chat68 global y T056/casos51/52 mantienen sus propios gates/bloqueos.

### TEST-006-108 / Chat68 casos 09 y 10 / fix35 — 2026-12-06

| Caso | Angular DEV | Dictamen |
|---|---|---|
| 09 | Homónimos: aclaración visible; dos refs USER esperadas, IDs opacos distintos y preservados; ficha/inserción email-only; selección no envía ni genera request; Foundry=0 | **PASS focal** |
| 10 | Formulación equivalente en conversación separada; mismas comprobaciones y conjunto de cuentas | **PASS focal** |

Candidata: paquete SHA `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`, manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. Evidencia, preflight, adjudicación y runner: véase TEST-006-108 en TEST_REPORT; no se trasladan PASS de fix34. Sin operaciones SQL/fixture/Load/Reset/Verify/DML. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
### TEST-006-109 / Chat68 casos 11–14, 36–38 y 47 / fix35 — 2026-12-06

| Caso/formulaciones | Dictamen fix35 | Resultado sintético observado |
|---|---|---|
| 11 F1/F2 | PASS / PASS | Cinco roles de App A/B, ELFARO, REVANNCHA y TURNNO, sin HINEBA; referencias ROLE con IDs distintos; Foundry=0; par equivalente. |
| 12 F1/F2 | PASS / PASS | Rol único de ELFARO, filtro conservado, referencia ROLE; Foundry=0; par equivalente. |
| 13 F1/F2 | PASS / PASS | Mismo resultado de 12 con formulación prefijada; Foundry=0; par equivalente. |
| 14 F1 | PASS | Un rol de REVANNCHA; Foundry=0. |
| 14 F2 | FAIL | `clarify`, cero refs ROLE y Foundry=1 frente al expected determinista; no equivalente a F1. |
| 36 F1/F2 | PASS / PASS | Cinco roles agrupados por aplicaciones sintéticas aprobadas; Foundry=0; par equivalente. |
| 37 F1/F2 | PASS / PASS | Mismo listado general; Foundry=0; par equivalente. |
| 38 F1/F2 | PASS / PASS | Mismo listado general; Foundry=0; par equivalente. |
| 47 F1 | FAIL | Pantalla TURNNO esperada y Foundry=0, pero falta la referencia estructurada ROLE esperada. |

Total: 12/15 formulaciones PASS, 3 FAIL. Evidencia saneada y hashes por artefacto en TEST_REPORT TEST-006-109. Los resultados anteriores de otras SHAs no se trasladan. Sin SQL/DML/Load/Reset/Verify ni cambios de fixture. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

#### Addendum offline TEST-006-109 — caso 14 F1 vs F2

El JSON original y sus **15 ejecuciones** permanecen inmutables. El agregado raw fue 12 PASS/3 FAIL porque la no equivalencia del par 14 marcó ambas filas FAIL. Al separar la aserción funcional de cada formulación: caso14-F1 **PASS focal**; caso14-F2 **FAIL** (clarify, sin ROLE, Foundry=1); el par 14 queda **FAIL/no equivalente**. Caso47 permanece **FAIL** (falta ref ROLE). Conteo individual corregido: 13/15 PASS, 2/15 FAIL; pares: seis PASS, par14 FAIL, más caso47 FAIL individual. Adjudicación suplementaria sin reejecución: `evidence/TESTER-Chat68-case14-fix35-adjudication-addendum-20261206.json`, SHA-256 `7152933D995259CBB9E4CE30731E10C47F3C686B2F71D1A2039B1B55C3AD4AAD`. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-110 — casos 14 y 47 — fix36

| Caso | Estado Tester sobre fix36 | Ejecutado | Bloqueo / siguiente acción |
|---|---|---:|---|
| 14 F1/F2 | BLOCKED | 0 consultas | CUA sólo ofreció Chrome perfil personal `vladimir`; no se usó. Habilitar una sesión Edge/QA aislada y luego verificar dos formulaciones equivalentes. |
| 47 F1 | BLOCKED | 0 consultas | Mismo bloqueo de navegador; en Angular comprobar la referencia ROLE en heading y SCREEN en item. |

Paquete rehasheado PASS: `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; manifest reportado por DEV: `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. Evidencia del bloqueo: `evidence/TESTER-Chat68-cases14-47-fix36-preflight-blocked-20261206.json`. No ejecutar consultas desde una sesión personal. QA global y cierre siguen NO.

Addendum TEST-006-110: reanudación bloqueada. CUA de Tester sigue sin proveedor IAB; sólo aparece Chrome perfil `vladimir`. No se interactuó con Chrome ni se enviaron consultas. Mantener casos14/47 BLOCKED hasta exponer una sesión IAB aislada con identidad QA verificable. Evidencia: `evidence/TESTER-Chat68-case14-47-fix36-iab-resumption-20261206.json`.

### TEST-006-111 / Chat68 casos 14 y 47 / fix36 — 2026-12-06

Candidata de paquete SHA-256 `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; manifest informado `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`.

| Caso | Angular DEV / expected | Foundry | Dictamen |
|---|---|---:|---|
| 14 F1 | ROLE_USER; usuario y REVANNCHA conservados; una ref ROLE; mismo conjunto esperado | 0 | PASS focal |
| 14 F2 | ROLE_USER; usuario y REVANNCHA conservados; una ref ROLE; equivalente a F1 | 0 | PASS focal |
| 47 F1 | ROLE bajo `selectableContent.groups[].heading`; SCREEN bajo `.groups[].items`; tipos correctos e IDs opacos distintos/preservados | 0 | PASS focal |

Para F1 se hizo una repetición de medición después de la observación visual inicial, únicamente para capturar el contador de llamadas; F2 no se repitió. TEST-006-110 conserva como histórico el bloqueo previo de navegador, ahora resuelto por autorización PO y ejecución desde la pestaña Faro existente. Evidencia saneada `evidence/TESTER-Chat68-cases14-47-fix36-adjudication-20261206.json`. No se trasladan PASS de fix35 ni de otras candidatas. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Q023 / T073 / fix36 — TEST-006-112 — 2026-12-06
Paquete SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; manifest `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. Angular DEV: 60 envíos matriz + 10 suplementarios focales por comparator; resultado adjudicado 60/60 PASS, 30/30 pares equivalentes, Foundry=0/60. El raw 22/38 permanece intacto y queda explicado por defectos del comparador; no se cuenta como dictamen funcional. Evidencia: `evidence/TESTER-Q023-T073-fix36-adjudication-20261206.json`; QA global permanece NO.

| Caso | F1 | F2 | Relación/expectativa validada | Foundry |
|---|---|---|---|---:|
| Q023-01 | PASS | PASS | Company→applications | 0 |
| Q023-02 | PASS | PASS | Application→companies | 0 |
| Q023-03 | PASS | PASS | Application→screens | 0 |
| Q023-04 | PASS | PASS | Screen→application | 0 |
| Q023-05 | PASS | PASS | Application→roles | 0 |
| Q023-06 | PASS | PASS | Role→application con filtro explícito | 0 |
| Q023-07 | PASS | PASS | Application→users; refs email-only; answer bloque dedicado | 0 |
| Q023-08 | PASS | PASS | User→applications; set esperado | 0 |
| Q023-09 | PASS | PASS | Screen→roles | 0 |
| Q023-10 | PASS | PASS | Role→screens | 0 |
| Q023-11 | PASS | PASS | Role→users; answer bloque dedicado | 0 |
| Q023-12 | PASS | PASS | User→roles con filtros | 0 |
| Q023-13 | PASS | PASS | User→devices | 0 |
| Q023-14 | PASS | PASS | Screen→companies vía aplicación | 0 |
| Q023-15 | PASS | PASS | Company→screens agrupadas por App A/B; hijo correcto visible | 0 |
| Q023-16 | PASS | PASS | Role→companies vía aplicación | 0 |
| Q023-17 | PASS | PASS | Company→roles agrupados por App A/B; hijo correcto visible | 0 |
| Q023-18 | PASS | PASS | User→pantallas visibles; app explícita | 0 |
| Q023-19 | PASS | PASS | Screen→usuarios visibles; email-only y answer dedicado | 0 |
| Q023-20 | PASS | PASS | Explica que no existe relación User→Company | 0 |
| Q023-21 | PASS | PASS | Explica límite de membresía Company→User | 0 |
| Q023-22 | PASS | PASS | Explica límite Company→Device | 0 |
| Q023-23 | PASS | PASS | Explica límite Device→Company | 0 |
| Q023-24 | PASS | PASS | Explica límite Device→User / sin ID aprobado | 0 |
| Q023-25 | PASS | PASS | Explica límite Device→Application | 0 |
| Q023-26 | PASS | PASS | Explica límite Application→Device | 0 |
| Q023-27 | PASS | PASS | Explica límite Device→Screen | 0 |
| Q023-28 | PASS | PASS | Explica límite Screen→Device | 0 |
| Q023-29 | PASS | PASS | Explica límite Device→Role | 0 |
| Q023-30 | PASS | PASS | Explica límite Role→Device | 0 |

QA T073 PASS sólo fix36; T072 Development 30/30 fix36. No equivale al gate global de SPEC006 ni a cierre. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-113 — Chat68 autorizado en fix36 — 2026-12-06 · America/Mexico_City

Candidata fijada: paquete AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE; manifest sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6. Preflight propio PASS (Angular login 200, Swagger 200, proxy chat anónimo 401, login/logout QA 200); perfil temporal aislado retirado. Tanda secuencial de 38 casos, cada uno HTTP 200 y Foundry=0: **30 PASS, 1 FAIL, 5 PARTIAL, 2 BLOCKED**. PASS: 09, 10, 11, 12, 13, 15, 21, 22, 25, 26, 27, 34, 35, 36, 37, 38, 39, 40, 41, 43, 44, 45, 46, 48, 49, 50, 53, 54, 63, 64. FAIL: 56. PARTIAL: 03, 55, 57, 59, 61. BLOCKED: 17, 58. Causas/expected por ID, interacciones, evidencia y hashes están en TEST-006-113 de TEST_REPORT.md y la adjudicación saneada evidence/TESTER-Chat68-fix36-approved-cases-adjudication-20261206.json. La ejecución se limitó a datos sintéticos; sin SQL, DML, fixture, Load, Reset, Verify ni cambios de producto. No transferir resultados de fix32/fix34/fix35. T056/caso51 pausados por PO y caso52 dependiente; QA_PASSED=NO, READY_TO_CLOSE=NO.

### TEST-006-114 — Re-adjudicación de cinco PARTIAL en fix36 — 2026-12-06

Revisión offline de la evidencia existente, sin consultas nuevas: los subchecks acreditados de 03/55/57/59/61 quedan registrados, pero los cinco estados siguen **PARTIAL**. Para 03 y 57 falta igualdad de `answer` con el primer párrafo dedicado (el raw compara con la burbuja completa); para 55 falta asociar correo esperado con cada referencia y validar selección email-only/no-send; para 59 y 61 falta el prompt de continuación aprobado, filtro de compañía vinculado por booleano y referencias APPLICATION exactas. Handoff y faltantes por caso en TEST_REPORT, Addendum TEST-006-114; adjudicación `evidence/TESTER-Chat68-fix36-partial-readjudication-20261206.json` SHA `6B1BEDB3CDFC0C1FFB8B1CE2148201641FB78696F81ED60FF64429FCA3E8C5B8`. No se cambian dictámenes ni candidata; QA global y cierre NO.

### Adenda TEST-006-118 — focales Chat68 fix36 — 2026-12-06

| Caso | Estado focal fix36 | Observación |
|---:|---|---|
| 03 | PARTIAL | Answer/dedicado y Foundry=0 pasan; discrepancia entre señales de selección de runner y evidencia aceptada previa. |
| 55 | PARTIAL | Referencias/correos esperados e IDs distintos pasan; tarjeta/inserción email-only no pasa en runner focal y el selector estándar quedó bloqueado por error del runner. |
| 57 | PARTIAL | Answer/dedicado y Foundry=0 pasan; señal de selección discrepa con evidencia aceptada previa. |
| 59 | PASS | Compañía/filtro preservados, seguimiento aprobado y set App A/App B exacto; Foundry=0. |
| 61 | PASS | «Todas» en contexto seleccionado, filtro y set App A/App B exactos; Foundry=0. |
| 56 | PASS | SCREEN visible esperado, una referencia tipada, filtro REVANNCHA, no-envío y Foundry=0. |

Adjudicación: `evidence/TESTER-Chat68-fix36-focal-adjudication-20261206.json`. Los dictámenes históricos siguen vinculados a sus respectivas candidatas. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Adenda TEST-006-119 — conciliación Q-011 fix36 — 2026-12-06

| Caso | Estado focal fix36 | Resultado adicional |
|---:|---|---|
| 03 | PASS | Answer y párrafo dedicado coinciden; se conserva evidencia estándar same-SHA de ficha/inserción email-only, ID, no-send, Foundry=0. |
| 55 | PASS | Selector estándar corregido: USER01/USER02 por email, tarjetas/inserciones exactas, IDs preservados, no-send, Foundry=0. |
| 57 | PASS | Answer y párrafo dedicado coinciden; evidencia estándar same-SHA de dos usuarios email-only, IDs, no-send, Foundry=0. |

Detalle y hashes: `evidence/TESTER-Chat68-fix36-selector-reconciliation-20261206.json`. Los registros anteriores permanecen inmutables; QA_PASSED=NO y READY_TO_CLOSE=NO.

### Adenda TEST-006-120 — casos 08/58/04 — fix36

| Caso | Estado | Criterio/evidencia |
|---:|---|---|
| 08 | PASS focal | Pide correo/email, mantiene aclaración, cero resultados/refs USER/SCREEN, Foundry=0. |
| 58 | FAIL focal | Guarda de identidad pasa; follow-up envía y vuelve como APPLICATION_ROLE en vez de ROLE_USER. |
| 04 | BLOCKED | Falta conversación case03 y USER seleccionado en la misma sesión; la consulta no se envió. |

Fuente: `evidence/TESTER-Chat68-fix36-case08-58-04-adjudication-20261206.json`. QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-T066 — avance independiente fix36 — 2026-12-06

Se cotejaron 329 observaciones existentes. Los 13 focales pasan con Foundry=0. Exact-set no acreditado: globals COMPANY/APP/SCREEN/ROLE/DEVICE quedan PARTIAL; USER global formas 1–10 devuelve 60 elementos sin marcador sintético y queda BLOCKED antes de formas 11–17; nueve operaciones relacionales pasan en harness pero quedan PARTIAL por falta de exactMatch; ROLE_USER LTR/APPLICATION_USER LTR PARTIAL por marker username heredado; USER_DEVICE RTL BLOCKED por discrepancia de alcance Q022/Q023; USER_VISIBLE_SCREENS LTR PARTIAL por filtros no cotejables en raw. Evidencia evidence/TESTER-Q022-T066-fix36-progress-adjudication-20261206.json SHA-256 5B9672F355086FA1911CB4168D20DFEF898B9A053F21500C301B554C26D15E2D. T066 no pasa completo; QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-121 — caso58 Angular fix37 — 2026-12-06

PASS focal. Fuente activa traída por runbook coincide con el paquete fix37 en 127/127 archivos; Angular DEV autentica y el caso devuelve ROLE_USER con usuario/App A preservados, Admin esperado, una solicitud final y Foundry=0. El falso exactMatch=false de raw proviene de campos de agregación del harness; re-adjudicado desde booleanos capturados, sin repetir consulta. Evidencia adjudicación evidence/TESTER-Chat68-case58-fix37-angular-adjudication-20261206.json SHA C75D679471DAF3B06020122D67C465956D4851CA406BE5854B4404283AF9BCD7. QA global NO; cierre NO.
### Addendum — caso58 fix37: conciliación de los flags del harness

Las falsedades user04FilterPreserved/draftContainsSyntheticUser/selectedUserAndAppWithoutSend corresponden a campos que la rama especial de caso58 no llena. Sus equivalentes pasan en case58Precondition: USER/ID/email-only/no-send, correo y App A en el borrador. El follow-up devuelve ROLE_USER con un Admin en App A, sin App B y Foundry=0. Dictamen PASS focal por adjudicación offline del raw; no hubo consulta nueva. Evidencia evidence/TESTER-Chat68-case58-fix37-offline-addendum-20261206.json SHA FA71299A6D1F3FDE4D0BB16C7AE7D1849DE634A63BF5EC0FCE78F1651BA488ED. QA global NO.

## T056 — TEST-006-122 — fix38 — Angular DEV

| Criterio | Dictamen/evidencia |
|---|---|
| Candidata activa | PASS focal: paquete `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`, manifest `sha256:be9a3a8a72340ee8f45e1b0a3ff704b15e772f8bcf45db3fe84a43072fe37c0b`; Estado/Traer, 127/127 archivos iguales. |
| Angular→API/preflight | PASS: Angular 200; Swagger 200/ruta; login/logout QA 200. |
| Respuesta visible no genérica/segura | PASS focal: un mensaje asistente, 53 caracteres, respuesta esperada, acotada, sin controles ni resultados visibles. No se conservó el texto. |
| Branch API de misma candidata | Development smoke PASS: Foundry=1, v5, `reintentar`, `ACCEPTED`, ROLE_USER, cero grupos/ítems y safety checks. Evidencia API por separado; no acredita headers de esta llamada Angular. |
| Correlación por solicitud Angular | PARTIAL: no se capturaron headers/answer hash ni filtro posterior a reformulación; no reintentar. |
| Dictamen focal | **PARTIAL**; QA global permanece NO. Evidencia `TESTER-Q020-T056-fix38-angular-20261206.json` SHA `1E6AE0BA5E6E7D99F6E6CB9027EEC15CA101D263A23E3A582477F4D4230856F8`. |

Preflight de fuentes: `evidence/TESTER-fix38-active-source-preflight-20261206.tar.gz` SHA `2F8A99EBB662BADD24ED6ACB7135D19840A07C39BA445D602AE74939110D2642`; Developer smoke `evidence/DEV-Q020-T056-fix38-api-smoke-20261206.json` SHA `0C4085C9E9CB0FE7374748799548FE330A48971EB7D1436788EAFC045E622998`. `READY_TO_CLOSE=NO`.

### TEST-006-123 — Chat68 01/02 — fix38 — 2026-12-06

| Caso | Candidata fix38 | Resultado/evidencia Angular | HTTP / Foundry | Dictamen Tester |
|---:|---|---|---|---|
| 01 | `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E` | Identidad sintética esperada y set exacto 6/6; 1 USER + 6 APPLICATION refs; selección USER email-only y sin mensaje adicional. | No observado en UI. | PARTIAL |
| 02 | `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E` | Misma comprobación sobre la formulación alternativa, en conversación separada; identidad y set 6/6; referencias 1+6; selección USER email-only sin mensaje adicional. | No observado en UI. | PARTIAL |

Evidencia booleana `evidence/TESTER-Chat68-cases01-02-fix38-angular-20261206.json`, SHA-256 `5AD0EBCB7CA14EF4C18DE60045C0E51A124A417DC0F3BCA24ABC7DE5D8E67839`. Sin raw/PII. Se conserva el contenido como PASS focal, pero los casos completos quedan PARTIAL por falta de status HTTP/contador Foundry por solicitud. QA_PASSED=NO; READY_TO_CLOSE=NO.

### Revisión de disponibilidad Tester — 2026-12-06

La tanda TEST-006-123 de casos01/02 está completa: ambos PARTIAL globales en fix38 pese al PASS focal de contenido/selección; faltan status HTTP, X-Faro-Agent-Calls y conteo de solicitudes. No se repite por defecto. No quedan filas Tester ejecutables adicionales: caso04 requiere contexto sintético previo; casos51/52/60 dependen de una referencia DEVICE sintética seleccionable y QA independiente de 51; caso62 requiere contexto/expected. T056 no se repite en fix38. T066 queda en espera de expected/decisiones PO; T072/T073 PASS son de fix36 y caso58 PASS focal de fix37. Estados por SHA conservados. QA global NO; READY_TO_CLOSE NO.
### TEST-006-124 — suplemento HTTP/Foundry casos 01/02 — fix38

| Caso | Candidata | Telemetría propia en Angular/DEV | Funcionalidad y referencias | Dictamen focal |
|---:|---|---|---|---|
| 01 | fix38 `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E` | POST chat HTTP 200; `X-Faro-Agent-Calls=0`; 1 solicitud chat, 2 solicitudes Fetch/XHR (chat + list refresh). | TEST-006-123 misma SHA acredita expected 6/6, refs USER + 6 APPLICATION, selección email-only/no-send. | PASS |
| 02 | fix38 `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E` | POST chat HTTP 200; `X-Faro-Agent-Calls=0`; 1 solicitud chat, 2 solicitudes Fetch/XHR (chat + list refresh). | TEST-006-123 misma SHA acredita la segunda formulación, expected 6/6, refs USER + 6 APPLICATION, selección email-only/no-send. | PASS |

Evidencia saneada: `evidence/TESTER-Chat68-cases01-02-fix38-network-supplement-20261206.json`, SHA-256 `4D79BA5BA6E1EAB25BAA21A8645CF3B19B5BAE08F24D56259A3469CAD74C9517`. Para caso02 se excluye de los conteos un envío previo sin captura Network; las cifras arriba son solo de la captura limpia. No se conserva raw/HAR, cuerpos ni credenciales. Esta adjudicación focal no cambia `QA_PASSED=NO` ni `READY_TO_CLOSE=NO`.
### Tester — TEST-006-125 — Chat68 caso04, disponibilidad de conversación — 2026-12-06

| Caso | Dictamen | Resultado y requisito faltante |
|---|---|---|
| Chat68 04 | BLOCKED | El historial de Faro no mostró coincidencias para «Carlos Delgado». No está disponible la conversación original del caso03 ni su selección USER sintética; tampoco se puede confirmar desde ese contexto el filtro/entidad esperado. No se envió «Delgado.» y no se reabrió/repitió 03. Reanudar solo si se recupera la misma conversación con selección y contexto intactos. |

Evidencia: `evidence/TESTER-Chat68-case04-availability-20261206.json`. No se consultó el chat ni se usaron datos/SQL/Foundry. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-126 — Chat68 caso04 en conversación nueva — fix38

| Caso | Candidata | Dictamen | Resultado / faltante |
|---|---|---|---|
| 04 | fix38 `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E` | BLOCKED | Preparación devolvió usuario sintético Carlos Delgado y filtro REVANNCHA. La acción de seleccionar USER dejó el borrador vacío; selección no confirmada. No se envió «Delgado.». Falta demostrar la selección USER aplicada antes del seguimiento. Caso03 conserva su PASS histórico. |

Evidencia saneada: `evidence/TESTER-Chat68-case04-new-conversation-20261206.json`. Status HTTP y Foundry no observados para esta preparación; no se infieren. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
| Chat68-04 | FAIL focal — fix38 declarado, ejecución continua | Consulta de preparación mostró REVANNCHA; referencia USER seleccionada con control de inserción, borrador vacío; `Delgado.` enviado una vez sin cambiar de conversación. La respuesta fue una aclaración genérica, sin REVANNCHA y sin acotar el seguimiento. La conversación no caducó. HTTP/Foundry no observados; runtime/SHA no revalidado. Evidencia TEST-006-127. PASS de caso03 intacto. |

### TEST-006-128 — Caso04 fix39, intento de preparación

| Caso | Candidata declarada | Observado | HTTP / Foundry | Dictamen |
|---|---|---|---|---|
| Chat68-04 | fix39 paquete `06D3ACE2049C84678A522B94B78DFE59714C013FAFE251F653B912F741291D5E`; manifest `sha256:89eebcf128530109d5c0d4c858b35eab249d52432a85f362536b2ab96680cf5d` | Una conversación nueva y una preparación con REVANNCHA; sin USER ref, respuesta visible de cero registros. No se envió el seguimiento ni hubo reintento. El wording/expected de preparación no estaba confirmado. | No observados. | **BLOCKED_NOT_ADJUDICABLE**; falta confirmación PO del wording/expected. Caso03 PASS histórico intacto. |

Preflight propio: Angular cargó; Swagger DEV respondió; solicitud anónima de solo lectura a `/api/RAG-MarVirtual/conversations/list` devolvió 401. La identidad exacta del runtime no fue rehasheada por Tester. Sin SQL/DML/fixtures ni segunda consulta. Evidencia `evidence/TESTER-Chat68-case04-fix39-preparation-attempt-20261206.json`.
### TEST-006-129 — Chat68 caso04, preparación aprobada fix39

| Caso | Candidata | Estado | Siguiente paso | Evidencia |
|---|---|---|---|---|
| 04 — preparación aprobada | fix39 paquete `06D3ACE2049C84678A522B94B78DFE59714C013FAFE251F653B912F741291D5E` | **BLOCKED** | La preparación exacta se envió una vez; la respuesta no mostró USER sintético ni filtro y dijo que no encontró registros. No enviar «Delgado.» hasta que una preparación válida presente la referencia USER esperada y REVANNCHA. | Runtime verificado por pull: 127/127 archivos coinciden con el paquete; pull SHA `B1D2CDE06993D0FECD25ABEA624B69B0FB8F9D65704A43011D0140FADF28C745`; manifest declarado `sha256:89eebcf128530109d5c0d4c858b35eab249d52432a85f362536b2ab96680cf5d`. HTTP/Foundry/request count NO_DISPONIBLE; no inferidos. Caso03 PASS intacto. |

Evidencia `evidence/TESTER-Chat68-case04-fix39-approved-preparation-20261206.json`. TEST-006-128 se conserva como intento no adjudicable con wording distinto; no se repitió. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
### TEST-006-130 — Chat68 caso04 fix40

| Caso | Candidata SHA | Dictamen | Evidencia / faltante |
|---|---|---|---|
| 04 preparación | fix40 B7771B63BE77A732677F15A8CC03389CBA1ABC7EB240E12094B265333C2FC7EA | FAIL focal | Una respuesta ambigua incluyó la referencia sintética esperada junto con otra opción fuera del expected; REVANNCHA no quedó confirmado como contexto. No seleccionar ni enviar seguimiento. |
| 04 seguimiento Delgado. | misma fix40 | BLOCKED por precondición | No enviado; falta preparación con USER sintético único y filtro/contexto confirmado. |

Evidencia booleana evidence/TESTER-Chat68-case04-fix40-20261206.json. HTTP, X-Faro-Agent-Calls y conteo de requests: NO_DISPONIBLE porque Network se abrió después de la única solicitud; no repetirla. Caso03 PASS histórico intacto. QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-131 — Chat68 caso04 — fix41

| Caso | Candidata | Resultado | Evidencia |
|---|---|---|---|
| 04 preparación | fix41 `E861233FAD6917F7AE5E61053BA3C71A0BF1BB367E25CE2E88D5A448F56940CD` | FAIL focal: dos opciones USER, una fuera del expected; REVANNCHA no confirmado visualmente. HTTP 200, `X-Faro-Agent-Calls=0`, 1 POST chat, 2 Fetch/XHR totales incluyendo refresh; sin retry. | TEST-006-131, paquete/manifest/controlador y pull 127/127 en JSON saneado. |
| 04 seguimiento | misma fix41 | BLOCKED por falta de preparación única/contexto; no seleccionó USER y no envió `Delgado.` | No se ejecutó follow-up ni se repitió la consulta. |

Evidencia `evidence/TESTER-Chat68-case04-fix41-20261206.json`, SHA-256 `AED06C156445322863D5E35AC273644BD215E47A1965FB45E16525B3BE9C86A7`. El PASS del caso03 no cambia. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-132 — Chat68 caso04 — fix42

| Caso | Candidata | Resultado | Evidencia |
|---|---|---|---|
| 04 preparación | fix42 `5D5D16C6F65D7FE666CD24409E082EB478A521E3997A4DBAD6DE75CDDDFF4E35` | FAIL focal: dos opciones USER, una adicional fuera del expected; `REVANNCHA` no confirmado en contexto. HTTP 200, `X-Faro-Agent-Calls=0`, 1 POST chat, 2 Fetch/XHR totales incluyendo refresh; sin retry. | TEST-006-132; paquete, manifest/controlador y pull 127/127 consignados en JSON saneado. |
| 04 seguimiento | misma fix42 | BLOCKED por precondición; no se seleccionó USER ni se envió `Delgado.` | No repetir preparación ni enviar seguimiento mientras falte selección única y contexto. |

Evidencia `evidence/TESTER-Chat68-case04-fix42-20261206.json`, SHA-256 `298C6FA95526E89E7156FDF78311AB70F264EE4AF1E1BBCFED844D0DDF773441`. Caso03 PASS intacto; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-133 — Chat68 caso04 fix43

| Caso | Candidata | Dictamen | Resultado/evidencia |
|---|---|---|---|
| 04 preparación | fix43 `B65CB3000F9486C6779F6C0C3FA17C3E4AFE8589D6EF82F6C93D44ACC8D9A481` | **FAIL focal** | Una solicitud HTTP 200; `X-Faro-Agent-Calls=0`; Network 1 POST chat / 2 Fetch-XHR totales, sin retry. Aparecieron dos opciones USER, una adicional fuera del expected; REVANNCHA no fue visible/confirmable. |
| 04 seguimiento Delgado. | misma fix43 | **BLOCKED por precondición** | No se seleccionó ninguna opción y no se envió el seguimiento. |

Evidencia independiente saneada: `evidence/TESTER-Chat68-case04-fix43-20261206.json`, SHA `01D1B535AE232B66C94ABFE22933CC738B4E861B31FFF802DC3A66DC287D8917`. Paquete/manifest/controlador y pull 127/127 constan en el JSON. TEST-006-130/131/132 se conservan ligados a sus SHA; caso03 PASS intacto. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-134 — Chat68 caso04 fix44

| Caso | Candidata | Dictamen | Resultado/evidencia |
|---|---|---|---|
| 04 preparación y seguimiento | fix44 8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D | **BLOCKED antes de ejecutar** | Sin consultas Tester: IAB no disponible y único Chrome en perfil personal ladimir, no permitido para esta prueba. Sin login, chat nuevo ni mensajes. HTTP/Foundry/request count NO_OBSERVADO. Smoke API Development PASS no sustituye QA. |

Evidencia saneada vidence/TESTER-Chat68-case04-fix44-20261206.json, SHA $sha. Requisito para reanudar: sesión QA aislada Edge/IAB controlable por CUA, sin sesión/cookies personales. TEST-006-130/131/132/133 y caso03 PASS quedan intactos; QA global y cierre continúan NO.

### TEST-006-135 — Chat68 caso04 fix44, pestaña nueva

| Caso | Candidata | Dictamen | Resultado/evidencia |
|---|---|---|---|
| 04 preparación y seguimiento | fix44 8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D | **BLOCKED antes de ejecutar** | Pestaña nueva abierta en Faro DEV. Estado de chat vacío/login QA no confirmable sin revisar conversaciones previas; IAB no visible en runtime Tester y único Chrome es perfil ladimir. Cero consultas Tester; HTTP/Foundry NO_OBSERVADO. |

Evidencia vidence/TESTER-Chat68-case04-fix44-newtab-preflight-20261206.json, SHA $sha. Reanudar solo con pestaña IAB accesible o perfil QA aislado. Test-130…134 y caso03 PASS intactos.

### TEST-006-136 — Chat68 caso04 fix44, pestaña nueva sin sesión QA

| Caso | Candidata | Dictamen | Resultado/evidencia |
|---|---|---|---|
| 04 preparación y seguimiento | fix44 8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D | **BLOCKED antes de ejecutar** | Pestaña nueva redirige a /login; sesión QA no autenticada; control nuevo chat=0; conversaciones previas no leídas; solicitudes=0; HTTP/Foundry no observados. | vidence/TESTER-Chat68-case04-fix44-newtab-login-block-20261206.json, SHA-256 $sha. |

Requisito para reanudar: superficie QA aislada/controlable, autenticada por mecanismo autorizado y con chat vacío iniciable. No es FAIL funcional. TEST-006-134 y caso03 PASS históricos permanecen intactos.
### TEST-006-137 — Chat68 caso04 fix44, preflight del tab actual

| Caso | Candidata | Dictamen | Resultado/evidencia |
|---|---|---|---|
| 04 preparación y seguimiento | fix44 8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D | **BLOCKED antes de ejecutar** | Faro DEV y composer visibles; control de chat nuevo 0; identidad QA y chat vacío no acreditados sin leer conversación previa. Consultas=0; HTTP/Foundry no observados. |

Evidencia saneada: vidence/TESTER-Chat68-case04-fix44-current-tab-preflight-20261206.json, SHA-256 $sha. Reanudar solo con sesión QA identificable y chat DEV nuevo/vacío disponible.
### TEST-006-138 — Chat68 caso04 fix44, preparación observada

| Caso | Candidata | Dictamen | Resultado/evidencia |
|---|---|---|---|
| 04 preparación | fix44 declarada (8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D), no verificada en esta sesión | **Subresultado observado; overall BLOCKED antes de selección/seguimiento** | REVANNCHA visible; USER sintético esperado presente email-only; 2 refs USER total; la otra ref no verificada como sintética; selección=false; seguimiento=false; HTTP/Foundry no observados. Runtime IAB no disponible. |

Evidencia saneada vidence/TESTER-Chat68-case04-fix44-preparation-only-20261206.json, SHA-256 $sha. La preparación no es FAIL funcional y no demuestra el caso04 completo.
### TEST-006-139 — Chat68 casos16–17 — @browser — 2026-12-07

Consultas observadas: caso16 devolvió una tarjeta User de TPRefacciones; caso17 con ambas grafías de ELFARO devolvió cero registros. Los casos permanecen **BLOCKED para adjudicación funcional** porque el navegador apunta al runtime compartido y no se acreditaron las dos filas sintéticas ni SHA/manifest de una candidata para estos casos. Status HTTP y X-Faro-Agent-Calls no observados. No sumar como PASS ni como FAIL de producto; para retestar, exigir runtime API/Angular aislado con los dos roles y candidato identificado. Evidencia `TESTER-Chat68-cases16-17-browser-20261207.json`.

### TEST-006-139 — Chat68 casos19/20, cotejo offline T066 fix36

| Caso | Candidata | Dictamen | Qué falta |
|---|---|---|---|
| 19 | fix36 AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE | **BLOCKED** | Raw no conserva miembros ni clave HMAC; requiere comparación xactSetMatches del set PO en memoria, con filtros/status/Foundry. |
| 20 | fix36 AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE | **BLOCKED** | Raw no conserva miembros ni clave HMAC; requiere xactSetMatches para los roles de HINEBA y condición sin asignaciones, con filtros/status/Foundry. |

Evidencia: vidence/TESTER-Chat68-cases19-20-T066-fix36-offline-20261207.json, SHA-256 $sha. No se repitió T066 ni se inspeccionaron filas.
### COORD-006-242 — Chat68 caso52, aceptación manual PO — 2026-12-07

El PO reporta la respuesta visible Q023-24 exacta y ordena cerrar el defecto del caso52 por aceptación manual. Se conserva `PARTIAL` como estado de QA; no es PASS independiente de Tester y no acredita status HTTP/SQL/Foundry ni correlación request↔SHA. Evidencia `evidence/COORD-Chat68-case52-PO-manual-acceptance-20261207.json`, SHA-256 `DF22597EE6B1BAC81395DD21B46346518DCB76EE17A98EE25918C5D213DADD7E`. El dictamen Tester histórico queda intacto.

### COORD-006-243 — Chat68 caso60, exclusión de alcance de esta fase — 2026-12-07

Por decisión explícita del PO, seguimiento «Dispositivos» sobre registro seleccionado: `FUERA DE ALCANCE POR DECISIÓN DEL PO — no ejecutado, no PASS, no bloqueante para el cierre de esta fase`. No se programa retest. La clasificación es una excepción de alcance, no un resultado QA. La decisión no elimina SC-024/T051 globalmente. Evidencia `evidence/COORD-Chat68-case60-PO-out-of-scope-20261207.json`, SHA-256 `6739AB5FA56CF50182FBF1D6EEF46C4D407A3927F04C8834F062799DDC3FA034`.
### TEST-006-140 — Chat68 caso62 fix62 — 2026-12-07

| Caso | Candidata declarada | Dictamen | Resultado / falta |
|---|---|---|---|
| 62 | fix62 $(System.Collections.Specialized.OrderedDictionary.candidatoDeclaradoDevelopment) | **BLOCKED antes de ejecutar** | IAB redirigió a /login; sesión QA no disponible; consultas=0, HTTP/Foundry no observados. Falta sesión QA autorizada con conversación vacía y versión observable. No es FAIL funcional. |

Evidencia: vidence/TESTER-Chat68-case62-fix62-iab-login-block-20261207.json, SHA-256 $sha. No se usó Chrome personal, credenciales ni SQL; datos/fixture sin cambios.


### T079 — Observaciones exploratorias; identidad DEV no verificada — 2026-12-07

| Entidad | Consultas observadas | Observación | Estado QA atribuible a SHA |
|---|---:|---|---|
| Compañías | 22 | Conteo 2 y marcador sintético; no exact-set por frase | BLOCKED |
| Aplicaciones | 22 | Dos referencias sintéticas esperadas visibles | BLOCKED |
| Pantallas | 22 | Referencia sintética esperada visible | BLOCKED |
| Roles | 22 | Referencia sintética esperada visible | BLOCKED |
| Usuarios | 22 | Dos referencias sintéticas esperadas visibles | BLOCKED |
| Dispositivos | 22 | Registro TEST/SPEC006QA visible; selección no probada | BLOCKED |
| TURNNO | 3 | Mismo resultado visible, pantalla sintética con referencia; exact-set no independiente | BLOCKED |
| Erratas Usuario | 2 | Rechazo seguro visible; búsqueda no se ejecutó | BLOCKED |
| Direct ROLE | 2 | Sin filtro pidió aclaración; filtro App A dio resultado sintético | BLOCKED |

**Gate formal:** no hay PASS/FAIL candidato-bound. CURRENT_TASK marca runtime activo NO VERIFICADO después de timeout de rollback y ordena esperar identidad/source pull antes de QA. Las 132 observaciones no sustituyen el retest. Status HTTP y Foundry no observables en UI. Evidencia exploratoria: evidence/TESTER-T079-six-entities-synonyms-fix-c633-20261207.json, SHA-256 D82B56066DD905BEA1384CDE0ADF93757D25240BC346FA616450CAADD717F1C3. QA_PASSED=NO; READY_TO_CLOSE=NO.


### TESTER-Q022/T066 — conciliación offline y preparación T078/T079 — 2026-12-07 · America/Mexico_City

**Sin nuevas consultas:** concilié los artefactos T066/Q022 existentes, correspondientes a **329 observaciones históricas** de Tester en la candidata fix36 (`AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`). En este turno ejecuté **0 consultas**. Los JSON declaran `rawPromptsOrAnswersOrRowsStored=false`, `hmacKeyStored=false`; no contienen miembros, textos/prompt recuperables, valores efectivos de filtro ni `exactSetMatches`. `hiddenFilterKeys=[]` no demuestra un filtro concreto. Los status disponibles son 200 y Foundry=0 en los lotes revisados, pero eso no prueba exactitud de contenido. HMAC idéntico entre formulaciones solo permite comparar igualdad de outputs codificados; no revela miembros.

| Alcance T066 | Expected sintético aprobado | Evidencia que sí guarda el raw | Dictamen exact-set |
|---|---|---|---|
| Global COMPANY | Catálogo exacto de companies del fixture autorizado, sin contexto/filtro | 17 formas: output COMPANY, count 5, marcador; HTTP 200/Foundry 0. El runner esperaba `COMPANY_APPLICATION`, distinto al intent `COMPANY`. | **PARTIAL**; conserva la discrepancia del asertor, sin declarar defecto del producto. |
| Global APPLICATION | Catálogo exacto de aplicaciones autorizadas, sin filtros | 17 formas: intent `COMPANY_APPLICATION`, output APPLICATION, count 11, marcadores App A/B, HTTP 200/Foundry 0. | **PARTIAL**; el marcador y count no prueban lista ni intent global exactos. |
| Global SCREEN | Catálogo exacto de pantallas autorizadas | 17 formas: `APPLICATION_SCREEN`, SCREEN count 27, marcadores, HTTP 200/Foundry 0. | **PARTIAL**; sin miembros/exclusividad. |
| Global ROLE | Roles definidos del catálogo autorizado; sin sustituir por asignaciones de usuarios | 17 formas: `ROLE_DESCRIPTION`, ROLE count 23, marcador, HTTP 200/Foundry 0. | **PARTIAL**; no hay roles/IDs/descripciones ni exact set. |
| Global USER | Solo usuarios sintéticos del fixture autorizado | Formas 01–10 devolvieron count 60 y `expectedMarkerVisible=false`; 11–17 no ejecutadas; HTTP 200/Foundry 0. | **BLOCKED** por alcance/datos no probados. No repetir listado global ni consultar filas. |
| Global DEVICE | Exact set de registros del fixture autorizado | 17 formas: DEVICE count 97 y marcador presente, HTTP 200/Foundry 0. | **PARTIAL**; presencia del marcador no prueba que el resto sea fixture o que no haya extras. |
| COMPANY_APPLICATION LTR / RTL | Apps del company anchor / companies del app anchor; `CompanyQuery` / `ApplicationQuery` | 17 por dirección, output types y count estables, Foundry 0, hashes comparables. | **PARTIAL**: no miembros ni valores de filtro. |
| APPLICATION_SCREEN LTR / RTL | Screens de aplicación / apps de pantalla; `ApplicationQuery` / `SubjectQuery` screen | 17 por dirección; una pantalla o aplicación según sentido, Foundry 0. | **PARTIAL**: sin identidad exacta del miembro o filtro. |
| SCREEN_ROLE LTR / RTL | Roles de pantalla (app cuando aplica) / pantallas de rol | 17 por dirección, count 1, marcador App A, Foundry 0. | **PARTIAL**: exact set/filtros no recuperables. |
| ROLE_USER LTR / RTL | Usuarios por rol + filtro app / roles por usuario + app | LTR count1 pero marcador esperado=false y raw FAIL; RTL ROLE count1 con marker App A. Foundry 0. | **PARTIAL con anomalía LTR preservada**; raw no permite saber el miembro ni la pérdida concreta. |
| APPLICATION_USER LTR / RTL | Usuarios miembros directos de app / aplicaciones del user | LTR count2, marcador esperado=false (raw FAIL); RTL apps count6 con App A/B markers. Foundry 0. | **PARTIAL con anomalía LTR preservada**; no exact members/filter values. |
| USER_DEVICE LTR | Dispositivos del usuario identificado; sin PK interno de DEVICE | 17 formas: DEVICE count1, marcador presente, Foundry 0. | **PARTIAL**: falta miembro y filter value. |
| USER_DEVICE RTL | T066 esperaba sentido inverso; Q023/T071 posterior declara inversión no permitida y exige explicación local sin consulta | En fix36 hubo `clarify`, 0 resultados, Foundry 0; raw marcó FAIL vs expected histórico. | **BLOCKED por conflicto de criterio**; no defecto confirmado ni PASS. |
| USER_VISIBLE_SCREENS LTR | Pantallas visibles del user y app scope; `SubjectQuery` + `ApplicationQuery` | 17 formas: `clarify`, 0, marker=false, Foundry 0; no filtro efectivo guardado. | **BLOCKED/PARTIAL**: no se acredita que la operación/filtros llegaran al catálogo. |
| Chat68 19 | Exactamente HINEBA, HINEBAAPP, SPEC006CHAT68QA App A, SPEC006CHAT68QA App B para compañía HINEBA | No existe fila case-specific 19 en el raw T066; el JSON agregador no almacena miembros/filtro/status por prompt. | **BLOCKED como QA exact-set**; aceptación manual del PO está separada y no se promueve a Tester PASS. |
| Chat68 20 | Exactamente HINADMIN, HINVENTAS, SPEC006CHAT68QA_ADMIN para aplicación HINEBA; catálogo, no asignaciones | No existe fila case-specific 20 ni prueba de ausencia de asignaciones en T066. | **BLOCKED como QA exact-set**; aceptación manual PO permanece por separado. |

**Conclusión offline:** quedan intactos los 13 PASS focales históricos de T066; no se les amplía alcance. El resumen por categorías es 5 globales PARTIAL y USER global BLOCKED; relación COMPANY_APPLICATION (ambos sentidos), APPLICATION_SCREEN (ambos), SCREEN_ROLE (ambos), ROLE_USER (ambos), APPLICATION_USER (ambos), USER_DEVICE LTR y USER_VISIBLE_SCREENS LTR no permiten demostrar exact-set; USER_DEVICE RTL espera reconciliación Q022/Q023. 19/20 siguen BLOCKED en QA independiente aunque estén aceptados manualmente por PO.

### Matriz preparada — T078, T079 y T056 (no ejecutada)

**Gate:** no envié ninguna consulta. Development debe registrar smoke PASS después de despliegue y fijar el candidato exacto. El último estado recibido del paquete fix65 indica pull de fuente 126/126 archivos y hashes de fuente coincidentes, pero el runbook `Estado` solo devuelve Swagger; eso acredita fuente/availability, no digest de imagen activa. El identificador disponible para esta revisión es truncado (`C633…2451`), no hash completo/manifiesto. Falta el paquete SHA-256 completo, tag+manifest/image digest ligado a `Enviar` y evidencia post-deploy smoke PASS en el mismo SHA. WORKFLOW § “Preparación verificable antes de QA” exige candidato inmutable accesible, identidad verificable y smoke del mismo candidato antes de IN_QA. T056 no se repite antes de este gate.

| Bloque | Conteo a preparar | Forma/caja | Consulta, control y filtro | Expected / Foundry | Requisito previo |
|---|---:|---|---|---|---|
| T078 búsqueda usuario | 15 envíos funcionales (16 filas de revisión incluyendo observación DOM) | Usuarios; tres frases directas exactas del test-plan: `Busca al usuario {NOMBRE_SINTÉTICO}`, `Tráeme el usuario de {NOMBRE_SINTÉTICO}`, `Traime el usuario {NOMBRE_SINTÉTICO}`; además plural `Tráeme usuarios`, Name-only, UserName-only, mismo ID en ambos campos, dos homónimos sintéticos, no-match vs error técnico, typos `ussuario`/`ususario`, nombre completo/apellido/filtro/control global limitado al fixture | La búsqueda directa debe comparar el mismo sujeto; filtro sintético explícito estable en variantes; plural sin término conserva comportamiento; no-match requiere query exitosa; error no puede volverse cero; cada respuesta se coteja con el párrafo DOM. | ID/set sintético exacto y filtros conservados; Foundry=0 para rutas directas/reconocidas. En typo, solo tras smoke v5: v5 efectiva, término/filtro preservados, máximo un retry de catálogo, resultado real y Foundry según el contrato T078. | SHA+manifest y smoke DEV PASS, fixture sintético verificado sin cambios, exact values/expected matrix por Development; ningún PII. |
| T079 Q-021/Q-022 común | 418 filas base (22 formas × 19 categorías globales/dirección); más 3 prompts TURNNO y 1 control positivo = 422 checks planificados antes de marcar `NO APLICA` semánticos. No son ejecuciones. | Seis cajas: Compañías, Aplicaciones, Pantallas, Roles, Usuarios sintéticos, Dispositivos sintéticos. 17 formas Q021 (Tráeme/Traime; Dame/Dime; Pásame; Muéstrame/Enséñame; Lístame/Enumérame; Quiero ver; ¿Qué…tenemos?; ¿Cuáles son?; ¿Con qué…contamos?; Lista de; Catálogo de; disponibles; alias plural) + Busca, Búscame, Buscame, Encuentra y Localiza. | 6 globales + 13 operaciones dirigidas aprobadas en sentidos indicados en test-plan; conservar ancla/ID tipado, direction y valores exactos de filtros. Controles TURNNO: `¿Qué pantallas tiene TURNNO?`, `traime las pantallas de TURNNO`, `dime las pantallas de TURNNO`; control positivo `¿Qué pantallas tiene {APP_SINTÉTICA_CON_PANTALLAS}?`. | Exact-set por fixture/anchor independiente; equivalencia de respuestas por sinónimo; filtros exactos; toda ruta reconocida Foundry=0. USER_DEVICE RTL se registra `NO APLICA`/explicación solo si confirma Q023/T071; no se ejecuta inversa. | Candidate gate; matriz Development con alias/anchor/result expected no sensibles por fila; justificación de `NO APLICA`; fixture read-only. No PII, SQL/DML/Load/Reset. |
| T056 focal | 1 solicitud sintética, después del gate | Usuarios; prompt typo original con filtro explícito autorizado por el caso; se compara transcript DOM en la misma correlación | Instrumentar un request id y flags para versión efectiva v5, typo corregido y término/filtro preservados, Foundry count, retry aceptado, resultado real y párrafo visible. | Expected: una llamada v5, un único retry aceptado, respuesta no-match natural aprobada, filtro/sujeto conservados, Foundry conforme contrato esperado (cero para consulta catalogable). | Fix65 full SHA/tag/manifest y smoke PASS. Si navegador no expone versión/retry, Development debe proveer readout temporal de booleanos allowlisted y correlation ID sin contenido/PII. No repetir en fix38. |

**Conteos del turno:** 0 consultas ejecutadas; 329 observaciones T066 solo cotejadas como evidencia; 15 submits T078 planificados; 422 checks T079 planificados (con `NO APLICA` justificado); una ejecución focal T056 prevista tras gate. Bloqueos por datos/decisión: exact-set de global USER y relaciones sin miembros; 19/20 sin evidencia QA case-specific (aunque con aceptación manual PO); USER_DEVICE RTL contra regla Q023; anclas/salidas exactas sintéticas para T078/T079 aún deben mapearse; imagen/runtime fix65 activa y smoke del mismo SHA sin acreditar.

Evidencia de este cotejo: `evidence/TESTER-T066-offline-reconciliation-T078-T079-plan-20261207.json`, SHA-256 `FD452BDD1A64FF88D3BE7B7F32CCAAF95CE1AEAED86F8A83CAEEDA41F4645959`. No ejecuté SQL, API, Angular, ni cambié producto/DEV_REPORT/datos/fixtures.


### Addendum de denominador T078/T079 y preflight @Browser — 2026-12-07 · America/Mexico_City

| Componente | Denominador explícito | Conteo / solape |
|---|---|---|
| T079 listados globales | 22 formas × 6 cajas | 132 |
| T079 operaciones dirigidas | 22 formas × 13 direcciones admitidas | 286; junto con globales = 418 filas base |
| Búsqueda directa adicional | `Búscame`/`Buscame` con término sintético × 6 cajas | 12 mínimas, distintas de los listados globales por llevar término/intención directa |
| T078 escenarios focales | Directa Name, Username, identidad en ambos campos, homónimo, no-match/error, nombre/apellido/filtro/global y visibilidad; incluye 2 erratas | 15 envíos funcionales planificados; las dos erratas ya están incluidas, no sumarlas otra vez |
| TURNNO | 3 formulaciones exigidas + 1 control positivo | 4 checks planeados; las formulaciones `traime/dime` se deduplican contra T079 solo si coinciden literal, caja, operación/dirección y ancla. El prompt canónico TURNNO y control positivo son celdas propias. |

El máximo sin deduplicar es 449 filas planificadas (418 + 12 + 15 + 4). **No es el total único aprobado**: el test-plan no enumera literales/anchors directos para cada caja salvo el alcance específico T078 de Usuarios, ni el set literal completo generado por Development. Sin esa matriz exacta, el número final tras solapes no se puede determinar sin inventar casos. La clave de deduplicación será prompt normalizado + caja + tipo/operación + dirección + ancla/filtro. Cada celda sin semántica aplicable debe quedar `NO APLICA` con razón.

**T066 — evidencia del turno:** 329 observaciones históricas revisadas offline; 0 nuevas consultas. Se conserva la clasificación exact-set y los límites listados en TEST-006-141; 19/20 siguen BLOCKED como QA exact-set.

**@Browser:** el inventario CUA confirma el tab Faro `http://localhost:4200/administracion-accesos` en la superficie Chrome `profileName=vladimir`. El PO autoriza usar este tab @Browser; no afirmo que sea un perfil Tester aislado. Solo revisé el inventario: no abrí el DOM ni leí conversaciones anteriores; no inicié chat ni envié consultas. El test-plan aprobado de T078/T079 requiere versión candidata identificable y smoke del mismo candidato antes de IN_QA. Development confirma fuente pull 126/126 y hashes iguales, pero `Estado` solo devuelve Swagger y el paquete llegó abreviado como `C633…2451`; falta SHA completo/manifest o digest/tag ligado al Enviar y smoke post-deploy PASS. Por tanto no inicio consultas. Tras el gate, si el control visible permite crear conversación nueva sin leer historial, se usará; si no, se detendrá y reportará el bloqueo.

Evidencia de conteo/preflight: `evidence/TESTER-T078-T079-denominator-preflight-20261207.json`, SHA-256 `53C59C3E559C9755E4FE55BABCAB436E1E2316A03500D73CA7711DCF874D3A2A`.


### TESTER — runner/plan secuencial T078/T079/T056 y retest de impacto T072/T073 — 2026-12-07

Dejé preparado `evidence/TESTER-T078-T079-T056-browser-runner-plan-20261207.md`, SHA-256 `D82653B891969AA11C3471974D710A86345B38C9D06C38DF135BF4653F70C215`. Es un plan, no ejecución: consultas nuevas = 0. La matriz cubre celdas, orden serial, expected, dirección, filtros, controles, Foundry, deduplicación, bloqueos y artefactos requeridos. Se usará el tab @Browser autorizado del PO; no se leerán chats anteriores. La sesión no se afirma como perfil Tester aislado.

| Bloque | Conteo de preparación | Estado actual | Gate/limitación |
|---|---:|---|---|
| T079 | 389 máximo; 110 globales no-USER, hasta 264 en 12 direcciones admitidas, 12 búsquedas directas, 2 filas TURNNO adicionales tras dedup, 1 control local de límite inverso. USER global 22 y USER_DEVICE RTL 22 excluidos. | PREPARADO, 0 ejecutadas | Exigir SHA/manifest + smoke; expected/anchors sintéticos por Development; no listas globales de usuarios. Las 132 observaciones exploratorias no cuentan como QA. |
| T078 | 15 submits planificados; 13 potencialmente ejecutables | PREPARADO, 0 ejecutadas | #4 listado global USER no ejecutar; #10 error técnico solo con failpoint/harness DEV seguro autorizado. Typos #11/12 están incluidos, no sumados. Dedupe contra T079 por prompt+caja+operación+dirección+anchor. |
| T056 | 1 consulta instrumentada | PREPARADO, 0 ejecutadas | Solo después del mismo-SHA smoke; una correlación con flags v5/typo/término/filtro/Foundry/retry/resultado/DOM. Si Angular no expone esos datos, esperar readout boolean-only Developer. |
| T072/T073 | solo celdas impactadas | SIN CONTEO hasta diff | PASS 30/30 y 60/60 son solo fix36; mapear paths/hash del fix65 a celdas antes de asignar retest; no repetir toda suite por defecto. |

Conteo fijo máximo antes de deduplicar T078/T079: **405** (389+15+1); QA ejecutado en este turno: **0**. El total único posterior depende de la matriz literal/anchor Developer y del mapa de impacto T072/T073. El gate de fix65 sigue incompleto si no hay SHA completo+manifest/image digest ligado al Enviar y smoke PASS de Development en ese mismo candidato. No iniciar sesión o pruebas hasta verificarlo.


**Rectificación del denominador previo:** usar el conteo del runner/plan más reciente (evidencia `TESTER-T078-T079-T056-browser-runner-plan-20261207.md`, SHA `D82653B891969AA11C3471974D710A86345B38C9D06C38DF135BF4653F70C215`). El cálculo previo 422/449 era un máximo teórico sin aplicar los límites actuales: se excluye la consulta global USER y no se ejecuta USER_DEVICE RTL; `traime/dime` TURNNO se deduplican con las filas relacionales literales cuando coinciden. El máximo T079 queda en 389 antes de `NO APLICA`; T078 15 filas planificadas con 2 bloqueadas (incluyendo typo dentro del total); T056 1; total fijo 405 antes de deduplicar T078/T079. El retest T072/T073 depende del mapa de impacto del diff, sin repetir 30/60 por defecto.