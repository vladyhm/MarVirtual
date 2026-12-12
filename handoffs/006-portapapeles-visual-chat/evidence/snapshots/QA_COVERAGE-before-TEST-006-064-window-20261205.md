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
