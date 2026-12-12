# Cobertura de coordinación — SPEC 006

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
