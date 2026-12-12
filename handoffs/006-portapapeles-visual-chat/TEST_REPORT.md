# Reporte Tester independiente — SPEC 006

## Retest focal del inventario de diez casos — TEST-006-058 — fix13 adjudicado

- **Fecha/zona:** 2026-12-04, 20:18–20:19 America/Mexico_City. **Dictamen:** `FAIL` en los 10 casos para fix13; se adjudica ahora que PO proporcionó el readback Docker y Development confirmó el manifest.
- **Alcance ejecutado:** casos 03, 10, 15, 34, 35, 49, 50, 51, 54 y 56, únicamente desde Angular `localhost:4200` vía `/api`, con Edge aislado, cuenta QA ELFARO y datos/marcadores sintéticos. Preflight propio: login Angular y Swagger HTTP 200, puertos 4200/15009 accesibles; Git `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`. No se usó SQL, fixture Verify/Load/Reset, DML, Foundry Playground, navegador personal ni datos personales.
- **Candidata asignada:** paquete local staging recalculado por Tester: SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`, tag solicitado `mantarraya-dev:rel-7c520f14aa64f383f0ac5490c1fa13a9057c439273a2cc75c4cb5c6571cc0c3e`. El PO reportó readback Docker `image=mantarraya-dev:mac-arm64`, `imageId=sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615`; Development confirmó que ese digest corresponde al manifest del último Enviar fix13 y que después sólo hubo Preparar pin5. La candidata efectiva queda identificada como fix13, manifest `sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615`.

| Caso | Observación saneada en la ruta Angular/API | Dictamen candidato |
|---|---|---|
| 03 | HTTP 200 `APPLICATION_USER`, 1 item, Foundry=0; USER sintético seleccionable, click no envió, inserción no fue email-only. | FAIL |
| 10 | `clarify`, sin dos referencias USER seleccionables; Foundry=1. | FAIL |
| 15 | `ROLE_USER`, 1 rol, pero Foundry=1 (expected=0 para operación reconocida). | FAIL |
| 34 | `clarify`, 0 items, Foundry=0; no entrega el usuario esperado por rol/aplicación. | FAIL |
| 35 | `clarify`, 0 items, Foundry=0; no emite el resultado determinista vacío `ROLE_USER`. | FAIL |
| 49 | Setup seleccionó/insertó App A sin enviar; `APPLICATION_USER` como mensaje, 0 usuarios frente a 2 esperados, Foundry=0. | FAIL |
| 50 | Selección USER sin envío; `APPLICATION_USER`, 6 items no cotejados con App A/B sintéticas, Foundry=1 (expected=0). | FAIL |
| 51 | Selección USER sin envío; consulta posterior HTTP 503, sin intent ni items, Foundry=0. | FAIL |
| 54 | HTTP 200 `clarify`, sin dos referencias USER seleccionables, Foundry=1. | FAIL |
| 56 | HTTP 200 `clarify`, sin resultado de pantallas visibles, Foundry=1. | FAIL |

La salida de Docker del PO y la confirmación de Development vinculan el runtime al manifest fix13; por tanto, las observaciones se cotejan con expected y se dictaminan FAIL para fix13. No se combinan con fix12. Se conserva el JSON original del runner sin datos personales: `evidence/TESTER-Chat68-targeted-fix13-20261205.json`, SHA-256 `7ACF80CD224577BDEECE7B2E7329D72278B7559084AC03C0FC33B4B650DAC327`; adjudicación de atribución `evidence/TESTER-Chat68-targeted-fix13-adjudication-20261205.json`, SHA-256 `841CFF5872016960162877F4622306ACE98BF25093FEEF5B9B797222FCD1F411`; runner `evidence/TESTER-Chat68-targeted-fix13-20261205.mjs`, SHA-256 `A1FA500AD093472DA0DC33D8948219E768C7A0E619B9525484A7EA0F79279C67`. Próximo paso: Development diagnostica y corrige estos fallos en la prioridad del Coordinator; caso51 conserva evidencia HTTP 503 para análisis focal. La ejecución ya tiene atribución de candidata y no requiere repetir consultas para adjudicar.

## Retest focal caso48, dirección rol→usuarios y Q-011 — TEST-006-057

- **Fecha/zona:** 2026-12-04, 20:05 America/Mexico_City (inicio 2026-12-05T02:05:41Z). **Dictamen:** `PASS` focal en la candidata indicada; no modifica el FAIL histórico de fix12 ni acredita T056/T072/T073, reconciliación global, `QA_PASSED` o cierre.
- **Candidata:** API Mantarraya DEV, paquete SHA-256 `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; tag reportado por Development `mantarraya-dev:rel-7c520f14aa64f383f0ac5490c1fa13a9057c439273a2cc75c4cb5c6571cc0c3e`; manifest de Enviar `sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615` (fuente: DEV_REPORT). Tester recalculó el SHA del paquete staging y obtuvo coincidencia exacta. Angular local `localhost:4200` por `/api`; build SHA `NO_DISPONIBLE`. SQL/SP no fue consultado; se conserva SP011 SHA `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` sólo como referencia de DEV.
- **Preflight propio:** puertos 4200 y 15009 accesibles; `GET /login` Angular y Swagger DEV respondieron HTTP 200. El recorrido se ejecutó con Edge headless y perfil temporal aislado, cuenta QA ELFARO leída localmente por el runner; perfil cerrado/eliminado al terminar. Estado Git raíz: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol preexistente con cambios; Tester no cambió código de aplicación.
- **Caso48 desde Angular:** seleccioné e inserté interactivamente App A y el rol Admin, sin solicitudes al chat por clic/inserción. La consulta rol+aplicación devolvió el usuario sintético esperado, con dirección `ROLE_USER`, 1 grupo/1 usuario y Foundry=0. La referencia USER conservó `entityType=USER` y un ID opaco; coincidió con la identidad esperada. Q-011 pasó: ficha e inserción fueron correo-only, al seleccionar no se envió solicitud y la caja USER reemplazó/insertó sin enviar. El borrador explícito de seguimiento incluyó usuario y App A, no incluyó el rol de la caja como texto; las cajas USER/APPLICATION/ROLE permanecieron visibles. Tras envío deliberado, el seguimiento devolvió `ROLE_USER`, HTTP 200, 1 ítem con el rol Admin de App A; Foundry=0 y se observó exactamente una solicitud nueva. `exactMatch=true` para el resultado sintético autorizado.
- **Evidencia QA propia:** `evidence/TESTER-Chat68-case48-direction-20261205.json`, SHA-256 `F47D52C7B4635E1F8E8A1985BC58A5DBEAF6C549FB10ED99829E849FC46D768B`; runner focal `evidence/TESTER-Chat68-case48-direction-20261205.mjs`, SHA-256 `A2A0C940E3408C43AE0E54E87ACEFE34293A91BCD90890CA626AAEFC1DDBA099`. Evidencia persistida contiene booleanos, conteos, marcadores sintéticos y HMAC; no guarda la respuesta/correo literal ni credenciales/tokens. Se registró el indicador `rawEmailFoundInCapture=true` porque el DOM transitorio incluyó una identidad sintética; esa cadena no se persistió.
- **Alcance restante:** sólo se retesteó caso48. Los dictámenes de otros candidatos/casos y los gates globales permanecen intactos. No se ejecutó SQL, SP, Verify, Load, Reset, DML, T056 ni T073.

## Integración Foundry Q-019 en candidato r3 — TEST-006-056

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Coordinator → Tester → Coordinator, mismo chat. **Dictamen:** `PASS` focalizado Q-019; SPEC006 continúa abierto.
- **Candidato:** API `SPEC006-Q019-20261203-r3`, SHA del paquete `B902E6EF20D7A3F4E6F1D13F47667D0C4A3D17005E45EA0DA4179962B5DFB95F`, manifest de imagen `sha256:f97ffbcf7b5e3c10c5651f3d806e548150e6ba0476d7d94923fcbc8f05deff2e`. Swagger RAG HTTP 200 y chat protegido presente.
- **Entorno/evidencia:** Angular `localhost:4200`→proxy DEV→Mantarraya r3→`MarVirtualDb_Dev`/Foundry; Edge headless con perfil temporal propio; sesión QA `ELFARO`; fixture sintético `SPEC006CHAT68QA` verificado antes/después. No Google, browser personal, respuestas con datos reales ni secretos en evidencia.
- **Comando repetible:** `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-Foundry-Q019-20261203.mjs`. Resultado `PASS_Q019_FOUNDRY_INTEGRATION`; evidencia detallada saneada `evidence/TESTER-Foundry-Q019-20261203.json`.
- **Resultados:** (1) lista determinista de dos aplicaciones sintéticas, HTTP 200; (2) pregunta con typo `usasario`, correo sintético exacto y aplicación REVANNCHA devuelve ROLE_USER con el usuario/rol correctos; (3) `Reset`+`Verify`, repetir la misma consulta produce SHA de respuesta idéntico `F8A6531BF5492C434FA6231225F3FE791F917B1A610854DF96838AC5A8BAFA20`; (4) consulta válida sin asignación muestra texto natural de aclaración Foundry (`intent=clarify`, `presentation=clarification`) en vez del mensaje genérico. Las cuatro peticiones obtuvieron HTTP 200.
- **Límite y seguimiento:** el cuarto caso fue aclarado por Foundry, por lo que no ejercita el escenario distinto “segunda consulta SQL devuelve cero y muestra `noMatchText`”; ese camino sí permanece cubierto por las pruebas unitarias API `DEV-Q019-SPEC006-20261203.txt`. Este PASS no sustituye el retest completo de las 68 entradas ni los cotejos funcionales ya pendientes. Tester retesta Chat68 sobre r3 a continuación; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

- **SPEC / bloque / ejecución QA:** SPEC 006 · preprueba sintética de arranque solicitada por PO · TEST-006-001 / retest TEST-006-002.
- **Nivel:** L3.
- **Autor / última ejecución / zona:** Tester · 2026-12-02T16:55:45-06:00 · America/Mexico_City.
- **Autorización / HMS:** `PO-006-DEV-001`; asignación preliminar `COORD-006-004` en `EXECUTIONS.md`; alcance limitado al runner Angular sintético, antes de la puerta formal.
- **DEV_REPORT / criterios revisados:** `DEV_REPORT.md`; matriz `specs/006-portapapeles-visual-chat/tests/test-plan.md`; runner `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs`; fixture `MarVirtualWeb/src/test-harness/spec006/main.ts`.
- **Estado Git:** raíz `D:/Proyectos/MarVirtualPlatform`; rama `main`; HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol con cambios previos. Para `D:\Proyectos\API_dev`, Git `NO_DISPONIBLE` según DEV_REPORT.
- **Candidato de integración/API:** `NO_VERIFICABLE`; no hubo paquete/imagen/API DEV ni prueba HTTP.

## Preprueba de arranque — separada de la puerta IN_QA

- **Entorno/dispositivo:** proceso aislado local del Tester; Microsoft Edge headless, perfil temporal nuevo. No se usó el navegador ni una sesión del PO.
- **Servidor:** Angular `spec006-harness` en loopback; datos sintéticos; dominios `fonts.googleapis.com` y `fonts.gstatic.com` bloqueados.
- **Fixture/reset:** `SyntheticAccessAdminChatService` y `SyntheticAuthSessionService`; nuevas instancias de servidor/navegador/perfil al ejecutar el comando. No representa usuarios/roles ni acceso de API real.
- **Referencias:** Figma y fuentes revisadas en SDD/DEV_REPORT; sin cotejo visual/computed en esta ejecución.
- **Comando ejecutado desde `MarVirtualWeb/`:**

```powershell
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-angular-smoke.json'
node scripts/spec006-clipboard-smoke.mjs
```

- **Primer intento:** `FAIL`, exit code 1. Las nueve aserciones funcionales alcanzaron PASS (cajas vacías, lista→selección→caja, reemplazo, seis tipos, homónimos, inserción conservando borrador sin enviar, salida, recarga y logout); al borrar el perfil, Edge aún bloqueaba `es-ES-3-0.bdic` y Node terminó con `EBUSY`. Evidencia cruda `evidence/TESTER-angular-smoke.json` se conserva junto con este resultado.
- **Hallazgo/corrección:** Development recibió el defecto, esperó el cierre del árbol Edge/Angular antes de borrar el perfil y movió la escritura del JSON después de la limpieza. No hubo cambios del Tester al código.
- **Retest independiente 1:** `PASS`, exit code 0, 9/9 assertions y limpieza completa; evidencia `evidence/TESTER-angular-smoke-retest.json`. No se reutilizó el JSON de Development.
- **Retest independiente 2:** tras agregar la comprobación explícita de logout y reentrada, `PASS`, exit code 0, 9/9 assertions y limpieza completa; verifica que las seis cajas están vacías tras abrir de nuevo el chat. Evidencia más reciente `evidence/TESTER-angular-smoke-retest-02.json`.
- **Acuse CT-006-26 / IN_QA:** `BLOCKED`. No se verificó candidato inmutable con build/SHA/URL, acceso real a rol/canal, manifiesto/fixture integral ni referencias visuales. Esta preprueba anterior a READY_FOR_QA no equivale al acuse contractual.

## Resultados propios y límites

| Comprobación | Resultado | Evidencia / productor | Límite |
|---|---|---|---|
| Arranque Angular aislado y render inicial | PASS | Ejecución Tester; `evidence/TESTER-angular-smoke.json` | Workspace local, no candidato inmutable. |
| Lista→selección→caja; reemplazo; seis cajas; homónimos | PASS | Retest independiente; `evidence/TESTER-angular-smoke-retest.json` | Datos sintéticos del harness, sin backend/autorización real. |
| Inserción en borrador conservado sin enviar | PASS | Valor final y contador de mensajes comprobados en Edge en el retest | Sólo cursor final; no rango, límite ni fallback de cursor ausente. |
| Limpieza al salir, recargar y cerrar sesión | PASS | Retest más reciente: navegación fuera/dentro, reload y logout seguido de nueva entrada | No prueba historial de API ni storage/request con inspección de red completa. |
| Terminación y retiro de perfil temporal | PASS en ambos retests; FAIL en primer intento | Tres ejecuciones propias; primera `EBUSY`, dos retests exit code 0 | El arreglo fue realizado por Development y comprobado independientemente después. |
| Comparación visual/computed | BLOCKED | No ejecutada | Falta comparar referencia autorizada/fuentes originales, móvil/escritorio y computed. |
| API/DEV e integración real | BLOCKED | No ejecutada | Forward HTTP/API no verificado; falta candidato, cuenta/canal y datos del proveedor. |

Las comprobaciones sintéticas del recorrido pedido pasan en el retest Tester más reciente; no es cobertura completa CT-006-01..25 ni preflight contractual CT-006-26. El comando de arranque fue ejecutado por Tester por su cuenta, pero no se declara `READY_FOR_QA` ni `IN_QA`: faltan candidato inmutable/build/SHA/URL, comparación visual/computed, fixtures formales e integración autenticada API/DEV. Evidencia inicial y fallo `EBUSY` permanecen conservados.

## Retest TEST-006-006 — normalización de correo en la caja Usuarios

**Fecha/zona:** 2026-12-02T18:03-06:00 · America/Mexico_City. **Rol:** Tester.

- **Comando** (desde `MarVirtualWeb/`): `node scripts/spec006-clipboard-smoke.mjs`.
- **Entorno:** Edge headless con perfil temporal aislado, arnés Angular sintético, sin Google Fonts ni servicios externos. Código de salida 0.
- **Resultado:** 10/10 checks PASS. Se confirmó selección `USER` con label de correo y nombre entre paréntesis; la caja e inserción conservan sólo el correo; el mensaje original mantiene su label; insertar conserva el borrador y no envía. El smoke actualizado también recorre seis cajas, reemplazo, homónimos y limpieza al salir, recargar y cerrar sesión.
- **Evidencia:** `evidence/TESTER-angular-smoke-user-email-box-retest.json`.
- **Límite:** este retest del runner no ejecuta la matriz completa de CT-006-03/13, no compara computed/capturas y no constituye el acuse contractual CT-006-26 sobre un candidato inmutable con fixtures/reset formales. Se conserva `READY_FOR_QA=NO`, `IN_QA=NO`.
- **Aclaración de entorno:** al momento de este retest, Development ya había desplegado el paquete de API a Mantarraya DEV y comprobado Swagger (DEV_REPORT DEV-006-015). Tester no ejecutó integración autenticada contra esa API ni validó un candidato Angular desplegado.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar candidato/manifest/cuenta/fixture y preflight contractual para QA L3 | Coordinator / Development / proveedor autorizado | Recorrido sintético ejecutado por Tester y retest del caso logout/reentrada PASS; CT-006-26 formal y CT-006-27 siguen BLOCKED; no IN_QA | Ninguna para resolver recursos ya autorizados; requerir nueva autorización si se amplía destino/cuenta/SQL/`Enviar`. |

## Retest independiente posterior a PO-006-VIS-003 — TEST-006-003

**Fecha/zona:** 2026-12-02 · America/Mexico_City. La ejecución se hizo sobre el workspace vigente después del cambio de familia a Inter. Primer intento bajo sandbox compiló Angular, pero agotó 90 s esperando HTTP local; `Invoke-WebRequest` confirmó que los sockets estaban restringidos. No se alcanzó el flujo ni se generó evidencia de aplicación en ese intento. Se autorizó y ejecutó de nuevo con loopback local habilitado.

- **Comando:** `node scripts/spec006-clipboard-smoke.mjs` desde `MarVirtualWeb/`, con `SPEC006_EVIDENCE_PATH` apuntando al JSON separado.
- **Entorno:** servidor Angular `spec006-harness`, Edge headless/perfil temporal, datos sintéticos; `fonts.googleapis.com` y `fonts.gstatic.com` bloqueados.
- **Resultado:** PASS, exit code 0, 9 checks. Evidencia: `evidence/TESTER-angular-smoke-fonts-retest.json`.
- **Recorrido confirmado:** seis cajas vacías/encabezados, lista→selección→caja, lista retenida, reemplazo de aplicación, seis tipos, etiquetas/IDs homónimos, inserción en borrador conservado sin envío, limpieza al salir/reentrar, recarga y logout.
- **Límite:** smoke funcional; no mide fuente computada/render ni coteja Figma, y no prueba cursor medio/inicio, límites, requests/metadata real, API autenticada ni candidato inmutable. No convierte CT-006-23/24 o CT-006-26 formal a PASS; `READY_FOR_QA=NO`, `IN_QA=NO`.

La preprueba confirma que el arnés inicia y que el flujo sintético vigente pasa sin Google Fonts. El bloqueo de red del primer intento pertenece al sandbox; el intento final sí utilizó el loopback local requerido.

## Retest final de tipografía — TEST-006-005

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Tras fijar literalmente `font-family: 'Inter', sans-serif` según la plantilla, Tester inició de manera independiente el workspace vigente con el mismo comando y sin Google Fonts.

- **Entorno/comando:** Edge headless y perfil aislado; `node scripts/spec006-clipboard-smoke.mjs` desde `MarVirtualWeb/`, loopback local habilitado y dominios Google Fonts bloqueados.
- **Resultado:** PASS, exit code 0, 9/9 checks. Evidencia `evidence/TESTER-angular-smoke-fonts-retest-02.json`, runAt `2026-12-02T23:24:41.843Z`.
- **Límite:** confirma arranque y flujo sintético en el workspace actual. No lee computed font/render ni compara Figma; CT-006-23/24 y CT-006-26 formal siguen pendientes. No hay `READY_FOR_QA`/`IN_QA`.

## Preflight T029 y recorrido completo del candidato — TEST-006-007

**Fecha/zona:** 2026-12-02T18:31-06:00 · America/Mexico_City. Asignación Coordinator vigente en el mismo chat. Tester ejecutó el candidato sin reutilizar sesión/perfil del PO y con datos sintéticos, Google Fonts bloqueado, Edge `158.0.4370.45` y servidor temporal sólo en loopback.

- **Candidato/versión:** `spec006-angular-20261202-182207`, URL `http://127.0.0.1:4306/administracion-accesos`, SHA-256 del manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`; assets revalidados por CandidatePath.
- **Preflight command:** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-182207\candidate.json'`.
- **Resultado propio Preflight:** PASS, exit 0, 3/3. Evidencia `evidence/retest-Preflight-20261202-183014/Preflight-evidence.json` y `summary.json`.
- **Recorrido completo del candidato:** el mismo comando con `-Mode All` terminó PASS, exit 0, 17/17. Casos incluyen seis cajas vacías, admin/no-admin sintéticos, historial actual/legacy, lista→selección→caja, lista visible, reemplazo, seis entidades, homónimos, inserción en caret sin enviar con el borrador conservado, email USER, limpieza al salir/recargar/logout y reset. Evidencia `evidence/retest-All-20261202-183050/All-evidence.json`, `cases.csv`, capturas desktop/móvil y `visuals/computed-styles.json`.
- **Inspección visual propia del elemento cambiado:** viewport capturado en 1440×900 y 390×844; clase nativa `badge bg-secondary`, blanco sobre `rgb(0, 211, 199)`, 10.5 px/700, radio 4.8 px. CSS declara `Inter, Arial, Helvetica, sans-serif`; CDP reporta renderer real Arial. No se acredita Inter renderizado en el entorno aislado ni una comparación visual tipográfica equivalente a la referencia; T002/CT visual permanece PARTIAL.
- **Dictamen:** CT-006-26 PASS como preparación/acuse de arranque: hash, comando, URL, roles/reset sintéticos y flujo inicial quedaron comprobados independientemente; no es PASS de los otros 26 CT. El smoke completo PASS demuestra el recorrido sintético en candidato exacto. CT-006-27 autenticado/API sigue BLOCKED por falta de cuenta/canal/fixture QA acreditado; no se usa Swagger como sustituto.

Esto permite iniciar QA independiente con lo disponible. Los casos funcionales/visuales restantes mantienen sus estados específicos y dependencias. No equivale a cierre de SPEC.

## Retest independiente T034 — candidato API/UI vigente — TEST-006-008

**Fecha/zona:** 2026-12-02T19:25–19:26-06:00 · America/Mexico_City. Asignación Coordinator en este chat. Tester usó perfil Edge temporal propio, sin navegador/sesión del PO y con Google Fonts bloqueado.

- **API desplegada:** release e920737966a7d08a197ea0e5337729baaebe4a8783e21df31c7bf49d46eca7f4, tar SHA-256 E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4, manifest digest sha256:18275507032d44c9e5b4f782a90045e72fb551272745be22782a2431907c57f4; reportada por Development y corroborada por Swagger HTTP 200. Swagger es sólo disponibilidad, no dato de catálogo.
- **Candidato Angular sintético:** spec006-angular-20261202-190550, URL http://127.0.0.1:4306/administracion-accesos, manifest SHA-256 848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8; asset manifest validado por el runner. Edge 158.0.4370.45; fixtures/reset sintéticos; sin Google ni Mantarraya en esta ruta.
- **Preflight propio CT-006-26:** PASS, exit 0, 3/3. Comando:
  pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-Functional-20261202-190550\candidate.json'.
  Evidencia: evidence/retest-Preflight-20261202-192530/Preflight-evidence.json, summary.json, cases.csv.
- **Recorrido funcional sintético propio:** PASS, exit 0, 17/17. Mismo runner con -Mode Functional -CandidatePath al mismo candidate.json. Evidencia: evidence/retest-Functional-20261202-192619/Functional-evidence.json, cases.csv; no se capturaron pantallas en modo Functional.
- **Comprobaciones del runner:** seis cajas vacías y encabezados; lista→selección→caja con la lista conservada; reemplazo del mismo tipo; seis entidades; dos homónimos distinguibles por label/ID; aclaración USER con ambos candidatos seleccionables; se seleccionó el correo [EMAIL REDACTADO] y se insertó sin nombre ni envío; inserción conserva el borrador; limpieza al salir/reentrar, recargar y logout. La ejecución valida el harness sintético, no consulta la API real.
- **Scope TURNNO:** no pude verificar que la petición de catálogo entregue sus roles reales. El harness no ejecuta esa búsqueda y no se proporcionó identidad/canal y fixture de QA para una consulta autenticada; CT-006-27 permanece BLOCKED. No reporto “ADMIN” ni otro rol real como resultado.
- **Dictamen Tester:** CT-006-26 PASS para el candidato T034 vigente; las 17 aserciones son PASS del smoke sintético, no promocionan por sí solas CT-006-01..25. CT-006-27 BLOCKED por proveedor de identidad/fixture. CT visual y accesibilidad conservan su estado anterior.

| Siguiente paso | Responsable | Estado / condición | Acción PO |
|---|---|---|---|
| Reconciliar el preflight vigente y continuar QA focalizada disponible | Coordinator | Acuse CT-006-26 actualizado; QA puede cubrir los casos sintéticos independientes. CT-006-27 sigue bloqueado. | Proveer el canal/identidad QA y fixture/reset autorizado si se requiere demostrar la consulta real del catálogo TURNNO. |

## Retest Tester posterior al despliegue T035 — TEST-006-009

**Fecha/zona:** 2026-12-02T20:18:32-06:00 · America/Mexico_City. Asignación en el chat vigente tras el despliegue T035. Responsable: Tester, ejecución independiente.

- **Git Tester:** workspace MarVirtualPlatform, rama $branch, HEAD $head; hay cambios de trabajo previos. API_dev permanece NO_DISPONIBLE como repositorio verificable.
- **Versión desplegada reportada por Development:** tar SHA-256 2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990; manifest digest sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256; 
el-2ab53d2def08f35d891bc1ba8670e2a3be709bfe297d78802ec65cfb44b2e990. La comprobación Swagger confirma campos del contrato, pero no expone el hash runtime; por ello no pude vincular independientemente la respuesta al digest del contenedor.
- **Candidato Angular:** spec006-angular-20261202-190550, manifiesto SHA-256 848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8, URL loopback http://127.0.0.1:4306/administracion-accesos. Asset manifest validado por runner. Edge 158.0.4370.45, perfil/proceso temporal Tester; Google Fonts bloqueado.
- **CT-006-26 / arranque:** PASS, Preflight propio 3/3. Comando:
  pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-Functional-20261202-190550\candidate.json'.
  Evidencia propia evidence/retest-Preflight-20261202-201701/Preflight-evidence.json y summary.json. Confirma arranque harness/flujo inicial sintético; no integra HTTP Mantarraya.
- **Regresión funcional Angular:** PASS 17/17, -Mode Functional sobre el mismo manifest. Evidencia propia evidence/retest-Functional-20261202-201722/Functional-evidence.json y summary.json. Confirma cajas vacías, seis entidades, lista/selección/caja, reemplazo, homónimos, borrador/cursor, inserción sin enviar y limpieza. Datos totalmente sintéticos; no ejercita cambios T035 del servidor.
- **Disponibilidad/contrato Swagger:** comprobación propia GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json: HTTP 200, v1, selectionVersion, selectableContent, displayLabel, insertionText presentes. Esto no es consulta funcional ni prueba de registros.
- **CT-006-28 / proyección ROLE:** BLOCKED para dictamen Tester del comportamiento T035. El fixture del candidato existente contiene un Operador genérico sin ámbito de aplicación y no ofrece ADMIN-TURNNO/rol de otra aplicación; no debo modificar código/fixture bajo rol Tester ni marcar el resultado de Development como propio. Se necesita fixture sintética representativa en candidato aprobable o un escenario HTTP QA autorizado.
- **CT-006-29 / filtro de usuario por aplicación:** BLOCKED para QA de aplicación real. No se entregaron identidad/canal y fixture/reset autenticados para REVANNCHA/TURNNO. Los unit tests de Development no se cuentan como ejecución Tester. No envié prompts con usuario ni inspeccioné datos reales.
- **CT-006-30 / selección exacta ADMIN-TURNNO:** BLOCKED para criterio exacto por la misma ausencia de fixture de rol con aplicación. Functional 17/17 es regresión general del portapapeles, no prueba ADMIN-TURNNO.
- **Alcance y gate:** CT-006-26 queda PASS para el harness Angular exacto; no habilita READY_FOR_QA del end-to-end T035. Los resultados del harness y Swagger no prueban integración Angular→API ni catálogos reales. Sin QA_PASSED ni cierre.

| Siguiente paso | Responsable | Estado / condición | Acción requerida |
|---|---|---|---|
| Añadir/entregar fixture sintética que proyecte ADMIN–TURNNO y otro rol/aplicación sin tocar datos reales | Development, bajo autorización vigente y mismo alcance | Necesario para Tester CT-28/30; no agregar fixture desde rol Tester | Development prepara y reporta candidato exacto con fixture disponible |
| Preparar identidad/canal y fixture-reset QA para usuario con roles en REVANNCHA/TURNNO | Proveedor QA / Coordinator | Necesario para CT-29 y consulta real; sin secretos en repo/chat | PO/proveedor habilita canal/identidad y fixture/reset autorizados |

READY_FOR_QA=NO para la integración T035: aunque el smoke sintético independiente está PASS, falta el fixture/escenario que permita probar el cambio propio del delta y vincularlo con la API desplegada.

## Preflight independiente del candidato T035 — TEST-006-010

**Fecha/zona:** 2026-12-02T20:28:13-06:00 · America/Mexico_City. Asignación vigente COORD-006-030; Tester ejecutó sus propios procesos/perfil antes de abrir IN_QA.

- **Candidato Angular:** spec006-angular-20261202-202523; manifest SHA-256 1BB168A7830F7B813CA54E8442C91D577697F8700EF0435C0C1A89551222CA45; URL http://127.0.0.1:4306/administracion-accesos. El runner revalidó SHA/assets desde candidate.json.
- **API esperada:** T035 reportada activa por DEV: tar SHA-256 2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990, manifest sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256. La Swagger de la ejecución Tester anterior respondió HTTP 200/v1 con campos T035; no expone digest runtime.
- **Comando propio:** pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-Functional-20261202-202523\candidate.json'.
- **Resultado:** PASS, exit 0, 3/3. Edge 158.0.4370.45; perfil temporal Tester; Google Fonts bloqueado. Evidencia propia evidence/retest-Preflight-20261202-202745/Preflight-evidence.json, summary.json.
- **Fixture/reset:** arranque aislado y escenario sintético propio iniciado. No se usó browser/sesión PO, Google ni datos reales.
- **Dictamen:** CT-006-26 PASS como acuse de arranque/preparación para el candidato Angular T035. No equivale a PASS de CT-28/30 ni del endpoint/API.
- **Pendiente tras acuse:** Coordinator puede marcar READY_FOR_QA=YES e IN_QA=YES para casos independientes disponibles y asignar CT-28/30. CT-29 sigue BLOCKED sin identidad/canal y fixture-reset QA autenticados. Ninguna consulta autenticada ejecutada en este preflight.

## Retest independiente de defectos T036 — TEST-006-011

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Asignación `COORD-006-032`; ejecución propia Tester.

- **Git Tester:** workspace rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; hay cambios de trabajo en curso. `D:\Proyectos\API_dev` no permitió consulta de branch/HEAD (`NO_DISPONIBLE`); esto no bloquea la prueba sintética.
- **Candidato exacto:** `spec006-angular-20261202-205235`, `candidate.json` en `evidence/suite-All-20261202-205235/`, manifest SHA-256 `B92F2D1DD9E530FE145C463099DF1F4B4F15D57445E360E308F5397E7678EAA0`, URL `http://127.0.0.1:4306/administracion-accesos`, Edge 158.0.4370.45, perfil/proceso aislado de Tester, Google Fonts bloqueado.
- **CT-006-26 / Preflight propio:** PASS 3/3. Comando: `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-205235\candidate.json'`. Evidencia propia: `evidence/retest-Preflight-20261202-205804/Preflight-evidence.json` y summary. Confirma URL/manifest, fixture/reset y recorrido inicial; no sustituye resultados funcionales.
- **Angular Functional propio:** PASS 19 checks en el mismo manifest, con procesos/perfil Tester propios y sin rebuild. Evidencia: `evidence/retest-Functional-20261202-205832/Functional-evidence.json` y summary. Incluye seis cajas/lista/selección, reemplazo, homónimos, cursor/texto conservado/inserción sin enviar, reset y selección USER con label sintético `[EMAIL REDACTADO] (qauser) · REVANNCHA`: caja/inserción sólo correo y mensaje visible conservado.
- **API SPEC006 sintética propia:** PASS 17/17 mediante `dotnet run --no-restore --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC006`; log `evidence/TEST-006-011-api-SPEC006.txt`. Confirma intent de usuarios de HINEBA `APPLICATION_USER/LEFT_TO_RIGHT`, catálogo de roles TURNNO `ROLE_DESCRIPTION/LEFT_TO_RIGHT`, filtros, proyección de rol y encabezado USER agrupador no seleccionable. No consulta SQL, Mantarraya activo ni datos reales.
- **CT-006-31/32:** PASS de capa API sintética (clasificación, filtros y contrato), no prueba de catálogo real ni del endpoint DEV. La ausencia de usuario/aplicación real en DEV permanece sin comprobar.
- **CT-006-33:** PASS en Angular harness: caja/inserción sólo correo con username y ámbito; respuesta original y referencia ID/tipo se preservan. Dato enteramente sintético.
- **CT-006-34:** PARTIAL. La API sintética confirma encabezado sin referencia USER y rol seleccionable, pero este candidato no contiene un escenario Angular ROLE_USER agrupado para verificar visualmente que el encabezado no activa caja Usuarios. Hace falta un unitario/harness específico y candidato actualizado; responsable Development.
- **CT-006-28/30:** PASS para el resultado sintético `ADMIN-TURNNO` en Angular harness: etiqueta visible conservada, ficha `ADMIN-TURNNO`, reemplazo sin cambio en otras cajas ni requests adicionales. No verifica el catálogo API real.
- **CT-006-29 / integración real:** BLOCKED por falta de cuenta/canal/fixture-reset autenticados; no se consultó el catálogo real.
- **Límites:** no QA_PASSED ni cierre. Desarrollo necesita agregar el caso Angular CT-34 y recrear candidato; Tester retestará sólo CT-34/arranque del nuevo manifiesto. El despliegue API queda separado y requiere autorización del paquete exacto.
-
## Retest independiente final de defectos T036 — TEST-006-012

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Asignación `COORD-006-034`; ejecución Tester independiente.

- **Entorno/Git:** rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; cambios de trabajo preexistentes. API_dev no está disponible como repositorio verificable (`NO_DISPONIBLE`). Edge `158.0.4370.45`, perfil/proceso propio, loopback aislado; Google Fonts bloqueado.
- **Candidato exacto:** `spec006-angular-20261202-210214`; `candidate.json` en `evidence/suite-All-20261202-210214/`; manifest SHA-256 `F9D22E44A3DA7138B695CC8498D2FBCBF94573E2E3960A8A616A67475C9F3B8B`; URL `http://127.0.0.1:4306/administracion-accesos`.
- **Preflight propio / CT-006-26:** PASS 3/3. Comando `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-210214\candidate.json'`. Evidencia `evidence/retest-Preflight-20261202-210521/`.
- **Functional propio:** PASS 19/19 en el mismo candidato. Comando igual con `-Mode Functional`; evidencia `evidence/retest-Functional-20261202-210542/`. Confirma seis cajas, resultado conserva la lista, selección/reemplazo, homónimos, cursor/texto preservado, inserción sin envío y limpieza por salida/recarga/logout; label USER sintético `[EMAIL REDACTADO] (qauser) · REVANNCHA` se agrega a caja e inserción sólo como correo.
- **CT-006-31/32:** PASS en capa API sintética 17/17, evidencia independiente previa `evidence/TEST-006-011-api-SPEC006.txt`; verifica intención/filtro de usuarios de HINEBA y catálogo de roles TURNNO. No es consulta a API activa ni catálogo real.
- **CT-006-33/34 y CT-28/30:** CT-33 PASS por Functional. CT-34 PASS por unitario Angular propio: `npm run test -- --watch=false`, 16/16; el encabezado USER agrupador no cambia la caja y el botón ROLE modifica sólo Roles, sin enviar; log `evidence/TEST-006-012-angular-unit.txt`. CT-28/30 PASS para fixture sintético `ADMIN-TURNNO`, sin inferir integración de catálogo.
- **Retest visual:** `-Mode All` propio PASS 20/20 con el mismo SHA; evidencia `evidence/retest-All-20261202-210654/`, capturas desktop 1440×900 y móvil 390×844, badge-context y `visuals/computed-styles.json`. No se cambió HTML/SCSS en el delta T036. El navegador reporta Arial como fuente efectiva (`platformFonts`), con CSS declarando `Inter`; la fidelidad tipográfica permanece PARTIAL hasta validar/renderizar la fuente de plantilla. CT-006-23 conserva su estado PARTIAL previo; no es defecto funcional T036.
- **CT-006-29 / catálogo integrado:** BLOCKED. No hay identidad/canal autorizado ni fixture-reset QA para consultar Mantarraya con catálogo real; no se usaron datos personales ni cuenta del PO. La API T036 sólo está preparada, no enviada.
- **Dictamen:** los defectos T036 pasan en pruebas sintéticas/Angular; no se emite `QA_PASSED` ni cierre porque CT-29 real está bloqueado y queda pendiente visual de fuente. Esta ejecución no acredita el comportamiento en DEV conectado hasta activar la nueva imagen.

**Handoff Tester → Coordinator:** preflight autónomo acreditado para el candidato exacto; continuar casos independientes y resolver gates/pendientes sin promover CT-29 ni visual a PASS.

## Retest independiente T037 — TEST-006-013

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Asignación:** Coordinator → Tester en el chat vigente; `CURRENT_TASK.md` registra candidato exacto y acuse. **Resultado:** PASS en todas las verificaciones sintéticas focalizadas disponibles; integración del catálogo real continúa BLOCKED.
- **Git:** `D:/Proyectos/MarVirtualPlatform`, rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol ya modificado. `D:\Proyectos\API_dev`: `NO_DISPONIBLE` por denegación de acceso Git desde el entorno Tester; no bloquea pruebas ejecutables.
- **API exacta de DEV:** tar SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`, imagen manifest digest `sha256:ab4ed64f0678921d7b932df281aeee7e116564e834962dfcbb1d7291fbc463bb`. GET RAG Swagger por el forward local HTTP 200/v1; contratos selectables visibles. Es una comprobación de disponibilidad, no flujo de chat ni consulta de catálogo.
- **Candidato Angular exacto:** `spec006-angular-20261202-214504`, CandidatePath `evidence/suite-All-20261202-214504/candidate.json`, manifest SHA-256 `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`. Microsoft Edge headless 158.0.4370.45, perfil temporal Tester, loopback `127.0.0.1:4306`, Google Fonts bloqueado, sin navegador/sesión del PO.
- **Preflight propio:** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-214504\candidate.json'` — PASS 3/3; evidencia `evidence/retest-Preflight-20261202-214827/`.
- **All propio:** mismo comando con `-Mode All -CandidatePath ...` — PASS 22/22, mismo manifiesto. Evidencia `evidence/retest-All-20261202-214928/`; JSON `All-evidence.json`, matriz `cases.csv`, capturas escritorio/móvil y `visuals/computed-styles.json`.
- **Cobertura T037 demostrada:** `Tráeme todos los usuarios de HINEBA` presenta USERs, permite elegir uno y guarda sólo el correo; consulta con prefijo “El usuario…, ¿qué roles tiene en la aplicación EL FARO?” muestra aplicación/usuario correctos en fixture; encabezado USER y ROLE son independientemente seleccionables; la caja Roles recibe `ADMIN-ELFARO`, Usuarios conserva el correo; otras cajas, respuesta y borrador permanecen; ambos clicks no envían consultas. También pasan seis cajas iniciales, reemplazo, homónimos, inserción al cursor, retención del texto sin envío y limpieza por salida/recarga/logout. Sólo fixture sintético Angular.
- **API sintética propia:** `dotnet run --no-build --project Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` — las pruebas SPEC006 pertinentes pasan: resolver de listado/roles (incluido correo exacto + canonización `EL FARO`→`ELFARO`), referencias seleccionables por tipo, y USER heading/ROLE item independientes. Suite completa termina con 16 fallos ajenos a SPEC006 porque esta copia no trae rutas de otros SPEC/repositorios (`D:\Proyectos\specs\...`, `D:\Proyectos\API\...`, raíz Hineba, etc.). Log íntegro `evidence/TESTER-T037-api-suite.txt`; suite completa NO PASS.
- **Visual:** el delta T037 no modifica HTML/SCSS ni tokens; All guardó capturas 1440×900 y 390×844 y computeds. Badge observado usa la clase existente `badge bg-secondary`; texto blanco, background `rgb(0, 211, 199)`, fuente efectiva Arial por plataforma aunque CSS declara `Inter`. Este delta no cambia ese estilo; se preserva el límite de no inventar variantes.
- **Pendiente/bloqueo:** no se realizó chat funcional contra API DEV/catalog SQL real; no hay identidad/canal ni fixture/reset QA sintéticos autorizados para esa consulta. CT-29 permanece BLOCKED y ninguna evidencia sintética se presenta como resultado de catálogo real. Suite API con 16 fallos de paths externos necesita paquete de checkout completo para ser verde.
- **Dictamen:** `PARTIAL` para T037/DEV integrado; los recorridos sintéticos T037 pasan y el arranque independiente está acreditado. No `QA_PASSED`, no `READY_TO_CLOSE`, no cierre. Conservar CT-29 y los 16 errores externos como pendientes separados.

**Handoff Tester → Coordinator:** Preflight y All propios en manifiesto T037 exacto; cobertura sintética focalizada PASS, integración real permanece BLOCKED, suite API completa no-PASS por rutas externas ausentes.

## Retest independiente T038–T040 y revisión Chat68 — TEST-006-014

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Handoff:** Coordinator → Tester → Coordinator, mismo chat. **Dictamen:** PARTIAL; no READY_FOR_QA integrado, no QA_PASSED ni cierre.
- **Candidato Angular:** `spec006-angular-20261202-224130`, CandidatePath `evidence/suite-All-20261202-224130/candidate.json`, manifest SHA-256 `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; Edge headless 158.0.4370.45, perfil independiente temporal, Google Fonts bloqueado.
- **Preflight propio:** `Invoke-Spec006ClipboardSuite.ps1 -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-224130\candidate.json'` — PASS 3/3; evidencia `evidence/retest-Preflight-20261202-224224/`.
- **All propio:** mismo CandidatePath con `-Mode All` — PASS 22/22; `evidence/retest-All-20261202-224236/All-evidence.json`, `cases.csv`, capturas desktop/mobile y computed styles. El recorrido sintético de las seis cajas, selección, reemplazo, homónimos, inserción que conserva borrador y no envía, y limpieza por salida/recarga/logout pudo arrancarse y ejecutarse por Tester. No envía consultas a Mantarraya ni verifica contenido de chat.
- **API local sintética:** T038–T040 final 23/23 y LocalDB efímera 40/40; regresiones SPEC005 43/43 y SPEC004 7/7. El primer intento LocalDB conservado tuvo 39/40 porque el resolver genérico capturaba “Roles” antes de seguir el contexto. Development cambió el orden para ejecutar primero `TryFollowUp`; la regresión reejecutada pasa con Roles/Aplicaciones/Dispositivos y el catálogo Roles sin contexto. Evidencias de primer intento/retest: `evidence/chat68-localdb-spec005-current-source-20261202-retry2.txt` y `evidence/T038-T040-followup-fix-localdb.txt`.
- **Matriz 68:** `evidence/CHAT68_MATRIX_20261202.md` conserva IDs y preguntas exactas, precondiciones, resultado esperado/observado, capa, fixtures, comandos, candidato y referencia. La batería íntegra de prompts no se declara PASS: la mayoría sigue PARTIAL/BLOCKED; el retest B fue del harness sintético general y no envió cada consulta textual.
- **Retiro de flujo:** búsqueda estática de código actual API/Angular/pruebas en `evidence/retired-flow-source-audit-20261202.txt` dio cero coincidencias para códigos/frases retirados. Es sólo auditoría estática; los tres equivalentes del Explorador no se ejecutaron en Angular.
- **Bloqueo C:** `Test-NetConnection 127.0.0.1 -Port 11433` resultó `False`; no hubo autenticación/canal de QA ni reset de datos de integración. No se consultaron cuentas personales reales. Responsable de resolver: administrador/proveedor del ambiente QA; entregar túnel vigente, identidad de QA y fixture sintético reiniciable autorizado.
- **Límite candidato API:** el tar actual `evidence/SPEC006-T038-T040-20261202-r4.tar.gz`, SHA-256 `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864`, se creó y revisó, pero no se preparó ni envió. Los intentos A197 y r3 son paquetes anteriores y no representan el source actual.
- Tester acredita el arranque del candidato Angular sintético exacto, pero no de una combinación Angular/API DEV/SQL QA. Mantener `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`; CT de integración siguen BLOCKED y los que tienen evidencia de capas parciales permanecen PARTIAL.

**Handoff Tester → Coordinator:** Preflight 3/3 y All 22/22 PASS en Angular sintético aislado; API/SQL integrada y ejecución exacta de las 68 preguntas no acreditadas; matriz mantiene estados reales.

## Retest independiente T041 — TEST-006-015

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. Cambio de rol Coordinator → Tester → Coordinator en este chat.
- **Comando de build:** desde `D:\Proyectos\API_dev`, `dotnet build --no-restore Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` — PASS, 0 errores; seis avisos NU1902/NU1903 preexistentes. Log `evidence/TESTER-T041-build.txt`.
- **Comando de test:** `dotnet run --no-build --no-restore --project 'Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` — Tester recreó fixture LocalDB aleatorio desechable, PASS 41, FAIL 0, exit 0. `FaroSpec005_<guid>` se borra en finally; no consulta DEV ni datos reales. Log íntegro `evidence/TESTER-T041-LocalDB.txt`.
- **CT-49:** PASS en capa A sintética: “Todas” conserva `APPLICATION_USER`, app `SPEC005PQA_APP_A`, devuelve las dos membresías esperadas y no incrementa llamadas Foundry.
- **CT-50:** PASS en capa A sintética: sin contexto “Todas” solicita aclaración sin Foundry; tras expirar contexto, “Roles” pide nueva selección, no presenta resultados previos ni cae al catálogo global.
- Esta verificación es una ejecución Tester distinta de Development, pero en el mismo host/repositorio API_dev; la base de datos se recreó para el run. No equivale a integración Angular→Mantarraya→SQL DEV. La API fuente aún no está desplegada y el puerto de DEV no responde.
- **Dictamen:** PASS CT-49/50 sólo para A/LocalDB sintética; PARTIAL para T041 integrado. El arranque UI independiente TEST-006-014 sigue PASS 3/3 y All 22/22 en el manifiesto `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; no ejecuta API.

**Handoff Tester → Coordinator:** T041 A/LocalDB sintética PASS independiente; QA integrado C BLOCKED por API no desplegada, túnel/cuenta/fixture.

## Retest independiente final T041 — TEST-006-016

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. Tester repitió la verificación después del hardening de la respuesta incompleta a “Todas” sin contexto.
- **Build Tester:** `dotnet build --no-restore Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` — PASS, 0 errores; warnings de librerías/nullable preexistentes. Evidencia `evidence/TESTER-T041-r2-build.txt`.
- **Ejecución Tester:** `dotnet run --no-build --no-restore --project 'Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` — PASS 41, FAIL 0, exit 0. Nueva LocalDB aleatoria, fixture sintético creado/reiniciado/destruido; `evidence/TESTER-T041-r2-LocalDB.txt`.
- **CT-49:** PASS A sintético; “Todas” conserva aplicación y relación y no llama al clasificador.
- **CT-50:** PASS A sintético; sin contexto aclara; la respuesta incompleta “Roles” mantiene aclaración; con contexto expirado, “Roles” solicita nueva selección sin devolver resultados previos ni catálogo global.
- Independiente del proceso Development, en el mismo host API_dev; no es integración C ni valida la lista exacta de 68 consultas. Tester no usó catálogo real, Google ni navegador del PO.
- **Dictamen final:** CT-49/50 PASS en capa A; T041 integrado PARTIAL hasta despliegue autorizado y ejecución C. No QA_PASSED/cierre.

**Handoff Tester → Coordinator:** Build + LocalDB 41/41 PASS sobre el último source; capa C aún BLOCKED.

## Retest independiente Chat68 y cotejo visual — TEST-006-017

- **Fecha/zona:** 2026-12-02 · America/Mexico_City (ejecuciones 23:32–23:38-06). **Handoff:** Coordinator → Tester → Coordinator, mismo chat. **Dictamen global:** PARTIAL; no QA integrado ni cierre.
- **Git:** `D:\Proyectos\MarVirtualPlatform`, rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol preexistente modificado. No commit/push.
- **B — preflight autónomo:** candidato `spec006-angular-20261202-224130`, URL loopback `http://127.0.0.1:4306/administracion-accesos`, Edge 158.0.4370.45, manifest SHA-256 `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`, perfil aislado y Google Fonts bloqueado. `Invoke-Spec006ClipboardSuite.ps1 -Mode Preflight -CandidatePath '<candidate.json>'` — PASS 3/3, exit 0; evidencia `retest-Preflight-20261202-233804/` y `TESTER-Chat68-Preflight-20261203.txt`.
- **B — All:** mismo runner/candidato con `-Mode All` — PASS 22/22, exit 0. Verifica seis cajas vacías, relación/lista→selección→caja, selección tipada, reemplazo, homónimos, inserción que conserva borrador sin enviar y limpieza por salida, recarga y logout. Fixture reiniciable; no backend/API ni preguntas Chat68 por conversación. Evidencia `retest-All-20261202-233222/{All-evidence.json,cases.csv,visuals/}` y `TESTER-Chat68-rerun-20261203.txt`. Primer intento sin elevación no levantó loopback 4306; repetí el mismo runner con permiso local de red y pasó. No se usó navegador/sesión PO.
- **A — LocalDB sintética:** `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` — 41 PASS, 0 FAIL, exit 0; se recrea fixture aleatorio desechable. Log `TESTER-Chat68-LocalDB-20261203.txt`.
- **A — resolvers/presentación:** mismo proyecto con `-- --filter SPEC006` — 23 PASS, exit 0. Log `TESTER-Chat68-SPEC006-20261203.txt`. Cubre los seis listados genéricos a nivel intent (entradas 27–32), rol+aplicación estructurados y los patrones de consulta por correo. El filtro conserva explícitamente frases específicas fuera del resolver genérico. No comprueba resultados C ni fixture real de esas 68 entradas.
- **Visual CT-006-23:** Tester comparó la imagen del candidato en escritorio/móvil y los valores computed con Figma 1:40 / Badge `25:1096`, la decisión de precedencia Q-003 y el archivo de plantilla `Plantilla/angular/src/assets/scss/components/_badge.scss`. **FAIL** por padding: esperado 4×7.2 px, observado 3.675×6.825 px. Fondo, texto, tamaño, peso y radio sí coinciden. CSS declara Inter; CDP lista Arial como fuente renderizada con Google bloqueado y no hay Inter local revisada: apariencia tipográfica queda PARTIAL. Informe y evidencia: `evidence/TESTER-Chat68-visual-diff-20261202.md`.
- **C — preflight de integración DEV:** sondeos TCP sin autenticación desde este entorno dieron `127.0.0.1:4200`, `127.0.0.1:15009` y `127.0.0.1:11433` cerrados. No se intentó iniciar sesión, consultar SQL ni usar datos personales. Sin canal/cuenta QA y reset sintético; no se pudo abrir Angular→Mantarraya→SQL. El anexo identifica responsables y requisitos mínimos; evidencia en `TESTER-Chat68-visual-diff-20261202.md`.
- **Chat68:** matriz actualizada con cobertura de cada capa. Estados globales continúan 0 PASS / 44 PARTIAL / 24 BLOCKED; C=68 BLOCKED. No se elevaron preguntas por pruebas de parser/harness cuando no se ejecutó la conversación exacta ni la relación completa.
- **Gates:** `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. CT-006-23 falla; integración C bloqueada; r6 aún no está desplegado (SHA exacto pendiente de aprobación PO).

**Handoff Tester → Coordinator:** entregar DEF-006-009 a Development para corrección del padding nativo y retest CT-23; pedir al administrador/proveedor QA forward vigente, identidad de prueba por canal autorizado y fixture sintético reiniciable. Mantener fuente Inter bloqueada hasta localizar recurso local aprobado/decisión PO. No cerrar SPEC006.

## Retest independiente del Badge y Chat68 — TEST-006-018

- Fecha/zona: 2026-12-02 · America/Mexico_City (corridas 23:45-06). Handoff: Coordinator → Tester → Coordinator, mismo chat. Dictamen: CT-23 PARTIAL tras retest de padding; Chat68 global PARTIAL; no QA integrado ni cierre.
- Candidato Angular exacto: spec006-angular-20261202-234318; evidence/suite-All-20261202-234318/candidate.json; manifest SHA-256 DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A; Edge 158.0.4370.45; URL http://127.0.0.1:4306/administracion-accesos; perfil aislado, Google Fonts bloqueado.
- Preflight propio: pwsh -NoProfile -File D:/Proyectos/MarVirtualPlatform/specs/006-portapapeles-visual-chat/tests/Invoke-Spec006ClipboardSuite.ps1 -Mode Preflight -CandidatePath D:/Proyectos/MarVirtualPlatform/handoffs/006-portapapeles-visual-chat/evidence/suite-All-20261202-234318/candidate.json — PASS 3/3, exit 0; evidence/retest-Preflight-20261202-234507/ y TESTER-Chat68-Badge-Preflight-20261203.txt.
- All propio: mismo runner/candidato con -Mode All — PASS 22/22, exit 0; evidence/retest-All-20261202-234527/ y TESTER-Chat68-Badge-All-20261203.txt. Confirma recorrido sintético con fixtures reiniciables; no envía las 68 preguntas a Mantarraya.
- Retest CT-006-23 / DEF-006-009: Tester cotejó capturas desktop/mobile y computed con Q-003 y PreClinic Angular _badge.scss. Fondo rgb(0,211,199), texto blanco, 10.5 px/700/línea 10.5, radio 4.8 px, padding 4px 7.2px, vertical-align middle, alto 18.5 px: conforme con la plantilla. Corrección de padding/alineación confirmada en candidato local; TEST-006-017 FAIL conservado como historial.
- Límite visual: font-family CSS incluye Inter, pero CDP lista Arial como fuente renderizada con Google bloqueado; la plantilla no tiene Inter local revisada. Por eso la apariencia Inter y algunos estados/foco quedan PARTIAL; no descargué ni sustituí fuentes.
- Preflight C revalidado: TCP 127.0.0.1:4200, 127.0.0.1:15009 y 127.0.0.1:11433 cerrados. No usé sesión personal, identidad real, SQL ni datos reales. Responsable de conectividad/cuenta/fixture: administrador/proveedor QA; requisito mínimo: forward API, cuenta de prueba por canal aprobado y fixture sintético reiniciable. Enviar r6 sigue esperando SHA exacto aprobado.
- Chat68: las evidencias A/B se documentan en la matriz. Global sigue 0 PASS / 44 PARTIAL / 24 BLOCKED; A 22/23/23, B 2/36/30, C 0/0/68. No se promovieron preguntas con sólo evidencia de parser o del harness.
- Gates: READY_FOR_QA=NO, IN_QA=NO, QA_PASSED=NO, READY_TO_CLOSE=NO; CT-006-23 PARTIAL, C BLOCKED. SPEC006 permanece abierto.

Handoff Tester → Coordinator: DEF-006-009 corregido y retestado PASS en candidato Angular local; sostener CT-23 PARTIAL por fuente/estados pendientes. No hay preflight de integración DEV; mantener responsables y requisitos indicados. No cerrar SPEC006.

## Retest de disponibilidad DEV r6 — TEST-006-019

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Coordinator → Tester → Coordinator en el chat vigente. **Clasificación:** PARTIAL de disponibilidad; CT-006-27 funcional permanece BLOCKED.

- **Candidato esperado:** release r6, tar SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`; imagen de Enviar manifest `sha256:b63fa74939011aa8c529aa9cb93cd8b08719d32653ec5c4595006cac972f0441`. Development reporta desplegado por runbook a mantarraya-dev `.188` y validado con Swagger; evidencia `DEV_REPORT.md` DEV-006-034 y `evidence/DEV-r6-Enviar-20261203.txt`.
- **Comprobación Tester propia:** `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.188` respondió Swagger sano. GET `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` = HTTP 200, título `RAG-MarVirtual`, versión `v1`, ruta `/api/RAG-MarVirtual/chat` presente. Evidencia: `evidence/TESTER-r6-DEV-smoke-20261203.txt`.
- **Control de acceso, sin datos:** POST sintético `{}` sin token a `/api/RAG-MarVirtual/chat` devuelve HTTP 401. No se envió pregunta, token, ni filtro y no se ejecutó consulta de catálogo/SQL. Esto confirma rechazo anónimo, no funcionamiento autenticado.
- **Bloqueo del recorrido Angular:** el listener `localhost:4200` no está activo en esta sesión. El candidato Angular sintético independiente del reporte TEST-006-018 permanece accesible en harness `4306`, Preflight 3/3 y All 22/22 PASS; no se conectó al API DEV ni equivale a CT-27. Falta cliente Angular servido por `4200`, identidad de QA/canal autorizado y fixture de catálogo sintético reiniciable en DEV. Sin esos requisitos no se ejecutaron los cuatro flujos concretos de CT-27 ni las 68 conversaciones.
- **Dictamen:** release/Swagger accesibles; interacción API anónima correctamente rechazada; CT-006-27 y C de las 68 entradas siguen BLOCKED para la función integrada. Responsable: administrador/proveedor QA para iniciar/entregar cliente y canal de prueba con identidad sintética; proveedor de datos para fixture/reset. Development mantiene servicio desplegado. Sin SQL, credenciales, sesiones personales, Google ni producción.

No promover `READY_FOR_QA`, `QA_PASSED` ni cierre. La capa A/B previa y los resultados visuales de TEST-006-018 se mantienen sin cambios.

### Actualización del preflight postdespliegue — TEST-006-020

TCP a `127.0.0.1:11433` está abierto, pero no se ejecutó autenticación SQL ni lectura. SSMS estaba abierto y `Get-Secret` no estaba disponible. El listener Angular `127.0.0.1:4200` sigue cerrado. Evidencia de sólo metadata `evidence/DEV-r6-preflight-safe-checks-20261203.txt`; el endpoint Swagger/401 de TEST-006-019 continúa vigente. Responsable del preflight: Development cuando el administrador/usuario cierre SSMS y habilite el almacén de secretos autorizado. Responsable de CT-27: administrador/proveedor QA para Angular, identidad sintética y fixture/reset. Dictamen funcional sigue BLOCKED.

## Retest de activación por teclado — TEST-006-021

Tester inició Edge headless con perfil temporal y sirvió el código fuente actual mediante `npm run ng -- serve --configuration spec006-harness`; Google Fonts quedó bloqueado. La comprobación usa el harness sintético de workspace, no el directorio de artefactos estáticos del CandidatePath. El manifest `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A` se conserva como referencia visual previa, no como artefacto servido por este test. La referencia de aplicación expone `role=button`, `tabindex=0`; Enter seleccionó `HINEBA` y Espacio reemplazó por `HINEBAAPP`. El contador de solicitudes permaneció igual durante ambas activaciones (1 tras la primera consulta sintética; 2 tras la segunda); no se envió ninguna consulta adicional. Resultado PASS de las comprobaciones ejecutadas; evidencia reproducible `evidence/TESTER-Chat68-keyboard-smoke.mjs` (SHA-256 `1D15872962BEC8C7ED54773F7CEC3B0FAD8372CA508E0D78172F0873807A0D5D`) y JSON `evidence/TESTER-Chat68-keyboard-20261203.json`.

**Límite:** no se recorrió el orden de tabulación real, no se completó el cotejo del nombre accesible ni se verificó visualmente el indicador de foco. CT-006-24 sube de BLOCKED a PARTIAL, sin PASS. El runner presentó un intento inicial bloqueado por permiso de loopback y un cierre EBUSY del perfil temporal; se repitió y quedó PASS en ejecución aislada. No se consultó DEV ni SQL.


### Revalidación Angular/proxy — TEST-006-022

El usuario informó disponible `localhost:4200`. Tester confirmó GET `http://localhost:4200/administracion-accesos` HTTP 200. El listener acepta `::1:4200`; `127.0.0.1:4200` no responde, por lo que la URL válida es `localhost`. POST vacío sin token a `http://localhost:4200/api/RAG-MarVirtual/chat` devolvió 401; la ruta proxy alcanza el endpoint protegido del API. Swagger RAG directo por `127.0.0.1:15009` permanece HTTP 200. No se envió pregunta, no se usaron credenciales, no se consultó SQL.

El insumo Angular/proxy queda verificado. CT-006-27 y las 68 preguntas siguen BLOCKED para resultado funcional: falta identidad QA autorizada y fixture de catálogo sintético reiniciable. Responsable: administrador/proveedor QA y proveedor de datos. Evidencia: `evidence/TESTER-angular-proxy-20261203.txt`. No subir `READY_FOR_QA` ni cerrar.

## Retest independiente de regresiones de consultas — TEST-006-023

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Development → Tester → Coordinator, mismo chat. **Dictamen:** PASS sólo para capa sintética local; C integrado sigue BLOCKED y suite API amplia no pasa por faltantes externos.
- **Fuente verificada:** `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs`, SHA-256 `7162F4C25FA7A99DD7F74B2B2231EAF4EAA9AB495438AE28EC188D1A08FFE54D`. Es una revisión local posterior al r6 activo (`EC93A4716A604A34CFACC10E8D4DF012C38B34874F799B458CFA187584C5F9D0`); no representa el código actualmente desplegado en DEV.
- **Regresión SPEC006:** `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --filter SPEC006` — **23/23 PASS**, exit 0. Evidencia propia íntegra `evidence/TESTER-regression-SPEC006-20261203.txt`. Incluye: lista HINEBA con la coletilla «y a qué tienen acceso» conserva `APPLICATION_USER/RIGHT_TO_LEFT` y el filtro HINEBA; «Busca al usuario de Carlos Delgado» conserva el nombre como sujeto sin interceptar una lista; roles de `[EMAIL REDACTADO]` en REVANNCHA conserva email y aplicación exactos; «qué roles tiene TURNNO» sigue en el catálogo de roles; listados genéricos de seis entidades, filtros por rol/aplicación, homónimos, presentación/selección, permisos y contexto permanecen cubiertos por la suite.
- **Regresión con fixture reiniciable:** `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` — **41/41 PASS**, exit 0. Evidencia propia `evidence/TESTER-regression-LocalDB-20261203.txt`. El ejecutor crea y elimina una LocalDB aleatoria con datos sintéticos; incluye ambas direcciones de las seis relaciones, homónimos, usuario exacto, roles por aplicación, seguimientos y autorización/contexto. No usó SQL DEV ni datos personales.
- **Suite API amplia:** `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj'` — **16 pruebas FAIL**, exit 1, todas por contratos/scripts/árboles de otros SPEC o repositorios ausentes del entorno (`D:\Proyectos\specs\...`, `D:\Proyectos\Database\...`, `D:\Proyectos\API\...`, raíz HINEBA). Las comprobaciones SPEC004/005/006 mostradas en esa corrida pasan. Evidencia íntegra `evidence/TESTER-API-suite-amplia-20261203.txt`. Estos fallos de entorno no se atribuyen a las consultas de Faro, pero la suite completa no se puede declarar PASS.
- **Límite de capa:** estas comprobaciones validan el parser, intención, filtro, proyección y recorridos contra fixtures sintéticos; no enviaron las tres preguntas a la API DEV autenticada ni demostraron las 68 conversaciones end-to-end. El paquete r6 está desplegado, pero no contiene la revisión de fuente SHA `7162…`; el nuevo source no se activó ni se consultó con identidad real. La autorización previa de envío no identifica esta nueva revisión/paquete.
- **Pendientes/gates:** conservar CT-006-27 y las consultas Chat68 como PARTIAL/BLOCKED hasta prueba por Tester contra candidato exacto, Angular→API y fixture QA sintético reiniciable. Responsable: Development debe preparar candidato con SHA exacto; Coordinator solicitará autorización PO para `Enviar` si el candidato se propone a DEV. Administrador/proveedor QA debe habilitar identidad sintética y reset para integración. No `READY_FOR_QA`, `QA_PASSED` ni cierre.

Snapshot previo a este addendum: `snapshots/TEST-006-023-before-20261203/TEST_REPORT.md`.

## Preflight propio de login y arranque QA en DEV — TEST-006-024

- **Fecha/zona:** 2026-12-03 · America/Mexico_City (11:08). Asignación de Coordinator en el mismo chat; ejecución Tester en perfil de Edge aislado.
- **Comando:** `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-ChatQA-auth-preflight.mjs` desde la raíz del workspace. Exit 0; resultado `PASS_AUTH_STARTUP_ONLY`.
- **Destino:** Angular `http://localhost:4200` y proxy `/api` configurado hacia DEV `127.0.0.1:15009`; no se abrió ninguna URL de producción. Edge `158.0.4370.45`, perfil temporal nuevo.
- **Resultado observado:** `/api/auth/login` HTTP 200; ruta protegida `/administracion-accesos` quedó abierta con el campo del chat visible; `/api/auth/refresh` y `/api/auth/my-screens` HTTP 200; `/api/auth/logout` HTTP 200. El chat inició con cero mensajes y cero botones seleccionados. No se envió pregunta al chat.
- **Secreto/sesión:** se leyó la entrada autorizada de Secrets en memoria. No se guardaron credenciales ni tokens en evidencia. Se cerró sesión por el endpoint existente, se borró `sessionStorage` y se eliminó el perfil Edge temporal. Se conservó la identidad y sus roles existentes; no se usó la cuenta de la captura, sesión del PO o Google login.
- **Evidencia:** `evidence/TESTER-ChatQA-auth-preflight-20261203.json` (sólo URL/status, versión Edge y checks; sin PII ni tokens) y runner propio `evidence/TESTER-ChatQA-auth-preflight.mjs`.
- **Dictamen acotado:** PASS para inicio de sesión y autorización de la ruta Faro en DEV (CT-006-52). CT-006-51 queda PARTIAL porque su criterio integrado también requiere una consulta sintética y repetible; no se envió ninguna sin fixture aislado. Los 68 casos de Chat68 continúan C=BLOCKED. No es `READY_FOR_QA`, `QA_PASSED` ni cierre.
- **Bloqueo vigente:** falta una DB/origen sintético aislado con comando `Load/Reset/Verify`, enlazado a la instancia API candidata. Responsable: custodio SQL/datos y custodio API/DEV; Development prepara y documenta el bootstrap/fixture. La DB DEV compartida no se consultó.

Snapshot previo: `snapshots/TEST-006-024-before-20261203/`.

## Preparación del smoke de repetibilidad — TEST-006-025 — 2026-12-03

- Tester preparó `evidence/TESTER-ChatQA-reset-smoke.mjs`; `node --check` PASS. Abre Edge headless con perfil aislado, inicia sesión desde Secret en memoria, envía «Dame las aplicaciones de SPEC006CHAT68QA_COMPANY» por Angular→proxy DEV, ejecuta `Reset` y `Verify`, repite la consulta, compara respuestas y cierra sesión. Evidencia sólo guarda status, hashes e indicadores sintéticos.
- **No ejecutado:** Development `Load` fue detenido por el guard al detectar SSMS abierto, antes de `sqlcmd`. La base no tiene todavía el fixture verificado; no se envió pregunta al chat. CT-51 PARTIAL; CT-53 y C=68 BLOCKED.
- Requisito mínimo: el usuario local cierra SSMS sin detener el túnel; Development corre `Load` + `Verify`; Tester ejecuta el comando anterior. Si coincide, continúa con los 68.

## Retest integrado T044 y regresión de rol FARO_ADMIN-ELFARO — TEST-006-026

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Asignación:** Coordinator → Tester → Coordinator, mismo chat. **Destino:** Angular `http://localhost:4200` → proxy DEV → API T044 / `MarVirtualDb_Dev`; Edge headless, perfil temporal aislado; cuenta QA de Secrets, sin guardar token/credenciales.
- **Preflight propio:** Login HTTP 200; logout HTTP 200. Fixture antes y después: Reset y Verify PASS. Resumen sintético verificado por Development: DB `MarVirtualDb_Dev`, principal `marvirtual_dev`; el runner no escribe secretos en la evidencia.
- **Corrección solicitada y retest:** R1 «¿A qué pantallas tiene acceso con el rol SPEC006CHAT68QA_ADMIN-ELFARO?» y R2 «El rol SPEC006CHAT68QA_ADMIN-ELFARO a qué pantallas tiene acceso?» devolvieron HTTP 200, intención `SCREEN_ROLE`, `results`, una pantalla sintética enlazada, referencia seleccionable presente; ambos PASS. Son los equivalentes sintéticos de las dos frases reportadas sobre `FARO_ADMIN-ELFARO`.
- **Recorrido de portapapeles R3:** respuesta con resultado de rol; clic sobre resultado seleccionó el tipo estructurado ROLE; la caja mostró `SPEC006CHAT68QA_ADMIN-ELFARO`. El segundo clic sobre la ficha insertó ese valor en `¿A qué pantallas tiene acceso con el rol ?`, conservando prefijo y `?`. El contador de requests no aumentó con ninguno de los dos clics. Sólo el envío explícito produjo la consulta `SCREEN_ROLE` y la pantalla sintética esperada. R3 PASS.
- **Chat68:** la corrida completa previa T044 observó 68/68 casos con HTTP 200 y sin errores de transporte; ver `evidence/TESTER-Chat68-DEV-T044-final2-20261203.json`. El artefacto final de este retest `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json` preserva esos 68 registros, vuelve a ejecutar Reset/Verify y añade R1/R2/R3. Resultado total `EXECUTED_REQUIRES_EXPECTED_RESULT_REVIEW`: aún se requiere cotejar el expected result de todos los casos; no se declara 68/68 PASS funcional.
- **Comando reproducible:** `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-DEV-20261203.mjs`. Requiere `localhost:4200`, Edge en la ruta configurada, Secrets local con las entradas QA y DB development, y el túnel DEV disponible. Para repetir sólo R1–R3, definir `SPEC006_EVIDENCE_PATH` a un JSON existente de Chat68 y `SPEC006_RERUN_CASES=''` antes del comando. No se utiliza Google, navegador personal ni datos de personas reales en esta suite.
- **Corrección del harness:** la regresión R3 ejecuta y verifica por separado los dos clics establecidos por el flujo: resultado → caja; ficha de caja → borrador. La demora Angular se espera antes de leer y enviar. Los intentos exploratorios anteriores `final3`–`final8` se conservan; `final9` es el resultado vigente y PASS para R1–R3.
- **Dictamen:** CT-006-54 PASS integrado focalizado; preflight de arranque cumplido para este retest. `READY_FOR_QA=YES`, `IN_QA=YES` para el retest T044/Chat68 disponible. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`: falta revisión funcional esperada para los 68 y permanecen los pendientes/cotejos generales de SPEC006. Sin cambio de SQL, SP, permisos o producción.

**Evidencia vigente:** `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`; ejecución completa conservada: `evidence/TESTER-Chat68-DEV-T044-final2-20261203.json`.

## Smoke de repetibilidad Angular→API T044 — TEST-006-027

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Ejecutor:** Tester, Edge headless y perfil temporal aislado. **Destino:** `localhost:4200` → proxy DEV → API T044 / `MarVirtualDb_Dev`.
- **Comando:** `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-ChatQA-reset-smoke.mjs`.
- **Consulta:** `Dame las aplicaciones de SPEC006CHAT68QA_COMPANY`.
- **Resultado:** login/logout HTTP 200; consulta 1 HTTP 200 (`COMPANY_APPLICATION`, dos aplicaciones sintéticas); Reset exit 0; Verify exit 0; consulta idéntica 2 HTTP 200 con misma intención, encabezado, recuento y SHA-256 de la respuesta. `responsesMatch=true`; perfil temporal limpiado y credenciales/tokens no persistidos. Dictamen `PASS_QUERY_RESET_REPEAT`.
- **Evidencia:** `evidence/TESTER-ChatQA-reset-smoke-20261203.json`; respuestas iguales SHA-256 `9A1487496342C66536A56DF46441E7BAD92B1964AE00090970B2E31823D03E6F`. Incluye metadata de base y principal del fixture, sin secretos.
- **Dictamen acotado:** CT-006-53 PASS para consulta→Reset→Verify→misma consulta repetible. Combinado con CT-006-54 PASS (R1/R2/R3) cumple el smoke de integración solicitado. La matriz Chat68 conserva 68/68 respuestas HTTP 200, pero no se promueve a PASS funcional global hasta cotejar expected result por caso. `QA_PASSED=NO`; SPEC006 permanece abierto.

## Cotejo de contenido Chat68 contra el modelo e-R y DB DEV — TEST-006-028

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Fuente:** corrida Tester T044 autenticada desde Angular (`TESTER-Chat68-DEV-T044-final11-20261203.json`) y `MarVirtualDb_Dev`. **Estado:** contenido parcialmente revisado; 68/68 HTTP 200 no equivale a contenido correcto.

- Ejecuté `Invoke-Spec006DevFixture.ps1 -Action Verify`: `VERIFY_PASS` en `MarVirtualDb_Dev` con principal `marvirtual_dev`; verificación limitada a conteos del prefijo fixture, no cambió datos. SSMS estaba cerrado.
- Ejecuté SELECT agregados de solo lectura. Resultado: 5 compañías activas, 10 aplicaciones activas, 27 pantallas activas, 23 roles activos, 72 usuarios activos/no bloqueados/no eliminados, 15 usuarios activos HINEBA, 4 vínculos de apps para la compañía GeneralCompanies HINEBA, 6 apps distintas en relaciones CompanyApplications, 97 registros de dispositivos activos. Para fixture: dos homónimos con membresía HINEBA y cero roles; User01 tiene un dispositivo y User04 ninguno. No se copiaron valores personales, tokens ni filas a los reportes.
- Auditoría por pregunta: **2 PASS acotados (35, 60), 6 FAIL (27, 28, 33, 39, 42, 55), 60 PARTIAL**. La evidencia de corrida no persiste texto ni filas renderizadas, sólo hashes/conteos/clase; los PARTIAL requieren retest con cotejo relacional saneado. El desglose de 68 IDs, observado, contraste de DB y limitación está en `evidence/TESTER-Chat68-content-review-20261203.md`.
- FAIL: los listados genéricos de compañías/apps devuelven 4/6 por usar CompanyApplications cuando se esperan los catálogos activos 5/10; “pantallas de HINEBA” pregunta aclaración pese a que la relación App→Screen selecciona HINEBA y DB cuenta 4; “roles de Homonimo en HINEBA” da vacío pese a dos candidatos y debe desambiguar. DEF-006-012..014.
- Los conteos de usuarios HINEBA (15), pantallas (27), roles (23), usuarios elegibles (72), dispositivos (97), membresías en APP_A (2), relación HINEBA Company→Apps (4), asignaciones sin rol en HINEBA (0) y dispositivos sintéticos (User01=1, User04=0) concuerdan donde la corrida permite comparar el conteo. Esto no valida el contenido exacto de cada etiqueta.
- Casos 04, 40, 41, 43, 44, 46, 48 y 62 (y seguimientos 58–64) no prueban con fidelidad la selección de badges: el runner escribió la etiqueta como mensaje normal en vez de hacer clic en el resultado estructurado e insertarlo. Mantener PARTIAL y repetir con el gesto real de la interfaz.
- **Duda al PO — caso 65:** qué significa “a qué tienen acceso”: membresía a HINEBA, roles o pantallas visibles. Pregunta de aclaración enviada; mantener PARTIAL hasta su respuesta.

**Dictamen:** no aprobar fidelidad funcional de Chat68 todavía. `QA_PASSED=NO`; SPEC006 permanece abierto. Development debe corregir DEF-006-012..014 y Tester retesta los defectos más las secuencias de badges con comparación saneada contra SQL. No se cambió SQL/SP, datos, permisos ni producción.

## Regresión independiente de Q-020 mientras T052 está bloqueada — TEST-006-029

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Asignación:** Coordinator → Tester en el chat vigente. **Alcance:** casos sintéticos que no requieren el agente real `faro-control-accesos` v4. Ninguna de estas pruebas acredita T052 ni la integración angular del agente.
- **Catálogo directo SPEC006:** `DOTNET_CLI_TELEMETRY_OPTOUT=1 dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec006-catalog` — **14/14 PASS**. Incluye auth/scope, modos de query, seguridad de entrada, contrato/facets, seis tipos de entidad, listados genéricos deterministas, homónimos, metadatos seleccionables, filtro de campos sensibles y compatibilidad/historial serializado. Log propio `evidence/TESTER-Q020-independent-catalog-20261203.txt`, SHA-256 `27755A495911719FD84883DD593AFEB6E10B8AAC25E6E26F49C0C94299C5623A`.
- **Regresión SPEC006 completa:** mismo comando con `--filter SPEC006` — **25/25 PASS**. Es harness local sintético; incluye un test que usa un proveedor Foundry simulado, por lo que se conserva como regresión de contrato y no como prueba independiente del agente real. Log `evidence/TESTER-Q020-independent-SPEC006-20261203.txt`, SHA-256 `DC0D10540DA9663DC1060250899D6778613054A89B04F668461E8593B12B9E39`.
- **Fixture LocalDB aislado:** comando con `--spec005-local 'D:\Proyectos\API_dev'` — **50/50 PASS**. La LocalDB es efímera/sintética y no es `MarVirtualDb_Dev`; el conjunto incluye pruebas históricas con proveedor/modelo simulado, sin invocación del agente real. Log `evidence/TESTER-Q020-independent-LocalDB-20261203.txt`, SHA-256 `124D5B8704853D3DD3FA4EAA7DFBB522456AC58788DCFC3BB2927F3E441AB4AA`.
- **Reintentos de entorno:** bajo sandbox los primeros intentos fueron bloqueados antes de evaluar las pruebas (socket localhost denegado; LocalDB no pudo crear instancia automática). La repetición fuera de sandbox con el permiso de ejecución aprobado pasó; el historial de fallo ambiental no se cuenta como fallo de producto.
- **Límites:** no hubo llamada a Foundry, al API DEV, Angular, `MarVirtualDb_Dev` ni a datos reales. No se verificó la identidad/runtime ni el permiso del agent endpoint. T052 continúa bloqueada por separado; T053–T056 no quedan habilitadas por estos resultados. Chat68 aún requiere el cotejo por contenido ya descrito en TEST-006-028 y las correcciones/retets pendientes.
- **Dictamen Tester:** PASS acotado para las tres suites sintéticas ejecutadas; sin cambio al estado de T052, al contenido global Chat68 ni a los gates `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. SPEC006 sigue abierto.

Snapshot previo al addendum: `snapshots/TEST_REPORT-v007.md`.

## Preparación independiente T056 — Q-020 / CT-006-57

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Estado:** `PREPARADO_NO_EJECUTADO`; no es un dictamen de integración. Se esperará el handoff explícito del Coordinator después de T055 PASS.
- **Runner:** `evidence/TESTER-Q020-DEV-20261203.mjs`. `node --check` pasó. El runner requiere `SPEC006_T055_READY=YES` y un SHA-256 de 64 caracteres de T055 antes de navegar o ejecutar fixture. Usa Angular/proxy, cuenta QA local autorizada en memoria, perfil temporal aislado y fixture sintético existente; no imprime el secreto ni persiste tokens. El comando condicionado y las ramas están en `evidence/TESTER-Q020-T056-preparacion-20261203.md`.
- **Fixture:** script revisado `specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1`; el runner sólo llamará `Verify`/`Reset` sobre el prefijo `SPEC006CHAT68QA` de `MarVirtualDb_Dev`, con la entrada local `DB development`. En esta preparación no se ejecutó SQL, Reset, Verify, login QA ni consulta a DEV.
- **Cobertura prevista:** catálogo determinista debe reportar header `X-Faro-Agent-Calls=0`; reformulación real con el usuario sintético Carlos y REVANNCHA debe reportar `1` y los marcadores esperados; regresión determinista debe reportar `0`. Aclaración/fuera-de-alcance sólo se cotejan si la v4 real produce esas ramas. Error/JSON inválido y principal autenticado no autorizado dependen de evidencia backend T054; no se simulan desde el navegador.
- **Límites explícitos:** el header cuenta sólo solicitudes HTTP al agente, no SP. La solicitud v4 de T052/T054 y el digest desplegado de T055 se acreditan por separado; no se inferirá versión interna de Azure desde el header ni se afirmará que el SHA declarado identifica por sí solo la imagen atendiendo el tráfico.
- **Precondición pendiente:** no se recibió el paquete/handoff T055 con build y suites, SHA/image digest activos, smoke v4 y rollback manual. Coordinator indicó no iniciar integración hasta su entrega. Por tanto CT-006-57 permanece pendiente, sin `READY_FOR_QA`, `QA_PASSED` ni cierre atribuido por esta preparación.

Snapshot previo al addendum: `snapshots/TEST_REPORT-v008.md`.

## QA parcial de consultas deterministas Q-020 — TEST-006-030

- **Fecha/zona:** 2026-12-03 18:05 · America/Mexico_City. **Asignación:** Coordinator autorizó investigación parcial en r3, sin esperar aprobación T055 completa; restringida a consultas deterministas que no llaman al agente. **Estado global Q-020:** parcial; T055/CT-57 siguen pendientes.
- **Candidato:** r3, SHA-256 `6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1`, manifest reportado por Coordinator `ea73e0d9552aabb91b610d44bb004bc8ef29a5f0f0391fd9286b0533dfa8cfca`. Atribución de imagen activa reportada por Coordinator; Tester no pudo comprobar digest de la imagen que atendió el tráfico. El smoke de agente asociado falló con timeout antes de Responses, no es parte de esta corrida.
- **Comando reproducible:** `$env:SPEC006_T056_MODE='DIRECT_ONLY_INVESTIGATION'; $env:SPEC006_CANDIDATE='6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1'; $env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q020-T056-direct-<fecha-hora>.json'; node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q020-DEV-20261203.mjs'`. Exit 2 representa la marca deliberada `PASS_LIMITED_DIRECT_ONLY`; no es un error de los casos ni PASS de suite completa.
- **Resultado Tester:** 3/3 casos directos PASS. (1) catálogo sintético `COMPANY_APPLICATION`, Apps A/B visibles, header `X-Faro-Agent-Calls=0`; respuesta SHA-256 `9A1487496342C66536A56DF46441E7BAD92B1964AE00090970B2E31823D03E6F`. (2) roles de Carlos en REVANNCHA: `ROLE_USER`, marcadores sintéticos de usuario/rol/aplicación presentes, header 0; SHA-256 `F8A6531BF5492C434FA6231225F3FE791F917B1A610854DF96838AC5A8BAFA20`. (3) roles de Carlos en HINEBA: intención válida `ROLE_USER`, mensaje vacío esperado ya que el fixture no le asigna HINEBA, header 0; SHA-256 `3C994072DDAC0385D87DC703D4FD0F9CB2A23EEDDA38F705BE3CF1BBA5075EA3`.
- **Autenticación/fixture:** entrada QA ELFARO autorizada tomada del almacén local en memoria. Verify/Reset/Verify por cada caso y restauración final pasaron con `MarVirtualDb_Dev`; Angular login 200, Swagger y ruta RAG 200, logout 200, perfil temporal Edge eliminado. No se mostraron credenciales ni se persistieron tokens. Evidencia completa `evidence/TESTER-Q020-T056-direct-20261203-retry.json`.
- **Fallo ambiental previo:** primer intento se detuvo antes de login por restricción sandbox de socket SQL local; evidencia `evidence/TESTER-Q020-T056-direct-20261203.json`. Se repitió una sola vez con permiso de red local, sin cambio en casos ni datos reales.
- **Límites/dictamen:** los tres directos no invocaron Foundry; header 0 confirma sólo el contador HTTP del agente según la instrumentación candidata, no conteo de SP. Sin versionado interno observado ni comprobación independiente de digest activo. No se ejecutaron la reformulación real, aclaración, fuera-de-alcance, fallo del proveedor ni seguridad de operador; dependen del resultado del agente real o de T054. T055 sigue bloqueada por smoke de agente timeout; no marcar `READY_FOR_QA`, `QA_PASSED` ni cierre por este parcial.
- **Runner actualizado:** `evidence/TESTER-Q020-DEV-20261203.mjs` requiere el modo explícito `DIRECT_ONLY_INVESTIGATION` y SHA r3 exacto para esta investigación, y etiqueta el resultado `PASS_LIMITED_DIRECT_ONLY`. Modo completo mantiene el guard de handoff T055.

Snapshot previo al addendum: `snapshots/TEST_REPORT-v010.md`.

## Investigación focal Angular r4 — TEST-006-031

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Asignación:** Coordinator autorizó sólo un caso directo y el respaldo por error ortográfico contra r4, sin atribuir `READY_FOR_QA` a T055.
- **Candidato declarado:** r4 SHA `FF4030A759564A76036DAF5E46E8DD28BE46F93C7FE1BF1809F72C354380E02A`, manifest reportado por Coordinator `02c2cb3c30b58f8994927bab2217ca790580cbee3b72313d3daba80b016469fe`; no es verificación independiente del digest de imagen que atendió tráfico.
- **Caso directo independiente:** catálogo sintético por Angular 200, `COMPANY_APPLICATION`, Apps A/B esperadas y header `X-Faro-Agent-Calls=0`. Login QA, Swagger y ruta de chat respondieron 200. Evidencia parcial `evidence/TESTER-Q020-T056-r4-focused-20261203.json`.
- **Caso de respaldo:** consulta con typo `usasario` empezó; la primera corrida quedó bloqueada por el harness al esperar una burbuja del assistant. Evidencia registra ese bloqueo, no una respuesta de API del agente. Corregí la sincronización para observar el response HTTP y el header de identidad sólo si coincide `AADSTS` + seis dígitos. El único reintento justificado terminó por `FATAL ERROR: ... JavaScript heap out of memory`, exit 134, antes de escribir evidencia. `NODE_OPTIONS` está sin establecer; no se hicieron más intentos.
- **Dictamen Tester:** el directo observado es PASS. El respaldo sigue `BLOCKED_NO_INDEPENDENT_HTTP_EVIDENCE`; no se atribuye PASS/FAIL del producto usando sólo el timeout de burbuja, ni se extrapola el smoke ejecutado por Coordinator como evidencia Tester. Coordinator conserva su propio `DEV-Q020-r4-smoke.json`, con `503` / `FOUNDRY_IDENTITY_UNAVAILABLE` y header `AADSTS700016`; sugiere problema de tenant/client ID, pero no acredita la corrida independiente.
- **Seguridad/alcance:** no se inyectaron credenciales Entra/Azure; no se mostraron valores secretos ni respuestas completas. No se probó ninguna otra rama. T055 sigue bloqueada; este informe no promociona QA global.

Snapshot previo al addendum: `snapshots/TEST_REPORT-v011.md`.



## Preparación independiente de Q021 / T061 — TEST-006-032

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **Estado:** PREPARADO, NO EJECUTADO. T061 sigue BLOCKED hasta handoff T060 con candidato y fixture Q021; no atribuyo READY_FOR_QA.
- **Historial de prompts:** el reporte/evidencia histórico no contiene siete frases literales independientes para Aplicaciones. Por instrucción de Coordinator, queda preparado el set reproducible de la matriz Q021/PO: “Tráeme las aplicaciones”, “Traime las aplicaciones”, “Dame las aplicaciones”, “Dime las aplicaciones”, “Pásame las aplicaciones”, “Muéstrame las aplicaciones” y “Enséñame las aplicaciones”. Se preparó además una frase para Compañías, Pantallas, Roles, Usuarios y Dispositivos.
- **Matriz:** 17 formas × 6 entidades = 102 combinaciones canónicas, ampliadas por alias a 187 casos; 18 variaciones de mayúsculas/acentos/preguntas; 3 negativos gated (`permisos`, `appx`, `usuariosfoo`). Archivo `evidence/TESTER-Q021-pattern-matrix-20261204.json`.
- **Runner:** `evidence/TESTER-Q021-DEV-20261204.mjs`; `node --check` pasó para runner y generador. Handoff documentado en `evidence/TESTER-Q021-T061-preparacion-20261204.md`. El runner mantiene el guard de candidato/fixture, hace Load→Verify y Reset→Verify para casos aislados, conserva el seguimiento relacional en la conversación, usa Edge headless con perfil propio y evidencia saneada con HMAC por ejecución. No guarda consultas completas, filas ni datos personales.
- **Cobertura prevista:** siete variaciones de Aplicaciones contra baseline; una por cada otra entidad; TPRefacciones/MarV02 y aplicación huérfana; badge sin filtro oculto; relación empresa HINEBA→apps, relación inversa app HINEBA→compañías; seguimiento; Foundry=0. El runner fue alineado con la base de fixture y con la dirección inversa documentada.
- **Validación propia realizada:** revisión de la matriz Q-021, script fixture y selectores Angular; checks de sintaxis y estructura de los artefactos Tester. No inicié Angular, login QA, fixture/SQL, llamadas API DEV ni Foundry.
- **Bloqueo y desbloqueo:** falta que Coordinator/Development entregue T060 `READY_FOR_QA`, SHA y versión candidata, ruta accesible del fixture Q021, marcador sintético de aplicación huérfana y contrato esperado para ambas relaciones. Tras ese handoff, Tester comprobará la versión declarada, iniciará su Angular/Edge aislado y ejecutará la suite.

**Dictamen:** preparación completa; QA de T061 no iniciada. No se cambia ningún gate general de SPEC006 ni se declara PASS de producto.

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v013.md`.

## Preflight autónomo de arranque Q021 / T061 — TEST-006-033

- **Fecha/zona:** 2026-12-03 · America/Mexico_City (evidencia generada 2026-12-04T02:19Z). **Resultado:** PASS de preflight solamente; T061 no iniciado.
- **Comando Angular:** desde `D:\Proyectos\MarVirtualPlatform\MarVirtualWeb`, `npm run start -- --configuration development --host localhost --port 4200`. La compilación terminó y el servidor quedó escuchando; `/login` devolvió HTTP 200 y HTML `app-root`.
- **Verificación de navegador aislado:** Edge `158.0.4370.45`, headless, perfil temporal nuevo `spec006-q021-preflight-*`. DOM mostró `main.login-page`, `Centro de seguridad` e `Inicia sesión`; captura guardada en `evidence/TESTER-Q021-T061-login-entry-20261204.png` (SHA-256 `44C9B653F5591F2E09C0B33C68BE70B7C98F66C08416DBCAEBC61896E95D0D9D`). Perfil temporal eliminado al terminar. No se usó el navegador personal ni se inició sesión.
- **Evidencia estructurada:** `evidence/TESTER-Q021-T061-preflight-20261204.json`; runner de preflight `evidence/TESTER-Q021-T061-preflight-edge-20261204.mjs`. `renderedLoginEntry=true`, `httpStatus=200`, `profileCleaned=true`; `apiCalled=false`, `fixtureExecuted=false`, `foundryCalled=false`.
- **Incidencia del entorno de ejecución:** el primer HTTP local desde sandbox fue bloqueado por permisos de socket. Se ejecutó el mismo arranque/verificación con permiso local elevado; luego Edge headless por CDP confirmó el render. El intento inicial de `--dump-dom` de Edge no fue evidencia concluyente y su perfil aislado se cerró/limpió. No es fallo de producto.
- **Dictamen Tester:** CT-006-26 / arranque autónomo del candidato aún no acreditado porque falta iniciar el candidato exacto T060 en Angular; este PASS acredita sólo que la configuración de desarrollo actual compila, inicia en 4200 y carga la página de entrada en el perfil aislado. No ejecuté fixture, login QA ni casos de T061. El servidor queda arriba para el handoff; esperar gate explícito de Coordinator antes de suite.

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v014.md`.

## QA focalizada Q021 / T061 en Angular DEV — TEST-006-034

- **Fecha/zona:** 2026-12-03 · America/Mexico_City (corrida iniciada 2026-12-04T02:20Z). **Asignación:** Coordinator concedió `READY_FOR_QA=YES`, `IN_QA` para Q021. **Candidato declarado:** `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`; la corrida registra que Tester no verificó independientemente el digest de imagen activa.
- **Comando:** variables `SPEC006_Q021_T061_READY=YES`, `SPEC006_Q021_CANDIDATE_SHA=443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`, `SPEC006_Q021_FIXTURE_SCRIPT=D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006DevFixture.ps1`, `SPEC006_Q021_ORPHAN_APP_MARKER=SPEC006CHAT68QA_APP_ORPHAN`, `SPEC006_Q021_EVIDENCE_PATH=...\evidence\TESTER-Q021-run-20261204.json`; ejecutado `node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q021-DEV-20261204.mjs'`.
- **Preparación y limpieza:** Angular login 200; Swagger 200 y ruta RAG presente; login/logout QA 200. Fixture `Load`/`Verify` inicial PASS, 14 resets de caso registrados; `Reset`/`Verify` final PASS. Edge headless con perfil temporal aislado y saneado; ningún secreto persistido. No se ejecutó Q020 ni Chat68.

| Caso | Observación Tester | Dictamen |
|---|---|---|
| 5 listados de Compañías, Pantallas, Roles, Usuarios y Dispositivos | HTTP 200, tipo de entidad esperado, presentación results, contador Foundry 0. | PASS acotado |
| Relación A: aplicaciones de HINEBA empresa | HTTP 200, COMPANY_APPLICATION, 4 referencias APPLICATION, contador 0. | PASS acotado |
| Relación B: compañías de aplicación HINEBA | HTTP 200, una referencia COMPANY, marcador de HINEBA presente, contador 0. | PASS acotado |
| Seguimiento “aplicaciones” después de Relación A | Misma intención y conteo de 4, pero HMAC efímero del conjunto estructurado distinto al resultado anterior. | FAIL de equivalencia/conservación del catálogo contextual |
| Siete formas para Aplicaciones | Todas HTTP 200, COMPANY_APPLICATION, 11 referencias APPLICATION y contador 0; no se mantuvo el HMAC del conjunto estructurado entre formas. | FAIL de equivalencia de catálogo (7/7) |
| Aplicación huérfana | El listado global devolvió 11 referencias. El marcador de código `SPEC006CHAT68QA_APP_ORPHAN` no apareció en `displayLabel`/`insertionText`; no se confirma por ese marcador que la ficha individual esperada estuviera en el resultado. | BLOCKED por limitación del criterio de observación; no PASS |
| Badge seleccionada sin filtro oculto | El runner busca ficha por el marcador de código, no la encontró y no pudo completar el segundo envío con badge. | BLOCKED por harness/verificación; no atribuido como defecto de producto |

- **Resultado agregado del runner:** `FAIL_T061_FOCUSED`, 17 entradas de caso en evidencia; 8 respuestas PASS acotadas, las siete variaciones de Aplicaciones no equivalentes, seguimiento no equivalente; caso del marcador orphan y segundo paso badge sin demostración. Resultado y detalle por caso en `evidence/TESTER-Q021-run-20261204.json`, SHA-256 `117A8520469075CBAE1408814DAEEE51ED31B66807B87F194519D77AFC758930`. Evidencia conserva status/intención/tipo/conteos/booleanos/HMAC aleatorio por corrida; no guarda prompts exactos, filas, etiquetas, IDs, datos personales, tokens ni secretos.
- **Límites:** los HMAC por corrida cambian entre solicitudes y sólo permiten comparación interna de esta ejecución; no permiten cotejo entre corridas. Header cero mide llamadas al agente y no SP. La corrida no verificó de forma independiente que el digest de imagen corresponda al candidato declarado. El HMAC desigual es una falla del criterio de equivalencia observado; las causas internas no se deducen de la evidencia saneada.

**Dictamen Tester:** T061 no pasa completo. No se repitieron casos. Solicito que Development investigue primero la discrepancia de catálogo/HMAC entre las siete formas y el seguimiento contextual, y que Coordinator/Development definan el selector/marker observable para probar la app huérfana y badge sin filtro. Después de corregir runner/producto según corresponda, pedir un nuevo handoff de retest limitado a los casos fallidos y bloqueados. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no cerrar SPEC006.

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v015.md`.

## Nota append-only al TEST-006-034 — precisión del HMAC inicial

La ejecución TEST-006-034 se conserva como FAIL histórico. Al inspeccionar su evidencia por caso, APP-03 (`Dame las aplicaciones`) es su propio baseline y `catalogEquivalentToBaseline=true`; por tanto no fueron siete formas diferentes, sino seis frases diferentes al baseline. El HMAC de esa corrida incluía `entityId` aleatorios por respuesta; esa diferencia no es evidencia retroactiva de catálogo distinto ni hallazgo de producto. El marker del primer runner buscaba el código interno, que no aparece necesariamente en el label visible. El retest focal que sigue sustituye esa comparación por el multiconjunto visible `[entityType, displayLabel, insertionText]`, sin ID ni deduplicación.

## Retest focal corregido Q021 / T061 — TEST-006-035

- **Fecha/zona:** 2026-12-03 · America/Mexico_City (corrida 2026-12-04 UTC). **Handoff:** mismo candidato T060 SHA declarado `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`; no se verificó independientemente el digest de imagen. Se ejecutó sólo el subconjunto indicado por Coordinator; Q020 y Chat68 no fueron ejecutados.
- **Ajuste propiedad Tester:** runner de T061 ahora compara, como multiconjunto ordenado y preservando duplicados, sólo `entityType`, `displayLabel` e `insertionText`; IDs opacos se excluyen del HMAC. En la misma página mantiene las referencias estructuradas en memoria para comparar el ID del item elegido con su referencia de respuesta y con el ID del badge. Evidencia persiste únicamente booleanos y HMAC efímero por corrida, nunca los IDs.
- **Comando:** env `SPEC006_Q021_T061_READY=YES`, `SPEC006_Q021_T061_FOCUSED_RETEST=YES`, SHA T060 `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`, script `Invoke-Spec006DevFixture.ps1`, marker fixture `SPEC006CHAT68QA_APP_ORPHAN`, salida `evidence/TESTER-Q021-retest-20261204.json`; ejecutado `node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q021-DEV-20261204.mjs'`.
- **Resultado:** 9/11 checks PASS: siete frases de Aplicaciones (11 referencias cada una, mismo intent/tipo y multiconjunto visible equivalente), Relación A y su seguimiento contextual (mismo intent, recuento 4 y multiconjunto visible equivalente); 0 llamadas Foundry en estas respuestas. El marcador visible exacto `SPEC006CHAT68QA App Orphan` fue encontrado en la respuesta y su ID opaco coincidió con una referencia estructurada de esa misma respuesta.
- **Fallo/pendiente focal:** después de activar el item, el mismo `evaluate()` consultó inmediatamente el badge; todavía no estaba renderizado: `badgePresent=false`, `badgeOpaqueIdMatchesResponse=false`. Por ello el check de selección quedó FAIL y el listado global con badge seleccionado fue BLOCKED/no enviado. No se afirma defecto de producto hasta distinguir sincronización del harness de la respuesta visual.
- **Reset y limpieza:** Load/Verify inicial y Reset/Verify final PASS; login/logout 200; perfil Edge temporal aislado eliminado; sin cambios directos de API/Angular/SQL. Evidencia `evidence/TESTER-Q021-retest-20261204.json`, SHA-256 `DCF65BD95DF3DB93CB9B340BA5AFA93D87EDEEEC79EFEB114C5F0E108399751D`.

**Dictamen Tester:** PASS focal para las siete formas y seguimiento contextual únicamente; T061 no pasa completo. Se necesita ajustar la sincronización del runner para esperar el cambio de badge antes de leerlo y repetir sólo selección, ID en badge y listado global con selección. No se repite esta ejecución sin el ajuste. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no cerrar SPEC006.

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v016.md`.

### Aclaración del resultado del retest focal — TEST-006-035

Los subchecks de la respuesta huérfana sí pasaron: apareció el label visible exacto `SPEC006CHAT68QA App Orphan`, y el `entityId` opaco de ese elemento coincidió en memoria con una referencia estructurada de la misma respuesta. El subcheck que falló fue que el badge no estaba disponible al leerlo inmediatamente después del clic; no se comprobó transferencia de ID al badge. El listado global posterior con el badge seleccionado no se envió. Así, las siete formas Apps, Relación A, follow-up y presencia/identidad estructurada de la app huérfana pasan focalmente; selección/badge continúa pendiente. El estado del runner permanece `FAIL_T061_FOCUSED` y T061 no pasa completo.


## Retest independiente badge → consulta global seleccionada — TEST-006-036

- **Fecha/zona:** 2026-12-03 · America/Mexico_City (corrida 2026-12-04 UTC). **Autorización:** Coordinator `READY_FOR_RETEST`, alcance exclusivo badge y consulta global; mismo candidato T060 declarado `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`. Tester no verificó por separado el digest de imagen activa.
- **Cambio de harness únicamente:** el clic se ejecuta una sola vez en una evaluación CDP. El arnés espera en llamadas CDP separadas a que se renderice la caja APPLICATION y comprueba en memoria que el `entityId` opaco del badge es el de la referencia visible de esa respuesta. Ni el ID ni el label se escriben en la evidencia; sólo booleanos.
- **Comando:** `SPEC006_Q021_T061_READY=YES`, `SPEC006_Q021_T061_FOCUSED_RETEST=YES`, `SPEC006_Q021_T061_BADGE_ONLY_RETEST=YES`, SHA/fixture/marker aprobados y salida `evidence/TESTER-Q021-badge-retest-20261204.json`; `node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q021-DEV-20261204.mjs'`.
- **Resultado:** `PASS_T061_FOCUSED`, exactamente dos aserciones. (1) Label de app huérfana visible, referencia identificada en la respuesta de origen, clic emitido una vez; el badge apareció tras el polling y su ID coincidió con la referencia de esa respuesta. (2) Con badge aún seleccionado, consulta global respondió HTTP 200 con 11 refs APPLICATION; multiconjunto visible `[entityType, displayLabel, insertionText]` igual al seed; sin campos de filtro en request y `X-Faro-Agent-Calls=0`.
- **Fixture/sesión:** Load/Verify inicial y Reset/Verify final PASS; login/logout 200; perfil temporal Edge aislado eliminado. No cambios a Angular/API/SQL; no Q020 ni Chat68.
- **Evidencia:** `evidence/TESTER-Q021-badge-retest-20261204.json`, SHA-256 `B428405C7ED9B466DC50B7F7191F011659CD0EEB7B2D08916F48CFF916DE2A3C`.

**Dictamen:** PASS focal de badge huérfano→caja y listado global sin filtro oculto. Esto resuelve sólo la rama que quedó pendiente en TEST-006-035; no convierte `FAIL_T061_FOCUSED` anterior en PASS retroactivo ni acredita los 187 patrones, negativos, todos los CT, QA global o cierre de SPEC006. Mantener `QA_PASSED=NO`, `READY_TO_CLOSE=NO` hasta cubrir los demás casos aprobados.

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v018.md`.

## Dictamen consolidado de aceptación Q021/T061 — TEST-006-037

**Dictamen independiente Tester: `PASS_Q021_T061_ACCEPTANCE`.** Este dictamen aplica sólo a los criterios T061/Q021 detallados abajo y al candidato DEV declarado por Coordinator en el handoff T060. No es `QA_PASSED` de SPEC006 ni cierre global.

| Criterio T061/Q021 | Evidencia Tester | Resultado |
|---|---|---|
| Arranque autónomo Angular en perfil propio | TEST-006-033: desarrollo arrancó en `localhost:4200`; `/login` HTTP200 y DOM login cargado en Edge headless con perfil temporal eliminado. | PASS |
| Listados de Compañías, Pantallas, Roles, Usuarios y Dispositivos | TEST-006-034, casos `Q021-T061-COMPANY`, `SCREEN`, `ROLE`, `USER`, `DEVICE`: HTTP200, tipo esperado, resultados no vacíos, cero Foundry. Compañías incluye TPRefacciones Refa; el handoff T060 acredita que la compañía activa MarV02 no tiene vínculos CompanyApplications. | PASS focal |
| Relación inversa aplicación→compañías | TEST-006-034 `Q021-T061-RELATION-B`: consulta explícita para aplicación HINEBA devolvió la compañía HINEBA esperada (1 referencia COMPANY, HTTP200, contador0). | PASS focal |
| Siete formas de Aplicaciones con catálogo equivalente | TEST-006-035 `Q021-T061-APP-01..07`: 11 referencias APPLICATION por forma, mismo multiconjunto visible `[entityType, displayLabel, insertionText]` que el baseline, conservando duplicados y excluyendo IDs aleatorios; HTTP200 y contador0. | PASS focal |
| Relación compañía→aplicaciones y seguimiento contextual | TEST-006-035: Relación A y plural “aplicaciones” posterior conservan intent, recuento 4 y multiconjunto visible; HTTP200 y contador0. | PASS focal |
| Aplicación activa huérfana | TEST-006-035: label exacto `SPEC006CHAT68QA App Orphan` visible y referencia vinculada al ID opaco de esa respuesta. TEST-006-036 confirma además el mismo ID en badge. | PASS |
| Selección de badge y consulta global sin filtro oculto | TEST-006-036: clic único y polling CDP separado; badge APPLICATION aparece con label e ID de la referencia. Consulta global siguiente HTTP200, 11 APPLICATION, mismo catálogo visible que el seed, sin campos de filtro en request y contador0. | PASS |
| Datos sintéticos repetibles | TEST-006-034/035/036: Load/Verify inicial y Reset/Verify final terminaron PASS en cada ejecución; login/logout200 y perfiles aislados limpiados. | PASS |

El registro no encontró un archivo histórico con los siete textos literales originales. Las siete formas de Aplicaciones ejecutadas son el set reproducible de Q021 indicado por Coordinator/PO: Tráeme, Traime, Dame, Dime, Pásame, Muéstrame y Enséñame las aplicaciones. TEST-006-034 y TEST-006-035 conservan íntegros sus estados agregados históricos `FAIL_T061_FOCUSED`; este consolidado explica los subchecks que sí pasaron y el último bloqueador resuelto en TEST-006-036, sin reescribir esos resultados.

**Límites del dictamen:** la matriz completa de 187 casos y los tres negativos se generaron/prepararon, pero no se ejecutaron en Angular; T061 no requería recorrer las 187 variaciones en Angular. Esta aceptación tampoco acredita regresiones de todos los CT de SPEC006, homónimos, todas las ramas Foundry, prueba de SP, fidelidad visual global, QA_PASSED de SPEC006 ni cierre. El SHA/imagen candidata se toma del handoff T060; Tester no inspeccionó independientemente el digest OCI activo. El contador observado corresponde sólo a llamadas Foundry, no a llamadas SP.

**Estado:** `PASS_Q021_T061_ACCEPTANCE`; `QA_PASSED=NO`, `READY_TO_CLOSE=NO` para SPEC006. No se declara el resto de la suite completo.

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v019.md`.

## Dictamen independiente Tester — Q022 / T066 matriz integrada DEV — TEST-006-038

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Resultado focal:** `PASS_Q022_T066_ACCEPTANCE`. El candidato probado fue `SPEC006-Q022-20261203-r5`, SHA-256 `47E3BDE243B405EA5C5C2D8BE8DFA80D19073C66C0BEF9A405BA1D9F24FC6CEF`.

| Capa / aceptación | Evidencia ejecutada por Tester | Resultado |
|---|---|---|
| Fuente activa del candidato | Comparación independiente de 126 archivos contra el manifiesto; `PASS_ACTIVE_SOURCE_MATCH`, 126/126. Evidencias `evidence/TESTER-Q022-r5-active-source-20261203.json` y `evidence/TESTER-Q022-r5-active-source-20261203.tar.gz`. | PASS |
| Angular DEV y sesión QA | Edge headless con perfil temporal aislado propio; login y logout HTTP 200. Sin navegador personal ni credenciales/tokens guardados en evidencia. | PASS |
| Listados globales | 17 formas × 6 entidades = 102/102: Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos. Evidencia `evidence/TESTER-Q022-r5-final-global-{company,application,screen,role,user,device}-20261203.json`. | PASS |
| Relaciones dirigidas | 17 variantes × 13 operaciones autorizadas = 221/221, manteniendo operación y dirección explícita. Evidencias `evidence/TESTER-Q022-r5-final-rel-01-...-20261203.json` a `...-13-...`. | PASS |
| Filtros, selección previa, ambigüedad y negativos focales | 13/13; incluye listado global sin filtro heredado con ficha seleccionada, precedencia del filtro explícito, homónimo/aclaración, ancla ausente y relación no soportada. `evidence/TESTER-Q022-r5-focused-final-20261203.json`. | PASS |
| Enrutamiento | 0 casos con llamadas no-cero a Foundry; respuestas de las consultas de matriz HTTP 200. | PASS |
| Smoke independiente de entorno | 19/19 y login/logout 200 en `evidence/DEV-Q022-smoke-r5.json`; se considera sólo smoke y no sustituye la matriz Tester. | PASS acotado |

**Resultado agregado:** `evidence/TESTER-Q022-r5-summary-20261203.json` registra 102/102 listados, 221/221 relaciones, 13/13 focales, Foundry=0 y cero fallos finales. Los fallos anteriores de r4 y harness se conservan como historia y están marcados como sustituidos por la ejecución r5; no se reescribieron. No hubo escrituras SQL ni carga/reset de fixture: la matriz fue de lectura con datos sintéticos ya disponibles. No se modificaron Angular, diseño, login, permisos, SQL, producción ni infraestructura durante QA.

**Dictamen Tester:** Q022/T066 pasa sus criterios integrados en DEV para el candidato y cobertura descritos. Este dictamen no equivale a `QA_PASSED` de SPEC006: Q020, Chat68, los CT restantes y otros pendientes continúan fuera de este alcance. No cerrar SPEC006.

| Siguiente paso | Responsable | Estado |
|---|---|---|
| Incorporar el dictamen focal Q022/T066 al estado del SPEC, manteniendo abiertos los demás criterios obligatorios. | Coordinator | Completado en `CURRENT_TASK.md` y `EXECUTIONS.md` |
| Continuar la cobertura SPEC006 restante y emitir su propio dictamen por caso/capa. | Coordinator / Tester | Abierto; SPEC006 no cerrado |

Snapshot previo a este addendum: `snapshots/TEST_REPORT-v019.md`.

## Q023 T073 — QA independiente Angular DEV — TEST-006-039

- **Fecha/zona:** 2026-12-04 · America/Mexico_City. **Rol:** Tester independiente; handoff por el mismo chat. **Dictamen T073:** `FAIL` (un criterio de desambiguación no cumplido). El SPEC006 sigue abierto.
- **Candidato declarado por Development:** fix03, paquete SHA-256 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`; imagen `mantarraya-dev:rel-8923178e71a80a12e33fe1b5634cd225ddb4d7ac2b275b37d6d293f4a7cec64d`, digest `sha256:4d30c8acff054610b70f21401e647e17c2606ae273af23f6b066a632bea5d1af`. La fuente de esta identidad es el handoff Development; la UI no expone Docker/image digest para cotejo independiente. Angular observado: `localhost:4200` → `/api` → `127.0.0.1:15009`.
- **Preflight Tester:** Edge headless y perfil temporal propio; Google Fonts bloqueado; login y logout de cuenta QA ELFARO 200; ruta Angular `/login` 200, `/api/Auth/my-screens` anónimo 401, Swagger y Swagger RAG 200; vista chat autenticada disponible. Evidencia `evidence/TESTER-Q023-T073-preflight-20261204.json`.
- **Núcleo T073:** 30 sentidos × 2 formulaciones = 60 envíos independientes desde Angular en chats nuevos; 60/60 PASS en resultado visible/intent/marker o explicación, mismo HMAC de respuesta por cada par, `X-Faro-Agent-Calls=0`, sin claves de filtro oculto en el request. Login/logout 200; perfil aislado eliminado. Verify fixture sintética antes/después PASS; sin Load/Reset/DML. Evidencias `evidence/TESTER-Q023-T073-Angular-retest2-20261204.json`, `evidence/TESTER-Q023-T073-fixture-before-20261204.txt`, `evidence/TESTER-Q023-T073-fixture-after-20261204.txt`.
- **Follow-ups/regresiones:** Q023-FUP-01 2/2 formulaciones PASS, conserva la advertencia de no inferir pertenencia empresarial; Q023-FUP-02 ambas secuencias aclaración→apps PASS y no afirma pertenencia; el filtro explícito APP_B prevalece sobre el contexto sembrado con APP_A. Evidencia `evidence/TESTER-Q023-T073-supplemental-retest-20261204.json`.
- **Fallo reproducible:** `Q023-ROLE-HOMONYM-NO-APP`: rol `SPEC006CHAT68QA_ADMIN` compartido por dos aplicaciones y sin filtro. Angular/API HTTP 200, intent `clarify`, Foundry 0; el texto de la aclaración no identifica «aplicación» ni indica cuál dato falta. No satisface la regla de pedir sólo la aplicación necesaria para desambiguar. Responsable de corrección: Development. No se modificó producto durante QA.
- **Observación de portapapeles que bloquea la aceptación global:** los 38 resultados de datos observados mostraron marcadores sintéticos en texto, pero el contrato no incluyó referencias tipadas con ID opaco (`structuredReferenceCountObserved=0`); por eso esta ejecución no pudo demostrar clic→caja desde respuestas relacionales Q023. No se fuerza como aserción de la matriz de relaciones, pero el flujo de portapapeles de SPEC006 requiere evaluación/corrección y retest independiente antes de cierre. Responsable: Development; debe conservar identidad estructurada de las entidades sin exponer IDs internos en el texto.
- **Incidentes de arnés conservados:** la ejecución inicial 22/60 se debió a exigir referencias estructuradas como condición de la matriz Q023; evidencia `TESTER-Q023-T073-Angular-run01-instrumentation-20261204.json`. El primer retest global agotó timeout en el primer caso; la consulta aislada de control pasó y el retest completo posterior pasó 60/60; sus archivos se conservan por separado. No se cuentan como fallos de catálogo.
- **Comando reproducible del núcleo:** `$env:SPEC006_T073_EVIDENCE_PATH='handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q023-T073-Angular-retest2-20261204.json'; node 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q023-T073-Angular-20261204.mjs'` (en este equipo se ejecutó con permiso de loopback habilitado). Para suplementos: definir `SPEC006_T073_EXTRAS_ONLY=1` y una ruta de evidencia nueva; runner y credencial QA se mantienen locales, no contiene credenciales.

| Siguiente paso | Responsable | Estado / condición | Evidencia o acción |
|---|---|---|---|
| Corregir la aclaración de rol homónimo cuando falte aplicación | Development | FAIL T073; no ampliar permisos ni cambiar datos | Resolver el filtro de aplicación en consulta sin app y conservar la aclaración determinista; agregar regresión específica y publicar sólo en DEV bajo el flujo vigente |
| Restaurar metadata estructurada tipada/ID opaco a los resultados relacionales para el flujo de portapapeles | Development | Observación bloqueante de aceptación SPEC006; requiere análisis de contrato API/SP y retest | No deducir IDs desde texto ni exponer IDs internos; añadir prueba API/Angular de resultado→selección→caja |
| Retestar el núcleo T073 y suplementos contra la candidata corregida | Tester | Pendiente de nuevo `READY_FOR_QA` y acuse de candidata | Repetir 60; homónimo; selección estructurada desde respuesta relacional; fixture Verify antes/después |
| Revaluar `QA_PASSED`/`READY_TO_CLOSE` y preparar recomendación, sin cerrar | Coordinator | `QA_PASSED=NO`, `READY_TO_CLOSE=NO` | Mantener SPEC006 abierto; el cierre formal sólo por orden expresa del PO |

### Addendum final T073 — suplementos y dictamen consolidado — 2026-12-04

El primer registro suplementario de 8/9 queda supersedido por `evidence/TESTER-Q023-T073-supplemental-final-20261204.json`: **9/10 PASS**. Se verificó FUP-01 con 2 grupos exactamente (App A y App B) y advertencia visible; FUP-02 con dos secuencias aclaración→aplicaciones sin afirmar pertenencia; rol sintético HINEBA sin asignaciones con respuesta sin filas; y precedencia explícita APP_B sobre contexto APP_A. `Q023-ROLE-HOMONYM-NO-APP` permanece **FAIL**: HTTP 200/intent `clarify`/Foundry 0, pero el texto no nombra aplicación ni solicita ese filtro. Por ello T073 = FAIL; no es un fallo transitorio del arnés.

Verify final read-only PASS, archivo `evidence/TESTER-Q023-T073-fixture-after-20261204.txt`. Evidencia final previa y post fixture no tuvo DML. El único siguiente paso de producto es Development: corregir la aclaración homónima y evaluar referencias tipadas/IDs opacos en resultados de relación; después se requiere una nueva candidata y retest Tester independiente.

### Retest independiente T073 — fix04 — TEST-006-040 — 2026-12-04

**Candidata:** `SPEC006-Q023-T073-20261204-fix04.tar.gz`, SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`. Tester calculó el SHA del paquete local y obtuvo el mismo valor declarado por Development. Ejecución desde Edge headless con perfil temporal aislado; Angular `localhost:4200` y proxy `/api` hacia Mantarraya DEV; preflight propio: Swagger/route presentes HTTP 200, Angular `/login` HTTP 200, recurso protegido anónimo HTTP 401 y login/logout QA HTTP 200. Google Fonts bloqueado; perfil aislado eliminado; sin guardar credencial, token, prompt, respuesta, fila ni IDs SQL.

| Comprobación | Dictamen | Evidencia |
|---|---|---|
| T073 matriz de 30 direcciones (19 con datos y 11 explicaciones), dos formulaciones cada una | **PASS, 60/60**. Resultados/intent/marker y equivalencia de pares verificados en Angular; Foundry=0. | `evidence/TESTER-Q023-T073-Angular-fix04-20261204.json` |
| Suplementos de filtros explícitos, seguimiento, homónimos, rol sin usuarios y límites de pertenencia | **PASS, 10/10**. | `evidence/TESTER-Q023-T073-supplemental-fix04-20261204.json` |
| Respuesta relacional→caja para las seis entidades, sustitución en Roles y conservación de texto al insertar sin enviar | **PASS, 8/8**. Los seis resultados conservaron la respuesta; cada click actualizó solo su caja y no generó petición de chat. La sustitución conservó las otras cinco cajas; la inserción conservó prefijo y sufijo sin enviar. | `evidence/TESTER-Q023-T073-clipboard-fix04-rerun-20261204.json` |
| Paquete y operación de QA | **PASS**. SHA comparado independientemente; 0 escrituras SQL, Load/Reset/DML; Development reporta Verify PASS y las verificaciones del fixture de Tester anteriores/posteriores de la misma jornada coinciden. | Preflight citado arriba; `evidence/TESTER-Q023-T073-fixture-before-20261204.txt`, `...fixture-after-20261204.txt`, `evidence/DEV-Q023-T072-fixture-verify-final-20261204.txt` |

**Dictamen Tester:** `T073=PASS` para Q023 en fix04. El primer intento de selección dejó un falso negativo agregado porque el finalizador genérico del runner lo evaluó como matriz de 60 casos, aunque sus ocho aserciones ya eran PASS. Tester corrigió su propio runner, conservó el JSON original `evidence/TESTER-Q023-T073-clipboard-fix04-20261204.json` y repitió la prueba: `PASS_Q023_T073_CLIPBOARD_FLOW`, 8/8. La primera comprobación de preflight tuvo `fetch_failed` bajo el contexto de red restringido; se conserva como `evidence/TESTER-Q023-T073-preflight-fix04-blocked-20261204.json`; reejecutada desde el contexto autorizado dio PASS. Estas incidencias no alteraron el producto ni sustituyen el retest PASS.

**Trazabilidad:** QA independiente del candidato exacto; el dictamen anterior `TEST-006-039`/fix03 FAIL se mantiene como historial y queda supersedido solo por este retest para Q023/T073. Este pase no declara aprobado ni cerrado todo SPEC006. No se evaluaron aquí Q020, los demás criterios obligatorios ni el gate global de cierre.

### Cotejo caso por caso de Chat68 T044 — TEST-006-041 — 2026-12-04

**Alcance:** se revisaron los 68 registros ya existentes de T044 y su expected de la matriz e-R usando la evidencia SQL read-only/fixture histórica documentada. No se repitieron consultas ni se alteraron datos. El archivo T044 contiene 68/68 HTTP 200, pero guarda hash y métricas de respuesta, no el texto/filas devueltos; por eso solo se PASS cuando la expectativa vacía está respaldada por el fixture, y los valores no verificables quedan PARTIAL. Los 13 seguimientos montados como mensajes ordinarios, en vez de seleccionar e insertar el resultado previo, se marcaron BLOCKED por setup no equivalente.

**Resultado por T044:** 2 PASS (35, 60); 47 PARTIAL (01–03, 05–26, 29–32, 34, 36–38, 45, 47, 49–54, 56–57, 65–68); 6 FAIL (27, 28, 33, 39, 42, 55); 13 BLOCKED (04, 40, 41, 43, 44, 46, 48, 58, 59, 61–64). La tabla individual, conteos estructurados y fundamento por ID están en `evidence/TESTER-Chat68-content-review-T044-case-results-20261204.md`; registro procesable sin valores personales en `.json` junto a ella.

**Fallos demostrados en T044 frente al modelo/datos:** 27 y 39 omitieron una compañía activa (5 esperadas/4 mostradas); 28 y 33 omitieron aplicaciones sin vínculo de compañía (10 activas/6 mostradas); 42 aclaró una aplicación que la consulta identificaba como HINEBA (4 pantallas activas frente a 10 opciones de aclaración); 55 devolvió vacío pese a dos homónimos activos y cero asignaciones de rol, cuando correspondía aclarar qué usuario. PASS 35/60 son vacíos válidos en el fixture: rol HINEBA sin usuarios asignados y usuario sintético sin dispositivos.

**Requisito para aceptación vigente:** T044 es histórico y distinto de fix04 (`90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`); no se trasladan sus PASS/FAIL a la candidata actual. Para que Chat68 contribuya al cierre se necesita una nueva ejecución de los 68 casos en fix04 con fixture compatible, salida estructurada saneada que permita cotejar valores exactos contra DB y setup UI real para los 13 bloqueados. Esta asignación no hizo ese replay ni cambia los dictámenes previos.
## Retest funcional Chat68 en fix04 — TEST-006-042

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Rol:** Tester. **Candidato:** fix04, paquete SHA-256 90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA. **Destino:** Angular DEV → proxy/API Mantarraya DEV → MarVirtualDb_Dev. **Resultado:** $summary; no equivale a aceptación de SPEC006.

### Ejecución y límites

- Runner: evidence/TESTER-Chat68-fix04-20261204.mjs; evidencia saneada por caso: evidence/TESTER-Chat68-fix04-20261204.json; matriz base: evidence/CHAT68_MATRIX_20261203.md.
- Comando de arranque: 
ode 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-fix04-20261204.mjs'.
- SHA observado del paquete coincide con el esperado. Login/logout QA: HTTP 200. Verify del fixture pasó antes y después; sólo lectura. No se ejecutaron Load, Reset, DML, cambios de API, permisos ni producción.
- Hay 68 registros de caso; 55 HTTP 200 y 13 HTTP 503. Se reintentaron los transportes fallidos; permanecieron 503. Dos seguimientos de homónimos no produjeron referencias USER estructuradas seleccionables. Uno de los setups (caso 62) no correspondió a la aclaración indicada en la matriz, por lo que se conserva BLOCKED.
- En los 13 seguimientos se usó Angular para hacer clic en resultado y caja cuando hubo ficha disponible. El click del resultado/caja no generó petición de chat. Diez seguimientos completaron selección e inserción con setup conforme; casos 63/64 no tenían referencia seleccionable; caso 62 tuvo setup inválido.
- Por privacidad, no se guardaron correos ni nombres de usuarios reales, ni cuerpos completos. Las salidas de fixture se redujeron a marcadores sintéticos y las demás referencias a HMAC/counts. Los HMAC usan claves efímeras por ejecución y no permiten comparar corridas distintas. Las filas exactas de la mayoría de los casos permanecen PARTIAL por esa limitación de captura.
- X-Faro-Agent-Calls: 54 respuestas registraron 0 y 14 registraron 1. En particular 40/41 resolvieron la relación pero llamaron al agente, así que quedan PARTIAL bajo el flujo determinista esperado.
- Reproducción de fixture (no ejecutada como parte de la suite para no alterarlo): pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006DevFixture.ps1' -Action Verify.

### Estado por caso

| Caso | Estado | HTTP | Intent | Presentación | Elementos | Foundry | Cotejo / bloqueo |
|---:|---|---:|---|---|---:|---:|---|
| 01 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 02 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 03 | PARTIAL | 200 | APPLICATION_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 04 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 05 | PARTIAL | 200 | APPLICATION_SCREEN | results | 8 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 06 | PARTIAL | 200 | APPLICATION_SCREEN | results | 8 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 07 | PARTIAL | 200 | APPLICATION_SCREEN | results | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 08 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 09 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 10 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 11 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 12 | PARTIAL | 200 | ROLE_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 13 | PARTIAL | 200 | ROLE_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 14 | PARTIAL | 200 | ROLE_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 15 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 16 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 17 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 18 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 19 | PARTIAL | 200 | COMPANY_APPLICATION | results | 4 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 20 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 21 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 22 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 23 | FAIL | 200 | SCREEN_ROLE | message | 0 | 0 | La consulta de pantalla responde message vacío, sin la relación esperada. |
| 24 | FAIL | 200 | SCREEN_ROLE | message | 0 | 0 | El filtro explícito de pantalla y aplicación no produce el resultado esperado. |
| 25 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 26 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 27 | PARTIAL | 200 | COMPANY_APPLICATION | results | 5 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 28 | PARTIAL | 200 | COMPANY_APPLICATION | results | 11 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 29 | PARTIAL | 200 | APPLICATION_SCREEN | results | 27 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 30 | PARTIAL | 200 | ROLE_DESCRIPTION | results | 23 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 31 | PARTIAL | 200 | APPLICATION_USER | results | 72 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 32 | PARTIAL | 200 | USER_DEVICE | results | 97 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 33 | PARTIAL | 200 | COMPANY_APPLICATION | results | 11 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 34 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 35 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 36 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 37 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 38 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 39 | PARTIAL | 200 | COMPANY_APPLICATION | results | 5 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 40 | PARTIAL | 200 | COMPANY_APPLICATION | results | 2 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 41 | PARTIAL | 200 | COMPANY_APPLICATION | results | 2 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 42 | FAIL | 200 | clarify | clarification | 0 | 1 | Pide aclaración aunque HINEBA está explícita como aplicación en el caso. |
| 43 | FAIL | 200 | clarify | clarification | 0 | 1 | El seguimiento con pantalla seleccionada no resuelve la aplicación. |
| 44 | PASS | 200 | SCREEN_ROLE | results | 1 | 0 | Relación sintética screen→role cotejada: selección/inserción de pantalla, una referencia de rol esperada y Foundry=0. |
| 45 | PARTIAL | 200 | SCREEN_ROLE | results | 6 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 46 | FAIL | 200 | APPLICATION_SCREEN | results | 1 | 0 | Devuelve APPLICATION_SCREEN; el caso espera screen→role con rol y aplicación. |
| 47 | FAIL | 200 | SCREEN_ROLE | message | 0 | 0 | No devuelve pantallas para el rol compuesto seleccionado. |
| 48 | PARTIAL | 200 | APPLICATION_USER | results | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 49 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 50 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 51 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 52 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 53 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 54 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 55 | FAIL | 200 | ROLE_USER | message | 0 | 0 | La consulta con homónimo queda en mensaje vacío en lugar de resolver/desambiguar. |
| 56 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 57 | FAIL | 200 | clarify | clarification | 0 | 1 | Pide aclaración en vez de listar usuarios de la aplicación indicada. |
| 58 | FAIL | 200 | APPLICATION_ROLE | results | 1 | 0 | Devuelve APPLICATION_ROLE y no acredita el filtro del usuario seleccionado. |
| 59 | PARTIAL | 200 | COMPANY_APPLICATION | results | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 60 | PARTIAL | 200 | USER_DEVICE | results | 97 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 61 | FAIL | 200 | COMPANY_APPLICATION | message | 0 | 0 | El seguimiento «Todas» tras relación company→apps produjo message vacío, no el listado sintético esperado. |
| 62 | BLOCKED | 200 | COMPANY_APPLICATION | results | 4 | 0 | El setup del arnés inició con listado general y no con la aclaración pendiente definida por la matriz; la interacción no representa el caso esperado. |
| 63 | FAIL | 200 | clarify | clarification | 0 | 0 | La aclaración no entrega referencias USER seleccionables; no puede continuar el follow-up. |
| 64 | FAIL | 200 | clarify | clarification | 0 | 0 | La aclaración no entrega referencias USER seleccionables; no puede continuar el follow-up. |
| 65 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 66 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 67 | PARTIAL | 200 | APPLICATION_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 68 | PARTIAL | 200 | out_of_scope | message | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
### Dictamen y siguiente propietario

T072/T073 de Q023 permanecen como están registrados; este retest separado de Chat68 **no pasa**: PASS 1 / PARTIAL 41 / FAIL 25 / BLOCKED 1. Development debe corregir los errores de direccionamiento/selección y revisar los 503 de Mantarraya DEV. Después Tester necesita una nueva candidata fijada por SHA y debe repetir el cotejo completo, capturando los valores sintéticos estructurados suficientes para comparación exacta. Coordinator conserva SPEC006 abierto y actualizará sus gates cuando Tester entregue un PASS.

## Retest focal de los 13 errores SQL 503 tras SP 011 — TEST-006-043

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Candidato:** API fix04 SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA` con SP 011 aplicado en `MarVirtualDb_Dev`. **Dictamen:** `8 PASS / 5 PARTIAL / 0 FAIL / 0 BLOCKED` para los 13 casos focales; no equivale a cierre de Chat68.

Tester ejecutó desde Angular DEV, con Edge headless y perfil temporal, la selección de 13 IDs. Todos devolvieron HTTP 200, el intent esperado y `X-Faro-Agent-Calls=0`. Login/logout fueron 200; `Verify` de sólo lectura PASS antes/después; el SHA del paquete observado por Tester coincidió con el registrado. No hubo Load/Reset, DML ni consultas SQL fuera del Verify aprobado; no se escribieron datos personales en evidencia.

| Dictamen | Casos |
|---|---|
| PASS | 11, 16, 17, 25, 26, 36, 37, 38 |
| PARTIAL | 18, 20, 21, 22, 65 |
| FAIL / BLOCKED | Ninguno en esta ejecución focal |

Los casos PARTIAL conservan correctamente el filtro y conteo y muestran las referencias sintéticas esperadas; los casos 18/65 contienen además 12 filas de usuarios no sintéticos que no se conservaron ni compararon una por una. En 20–22 no había baseline seguro del catálogo completo de roles para cotejar todos los nombres/descripciones. El detalle caso por caso, alcance, comando y límites está en `evidence/TESTER-Chat68-SP011-20261204.md`; evidencia saneada: `evidence/TESTER-Chat68-SP011-final-20261204.json`.

Este retest reemplaza sólo el estado focal previo de estos 13 IDs respecto al error 503. El resultado agregado histórico de TEST-006-042 corresponde a su ejecución anterior y no fue recalculado; el resto de Chat68 queda fuera de esta asignación.

## Retest focal de contenido 18/20/21/22/65 — TEST-006-044

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Ejecución propia:** Tester independiente, Edge headless con perfil temporal aislado. **Git verificado:** rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`. **Candidata observada:** Mantarraya DEV fix04, SHA-256 de paquete `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`, SP 011 en `MarVirtualDb_Dev`.

Tester ejecutó sólo los cinco casos focales desde Angular `http://localhost:4200` → proxy `/api` → Mantarraya DEV. El preflight verificó SHA del paquete y el fixture sintético mediante Verify read-only antes y después. Login y logout QA fueron HTTP 200. No se ejecutaron Load/Reset ni DML de fixture. Las cinco respuestas fueron HTTP 200, intent esperado y `X-Faro-Agent-Calls=0`.

| Caso | Relación / ámbito | Conteo esperado | Conteo Angular | exactMatch | Dictamen focal |
|---|---|---:|---:|---|---|
| 18 | APPLICATION_USER, HINEBA | 15 | 15 | true | PASS |
| 20 | ROLE_DESCRIPTION, HINEBA | 3 | 3 | true | PASS |
| 21 | ROLE_DESCRIPTION, TURNNO | 4 | 4 | true | PASS |
| 22 | ROLE_DESCRIPTION, TURNNO | 4 | 4 | true | PASS |
| 65 | APPLICATION_USER, HINEBA | 15 | 15 | true | PASS |

El cotejo compara identidades/nombres visibles contra el SP en memoria; en usuarios acepta cualquiera de los dos órdenes de presentación del par UserName/Name, y en roles coteja el catálogo de nombres y el conteo, no el texto de sus descripciones. La evidencia registra solo conteos, booleanos, intent, HTTP y Foundry; no contiene nombres, correos, teléfonos ni hashes del contenido. El runner limitado a cinco IDs termina con `RUN_PARTIAL_OR_FAILED` por diseño de su agregado de 68 casos; no representa un fallo de los cinco casos focales. Evidencia: `evidence/TESTER-Chat68-focused-readonly-20261204.json`; herramienta/guía: `tools/Compare-Chat68FocusedReadOnly.ps1` y `evidence/DEV-Chat68-readonly-comparer-20261204.md`.

**Límite de persistencia:** la comparación y la evidencia Tester no guardan valores personales. Las consultas Angular, sin embargo, transitaron el comportamiento normal del chat; la API conserva los turnos en el historial según su contrato vigente. No se intentó borrar el historial con DML ni se ejecutó una operación de limpieza. Este retest no cambia la prueba de retención propia de CT base.

**Dictamen de esta asignación:** 5 PASS focales / 0 PARTIAL / 0 FAIL / 0 BLOCKED. Supersede sólo los cinco PARTIAL de TEST-006-043 en la candidata fix04; no recalcula los otros casos ni el agregado histórico de 68. La siguiente fila sigue siendo la reconciliación/cotejo del resto de Chat68 por Coordinator → Tester; SPEC006 permanece abierto.

| Siguiente paso | Responsable | Estado / condición |
|---|---|---|
| Reconciliar el estado focal de los cinco casos en `CURRENT_TASK.md` y autorizar la continuación del siguiente bloque Chat68 | Coordinator | Pendiente; revisar este dictamen y conservar los demás estados sin cambios |
| Continuar el cotejo funcional de los demás casos Chat68 | Coordinator → Tester | Pendiente tras actualizar la fila focal; no se ejecutó en esta asignación |

## Retest focal Chat68 fix05 — TEST-006-045

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Ejecución propia Tester:** Edge headless con perfil temporal aislado; Angular local `http://localhost:4200` con el proxy `/api` a Mantarraya DEV. Git: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d` (el árbol ya tenía modificaciones ajenas a esta tarea; no se alteraron). Candidata local verificada: fix05 SHA-256 `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`; el runbook Enviar reportó Swagger validado para ese SHA y Estado confirmó disponibilidad Swagger.

**Preflight:** Angular `/login` HTTP 200, login QA ELFARO HTTP 200 y logout HTTP 200. API respondió por el proxy. Edge usó perfil temporal aislado; no se usó la sesión personal ni el navegador del PO. La app Angular local estaba detenida al inicio, se inició para esta ejecución; no se modificaron archivos de producto. Sin SQL, DML, Load o Reset desde Tester. El runner propio aisló la credencial en memoria y eliminó el perfil al terminar.

**Ejecución:** se enviaron los 12 casos asignados (23,24,42,43,46,47,55,57,58,61,63,64) contra la API real. Todos tuvieron HTTP 200 y `X-Faro-Agent-Calls=0`. Para 43,46,58,61,63,64 se realizó setup interactivo en el mismo chat: los clicks de selección/inserción no generaron request. Casos 63/64 se repitieron con el setup de homónimos definido por la matriz; el caso 63 quedó bloqueado por incompatibilidad entre el email esperado y las dos identidades del fixture. Se dejó una nota exacta por caso:

| Caso | Dictamen | Evidencia/cotejo saneado |
|---:|---|---|
| 23 | PASS | SCREEN_ROLE; 6 referencias ROLE sintéticas, Foundry=0; coincide con seis ámbitos del fixture |
| 24 | PASS | SCREEN_ROLE con filtro HINEBA; una relación sintética esperada, Foundry=0 |
| 42 | BLOCKED | APPLICATION_SCREEN, 4 resultados; la respuesta mezcla pantallas HINEBA no atribuibles al fixture y se excluye el cotejo con datos reales |
| 43 | PASS | Selección e inserción de SCREEN; cero request en click; devuelve la APPLICATION sintética esperada |
| 46 | PASS | Selección e inserción de ROLE y APPLICATION; cero request en clicks; devuelve la SCREEN del ámbito seleccionado |
| 47 | PASS | SCREEN_ROLE en TURNNO; rol y pantalla sintéticos esperados, una relación |
| 55 | FAIL | ROLE_USER produjo «sin registros» en vez de aclarar el homónimo sintético habilitado en HINEBA |
| 57 | PASS | APPLICATION_USER para app sintética A; dos usuarios sintéticos esperados |
| 58 | PASS | Seguimiento USER + APPLICATION seleccionados; un ROLE esperado para ese par |
| 61 | PASS | COMPANY seleccionada; «Todas» mantuvo el ámbito y devolvió las dos aplicaciones esperadas |
| 63 | BLOCKED | Aclaración mostró USER01/USER02, pero el email de la entrada no corresponde a esas opciones según el fixture; no se eligió un usuario distinto por inferencia |
| 64 | PASS | Selección USER01 por username completo; cero roles concordante con el fixture; click sin request |

**Dictamen:** 9 PASS / 1 FAIL / 0 PARTIAL / 2 BLOCKED. Los 12 resultados HTTP fueron 200; eso no reemplaza el cotejo funcional. El caso 42 no se promueve porque el resultado involucra catálogo fuera del fixture sintético. El caso 63 necesita que Coordinator resuelva el dato de identidad esperado o actualice la precondición autorizada; no es una atribución de defecto de implementación. Caso 55 conserva FAIL para Development. Los estados históricos de la matriz Chat68 no se borran; sólo este retest focal queda registrado en la candidata fix05.

**Evidencia:** `evidence/TESTER-Chat68-fix05-retest-20261204.json` (consolidado, datos personales no retenidos); corridas originales `evidence/TESTER-Chat68-fix05-focus-20261204.json` y `evidence/TESTER-Chat68-fix05-homonyms-20261204.json`; runner aislado `evidence/TESTER-Chat68-fix05-focus-20261204.mjs` y variante de homónimos `evidence/TESTER-Chat68-fix05-homonyms-20261204.mjs`. La comparación de conteos/identidades visibles del chat se mantuvo en memoria; no se almacenó texto crudo de respuestas ni filas personales.

| Siguiente paso | Responsable | Estado / condición |
|---|---|---|
| Corregir la desambiguación de roles por homónimo en HINEBA (caso 55) | Development | FAIL; conservar hasta nueva ejecución y cotejo Tester |
| Resolver la correspondencia de identidad/precondición del caso 63 | Coordinator | BLOCKED por desajuste matriz ↔ fixture; definir dato sintético exacto antes de repetir |
| Proporcionar fixture sintético HINEBA aislado o referencia esperada que no mezcle catálogo real para repetir el caso 42 | Coordinator | BLOCKED; no consultar ni persistir datos no sintéticos |
| Continuar Chat68 sólo con los resultados y casos independientes aprobados | Coordinator | SPEC006 sigue abierto; no declarar cierre |

## Retest focal Chat68 caso 55 fix07 — TEST-006-046

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Tester. **Alcance:** exclusivamente caso 55; solicitud sintética «¿Qué roles tiene Homonimo en HINEBA?» según la matriz vigente. No se ejecutaron casos 42/63 ni otros gates.

**Preflight propio:** el paquete local fix07 se verificó con SHA-256 `F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C`. Development documenta el `Enviar` a DEV con ese SHA/tag y Swagger validado; el runbook `Estado` volvió a confirmar que Swagger responde por la Mac del túnel. Angular local `/login` respondió HTTP 200. El inicio/cierre de sesión QA ELFARO devolvió HTTP 200; Edge headless usó perfil temporal aislado, eliminado al terminar. No se usó la sesión del navegador del PO. La prueba no ejecutó SQL, DML, Load ni Reset.

**Resultado observado:** la petición de Angular atravesó el proxy hacia Mantarraya DEV y recibió HTTP 200, pero el intento fue `ROLE_USER`, la presentación fue `message`, `clarificationRequired=false`, sin referencias estructuradas (`0`) y el detector de respuesta marcó contenido vacío/genérico. `X-Faro-Agent-Calls=0`. Por tanto la aclaración de homónimos esperada no apareció y no hubo botones/referencias USER para seleccionar. Las comprobaciones de selección e inserción quedaron no satisfechas; no se generó un request adicional desde clics. El HTTP 200 no se considera PASS.

| Caso | Dictamen Tester | Evidencia saneada |
|---:|---|---|
| 55 | **FAIL** | API 200; intent `ROLE_USER`; presentación `message`; aclaración `false`; referencias USER `0`; Foundry `0`; login/logout QA 200. |

Evidencia reproducible: `evidence/TESTER-Chat68-case55-fix07-20261204.mjs` (SHA-256 `9665EDDA81986D5E79E56110C701A976162ABE960A96BF411994BD592D605F62`); resultado: `evidence/TESTER-Chat68-case55-fix07-20261204.json` (SHA-256 `2C6E2D5213F7564708A2FD50D38EFE4086A9E8E74E1B6E92DF02393B25D757F8`). El resultado conserva solo estados, conteos, tipos y SHA de candidata; no guarda credenciales, tokens, nombres/correos no sintéticos ni filas personales. Preflight de disponibilidad: salida del runbook `Mantarraya-Dev.ps1 -Accion Estado` (Swagger responde). El SHA activo se toma del registro de despliegue de Development; el runbook de Estado no expone por sí mismo un digest OCI independiente.

**Siguiente paso:** Development debe diagnosticar por qué la consulta explícita de usuario homónimo en HINEBA no entra en la rama de aclaración fix07 y corregirla con regresión focal. Mantener el caso 55 en FAIL hasta nuevo retest independiente. Los casos 42 y 63 permanecen BLOCKED y fuera de esta asignación; SPEC006 no queda listo para cierre.
## Retest focal Chat68 caso 55 fix08 — TEST-006-047

- **Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Tester. **Alcance:** sólo caso 55, retest del homónimo sintético en HINEBA contra fix08. No se ejecutaron suite global, casos 42/63, SQL, DML, Load ni Reset.
- **Candidato:** paquete `SPEC006-Chat68-case55-fix08-20261204.tar.gz`, SHA esperado y observado `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`; tag runbook `mantarraya-dev:rel-4eee0ab7b7828bd90a9e5ae39d045528190f02057e9569d6d20c8b1ef7d04041`. Development reporta `Enviar` validado por Swagger y `Estado` confirma Swagger responde.
- **Preflight propio:** Angular local `http://localhost:4200/login` HTTP 200; Swagger DEV `http://127.0.0.1:15009/swagger/index.html` HTTP 200; runner usó `proxy.mantarraya-dev.json` (`/api`→`127.0.0.1:15009`). Edge headless con perfil temporal propio; login/logout QA ELFARO HTTP 200 en los tres intentos. No se usó la sesión personal del PO ni Google. El paquete observado por el runner coincide con fix08.
- **Ejecución:** se envió tres veces la consulta sintética `¿Qué roles tiene Homonimo en HINEBA?` desde Angular, con el mismo runner/candidato y sin mutar datos. Intentos: 22:26:58–22:27:10Z, 22:27:40–22:27:51Z y 22:28:50–22:29:01Z. En cada intento la respuesta del chat fue HTTP 503, `X-Faro-Agent-Calls=0`, intent/presentación ausentes, cero referencias estructuradas USER y sin respuesta renderizada. Swagger permaneció HTTP 200. No hubo botones que permitieran validar selección/inserción; no se emitió un envío adicional por clic. No se obtuvo ID de correlación.

| Caso | Esperado | Observado | Dictamen |
|---:|---|---|---|
| 55 | Aclaración de homónimos y dos referencias USER seleccionables; selección/inserción sin envío automático | 3/3 consultas Angular→API HTTP 503; cero referencias y respuesta visible; Foundry=0 | **FAIL** |

- **Bloqueo/diagnóstico pendiente:** el transporte Angular y Swagger responden y la sesión QA autentica; el endpoint de chat contestó 503 tres veces. Esta prueba no identifica la excepción del servidor. Responsable siguiente: Development debe correlacionar los logs de `mantarraya-dev` en las ventanas UTC indicadas y corregir si corresponde; Tester conserva FAIL hasta nuevo retest.
- **Evidencia propia:** runner `evidence/TESTER-Chat68-case55-fix08-20261204.mjs`; resultados por intento `evidence/TESTER-Chat68-case55-fix08-20261204.json`, `...retry2...json`, `...retry3...json`; resumen saneado `evidence/TESTER-Chat68-case55-fix08-summary-20261204.json`. Sin correo, token, filas SQL ni contenido personal en la evidencia.

**Dictamen Tester:** caso 55 `FAIL` en fix08. No se demuestra el expected; el caso no se promueve aunque Swagger y login pasen. Casos 42/63 y el estado global de SPEC006 no se alteran.

| Siguiente paso | Responsable | Estado / condición |
|---|---|---|
| Diagnosticar HTTP 503 del caso 55 en los logs de Mantarraya DEV y corregir la causa concreta | Developer | FAIL; usar ventanas UTC 22:27–22:29 del 2026-12-04; no hay ID de correlación Tester |
| Repetir sólo el caso 55 en Angular tras corrección/candidato nuevo | Tester | Pendiente; conservar FAIL hasta aclaración con dos referencias USER y selección/inserción sin autoenvío |
| Reconciliar CURRENT_TASK y gates | Coordinator | Pendiente del siguiente resultado técnico/QA |

## Preflight y casos base independientes fix08 — TEST-006-048

# Tester — preflight y casos base independientes, fix08

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Git:** `D:/Proyectos/MarVirtualPlatform`, rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol ya contenía cambios previos y no fue modificado por esta ejecución fuera de TEST_REPORT/QA_COVERAGE/evidence. **API candidata:** fix08, SHA-256 del paquete verificado por el runner `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`. **SQL/SP:** SP011 en DEV se toma del SHA reportado en handoff `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`; Tester no leyó SQL en esta ejecución. **Angular:** `localhost:4200` respondió y el proxy configurado apunta a `127.0.0.1:15009`; no hay build/manifest Angular fijado, por lo que la candidata cliente no queda identificada por SHA. **Ejecución:** Edge headless perfil temporal; login/logout de cuenta QA ELFARO HTTP 200; perfil eliminado; no se usó navegador personal/Google. Sin SQL directo, fixture Verify, DML, Load o Reset.

## Preflight

| Comprobación | Resultado |
|---|---|
| `http://localhost:4200/login` | HTTP 200; puerto 4200 accesible |
| `http://127.0.0.1:15009/swagger/index.html` | HTTP 200; puerto 15009 accesible |
| SQL tunnel 11433 | TCP accesible; Tester no abrió conexión ni consultó SQL |
| API paquete fix08 | SHA esperado y observado coinciden en runner |
| Angular candidata | Sin SHA/manifest observados; servicio activo desde localhost, exact build no verificable |
| Git/HEAD | `main`, `469a8b19274cc729180b4f3e11f6936b812d645d` |

## Dictámenes

| Caso/CT | Expected | Observado en Angular/fix08 | Dictamen Tester |
|---|---|---|---|
| CT smoke de portapapeles — 21 checks | Cajas y encabezados vacíos; seis tipos; selección/reemplazo/homónimos; inserción al cursor sin enviar; historial, limpieza al salir/reload/logout | Harness Angular sintético aislado, no Mantarraya, no Google ni perfil del navegador; `PASS 21 SPEC006 startup checks`; el servidor temporal se detuvo al finalizar. Evidencia JSON conserva los checks. | PASS sólo para el smoke sintético; los CT formales permanecen PARTIAL/BLOCKED según cobertura y no se promueven globalmente. |
| 42 | Pantallas activas de HINEBA; incluye marcador fixture `SPEC006CHAT68QA_SCREEN`; el conjunto completo debe igualar el catálogo activo autorizado | HTTP 200, `APPLICATION_SCREEN/results`, 4 items, 1 grupo, marker fixture presente, Foundry=0; login/logout200. Runner conservó sólo HMAC y metadatos, no valores comparables; fixture Verify omitido. | PARTIAL; no exactMatch del conjunto completo. |
| 57 | Usuarios habilitados en `SPEC006CHAT68QA_APP_A`; sólo las membresías sintéticas del fixture | HTTP 200, `APPLICATION_USER/results`, 2 items/2 referencias, todas marcadas como referencias del fixture, Foundry=0; login/logout200. Evidencia no conserva identidad exacta de cada etiqueta (HMAC) y no hizo Verify. | PARTIAL; no exactMatch identificable por usuario. |
| 40 | Aplicaciones de la compañía sintética seleccionada, `COMPANY_APPLICATION` | El setup `COMPANY_APPLICATION` devolvió 2 items/1 app fixture y permitió seleccionar/inserir compañía sin request. La consulta siguiente respondió HTTP 200 `APPLICATION_USER/message`, 0 items, Foundry=1. | FAIL funcional: intent/dirección incorrectos, no lista aplicaciones y ruta catalogable llamó Foundry. |
| 41 | Compañías de la aplicación sintética seleccionada, `COMPANY_APPLICATION`, Foundry=0 | Setup de app sintética y selección/inserción sin request; consulta devuelve `COMPANY_APPLICATION/results`, 2 items, 3 referencias y Foundry=1. | FAIL Q022: dirección responde, pero Foundry debía ser 0. Valores exactos no persistidos. |
| 43 | Aplicación de pantalla sintética seleccionada, `APPLICATION_SCREEN` | HTTP 200, intent correcto/results, 1 item, 2 referencias, marker fixture presente, Foundry=0; selección/inserción sin request. HMAC impide cotejo exacto de etiquetas. | PARTIAL. |
| 44 | Roles de pantalla sintética seleccionada, `SCREEN_ROLE` | HTTP 200, intent correcto/results, 1 item, 2 referencias, marker fixture presente, Foundry=0; selección/inserción sin request. HMAC impide cotejo exacto. | PARTIAL. |
| 46 | Pantallas del rol en aplicación seleccionada, `SCREEN_ROLE` | HTTP 200, intent correcto/results, 1 item, 2 refs, marker fixture presente, Foundry=0; selección/inserción sin request. HMAC impide cotejo exacto de los dos filtros/etiquetas. | PARTIAL. |
| 48 | Usuarios del rol en aplicación seleccionada, `ROLE_USER` conforme a fixture/matriz | HTTP 200, `APPLICATION_USER/results` (intent difiere de expected), 2 items, 3 refs, marker fixture presente, Foundry=0; UI setup seleccionó aplicación y rol sin enviar. | FAIL funcional: intent/dirección no coincide con expected. |

Los casos55 y63 se excluyeron como ordenado. Los demás casos independientes sin expected sintético verificable (incluidos catálogos globales que podrían devolver cuentas/datos reales) no se ejecutaron: **requisito:** baseline de expected sintético exacto y acotado; **responsable:** Coordinator/Development (fixtures autorizados) y Tester al recibirlos; **acción:** proporcionar un fixture ya presente/verificado y expected por valores que se pueda cotejar sin lectura directa de SQL ni exposición personal. No se ejecutó T073 ni reconciliación global/T056.

## Comandos y evidencias

Consulta de casos ejecutada mediante el runner propio existente, con `SPEC006_RERUN_CASES` acotado por caso y evidencia nueva; el runner obtiene la cuenta QA del archivo local autorizado sólo en memoria, nunca imprime ni serializa credenciales/tokens:

```powershell
$env:SPEC006_RERUN_CASES='42'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case42-fix08-20261204.json'
node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case55-fix08-20261204.mjs'
$env:SPEC006_RERUN_CASES='57'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case57-fix08-20261204.json'
node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case55-fix08-20261204.mjs'
Remove-Item Env:\SPEC006_RERUN_CASES,Env:\SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue
```

```powershell
$env:SPEC006_RERUN_CASES='40,41,43,44,46,48'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-base-relations-fix08-20261204.json'
node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case55-fix08-20261204.mjs'
Remove-Item Env:\SPEC006_RERUN_CASES,Env:\SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue
```

El primer comando se separó por archivo de salida en la ejecución real. La salida terminal `CASE55_FAIL` es una etiqueta fija del runner focal de caso55 y **no indica que se haya vuelto a ejecutar caso55** en estas corridas; cada ID ejecutado quedó en `caseResults`. Runner omite explícitamente SQL/Verify/Load/Reset/DML.

Smoke sintético:

```powershell
node 'D:\Proyectos\MarVirtualPlatform\MarVirtualWeb\scripts\spec006-clipboard-smoke.mjs'
```

Resultado `PASS 21 SPEC006 startup checks`; evidencia fuente temporal copiada a `TESTER-Chat68-clipboard-smoke-20261204.json`, SHA-256 `73FB74EEEC6BDDEA5FC8621C9929C29BA86F5263E9F9042EEF8A176AF3BE1191`.

Evidencia por consulta: `TESTER-Chat68-case42-fix08-20261204.json` SHA-256 `BAD0010ACFB5A7ED17349CA307620DDEB971BB761CC09B74C99CBF35DFDC2528`; `TESTER-Chat68-case57-fix08-20261204.json` SHA-256 `980B055DDC1A72CFE82CE9A77E3081940E381F8E564686755EA2D74D8BA2C8FD`; relaciones `TESTER-Chat68-base-relations-fix08-20261204.json` SHA-256 `691C3503BAC9BF47882547E2BF83916B182C11231AED3E2BFCCAC8E81565BF84`. Evidencias conservan HTTP, intents, conteos, Foundry y HMAC/etiquetas sintéticas; no datos personales ni credenciales.

**Resultado de esta asignación:** 3 FAIL funcionales (40, 41 y 48), 5 PARTIAL (42, 43, 44, 46 y 57), smoke aislado 21/21 PASS. No equivale a QA global ni T056. Los casos55/63 permanecen pendientes de sus dependencias y dictámenes existentes.


## Retest focal Chat68 caso 55 fix09 — TEST-006-049

# Tester — retest focal caso 55 en fix09

**Ejecución:** 2026-12-04 17:15 America/Mexico_City (2026-12-04 23:15 UTC). **Dictamen focal:** PASS para caso55 en fix09; esto no modifica TEST-006-047 histórico ni acredita T072/T056/T073 o cierre global.

## Candidata y preflight propio

- Angular: `http://localhost:4200`; API por proxy `/api` al Mantarraya DEV del túnel existente.
- Preflight propio: TCP Angular 4200 disponible, `/login` HTTP 200; API 15009 disponible, Swagger HTTP 200; `Mantarraya-Dev.ps1 -Accion Estado` informó `Swagger responde en la Mac`.
- Pin de API: paquete `SPEC006-Q023-case55-fix09-20261204.tar.gz`; SHA esperado y recalculado localmente `A7AD21BF332A7F4D86C8DA180DDBB9F4682E8179629947EC698DEAD8C2FACEE5`, coincide con la candidata desplegada que Development registró en `evidence/DEV-SPEC006-case55-T055-fix09-20261204.md`. El runner comprueba igualdad del SHA antes de iniciar el caso. `Estado` verifica disponibilidad Swagger, no expone digest runtime independiente; versión esperada se atribuye al registro de despliegue de Development.
- SQL: SP011, SHA de definición registrada `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` (referencia del estado Coordinator; este retest no conectó directamente a SQL).
- Angular no tiene SHA/manifest de build fijado; se registra `NO_DISPONIBLE`. La prueba sí recorrió la instancia Angular local y su proxy.
- Git para el workspace: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; cambios previos del workspace permanecen y no se modificaron.

## Caso y resultado

Se ejecutó solo el caso55 desde Angular DEV con Edge headless, perfil aislado temporal y cuenta QA tomada del almacén local autorizado en memoria. La consulta de homónimos sintéticos de HINEBA devolvió HTTP 200, `intent=clarify`, `presentationKind=clarification`, `clarificationRequired=true`, dos referencias estructuradas tipo USER (USER01 y USER02), `X-Faro-Agent-Calls=0` y respuesta visible en el chat.

Se verificó que ambas referencias tienen IDs opacos distintos y son accesibles por teclado. Se hizo clic en USER01 y después USER02 en pasos separados: cada selección llenó la caja USER y no generó solicitud adicional al chat. Al seleccionar la segunda, la caja quedó con USER02 y dejó de mostrar USER01 (reemplazo de un elemento por caja). El contador quedó en exactamente una solicitud de chat, correspondiente a la consulta inicial. La captura no contiene correos reales ni datos personales; ambos marcadores son sintéticos. Login/logout HTTP 200; perfil temporal limpiado y credenciales/tokens no persistidos. Sin SQL directo, Load/Reset, DML, cambios de fixture, T073, T056 ni otros casos.

**Resultado caso55 fix09: PASS focal.** Los tres intentos HTTP 503 de TEST-006-047/fix08 siguen documentados como FAIL histórico de esa candidata y no se reescriben. La evidencia de Development no se cuenta como ejecución Tester.

## Reproducción y evidencia

Comando (PowerShell, Node 24):

```powershell
node --check 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case55-fix09-20261204.mjs'
$env:SPEC006_RERUN_CASES='55'
$env:SPEC006_EVIDENCE_PATH=(Join-Path (Get-Location) 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case55-fix09-20261204.json')
node 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case55-fix09-20261204.mjs'
Remove-Item Env:SPEC006_RERUN_CASES,Env:SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue
```

Salida: `CASE_55_OBSERVED_200_clarify`, `CASE55_PASS`. El resultado estructurado está en `evidence/TESTER-Chat68-case55-fix09-20261204.json` (SHA-256 `79E72BA4776DB22BD718B80A0F621D56C3401F425963D6A8E72F2DCB053A13AF`); runner Tester `evidence/TESTER-Chat68-case55-fix09-20261204.mjs` (SHA-256 `E5731027D8E4CDA66C6A1ED2B15F29243BFB2465D715D03A78CA5DBC0055113B`).

## Revisión Q-011 caso 55 fix09 — TEST-006-050

## Revisión de requisito Q-011 de correo-only — TEST-006-050 (2026-12-04 17:19 America/Mexico_City)

Esta revisión focal complementa y **corrige el dictamen global de TEST-006-049** sin borrar ese historial. Q-011 de `specs/006-portapapeles-visual-chat/clarify.md` exige que la ficha y la inserción de USER muestren sólo el correo. Repetí la interacción en Angular DEV sobre fix09 y comparé en memoria el texto de cada ficha y el sufijo insertado con los correos sintéticos esperados; la evidencia sólo conserva booleanos, sin guardar el texto.

| Opción | Ficha contiene sólo correo | Inserción coincide exactamente con correo | Indicador de username en inserción | Sin solicitud adicional |
|---|---:|---:|---:|---:|
| USER01 | false | false (`matchEmailOnly=false`) | true | true |
| USER02 | false | false (`matchEmailOnly=false`) | true | true |

Las referencias estructuradas también dieron `structuredDisplayEmailOnly=false` y `structuredInsertionEmailOnly=false`. El flujo de aclaración, dos opciones USER distintas, clic independiente, reemplazo de caja y no-envío conserva **PASS** como subresultado. El requisito correo-only falla para ambas opciones; por ello el **dictamen focal global actual del caso55 en fix09 es FAIL**, aunque TEST-006-049 hubiera pasado los criterios anteriores de aclaración/selección/no-envío.

Evidencia de segunda ejecución: `evidence/TESTER-Chat68-case55-fix09-q011-20261204.json` (SHA-256 `42B48670E7C570823EE835AF1F862EB5265DA4A3F84777840529C493C1FD3304`). Runner de revisión: `evidence/TESTER-Chat68-case55-fix09-q011-20261204.mjs` (SHA-256 `CA8A1234AB4FCFD09FF8A54A285CD1B9E808DD537BF7F0157FC3E804A3A33FE1`). Salida observada `CASE_55_OBSERVED_200_clarify`; informe estructurado retiene `clarificationAndSelectionStatus=PASS`, `q011DisplayInsertionStatus=FAIL`, `overallFocalStatus=FAIL`. No se cambió código ni candidata; no se probaron otras filas ni gates T073/T056.


## Retest focal Chat68 caso 55 fix10 y Q-011 — TEST-006-051

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Dictamen focal overall:** PASS para el caso55 sobre fix10. TEST-006-050 conserva el FAIL histórico de fix09 por correo-only; no se reescribe.

### Preflight y candidata

- Desde el entorno Tester: Angular `localhost:4200` y API DEV `127.0.0.1:15009` accesibles; `/login` y Swagger HTTP 200; el `Estado` del runbook informa Swagger disponible.
- Paquete `D:\Proyectos\API_dev\staging\SPEC006-Chat68-fix10-20261204.tar.gz`: SHA-256 recalculado `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`; coincide con el candidato fix10 y el tag/manifest de despliegue registrados en `DEV_REPORT.md` y `evidence/DEV-SPEC006-fix10-8144-T055-20261205.md` (tag `mantarraya-dev:rel-ca427cd47f698cdaff360218edbad2834a26fba910dac3516525a29d9e2c2e1`, manifest `sha256:673d8998dd881a2503b79dbeeb6f7aae25b5d3ea1d232344416dce7b29f0f0e1`). `Estado` sólo acredita disponibilidad; la asociación de runtime con fix10 se atribuye al registro de Development y se confirma funcionalmente por proxy.
- Angular build SHA/manifest: `NO_DISPONIBLE`. Flujo observado: Angular → `/api` → Mantarraya DEV. SQL/SP no se consultó directamente; SP011 SHA registrada en CURRENT_TASK como `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`.

### Evidencia propia

Una consulta sintética de homónimos visible devolvió HTTP 200, `intent=clarify`, dos referencias USER distintas, `Foundry=0`. Conforme a Q-011, ficha y valor de caja comparados en memoria con las dos direcciones sintéticas esperadas: `cardEmailOnly=true` y `matchEmailOnly=true` para USER01 y USER02; las referencias estructuradas de display e inserción también fueron email-only. No se conserva el texto comparado ni PII. Cada clic seleccionó sin solicitud adicional; una sola caja USER quedó con la segunda selección y reemplazó la primera. Total en esa interacción: una solicitud de chat, sólo la consulta inicial.

Para confirmar el seguimiento de cada identidad, abrí una conversación nueva por opción, pedí aclaración, seleccioné la referencia y compuse el seguimiento desde el correo insertado. Antes de Enviar el texto compuesto coincidía exactamente con el correo seleccionado (sólo se conserva el booleano); seleccionar no generó solicitud. Cada seguimiento respondió HTTP 200, `intent=ROLE_USER`, `Foundry=0`, vacío esperado en HINEBA según fixture (USER01/USER02 no tienen roles allí); la interacción tuvo 2 solicitudes de chat: aclaración y envío explícito del seguimiento. Ambas identidades se probaron por separado.

**Subresultados:** aclaración visible PASS; dos botones USER y teclado PASS; ficha/inserción correo-only Q-011 PASS; inserción sin envío PASS; reemplazo PASS; seguimiento exacto por identidad seleccionada PASS. **Overall caso55 fix10: PASS focal.** No T056/T073 ni otros casos en esta ejecución; no SQL, DML, Load/Reset ni cambios de fixture.

### Evidencia y reproducción

- Runner: `evidence/TESTER-Chat68-case55-fix10-q011-20261205.mjs` (SHA-256 `17D380E53EE35F1B36E28212091C54CCF4C487BD6F4AF80F4B47F8897EF736A2`).
- Resultado saneado: `evidence/TESTER-Chat68-case55-fix10-q011-20261205.json` (SHA-256 `B1972C6B37AE556022EB2A9815CD996B0FA0E4C710799ED4EC86AE0934018E1F`). Sólo guarda booleanos, tipos, estados, conteos/HMAC y SHA de candidata; no conserva correo, tokens o datos personales.
- Salida: `CASE_55_OBSERVED_200_clarify`, `CASE55_PASS`. `TEST-006-050` (fix09) queda inalterado como historia fallida.

**Adjudicación de aserciones del runner:** la evidencia de envío `TESTER-Chat68-case55-fix10-q011-20261205.json` se conserva. Cualquier checker que exija ver el marcador interno USER01/USER02 en la referencia visible contradice Q-011, que obliga a mostrar sólo correo; identidad se coteja mediante comparación booleana del correo sintético esperado. Cualquier checker que exija una referencia USER después del seguimiento `ROLE_USER` también es incorrecto para este fixture: USER01/USER02 no tienen roles HINEBA, así que cero resultados/vacío es lo esperado. El seguimiento sí acredita identidad porque el borrador coincidente con el correo de la opción seleccionada fue enviado y el API devolvió `ROLE_USER`, vacío esperado y Foundry=0. La adjudicación saneada con estas decisiones es `evidence/TESTER-Chat68-case55-fix10-q011-adjudication-20261205.json`, SHA-256 `C9EC463ADD99A22BFBE48705178D0D4BC383CF55AA19A0C479201A2E38E0F559`.

## Q022 relaciones seleccionadas en Angular DEV, API fix10 — TEST-006-052

**Ejecución:** 2026-12-05, preflight Tester propio y navegación Angular local por proxy DEV. Candidata API atribuida por el registro de despliegue y archivo staging recalculado por Tester: fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`. Angular build SHA/manifest `NO_DISPONIBLE`; SQL/SP no fue consultado directamente. No se usaron SQL, Verify, Load, Reset, DML ni cambios de fixture.

| Caso | Expected sintético | Observado | Foundry | Dictamen |
|---|---|---|---:|---|
| 40 | Aplicaciones A y B de compañía sintética; conservar selección explícita; caja no envía | 2 apps esperadas, filtros de compañía conservados, HTTP 200, `COMPANY_APPLICATION`; selección e inserción no generaron solicitud | 0 | PASS |
| 41 | Compañía sintética y compañía activa ya existente vinculadas a App A; conservar dirección App→compañías | 2 compañías esperadas, HTTP 200, `COMPANY_APPLICATION`; selección e inserción no generaron solicitud | 0 | PASS |
| 48 | Un usuario sintético activo tiene rol Admin en App A; ambos filtros se conservan | `ROLE_USER` HTTP 200 y filtros rol+App A correctos, pero 0 usuarios frente a expected 1 | 0 | **FAIL** |

El caso48 es fallo funcional, no de transporte: el fixture esperado contiene un vínculo sintético usuario→rol en App A, y el catálogo devolvió vacío. Mantenerlo FAIL para Development. No se reemplaza por PASS a causa de HTTP 200. Evidencia original de interacción: `evidence/TESTER-Chat68-relations-fix10-20261205.json`, SHA-256 `6767E6B605EC23FA8AEBED774DFCF1DAF47F7C0B4B2DBEBC1FCBADD95819D039`; adjudicación saneada con expected/observed y booleanos: `evidence/TESTER-Chat68-relations-fix10-adjudication-20261205.json`, SHA-256 `2093689FC45EE75024BD52866F9EE47CB9BA466B49429125630CA420FA738CE0`. Runner reproducible: `evidence/TESTER-Chat68-relations-fix10-20261205.mjs`, SHA-256 `63677E00B49EFF3855E9A01BD7471D88CAEA4E8EFE7C2694579A141F03AB7A1F`. La evidencia conserva sólo marcadores sintéticos, conteos, booleanos y HMAC; sin valores personales.

**Estado:** QA focal Q022 de estos tres casos incompleto por caso48. No equivale a retest Chat68 global, T056, T073 ni cierre de SPEC006.

## Chat68 independientes y seguimientos en fix10 — TEST-006-053

**Fecha/zona:** 2026-12-04 18:24–18:29 · America/Mexico_City (2026-12-05 00:24–00:29 UTC). API DEV: fix10 SHA `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`, cotejado con el paquete staging y registro de despliegue. Angular build SHA: `NO_DISPONIBLE`. Ejecución propia con Edge aislado→Angular `/api`→Mantarraya DEV. No se hizo SQL, Verify, Load, Reset, DML ni cambio de fixture.

| Caso | Expected | Observado | Foundry | Dictamen |
|---|---|---|---:|---|
| 42 | Pantallas activas HINEBA; incluye marcador sintético mínimo aprobado | 4 pantallas visibles; marcador esperado presente | 0 | PARTIAL: expected no fija el conjunto completo para comprobar `exactMatch` de todo el catálogo |
| 43 | Aplicación propietaria de pantalla sintética App A | 1 App A; la selección/inserción conserva la ficha sin request | 0 | PASS exactMatch |
| 44 | Rol Admin concedido en pantalla sintética App A | 1 rol de App A esperado; filtro screen preservado; selección sin request | 0 | PASS exactMatch |
| 46 | Pantalla del rol Admin limitado a App A | 1 pantalla esperada; rol y aplicación explícita en borrador | 0 | PASS exactMatch |
| 57 | Usuarios habilitados en App A: USER01 y USER04 sintéticos | 2 referencias con los dos marcadores de identidad esperados | 0 | PASS exactMatch |
| 63 | Seleccionar USER01 desde aclaración de roles en HINEBA; insertar correo y continuar | Dos opciones; USER01 seleccionado; correo-only/no-send; `ROLE_USER` HINEBA vacío, como espera el fixture | 0 | PASS exactMatch |
| 64 | Seleccionar USER02 desde la misma aclaración y continuar | Dos opciones; USER02 distinto; correo-only/no-send; `ROLE_USER` HINEBA vacío, como espera el fixture | 0 | PASS exactMatch |

Para 63/64 se conserva separado el intento de Tester con la variante «el usuario <correo>»: el agente aclaró (`Foundry=1`). Esa formulación no fue la forma aprobada y no se cuenta en el dictamen. El intento inicial de caso64 sin contexto explícito de aplicación dio HTTP 502 y también queda excluido. El retest válido usó `¿Qué roles tiene <correo> en HINEBA?`; en ambos casos el valor insertado se cotejó en memoria con el correo esperado, el click no envió, el borrador mantuvo la identidad y HINEBA, y la petición posterior devolvió `ROLE_USER`, cero filas y Foundry=0.

Q023 establece `SCREEN_ROLE` para ambos sentidos (casos44 y46); el checker inicial era demasiado rígido respecto al nombre de la intención/etiqueta. 57 se cotejó por los dos marcadores de usuarios sintéticos esperados; no se probó selección desde ese resultado.

Evidencia: `evidence/TESTER-Chat68-followup-independent-fix10-20261205.json` (original; 815AB380456E7B7D1FF51751C99FEB066721501A5A10A57CCBFFBE0C77150BD0), `evidence/TESTER-Chat68-followup-independent-fix10-retest3-63-64-20261205.json` (FCD2B99BB81372FA0A6B98DFFB6BCF7001DA3FA6E1D025D5CE589CC6EA0ECF12), `evidence/TESTER-Chat68-followup-independent-fix10-retest-44-46-57-20261205.json` (DE388E913A1EA961DDE6ECB8938DA4352E88982D85B9067FB2EC895B9E8A578B), `evidence/TESTER-Chat68-followup-independent-fix10-retest-46b-20261205.json` (55B4CA0B72624C9AB2B3ADAEF5B6EEA391238D002F8AE72760B9E00E5A98DBE0), `evidence/TESTER-Chat68-independent-cases-fix10-adjudication-20261205.json` (240E298A20FA1EF5B9CBC637FCCA0849FAE4723CF11E8241EC30D1FA72B19395). Runner `evidence/TESTER-Chat68-followup-independent-fix10-20261205.mjs`, SHA-256 `63F82F68194F5C1CAC4BF50CB239786652CEB3593B5EFBAF5A64B276F66286BB`. Evidencia guarda marcadores sintéticos, conteos, booleanos y HMAC; no PII, tokens ni credenciales.

**Dictamen del bloque:** 6 PASS focal y caso42 PARTIAL por falta de expected-set completo. No representa suite completa de 68, T056, T073 ni cierre.

## Q020 T056 integración independiente en Angular/API DEV fix10 — TEST-006-054

**Candidata API:** fix10, SHA-256 `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`, atribuida por el handoff de despliegue y el paquete previamente recalculado por Tester. Angular `localhost:4200`; build SHA/manifest `NO_DISPONIBLE`. SQL/SP SHA-256 `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` según el handoff vigente, sin consulta directa independiente. La ejecución usó Edge aislado, login QA y fixture sintético: Verify inicial y final, Reset/Verify entre escenarios; Swagger/chat, login y logout HTTP 200. No almacené respuestas crudas, PII, credenciales ni tokens. `X-Faro-Agent-Calls` contó las llamadas; la versión exacta del agente y el conteo de SP no se observaron desde el navegador.

| Escenario | Expected / evidencia funcional | Foundry | Dictamen |
|---|---|---:|---|
| Directo catalogado | `COMPANY_APPLICATION`, marcador sintético de aplicaciones visible | 0 | PASS |
| Reformulación real con resultado SQL | Se esperaba retry aceptado y resultado catalogado; el agente respondió aclaración | 1 | FAIL |
| Aclaración real del agente | Aclaración visible en Angular | 1 | PASS |
| Fuera de alcance | Mensaje visible en Angular | 1 | PASS |
| Regresión determinista de roles | `ROLE_USER`, marcadores sintéticos esperados | 0 | PASS |
| Consulta determinista válida sin filas | `ROLE_USER`, mensaje de vacío esperado | 0 | PASS |
| Retry aún fuera del catálogo / mensaje preservado | No se obtuvo salida natural v4 que demostrara esta rama | — | BLOCKED |
| Error de transporte / JSON inválido y aviso controlado | No se provocó con el agente v4 inmutable; no se usaron mocks como integración | — | BLOCKED |
| Operador no autorizado frente a propuesta catalogable | No había cuenta QA existente autenticada en ELFARO y denegada para esta operación; no se crearon cuentas ni cambiaron permisos | — | BLOCKED |

La consulta sintética de reformulación realizó una llamada; la respuesta `clarify` no satisfizo el expected de reintentar en catálogo y presentar datos del SP. No se reclasifica por HTTP 200. El smoke de Development T055 es evidencia separada y no sustituye esta prueba independiente de la consulta en Angular.

**Resultado T056:** `PARTIAL`; conserva un FAIL funcional y tres ramas no ejercitadas. No se acredita T056 PASS, `QA_PASSED` ni `READY_TO_CLOSE`. No se ejecutó T073 ni se mezclan resultados de fix11/fix12.

Evidencia saneada: `evidence/TESTER-Q020-T056-fix10-20261205.json`, SHA-256 `ABCC2D548049B56B146DC5827CDA891DE3AC412E0BC5A6184178DEADDC88522D`; adjudicación: `evidence/TESTER-Q020-T056-fix10-adjudication-20261205.json`. Un intento focal posterior quedó bloqueado antes de llamar a la API porque su preflight exigía otro SHA; no es un resultado funcional: `evidence/TESTER-Q020-T056-fix10-retry2-20261205.json`. Runner: `evidence/TESTER-Q020-T056-fix10-20261205.mjs`.

### Higiene de perfil Edge aislado T056 — TEST-006-054

El runner creó un perfil único bajo `%TEMP%` con el prefijo `spec006-q020-tester-`; el destino revisado fue una sola carpeta de esa ejecución, separado del perfil personal. La ruta absoluta resolvió al mismo directorio previamente observado y se confirmó que ya no tenía procesos Edge asociados. La eliminación con `Remove-Item -LiteralPath <directorio exacto> -Recurse -Force` fue rechazada por la política de ejecución antes de iniciar PowerShell; no se borró ninguna ruta. No se probó otra ruta. Estado de limpieza: **BLOCKED**. Mitigación confirmada: procesos de Edge del perfil aislado cerrados; queda pendiente retirar la carpeta temporal por un canal que permita la operación. No se leyeron ni reportaron cookies, tokens o secretos.

Actualización de higiene coordinada: un segundo intento local de eliminar el perfil también fue rechazado por política antes de ejecutar PowerShell; la remoción sigue sin realizarse y no se probó otra ruta. La carpeta exacta sigue presente, es única y no tiene procesos Edge asociados. Requisito de cierre: intervención local del PO para borrar manualmente únicamente `C:\Users\vlady\AppData\Local\Temp\spec006-q020-tester-pGG2Hk`, o habilitar un canal local autorizado que permita `Remove-Item -LiteralPath` para ese destino exacto. No se inspeccionó el contenido.

## Retest focal Chat68/Q-011 y casos base — fix12, TEST-006-055 (2026-12-04 America/Mexico_City)

### Candidata y preflight Tester

- API Mantarraya DEV atribuida a fix12: paquete `D:\Proyectos\API_dev\staging\SPEC006-case48-fix12-20261205.tar.gz`; SHA-256 recalculado por Tester `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`, coincidente con la candidata asignada. Tag reportado por Development: `mantarraya-dev:rel-a6008831bc186c3974e3ac57a00649128fa5f70364b85fa895f4106c59d2e0cf`; manifest reportado: `sha256:65bff66b551a726e516f18bbe8916319251567becaac308786ace41fe22c6523`.
- Ruta probada desde Angular local `localhost:4200` por proxy `/api` hacia Mantarraya DEV. Login/logout QA HTTP 200. Angular build SHA/manifest: `NO_DISPONIBLE`. SP SQL señalado por el handoff: SP011 SHA `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`; Tester no se conectó a SQL.
- Ejecución con Edge headless y perfil temporal aislado. No se usó sesión personal ni se modificaron datos; no SQL, Verify, Load, Reset o DML. Los artefactos conservan marcadores sintéticos, booleanos, conteos, HMAC y SHA; no conservan correos, identificadores internos, tokens ni secretos.

### Dictamen por caso en la candidata fix12

| Caso | Expected/resultado observado | HTTP / Foundry | Dictamen |
|---|---|---:|---|
| 40 | Dos aplicaciones esperadas de compañía sintética; dirección y filtro conservados; seleccionar e insertar no envía | 200 / 0 | PASS |
| 41 | Dos compañías esperadas para aplicación sintética; dirección aplicación→compañías conservada; selección no envía | 200 / 0 | PASS |
| 42 | Consulta exacta de pantallas para HINEBA; `APPLICATION_SCREEN`, un grupo, 4 items; marcador sintético esperado presente | 200 / 0 | PARTIAL; expected-set completo no fijado |
| 43 | Pantalla→aplicación; App A esperada | 200 / 0 | PASS exactMatch |
| 44 | Pantalla→rol; Admin de App A esperado | 200 / 0 | PASS exactMatch |
| 46 | Rol Admin + App A explícitos→pantalla; ambos filtros conservados | 200 / 0 | PASS exactMatch |
| 48 | Relación base rol + App A devuelve el usuario sintético esperado; Q-011 USER04 de tipo USER, ID estructurado, ficha e inserción sólo correo; clic no envía. Al enviar seguimiento compuesto sólo con usuario/email y App A, la caja ROLE seguía seleccionada pero su texto no estaba en el input; el API respondió `APPLICATION_ROLE`, no `ROLE_USER` | Base 200 / 0; seguimiento 200 / 0 | **FAIL** del subcriterio seguimiento/dirección; selección Q-011 y relación base PASS |
| 55 | Homónimos: dos referencias USER seleccionables; ID distinto por opción; ficha e inserción correo-only; cada clic no envía; reemplazo y dos seguimientos por identidad exacta dan ROLE_USER vacío esperado en HINEBA | 200 / 0 | PASS focal Q-011 |
| 57 | Usuarios asociados a App A; dos referencias USER de los marcadores esperados | 200 / 0 | PASS exactMatch |
| 63 | Selección explícita USER01 desde aclaración de homónimos; inserción email-only/no-send; seguimiento HINEBA sin roles, vacío esperado | 200 / 0 | PASS exactMatch |
| 64 | Selección explícita USER02 distinta de USER01; inserción email-only/no-send; seguimiento HINEBA sin roles, vacío esperado | 200 / 0 | PASS exactMatch |

Caso48 se ejecutó con borrador inspeccionado en memoria: contiene correo seleccionado y App A, sin texto del rol; cajas presentes USER/APPLICATION/ROLE. Se confirma el resultado del envío explícito: intent `APPLICATION_ROLE`, Foundry=0. No se atribuye causalidad a la caja ROLE; el hecho registrado es que la intención/dirección devuelta no coincide con el seguimiento esperado pese a que la caja no fue insertada al input. Se reporta FAIL funcional, no HTTP. El primer intento de rerun 48 no observó request; se conserva aparte, sustituido por el rerun que sí obtuvo respuesta del chat y dictamen anterior.

Caso42 queda PARTIAL, no PASS: la comprobación mínima de marcador se cumplió, pero no se cotejó el set completo del listado. No se consultó SQL para obtener baseline. No ejecutar caso42 contra la variante de consulta con códigos ni afirmar equivalencia total.

### Evidencia y comandos de reproducción

| Alcance | Evidencia (SHA-256) | Runner / candidato |
|---|---|---|
| 55 + Q-011 | `evidence/TESTER-Chat68-case55-fix12-q011-20261205.json` — `68F8B25D0A68ECFDE958BD535BB284B681B7BE59A65401B18F5D8655124AF02E` | `evidence/TESTER-Chat68-case55-fix12-q011-20261205.mjs` — `FE38B958BBB3D2F44D2BE300BA3FCED2D989AB0D865389552A5ABBF18F2AB424` |
| 40/41/48 base | `evidence/TESTER-Chat68-relations-fix12-20261205.json` — `FDC0A5FCB064BD759DF90C97972719694A4DBBBFF6871B8ADF2C61942DEBBB57` | runner used for this evidence: `evidence/TESTER-Chat68-relations-fix12-20261205.mjs`, SHA `0B799BFB9ECDE62755FC7AB4159B7CD892B72B93F993545CB797B31506E4B5E0` |
| 48 Q-011 seguimiento verificado | `evidence/TESTER-Chat68-case48-fix12-q011-followup-20261205.json` — `B74AFCE6152A8210517856617336295CB15C0007BC2DD56966C4053FA239ACEE` | mismo runner de relaciones; candidata fix12 exacta |
| 42/43/44/46/57/63/64 (dictamen independiente inicial) | `evidence/TESTER-Chat68-independent-fix12-20261205.json` — `65AF1F057A25134CE56E81F06956E3D90084BDA6892B4A7E5385D63268D8C927` | `evidence/TESTER-Chat68-followup-independent-fix12-20261205.mjs` — `7D3BCA67BCF318D55B913CB7C2CE97ADF1342D2FAE4822AB312DEA311C3E4D94` |
| 42 marcador mínimo | `evidence/TESTER-Chat68-case42-fix12-minimal-20261205.json` — `1ADD928E1F99A65F10E33F3669D1E3E895EF45DBC2151F76CA6EF9C82385E4CB` | mismo runner independiente; exactMatch general no acreditado |
| 57 adjudicado | `evidence/TESTER-Chat68-case57-fix12-adjudicated-20261205.json` — `EB9AE52CAB0F825AF64893DC844CFCB83FD3B107A9E804CB9236D617F4E52B5D` | mismo runner; exactMatch true contra USER01 + VLADY |

Para reproducir las ejecuciones focales en PowerShell, con Node 24 y el mismo acceso QA ya configurado localmente:

```powershell
$env:SPEC006_RERUN_CASES='48'
$env:SPEC006_EVIDENCE_PATH=(Join-Path (Get-Location) 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case48-fix12-q011-followup-20261205.json')
node 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-relations-fix12-20261205.mjs'
Remove-Item Env:SPEC006_RERUN_CASES,Env:SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue

$env:SPEC006_RERUN_CASES='57'
$env:SPEC006_EVIDENCE_PATH=(Join-Path (Get-Location) 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case57-fix12-adjudicated-20261205.json')
node 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-followup-independent-fix12-20261205.mjs'
Remove-Item Env:SPEC006_RERUN_CASES,Env:SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue

$env:SPEC006_RERUN_CASES='42'
$env:SPEC006_EVIDENCE_PATH=(Join-Path (Get-Location) 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case42-fix12-minimal-20261205.json')
node 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-followup-independent-fix12-20261205.mjs'
Remove-Item Env:SPEC006_RERUN_CASES,Env:SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue
```

El runner de relaciones se ajustó después del JSON base para registrar la separación input/cajas y enviar el borrador explícito por el formulario; ese runner focal quedó con SHA-256 `27780C6F3FE0EA6DABFD0A05DCA8D77617489FC175F862B09D51808D2C260D93` y produjo el rerun caso48 citado. Los hashes de runner anteriores se asocian a sus propias ejecuciones. El caso57 se adjudica con su rerun aislado; no se sobrescribe el JSON inicial cuyo matcher anterior estaba desactualizado.

**Límite:** esta ejecución focal no es reconciliación Chat68 de 68 casos ni T056/T073 ni cierre de SPEC006. Caso48 FAIL y caso42 PARTIAL siguen pendientes; los resultados no habilitan `QA_PASSED` ni `READY_TO_CLOSE`.

## Cobertura independiente adicional Chat68 en fix12 — adjudicación del inventario, 2026-12-04 America/Mexico_City

### Candidata y preflight

- API DEV: paquete SHA-256 `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF` (fix12). SQL: SP011 SHA reportado `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`. Angular build SHA: `NO_DISPONIBLE`; la ruta probada fue Angular local `localhost:4200` y `/api` hacia Mantarraya DEV. Login/logout QA HTTP 200; ejecución con Edge aislado. No se consultó SQL ni se ejecutó Verify/Load/Reset/DML ni se cambió fixture.
- Se preservaron las capturas originales. La primera salida del runner contenía aserciones obsoletas: interpretaba un grupo con cinco roles como agrupación errónea, y omitía IDs opacos en las opciones homónimas. Las repeticiones/adjudicación actual corrigen esos cotejos sin sobrescribir los JSON históricos.
- Evidencia principal de dictamen: `evidence/TESTER-Chat68-independent-pending-fix12-adjudication-20261205.json`, SHA-256 `323C250D1507ADB45FBA43E9E988D312CDB02E4A016F0B4876031E5E294ABC12`. Total inventario focal: 27 casos/resultados, 16 PASS, 10 FAIL, 1 BLOCKED. No acredita T056/T073, QA global ni cierre.

### Casos base cotejados

| Caso | Dictamen fix12 | Evidencia funcional |
|---|---|---|
| 01, 02 | PASS | Dos opciones USER sintéticas distintas, correo-only, IDs opacos distintos y Foundry=0. |
| 03 | FAIL | USER sintético de Carlos visible/seleccionable y click no envía, pero la inserción agrega nombre y username, no solo correo (Q-011). |
| 08 | PASS | Falta usuario; pide aclaración, cero filas y Foundry=0. |
| 09 | PASS | Homónimo al pedir aplicaciones; dos referencias USER correo-only, IDs distintos y Foundry=0. |
| 10 | FAIL | Variante equivalente no presenta opciones; Foundry=1. |
| 11 | PASS | Cinco roles esperados en App A, App B, ELFARO, REVANNCHA y TURNNO; excluye HINEBA; Foundry=0. Un grupo de presentación contiene cinco items. |
| 12, 13 | PASS | Un rol de ELFARO para cada formulación; filtro explícito preservado; Foundry=0. |
| 14 | PASS | Un rol de REVANNCHA, sin mezclar otras aplicaciones; Foundry=0. |
| 15 | FAIL | Correo y TURNNO explícitos, pero responde aclaración vacía y Foundry=1 en vez de `ROLE_USER`. |
| 25, 26 | PASS | Teléfono y correo sintéticos devueltos por separado; no mezclan el otro dato; Foundry=0. |
| 34 | FAIL | Rol ELFARO explícito; respuesta de aclaración vacía en vez del usuario sintético esperado; Foundry=0. |
| 35 | FAIL | Rol y HINEBA explícitos; responde aclaración y no la respuesta determinista vacía esperada; Foundry=0. |
| 36–38 | PASS | Las tres variantes devuelven cinco roles por aplicación y excluyen HINEBA; Foundry=0. |
| 47 | PASS | Una pantalla sintética esperada del rol TURNNO; Foundry=0. |
| 53 | PASS | Aclaración de homónimo con dos opciones USER seleccionables, IDs distintos y correo-only; Foundry=0. |
| 54 | FAIL | Variante equivalente no presenta opciones y llama Foundry una vez. |
| 56 | FAIL | Usuario y REVANNCHA explícitos; no devuelve la pantalla esperada, presenta aclaración vacía y llama Foundry. |

Caso03 repitió el click sobre la referencia estructurada; el textbox recibió un valor no email-only. Evidencia saneada por booleans/HMAC y sin persistir el correo: `evidence/TESTER-Chat68-role-search-fix12-20261205.json`, SHA-256 `CB0243D9BAF22F4557F3E50ADC077017A194FADD9D810D08E360DE8D6C2E2AF4`.

### Casos 42 y 49–52

| Caso | Dictamen | Expected y resultado |
|---|---|---|
| 42 | PASS exactMatch | Pregunta canónica `¿Qué pantallas tiene HINEBA?`: `APPLICATION_SCREEN`, 4/4 labels exactos, marcador presente, Foundry=0. Código esperado↔label se obtuvo del baseline read-only T067 de Development. SHA de evidencia Tester `61BDEF006B0EB3B0E4B7AF0CD672EC61659DE3B6EDC22D708FB45ADD7773735C`; SHA esperado y mapeo `EF0424FD0B943CE0EC8024E678B86E3CE79BB4D2AA73DDDFF6F37EFEA7AAFF56`. El resultado API fix16 de Development no se usó. |
| 49 | FAIL | Aplicación App A seleccionada e insertada en el borrador sin enviar; pregunta de usuarios devolvió `APPLICATION_USER` pero 0 items frente a los 2 usuarios sintéticos esperados, Foundry=0. Evidencia SHA `47D2C41C63B22BDB2B9EF41725C5E9221CA9C8B75E2C3FA12D5283B2374231D3`. |
| 50 | FAIL | Usuario USER01 seleccionado e insertado email-only, click sin envío; al enviar membresías de aplicaciones devolvió aclaración sin filas y Foundry=1. |
| 51 | FAIL | Usuario USER01 seleccionado e insertado email-only, click sin envío; listado de dispositivos devolvió HTTP 503, sin datos y Foundry=0. Ventana de ejecución UTC 2026-12-05 01:46:04–01:46:26; no se capturó ID de correlación. Se requiere Developer para identificar causa del 503 con logs DEV saneados en esa ventana y corregir con regresión focal antes de retest. |
| 52 | BLOCKED | Q023-05/FR-060/SC-039 definen DEVICE→USER sin identificador de registro aprobado como explicación local: «Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico.» Expected: SP=0, Foundry=0; no se debe implementar ni consultar una relación inversa. La ejecución interactiva sigue bloqueada únicamente porque el setup de caso51 aún no ofrece una referencia DEVICE sintética segura seleccionable en Angular. No se obtuvo ficha ni se envió el seguimiento; no se afirma que el expected haya pasado o fallado. Próximo paso: Development resuelve caso51 para producir la referencia DEVICE sintética prevista; después Tester ejecuta caso52 seleccionando/insertando la ficha y coteja la explicación local, SP=0 y Foundry=0. Adjudicación documental sin nueva ejecución: `evidence/TESTER-Chat68-case52-expected-adjudication-20261205.json`. |

Evidencia por ventana de casos 50–52: `evidence/TESTER-Chat68-device-followups-fix12-retest2-20261205.json`, SHA-256 `BB8FA7A0157404DC132E10D2B84D0B208D9BFE6C8C61A7D7333C8EB7A74957FC`. La adjudicación documental del expected y bloqueo de setup de caso52 está en `evidence/TESTER-Chat68-case52-expected-adjudication-20261205.json`; no representa una nueva ejecución. Evidencia del listado App A/caso49: archivo indicado arriba. Candidato API fix12 en todos los casos; sin mezclar resultados de otras SHAs.

### Inventario restante: requisito, responsable y siguiente acción

| Casos no ejecutados | Dependencia/requisito exacto | Responsable y siguiente acción |
|---|---|---|
| 04 | Depende de corregir la inserción no email-only hallada en 03; el seguimiento aún no acredita el texto esperado. | Developer corrige Q-011 en 03 con regresión; Tester retesta 03 y luego ejecuta 04. |
| 05–07 | Los catálogos de pantallas de REVANNCHA/Revancha y ELFARO mezclan pantallas existentes con fixtures; no hay expected-set sintético aprobado por aplicación para cotejo sin leer catálogo no sintético. | Coordinator/Development fijan fuente y expected labels/codes seguros o un snapshot sintético; luego Tester ejecuta exactos. |
| 16–17 | El fixture no contiene un rol sintético `User` con la descripción esperada; no se puede inferir homónimo ni description de otro rol. | Development propone fixture/expected sintético conforme a SDD; Coordinator confirma expectativa; Tester consulta después de Verify autorizado. |
| 18–21, 27–33, 39, 65 | Listados globales de usuarios/aplicaciones/roles/compañías podrían devolver registros de catálogo compartido ajenos al fixture. La restricción de esta ejecución fue sólo datos sintéticos; 65 además involucra usuarios de HINEBA. | PO/Coordinator y Development deben proporcionar una fuente aislada sintética o un modo de consulta que devuelva sólo el fixture y expected-set verificable. Tester no inspecciona ni registra personas/datos reales. |
| 22 | La frase no determina si pide roles definidos de TURNNO o roles asignados; expected de matriz requiere decisión de intención. | Coordinator resuelve expected/intent; después Developer prepara regresión si cambia y Tester ejecuta. |
| 23–24, 45 | No existe baseline sintético exacto del vínculo rol↔pantalla para las pantallas nombradas ni conjunto esperado en esta candidata. | Development entrega expected-set de relación read-only (códigos/counts) y Coordinator confirma filtro/dirección; Tester retesta. |
| 04/49–51, 58–62 | Las variantes con pronombres/seguimientos requieren conversación setup aprobada e interacción real. 58 depende del seguimiento usuario/rol del caso48; 60 depende de USER_DEVICE del caso51. No se equipararon consultas ordinarias a fichas insertadas. | Developer resuelve los fallos 03/48/50/51; Coordinator especifica la secuencia esperada de 59/61/62; Tester corre los seguimientos restantes después de sus dependencias. |
| 52 | Expected de Q023-05/FR-060/SC-039: explicación local para DEVICE→USER sin ID de registro aprobado; SP=0 y Foundry=0. Bloqueado sólo porque caso51 no entrega una referencia DEVICE sintética segura seleccionable para el setup Angular. | Development corrige/valida caso51 para producir la referencia sintética prevista; luego Tester ejecuta la interacción de caso52 y coteja explicación/SP=0/Foundry=0. No implementar la ruta inversa ni crear fixture/dispositivo. |
| 66–68 | Flujo histórico retirado, sin datos sintéticos/expected vigente para reintroducirlo; no se ejecutó una ruta equivalente en esta asignación. | Coordinator confirma el expected de no-regresión desde Explorer vigente; Tester sólo ejecuta si la matriz vigente mantiene ese gate, sin reinstalar flujo retirado. |

No se avanzaron T056, T073, suite global, SQL, fixture ni cierre. La tabla anterior mantiene los casos omitidos como dependencia/pendiente, no PASS. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Evidencias

- Inventario/adjudicación: `evidence/TESTER-Chat68-independent-pending-fix12-adjudication-20261205.json` (SHA-256 `323C250D1507ADB45FBA43E9E988D312CDB02E4A016F0B4876031E5E294ABC12`).
- Capturas iniciales preservadas: `evidence/TESTER-Chat68-independent-pending-fix12-20261205.json` (SHA `943D35CDA6CE8B9DEB046EB3C0B9DE214F52FAC75351C2E44633D85C16C0507E`); retests IDs/roles en `TESTER-Chat68-identity-followup-fix12-20261205.json` y `TESTER-Chat68-role-search-fix12-20261205.json`.
- Runner propio de Tester (sin cambios a aplicación): `evidence/TESTER-Chat68-independent-pending-fix12-20261205.mjs`, SHA-256 final `7C3CBC3BB36EC7DE3257C075BFE448B02CCB1A2ECB12A0BB089029BA2A1E9DC0`.





## Preparación Tester — Q023/T072–T073 y Chat68 casos 51–52 — 2026-12-05

**Dictamen actual: PREPARADO / QA NO INICIADA.** Development reportó que pin5 fue desplegado temporalmente, falló el smoke y está revirtiendo DEV a fix13/pin4. Hasta recibir confirmación del rollback y leer el SHA/imageId activos, la candidata observada es `NO_VERIFICABLE`; no ejecuté consultas ni atribuí resultados históricos a pin4. La ventana pin5 queda excluida del cotejo fix13.

Revisé el runner Angular de T073 `evidence/TESTER-Q023-T073-Angular-20261204.mjs`: fija la SHA antigua fix03 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D` y realiza `Verify` read-only antes/después (sin Load/Reset/DML). No puede producir evidencia de la candidata actual sin un guard actualizado tras confirmar identidad; por ahora no se ejecutó. El oráculo de 30 sentidos, dos formulaciones, filtros, homónimos, follow-ups, global/contexto y límites está en `specs/006-portapapeles-visual-chat/q023-relation-matrix.md` y los criterios T073 en `specs/006-portapapeles-visual-chat/tasks.md`.

Caso51 queda `NOT_RUN` hasta confirmar pin4: se cotejará únicamente `USER_DEVICE` desde Angular con identidad sintética; no se expondrán `DeviceRegistrations.Id`, `InstallationId` ni `PushToken`. Caso52 continúa `BLOCKED` hasta que el 51 produzca una referencia DEVICE sintética seleccionable; su expected de Q023-24 es explicación local, sin búsqueda inversa, SP=0 y Foundry=0. No se ejecutó SQL, fixture, Load, Reset, DML ni consulta de chat.

Evidencia de preparación: `evidence/TESTER-Q023-T072-T073-preparation-rollback-20261205.json`. Este registro no declara T072/T073 ni Chat68 PASS, no acredita versión runtime ni sustituye la verificación independiente posterior.

**Ajuste de gate (instrucción Coordinator, 2026-12-05):** aun después de confirmar rollback pin4, el caso51 no se ejecuta hasta que Development aporte la causa de los logs de la falla y una candidata corregida identificable. El caso52 sigue dependiendo además de que 51 genere una referencia DEVICE sintética seleccionable. T072/T073 independientes pueden retomarse después del acuse de rollback pin4 y preflight Tester propio.

## Retest independiente Q023/T073 no dispositivo y Chat68 focal — TEST-006-059 — fix13/pin4

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Dictamen:** T073 `PARTIAL`; 56/60 formulaciones base no dispositivo pasan tras adjudicar Q023-11 con la regla aprobada Q-011, el suplemento pasa 10/10; cuatro formulaciones de dispositivos quedan retenidas. Chat68 focal 43, 44, 46 y 57 pasa 4/4. Esto no es QA global SPEC006 ni cierre.

**Candidata/versionado:** Development documenta rollback manual a fix13/pin4. Tester re-hashó el tar local de rollback `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459`; su código corresponde a SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; rollback registra image ID `sha256:b4f22335dc1b999eeb1ac83a82236d907bbb1d162d2ea8d8f84286283b433c9e`. Fuentes de runtime: DEV_REPORT rollback y `evidence/DEV-Q020-T056-post-rollback-diagnosis-20261205.json`. El preflight Tester verifica Angular/Swagger/ruta; no ejecuta Docker inspect independiente. Angular build SHA `NO_DISPONIBLE`.

**Preflight propio:** `GET http://localhost:4200/login` 200; Swagger DEV JSON 200; login/logout de la cuenta QA ELFARO 200; Edge headless con perfil temporal propio, perfil limpiado. No navegador personal ni Google. No SQL, consulta directa, Verify, Load, Reset, DML ni cambios a API/Angular/fixture.

**Q023/T073 base:** se enviaron desde Angular 28 direcciones no relacionadas con dispositivo, dos formulaciones cada una (56/56 HTTP 200). El cotejo revisó intención, marcador/explicación visible, filtro, referencias estructuradas, `X-Faro-Agent-Calls=0` y equivalencia HMAC entre formulaciones. La captura inicial tenía 54/56 aserciones PASS; ambas formas de Q023-11 fallaron sólo porque el harness esperaba el nombre «Vlady QA…», aunque `clarify.md` Q-011 exige que ficha e inserción USER sean únicamente correo. No cambié producto ni SDD. Repetí Q023-11 focal con expected Q-011: `ROLE_USER`, filtro App A y rol esperado, una referencia USER, visualización e inserción email-only `true`, Foundry=0; no se persistió ni reportó el correo literal. Así se adjudican los 56/56 checks no dispositivo como PASS, con 28/28 pares equivalentes. Se preservan JSON original y FAIL instrumental para trazabilidad. El contador agregado del runner original muestra `casePairs=30` por su longitud estática; el conteo independiente de IDs capturados es 28 y queda explicado en la evidencia de adjudicación.

Se retuvieron cuatro formulaciones: Q023-13 `USER_DEVICE` (dos formas) junto con Chat68 caso51; Q023-24 `DEVICE_USER` (dos formas) junto con caso52. No se envió ninguna de esas consultas. El Coordinator mantiene caso51 `BLOCKED` por `SIN_COINCIDENCIAS`; existe un HTTP 503 fix13 previo conservado como histórico, pero no se atribuye una nueva observación. Caso52 espera la referencia DEVICE sintética seleccionable del 51.

**T073 suplemento:** 10/10 PASS, incluidos alternativa compañía→usuarios habilitados, seguimiento de aplicaciones, rol homónimo sin app, rol sin asignaciones y precedencia de filtro explícito; Foundry=0. **Dictamen T073 sigue PARTIAL** por las cuatro formulaciones retenidas; no se transforma en PASS total.

**Chat68 fuera de 51/52:** desde Angular DEV, 43 aplicación de pantalla en seguimiento, 44 roles de pantalla y 46 pantallas del rol+app; los tres resultados relacionales exactos y la selección en caja/sin autoenvío pasaron. Caso57 devuelve exactamente los dos usuarios sintéticos previstos para la aplicación, sin otros. Los cuatro: HTTP 200, contenido exacto en el harness en memoria, Foundry=0. Caso42 no se ejecutó porque falta expected-set completo aprobado; 63/64 dependen de una aclaración de homónimos que no está demostrada actualmente. T056 continúa sin QA: pin5 smoke FAIL, pendiente candidato corregido y smoke API PASS. Caso51/52 no se ejecutaron.

**Evidencia y comandos:** la evidencia de consolidación es `evidence/TESTER-Q023-T073-fix13-adjudication-20261205.json` (SHA-256 `63FEB5FA068C809BF4BC6F9345EB91F297D70463F6621DBCF82AA7F515583926`). Subresultados: preflight `TESTER-Q023-T073-fix13-preflight-20261205.json` (87A51180C1B6292739818AA92CAFC4C58C3F8848F9856A7564652CDBA9EAAABF); base no-dispositivo `TESTER-Q023-T073-fix13-nondevice-20261205.json` (35C49A1BBD35B3856280040A17C5ECA4A6FCB24FE1517D753138FE9C03C8B8B5); retest Q-011 `TESTER-Q023-11-email-only-fix13-20261205.json` (5DA722339C2B59F27F9C18672353B407047870065DDBA874478EEF1D096179B0); suplemento `TESTER-Q023-T073-fix13-supplemental-20261205.json` (E84C142B17F48DC3EBC72BECAB9817AC873AC0B260E037FFAD6F62E46C6CE907); Chat68 `TESTER-Chat68-fix13-independent-relations-20261205.json` (1B9EF349E09F120294E9C48AB7CB918D623BB37BEAEB97BB445E034EB421398C). Runner T073 candidato: `evidence/TESTER-Q023-T073-fix13-independent-20261205.mjs`; runner Q-011 focal: `evidence/TESTER-Q023-11-email-only-fix13-20261205.mjs`; Chat68 focal: `evidence/TESTER-Chat68-fix13-independent-relations-20261205.mjs`.

Reproducción por PowerShell desde la raíz, sin imprimir secretos:

```powershell
$env:SPEC006_T073_TARGET_CASES='Q023-01,Q023-02,Q023-03,Q023-04,Q023-05,Q023-06,Q023-07,Q023-08,Q023-09,Q023-10,Q023-11,Q023-12,Q023-14,Q023-15,Q023-16,Q023-17,Q023-18,Q023-19,Q023-20,Q023-21,Q023-22,Q023-23,Q023-25,Q023-26,Q023-27,Q023-28,Q023-29,Q023-30'
$env:SPEC006_T073_EVIDENCE_PATH='handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q023-T073-fix13-nondevice-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q023-T073-fix13-independent-20261205.mjs'
```

El runner suplementario se ejecutó con `$env:SPEC006_T073_EXTRAS_ONLY='1'`; Q023-11 con `$env:SPEC006_T073_TARGET_CASES='Q023-11'`; Chat68 con `$env:SPEC006_RERUN_CASES='43,44,46,57'`. Cada corrida usa evidencia distinta y no modifica datos.

| Pendiente | Responsable | Estado / siguiente acción |
|---|---|---|
| T073 Q023-13/24 (cuatro formulaciones de dispositivo) | Development + Tester | BLOCKED/HELD; caso51 sigue SIN_COINCIDENCIAS y caso52 espera referencia DEVICE seleccionable. Retomar sólo al cumplir gates. |
| Chat68 caso51 | Development | BLOCKED por SIN_COINCIDENCIAS según Coordinator; aportar causa y candidata corregida. No ejecutado en este pase. |
| Chat68 caso52 | Tester | BLOCKED hasta que el 51 produzca referencia DEVICE seleccionable. |
| Chat68 caso42 | Coordinator | Definir expected-set completo de pantallas sin exponer filas personales; no ejecutar hasta entonces. |
| Chat68 casos63/64 | Development / Tester | Dependen de aclaración homónima USER seleccionable; retomar tras fix. |
| T056 | Development / Tester | No iniciar QA hasta smoke API PASS de candidata corregida. |

`QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no se promovieron estados globales ni PASS históricos.

### TEST-006-059 — Adenda Chat68 de contexto en fix13/pin4 — 2026-12-05

Para continuar los casos disponibles sin repetir fallos ya atribuidos, ejecuté en Angular los casos 40 y 41 (contexto Company→Applications y Application→Companies). Ambos devolvieron la relación sintética exacta, conservaron el borrador con la entidad seleccionada y el seguimiento, no enviaron solicitudes al seleccionar/insertar, HTTP 200 y Foundry=0. El mismo candidato y reglas de seguridad de TEST-006-059 aplican. Evidencia `evidence/TESTER-Chat68-fix13-context-relations-20261205.json` SHA-256 `40206602CDBD4D3496F6652221FD0A6B8CFFC06656D3337D8C6BEFF171935605`; runner `evidence/TESTER-Chat68-fix13-independent-relations-20261205.mjs` SHA-256 `712C37FBB585FA1EE50C8C242CAE11696DF38D86A2C598DB305828FCA7CDCA2E` (el runner seleccionó sólo 40/41 para esta evidencia). Casos Chat68 independientes PASS en esta candidata: 40, 41, 43, 44, 46 y 57 (6 focales). No se ejecutó caso51/52 ni se tocó SQL/fixture.

Resumen actualizado sin alterar la evidencia anterior: `evidence/TESTER-Q023-T073-fix13-adjudication-20261205-r2.json` SHA-256 `CB26088448938213A8962518775EF5634D940A888318FD9B66AAC7FDE57CB6C7`. Los límites de T073, Chat68 global, T056 y SPEC006 permanecen como indica TEST-006-059.


### Suspensión temporal de nuevas consultas — T056 en DEV — 2026-12-05

Development informó que una candidata T056 booleana se ejecuta temporalmente en Mantarraya DEV y después se hará rollback a fix13/pin4. Por instrucción de Coordinator, no envié nuevas consultas Angular durante esa ventana para no mezclar versiones. La siguiente lista preparada para retomar sobre pin4 (sin repetir 40/41/43/44/46/57) es Chat68 casos 11, 12, 13, 14, 36, 37, 38 y 47: todos tienen expectativa sintética conocida/relación independiente de dispositivos; 42 sigue sin expected-set completo; 51/52, 63/64 quedan retenidos por sus gates. Antes de continuar se exige confirmación Development de rollback completado y versión pin4 activa.

### TEST-006-060 — T056 y casos Chat68 independientes en fix20/pin5 — 2026-12-05

**Candidata:** `fix20/pin5`, paquete DEV SHA-256 `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`; el paquete local `D:\Proyectos\API_dev\staging\SPEC006-T056-fix20-20261205.tar.gz` se rehashó y coincidió. Tag/manifest y envío proceden del DEV_REPORT. El digest que atendió cada petición no se expone por Angular; la identidad activa se atribuye al handoff de Development, no a verificación runtime independiente. Preflight Tester propio: Angular `/login` 200, Swagger/chat 200, QA login/logout 200, Edge aislado y perfil limpiado.

**T056 desde Angular:** catálogo conocido respondió `COMPANY_APPLICATION/results`, un grupo, dos aplicaciones sintéticas y `X-Faro-Agent-Calls=0`: **PASS**. La consulta typo de roles respondió HTTP 200 `ROLE_USER/results`, una llamada Foundry, `X-Faro-Catalog-Retry=ACCEPTED`, un grupo/ítem/referencia ROLE, marcador REVANNCHA y ningún marcador de otra app del fixture. **T056 queda PARTIAL** porque el DTO/presentación y la burbuja no muestran ni incluyen el USER/correo sintético; no puedo acreditar independientemente el filtro de correo. No infiero un defecto de filtro sólo por falta de eco del correo. El retest sólo mejoró la captura en memoria; por ejecución hubo una llamada al agente. Pin v5 y número de SP no se observaron por petición desde el browser.

**Chat68 independiente:** casos 11, 12, 13, 14, 36, 37 y 38: 13/14 formulaciones PASS. Caso 14, formulación 2, es FAIL: el resultado/rol de REVANNCHA fue correcto y su HMAC de contenido coincide con formulación 1, pero Foundry fue llamado una vez cuando se esperaba cero. Caso 42: expected exacto de T067, cuatro pantallas, `APPLICATION_SCREEN`, HTTP 200, Foundry=0 y `exactMatch=true`: PASS focal.

**Corrección de metadatos preservando evidencia:** el JSON raw del runner de roles conserva `candidateSha256DeclaredByDevelopment` correcto para fix20, pero por claves duplicadas heredadas sus campos `candidateVersionLabel`/`candidatePackageSha256` reflejan fix13. No se reescribió ni repitió la evidencia; la discrepancia y atribución están en `evidence/TESTER-Chat68-fix20-role-cases-adjudication-20261205.json`. El runner copiado se corrigió para futuras ejecuciones.

**Evidencia:** T056 `evidence/TESTER-Q020-T056-fix20-angular-20261205.json` SHA `0C1BBE4F5B76009676B029D80D196B8DCC8A034CFC05A8A00C2865990E6CEE67`; retest typo `evidence/TESTER-Q020-T056-fix20-angular-typo-retest-20261205.json` SHA `96606D7426E60231AD30431DADCAF808B1CB2D591022644CA617D632F41AE480`; adjudicación `evidence/TESTER-Q020-T056-fix20-adjudication-20261205.json`. Roles raw `evidence/TESTER-Chat68-fix20-role-cases-20261205.json` SHA `6F789EEDA889542A233212C673BA76288BD244F076BAC4D9D9F9B0A015D6A035`; caso42 `evidence/TESTER-Chat68-case42-fix20-run01-20261205.json` SHA `7FEDC66FB11E37009A0B63213B53CB3B5E1942CF15DF5DF8AB908A1B280DACBE`.

No se ejecutó SQL, Verify, Load, Reset ni DML; no se persistieron respuestas, credenciales, tokens o PII. Los estados de 51/52, 63/64 y otras filas no cubiertas no cambian. Esto no es QA global Chat68, T056 completo, `QA_PASSED` ni cierre. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

**Comandos de reproducción desde PowerShell en la raíz** (usa evidencia con nombre único para conservar los resultados existentes):

```powershell
$env:SPEC006_T056_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q020-T056-fix20-angular-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q020-T056-fix20-angular-20261205.mjs'

$env:SPEC006_T073_TARGET_CASES='CHAT68-11,CHAT68-12,CHAT68-13,CHAT68-14,CHAT68-36,CHAT68-37,CHAT68-38'
$env:SPEC006_T073_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-fix20-role-cases-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-fix20-role-cases-20261205.mjs'

$env:SPEC006_RERUN_CASES='42'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case42-fix20-run01-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case42-fix20-20261205.mjs'
```

#### Adenda TEST-006-060 — Chat68 caso 47 — fix20/pin5

Caso 47 PASS focal: desde Angular, la relación `SCREEN_ROLE` devolvió exactamente una pantalla sintética de TURNNO y una referencia ROLE sintética TURNNO; HTTP 200 y Foundry=0. El paquete local rehashado coincidió con la SHA de fix20 indicada arriba. No SQL/fixture/Verify/Load/Reset/DML. Evidencia `evidence/TESTER-Chat68-case47-fix20-run01-20261205.json`, SHA-256 `AD6DCEC9B4FB07BD82611D8C29BC4D7CA8CF784686C3AC38A237003A92896EB6`; runner `evidence/TESTER-Chat68-case47-fix20-20261205.mjs`, SHA-256 `EFDC4D80D69069F25D41FA408E98B5600B7DA2F7D0D0FA424969C762FB151B88`. Esto no promueve el conjunto global ni cambia `QA_PASSED=NO` / `READY_TO_CLOSE=NO`.

#### T056 final triage — API DTO frente a burbuja de Angular — 2026-12-05

Tester ejecutó una sola consulta sintética T056 desde Angular contra fix20. El arnés inspeccionó la copia JSON del response dentro del interceptor antes de devolverlo al componente; la copia y el body nunca se escribieron. Después cotejó la burbuja renderizada. Resultado: `apiHasUserEmailReference=false`, `apiUserReferenceCount=1`, `uiShowsExpectedUserEmail=false`, `foundryCalls=1`, `catalogRetry=ACCEPTED`, `resultGroups=1`, `resultItems=1`, `revannchaMarker=true`, `unrelatedAppMarker=false`; HTTP 200, `ROLE_USER/results`. Por tanto, hay una referencia USER en la respuesta, pero no contiene el correo sintético esperado en sus campos de ficha/inserción, y la burbuja tampoco presenta ese correo. Este resultado distingue ausencia en el API de un probe UI incompleto. **T056 conserva PARTIAL**: Foundry reintenta y el resultado está acotado a REVANNCHA, pero el filtro de correo no queda acreditado en contenido verificable. Sin segunda consulta, SQL/DML/Load/Reset/Verify; no se guardó correo, pregunta ni body. Evidencia booleana `evidence/TESTER-Q020-T056-fix20-final-triage-20261205.json`, SHA-256 `D3D5B6496CC6D07CB3A2187C09AAB0FA4FFA091645F38E40259BD0DA6882B620`.

### TEST-006-061 — T056 fix21: referencia USER, ficha, inserción y no envío — 2026-12-05

**Dictamen focal: PASS.** Preflight independiente: Angular `/login` HTTP 200; Swagger DEV y ruta de chat HTTP 200; QA ELFARO login/logout 200/200; navegador Edge con perfil aislado, eliminado al terminar. La candidata se atribuye al handoff de Development: paquete SHA-256 `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, manifest OCI `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`; smoke API revisado `PASS_SMOKE_ONLY`. El runtime no expone por respuesta el digest; no se afirma una medición independiente del digest por Angular.

Una consulta sintética por Angular produjo HTTP 200, `ROLE_USER/results`, una llamada a Foundry, retry `ACCEPTED`, un grupo y un resultado dentro de REVANNCHA, sin marcador de otra aplicación. La referencia USER estructurada se conservó como USER con ID idéntico entre DTO, elemento seleccionable y ficha; `DisplayLabel` e `InsertionText` fueron sólo el correo sintético esperado. Tras pulsar la referencia, la ficha Usuarios mostró sólo ese correo. Al pulsar la ficha, el borrador recibió exactamente el correo, la burbuja visible permaneció idéntica y el contador de consultas al chat siguió en 1: la selección/inserción no envió una nueva consulta.

Evidencia saneada: `evidence/TESTER-Q020-T056-fix21-angular-20261205.json`, SHA-256 `D4F9A94A153A03DD4E0076ED0FAC498C0B402A4FDA81F079F52AE8DC448A2A50`; runner reproducible `evidence/TESTER-Q020-T056-fix21-angular-20261205.mjs`, SHA-256 `7C1F4031A679A000692B367552DEB14C13D38B5773359007F94EDC98F35B47AE`. Smoke Development revisado `evidence/DEV-Q020-T056-fix21-api-smoke-20261205.json`, SHA-256 `D9B7DA30E6983F9BD795BE4498D0A94C295F8757822E00BB36BCF12302BC0BD2`. No se persistieron correo, ID, prompt, body ni respuesta; no se ejecutó SQL, fixture, Load/Reset/Verify o DML.

El pase acredita únicamente este recorrido focal T056 en fix21. No promueve Chat68 completo, T055, T056 global ni SPEC006; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. Se transfiere el dictamen a Coordinator para reconciliar el estado.

### TEST-006-062 — Chat68 roles cases 11, 12, 13, 36, 37 y 38 — fix21 — 2026-12-05

**Dictamen del bloque: PARTIAL por límite del arnés; 12/12 subcasos individuales PASS.** Se ejecutaron en Angular DEV seis pares de formulaciones (12 consultas) de los casos 11, 12, 13, 36, 37 y 38. Todas fueron HTTP 200 `ROLE_USER`, Foundry=0, con expected funcional cumplido y equivalencia entre formulaciones de cada par. Los casos generales devolvieron los cinco roles agrupados por las aplicaciones sintéticas esperadas (App A, App B, ELFARO, REVANNCHA y TURNNO; sin HINEBA); 12/13 devolvieron el rol sintético esperado en ELFARO. El caso14 se excluyó para no mezclarlo con el trigger REVANNCHA que está bajo triage de T056/fix22.

Preflight propio: Angular `/login` 200, Swagger y ruta chat 200, ruta protegida anónima 401, QA login/logout 200/200, Edge aislado limpiado. Candidata atribuida al rollback/deployment handoff de Coordinator/Development: fix21/pin5 paquete SHA-256 `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, manifest `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`. El browser verifica Angular/API; la respuesta no expone el digest OCI por petición.

**Límite:** el runner generó `matrix.casePairs=7` y `angularSubmissions=14` usando la tabla completa aunque el filtro explícito ejecutó sólo seis pares y doce envíos. El JSON raw enumera las doce ejecuciones; la adjudicación separada consigna los conteos reales y mantiene el bloque PARTIAL hasta corregir el contador del arnés. No se modificó el raw ni se repitieron consultas.

Evidencia raw `evidence/TESTER-Chat68-role-phrasing-fix21-20261205.json`, SHA-256 `F5D3E3C93E22454BA9FAB84B5B703CBA41F2C2DB25CABE9CA6203604D11A5514`; adjudicación booleana `evidence/TESTER-Chat68-role-phrasing-fix21-adjudication-20261205.json`, SHA-256 `848C596A7C54C068A0AD2C290C26EF3FCCF0E5B83BDA39FFC7B8A162E568CEFB`; runner `evidence/TESTER-Chat68-role-phrasing-fix21-20261205.mjs`, SHA-256 `20067FDEB6E7C25501BC0ADA7F8529D2B64EFDE899AECC37ECD5F1B91A8FF1CA`. Se guardaron estados, conteos y hashes; no textos de respuestas, prompt, correo o IDs. Sin SQL/fixture/Load/Reset/Verify/DML.

### TEST-006-063 — Chat68 relaciones contextualizadas 43, 44 y 46 — fix21 — 2026-12-05

**Dictamen focal: PASS.** Preflight Angular `/login` y Swagger/ruta chat 200; QA login/logout 200/200; perfil Edge aislado limpiado. Candidata fix21/pin5 API paquete SHA-256 `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, manifest según handoff `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`. Fuente: rollback/deployment handoff de Coordinator/Development y smoke fix21; no se atribuye observación independiente del digest OCI desde Angular.

| Caso | Cotejo funcional | Integración |
|---|---|---|
| 43 | Seleccioné la pantalla sintética y pregunté por su aplicación; `APPLICATION_SCREEN`, una aplicación App A exacta y borrador compuesto exacto. | Setup + final HTTP 200; Foundry=0; dos selecciones/inserciones sin envío. |
| 44 | Seleccioné la pantalla sintética y pregunté por sus roles; `SCREEN_ROLE`, un rol App A exacto y borrador exacto. | Setup + final HTTP 200; Foundry=0; dos selecciones/inserciones sin envío. |
| 46 | Seleccioné aplicación y rol; pregunté qué pantallas concede; `SCREEN_ROLE`, una pantalla App A exacta y filtros/draft exactos. | Dos setups + final HTTP 200; Foundry=0; cuatro selecciones/inserciones sin envío. |

Se observaron siete solicitudes de chat entre setups y resultados; todos los setups y resultados tuvieron Foundry=0. Seleccionar e insertar no originó requests adicionales. Evidencia raw `evidence/TESTER-Chat68-context-relations-fix21-20261205.json`, SHA-256 `E945AE791DB159704ECC069F4DA6BB8D9AD0F2E836475D18324764866D8C5D36`; adjudicación `evidence/TESTER-Chat68-context-relations-fix21-adjudication-20261205.json`, SHA-256 `3041053203A584FBC12AC6723499309F906F3C0002BD494AFE9CE17BAA42C03A`; runner `evidence/TESTER-Chat68-context-relations-fix21-20261205.mjs`, SHA-256 `2E82BBAF4E52B8C7393381C86C0C60CDD7A3BA4D072E2D6D5B7942F25D0F6364`. No respuestas/PII reales persistidas; no SQL, fixture, Load/Reset/Verify o DML.

Estos son dictámenes focales de fix21, no QA global de Chat68/T056/SPEC006. Casos 14, 51/52, T056 global y T073 quedan fuera de este pase; no se cambian sus estados ni `QA_PASSED=NO` / `READY_TO_CLOSE=NO`.

### TEST-006-064 — transición de candidata durante Chat68 — 2026-12-05

**Cierre del bloque independiente previo:** fix21 conserva los dictámenes anteriores de TEST-006-062 (seis pares, doce envíos; bloque PARTIAL por contador estático del harness con 12/12 subcasos PASS) y TEST-006-063 (casos 43, 44 y 46, PASS focal). Se detuvo el avance de otros casos al detectarse despliegue concurrente.

**Atribución de casos 47 y 57: BLOCKED, no contados.** Los resultados raw de ambos son funcionalmente PASS (HTTP 200, `SCREEN_ROLE`/`APPLICATION_USER`, Foundry=0; caso47 una pantalla TURNNO y refs ROLE/SCREEN; caso57 dos refs USER del fixture). Sin embargo, el smoke/despliegue fix23 comenzó a las `2026-12-05T18:42:56.8813213Z`; los casos47/57 iniciaron después, a `18:43:48.975Z` y `18:44:49.833Z`. El arnés los etiquetó fix21, pero Angular no permite observar el digest por respuesta. Por tanto, preservo los JSON sin modificarlos, los excluyo de cualquier candidato y no los sumo como PASS fix21 ni fix23; quedan para retest después del T056 focal.

Adjudicación de ventana `evidence/TESTER-Chat68-candidate-window-adjudication-20261205.json`, SHA-256 `ED4B6865EF75D5B7EDAA79E909EEAE915F2A4304998C22F067DB4F3453B06EFC`. Raw caso47 `evidence/TESTER-Chat68-case47-fix21-20261205.json`, SHA-256 `738E4896DE216F9896460AEF9E9E9955B576DA1E2A3632B3602E5BAEAB1D66F6`; raw caso57 `evidence/TESTER-Chat68-case57-fix21-20261205.json`, SHA-256 `18F265C749FE4000D81E6582CBF42898799A6752DFE0BDC2EAB424405EC3500F`. No se usó SQL/fixture/Load/Reset/Verify/DML. Siguiente gate: T056 focal sobre fix23; después retomar 47/57 sólo con la versión identificada.

`QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 sigue abierto.

### TEST-006-065 — T056 fix23: fallback natural en Angular — 2026-12-05

**Dictamen focal: PASS.** En Angular DEV, una consulta sintética canónica alcanzó HTTP 200, ROLE_USER, presentation=message, cero grupos/ítems, una invocación Foundry, retry ACCEPTED, y un mensaje del API no vacío que no es el fallback genérico. La burbuja se renderizó y coincidió con el mensaje natural del API; no se persistió el texto ni la pregunta. Se observó exactamente una solicitud de chat. QA login/logout y preflight Angular/Swagger: HTTP 200. Perfil Edge aislado eliminado.

Candidata atribuida al handoff fix23 de Development/Coordinator: paquete SHA-256 97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813, manifest OCI sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872; la respuesta Angular no expone digest de runtime y no afirmo lectura independiente del image digest. Evidencia booleana evidence/TESTER-Q020-T056-fix23-angular-20261205.json, SHA-256 B0584DCBEEBD0DB66BF596EF2E8CEB3E1A97B49A2552CFB307B6B820D2353AE0; runner evidence/TESTER-Q020-T056-fix23-angular-20261205.mjs, SHA-256 D01E49CF6BF316B2952E8E6E82BCA2FDF545F5D091153C0C4B91560AAC866576.

El pase acredita el trigger focal natural/no-match en esta candidata. No completa T056 global: la guarda HTTP de operador no autorizado continúa BLOCKED. QA_PASSED=NO, READY_TO_CLOSE=NO.


### TEST-006-066 — Chat68 casos 47 y 57, retest focal fix23 — 2026-12-05

**Dictamen focal: PASS en ambos casos.** Preflight propio en la misma ruta Angular DEV: `/login` y Swagger HTTP 200; cada sesión QA aislada obtuvo login/logout 200/200 y el perfil Edge temporal fue limpiado. La candidata se atribuye al handoff de Development fix23: paquete SHA-256 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, manifest OCI `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. La API no expone digest por respuesta, por lo que no se afirma inspección independiente del digest runtime.

| Caso | Cotejo de contenido | Integración |
|---|---|---|
| 47 | `SCREEN_ROLE`, un rol y una pantalla sintética TURNNO; expected exacto. | HTTP 200, resultado visible, Foundry=0, una llamada. |
| 57 | `APPLICATION_USER`, las dos referencias USER sintéticas esperadas; expected exacto. | HTTP 200, resultado visible, Foundry=0, dos elementos y dos referencias estructuradas. |

Sin SQL, fixture, Load/Reset/Verify ni DML. No se guardaron preguntas, bodies, correos ni IDs. Evidencia caso47 `evidence/TESTER-Chat68-case47-fix23-20261205.json` SHA `0E424E0D9F23F126FF2C3F129984F5C4E1E2B4DEC88ABC321EFCC75DE4516AA8`, runner SHA `386A8A02FCCCC0E907F0AB409A2F4D4331E37590FB948841F907C15D4B5EFB29`; caso57 `evidence/TESTER-Chat68-case57-fix23-20261205.json` SHA `AB2901487C76C40D9851E3C1342172FF73D38CA7970AE17DEA1422160846EF23`, runner SHA `549A91971549B0A4E107DB39EF43A783C52DDB6DE3A1DD4A985B9B0BDDA199F9`.

Integridad: un primer intento de caso57 a las 18:51:25Z tenía metadatos fix21 copiados por error y no se acredita. El JSON de ese intento fue sobrescrito por el retest corregido a las 18:51:58Z; el addendum de adjudicación `evidence/TESTER-Chat68-case57-fix23-adjudication-20261205.json` registra la limitación. Solo el segundo resultado se cuenta PASS fix23. Estos resultados no promueven Chat68 completo, T056 global ni SPEC006; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-067 — T056 mensaje fuera de catálogo desde Angular, fix23 — 2026-12-05

**Dictamen: PARTIAL; no acredita la acción `fuera_de_alcance`.** Una consulta sintética ajena al catálogo recorrió Angular DEV y obtuvo HTTP 200, un mensaje visible y no genérico que coincide con el valor API, una llamada Foundry y cero grupos/ítems. El header `X-Faro-Catalog-Retry` fue `NOT_REQUESTED`, el API informó `clarificationRequired=false` y `intent` no nulo; no hay campo de acción del agente expuesto en el DTO de respuesta. Por eso no atribuyo esta salida a la acción `fuera_de_alcance` aunque el texto sea natural. El prompt y contenido se mantuvieron en memoria y no se guardaron.

Evidencia booleana `evidence/TESTER-Q020-T056-fix23-out-of-scope-angular-20261205.json`, SHA `730E455DF9CD0E54EF7963346935F1AF5E4373FFCC50DCF38E316B4CB5E05B7F`; arnés `evidence/TESTER-Q020-T056-fix23-out-of-scope-angular-20261205.mjs`, SHA `95BC21887224943CF900811248DCC3FDDEDF3EE67E1F4AD65BF389E5BA18E3F6`. Sin SQL/fixture/DML. Falta una evidencia observable de la acción/motivo clasificado para acreditar esta rama; no se simularon respuestas.

### TEST-006-068 — T056 aclaración desde Angular, fix23 — 2026-12-05

**Dictamen: PARTIAL; no demuestra la acción `aclarar`.** Una pregunta sintética subespecificada obtuvo HTTP 200, Foundry=1, cero grupos/ítems, mensaje API visible no genérico y una sola solicitud; QA login/logout 200/200. Sin embargo, `clarificationRequired=false`, `presentation=message` no quedó corroborado, el header registró `NOT_REQUESTED` y el DTO sólo ofrece `intent=OTHER` saneado. No se confirma que el agente haya devuelto `accion=aclarar`. No se guardaron prompt ni contenido de respuesta.

Evidencia booleana `evidence/TESTER-Q020-T056-fix23-clarification-angular-20261205.json`, SHA `5A16A3C6E0FE7A41C68DA86A684E21307AFE3A25545512CFA1C4A68862048FBC`; arnés SHA `0AC5F896FD72F007BDCB381286EFD2A4178DCEE1833CC9A936EE446043152EEA`. Sin SQL/fixture/DML. Se requiere señal de acción/motivo validado saneada para acreditar `aclarar`; no se simularon respuestas.

### TEST-006-070 — T056 fuera de alcance con acción observada, fix23 — 2026-12-05

**Dictamen focal: PASS para la rama `fuera_de_alcance`.** Con un prompt sintético no relacionado con accesos, la respuesta de Angular/DEV fue HTTP 200; `X-Faro-Agent-Calls=1`, `X-Faro-Agent-Action=fuera_de_alcance`, `X-Faro-Catalog-Retry=NOT_REQUESTED`, sin grupos/ítems; el mensaje fue visible, no genérico, coincidió con `answer`, y los booleanos de contenido confirman que marca el límite de alcance y redirige a una consulta de acceso. Una sola petición; QA login/logout 200. No se guardó el texto ni el prompt.

Evidencia booleana `evidence/TESTER-Q020-T056-fix23-out-of-scope-action-angular-20261205.json` SHA `BEA18FE06DD3F1B7439F786FC0A27142568B58F8582F8B866C2A25213C07FBE2`; arnés SHA `C50C1B6691F1DB9B6A6E3A1037DBB62CA7897ECE2151862B7BB0BA451CF60FFA`. Candidata fix23 SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`; sin SQL/fixture/DML.

### TEST-006-072 — T056 aclaración de un filtro faltante, fix23 — 2026-12-05

**Dictamen: PARTIAL; acción de aclarar confirmada, contenido esperado no confirmado.** La consulta sintética especificó REVANNCHA y omitió sólo el identificador del usuario. Hubo HTTP 200, una llamada Foundry, `X-Faro-Agent-Action=aclarar`, `X-Faro-Catalog-Retry=NOT_REQUESTED`, cero grupos/ítems y una burbuja visible natural igual al texto del API. Sin embargo, `clarificationRequired=false` y el booleano de contenido no confirmó que pida el identificador faltante; por ello no acredito “pide sólo el filtro que falta”. No se guardó texto ni prompt. Evidencia `evidence/TESTER-Q020-T056-fix23-clarification-single-filter-angular-20261205.json` SHA `A4D4AE582F975D4AFB30117FF9D341918B0AB52F1DD783EDC80FD235C307FC33`; arnés SHA `D65DD6958E4C7972DE33706628C085E67DC9AC50FDDFDA306D4F80EDE8A333DB`.

Un ensayo de arnés previo terminó antes de enviar la pregunta (`chatRequestCount=0`, error de evaluación del navegador), fue excluido y no cuenta como integración. La versión corregida sí produjo la única solicitud acreditada arriba.

### T056 ramas no ejecutables con proveedor inmutable

Las ramas error/timeout/JSON inválido permanecen BLOCKED en integración Angular: no se pueden provocar de forma controlada con el Responses real y el agente/version fijado sin sustituir transporte, mutar el agente o inyectar respuestas. Los tests con transporte simulado no sustituyen esta prueba. La guarda de operador no autorizado continúa a cargo del harness HTTP aislado de Development; Tester no usó una identidad de mayor privilegio ni obtuvo datos.

### Adjudicación T056 — retests con acción observada — 2026-12-05

**TEST-006-070 supersede la captura sin acción de TEST-006-067:** PASS focal en rama `fuera_de_alcance`. El header allowlisted mostró `fuera_de_alcance`, `X-Faro-Catalog-Retry=NOT_REQUESTED`, Foundry=1; HTTP200, cero grupos/ítems y mensaje validado visible/no genérico que coincide con API. Los booleanos de contenido indican límite de alcance y redirección a una pregunta de acceso. Evidencia `evidence/TESTER-Q020-T056-fix23-out-of-scope-action-angular-20261205.json` SHA `BEA18FE06DD3F1B7439F786FC0A27142568B58F8582F8B866C2A25213C07FBE2`; arnés SHA `C50C1B6691F1DB9B6A6E3A1037DBB62CA7897ECE2151862B7BB0BA451CF60FFA`.

**TEST-006-073 retesta TEST-006-068 con acción y contenido allowlisted:** PARTIAL. La respuesta mostró acción `aclarar`, retry `NOT_REQUESTED`, una llamada, HTTP200 y cero grupos/ítems; la burbuja natural coincide con API. Booleanos de contenido: pregunta por aplicación=true, pregunta por usuario=false. No satisface la expectativa de pedir el filtro de usuario faltante; no se conserva texto raw. Evidencia `evidence/TESTER-Q020-T056-fix23-clarification-prior-query-action-angular-20261205.json` SHA `AE5F68BD1BD400CD38B9A52BEECC05F9AFFB27A3D53A45A3F30A5EC7B347F594`; arnés SHA `CA2EB28AA1EC3F1D5DFDCB437D855E5912658C57E4DA2881EC9408B2D43EDA70`.

Sin mocks como integración, SQL, fixtures, Load/Reset/Verify ni DML. La rama de aclaración conserva PARTIAL por contenido insuficiente; los fallos de transporte/JSON quedan no inducibles con el agente inmutable. No cambiar implementación ni promover T056 global/SPEC006.

### TEST-006-074 — Chat68 relaciones contextualizadas 43, 44 y 46 — fix23 — 2026-12-05

**Dictamen focal: PASS en los tres casos.** Preflight propio Angular `/login` y Swagger HTTP 200; QA ELFARO login/logout 200/200; perfil Edge aislado eliminado. La candidata se atribuye al handoff de fix23: paquete SHA-256 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. El runtime no expone digest por respuesta; durante la secuencia no llegó aviso de otro Enviar.

| Caso | Cotejo esperado y observado | Interacción/integración |
|---|---|---|
| 43 | Pantalla sintética seleccionada → una aplicación App A exacta (`APPLICATION_SCREEN`). | Draft compuesto exacto; selección e inserción no enviaron. HTTP200; Foundry=0. |
| 44 | Pantalla sintética seleccionada → rol App A exacto (`SCREEN_ROLE`). | Draft compuesto exacto; selección e inserción no enviaron. HTTP200; Foundry=0. |
| 46 | Aplicación + rol sintéticos seleccionados → pantalla App A exacta (`SCREEN_ROLE`). | Draft conserva ambos filtros; cuatro selecciones/inserciones no enviaron. HTTP200; Foundry=0. |

Evidencia booleana/raw saneada `evidence/TESTER-Chat68-context-relations-fix23-20261205.json`, SHA-256 `5DDA592E2604B3CB1FBBFBDE4C2363769499E214133759D1CE1C8D7F3792BBC0`; runner `evidence/TESTER-Chat68-context-relations-fix23-20261205.mjs`, SHA-256 `4459D280A568C31FFFC1B481599ADDEC5D383E211248B265B712CFB2AB7D1B55`. Confirmaciones por caso: expected output/draft exactos=true, no autoenvío=true, setup Foundry=0. Sin SQL, DML, fixture, Load/Reset/Verify. PASS focal no amplía la aceptación global de Chat68 ni cierra SPEC006.

### Addendum de adjudicación — TEST-006-073, aclaración Q020 — 2026-12-05

**Revisión SDD sin nueva llamada:** el prompt del runner dejó sin especificar tanto la aplicación como el usuario. Por tanto, el expected anterior “debe solicitar el usuario y no la aplicación” estaba sobreespecificado: el criterio CT-006-57 exige que la acción `aclarar` entregue un mensaje válido y visible, no invente accesos/permisos y no ejecute SP; no prescribe un orden ni exige preguntar simultáneamente por todos los datos omitidos. Pedir la aplicación como primer paso sí es una aclaración segura y pertinente cuando ambas dimensiones faltan.

La evidencia existente registra `X-Faro-Agent-Action=aclarar`, `X-Faro-Catalog-Retry=NOT_REQUESTED`, una sola llamada Foundry, mensaje no vacío/no genérico visible igual al API, cero grupos/ítems; los booleanos de contenido confirman que pregunta por aplicación y no por usuario. No se conservó el texto literal. El DTO indica `clarificationRequired=false`, pero el header de acción es la señal allowlisted específica de la acción validada. La matriz no incluye contador SP en el response y Tester no instrumentó SQL; cero grupos/ítems y retry no solicitado no son por sí solos un contador SP. En consecuencia, no reescribo el PARTIAL original ni invento PASS: retiro como motivo de fallo la exigencia de preguntar por el usuario en este orden, y mantengo PARTIAL sólo por falta de evidencia Angular directa de `SP=0` requerida por CT-006-57. Si Development entrega una métrica/spy saneada ya disponible sin cambiar alcance, Coordinator puede reconciliar esta condición sin otra consulta de chat.

### Adjudicación final focal — TEST-006-073 aclaración Q020 — 2026-12-05

**Dictamen actualizado: PASS_FOCUSED_T056_CLARIFICATION_BRANCH por evidencia conjunta de capas.** Se conserva append-only el PARTIAL original y su registro; esta adición reevalúa únicamente la limitación de SP=0. El prompt de Tester omitió aplicación y usuario; preguntar por la aplicación fue un primer paso de aclaración seguro y pertinente, no una regresión del producto. El criterio CT-006-57 no exige preguntar todos los datos faltantes en una sola respuesta.

La evidencia Angular del fix23 ya acredita un caso real con Foundry: una petición, acción allowlisted `aclarar`, retry `NOT_REQUESTED`, HTTP200, mensaje no vacío/no genérico visible e igual al API, cero grupos/ítems; no se guardó contenido. La regresión de Development prueba el mismo controller exacto del paquete fix23 (`RagMarVirtualController.cs` SHA `2472DE6711F16C2BAA1559381F3FBC55650EEDD6869F2342D5A0360F4AFE341F`) con classifier sintético que devuelve `aclarar`: classifier=1, header action/retry esperados, response `clarify` y presentación `clarification` con mensaje del agente sin reescritura; `Explore=0`, `ListEntities=0`, `SaveContext=0`, `SaveConversationTurn=1`. Este último es persistencia normal del turno y está permitida. La prueba `ClarificationSkipsDataCatalogProcedures` pasó 1/1; source SHA `1AEB3D7A6B9531533D7A6FC5983BCD7D54EFCB1CB97896B119D7ECDA10CA63B4`; log SHA `15DEA9B2D07E4DEDF358C4F0651340FC75B5F6EAAE8CD642C595DF15FFCA79DC` en `D:\Proyectos\API_dev\staging\T056-ROLE_USER-clarification-repo-spy-20261205.log`.

Por tanto, la cobertura conjunta satisface la aceptación aclaración visible y sin consultas SP de acceso: Angular prueba proveedor real/mensaje visible/acción; la regresión controller contra la misma fuente demuestra cero acceso al catálogo y sólo persistencia normal. No se ejecutó una nueva consulta Angular, no se guardó texto raw y no se modificó API/SQL/Foundry. La observación `clarificationRequired=false` de la respuesta Angular no contradice la acción allowlisted ni la burbuja visible para esta aceptación, que no exige ese DTO flag. Este PASS es focal de TEST-006-073; no promueve T056 global ni SPEC006 (`QA_PASSED=NO`, `READY_TO_CLOSE=NO`).

## TEST-006-075 — Retest focal fix23: T056 ROLE_USER y Chat68 42/48/55 — 2026-12-05

**Candidata y preflight:** Mantarraya DEV fix23/pin5, paquete SHA-256 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`; manifest reportado por Development `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. En cada caso se rehashó el paquete local y se comprobó Angular `/login` y Swagger HTTP 200; cada sesión ELFARO QA aislada inició/cerró con HTTP 200. La respuesta Angular no expone digest de runtime; la versión se atribuye al handoff de rollback/smoke de Development y no se afirma inspección independiente de imagen servida. Sin SQL, DML, fixture, Load/Reset/Verify ni datos reales; no se guardaron cuerpos raw, correos, tokens ni IDs.

| Subcaso | Verificación funcional desde Angular | Foundry | Dictamen |
|---|---|---:|---|
| T056 ROLE_USER, pregunta sintética autorizada existente en TEST-006-060/061 | HTTP 200; `ROLE_USER`, resultados, una referencia USER; filtro REVANNCHA conservado, no marcador de otra app. Ficha e inserción sólo con el correo sintético esperado; la respuesta no cambió y seleccionar/insertar no envió otra consulta. 1 petición y 1 ítem esperado. | 1, retry `ACCEPTED` | **PASS focal T056 fix23** |
| Chat68 42 / T067 | `APPLICATION_SCREEN`; HTTP 200; cotejo exacto 4/4 con T067: códigos `CatalogoFamilias`, `CatalogoMarca`, `ConsultaCatalogo`, `SPEC006CHAT68QA_SCREEN`, mapeados a sus labels visibles por la evidencia read-only `DEV-Chat68-case42-screen-code-labels-readonly-20261205.json`. Sin elementos extra. | 0 | **PASS focal** |
| Chat68 48 / USER04 + App A → Admin/App A | Se obtuvo una referencia USER04 sintética desde la búsqueda general y una APPLICATION App A; ambos clics actualizaron su caja sin enviar. Sin embargo, la ficha/inserción USER fue el alias compuesto, no correo-only Q-011. El draft no pasó el identificador esperado y el envío devolvió `ROLE_USER`, HTTP 200, cero ítems, frente al único rol Admin/App A esperado por la fixture aprobada. | 0 | **FAIL funcional focal** |
| Chat68 55 / Q-011 homónimos | Aclaración HTTP 200 con dos referencias USER sintéticas distintas. Ambas fueron seleccionables; cada caja/inserción quedó correo-only, la segunda reemplazó a la primera, y ningún clic generó petición de chat adicional. Alcance limitado a aclaración/selección; no se envió pregunta de seguimiento. | 0 | **PASS focal** |

En caso 48, la evidencia conserva sólo HMAC, booleanos y conteos. Dos intentos previos de preparación fueron excluidos del cotejo final: el primero buscó por email y recibió aclaración sin referencia; el segundo tuvo un selector del arnés que no coincidía con la etiqueta estructurada. El run03 seleccionó la referencia sintética USER04 correcta; el FAIL final es por el contenido de la ficha/inserción y el resultado cero, no por falta de precondición. No se intentó otra identidad.

**Comandos reproducibles de Tester** (cada ejecución usa el perfil Edge temporal y el secreto QA del almacén local; no se copia ningún secreto al comando/reporte):

```powershell
$env:SPEC006_EVIDENCE_PATH='handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q020-T056-fix23-ROLE_USER-angular-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Q020-T056-fix23-ROLE_USER-angular-20261205.mjs'

$env:SPEC006_RERUN_CASES='42'
$env:SPEC006_EVIDENCE_PATH='handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case42-fix23-T067-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case42-fix23-T067-20261205.mjs'

$env:SPEC006_RERUN_CASES='48'
$env:SPEC006_EVIDENCE_PATH='handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case48-USER04-AppA-fix23-run03-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case48-USER04-AppA-fix23-run03-20261205.mjs'

$env:SPEC006_RERUN_CASES='55'
$env:SPEC006_EVIDENCE_PATH='handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case55-q011-fix23-20261205.json'
node --max-old-space-size=256 --max-semi-space-size=4 'handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-case55-q011-fix23-20261205.mjs'
```

**Evidencia final (SHA-256):**

- T056 ROLE_USER JSON `2D264D826AAF7D7AB0405A7891F9C638E3ACA9C288458ACB78B905394CEDE173`; runner `DEE294FF2F9E73C06F60718C0734F59BFE392EA89BE2CDE6CB4687858F0D840E`.
- Caso 42 JSON `EE3094119BBFA612AE346C634560369DCEBC4FECA84559359C955571AABAD24E`; runner `58E044F855B6399AC0404BE51981477214FCAD20C527FCE738A0436CBCED4715`.
- Caso 48 JSON `EAD04ADB1A3697DFD2CC54C68F52E9BC924FB4FF9F70F6BBFF675309E88A140F`; runner `9900B4F4C7F2DAC41DE7323B2475A332D3649F0D51791C55C8493A6FA41BE651`.
- Caso 55 JSON `F5E869E97844B89D1CBF22D68A5948E4EC0626D8E68A870563271A4991CE2BAC`; runner `B9E8450FAC7BA3E085DDE01FF784928BF3F8C46ECB5B041BDF2B4B53116418B7`.

Estos resultados son focales por subcaso y sólo para fix23. T056 global permanece PARTIAL/BLOCKED por la guarda HTTP de operador no autorizado y ramas reales no inducibles; Chat68 no queda completa. Se mantiene `QA_PASSED=NO`, `READY_TO_CLOSE=NO` para SPEC006.
### TEST-006-076 — Chat68 independiente, casos 36–41 y 49 — fix23/pin5 — 2026-12-05

**Dictamen:** casos 36, 37, 38, 40 y 41 PASS focal; caso 49 FAIL focal. La candidata se atribuye al handoff de Development, paquete `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`. Preflight propio Angular `/login` 200, Swagger 200 y login/logout QA 200/200. El digest del runtime servido no fue observable desde la respuesta Angular; no se afirma verificación independiente de imagen. Perfil Edge aislado. No SQL, DML, fixture, Load, Reset ni Verify.

| Caso | Expected y resultado funcional | HTTP / Foundry | Dictamen |
|---|---|---:|---|
| 36 | `ROLE_USER`, cinco roles sintéticos esperados en una agrupación; respuesta visible. | 200 / 0 | PASS focal |
| 37 | `ROLE_USER`, cinco roles sintéticos esperados en una agrupación; respuesta visible. | 200 / 0 | PASS focal |
| 38 | `ROLE_USER`, cinco roles sintéticos esperados en una agrupación; respuesta visible. | 200 / 0 | PASS focal |
| 40 | Compañía sintética seleccionada → dos aplicaciones exactas; draft esperado y selección sin autoenvío. Primer intento no recibió respuesta dentro de 18 s; retest focal con espera extendida recibió y cotejó resultado. | 200 / 0 | PASS focal tras retest |
| 41 | Relación inversa aplicaciones→compañías: dos compañías esperadas, agrupación visible. | 200 / 0 | PASS focal |
| 49 | App A seleccionada; expected eran dos membresías sintéticas USER01+USER04. API devolvió cero elementos (`APPLICATION_USER`) en HTTP200; selección no autoenvió. | 200 / 0 | FAIL focal |

Para el retest 40, el JSON raw preserva `result=PARTIAL_CASE40_FIX23_WAIT60` porque el runner reutilizado tiene el rótulo agregado hardcodeado de caso42; su subregistro 40 sí contiene `contentStatus=PASS`, HTTP200 y todas las aserciones de relación satisfechas. No se editó el raw: la adjudicación focal explica la discrepancia. El primer intento de 18 s tampoco se borra. Caso49 no se degrada a PASS por HTTP200: el resultado no satisface las dos membresías del expected vigente.

**Evidencia saneada:** adjudicación `evidence/TESTER-Chat68-independent36-41-49-adjudication-fix23-20261205.json` (su SHA se registra al cierre); ejecuciones raw y hashes en ese JSON. Los runners guardaron HMAC/booleanos y marcadores sintéticos; no se reportan correos, valores personales, respuestas raw ni tokens. Casos 36–41 y 49 no cambian el estado global de SPEC006.

### TEST-006-077 — Chat68 homónimos seleccionables, casos 63/64 — fix23/pin5 — 2026-12-05

**Dictamen:** PASS focal en ambos seguimientos. Preflight propio revalidó SHA local de la candidata, Angular `/login` 200 y Swagger 200; sesión QA ELFARO y salida fueron HTTP200. La candidata se atribuye al handoff Development, paquete `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`; runtime digest no observable desde Angular.

| Caso | Cotejo | Integración |
|---|---|---|
| 63 | De dos homónimos sintéticos se seleccionó la referencia USER01 prevista; ficha e inserción email-only; conserva HINEBA; devuelve ROLE_USER vacío, esperado por fixture. | HTTP200; Foundry=0; clic no autoenvía. PASS focal. |
| 64 | Selecciona la referencia USER02 distinta de USER01; ficha/inserción email-only; conserva HINEBA; devuelve ROLE_USER vacío esperado. | HTTP200; Foundry=0; clic no autoenvía. PASS focal. |

Evidencia saneada `evidence/TESTER-Chat68-homonyms63-64-adjudication-fix23-20261205.json`, SHA-256 a continuación; ejecución `evidence/TESTER-Chat68-homonyms63-64-fix23-20261205.json` SHA `B9738205FD3E3102EB7ACD837A69ED68F3E5B71FD86B9D811770DE59D8985457`; runner SHA `FC6BEB2719C917E0E5429A4B1F9AE77D14C2C76729D1426BCD217CC1BEF82FFB`. Sólo quedaron booleanos, conteos y HMAC; no se guardó PII real, respuesta raw, credencial ni token. Sin SQL, DML, fixture o reset. Este pase es focal y no promueve Chat68 completa ni SPEC006.

### TEST-006-076/077 — hashes y casos siguientes no ejecutados — 2026-12-05

Hashes exactos de los addenda JSON: TEST-006-076 `evidence/TESTER-Chat68-independent36-41-49-adjudication-fix23-20261205.json` SHA-256 `4E4A0858EAC6300ECD9063FF8EE8A1F3485B487418F6ED523BA2499D92534F65`; TEST-006-077 `evidence/TESTER-Chat68-homonyms63-64-adjudication-fix23-20261205.json` SHA-256 `1CF759404E921BD7BA5CB37B7767D5F690BAA632AC364C664FA3DF16841E8764`.

No corrí casos adicionales cuyos expected no están fijados con datos sintéticos concretos: caso39 requiere un catálogo de compañías autorizadas comparable sin almacenar valores de datos reales; caso45 necesita la relación sintética pantalla→roles exacta (el caso nombra una pantalla actual y no hay set aprobado); caso50 no tiene secuencia/expected exactos en la matriz, por lo que el conteo seis del runner previo no se eleva a oráculo; caso56 requiere usuario sintético y set deduplicado exacto de pantallas efectivas en REVANNCHA. Próximo insumo mínimo para cada uno: Development/Coordinator debe publicar un oráculo de fixture saneado (tipo, marcador visible esperado y cardinalidad o hash multiconjunto) y confirmar que la pregunta no lee filas ajenas al fixture. No se ejecutaron esos casos ni se accedió a SQL.

Development debe revisar el FAIL focal del caso49: selección App A seguida de `APPLICATION_USER` devolvió cero referencias en vez de las dos membresías sintéticas vigentes; el runner no añadió un expected nuevo ni se tocó fixture. QA global continúa `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-078 — Retest independiente Chat68 casos 48/49 — fix26 — 2026-12-05

**Preflight propio:** rehash local del paquete `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A` coincidente; Angular `/login` y Swagger HTTP200; login/logout QA HTTP200; perfil Edge temporal aislado. Tag y versión fix26 se atribuyen al handoff de Development; Angular no expone digest de runtime, por lo que no afirmo verificación independiente de la imagen servida. Manifest OCI reportado: `sha256:109149dc0b2920f1bfbbb9a01c2de7b999626b5dc9aacbe5ac1684e2abc89642`. Sin SQL/DML/Load/Reset/Verify ni datos personales.

| Caso | Resultado de integración Angular | Dictamen |
|---|---|---|
| 49 — usuarios habilitados en App A | HTTP200 `APPLICATION_USER`, dos referencias esperadas USER01+USER04, filtro App A conservado, Foundry=0. Ambas referencias conservan tipo USER, IDs opacos distintos y el ID correcto al seleccionarse en su caja; seleccionar no envía. **Q-011 falla:** tanto referencia API como ficha e inserción contienen más que el correo esperado. | **FAIL focal** |
| 48 — USER04 + App A → Admin/App A | USER04 se seleccionó desde la lista de caso49 y su ID de referencia permaneció en caja; App A quedó seleccionada. Los clics/inserciones no autoenviaron. Al enviar explícitamente la pregunta con ambos datos, HTTP200 `ROLE_USER`, Foundry=0, pero 0 resultados frente al Admin sintético esperado en App A. El filtro de usuario no quedó como correo-only. | **FAIL focal** |

El follow-up de caso48 registró el HTTP/intent/conteo API; su indicador de render visual no se persistió en el artefacto saneado. Los intentos de preparación previos (búsqueda/variantes de pregunta) se preservan como evidencia exploratoria excluida del cotejo final; el dictamen de los dos casos usa la secuencia final lista de App A→selección USER04→cajas→envío explícito.

Evidencia primaria saneada: `evidence/TESTER-Chat68-case48-49-fix26-20261205.json` SHA-256 `C99C426A6610835DB207BF10CB4F32E482DD945EA5B848619CEB0807942E1B8B`; runner SHA-256 `19465BFE2E407BA8B11461A45D6D70AF191B9EF740C67485922BE0B32B2CF02C`. Adjudicación `evidence/TESTER-Chat68-case48-49-fix26-adjudication-20261205.json`, SHA-256 consignado al cierre. Se conservan sólo booleanos, conteos, HMAC y estados; no se almacenaron respuestas raw, correos, IDs, tokens ni secretos. Los FAIL históricos de fix23 se mantienen, supersedidos únicamente por estos FAIL focales fix26. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

**Precisión de hash TEST-006-078:** la adjudicación `evidence/TESTER-Chat68-case48-49-fix26-adjudication-20261205.json` tiene SHA-256 `958EA5C24F1BB5C3EFF3B009AEE7D157563B54CB29BF2A723842255DCF7438E6`.

### TEST-006-079 — Retest independiente Chat68 casos 48/49 — fix27 — 2026-12-05

**Preflight propio:** paquete local SHA-256 `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; Angular `/login` HTTP 200 y Swagger DEV HTTP 200; perfil Edge temporal aislado. Se atribuye fix27 al handoff de Development y al hash local; Angular no expone digest del runtime, por lo que no se afirma verificar independientemente la imagen servida. Sesión QA aislada login/logout HTTP 200. No SQL, DML, fixtures, Load, Reset ni Verify.

| Caso | Cotejo funcional Angular | HTTP / Foundry | Dictamen |
|---|---|---:|---|
| 48 — USER04 + App A → Admin/App A | USER04 y App A seleccionados; caja USER conserva tipo e ID de referencia y la ficha/inserción es email-only. Ambos clics sin autoenvío; envío explícito devuelve `ROLE_USER`, exactamente 1 resultado Admin/App A y filtros USER/App A preservados. | 200 / 0 | **PASS focal fix27** |
| 49 — usuarios habilitados en App A | `APPLICATION_USER`, dos referencias USER, filtro App A conservado, IDs distintos, referencia y ficha/inserción de USER04 email-only, clics sin autoenvío. El set no coincide: falta la referencia esperada USER01 pese a cardinalidad 2. | 200 / 0 | **FAIL focal fix27** |

La bandera `transientEmailDetectionFlag=true` registra detección en memoria del arnés; la evidencia persistida contiene sólo booleanos, conteos, HMAC y marcadores sintéticos, sin correo literal ni respuesta raw. El stdout del runner conserva la etiqueta heredada `FIX26`; la metadata, hashes locales y preflight atribuyen este run a fix27. No se reutilizó evidencia de fix26. QA_PASSED continúa NO y READY_TO_CLOSE continúa NO.

Evidencia raw `evidence/TESTER-Chat68-case48-49-fix27-20261205.json`, SHA-256 `63BD3C6D525ABDF92E8647D16317C88F6B4068CDE658FA743610941CD9758A10`; runner `evidence/TESTER-Chat68-case48-49-fix27-20261205.mjs`, SHA-256 `30694A677007FEDEE82FD01706D4ACDA89B9D3CB80BBE7982E7689BA6E9140E1`; adjudicación `evidence/TESTER-Chat68-case48-49-fix27-adjudication-20261205.json`, SHA-256 `1B27B672985BFBEE0A5C881FD5B2B13EB60D233B22B35E0B0F3C6584239AB225`.

### TEST-006-080 — Suplemento independiente caso49 email-only — fix27 — 2026-12-05

Este suplemento corrige únicamente el matcher de TEST-006-079; conserva intacto el FAIL histórico y no repite el caso48. Con el paquete fix27 local verificado (`B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`), preflight Angular `/login` y Swagger HTTP 200, la sesión QA aislada ejecutó una consulta `APPLICATION_USER` desde Angular DEV.

El cotejo del conjunto USER01+USER04 se hizo en memoria comparando los correos sintéticos de la fixture aprobada, sin persistirlos. Resultado: 2/2 coincidencias exactas; cada referencia es `USER`, tiene un EntityId opaco distinto, y se asoció con su propio ID. Cada referencia se seleccionó por separado: ambas fichas e inserciones fueron email-only y conservaron el ID de su referencia; los clics no generaron solicitudes de chat. El borrador efectivamente enviado conservó App A; la selección de aplicación no autoenvió. HTTP 200, Foundry=0. **PASS suplementario focal para caso49 en fix27.**

El suplemento explica el fallo del matcher original: este buscaba el username en etiquetas/inserciones, contrario a Q-011. No cambia el resultado histórico TEST-006-079. La respuesta transitoria se inspeccionó en memoria; la evidencia sólo conserva booleanos, conteos, HMAC y metadatos, sin correos literales, IDs, body ni captura raw. Los intentos de arnés previos quedaron separados y no son el fundamento del PASS; run03 es la evidencia final.

Candidata atribuida al handoff Developer; digest runtime no observable por Angular. No SQL/DML/fixture/Load/Reset/Verify. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; esto no cierra QA global.

Evidencia `evidence/TESTER-Chat68-case49-fix27-supplement-run03-20261205.json`, SHA-256 `B9F760B880A5A74BEA32D9473A49928591001698EE5E96C0B5E81C4667A0E7FB`; runner `evidence/TESTER-Chat68-case49-fix27-supplement-20261205.mjs`, SHA-256 `DCEC65818342833C9A3C096D45CB0B10F8136FFE53F541DB5C3BC1B9CDE1A8F5`; adjudicación `evidence/TESTER-Chat68-case49-fix27-supplement-adjudication-20261205.json`, SHA-256 `DF97AA7F6219EA75D22E6D80B601A01FD72E6BB1627241DA96D9C2F1FEC5061F`.

### TEST-006-081 — Retest independiente Chat68 con expected aprobado — fix27 — 2026-12-05

**Preflight propio:** paquete local SHA-256 `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; Angular `/login`, Swagger DEV, login QA y logout QA respondieron HTTP 200. Edge corrió con perfil temporal aislado y se limpió al salir. Fix27 se atribuye al handoff de Development y al paquete local verificado; Angular no expone el digest runtime, así que no afirmo verificación independiente de la imagen servida. No se usó SQL, DML, fixture, Load, Reset ni Verify.

| Caso | Expected y cotejo funcional | HTTP / Foundry | Dictamen |
|---|---|---:|---|
| 03 | Se recibió una referencia USER correspondiente al fixture sintético en el API. El probe visual no localizó control seleccionable compatible con la referencia; por ello no se acredita ficha email-only ni inserción Q-011. | 200 / 0 | PARTIAL; requiere confirmar representación DOM del control USER. |
| 11–15 | ROLE_USER: 5 roles globales; luego 1 rol filtrado en ELFARO (12/13), REVANNCHA (14) y TURNNO (15). | 200 / 0 por caso | PASS focal |
| 36–38 | ROLE_USER: cinco roles sintéticos esperados por caso. | 200 / 0 | PASS focal |
| 40–41 | COMPANY_APPLICATION y dirección inversa APPLICATION_COMPANY; dos resultados esperados por relación. Caso 40 incluyó selección sin autoenvío. | 200 / 0 | PASS focal |
| 42 | APPLICATION_SCREEN: las cuatro pantallas del set T067 exacto. | 200 / 0 | PASS focal |
| 43, 44, 46, 47 | Relaciones pantalla→aplicación, pantalla→rol, aplicación+rol→pantalla y rol TURNNO→pantalla; set esperado de un resultado por caso y selección sin autoenvío donde aplica. | 200 / 0 | PASS focal |
| 55 | Aclaración por homónimos: 2 referencias USER con IDs opacos distintos, tarjetas e inserciones email-only y clics sin enviar; no se ejecutó follow-up. El suplemento Q-011 corrige el PARTIAL de matcher en el run agregado; ese raw histórico se conserva. | 200 / 0 | PASS focal Q-011 |
| 63–64 | Homónimos USER diferenciados, inserción email-only, filtro HINEBA y ROLE_USER con cero roles esperados por fixture; selección sin autoenvío. | 200 / 0 | PASS focal |

**T073 queda preparado, no ejecutado:** son 30 direcciones × 2 formulaciones (60 pruebas). Gate: Development debe acreditar primero el smoke T072 completo sobre esta misma candidata fix27 y la DB/SP vigente; el smoke anterior no se reutiliza. Al abrirse el gate, se cotejarán intent, dirección, filtros, lista esperada, retry/agente=0 para los intents de catálogo, sesión aislada y cleanup documentado.

**Casos excluidos/BLOCKED:** 39 requiere oráculo sintético del catálogo de compañías; 45 requiere vínculo pantalla→roles exacto; 50 requiere usuario y expected de membresías aprobado; 56 requiere usuario sintético y set de pantallas REVANNCHA deduplicado. Dueño: Coordinator/Development, que deben publicar expected y setup versionados. Caso 51 espera causa/logs y candidato corregido de Development; caso 52 depende de una referencia DEVICE sintética seleccionable producida por 51. Caso 22 carece de expected/precondiciones aprobados; lo resuelve Coordinator. No ejecuté esas filas. La matriz no convierte las demás filas sin oráculo aprobado en PASS.

Evidencia saneada de casos: `evidence/TESTER-Chat68-fix27-approved-regressions-20261205.json` SHA `EAECACA73F677E96EB05CB242305803ADD0E6F3CD7421F591692DF2581D5ECB1`; runner SHA `D2041930E22B595277671A10BF257BF369C069FDC2B1A8E70795D39FD714CFFE`. Caso 42: JSON SHA `50898FBA91E681FF051FF14C4734D9C35640ED14D5854D76AA162051354B8B58`; runner SHA `5DEC10C1692D1EF7706FC597A7AFC159F0910D9AD0A2980B0D9013AE7FE50B23`. Caso 55 suplemento Q-011: JSON SHA `671F3DF029B39D5F6FDCC372336C38B99FE5F6FDE722BA3AEED51FA941071A8C`; runner SHA `4E30CBA7AB58542B0B8904AED527A4DA78D59E5AE104BD33DABC39B9917F5AD9`. Casos 11–15: JSON SHA `6377A0CEB054973A56E619FFA989F1E07E4F8DA528E87F6A8C3A2EE915FDD49E`; runner SHA `D64CE5813FE91C63B05195AA3BE80115917E957A7DACC5A493B6804261094911`. Suplemento 03: JSON SHA `0DEE16C39F7690FBF849C69733C90A90AD8442565B1F5BA59D07F7F4ADAB9B8C`; runner SHA `91FCA14FE36536C91148465C03BE955CC66F2EDE06C607DDA452F7D29A4655A1`. Adjudicación integral: `evidence/TESTER-Chat68-fix27-approved-block-adjudication-20261205.json`, SHA `11917A98ABB0111A9520E8EC6FE5318572E34EA856FFCB122CC6DAB51205B3D8`.

Las evidencias persistidas contienen booleanos, conteos, HMAC, marcadores sintéticos y metadatos; un escaneo del lote no encontró literales de correo. No se guardaron IDs opacos, respuestas raw ni credenciales. Dictamen focal únicamente: `QA_PASSED=NO`, `READY_TO_CLOSE=NO` para SPEC006 y Chat68 global.

### TEST-006-082 — Diagnóstico suplementario caso03 Q-011 — fix27 — 2026-12-05

Se retesta únicamente el caso03 desde Angular DEV sobre el paquete fix27 SHA `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`. Preflight Angular, Swagger y sesión QA HTTP200; Edge aislado y perfil temporal limpio. El catálogo devuelve `APPLICATION_USER`, una referencia USER sintética, Foundry=0. El control se localizó por su nombre accesible (`aria-label`), que incluye la identidad esperada; tipo USER e ID opaco correspondieron a esa misma referencia y se conservaron en la caja. El clic no envió una consulta. **La ficha visual no es email-only, aunque el valor insertado sí es email-only.** Esto no satisface Q-011; caso03 queda **FAIL focal** en fix27. El retest anterior que marcaba PARTIAL se conserva como histórico y queda adjudicado por este suplemento.

No se persistieron email literal, ID opaco, body raw, token o credencial. El texto visible se cotejó en memoria y la evidencia guarda sólo booleanos/conteos/HMAC. Runner `evidence/TESTER-Chat68-case03-fix27-Q011-visible-text-retest-20261205.mjs`, SHA `1CD0BF3F4D17A4478CA0BCBB51DA410DFADE8F999E52895664A4B40B5ECDED04`; ejecución saneada `evidence/TESTER-Chat68-case03-fix27-Q011-visible-text-retest-20261205.json`, SHA `A7D4956B5CCC2F3C0A7400BE74E6E1FE4DA28DB070CAD568DE2CC9BE29ADBE94`; adjudicación `evidence/TESTER-Chat68-case03-fix27-Q011-adjudication-20261205.json`, SHA `7BB02CEA8236FE540B90F9FEFBA9CC65889980DE18F70EB19AD78C87592DE377`. La corrida intermedia del matcher de aria-label no se usa para cotejar texto visible.

**Higiene documental:** se reemplazaron dos correos de cuentas reales en líneas históricas del TEST_REPORT por `[EMAIL REDACTADO]`; se conservaron dos correos sintéticos `example.test`. TEST-006-081 no contenía correos literales; la ejecución y adjudicación 082 tampoco. No se alteraron resultados históricos ni evidencia raw. T073 sigue PREPARED/BLOCKED hasta que Development entregue T072 PASS completo sobre fix27 y DB/SP vigente. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Tester — TEST-006-083 — T073 y Chat68 focales — fix28 — 2026-12-05

**Preflight independiente:** paquete local SHA-256 `ECB64EC90C8B89895F098B15534CC081D74E5A31F3C4BBCFF335158511796946`, manifest de plataforma `bb7784adbd260a82e5db33c7696025eaaf2e788f621e815e8412dafcf579810a`; Angular `/login`, Swagger y login/logout de QA HTTP 200; ruta protegida sin sesión HTTP 401; perfil Edge aislado limpiado. El digest de runtime no es observable desde Angular; la candidata se atribuye por handoff y comparación del paquete local.

**T073 — PASS focal 60/60 según el oráculo disponible.** Se ejecutaron 30 relaciones/direcciones por dos formulaciones (60 envíos). Todas dieron HTTP 200, intención y tipo esperados, marcador o explicación esperada, solicitudes sin filtros ocultos, cero llamadas a Foundry y salida equivalente entre ambas formulaciones de cada par. **Límite:** el runner no coteja cardinalidad ni el conjunto íntegro exacto de cada relación; este PASS no acredita exactitud full-set por fila ni cierra QA global.

| Caso | Dictamen fix28 | Evidencia funcional |
|---|---|---|
| Chat68 03 | **PASS focal** | `APPLICATION_USER`; una referencia USER sintética; tipo e ID preservados; respuesta original cotejada; ficha/caja e inserción email-only; clic sin enviar; Foundry 0. |
| Chat68 48 | **PASS focal** | USER04 + App A; `ROLE_USER` con el Admin/App A esperado; filtros conservados; selección sin autoenvío; Foundry 0. |
| Chat68 49 | **FAIL focal** | `APPLICATION_USER` devolvió 2 referencias, pero faltó USER01 esperado (USER04 sí aparece); App A conservada, tipos e IDs distintos, Foundry 0. Development debe revisar el set devuelto. |
| Q023-07/11/19, suplemento Q-011 | **PARTIAL/FAIL focal de presentación Angular** | Las seis respuestas base cumplen el oráculo T073 limitado. Referencias USER, fichas/caja e inserción email-only, IDs preservados y clic sin request pasan; Foundry 0. El diagnóstico encontró el displayName sintético en la respuesta API y ningún correo ahí, pero Angular no renderiza username ni displayName en el mensaje visible. El matcher inicial de frase combinada era demasiado estricto; la discrepancia de render se basa en booleanos específicos de contenido API y DOM, no en ese matcher. Requiere revisión de Development; no se cambió el expected. |

Quedan fuera y bloqueados, sin ejecución: 39, 45, 50 y 56 por expected/setup sintético; 51 por causa/candidato de Development; 52 por referencia DEVICE seleccionable del caso51; 22 por expected/precondiciones no aprobados. Sin SQL, DML, fixtures, Load, Reset o Verify. No se persistieron respuestas raw, emails, IDs opacos, credenciales ni tokens.

Evidencia saneada consolidada: `evidence/TESTER-fix28-Chat68-T073-adjudication-20261205.json`, SHA-256 `0FAEFEC80110F21611AD652C3C9A25D041411C79FAEA4A9C0FADD045021A59FF`. Evidencia T073 `evidence/TESTER-Q023-T073-Angular-fix28-20261205.json`, SHA `BDE948D04F32DD7789A33F175E5A81F8014460DD5E686B54D878E8F1D773D9F6`; runner SHA `F189FD36A574C71D0572D28DB87BAE04080BD53F165BA4772071858234208BA5`. Casos 03/48–49: JSON SHA `AFA3081EF0F5827EB57EF47D3A72DCA16456CE4FE34A1C19C69DE2D5B4C75341` y `B4A5CB566D26867D89977CC74C377392A72D97EDCA1905A8587657FACBE1B103`. Suplemento Q-011: JSON hashes `5D66F9FBA7A2FD89442534758E4DB77F3B1FE37F0362DFA0766FA83418B21793`, `1799D6CD889D251536DD01FA0719908F94F2DCD61B1ABF3C7304A84BF4003060` y `30D36E5A85EFF8B1003D792DCE44DD2588CE78A8E7166B2FDEFA708FCA1EACC6`. Los runners y el preflight se identifican en sus JSON/artefactos; el detalle y los límites quedan en el addendum TEST-006-083 de `QA_COVERAGE.md`. Los históricos TEST-079–082 se conservan intactos y separados por candidato. `QA_PASSED=NO`; `READY_TO_CLOSE=NO` para SPEC006 global.

### Tester — TEST-006-084 — T072/T073 y caso49 Q-011 — fix29 — 2026-12-05

**Preflight propio:** rehash local del paquete fix29 SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; manifest-list `sha256:7c886b239a74e4833aa574f875243d71dbdc7b785ccc5d77efb6d580a9584622`. Angular `/login`, Swagger y sesión QA login/logout HTTP 200; ruta protegida sin sesión 401; perfil Edge aislado y limpiado. El digest runtime no se expone a Angular, así que atribuyo la prueba por el paquete local y la versión comunicada por Development.

| Comprobación | Dictamen fix29 | Hallazgo |
|---|---|---|
| T072, 30 consultas | **PASS focal 30/30** | Se repitió por Angular proxy la primera formulación de cada una de las 30 filas T073; intents/tipos/direcciones/filtros/resultados de marcador o aclaración y Foundry=0. |
| T073, 30 pares × 2 | **PASS focal 60/60** | HTTP 200, intent/tipo y marcador o explicación esperados, sin filtros ocultos, Foundry=0 y salidas equivalentes por par. Q023-07/08 pasan ambas formulaciones; Q023-07 es `APPLICATION_USER/LEFT_TO_RIGHT`, Q023-08 `APPLICATION_USER/RIGHT_TO_LEFT`. **Límite:** el oráculo ejecutado no compara cardinalidad ni el conjunto completo exacto de cada relación; no es aceptación full-set ni QA global. |
| Chat68 49 | **PASS focal** | `APPLICATION_USER/LEFT_TO_RIGHT`, App A preservada; exactamente USER01+USER04, ambos `USER` con IDs opacos distintos; referencias API, cajas e inserciones email-only; se seleccionó cada referencia por su ID; respuesta original visible íntegra; los clics no enviaron; Foundry=0. Login/logout QA 200. |
| Q023-07/11/19 Q-011 | **PASS focal 6/6** | En las dos formulaciones de cada caso, la respuesta de API coincide con el texto completo renderizado; referencias USER email-only y con IDs distintos; cajas e inserciones email-only; IDs conservados y clic sin envío; Foundry=0. Login/logout QA 200. |

La primera corrida de caso49 no encontró los controles al buscarlos sólo en `textContent`; no se interpreta como fallo de producto. El retest r2 resolvió cada referencia mediante su etiqueta accesible y EntityId estructurado, y comparó en memoria los dos correos sintéticos esperados con las cajas e inserciones. La evidencia previa permanece intacta; el dictamen se basa en run02.

No SQL, DML, fixture, Load, Reset ni Verify. Los artefactos contienen sólo booleanos, conteos y HMAC; no se guardaron respuestas raw, correos, IDs opacos, credenciales ni tokens. T073 pasa según el oracle focal disponible, con la limitación indicada. No se declara QA global ni cierre de SPEC006: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Evidencia consolidada saneada: `evidence/TESTER-fix29-T072-T073-Chat68-adjudication-20261205.json`, SHA-256 `96BBC64DF98C7979BE38CD42627D2DB5C96DB91D5B85672CFA5E3CA7C19B0215` (nota de señales incluida).

**Aclaración de señales de TEST-006-084:** el `relationAcceptance.pass=false` del artefacto caso49 corresponde al helper genérico sin rama para el caso49 (retorna false por defecto); no es el `exactMatch`, que se obtiene de la aceptación focal específica y sus diez aserciones, todas verdaderas. `fixtureAppA/B=false` sólo significa que el answer plano no contiene esos marcadores y no mide el request; el filtro App A está en el borrador exacto enviado y el resultado coincide con USER01+USER04 aprobado. `groupCount=0` es la forma esperada para la lista plana de usuarios. `rawEmailFoundInCapture=true` detectó las direcciones **sintéticas** `.example.test` de la fixture usadas transitoriamente para cotejar; un escaneo de los JSON persistidos encontró 0 emails literales y 0 IDs UUID.

### Tester — TEST-006-085 — Retest focal Chat68, T056 y T073 — fix29 — 2026-12-05

**Preflight independiente:** paquete fix29 SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; Angular `/login` HTTP 200 y Swagger DEV HTTP 200. El runtime no expone su digest por solicitud; la candidata se atribuye al paquete local rehashado y al handoff de Development. Se usó perfil Edge aislado y sesión QA; sin SQL, DML, fixture, Load, Reset o Verify.

| Comprobación | Evidencia propia en fix29 | Dictamen |
|---|---|---|
| Chat68 03 / Q-011 | `APPLICATION_USER`, referencia USER con tipo/ID preservados, respuesta visible, caja e inserción email-only, clic sin petición adicional, Foundry=0. | **PASS focal** |
| Chat68 48 / Q-011 y seguimiento | La referencia USER04 se identificó en memoria por tipo e ID opaco; el mismo tipo/ID quedó en la caja. Caja e inserción sólo muestran correo; seleccionar no envió. Se conservaron filtros explícitos de USER04 y App A. El envío posterior devolvió `ROLE_USER`, exactamente un Admin/App A, HTTP 200 y Foundry=0. La etiqueta de la referencia estructurada no se usó como criterio de visualización; la caja sí se verificó email-only. | **PASS focal** |
| T056 — interpretación typo → ROLE_USER | Angular observó HTTP 200, una llamada Foundry, retry `ACCEPTED`, una respuesta ROLE_USER y el filtro REVANNCHA, sin resultado de otra aplicación. El probe no verificó el rol exacto desde el ítem estructurado; no repetí la consulta. | **PARTIAL** |
| Chat68 22 | Se recibió aclaración con cero resultados y una llamada Foundry; el expected son los cuatro roles del catálogo TURNNO. | **FAIL focal** |
| Chat68 39 | Cinco referencias de compañía; el cotejo multiconjunto de pares esperados no quedó exacto. No afirmo cuáles pares fallaron en este reporte. | **FAIL focal de set esperado** |
| Chat68 45 | `SCREEN_ROLE`, un resultado con el rol esperado FARO_ADMIN para el título único de ELFARO, Foundry=0. | **PASS focal** |
| Chat68 50 | Con USER04 seleccionado, el API pidió aclaración, sin filas y con una llamada Foundry; expected: seis aplicaciones de USER04. | **FAIL focal** |
| Chat68 56 | `USER_VISIBLE_SCREENS`, un resultado y filtro REVANNCHA; el matcher por marcador no confirmó el título esperado. Conteo/respuesta no bastan para afirmar set exacto. | **PARTIAL** |
| T073 / Q023-01..30 | 30 pares × 2 formulaciones en Angular, 60/60 conjuntos tipados exactos; 0 fallos, Foundry=0, misma candidata fix29. Q023-02 tuvo un timeout inicial y se completó en el retest; ocho falsos negativos del matcher código/label se corrigieron en el arnés y se verificaron 8/8. | **PASS focal exact-set** |

El primer intento del suplemento 48 terminó por un error de variable del arnés (`inserted_is_not_defined`), no del producto. El runner se corrigió y el segundo/único run focal pasó. El JSON del intento fallido se sobrescribió al reutilizar el path; no se usa como evidencia, aunque el intento quedó anotado en el registro Coordinator.

Las evidencias persistidas no contienen correos literales ni UUIDs, respuestas raw, prompts, credenciales o tokens; los datos sintéticos y EntityIds se cotejaron en memoria y se guardaron booleanos, conteos y HMAC. `rawEmailFoundInCapture=true` en los probes señala sólo inspección transitoria de correos de fixture sintética; el escaneo de los JSON usados en este addendum encontró 0 correos literales, 0 UUIDs y 0 caracteres de control.

Evidencia primaria: caso48 `evidence/TESTER-Chat68-case48-USER04-AppA-fix29-EntityId-supplement-20261205.json`, SHA-256 `BD8572FE7601DCEAD2C73E5E23D8F8F9FEFDE9FEE7ED10E2AFC35493C16CC6CF`; runner corregido SHA-256 `B58F19973981EDD4FA6AA0675F7F15022E15CCF597D4461887A84027688EF9B5`. Caso03 `evidence/TESTER-Chat68-case03-Q011-fix29-20261205.json`, SHA-256 `A697E603B90AF6E1BEEF9FB8370368616D8089A924F504A30E013E6531F977AB`; casos 22/39/45/50/56 `evidence/TESTER-Chat68-cases22-39-45-50-56-fix29-20261205.json`, SHA-256 `71D54DE51EC913F9608348DB6EA7C7E75689A0FD0A6F662F56C0021F43E86241`; T056 `evidence/TESTER-Q020-T056-fix29-ROLE_USER-angular-20261205.json`, SHA-256 `E80C70D5A3D395C373DC5366CB398E80CBB89818EE4238B670D8EF9600F87CB5`.

T073 consolidado `evidence/TESTER-Q023-T073-fullset-Angular-fix29-final-20261205.json`, SHA-256 `64294804352CB648B3C0F2F0F459F82064EBA9A148052524E87F8CB2055895C9`. Consolida ejecuciones independientes del mismo candidato: `TESTER-Q023-T073-fullset-Angular-fix29-20261205.json` SHA `72C2E3E13362C4D38E9A26CCB191C3983DA8A8289BC0176B2517D668EF25E3C0`; `TESTER-Q023-T073-fullset-fix29-cases03-30-20261205.json` SHA `227E777F7F4B46B24618F311BFF318E176404B577AF568CB17ED0BE02034DB02`; `TESTER-Q023-T073-fix29-screen-marker-correction-20261205.json` SHA `2CD2927992D649CB95477EFC2C12311D3C20C11678049DE2B5088E07A3C70406`; `TESTER-Q023-T073-fix29-q023-02-retry-20261205.json` SHA `B5B85A460D8CEE58F5AD505FB2E4DCA99349C4C4E82C77038AD710B7D514F0EA`.

Los PASS/FAIL/PARTIAL se limitan a fix29 y a estas filas; no se combinan con otra candidata. Quedan pendientes las limitaciones descritas, casos 51/52 y otras filas Chat68 no ejecutadas. `QA_PASSED=NO`, `READY_TO_CLOSE=NO` para SPEC006 global.

### Tester — TEST-006-086 — T056 ROLE_USER desde referencia estructurada — fix29 — 2026-12-05

Preflight propio: paquete fix29 rehashado con SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; Angular `/login` y Swagger DEV HTTP 200; sesión QA login/logout HTTP 200 en Edge aislado. Una consulta sintética, un request/respuesta del chat. La referencia estructurada contiene exactamente un `ROLE` y el nombre coincide con `SPEC006CHAT68QA_ADMIN`; la salida conserva REVANNCHA y no incluye otra aplicación. HTTP 200, `ROLE_USER`, una llamada Foundry, `X-Faro-Catalog-Retry=ACCEPTED`, un grupo y un elemento. La respuesta se mostró sin cambios; selección USER conserva tipo/ID, badge e inserción son email-only, y seleccionar/inserta no envía otro request. **PASS focal de la rama T056 solicitada.** El paquete declara `faro-control-accesos` v5; la API no expone versión runtime por respuesta, así que el número de llamadas es observado y la versión se atribuye por paquete/preflight, no por header runtime.

No se persistieron prompt/body/respuesta raw, correos, EntityIds, credenciales ni tokens; la evidencia conserva solamente booleanos, conteos, estados y metadatos. No se ejecutó SQL, DML, fixture, Load, Reset o Verify. Este PASS focal no acredita otras ramas de T056 ni eleva QA global: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Evidencia `evidence/TESTER-Q020-T056-fix29-structured-angular-20261205.json`, SHA-256 `EA74379A1005AACE39E09D0001D2156A8F662726B0530965BEAAC4D42B9291B3`; runner `evidence/TESTER-Q020-T056-fix29-structured-angular-20261205.mjs`.
`n**Estado consolidado T056:** T056 global permanece PARTIAL por criterios/ramas residuales pendientes ya documentados; el PASS anterior sólo cubre typo→ROLE_USER sobre fix29.

### Tester — TEST-006-087 — adjudicación caso56 y recotejo exacto caso39 — fix29 — 2026-12-06

Candidata fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`; preflight de esta secuencia: Angular `/login` y Swagger RAG HTTP 200, paquete local rehashado. El runtime digest no es observable desde Angular.

| Caso | Cotejo independiente | Dictamen |
|---|---|---|
| 56 — pantallas efectivas en REVANNCHA | Sin nueva consulta: el mismo run Tester previo contiene exactamente 1 referencia SCREEN y 1 ítem visible; título visible coincide con el label esperado read-only de Development; el expected code→label queda confirmado por su diagnóstico. Intent `USER_VISIBLE_SCREENS`, filtro REVANNCHA y selección sintética conservados, HTTP200, respuesta visible, Foundry=0. El campo interno `entityCode` no se persistió por el arnés; se coteja la salida visible completa por tipo, cardinalidad y label único. El flag histórico falso buscaba el token de código dentro del label y queda supersedido por esta comparación semántica. | **PASS focal de set visible** |
| 39 — catálogo GeneralCompanies | Una consulta canónica desde Angular. El esperado de cinco pares se cotejó por cada referencia estructurada usando `entityCode` y label conjuntamente. Conteo esperado 5, observado 5, pero `exactPairSet=false`; Foundry=0. Evidencia sólo guarda conteos y resultado, no nombres/códigos. | **FAIL focal de contenido** |

El caso56 reutiliza `TESTER-Chat68-cases22-39-45-50-56-fix29-20261205.json` SHA `71D54DE51EC913F9608348DB6EA7C7E75689A0FD0A6F662F56C0021F43E86241` y el diagnóstico read-only Development SHA `056691699B6D888AD61917AA729472E6435DF1CF403B2F5ED19C7AB23FBB8794`. Adjudicación saneada `evidence/TESTER-Chat68-case56-fix29-same-run-adjudication-20261206.json` SHA `FA45AEA652F3C23B009D39BDB6C78C44823215FDD5E37298DFF46CD2B8C58193`. Caso39 evidencia `evidence/TESTER-Chat68-case39-fix29-exact-pairs-20261206.json` SHA `6BAA005577E07D449584D99AB665F564EB92438B0378812405E7A5B5BBC09C10`; runner `evidence/TESTER-Chat68-case39-fix29-exact-pairs-20261206.mjs`.

Los archivos de evidencia de esta secuencia contienen cero correos literales, UUIDs, nombres/códigos de catálogo, respuestas raw o caracteres de control. No hubo SQL, DML, fixture, Load, Reset o Verify. Este alcance no cambia otros dictámenes ni el estado global: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Tester — TEST-006-088 — Retest canónico Chat68 caso22 — fix29 — 2026-12-06

Se ejecutó una sola consulta Angular con la formulación exacta de la matriz: «¿Qué roles tiene TURNNO?». Preflight del paquete fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`, Angular `/login` y Swagger HTTP 200, login QA HTTP 200; perfil aislado. El cotejo en memoria esperaba cuatro referencias ROLE del catálogo completo; observó cuatro, pero el conjunto exacto no coincidió. Foundry=0. Dictamen **FAIL focal de contenido**. La corrida previa que cambió la pregunta a «Dame los roles definidos…» se excluye del dictamen de producto por no usar la frase aprobada; se conserva sólo como fallo del probe.

La evidencia `evidence/TESTER-Chat68-case22-fix29-canonical-20261206.json`, SHA-256 `10A6A548A6315F6328BEB6CE969EE1417B59D0BB71F3E0D72A027C0083CCD6DC`, conserva únicamente conteos, booleanos, Foundry, candidatas y metadatos; no contiene nombres de rol, códigos, respuesta raw, correos, UUIDs, credenciales ni tokens. Sin SQL, DML, fixtures, Load, Reset o Verify.

Dictámenes fix29 consolidados por addenda separados: caso22 FAIL focal; caso39 FAIL focal (5/5 referencias, pares entityCode+label no exactos); caso56 PASS focal del set visible (1 SCREEN con label esperado, filtro REVANNCHA, Foundry=0, sin repetición); T056 typo→ROLE_USER PASS focal, mientras T056 global continúa PARTIAL. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

**Limitación de subcampos caso22/39:** Los objetos de respuesta estructurados sólo existieron en memoria durante cada proceso y ya no están disponibles. No se persistieron nombres, códigos ni valores por entidad. Se conservan los conteos y los resultados exactRoleSet=false/exactPairSet=false; no es posible derivar sin otra consulta los desgloses structuredNameSetExact, visibleLabelSetExact, entityCodeSetExact, displayNameSetExact y codeLabelPairSetExact. No se repiten solicitudes.

### Tester — TEST-006-089 — diagnóstico de labels visibles caso22/39 — fix29 — 2026-12-06

El criterio se ajustó al SDD: FR-050/Q022 exige los nombres visibles del catálogo autorizado, sin exigir `EntityCode` en la respuesta. Se ejecutó una consulta canónica por caso desde Angular DEV, con sesión QA aislada; preflight de `/login` Angular y Swagger HTTP 200, login/logout QA HTTP 200. El paquete observado por el runner coincide con fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`. No se ejecutó SQL, DML, fixture, Load, Reset ni Verify.

| Caso | Expected visible | Observado | Foundry | Dictamen focal |
|---|---:|---:|---:|---|
| 22 | 4 nombres ROLE | 4; conjunto exacto de nombres derivados de labels visible = false | 0 | FAIL focal conservado |
| 39 | 5 labels COMPANY | 5; conjunto exacto de labels visibles = false | 0 | FAIL focal conservado |

La evidencia nueva de caso39 discrepa del subcampo `expectedCompanyLabelSetExact=true` registrado en TEST-006-088: este probe compara sólo labels visibles contra los cinco nombres aprobados y devuelve false. Ambos resultados se conservan sin reescribir el histórico; la discrepancia queda para conciliación de Coordinator/Development. La evidencia anterior de caso22 y caso39 sigue siendo FAIL y no se promovió ningún estado.

Los JSON focales no separan el texto plano de la respuesta del conjunto de referencias: en 22 sólo quedó el cotejo de `displayLabel` ROLE; en 39 sólo quedó el cotejo de `displayLabel` COMPANY. La respuesta raw y los objetos en memoria no se conservaron, por lo que no puede aislarse si el desajuste está en el texto plano o en las referencias sin otra ejecución. No se repitió la consulta.

Evidencia saneada: caso22 `evidence/TESTER-Chat68-case22-fix29-visible-labels-20261206.json`, SHA-256 `1A393DFD95EDC4F9D6F78B95505C282B62B0317CCF633943647C01D998F781BB`; caso39 `evidence/TESTER-Chat68-case39-fix29-visible-labels-20261206.json`, SHA-256 `E1292B74600EAB5D354A6759D5029345ED1CFA6442D5901EA24B1FED09D442A0`. El escaneo encontró cero emails literales, UUIDs y caracteres de control. Sólo se conservaron booleanos, conteos y metadatos de candidata. `QA_PASSED=NO`; `READY_TO_CLOSE=NO` para SPEC006 global.

### Tester — TEST-006-090 — separación answer/referencias — casos22/39 — fix29

Se ejecutó un probe por caso con la pregunta canónica de 22 y el listado global de 39 desde una conversación nueva. Preflight: Angular `/login`, Swagger, login y logout QA HTTP 200; SHA del paquete local fix29 observado `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`. El runtime servido no expone un digest independiente. No se exigió EntityCode; se cotejaron el answer del API, la respuesta visible y las referencias seleccionables por separado.

Git disponible: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; artefactos Tester modificados aparecen sin seguimiento en Git.

| Caso | HTTP / intent | Answer esperado | Referencias y respuesta visible | Foundry | Dictamen focal |
|---|---|---|---|---:|---|
| 22 | 200 / ROLE_DESCRIPTION; 4 esperados, 4 observados | `assistantAnswerExpectedNameSetExact=false` | `structuredReferenceExpectedLabelSetExact=true`; `visibleAnswerExpectedNameSetExact=true` | 0 | PARTIAL: Faro muestra el conjunto esperado en UI y referencias, pero el campo answer del API no contiene el conjunto exacto |
| 39 | 200 / COMPANY_APPLICATION; 5 esperados, 5 observados | `assistantAnswerExpectedNameSetExact=true` | `structuredReferenceExpectedLabelSetExact=true`; `visibleAnswerExpectedNameSetExact=true` | 0 | PASS focal de listado global; conversación nueva, consulta sin filtro en su texto |

En 39, la forma del runner omitió el punto final de la formulación canónica; conservó las mismas palabras, ejecutó desde conversación vacía y no incluyó filtros. El intent observado se registra sin inferir otro intent esperado. Los booleans del probe visible-labels TEST-006-089 no se usan: su normalizador de Unicode quedó escapado de más y el caso22 heredó una formulación no canónica. Sus JSON se conservan como diagnóstico de arnés, no como dictamen de producto. Los FAIL históricos de TEST-006-088 siguen preservados; este addendum aporta el desglose válido por canal.

Evidencia: caso22 `evidence/TESTER-Chat68-case22-fix29-answer-reference-canonical-20261206.json`, SHA-256 `B97567883D97D93C65E4B524CF9D0FB5A907A206EECFF25D4601DEE502F6423A`; caso39 `evidence/TESTER-Chat68-case39-fix29-answer-reference-20261206.json`, SHA-256 `8B86F52388DD75C037E391AD54CBCFF8C1163C2FD5AF99901243CE194FEE9735`. Escaneo: 0 correos literales, 0 UUIDs, 0 caracteres de control; sin body, prompt persistido, nombres/códigos individuales ni secretos. Sin SQL/DML/fixture/Load/Reset/Verify. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-091 — adjudicación de caso22 — Q-007/CT-006-32/Q-011 — fix29

Se adjudicó la evidencia de TEST-006-090 sin repetir consulta. Q-007 conserva la presentación visible de roles y requiere una referencia ROLE con su etiqueta de aplicación; CT-006-32 evalúa el catálogo visible de roles TURNNO. Ninguno exige que el campo interno `answer` del API repita textualmente los nombres si la burbuja Angular y las referencias estructuradas los muestran. Q-011 regula la proyección de referencias USER (tipo/ID y correo en ficha/inserción); en este caso sólo se evaluaron roles y no hubo selección USER, por lo que Q-011 no convierte la exactitud del campo `answer` en requisito.

La evidencia existente acredita HTTP 200, intent `ROLE_DESCRIPTION`, 4/4 resultados, nombres exactos en referencias y contenido visible, Foundry=0. `assistantAnswerExpectedNameSetExact=false` es una observación de la representación API, no un incumplimiento contractual. **PASS focal** para esta discrepancia de presentación, manteniendo el `PARTIAL` de TEST-006-090 como histórico y sin declarar cierre de Chat68 ni SPEC006. No se repitió la consulta.

Adjudicación saneada `evidence/TESTER-Chat68-case22-fix29-Q007-CT32-adjudication-20261206.json`, SHA-256 `B6029583A3C66F123A284358FA9FA0567FE3C4531D50E026011155D69AE3F4E5`; evidencia fuente `evidence/TESTER-Chat68-case22-fix29-answer-reference-canonical-20261206.json`, SHA-256 `B97567883D97D93C65E4B524CF9D0FB5A907A206EECFF25D4601DEE502F6423A`. Cero correos, UUIDs y caracteres de control. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-092 — Chat68 caso50 — fix30 — QA focal Angular DEV

Preflight independiente: `proxy.mantarraya-dev.json` apunta a `http://127.0.0.1:15009`; Angular `/login` y Swagger HTTP 200; sesión QA en Edge aislado, login/logout HTTP 200. Verifiqué el SHA del paquete local fix30. La versión servida se atribuye al runbook `Preparar/Enviar/Estado` y al registro vigente de Development en `DEV_REPORT.md` (sección 2026-12-06, líneas 1598–1602), tag fix30 y manifest indicado; Angular no expone un digest runtime por respuesta.

Caso50 usó USER04 sintético canónico desde búsqueda/selección en una conversación nueva. Respuesta HTTP 200, `APPLICATION_USER`, seis elementos esperados/observados, los seis nombres esperados visibles en Angular, identidad USER04 conservada en el borrador, Foundry=0. La secuencia generó dos solicitudes totales (búsqueda de usuario y consulta final); selección e inserción no añadieron solicitudes. **PASS focal** para listado visible, cardinalidad, identidad/filtro y cero Foundry. El arnés observó seis referencias de aplicación, pero la aceptación no depende de `type`/`entityType` por elemento porque esa propiedad no es requisito del DTO.

La aserción extra `userEmailOnlyInsertion=false` del JSON de ejecución no se usa para dictaminar este caso: el helper la calculó sobre la primera selección, cuya llamada no recibió un valor `expectedInsertion`; por ello no acredita un defecto del producto ni prueba Q-011. La proyección email-only permanece fuera de este dictamen. El marcador final impreso por el runner conserva el literal genérico `FIX29...` heredado, pero el JSON registra fix30 y la SHA observada del paquete coincide; no se atribuyó el resultado a fix29. Se conserva aparte el FAIL/PARTIAL histórico de fix29, sin combinar candidatas.

Evidencia de ejecución `evidence/TESTER-Chat68-case50-fix30-angular-20261206.json`, SHA-256 `11525AC2698733D92A8B9C71995796895493B70449CE0D8386DAF558E25DBE3A`; adjudicación saneada `evidence/TESTER-Chat68-case50-fix30-adjudication-20261206.json`, SHA-256 `CC07028F05B8821A4AD529D16929FB89DA57FDCFA8AF17632CE0A0BE051D5729`. Los artefactos no conservan correos literales ni EntityIds. Sin SQL/DML/Load/Reset/Verify ni cambios de datos/fixtures. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-093 — T056 fix30: ramas direct/reintentar/aclarar/fuera de alcance — 2026-12-06

Preflight propio desde perfil Edge QA aislado: Angular `/login` HTTP 200, Swagger DEV HTTP 200 y ruta `/api/RAG-MarVirtual/chat` presente; login/logout QA 200/200. Proxy observado: Angular `localhost:4200` → `127.0.0.1:15009`. El paquete local se verificó con SHA `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`, manifest atribuido al handoff DEV `sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c`. La fuente empaquetada que fija el override v5 se verificó por SHA `DE63387DCDAA0EAAFBDB682A99F02F30FFEC76D78302305DA8FAAF139F12F325`; el response HTTP no expone el digest del contenedor ni la versión servida, por lo que estos se atribuyen al runbook y paquete, no a una señal runtime independiente.

| Rama | Evidencia Angular | Dictamen focal |
|---|---|---|
| Catálogo directo | HTTP 200 `COMPANY_APPLICATION`; 2/2 aplicaciones sintéticas exactas visibles; 1 grupo; `X-Faro-Agent-Calls=0`. | **PASS focal** |
| Reintento T056 | HTTP 200 `ROLE_USER`; una referencia ROLE estructurada coincide con el rol sintético esperado; filtro REVANNCHA visible, sin marcador de otra app; 1 grupo/1 ítem; Foundry=1, acción `reintentar`, retry `ACCEPTED`. Referencia USER email-only; selección/inserción mantuvo la respuesta y no envió otra consulta. | **PASS focal** |
| Aclaración | HTTP 200; acción `aclarar`, Foundry=1, retry `NOT_REQUESTED`; mensaje no vacío/no genérico visible e igual al API; 0 grupos/ítems. | **PARTIAL focal:** `SP=0` no es observable en la respuesta del proxy; grupos vacíos no se usan como contador SP. |
| Fuera de alcance | HTTP 200; acción `fuera_de_alcance`, Foundry=1, retry `NOT_REQUESTED`; mensaje seguro visible e igual al API, expresa redirección al ámbito de accesos; 0 grupos/ítems. | **PARTIAL focal:** `SP=0` no es observable en la respuesta del proxy. |
| No-match tras reformulación | No ejecutado. | **BLOCKED:** falta un prompt sintético aprobado que produzca reproduciblemente acción `reintentar` y luego intent `NONE` sin riesgo de alcanzar una operación válida. Development debe proporcionar disparador y expected de integración no catalogable. |
| Fallo/JSON inválido | No ejecutado. | **BLOCKED:** no hay estímulo real disponible sin cambiar el agente o inyectar fallos; Development debe habilitar un mecanismo real aprobado. No se usó mock. |
| Operador no autorizado | No ejecutado. | **BLOCKED:** no hay principal QA existente con acceso al portal pero denegado para chat; requiere custodio de identidad/autorización DEV que proporcione esa precondición. No se cambiaron permisos. |

No se ejecutó SQL, DML, Load, Reset, Verify ni se modificó el agente, los permisos o el producto. No se persistieron prompts/respuestas raw, correos, EntityIds, credenciales ni tokens. Los reportes conservan los estados históricos de otras candidatas. T056 global permanece **PARTIAL** por las ramas bloqueadas y por `SP=0` no observado en aclaración/fuera de alcance; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Evidencia saneada de adjudicación: `evidence/TESTER-Q020-T056-fix30-branches-adjudication-20261206.json`, SHA-256 `70D6BCC6B48640D33A28C1055AE1A06A510EEF705C9D4DCBC6E07AD3EB2068E4`. Directo `evidence/TESTER-Q020-T056-fix30-direct-angular-20261206.json`, SHA `0208C687E2FEAF18BF0F46D50B131C6279594CE517087CF8CEEA9C38A52ECB7C`; reintento `evidence/TESTER-Q020-T056-fix30-retry-angular-20261206.json`, SHA `883C406A724CF764BD4A3D4E4168C412DBB6D3E5FE319768B961AEDDF0C3FB3C`; aclaración `evidence/TESTER-Q020-T056-fix30-clarification-action-angular-20261205.json`, SHA `73B32231941DBC0D396178C35F822B7943921C3BBC99A00C38D227A758BEDE6E`; fuera de alcance `evidence/TESTER-Q020-T056-fix30-out-of-scope-action-angular-20261205.json`, SHA `297503B1F117AA54A68E5431CF315BC175CB063982EC5540259C7733267A9031`. Los runners asociados son artifacts de preparación/ejecución por rama; Angular no expone versión/digest runtime.

A primer intento del probe directo se detuvo antes de enviar la pregunta (`chatRequests=0`) por una evaluación del runner; no ejercitó el producto. Se corrigió el runner y el retest directo reportado arriba pasó. El intento de arnés se conserva separado en `evidence/TESTER-Q020-T056-fix30-direct-probe-setup-20261206.json`, SHA `A0727096B8A1EA9F566480A9799A1BD44E7C2D3B675AD1A9B86677620ACCD676`.

### Tester — TEST-006-094 — T056 fix30 no-match sintético — 2026-12-06

El Coordinator aportó el prompt sintético aprobado del caso previo de ausencia de usuario; por ello se superó el bloqueo de disponer de un disparador reproducible. Retest único desde Angular DEV con el paquete fix30 confirmado por SHA `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`; manifest `sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c`. Preflight Angular/Swagger y QA login/logout: HTTP 200. Resultado: una petición HTTP200, intent ROLE_USER, Foundry=1, acción `reintentar`, retry `ACCEPTED`, 0 grupos/ítems; la burbuja coincide con la respuesta del API, pero ambos contienen el fallback genérico, no el mensaje natural esperado. **FAIL focal** para la rama no-match post-retry. No se repitió la consulta ni se persisitó texto raw; no hubo SQL/DML/fixture/Load/Reset/Verify. `SP=0` no fue medido por el cliente.

Ejecución saneada `evidence/TESTER-Q020-T056-fix30-no-match-angular-20261206.json`, SHA `BC5FCD9FADC9495CA65258F584F1EDD782799BC21FAB7CF9E8EC2C45B1005302`; adjudicación `evidence/TESTER-Q020-T056-fix30-no-match-adjudication-20261206.json`, SHA `8C3C0216EC1FBACC827C0DDF141A1962E6FDA3315BAAFD105734873EFEF20456`. La nota previa que marcaba no-match BLOCKED queda supersedida para este estímulo; permanece el FAIL observado. T056 global sigue PARTIAL/FAIL y SPEC006 no está cerrada.

### Tester — TEST-006-095 — caso49 y Q023-07/11/19 — fix30 — 2026-12-06

Retest independiente desde Angular DEV, con paquete local fix30 rehashado; el canal/browser no expone el digest de runtime. Preflight del perfil Edge aislado: Swagger HTTP 200, ruta de chat presente, Angular login route 200, ruta protegida anónima 401, QA login/logout 200/200. No se tocaron datos, SQL ni fixtures.

| Caso | Cotejo funcional | Dictamen |
|---|---|---|
| Chat68 49 | `APPLICATION_USER`, 2 referencias USER y conjunto esperado USER01+USER04 cotejado en memoria; App A explícita conservada; tipos USER y EntityIds opacos distintos; referencias, fichas e inserciones email-only; selección preservó ID; clicks no enviaron; respuesta original visible sin cambio; Foundry=0. | **PASS focal fix30** |
| Q023-07 | Dos formulaciones; `APPLICATION_USER`, App A y set visible/ref esperado; 2/2 PASS. | **PASS focal** |
| Q023-11 | Dos formulaciones; `ROLE_USER`, rol/aplicación y set visible/ref esperado; 2/2 PASS. | **PASS focal** |
| Q023-19 | Dos formulaciones; `USER_VISIBLE_SCREENS`, pantalla/filtro y set visible/ref esperado; 2/2 PASS. | **PASS focal** |

En las seis variantes Q023 se cotejó equivalencia de la pareja, respuesta original visible, referencias USER con tipo/IDs distintos y email-only, tarjeta e inserción email-only, selección sin autoenvío y Foundry=0. El checker de caso49 conserva una telemetría adicional `selectionAccessibleLabelEmailOnly=false`, que no forma parte de la aceptación indicada; las aserciones de ficha e inserción email-only, tipo/IDs y no-envío sí pasaron. La evidencia conserva sólo conteos, booleanos, marcadores sintéticos y HMAC; no guardó correos, nombres, IDs opacos, prompts ni respuestas raw. PASS/FAIL de fix29 permanecen históricos y separados; este retest no promueve T073 full-set ni QA global SPEC006 (`QA_PASSED=NO`, `READY_TO_CLOSE=NO`).

Evidencia caso49 `evidence/TESTER-Chat68-case49-Q011-fix30-20261206.json`, SHA `67B5A7FE5546247D7FC6074680BA43C608041C1C71CEFD0D670D5AB11700D3A9`; Q023 seis envíos `evidence/TESTER-Q023-Q011-07-11-19-fix30-20261206.json`, SHA `777528CF7293B1D69DF5E47D9276F0A04756F3DB49A0C9B6C4552AB8F192CD37`; adjudicación conjunta `evidence/TESTER-Chat68-Q023-Q011-case49-Q023-07-11-19-fix30-adjudication-20261206.json`, SHA `28715848A8ECC80F2118ABA43EBAD2FD663C1D940C5C4D92B76D48D58A0E53B8`.

**Nota de atribución de arnés:** el JSON bruto de caso49 conserva dos marcadores estáticos heredados del runner fix29: el `result` superior (`FIX29_CASE49_Q011_R2_RECORDED`) y un `candidateManifestPlatformSha256` antiguo. No se usaron para dictaminar. El paquete fue rehashado en el mismo run como fix30, el registro individual de caso49 incluye el SHA fix30 y sus 11 acceptance checks son true; Q023 registra el SHA fix30, compara localmente el paquete y atribuye el manifest reportado por DEV. La adjudicación TEST-006-095 usa explícitamente el manifest fix30. Se conserva el JSON original sin reescritura; no se repite ninguna consulta por estos campos estáticos.
El Q023 runner también conserva `candidateManifestPlatformSha256` estático heredado de fix29; ese campo no participó en los asserts. La comparación independiente del paquete coincide con SHA fix30 y el manifest operativo fix30 procede del handoff DEV. Se conserva el JSON sin reescribir y se usa la adjudicación saneada para atribución.

### Tester — TEST-006-096 — T073 y Chat68 independiente — fix32 — 2026-12-06

**Preflight:** paquete fix32 rehashado por Tester coincide con SHA `1C58E93BEE651172B5985D5FF734B6EBF2CAA0CC9473A0C012486F6951505F89`; manifest-list `f6c4e7f89ee524eeb34a8938257aba87bd9222755d13520a6773602ec903ff58`; config `212176916de7648a72d5e2d9860f0cc54c2307a408841a99c000d1a0444cb4ef`. Angular `/login` y Swagger respondieron 200; perfil Edge QA aislado login/logout 200/200. Ruta observada: Angular localhost:4200 → proxy `/api` → Mantarraya DEV. Angular no expone digest runtime independiente. Sin SQL, DML, Load, Reset, Verify, fixtures ni cambios de datos.

**T073 — PASS focal completo:** 30 sentidos × 2 formulaciones = 60 envíos desde Angular; 60/60 cotejos funcionales pasaron contra la matriz/oráculo, HTTP 200 y Foundry=0. Se verificaron intent, dirección, filtros, cardinalidad/set, explicación aplicable y equivalencia de cada pareja. No implica QA global de SPEC006.

**Chat68 — fix32 únicamente:** 40 consultas objetivo se enviaron una vez por fila, HTTP 200 y Foundry=0; un intento de caso58 se bloqueó antes de la consulta final. Dictamen por caso (mismo paquete SHA para cada ID):

- **PASS (33):** 01, 02, 08, 11–15, 25, 26, 34–38, 40–49, 53–56, 59, 61, 63, 64.
- **FAIL (2):** 09, 10. La aclaración visible por homónimos no proporcionó las dos referencias USER seleccionables esperadas.
- **PARTIAL (5):** 03 (selección/email-only/no-send observados, sin comprobar el ID contra referencia); 21 (4 roles/grupos, exactitud del set no demostrable por matcher); 22 (4 refs/grupos, itemCount no aplicable a agrupación y set no persistido); 50 (el arnés usó USER01, expected aprobado era USER04; no es defecto atribuible al producto); 57 (dos refs USER, pero identidad exacta no comprobable con la evidencia saneada).
- **BLOCKED (28):** 04–07, 16–20, 23–24, 27–33, 39, 51–52, 58, 60, 62, 65–68. 51 queda en pausa expresa del PO; 52 depende del 51; no-match T056 no se ejecutó y queda pendiente de acción manual del PO. 39 tiene baseline de cinco compañías (incluye TPRefacciones), pero falta el set completo para comparación exacta; 65/66–68 no se ejecutaron por ausencia de expected sintético seguro y/o flujo retirado. Los demás no tenían set exacto aprobado o precondición contextual suficiente.

| Verificación focal | Dictamen fix32 | Evidencia |
|---|---|---|
| Casos40/41 | PASS; relaciones COMPANY_APPLICATION en ambas direcciones, filtros y selección sin envío | `TESTER-Chat68-context-fix32-20261206.json` |
| Casos45, 59, 61 | PASS; SCREEN_ROLE y seguimientos contextuales con resultado esperado y Foundry=0 | `TESTER-Chat68-case45-fix32-20261206.json`; `TESTER-Chat68-context-fix32-20261206.json` |
| Caso55 / Q-011 | PASS focal; 2 referencias USER distintas; fichas/inserciones email-only asociadas a los IDs respectivos; reemplazo y click sin request. El aria-label de la opción no es criterio Q-011 | `TESTER-Chat68-fix32-20261206.json` |
| Caso58 | BLOCKED antes de enviar consulta objetivo por error del arnés `expectedUser04Email_is_not_defined`; no es resultado de producto | `TESTER-Chat68-context-fix32-20261206.json` |

Git fue verificado: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; el workspace tenía archivos existentes modificados/no seguidos fuera de esta prueba, sin cambios de producto por Tester. Los JSON persistidos contienen cero correos literales, cero UUID y cero caracteres de control; sólo booleans, conteos, hashes de contenido y metadatos. Se conserva separado cada resultado de candidatas anteriores. No-match T056 permanece sin ejecutar. `QA_PASSED=NO`; `READY_TO_CLOSE=NO` para SPEC006.

Evidencia saneada: adjudicación `evidence/TESTER-fix32-T073-Chat68-adjudication-20261206.json`; T073 `evidence/TESTER-Q023-T073-fullset-Angular-fix32-20261206.json`; Chat68 `evidence/TESTER-Chat68-fix32-20261206.json`, más focos indicados en tabla. SHA de cada archivo y disposición por caso están en la adjudicación; no se reutiliza evidencia de fix29/fix30.

### Tester — TEST-006-097 — Chat68 casos 09/10 — fix34 — 2026-12-06

Preflight independiente en perfil temporal Edge: package SHA local revalidado y coincidente con fix34; Angular `/login` y Swagger DEV disponibles; login QA HTTP 200 y chat Angular listo. Las consultas observadas viajaron desde Angular por el proxy hacia Mantarraya DEV. El digest interno de imagen no es expuesto por Angular; la atribución de candidata se apoya en el paquete rehashado y el tag registrado en DEV.

| Caso | Resultado funcional observado | Dictamen |
|---|---|---|
| Chat68 09 | HTTP 200; aclaración visible; dos referencias USER sintéticas esperadas con EntityIds opacos distintos. Cada referencia fue seleccionable por tipo/ID; tarjeta e inserción email-only; cada clic mantuvo el contador de solicitudes; la caja USER quedó con la segunda opción. Foundry=0. | **PASS focal fix34** |
| Chat68 10 | HTTP 200; aclaración visible; dos referencias USER sintéticas esperadas, distinguibles y con EntityIds opacos distintos. Ambas selecciones verificaron tipo/ID, tarjeta e inserción email-only y cero envío por clic. Foundry=0. | **PASS focal fix34** |

La ejecución fue una consulta por caso. El JSON de ejecución deja una muestra de los checks de aceptación de caso10 incompleta en su bloque `acceptanceChecks`; la adjudicación independiente deriva los criterios completos desde el bloque `selectableUi` del mismo run, que registra las dos referencias, sus checks de selección y la aclaración visible. No se cambió ni repitió la consulta. No hubo SQL, DML, Load, Reset, Verify ni cambios de fixture. La evidencia contiene cero correos literales, UUIDs y caracteres de control; no contiene prompts, respuestas raw, credenciales ni tokens.

Evidencia de preflight `evidence/TESTER-Chat68-cases09-10-fix34-preflight-20261206.json`, SHA-256 `B8B33BD4BECAE3D03D01CECD3855DB70E79080338BB2B42FB96E7B556E5A2E73`; ejecución `evidence/TESTER-Chat68-cases09-10-fix34-20261206.json`, SHA-256 `BA530E024036BBABF503ACBF13EFDE00FEB4DE58664428C88426A1A8F8796947`; adjudicación `evidence/TESTER-Chat68-cases09-10-fix34-adjudication-20261206.json`, SHA-256 `C8A9A5B81B818FD076BE53D6EC0103D568FC0E8234EF238C270A8975346EAC07`; runner SHA-256 `AF08959F5B87432AABC9FA14E7FE1C0AC68E38A30A3E8DC76C5EF1D06FB09124`. Desarrollo smoke JSON SHA `FB62C5D49EAEA940ED3B6E52697AA4344AFE20CF63A61A2FD5F8AD0432ECE4BE` se conserva como evidencia de Development, no se cuenta como QA.

El FAIL histórico de casos 09/10 en fix32 permanece vinculado a su candidata; este retest lo supersede sólo para estos dos casos en fix34. No implica cobertura de las demás filas: `QA_PASSED=NO`, `READY_TO_CLOSE=NO`, SPEC006 abierto.

| Pendiente | Responsable | Estado | Siguiente paso |
|---|---|---|---|
| Chat68 09/10 fix34 | Tester | PASS focal independiente | Coordinator registra el avance sin promover QA global. |
| Otros casos/gates de SPEC006 | Coordinator / Tester / PO según CURRENT_TASK | Abiertos o bloqueados según matriz | Mantener candidatos y bloqueos separados; continuar con la siguiente asignación verificable. |


### Tester — TEST-006-098 — Q023/T073 Angular completo — fix34 — 2026-12-06

Se completó T073 de forma independiente desde Angular DEV con perfil Edge temporal aislado. Preflight: paquete rehashado igual al SHA fix34 entregado por Development; `/login` Angular HTTP 200, Swagger HTTP 200, endpoint de chat presente, ruta protegida anónima HTTP 401 y login/logout QA HTTP 200/200. La identidad de runtime se atribuye por la fuente de Development: `Traer` posterior al despliegue confirma cero diferencias respecto al paquete; el runbook no expone digest OCI, por lo que no atribuyo uno. Se usó exclusivamente el proxy Angular `/api`; las 60 consultas fueron formulaciones de Q023, no hubo otros casos Chat68.

| Sentido Q023 | Formulación 1 | Formulación 2 | Resultado independiente |
|---|---|---|---|
| 01 compañía→aplicaciones | PASS | PASS | Pareja equivalente; expected exacto |
| 02 aplicación→compañías | PASS | PASS | Pareja equivalente; expected exacto |
| 03 aplicación→pantallas | PASS | PASS | Pareja equivalente; expected exacto |
| 04 pantalla→aplicación | PASS | PASS | Pareja equivalente; expected exacto |
| 05 aplicación→roles | PASS | PASS | Pareja equivalente; expected exacto |
| 06 rol→aplicación | PASS | PASS | Pareja equivalente; expected exacto |
| 07 aplicación→usuarios habilitados | PASS | PASS | Pareja equivalente; expected exacto |
| 08 usuario→aplicaciones habilitadas | PASS | PASS | Pareja equivalente; expected exacto |
| 09 pantalla→roles | PASS | PASS | Pareja equivalente; expected exacto |
| 10 rol→pantallas | PASS | PASS | Pareja equivalente; expected exacto |
| 11 rol→usuarios | PASS | PASS | Pareja equivalente; expected exacto |
| 12 usuario→roles | PASS | PASS | Pareja equivalente; expected exacto |
| 13 usuario→dispositivos | PASS | PASS | Pareja equivalente; expected exacto |
| 14 pantalla→compañías | PASS | PASS | Pareja equivalente; expected exacto |
| 15 compañía→pantallas agrupadas | PASS | PASS | Pareja equivalente; expected exacto |
| 16 rol→compañías | PASS | PASS | Pareja equivalente; expected exacto |
| 17 compañía→roles agrupados | PASS | PASS | Pareja equivalente; expected exacto |
| 18 usuario→pantallas visibles | PASS | PASS | Pareja equivalente; expected exacto |
| 19 pantalla→usuarios con acceso efectivo | PASS | PASS | Pareja equivalente; expected exacto |
| 20 usuario→compañías (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 21 compañía→usuarios (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 22 compañía→dispositivos (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 23 dispositivo→compañías (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 24 dispositivo→usuario por versión (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 25 dispositivo→aplicaciones (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 26 aplicación→dispositivos (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 27 dispositivo→pantallas (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 28 pantalla→dispositivos (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 29 dispositivo→roles (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |
| 30 rol→dispositivos (no soportado) | PASS | PASS | Aclaración esperada, sin Foundry |

Resultado: **60/60 formulaciones PASS; 30/30 parejas equivalentes**. Cada consulta tuvo HTTP 200, intención/relación y filtros esperados, contenido sintético exacto o explicación de límite aprobada, respuesta original visible donde aplica, y `X-Faro-Agent-Calls=0`. No se observó discrepancia entre la respuesta y la burbuja en los casos de texto comparable. No SQL, DML, Load, Reset, Verify ni mutación de fixture.

Candidata única: fix34 paquete SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`, tag `mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8`; source tar SHA-256 `A9A1DB80C8AA9F94CAA89B0FE47776B540F793ED8A0041B9B51DDF43F503FD84`; controlador SHA-256 `540D71419032BEA0826ED0B0ED38BE7A4C5A68A3C533E3A861E2ED0667CCD5F4`. T072 Development PASS 30/30 en el mismo paquete es referencia de readiness, no se contabiliza como QA.

Evidencia propia: preflight `evidence/TESTER-Q023-T073-fix34-preflight-20261206.json`, SHA-256 `E271081CE81455456E47F87D9602E6066C90CF27C2B2FD38BAED6AD0770B1CC7`; matriz Angular `evidence/TESTER-Q023-T073-fullset-Angular-fix34-20261206.json`, SHA-256 `840B6BA54B5BF6DB889538B5B401421B218EB22BB8BB0DCF5C64D5D2518CAE29`; runner SHA-256 `27AE4B6CF5747EB9D5E2C9F171830146B073B92E12B82C3D0195EBE00D135D3C`. Evidencia conserva estado por formulación, expected/resultados saneados y hashes; se escaneó con cero correos literales, cero UUID y cero caracteres de control. No se persistieron respuestas/preguntas raw, credenciales, tokens ni filas reales.

Este resultado cierra sólo T073 para fix34. Los casos Chat68 y los otros gates mantienen sus dictámenes independientes; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`, SPEC006 sigue abierto.

| Pendiente | Responsable | Estado | Siguiente paso |
|---|---|---|---|
| T073 Q023 en fix34 | Tester | PASS independiente, 60/60 | Coordinator incorpora el resultado a la reconciliación de gates. |
| Resto de Chat68/T056 y gates de SPEC006 | Coordinator / Tester / PO según CURRENT_TASK | Abiertos o bloqueados por fila | Continuar sólo con la asignación vigente; no declarar QA global ni cierre. |


### Tester — TEST-006-099 — Chat68 PASS históricos en fix34 — 2026-12-06

Preflight propio PASS en perfil aislado: paquete local rehashado igual a fix34; Angular /login HTTP 200, ruta protegida anónima HTTP 401, Swagger y documento OpenAPI HTTP 200, endpoint de chat presente; el runner completó login/logout QA 200/200 desde Edge aislado. Las 33 consultas se hicieron desde Angular por /api hacia Mantarraya DEV. Candidata única: paquete SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`, tag `mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8`; Traer posterior confirma source tar SHA `A9A1DB80C8AA9F94CAA89B0FE47776B540F793ED8A0041B9B51DDF43F503FD84` y cero diferencias. Angular no expone digest OCI.

Se ejecutaron una vez los 33 casos que TEST-006-096 clasificaba PASS, sin combinar evidencias fix32. El caso 39 se excluyó porque aquella matriz lo clasificó BLOCKED; 09/10 tampoco se repitieron porque ya tienen PASS focal fix34 en TEST-006-097. Todos los 33 casos obtuvieron HTTP 200, respuesta visible y Foundry=0. El contenido, intent, filtros, cardinalidad/set y selecciones se cotejaron según su expected vigente, no sólo por status HTTP:

| Caso | HTTP / intención | Foundry | Dictamen |
|---|---|---:|---|
| 01 | 200 / `clarify` | 0 | **PASS fix34** |
| 02 | 200 / `clarify` | 0 | **PASS fix34** |
| 08 | 200 / `clarify` | 0 | **PASS fix34** |
| 11 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 12 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 13 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 14 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 15 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 25 | 200 / `USER_PHONE` | 0 | **PASS fix34** |
| 26 | 200 / `USER_EMAIL` | 0 | **PASS fix34** |
| 34 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 35 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 36 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 37 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 38 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 40 | 200 / `COMPANY_APPLICATION` | 0 | **PASS fix34** |
| 41 | 200 / `COMPANY_APPLICATION` | 0 | **PASS fix34** |
| 42 | 200 / `APPLICATION_SCREEN` | 0 | **PASS fix34** |
| 43 | 200 / `APPLICATION_SCREEN` | 0 | **PASS fix34** |
| 44 | 200 / `SCREEN_ROLE` | 0 | **PASS fix34** |
| 45 | 200 / `SCREEN_ROLE` | 0 | **PASS fix34** |
| 46 | 200 / `SCREEN_ROLE` | 0 | **PASS fix34** |
| 47 | 200 / `SCREEN_ROLE` | 0 | **PASS fix34** |
| 48 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 49 | 200 / `APPLICATION_USER` | 0 | **PASS fix34** |
| 53 | 200 / `clarify` | 0 | **PASS fix34** |
| 54 | 200 / `clarify` | 0 | **PASS fix34** |
| 55 | 200 / `clarify` | 0 | **PASS fix34** |
| 56 | 200 / `USER_VISIBLE_SCREENS` | 0 | **PASS fix34** |
| 59 | 200 / `COMPANY_APPLICATION` | 0 | **PASS fix34** |
| 61 | 200 / `COMPANY_APPLICATION` | 0 | **PASS fix34** |
| 63 | 200 / `ROLE_USER` | 0 | **PASS fix34** |
| 64 | 200 / `ROLE_USER` | 0 | **PASS fix34** |

**Adjudicación de las señales del arnés:** el JSON bruto se conserva intacto. Caso 55 fue marcado FAIL sólo porque el arnés también exigió que el aria-label de la opción USER fuese email-only. Q-011 exige correo-only en ficha e inserción; la accesibilidad descriptiva de la opción no forma parte del criterio. El mismo run confirma ambas referencias seleccionables, tipos e IDs correctos, ficha e inserción email-only, reemplazo y cero autoenvío; su dictamen funcional es PASS focal. Casos 59/61 quedaron como PARTIAL en el estado agregado porque el runner no propagó el campo relationAcceptance.pass a exactMatch; los checks específicos del mismo run son verdaderos para salida exacta, filtro de compañía, selección sin request y Foundry=0. La adjudicación conserva ambos resultados de arnés como observación y dicta PASS focal por los checks funcionales guardados. No se repitieron consultas para corregir el harness.

Evidencia preflight `evidence/TESTER-Chat68-fix34-33cases-preflight-20261206.json`, SHA-256 `A83C0FC5FB74EAE08223C80C8809E38BD83467BA110C50A4E61F3BF65CACD2F5`; ejecución `evidence/TESTER-Chat68-fix34-33cases-20261206.json`, SHA-256 `71F7FDAFBD00A312D7BB4B898D174192485FF95FDAD1F27E49CF08A4591D36CD`; adjudicación `evidence/TESTER-Chat68-fix34-33cases-adjudication-20261206.json`, SHA-256 `535CEC41B925ED617F8A59C60AB1940E9F97EDE14B036EE4C664A0B20947F46B`; runner SHA-256 `D4587B462637A2AA133DD3C9E4948A437FFC23D4F0D3F5950F0F004C83381755`. Los JSON guardan estados, conteos, hashes y booleanos; escaneo: 0 correos literales, 0 UUIDs y 0 caracteres de control. No se ejecutó SQL, DML, fixture, Load, Reset o Verify ni hubo cambios de datos.

Este retest acredita sólo los 33 casos indicados en fix34. Los casos 09/10 conservan su dictamen separado de TEST-006-097; los FAIL/PARTIAL/BLOCKED históricos y gates T056 siguen independientes. No se declara QA global ni cierre de SPEC006 (QA_PASSED=NO, READY_TO_CLOSE=NO).

| Pendiente | Responsable | Estado | Siguiente paso |
|---|---|---|---|
| 33 Chat68 históricamente PASS | Tester | PASS focal por caso en fix34 | Coordinator concilia con TEST-006-097 y T073, sin elevar QA global por esta corrida. |
| Chat68 restante/T056/otros gates | Coordinator / Tester / PO según CURRENT_TASK | Abiertos o bloqueados por caso | Seguir la asignación vigente; no repetir 09/10 ni los casos excluidos. |

### TEST-006-100 — Retest Chat68 residual en fix34 — 2026-12-05 · America/Mexico_City

**Candidata y preflight independiente.** Ejecuté únicamente los casos 03, 21, 22, 27, 39, 50, 57 y 58 desde Edge aislado en Angular DEV (`localhost:4200`, `/api` hacia `127.0.0.1:15009`). El paquete local `SPEC006-Chat68-case09-10-fix34-20261206.tar.gz` se rehashó y coincide con SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`. La identidad de runtime se cotejó contra DEV_REPORT/runbook `Traer` que documenta source sin diferencias. `/login` y Swagger respondieron HTTP 200; login/logout QA dieron 200/200. No ejecuté SQL, DML, Load, Reset ni Verify; el perfil aislado se cerró y limpió.

| Caso | Dictamen fix34 | Evidencia cotejada |
|---|---|---|
| 03 | **PASS** | Respuesta visible; una referencia USER sintética; identidad esperada y valor email-only; ID opaco conservado; ficha e inserción email-only; seleccionar no envía; Foundry=0. |
| 21 | **PARTIAL** | Set textual esperado y filtro TURNNO visibles, Foundry=0; el JSON saneado sólo conserva cuatro refs totales y `itemCount=0`, no cardinalidad ROLE exacta. |
| 22 | **PARTIAL** | `ROLE_DESCRIPTION`, set textual y filtro TURNNO visibles, Foundry=0; no quedó evidencia suficiente de cardinalidad exacta ROLE (`itemCount=0`, refs por tipo no preservadas). |
| 27 | **FAIL** | Cinco referencias de compañía, pero la intención fue `COMPANY_APPLICATION` y no `COMPANY`; el cotejo no acreditó todos los pares código-etiqueta esperados para el listado global. Foundry=0. |
| 39 | **FAIL** | Misma discrepancia de enrutamiento: `COMPANY_APPLICATION` para listado general sin filtro; cotejo código-etiqueta incompleto. Foundry=0. |
| 50 | **PARTIAL** | Seis aplicaciones esperadas visibles; USER04 preservado; selección no envió una consulta adicional; Foundry=0. El runner no acreditó email-only porque su llamada al helper omitió el email esperado y dejó sin valor la comparación exacta; no atribuyo este resultado al producto ni lo promuevo a PASS. |
| 57 | **FAIL** | Dos identidades sintéticas esperadas, refs e inserciones email-only, IDs preservados, selección sin envío y Foundry=0. Las fichas USER visibles incluyeron contenido adicional al correo, incumpliendo Q-011. |
| 58 | **PASS** | Setup interactivo seleccionó App A y USER04 sin enviar; el seguimiento `Roles` conservó ambos filtros y devolvió un rol Admin; setup y consulta final con Foundry=0. |

En 21/22 la UI mostró el set textual esperado y el filtro TURNNO; Foundry=0. Sin embargo el agregado `itemCount` fue 0 y la evidencia saneada sólo conserva cuatro referencias totales, no su conteo por tipo. Se conservan PARTIAL porque no puedo acreditar cardinalidad ROLE exacta. En 27/39 el resultado numérico de cinco compañías no compensa el enrutamiento relacional incorrecto ni el expected código-etiqueta incompleto. 50 queda PARTIAL por instrumentación Tester insuficiente y no se repitió en esta asignación.

Evidencia saneada: ejecución `evidence/TESTER-Chat68-fix34-residual-20261205.json`; adjudicación `evidence/TESTER-Chat68-fix34-residual-adjudication-20261205.json`; runner `evidence/TESTER-Chat68-fix34-residual-20261205.mjs`. La ejecución/adjudicación conservan sólo IDs de caso, SHA, intent, conteos, estados, hashes y booleanos; escaneo: cero correos literales, cero UUID y cero preguntas/respuestas raw. Hashes exactos quedan en la tabla de cobertura. Snapshots previos: `evidence/snapshots/TEST_REPORT-before-TEST-006-100-20261205-2200.md` (SHA-256 `825DF983A7FA439034B493DB7F9A123C5540504B8E5E757C01080016A5615DD4`) y `evidence/snapshots/QA_COVERAGE-before-TEST-006-100-20261205-2200.md` (SHA-256 `975E5359159F2A73523D21B4B37F1FEA8F9A3258AA2228178088B3D6503E4CBD`).

| Pendiente | Responsable | Estado | Siguiente acción |
|---|---|---|---|
| Casos 27/39 | Coordinator → Developer | FAIL en fix34 | Corregir el enrutamiento de listado global de compañías para no usar la relación COMPANY_APPLICATION; verificar pares código-etiqueta en API DEV antes de QA focal. |
| Caso 57 | Coordinator → Developer | FAIL en fix34 | Corregir ficha de USER para cumplir Q-011 email-only en búsqueda APPLICATION_USER; conservar IDs y no-send; después retest focal Tester. |
| Caso 50 | Tester | PARTIAL en fix34 | Preparar una comprobación que compare email-only de tarjeta e inserción con el fixture sintético sin persistir correo; no repetir hasta que Coordinator habilite el retest. |
| Cierre SPEC006 | Coordinator | Abierto; `QA_PASSED=NO`, `READY_TO_CLOSE=NO` | Reconciliar casos y gates sólo sobre una candidata común; T056/casos51–52 y otros bloqueos permanecen según CURRENT_TASK. |

**Corrección del agregado TEST-006-100.** La adjudicación por caso suma 8 resultados: **2 PASS (03, 58), 3 FAIL (27, 39, 57), 3 PARTIAL (21, 22, 50), 0 BLOCKED**. El resumen JSON quedó alineado con las ocho filas; no cambió ningún dictamen individual.

**Comparadores preparados para futuras pruebas; no ejecutados.** Caso 21 registrará por separado `roleReferenceCount`, `knownRoleRefCount` y flags de labels ROLE, con mínimo de dos refs y filtro TURNNO. Caso 22 exigirá cuatro ROLE refs para ADMIN/KIOSK/SPEC006CHAT68QA_ADMIN/SysAdmin sin pedir que `answer` repita los labels. Caso 50 ahora pasa el email sintético esperado al helper y coteja tarjeta, caja e inserción email-only mediante booleanos; no persiste el correo. Runner actualizado SHA-256 `7886FA0FDFE4563215BEE8EB836F1941E0B2CB0632D3769546DD03F3E7137815`; snapshot del runner previo SHA-256 `DC1A3F4E30ACE0CFDB861E6487B317857795A6F02FD9B706B97C1A946B76F797`. Diff de cambios: `evidence/TESTER-Chat68-fix34-residual-runner-comparator-20261205.diff` (SHA-256 `0C57F834F854F0BF8F16716860456F6B0D3A44E655A87F6F643ED7DCAA3EEC6E`). No hubo consultas ni retest en esta actualización.

### TEST-006-101 — Retest focal Chat68 casos 27/39/57 en fix35 — 2026-12-06 · America/Mexico_City

**Preflight independiente y candidata.** Angular local se inició con el comando estándar `npm start -- --host 127.0.0.1 --proxy-config proxy.mantarraya-dev.json`; ese proxy dirige `/api/**` a `http://127.0.0.1:15009`. Angular `/login` y Swagger respondieron HTTP 200. El login y logout de la cuenta QA fueron HTTP 200 usando Edge headless con perfil temporal aislado; no se usó Chrome ni una sesión personal. El paquete local `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case27-39-57-fix35-20261206.tar.gz` se rehashó: `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`, coincidente con la candidata reportada por Developer. Tag reportado: `mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814c17a32d332`; manifest DEV: `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`.

| Caso | Expected | Observado en Angular DEV | Dictamen |
|---|---|---|---|
| 27 | Listado general de cinco compañías autorizadas, refs COMPANY con IDs opacos distintos, sin filtros relacionales y Foundry=0 | HTTP 200, intención COMPANY, cinco compañías y cinco refs tipadas; los cinco nombres esperados aparecen; IDs opacos distintos; respuesta visible coincide con `answer`; Foundry=0 | **PASS focal** |
| 39 | Misma operación global COMPANY con formulación equivalente, sin filtro relacional y Foundry=0 | HTTP 200, intención COMPANY, cinco compañías y cinco refs tipadas; los cinco nombres esperados aparecen; IDs opacos distintos; respuesta visible coincide con `answer`; Foundry=0 | **PASS focal** |
| 57 | Aplicación sintética App A → USER01 y USER04; referencias/fichas/inserciones email-only, IDs preservados, selección sin enviar, answer íntegra y Foundry=0 | HTTP 200, APPLICATION_USER, dos usuarios sintéticos exactos, refs email-only y IDs opacos distintos; ambas fichas e inserciones contienen sólo el correo esperado; IDs preservados; seleccionar ambos no envía ni crea requests adicionales; Foundry=0. La comparación normalizada de `answer` contra la respuesta visible dio falso | **FAIL focal** por `fullAnswerRenderedUnchanged=false`; los otros criterios del caso pasan |

Runner aislado: `evidence/TESTER-Chat68-fix35-cases27-39-57-20261206.mjs`, SHA-256 `73BA238BA32178F10E2CDD974DBD464E2A77BEE74D6A991F1F9DC8F142FA53F8`. Evidencia saneada: `evidence/TESTER-Chat68-fix35-cases27-39-57-20261206.json`, SHA-256 `D7DFB48F0C551D971E2C3617C1A0E3282DDDA4B0E2CC7AFA607DA865D10E9389`. La evidencia contiene conteos, booleanos, códigos e HMAC efímeros, no guarda textos de respuesta, correos, IDs ni credenciales; el escaneo no encontró correos, UUIDs, tokens ni secretos. El arnés no ejecutó SQL ni procedimientos, DML, fixture, Load, Reset o Verify; no se modificaron datos.

El PASS de 27/39 se limita a fix35; el FAIL focal 57 no reabre dictámenes de otras candidatas. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no se traslada evidencia de T072/T073 de fix34.

### TEST-006-102 — Retest focal Chat68 casos 21/22/50 en fix35 — 2026-12-06 · America/Mexico_City

**Preflight y candidata.** Se revalidó el paquete fix35 local (`60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`), Swagger respondió HTTP 200 y Angular se ejecutó por el proxy estándar `/api/**` → `http://127.0.0.1:15009`. Login y logout QA respondieron HTTP 200 en una sesión Edge aislada. No se usó Chrome personal. Tag reportado `mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814c17a32d332`; manifest DEV `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`.

| Caso | Expected | Observado en Angular DEV | Dictamen |
|---|---|---|---|
| 21 | Catálogo TURNNO y al menos dos roles/referencias `ROL-APLICACION` aprobados; Foundry=0 | HTTP 200, ROLE_DESCRIPTION, TURNNO visible, cuatro refs ROLE y Foundry=0. La comparación de etiquetas no reconoció ninguno de los roles aprobados (`knownRoleRefCount=0`), por lo que no puedo acreditar dos referencias correctas | **PARTIAL**; conteo y filtro pasan, etiquetas de refs no acreditadas |
| 22 | Los cuatro roles aprobados para TURNNO por label/ref; sin exigir duplicación de `answer`; Foundry=0 | HTTP 200, ROLE_DESCRIPTION, cuatro refs ROLE, cuatro nombres esperados visibles, TURNNO visible y Foundry=0. El comparador no pudo asociar los labels de las cuatro refs (`roleLabelFlags=false`), así que no se acredita el set exacto de referencias | **PARTIAL** |
| 50 | Con usuario seleccionado, seis aplicaciones; ficha e inserción email-only, selección sin envío y Foundry=0 | El setup de selección no generó request; la consulta posterior respondió HTTP 200 con `clarify`, Foundry=1 y cero resultados de aplicaciones; los demás checks dependientes de APPLICATION_USER no pasaron | **FAIL** funcional |

Runner aislado `evidence/TESTER-Chat68-fix35-cases21-22-50-20261206.mjs`, SHA-256 `FFA1103ECE927719F4E946C0900ACB55A163EE4BA2435314FD013F0AD63E5802`. Evidencia saneada `evidence/TESTER-Chat68-fix35-cases21-22-50-20261206.json`; adjudicación booleana `evidence/TESTER-Chat68-fix35-cases21-22-50-adjudication-20261206.json`. Los artefactos conservan conteos, flags/HMAC y estados, no correos ni UUID; no se consultó SQL/SP ni se ejecutaron fixtures, DML, Load, Reset o Verify, y no se modificaron datos. Resultados ligados a fix35 exclusivamente; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### TEST-006-103 — Re-adjudicación de caso57 fix35 sin nueva consulta — 2026-12-06 · America/Mexico_City

El diagnóstico de Development `evidence/DEV-Chat68-case57-fix35-render-diagnosis-20261206.json` (misma candidata fix35, regresión local 18/18 PASS) demuestra que el comparador anterior de TEST-006-101 cotejó `RagChatResponse.answer` con el `innerText` de toda la burbuja Angular, que incluye además las referencias seleccionables. Esa comparación no acredita pérdida del answer. La evidencia de Tester sí conserva PASS para dos refs USER, IDs distintos/preservados, referencias/fichas/inserciones email-only, no-send, cero requests adicionales y Foundry=0; no conserva un booleano de igualdad entre `answer` y el párrafo dedicado de respuesta ni su HMAC separado. Development informa que el componente asigna `response.answer` sin cambio al contenido del mensaje y representa los selectables en un bloque aparte, pero esto no sustituye la comprobación independiente en Angular.

**Dictamen revisado caso57: PARTIAL** (en lugar de FAIL); no se realizó otra consulta. Falta exactamente el booleano `apiAnswerMatchesDedicatedAnswerParagraph`, calculado en memoria comparando el campo API con el primer párrafo/bloque dedicado de respuesta y excluyendo referencias seleccionables. La respuesta cruda, correos, IDs y texto de UI no deben persistirse. Se requiere un retest focal único desde Angular para decidir PASS/FAIL del criterio de render, después del handoff de Coordinator. Evidencia de re-adjudicación `evidence/TESTER-Chat68-case57-fix35-post-render-adjudication-20261206.json`; los resultados 27/39 PASS focal y casos 21/22/50 de TEST-006-102 permanecen separados.

### TEST-006-104 — Caso57 fix35: answer contra párrafo dedicado — 2026-12-06 · America/Mexico_City

Se ejecutó una única consulta focal en Angular DEV, sobre la candidata fix35. Preflight: paquete SHA `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332` coincide; Swagger/Angular y login/logout QA HTTP 200; proxy Angular hacia Mantarraya DEV. En memoria se comparó `RagChatResponse.answer` exactamente con `textContent` del primer párrafo hijo de `.ai-assistant-message`, dedicado a `message.content`; el segundo párrafo que contiene los selectables quedó excluido. `apiAnswerMatchesDedicatedAnswerParagraph=true`.

| Criterio | Observado | Resultado |
|---|---|---|
| APPLICATION_USER; dos usuarios sintéticos esperados | HTTP 200; dos usuarios y dos refs USER | PASS |
| References email-only y IDs opacos distintos/preservados | True para ambas referencias | PASS |
| Answer API vs. primer párrafo dedicado | Igualdad booleana exacta `true`; respuesta visible | PASS |
| Fichas e inserciones email-only; click sin envío | Ambas opciones: email-only, IDs preservados, no-send; sin request extra | PASS |
| Foundry | 0 | PASS |

**Dictamen de Tester: PASS focal caso57 en fix35.** Esta re-adjudicación sustituye el PARTIAL de TEST-006-103 para este criterio y conserva intactos los dictámenes por SHA anteriores; no promueve T056 global ni QA del SPEC. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Runner `evidence/TESTER-Chat68-case57-answer-block-fix35-20261206.mjs`; ejecución saneada `evidence/TESTER-Chat68-case57-answer-block-fix35-20261206.json`; adjudicación `evidence/TESTER-Chat68-case57-fix35-answer-block-adjudication-20261206.json`. Los tres archivos guardan sólo metadatos, conteos, hashes y booleanos; no persisten respuesta, emails, IDs, tokens ni credenciales. No se ejecutó SQL/SP, DML, fixture, Load, Reset o Verify.

### TEST-006-105 — Re-adjudicación semántica de casos21/22 fix35 sin consulta — 2026-12-06 · America/Mexico_City

Revisé la evidencia Angular existente contra Q-007/CT-006-32 y los labels `ROL-APLICACION` (por ejemplo, `ADMIN-TURNNO`). Corregir la semántica evita exigir que el campo API `answer` repita los labels; tampoco se debe exigir que los nombres de rol aparezcan sin sufijo de aplicación. CT-006-32 para caso21 requiere TURNNO, al menos dos refs de rol aprobadas y filtro preservado. Caso22 requiere el set de cuatro roles aprobados cotejado por nombre/label y aplicación TURNNO; no se exige duplicación de los nombres en `answer`.

La ejecución fix35 conserva conteos e indicadores sanitizados, pero no conserva los valores de labels/codes por referencia. Para caso21 sí hay HTTP200, `ROLE_DESCRIPTION`, cuatro ROLE refs, TURNNO visible y Foundry=0; el flag `knownRoleRefCount` es 0 porque el comparador anterior no acreditó los pares semánticos. Para caso22 hay HTTP200, cuatro ROLE refs, cuatro nombres esperados visibles, TURNNO visible y Foundry=0, pero faltan los labels ligados a cada ref y las flags semánticas son falsas. Por ello **ambos casos permanecen PARTIAL**: el material no permite reevaluar el comparador sin inferir valores que ya no están en la evidencia. El PASS de caso22 en fix29 no se traslada a fix35.

**Retest mínimo propuesto; no ejecutado:** caso21, una consulta Angular y sólo el booleano/conteo `atLeastTwoApprovedRoleApplicationRefs` junto a `turnnoFilterVisible` y Foundry=0. Caso22, una consulta Angular y el booleano `expectedFourRoleApplicationLabelsOnTypedRefs` junto a `turnnoFilterVisible` y Foundry=0. Los comparadores deben aceptar labels con sufijo/relación de aplicación (`ROL-APLICACION`) sin exigir duplicación en `answer`; evidencia no debe persistir texto, nombres/códigos crudos, PII ni IDs. Adjudicación `evidence/TESTER-Chat68-cases21-22-fix35-semantic-readjudication-20261206.json`; no se ejecutó ninguna consulta nueva.

### TEST-006-106 — Chat68 casos21/22/50 fix35 — 2026-12-06 · America/Mexico_City

**Candidata y preflight.** Paquete re-hasheado por Tester: `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; tag `mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814c17a32d332`; manifest informado por Development `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. Angular `/login`, ruta chat y Swagger HTTP 200; login/logout QA HTTP 200 en Edge aislado. Proxy `/api/**` → `127.0.0.1:15009`. Angular se cerró al terminar.

| Caso | Expected | Observado en fix35 | Dictamen |
|---|---|---|---|
| 21 | Catálogo de roles TURNNO, mínimo dos refs ROLE `ROL-APLICACION` aprobadas, filtro TURNNO, Foundry=0 | HTTP 200; `ROLE_DESCRIPTION`; cuatro refs ROLE; los cuatro códigos aprobados (ADMIN, KIOSK, SPEC006CHAT68QA_ADMIN, SYSADMIN) asociados en memoria a TURNNO; filtro visible; Foundry=0 | **PASS focal** |
| 22 | Cuatro refs ROLE con los cuatro roles aprobados para TURNNO; no exige duplicar labels en `answer`; Foundry=0 | HTTP 200; `ROLE_DESCRIPTION`; cuatro refs; las cuatro flags semánticas rol-aplicación/TURNNO true; filtro visible; Foundry=0 | **PASS focal** |
| 50 | Setup aprobado por alias y selección USER04; draft exacto; seis aplicaciones esperadas; ficha/inserción email-only; selección no envía; conversationId; Foundry=0 | La referencia USER apareció; ficha/caja/inserción email-only; draft exacto; selección sin request; conversationId presente; una consulta final HTTP 200 `APPLICATION_USER`; seis aplicaciones y los seis nombres esperados; aplicación huérfana ausente; Foundry=0 | **PASS focal** |

Los comparadores 21/22 cotejaron las labels en memoria y guardaron sólo conteos/flags. En caso50, un intento inicial de lookup por email no encontró ficha y, por guarda, no envió la consulta final; después se utilizó el setup canónico por alias documentado. Sólo tras encontrar USER04 y validar email-only/draft/no-send se envió una vez la pregunta de matriz. No se guardaron texto de respuesta, draft, correos ni IDs, sólo conteos, booleanos y HMAC. Sin SQL/SP, DML, fixtures, Load, Reset o Verify.

**Enmienda del comparator Tester, no defecto de producto.** La corrida cruda de caso50 dejó `exactMatch=false` aun cuando todas las flags funcionales persistidas fueron true: el predicado excluía campos diagnósticos como falsos en vez de ignorarlos y el registro carecía de `transportResult`. El runner corregido invierte ese predicado y registra transporte. La adjudicación usa las flags originales y no repitió la consulta; por tanto caso50 queda PASS focal, no FAIL del producto.

Runner corregido `evidence/TESTER-Chat68-fix35-cases21-22-50-semantic-20261206.mjs`, SHA-256 `EF7F6865C43BE5C8E0FF5A6E87D495A113BE17A7284A8B0A44EC93CC7B6E7A61`. Evidencia 21/22 y lookup previo: `evidence/TESTER-Chat68-fix35-cases21-22-50-semantic-20261206.json`, SHA-256 `54D51BA1A937016C16FA1FE19B81C72C54C9D57D84D2736C31410F86382098E7`. Evidencia del flujo canónico caso50: `evidence/TESTER-Chat68-case50-fix35-approved-flow-20261206.json`, SHA-256 `BE444B032DE512165A155050C7919E82A60D4732D3BFE312C93A24E3745AE2C9`. Adjudicación final `evidence/TESTER-Chat68-cases21-22-50-fix35-adjudication-20261206.json`, SHA-256 `73E95E14B9951E5B988A8059B76740075A78D94C697AEF3B25D143DC2EEAF014`; escaneo: cero correos y cero UUID. Los dictámenes aplican sólo a fix35; T072/T073 de fix34 no se trasladan. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-107 — Q023/T073 independiente Angular fix35 — 2026-12-06 · America/Mexico_City

**Candidata y preflight.** Tester re-hasheó el paquete fix35: `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; manifest de Development `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. Swagger, login/chat/logout Angular autenticados HTTP 200; ruta protegida anónima 401. Se completó el set Q023-01..30 × dos formulaciones desde Angular DEV: 60 consultas secuenciales, todas HTTP 200, Foundry=0 y 30/30 pares equivalentes. Se ejecutaron 14 consultas focales adicionales sólo para cerrar mediciones incompletas de cinco casos; no se repitió la suite global.

**Adjudicación final por caso, fix35.** La corrida original quedó preservada. Su agregador marcó falsamente `appGrouping=false` cuando no se esperaba grupo (expectedGroupCount=null), y para 15/17 el interceptor trataba `RagPresentationGroup.Items` string como objeto; además, 07/11/19 comparaban `answer` con toda la burbuja. Se corrigieron únicamente los comparadores Tester y se hicieron observaciones focales: 07/11/19 compararon `answer` en memoria con el primer párrafo dedicado; 15/17 compararon cada grupo, sus `items` string y la etiqueta App A/B con el DOM renderizado, manteniendo la asociación etiqueta→hijo. Sólo se guardaron booleanos, conteos y HMAC, sin texto, PII ni IDs.

| Casos | Dictamen fix35 | Evidencia focal cerrada |
|---|---|---|
| 01–06, 08–10, 12–14, 16, 18, 20–30 | PASS (25) | Resultado de la matriz inicial, adjudicado ignorando el falso negativo de agrupación no aplicable. |
| 07, 11, 19 | PASS (3) | Para ambas formulaciones por caso: `answerMatchesDedicatedParagraph=true`; referencias USER/email-only, filtros y Foundry=0 preservados. |
| 15, 17 | PASS (2) | Para ambas formulaciones: dos grupos; App A y App B visibles, cada uno con su hijo esperado visible en el segmento DOM correspondiente; Foundry=0 y pares equivalentes. |

**Dictamen de Tester: T073 PASS 60/60 sobre fix35.** Los 14 llamados focales suplementarios cerraron sólo las cinco mediciones incompletas y no cambian los 60 miembros de la matriz. No se ejecutaron SQL/SP, DML, fixtures, Load, Reset o Verify; no se cambió producto ni Foundry. T072 y T073 históricos de fix34 no se reutilizan. T073 no implica QA global ni cierre de SPEC006: `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Evidencia cruda 60 formulaciones `evidence/TESTER-Q023-T073-fullset-Angular-fix35-20261206.json`, SHA `B2725A01AB9323A1977D22ED2299BC3A0D8BDC9B4CB6C45F3FC14BC9BD35FD8A`; adjudicación previa cruda-preservada `evidence/TESTER-Q023-T073-fix35-adjudication-20261206.json`, SHA `C0D1EBE7A85F77C1B81BB72D09CE8127D15C0A26F916764B93CF989EA6798DF4`. Evidencia focal `evidence/TESTER-Q023-T073-fix35-targeted-gaps-20261206.json`, SHA `C2B7536525E74BF8FE443E0FAD69B48766DC7C3D2A9F0DE434698E595FE692FF`; retest de grupos `evidence/TESTER-Q023-T073-fix35-group-render-retarget-20261206.json`, SHA `8E98035099AF3D391587C19094C48394EE6F3EEDF4BD71EDC3FA651BBCBB74B7`; dictamen final `evidence/TESTER-Q023-T073-fix35-final-adjudication-20261206.json`, SHA `732B1DDB71A584ECB0DCEFCC2D2365AD3913A7DF7C883B8A3FC1A0CDE30EDAA0`. Runner focal SHA `76579C25F2960FFEB65F00A37438869B93987BE8C1118B6B2F3D116FDEC93462`.

### TEST-006-108 — Retest focal Chat68 casos 09 y 10 en fix35 — 2026-12-06 · America/Mexico_City

**Candidata y preflight Tester.** Rehasheé el paquete fix35 `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case27-39-57-fix35-20261206.tar.gz`: SHA-256 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`, igual al esperado. Manifest de Development: `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. DEV_REPORT atribuye ese tag/runtime a fix35; el navegador no expone por sí solo el digest de imagen. Angular inició con el comando estándar y proxy `/api` → `127.0.0.1:15009`; login/chat/logout HTTP 200 y perfil Edge aislado limpio. No se ejecutaron operaciones SQL/fixture/Load/Reset/Verify/DML.

**Ejecución y dictamen por caso.** Cada formulación se ejecutó en una conversación limpia separada. Caso 09 («¿Qué aplicaciones tiene acceso Homonimo?») y caso 10 («¿A qué aplicaciones tiene acceso Homonimo?»): HTTP 200, `intent=clarify`, aclaración visible con las dos cuentas sintéticas esperadas; ambas referencias USER tuvieron IDs opacos distintos, fueron seleccionables con tipo e ID preservados, fichas e inserciones email-only. Se seleccionó cada opción por separado; ningún clic generó otra petición y Foundry=0 en ambas consultas. **PASS focal** para caso 09 y **PASS focal** para caso 10, sólo en fix35.

| Caso | SHA de candidata | Dictamen |
|---|---|---|
| 09 | `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332` | **PASS focal** |
| 10 | `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332` | **PASS focal** |

Evidencia: preflight `evidence/TESTER-Chat68-cases09-10-fix35-preflight-20261206.json` SHA-256 `811AC7A6B5F8CDB6E24C00E88F73B4089FAB88947E814E61A88FC33D0EBFAE42`; ejecución saneada `evidence/TESTER-Chat68-cases09-10-fix35-20261206.json` SHA-256 `A0DF85F468F1F7298A2BB549F021F695060A566FF2C7805DA94EC6A732B80276`; adjudicación `evidence/TESTER-Chat68-cases09-10-fix35-adjudication-20261206.json` SHA-256 `1F0A4F8085D567500CE341A221D6EC3F38CEEBFD139F95256599F0FB4100E7CF`; runner `evidence/TESTER-Chat68-cases09-10-fix35-20261206.mjs` SHA-256 `C1DD6EC814238389A39E37DE8CCEEEF96343AAE2E5775C8AA1D4CA30D7380CB7`. Los JSON conservan sólo hashes/HMAC, conteos y booleanos: escaneo confirmó cero correos literales y cero UUID. Los dictámenes históricos fix34 se preservan y no se suman a QA global; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.
### TEST-006-109 — Retest focal Chat68 casos 11–14, 36–38 y 47 en fix35 — 2026-12-06 · America/Mexico_City

**Candidata y preflight propio.** Rehasheé el paquete fix35 `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case27-39-57-fix35-20261206.tar.gz`: SHA esperado y observado `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; manifest de Development `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. DEV_REPORT atribuye el tag/runtime a fix35; el digest OCI activo no se expone desde la respuesta Angular. Proxy `/api` → `127.0.0.1:15009`; `/login` 200, ruta protegida anónima 401, Swagger/chat disponibles, login/logout QA 200/200 en Edge aislado. Angular se detuvo tras la sesión. No se ejecutó SQL, DML, Load, Reset, Verify ni se modificó fixture.

**Dictamen por caso y formulación.** Se ejecutaron 15 solicitudes Angular: los siete pares de formulaciones de TEST-006-060 (11, 12, 13, 14, 36, 37 y 38) y una consulta sintética para 47. Los casos 11, 12 y 13 PASS en ambas formulaciones; 36, 37 y 38 PASS en ambas. Los listados generales devolvieron cinco refs ROLE sintéticas con IDs opacos distintos y cobertura de App A, App B, ELFARO, REVANNCHA y TURNNO, sin HINEBA; Foundry=0. Casos 12/13 devolvieron el rol sintético único de ELFARO con filtro preservado y Foundry=0.

| Caso | Formulación | Resultado en fix35 | Dictamen |
|---|---:|---|---|
| 11 | 1 y 2 | Ambas consultas `ROLE_USER`, cinco refs ROLE sintéticas, cobertura por aplicación esperada, filtro sin extra, IDs distintos; Foundry=0; par equivalente | **PASS / PASS** |
| 12 | 1 y 2 | Ambas consultas `ROLE_USER`, un rol sintético de ELFARO, filtro preservado, ID opaco; Foundry=0; par equivalente | **PASS / PASS** |
| 13 | 1 y 2 | Igual operación y salida de 12, con la forma prefijada; Foundry=0; par equivalente | **PASS / PASS** |
| 14 | 1 | Un rol sintético de REVANNCHA, contenido/filtro correctos, Foundry=0 | **PASS** |
| 14 | 2 | HTTP 200, pero `clarify`, sin referencia ROLE; Foundry=1 frente al expected determinista 0; no equivale a la formulación 1 | **FAIL** |
| 36 | 1 y 2 | Cinco refs ROLE, aplicaciones esperadas sin HINEBA, IDs distintos; Foundry=0; par equivalente | **PASS / PASS** |
| 37 | 1 y 2 | Mismo listado general autorizado; Foundry=0; par equivalente | **PASS / PASS** |
| 38 | 1 y 2 | Mismo listado general autorizado; Foundry=0; par equivalente | **PASS / PASS** |
| 47 | 1 | HTTP 200, `SCREEN_ROLE`, pantalla TURNNO esperada visible y Foundry=0; sólo apareció ref SCREEN, faltó la ref ROLE estructurada requerida por TEST-006-060 | **FAIL** |

Resultado del bloque: **12 formulaciones PASS, 3 FAIL** (segunda formulación de 14 y el único envío de 47). Caso14 demuestra diferencia funcional entre las dos formas; caso47 conserva el contenido visible, pero no cumple la referencia estructurada completa esperada. Se preservan separados los resultados fix20/fix34 y no se eleva QA global ni se cierra SPEC006 (`QA_PASSED=NO`, `READY_TO_CLOSE=NO`).

Evidencia preflight `evidence/TESTER-Chat68-cases11-14-36-38-47-fix35-preflight-20261206.json`, SHA-256 `C5126710DA3A5953283E8FEBB28225810EDC603CCAA8B87311B53D46A8E863D2`; ejecución saneada `evidence/TESTER-Chat68-cases11-14-36-38-47-fix35-20261206.json`, SHA-256 `A937D5B14A914C4DAF61A5A4A0EE7E90A8B8489BB5CE6F29098B4B43B2EDF164`; adjudicación `evidence/TESTER-Chat68-cases11-14-36-38-47-fix35-20261206-adjudication-20261206.json`, SHA-256 `7E52A63A0A89EF45C3628C5BF7BE4913DDCF7EECE8FA2F1B0743E28E515CB959`; runner `evidence/TESTER-Chat68-cases11-14-36-38-47-fix35-20261206.mjs`, SHA-256 `A87AE1EF0C617C422828C2C7478B6F5B5CB1DD94F67A37BFB9ED0CB34857DA74`. Artefactos conservan hashes/HMAC, conteos y flags booleanos; escaneo de la ejecución: cero correos literales y cero UUID.

#### Addendum offline a TEST-006-109 — separación del dictamen individual y del par 14

No reejecuté Angular ni modifiqué el JSON crudo ni la adjudicación original. La ejecución conserva **15 solicitudes** y el resultado raw sigue registrando 12 PASS/3 FAIL porque el runner propagó la falta de equivalencia del par 14 a ambas formulaciones. La revisión de las señales individuales permite separar el contenido de la equivalencia:

| Resultado | Dictamen individual | Estado del par |
|---|---|---|
| Caso 14, formulación 1 | **PASS focal**: HTTP 200, `ROLE_USER`, un rol estructurado de REVANNCHA, contenido esperado visible y Foundry=0. | |
| Caso 14, formulación 2 | **FAIL**: HTTP 200 `clarify`, sin ref ROLE y Foundry=1 frente al expected determinista. | |
| Equivalencia 14 F1/F2 | | **FAIL / no equivalente**: difieren resultado, refs y contador Foundry. |
| Caso 47, formulación 1 | **FAIL**: pantalla TURNNO visible y Foundry=0; no se observó la ref ROLE estructurada exigida por el expected. | |

Por tanto, el conteo correcto por formulación individual es **13 PASS y 2 FAIL de 15**; el estado de pares es **6 pares equivalentes PASS**, **par 14 FAIL** y **caso 47 FAIL** como consulta individual. El total de ejecuciones permanece 15. No se cambian las señales ni el resultado del runner original: esta es una adjudicación suplementaria sin consultas nuevas. Evidencia: `evidence/TESTER-Chat68-case14-fix35-adjudication-addendum-20261206.json`, SHA-256 `7152933D995259CBB9E4CE30731E10C47F3C686B2F71D1A2039B1B55C3AD4AAD`; referencia inmutable al raw SHA `A937D5B14A914C4DAF61A5A4A0EE7E90A8B8489BB5CE6F29098B4B43B2EDF164` y a la adjudicación original SHA `7E52A63A0A89EF45C3628C5BF7BE4913DDCF7EECE8FA2F1B0743E28E515CB959`. Sin cambios de producto/datos ni SQL.

### TEST-006-110 — Preflight bloqueado para retest de casos 14 y 47 en fix36 — 2026-12-06 · America/Mexico_City

**Candidata revisada.** Recalculé SHA-256 del paquete `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case14-fix36-20261206.tar.gz`: `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`, coincide con la candidata asignada. Revisé el smoke API run02 y la evidencia de regresiones de Development, que reportan fix36 y el manifest DEV `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`; no pude observar la identidad runtime desde Angular.

**Estado de QA.** Angular compiló y arrancó con el proxy estándar `proxy.mantarraya-dev.json`, pero Tester no pudo completar su preflight desde una sesión aislada. CUA sólo expuso Chrome con perfil `vladimir`; Edge e IAB no estaban disponibles. No usé el perfil personal para login ni consultas. La pestaña temporal abierta antes de iniciar Angular mostró `ERR_CONNECTION_REFUSED` y se cerró; tras el intento detuve Angular y confirmé 4200 cerrado; el túnel API 15009 continuaba escuchando.

| Caso | Formulaciones previstas | Dictamen fix36 | Consultas ejecutadas | Motivo |
|---|---:|---|---:|---|
| 14 | F1 y F2 | **BLOCKED** | 0 | Falta una sesión de navegador QA aislada para verificar el flujo Angular y el par equivalente. |
| 47 | F1 | **BLOCKED** | 0 | Falta sesión QA aislada para cotejar en Angular ROLE en `selectableContent.groups[].heading` y SCREEN en `groups[].items`. |

**Desbloqueo mínimo:** habilitar Edge/QA aislado en CUA o proporcionar una sesión de navegador dedicada ya disponible; después Tester repite el preflight propio y ejecuta únicamente 14 y 47. Evidencia saneada `evidence/TESTER-Chat68-cases14-47-fix36-preflight-blocked-20261206.json`. No se inició sesión ni se enviaron consultas; no hubo SQL/DML/Load/Reset/Verify ni cambios de fixture/producto. Los dictámenes de fix35 y los PASS históricos T072/T073 no se trasladan a fix36. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

#### Addendum de reanudación TEST-006-110 — comprobación de IAB aislado

Coordinator informó que IAB ya mostraba Angular DEV autenticado, pero en el entorno CUA de Tester la lista vigente expuso únicamente Chrome con el perfil `vladimir`; la búsqueda del tab URL bajo el proveedor `iab` respondió `Browser is not available: iab`. No abrí ni usé la pestaña de Chrome, no confirmé identidad QA/aislamiento, y no envié consultas. Los casos 14 F1/F2 y 47 continúan **BLOCKED**; la ejecución funcional sigue en cero. Se requiere exponer el tab IAB aislado a esta sesión CUA con identidad QA verificable y después ejecutar solo esos casos. Evidencia de esta reanudación `evidence/TESTER-Chat68-case14-47-fix36-iab-resumption-20261206.json`.

### TEST-006-111 — Chat68 casos 14 y 47 — fix36 — 2026-12-06

**Candidata y preflight Tester.** Recalculé SHA-256 del paquete `D:\Proyectos\API_dev\staging\SPEC006-Chat68-case14-fix36-20261206.tar.gz`: `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`, coincidente. Manifest de DEV reportado: `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. Angular respondió por proxy `localhost:4200/api` hacia `/api/RAG-MarVirtual/chat`; las tres consultas objetivo devolvieron HTTP 200. La identidad de runtime se asocia al tag/manifest de fix36 informado por Development; el navegador no expone por sí solo el digest OCI.

**Dictamen focal por caso.** Caso 14: F1 imperativa y F2 interrogativa conservaron intención `ROLE_USER`, el filtro de aplicación REVANNCHA y el usuario sintético; cada una mostró una referencia ROLE y el mismo rol esperado. DevTools mostró `X-Faro-Agent-Calls: 0` en ambas. F1 tuvo una ejecución visual inicial sin contador y una repetición de medición para capturar el encabezado; la repetición quedó registrada explícitamente y fue la evidencia usada para Foundry=0. F2 no se repitió. **PASS focal** para ambas formulaciones y para su equivalencia.

Caso 47: respuesta visible `SCREEN_ROLE`, con una referencia ROLE seleccionable y una SCREEN seleccionable. La respuesta HTTP inspeccionada transitoriamente en DevTools confirmó ROLE bajo `selectableContent.groups[].heading` y SCREEN bajo `selectableContent.groups[].items`; ambos IDs eran opacos, distintos y preservados. `X-Faro-Agent-Calls: 0`. **PASS focal**.

| Caso/formulación | HTTP | Evidencia funcional | Foundry | Dictamen fix36 |
|---|---:|---|---:|---|
| 14 F1 | 200 | ROLE_USER; filtros sintéticos/application conservados; 1 ROLE ref; mismo resultado esperado | 0 | PASS focal |
| 14 F2 | 200 | ROLE_USER; filtros conservados; 1 ROLE ref; resultado equivalente a F1 | 0 | PASS focal |
| 47 F1 | 200 | ROLE en `groups[].heading`; SCREEN en `groups[].items`; referencias visibles con IDs opacos distintos | 0 | PASS focal |

La evidencia persistida contiene sólo estados, conteos y booleanos; no conserva correos, respuestas, IDs ni tokens. Se borró el registro temporal de Network después de cotejar headers/JSON. Sin SQL, DML, Load/Reset, Verify o cambios de fixture/producto. Este addendum reemplaza el bloqueo operativo anterior de los casos 14/47 únicamente; mantiene intactos los dictámenes históricos de otras candidatas. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

Evidencia saneada: `evidence/TESTER-Chat68-cases14-47-fix36-adjudication-20261206.json`.

### TEST-006-112 — Q023/T073 matriz Angular completa en fix36 — 2026-12-06 · America/Mexico_City

**Candidata y preflight independiente.** Paquete `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case14-fix36-20261206.tar.gz`: SHA-256 esperado y observado `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`. Manifest de despliegue informado por Development: `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`; tag activo DEV `mantarraya-dev:rel-ad8386eaa2505a8b1bec770e61ccb8cf58602a623ae3fe3abc4d00e1288473de`. Preflight propio PASS: puerto API DEV 15009 disponible, Angular `/login` 200, ruta protegida anónima 401, Swagger/chat route 200/presente; login y logout QA desde Edge aislado 200/200. No se inspeccionó Chrome personal. El runner no persiste credenciales ni tokens.

**Dictamen.** Se ejecutaron 60 envíos secuenciales desde Angular (Q023-01..30 × dos formulaciones aprobadas). Al revisar el raw se detectó que el comparador heredado marcó falsos FAIL: exigía `groupCount` cuando el caso no especifica agrupación y comparaba `answer` contra toda la burbuja, incluyendo referencias, en Q023-07/11/19; además su extractor no leía `group.items[]` string ni cotejaba los grupos visibles de Q023-15/17. Se conserva el JSON inicial inmutable (22 PASS/38 FAIL de arnés), y se hicieron sólo 10 envíos suplementarios focales —las dos formas de 07/11/15/17/19— para obtener los booleanos de párrafo dedicado y grupo/elemento visible. La adjudicación separada corrige únicamente el comparator; no se deduce defecto de producto de esos FAIL iniciales.

Resultado final por candidata: **T073 PASS 60/60 formulaciones; 30/30 pares equivalentes; Foundry=0 en 60/60**. Las 19 relaciones conservaron intención/dirección, filtros expresos, tipos/referencias y miembros/cardinalidad esperados; para Q023-15/17 se verificaron los dos grupos de aplicación y su hijo esperado en Angular; para 07/11/19 el `answer` API coincide con el párrafo dedicado, separado de los selectables, y las referencias USER cumplen expected email-only; Q023-20..30 presentaron la explicación/límite esperado sin referencias, grupos o resultados relacionales. La evidencia por formulación enumera operación/dirección/filtros, tipo/conteo, expected, Foundry y equivalencia; no contiene correos ni UUID. HTTP 200 no se usó como criterio único.

| Q023 | Formulación 1 | Formulación 2 | Par | Evidencia principal |
|---|---|---|---|---|
| 01 | PASS | PASS | Equivalente | Relación COMPANY→APPLICATION; 2 miembros esperados; Foundry=0 |
| 02 | PASS | PASS | Equivalente | APPLICATION→COMPANY; 2 miembros; Foundry=0 |
| 03 | PASS | PASS | Equivalente | APPLICATION→SCREEN; conteo/miembro expected; Foundry=0 |
| 04 | PASS | PASS | Equivalente | SCREEN→APPLICATION; conteo/miembro expected; Foundry=0 |
| 05 | PASS | PASS | Equivalente | APPLICATION→ROLE; conteo/miembro expected; Foundry=0 |
| 06 | PASS | PASS | Equivalente | ROLE→APPLICATION, filtros explícitos; Foundry=0 |
| 07 | PASS | PASS | Equivalente | APPLICATION→USER; 2 refs USER email-only; answer/párrafo dedicado coincide; Foundry=0 |
| 08 | PASS | PASS | Equivalente | USER→APPLICATION; seis aplicaciones autorizadas; Foundry=0 |
| 09 | PASS | PASS | Equivalente | SCREEN→ROLE; tipo/conteo/miembro expected; Foundry=0 |
| 10 | PASS | PASS | Equivalente | ROLE→SCREEN; tipo/conteo/miembro expected; Foundry=0 |
| 11 | PASS | PASS | Equivalente | ROLE→USER; ref email-only; answer/párrafo dedicado coincide; Foundry=0 |
| 12 | PASS | PASS | Equivalente | USER→ROLE, filtros; tipo/conteo expected; Foundry=0 |
| 13 | PASS | PASS | Equivalente | USER→DEVICE; tipo/conteo expected; Foundry=0 |
| 14 | PASS | PASS | Equivalente | SCREEN→COMPANY por aplicación; filtros/tipo/conteo expected; Foundry=0 |
| 15 | PASS | PASS | Equivalente | Dos grupos App A/B y pantalla hija visible en cada uno; Foundry=0 |
| 16 | PASS | PASS | Equivalente | ROLE→COMPANY; filtros/tipo/conteo expected; Foundry=0 |
| 17 | PASS | PASS | Equivalente | Dos grupos App A/B y rol hijo visible en cada uno; Foundry=0 |
| 18 | PASS | PASS | Equivalente | USER→pantallas efectivamente visibles, usuario/app preservados; Foundry=0 |
| 19 | PASS | PASS | Equivalente | SCREEN→USER; ref email-only y answer/párrafo dedicado coincide; Foundry=0 |
| 20 | PASS | PASS | Equivalente | Explica límite de pertenencia USER↔COMPANY; sin referencias/grupos; Foundry=0 |
| 21 | PASS | PASS | Equivalente | Explica límite de membresía; sin consulta relacional; Foundry=0 |
| 22 | PASS | PASS | Equivalente | Explica límite COMPANY↔DEVICE; sin resultados; Foundry=0 |
| 23 | PASS | PASS | Equivalente | Explicación de límite en dirección inversa; Foundry=0 |
| 24 | PASS | PASS | Equivalente | Explica falta de identificador DEVICE→USER; Foundry=0 |
| 25 | PASS | PASS | Equivalente | Explica límite DEVICE↔APPLICATION; Foundry=0 |
| 26 | PASS | PASS | Equivalente | Explica dirección APPLICATION→DEVICE; Foundry=0 |
| 27 | PASS | PASS | Equivalente | Explica límite DEVICE↔SCREEN; Foundry=0 |
| 28 | PASS | PASS | Equivalente | Explica dirección SCREEN→DEVICE; Foundry=0 |
| 29 | PASS | PASS | Equivalente | Explica límite DEVICE↔ROLE; Foundry=0 |
| 30 | PASS | PASS | Equivalente | Explica dirección ROLE→DEVICE; Foundry=0 |

**Evidencia y límites.** Preflight `evidence/TESTER-Q023-T073-preflight-fix36-20261206.json` SHA `D8A841AFBA730E312771E771A2EEECBCCDBFB1768097DB6704F1615867D162B9`; matriz raw inmutable (60 envíos) `evidence/TESTER-Q023-T073-fullset-Angular-fix36-20261206.json` SHA `BF0DF1D050F21BCB5C13291CAE4C6BCBEEDAAFD77AB676F9BCCFBA3F5E0A905B`; suplemento (10 envíos focales) `evidence/TESTER-Q023-T073-targeted-render-gaps-fix36-20261206.json` SHA `ACFE48C5A0D8DF5EE0E4E102D2B3B06451E9B19D4EFB25DEA2FDEAF569540ABA`; adjudicación saneada por caso/formulación `evidence/TESTER-Q023-T073-fix36-adjudication-20261206.json` SHA `49EF163D4A2C0DC830B41DED3A7016CB23CADE57C5FACC7C4188572A84FC94AA`. Runner fullset SHA `6F913D817AC5B5057325BE3EBA05670D698203F1888AABEE72558DC182E50D34`; runner suplemento SHA `4B99C0F965BCB9BAA7440E2ACFBE0D3E632B4910BC2A5107472CDDC0B1C0AE7D`. Adjudicación reporta QA T073 PASS únicamente sobre fix36; no traslada dictámenes fix35 ni pasa QA global. No se ejecutó SQL/DML/Load/Reset/Verify ni se modificó fixture/producto. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Tester — TEST-006-113 — Chat68 casos con expected y precondición aprobados en fix36 — 2026-12-06 · America/Mexico_City

**Candidata y preflight independiente.** Rehash del paquete D:/Proyectos/API_dev/staging/SPEC006-Chat68-case14-fix36-20261206.tar.gz: AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE, coincide con la candidata; tag mantarraya-dev:rel-ad8386eaa2505a8b1bec770e61ccb8cf58602a623ae3fe3abc4d00e1288473de, manifest sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6. Angular 127.0.0.1:4200/login 200; Swagger DEV 200; POST anónimo vía proxy /api/RAG-MarVirtual/chat 401; login/logout QA 200/200. Angular se levantó con el comando estándar y se detuvo al finalizar; Edge usó perfil temporal aislado, retirado al cerrar. No se persistieron credenciales ni tokens.

**Ejecución secuencial.** Se ejecutaron una vez los 38 IDs aprobados por Coordinator: 03, 09–13, 15, 17, 21–22, 25–27, 34–41, 43–46, 48–50, 53–59, 61, 63–64. Cada caso recibió HTTP 200 y registró Foundry=0; las interacciones de setup/selección quedaron dentro de su caso y sus clics no generaron consultas adicionales cuando el expected así lo requiere. Dictamen saneado: 30 PASS, 1 FAIL, 5 PARTIAL y 2 BLOCKED.

| Caso | Dictamen fix36 | Resultado cotejado |
|---:|---|---|
| 03 | PARTIAL | Identidad/referencia USER sintética, tipo/ID, email-only, inserción, no-envío y Foundry=0 pasan. El comparador comparó answer con toda la burbuja y no con el párrafo dedicado; falta ese booleano. |
| 09 | PASS | Aclaración de homónimos; dos referencias USER esperadas, IDs distintos, fichas/inserciones email-only y Foundry=0. |
| 10 | PASS | Formulación equivalente, mismo conjunto de dos referencias USER y filtros; selección email-only/no-envío y Foundry=0. |
| 11 | PASS | ROLE_USER; conteo y agrupación esperados por aplicación; Foundry=0. |
| 12 | PASS | ROLE_USER con filtro ELFARO, roles esperados y Foundry=0. |
| 13 | PASS | Variante de 12 con los mismos roles/filtro; Foundry=0. |
| 15 | PASS | ROLE_USER con filtro TURNNO y set esperado; Foundry=0. |
| 17 | BLOCKED | El expected pide descripción del rol User en ELFARO, pero la fixture sintética aprobada no contiene ese rol. No se infiere el resultado sustituyéndolo por Admin. |
| 21 | PASS | ROLE_DESCRIPTION de TURNNO; cuatro referencias rol-aplicación aprobadas y filtro visible; Foundry=0. |
| 22 | PASS | Set de cuatro referencias rol-aplicación TURNNO aprobado; Foundry=0. |
| 25 | PASS | Teléfono sintético esperado sin incluir correo ni otros teléfonos; Foundry=0. |
| 26 | PASS | Correo sintético esperado sin incluir teléfono; Foundry=0. |
| 27 | PASS | Catálogo COMPANY general, cinco compañías aprobadas y referencias tipadas/IDs distintos, sin filtro oculto; Foundry=0. |
| 34 | PASS | ROLE_USER con filtro de rol/aplicación y usuario sintético esperado; Foundry=0. |
| 35 | PASS | ROLE_USER con filtro HINEBA, cardinalidad esperada y Foundry=0. |
| 36 | PASS | Roles del usuario sintético agrupados por aplicación; Foundry=0. |
| 37 | PASS | Variante de 36, mismo resultado por aplicación; Foundry=0. |
| 38 | PASS | Variante de 36, mismo resultado por aplicación; Foundry=0. |
| 39 | PASS | Catálogo COMPANY general por forma equivalente, mismas cinco compañías y referencias tipadas; Foundry=0. |
| 40 | PASS | COMPANY_APPLICATION; contexto compañía preservado, dos aplicaciones esperadas, selección sin request y Foundry=0. |
| 41 | PASS | COMPANY_APPLICATION inverso; aplicación/contexto preservado, dos compañías esperadas, selección sin request y Foundry=0. |
| 43 | PASS | APPLICATION_SCREEN; pantalla/contexto y aplicación esperada, selección sin request y Foundry=0. |
| 44 | PASS | SCREEN_ROLE; pantalla/filtro y rol esperado, selección sin request y Foundry=0. |
| 45 | PASS | SCREEN_ROLE; FARO_ADMIN y pantalla ELFARO esperados; Foundry=0. |
| 46 | PASS | SCREEN_ROLE con rol+aplicación, pantalla esperada y selección sin request; Foundry=0. |
| 48 | PASS | ROLE_USER con filtros de rol y App A, usuario sintético esperado y selección sin request; Foundry=0. |
| 49 | PASS | APPLICATION_USER App A; dos usuarios esperados, referencias/cajas email-only, IDs preservados, no-envío; Foundry=0. |
| 50 | PASS | APPLICATION_USER del USER04 sintético; seis aplicaciones esperadas, filtro/identidad, email-only, no-envío y Foundry=0. |
| 53 | PASS | Aclaración por homónimo con dos referencias USER esperadas; IDs distintos, email-only y Foundry=0. |
| 54 | PASS | Variante de 53; mismo comportamiento de aclaración y Foundry=0. |
| 55 | PARTIAL | Aclaración, dos referencias USER tipadas/IDs distintos, teclado y Foundry=0. El harness buscó los códigos USER01/USER02 aunque Q-011 requiere tarjetas email-only; no vinculó correo esperado con cada opción ni probó la inserción. |
| 56 | FAIL | USER_VISIBLE_SCREENS conserva usuario y filtro REVANNCHA, cardinalidad 1 y Foundry=0, pero el marcador/pantalla no coincide con el expected aprobado SPEC006CHAT68QA_SCREEN / título SPEC006CHAT68QA Screen REVANNCHA. |
| 57 | PARTIAL | Dos usuarios esperados, referencias/fichas/inserciones email-only, IDs preservados, selección sin envío y Foundry=0. El comparador midió toda la burbuja y no el párrafo dedicado de answer; no atribuyo pérdida del texto sin esa comparación. |
| 58 | BLOCKED | Setup no conservó la identidad USER sintética esperada en el borrador; la consulta final derivó SCREEN_ROLE, no ROLE_USER. Precondición inválida, sin atribución al producto. |
| 59 | PARTIAL | COMPANY_APPLICATION y dos elementos con Foundry=0; el JSON no coteja el set exacto esperado del contexto, así que no acredita la relación completa. |
| 61 | PARTIAL | COMPANY_APPLICATION y dos elementos con Foundry=0; falta cotejo exacto de los elementos devueltos por el seguimiento «Todas». |
| 63 | PASS | Follow-up de homónimos USER01 con correo-only e inserción verificada, filtro HINEBA preservado, cero filas esperadas y Foundry=0. |
| 64 | PASS | Follow-up homónimo USER02 con correo-only e inserción verificada, filtro HINEBA preservado, cero filas esperadas y Foundry=0. |

**Resumen por dictamen:** PASS: 09, 10, 11, 12, 13, 15, 21, 22, 25, 26, 27, 34, 35, 36, 37, 38, 39, 40, 41, 43, 44, 45, 46, 48, 49, 50, 53, 54, 63, 64. FAIL: 56. PARTIAL: 03, 55, 57, 59, 61. BLOCKED: 17, 58. No se ejecutaron SQL/SP, consultas SQL, DML, Load, Reset, Verify ni cambios de fixtures/producto. T056 y 51 siguen pausados por el PO; 52 depende de 51. Los PASS son sólo fix36 y no transfieren resultados de otras candidatas; QA_PASSED=NO, READY_TO_CLOSE=NO.

**Evidencia inmutable:** preflight evidence/TESTER-Chat68-fix36-approved-cases-preflight-20261206.json, SHA B1E24CA039FD7BCE01A484F8F042EFA95FC641BCFE02CFCCB5FC604D4E1E7BB8; ejecución saneada evidence/TESTER-Chat68-fix36-approved-cases-20261206.json, SHA 80BDEAD6DDF8063313E8AF37FF85C6444B55C5791F6F0DA8FDF854804B8467D3; adjudicación por caso evidence/TESTER-Chat68-fix36-approved-cases-adjudication-20261206.json, SHA C15F98EFB6836D5046FD8447DCEF762AC4F0C59D0691D783ADB867AE11B5D448; runner evidence/TESTER-Chat68-fix36-approved-cases-20261206.mjs, SHA 4878E46E2FC762839D6D0575916C21A42825D82B1CA6BA8866A85327A2D496AB. Raw runner y adjudicación conservan solo booleanos/conteos, hashes y metadatos sintéticos: no contienen correos, UUID, secretos ni respuestas/preguntas literales.

### Addendum TEST-006-114 — Re-adjudicación offline de PARTIAL en Chat68 fix36 — 2026-12-06

No se enviaron nuevas consultas. Revisé el JSON bruto de TEST-006-113 y los expected aprobados. Los cinco casos conservan PARTIAL; el raw permite confirmar subcriterios, pero no cierra los siguientes faltantes:

| Caso | Adjudicación del raw existente | Observación/booleano que falta | ¿Consulta focal necesaria? |
|---:|---|---|---|
| 03 | La identidad sintética USER, tipo/ID opacos, ficha/inserción email-only, selección sin envío y Foundry=0 están registrados como verdaderos. | `apiAnswerMatchesDedicatedAnswerParagraph`; el flag falso existente comparó answer con toda la burbuja, no con el párrafo dedicado. | Sí, una consulta focal; comparar en memoria y persistir solo booleano/HMAC. |
| 55 | Dos referencias USER tipadas, IDs distintos, teclado y Foundry=0. `noRawEmail=false` indica que las opciones muestran correo, coherente con Q-011. | Asociación exacta correo↔referencia y comprobación de ficha/inserción email-only/no-send. El runner buscó los códigos USER01/USER02, que Q-011 no muestra en la opción. | Sí, una consulta focal localizando opciones por correo esperado; persistir solo flags/conteos. |
| 57 | Dos usuarios esperados; referencias, fichas e inserciones email-only; IDs preservados, selecciones sin envío y Foundry=0. | `apiAnswerMatchesDedicatedAnswerParagraph`; `fullAnswerRenderedUnchanged=false` cotejó la burbuja completa. | Sí, una consulta focal comparando answer con el párrafo dedicado. |
| 59 | `COMPANY_APPLICATION`, 2 elementos, marcadores App A y App B, grupo y Foundry=0; el setup de compañía se seleccionó sin request adicional. | El raw no acredita que se ejecutara la forma de seguimiento aprobada, ni vincula el ID de la compañía seleccionada con el filtro final y las referencias APPLICATION del resultado. | Sí, una consulta focal con setup/prompt de seguimiento aprobado y flags de filtro/refs tipadas. |
| 61 | `COMPANY_APPLICATION`, 2 elementos, marcadores App A y App B, grupo y Foundry=0; el setup de compañía se seleccionó sin request adicional. | El raw no acredita la continuación aprobada «Todas» ni el ID/filtro de compañía y las referencias APPLICATION exactas. | Sí, una consulta focal con el contexto aprobado, «Todas» y flags de filtro/refs tipadas. |

La evidencia raw sigue inmutable; este addendum no cambia PASS/FAIL/PARTIAL/BLOCKED ni atribuye defectos al producto por señales ausentes. No se modificó la candidata ni se usó SQL, DML, Load, Reset, Verify o fixture. Fix36 permanece con 30 PASS, 1 FAIL (caso56), 5 PARTIAL (03/55/57/59/61) y 2 BLOCKED (17/58); QA global y cierre permanecen NO.

Evidencia de adjudicación offline: `evidence/TESTER-Chat68-fix36-partial-readjudication-20261206.json`, SHA-256 `6B1BEDB3CDFC0C1FFB8B1CE2148201641FB78696F81ED60FF64429FCA3E8C5B8`. Fuente inmutable: `evidence/TESTER-Chat68-fix36-approved-cases-20261206.json`, SHA-256 `80BDEAD6DDF8063313E8AF37FF85C6444B55C5791F6F0DA8FDF854804B8467D3`.

### TEST-006-118 — Adjudicación focal Chat68 fix36 — 2026-12-06 · America/Mexico_City

Candidata observada: fix36, paquete SHA-256 `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`, manifest `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. Preflight propio PASS: Angular login 200, Swagger 200, proxy anónimo 401 y QA login/logout 200; perfil Edge temporal aislado fue retirado. Se ejecutaron consultas sintéticas focales 03/55/57/59/61 y 56; no se usó SQL, DML, Load, Reset, Verify ni se modificó fixture/producto.

| Caso | Dictamen fix36 | Evidencia cotejada |
|---:|---|---|
| 03 | PARTIAL | `answer` coincide con el párrafo dedicado y Foundry=0. Las nuevas señales de selección de un runner focal propio contradicen la evidencia aceptada anterior; falta una observación confiable con el selector estándar para resolver esa discrepancia. |
| 55 | PARTIAL | La aclaración contiene dos referencias USER, los correos USER01/USER02 se asocian a IDs opacos distintos y Foundry=0. El runner focal marca tarjeta/inserción email-only e ID-preservation como falsos. El intento de confirmar con el selector estándar quedó BLOCKED antes de validar interacción por `ReferenceError: beforeSelections is not defined`; se requiere una comprobación corregida del selector. |
| 57 | PARTIAL | `answer` coincide con el párrafo dedicado y Foundry=0. Las señales de selección del runner focal discrepan con la evidencia previamente aceptada; no se atribuye defecto sin una comprobación válida adicional. |
| 59 | PASS | Relación COMPANY_APPLICATION; selección de compañía preserva ID/filtro y no envía; contexto de conversación conservado; seguimiento agrega una solicitud y devuelve el set esperado App A/App B con Foundry=0. Se descarta como comparador no aprobado exigir que IDs de aplicaciones sean idénticos entre respuestas de consultas distintas. |
| 61 | PASS | Seguimiento aprobado «Todas» en el mismo contexto, una solicitud adicional, filtro compañía conservado y set esperado App A/App B con Foundry=0. Se descarta el mismo comparador excesivo de igualdad de IDs entre respuestas. |
| 56 | PASS | USER_VISIBLE_SCREENS: el título visible sintético `SPEC006CHAT68QA Screen REVANNCHA`, cardinalidad 1, tipo SCREEN, filtro REVANNCHA, selección sin envío y Foundry=0 coinciden con el expected focal. |

Los resultados de 59/61 corrigen el dictamen PARTIAL anterior porque ya está acreditado el prompt de seguimiento, el filtro y el set autorizado; los JSON anteriores permanecen inmutables. Para 03/55/57 se conserva PARTIAL por señales de UI no concluyentes/contradictorias, no por HTTP. Caso55 queda como siguiente observación focal pendiente para Developer/Tester tras corregir el runner estándar; no ejecutar nuevas pruebas de esos casos hasta tener esa verificación acotada. Evidencia agregada `evidence/TESTER-Chat68-fix36-focal-adjudication-20261206.json`; hashes de raw y runners están dentro del JSON. El SPEC permanece abierto; QA global y `READY_TO_CLOSE` siguen NO.

### TEST-006-119 — Conciliación de selector Q-011 en fix36 — 2026-12-06

La revisión offline de 03 y 57 cotejó TEST-006-115 con el raw previo de la misma candidata. En ambos, el selector estándar de TEST-006-113 ya acreditaba ficha/inserción email-only, ID preservado, no-envío y Foundry=0; el check de texto de respuesta acaba de pasar al comparar con el párrafo dedicado. Por tanto quedan **PASS focal** sin repetir consultas. Las señales contrarias de TEST-006-115 provienen del helper/comparador focal y no invalidan el registro estándar completo del mismo SHA.

Para 55 corregí el runner estándar: eliminé el bloque duplicado que buscaba los códigos USER01/USER02 ocultos y corregí el conteo de requests para evaluarlo en el contexto Node. Corrí una consulta sintética y seleccioné por separado las dos referencias por correo esperado. Resultado: aclaración y dos referencias exactas; IDs opacos y preservados al seleccionar; tarjetas, cajas e inserciones email-only y con el correo esperado; clicks sin requests adicionales; Foundry=0. **PASS focal**. El check extra `apiRefsEmailOnly` permanece falso en el objeto de transporte, pero el criterio aceptado de este caso es la presentación email-only de tarjeta/inserción, que sí pasa.

| Caso | Dictamen fix36 | Evidencia |
|---:|---|---|
| 03 | PASS focal | Answer/párrafo dedicado pasa; selector estándar same-SHA y Foundry=0 ya estaban acreditados. |
| 55 | PASS focal | Dos correos esperados asociados a IDs distintos; tarjeta/inserción exacta, ID preservado, no-envío y Foundry=0. |
| 57 | PASS focal | Answer/párrafo dedicado pasa; dos opciones email-only, ID/no-envío y Foundry=0 acreditados en el selector estándar same-SHA. |

Los JSON TEST-006-113, 115, 118 y el intento fallido previo del selector permanecen inmutables; este addendum documenta la causa del falso conflicto. Evidencia `evidence/TESTER-Chat68-fix36-selector-reconciliation-20261206.json`, SHA se calcula al cierre. No se usó SQL/DML/fixture ni se cambió producto. QA global permanece NO.

### TEST-006-120 — Casos 08, 58 y 04 condicional en fix36 — 2026-12-06

Candidata fix36 (paquete `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; manifest `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`). Preflight PASS con perfil Edge aislado, Angular/Swagger/proxy autenticados según gate; sin SQL/DML/Load/Reset/Verify ni cambios de datos.

| Caso | Dictamen | Resultado |
|---:|---|---|
| 08 | PASS focal | La consulta exacta sin usuario pide correo/email y conserva la aclaración pendiente; no retorna refs USER/SCREEN ni resultados y Foundry=0. |
| 58 | FAIL focal | La precondición pasó: referencia USER tipada, ID opaco preservado, email sintético en tarjeta/inserción y borrador, filtro App A explícito, selección sin envío y setup Foundry=0. Tras esa verificación se ejecutó el seguimiento; devolvió `APPLICATION_ROLE`, no `ROLE_USER`, así que no resolvió roles del usuario bajo el filtro esperado (Foundry=0). |
| 04 | BLOCKED | No se conservó en esta sesión aislada la conversación/selección sintética previa del caso03; no se envió «Delgado.». Para retomar se requiere mantener la conversación de 03 y su USER seleccionado en el mismo chat; después enviar únicamente el seguimiento aprobado. |

Evidencia saneada: `evidence/TESTER-Chat68-fix36-case08-58-04-adjudication-20261206.json`. Los detalles por caso y hashes del runner/raw constan en el artefacto. Caso58 se envió solo después de pasar la guarda de identidad; caso04 no se envió. Estado global de QA permanece NO.
### TEST-006-T066 — avance y adjudicación semántica de Q-022 en fix36 — 2026-12-06 · America/Mexico_City

Candidata rehashada: fix36 paquete SHA-256 AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE, manifest sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6. Angular y Swagger DEV respondieron 200; proxy anónimo 401; login/logout QA 200/200 en Edge aislado.

Se cotejaron 329 observaciones existentes en la candidata: 77 iniciales, 17 globales DEVICE, una consulta global USER que faltaba respuesta en la captura anterior, 221 formas dirigidas (13 operaciones × 17 patrones) y 13 controles focales. Los 13 focales pasan, Foundry=0: no-match, relación no soportada, seguimiento ROLE_USER, filtros explícitos/contexto, catálogo global ante badge y ausencia de filtro oculto tras selección. No se repitieron matrices ya capturadas; Angular se liberó al terminar.

| Área | Observación | Dictamen Tester T066 |
|---|---|---|
| COMPANY global | 17 formas: tipo COMPANY, cinco resultados, marcador visible y Foundry=0. El FAIL del harness proviene de esperar intent COMPANY_APPLICATION; no es un expected semántico de listado global. | PARTIAL: no quedó booleano exactMatch de los cinco miembros aprobados. |
| APPLICATION, SCREEN y ROLE globales | 17 formas por entidad pasan en el harness para marcador, tipo, cardinalidad y equivalencia de variantes. | PARTIAL: el raw no conserva cotejo del set exacto. |
| DEVICE global | Harness 17/17 para marcador, tipo, cardinalidad, equivalencia y Foundry=0. | PARTIAL: falta exactMatch de registros autorizados. |
| USER global | Formas 1–10 devuelven 60 USER, Foundry=0 y sin marcador sintético esperado. | BLOCKED: resultado no demostrado como fixture sintético; no se ejecutaron GLOBAL-USER-11..17 para no ampliar la consulta sobre datos no acotados. Requisito: baseline/oráculo sintético seguro. |
| Nueve direcciones relacionales | COMPANY_APPLICATION LTR/RTL, APPLICATION_SCREEN LTR/RTL, SCREEN_ROLE LTR/RTL, ROLE_USER RTL, APPLICATION_USER RTL y USER_DEVICE LTR reportan 17/17 PASS por harness. | PARTIAL como gate exact-set: se capturaron intent/tipo/count/marker/filtros/Foundry y equivalencia, pero no exactMatch por miembro para cada forma. |
| ROLE_USER LTR y APPLICATION_USER LTR | 17 formas con intent correcto, conteo/tipo esperados, Foundry=0; marker no visible. | PARTIAL: el marker heredado espera username/código, incompatible con Q-011 email-only; raw no vincula correo esperado con cada referencia. No se atribuye defecto. |
| USER_DEVICE RTL | 17 formas devuelven aclaración, cero resultados y Foundry=0. | BLOCKED: Q023 limita la operación a LTR, mientras Q022 anterior pedía ambos sentidos; Coordinator debe reconciliar el expected de esa dirección. |
| USER_VISIBLE_SCREENS LTR | 17 formas devuelven aclaración, cero resultados y Foundry=0. | PARTIAL: la operación exige usuario y aplicación. El raw saneado no conserva flags de ambos filtros por forma; no puede determinarse si la aclaración fue apropiada o si faltó resolver una forma válida. |
| Focales de límites/precedencia | 13/13 PASS; cada ruta catalogable/límite produjo Foundry=0 y filtros/contexto acordes al foco. | PASS focal, no convierte T066 global en PASS. |

El harness de 77 consultas se detuvo en timeout durante GLOBAL-USER-10; esa forma obtuvo luego HTTP 200, pero el listado devolvió 60 USER sin el marcador sintético. Las formas de usuario 11–17 no se enviaron. El EBUSY de limpieza fue sólo higiene y no detuvo ejecución; no se borraron perfiles en uso. Los resultados originales permanecen inmutables. Esta entrega es parcial: T066 sigue abierto, T056 y casos51/52 fuera de alcance, T072/T073 sólo PASS fix36 y QA global/cierre NO.

Evidencia saneada: evidence/TESTER-Q022-T066-fix36-progress-adjudication-20261206.json; SHA-256 calculado al cierre en el registro del handoff. Sólo flags, conteos, metadatos y hashes; sin prompts/respuestas, filas, correos, UUID, secretos ni tokens. No hubo SQL, DML, Load, Reset, Verify ni cambios de fixture/producto.
### TEST-006-121 — retest focal caso58 en Angular DEV fix37 — 2026-12-06 · America/Mexico_City

**Preflight independiente.** El paquete fix37 rehashó a 39D7420A5E18581E61B6D8DD7E734A7C944F8E59F04E1D2722FBC2BBB60C6B88 y su manifest es sha256:b970a1881ad1e5f19d4c188520e0e2c5904499e42f570b9ae331a9d31bc5a04e. El runbook Estado confirmó Swagger 200. Traer obtuvo la fuente activa DEV sin secretos; al comparar los archivos contra el paquete fix37 se observaron 127/127 iguales, cero diferencias. Angular login/proxy del runner QA y Swagger respondieron 200; acceso QA/login/logout pasó en Edge aislado. Se conservó una única sesión sintética y se ejecutó solo caso58.

| Criterio | Observado | Dictamen |
|---|---|---|
| Setup de usuario y aplicación | USER tipado con ID opaco conservado; tarjeta e inserción email-only; email y App A presentes en el borrador; ambas selecciones sin enviar consultas; setup Foundry=0. | PASS |
| Seguimiento Roles | Una petición final; HTTP 200, intent ROLE_USER, un grupo y un elemento; el único rol Admin esperado y App A presentes, App B ausente; Foundry=0. | PASS |
| Caso58 | Los filtros y resultado esperado se preservaron en Angular sobre fix37. | **PASS focal** |

El JSON inicial del runner dejó exactMatch=false por un defecto del agregador: la rama especial guarda las señales USER (correo/filtro, ID y no-envío) en case58Precondition, mientras la evaluación genérica buscaba una propiedad selectedUser04InDraft y una selección USER que esa rama no agrega a interactive.selections. Re-adjudiqué exclusivamente los booleanos ya capturados; no repetí la consulta. El JSON raw permanece inmutable.

Evidencia preflight evidence/TESTER-Chat68-case58-fix37-runtime-preflight-20261206.json, SHA E7697FD11ABD1DD5F37C75963E80CFD7A82328407F5BAD42EF57DE7A50E20E94; ejecución evidence/TESTER-Chat68-case58-fix37-angular-run-20261206.json, SHA 8ABEDD7924A2CAD269DD9917989D53822BBEE50546F16D85BDDB4C9D44693233; adjudicación evidence/TESTER-Chat68-case58-fix37-angular-adjudication-20261206.json, SHA C75D679471DAF3B06020122D67C465956D4851CA406BE5854B4404283AF9BCD7; runner evidence/TESTER-Chat68-case58-fix37-angular-20261206.mjs, SHA 57B50FEEFAD6D9DA9A5648486FA1B09555F4184436D69D58868BF23D481BE019. La evidencia conserva flags/conteos/hashes solamente. No se usó SQL, DML, Load, Reset, Verify ni se modificó el fixture. T072/T073 PASS fix36 no se trasladan; QA global y cierre siguen NO.
### Addendum offline TEST-006-121 — aclaración de flags del caso58 fix37

No se repitió la consulta. Las tres falsedades del bloque acceptanceChecks (user04FilterPreserved, draftContainsSyntheticUser, selectedUserAndAppWithoutSend) vienen del agregador genérico: la rama case58 devuelve la identidad/filtros/no-envío bajo case58Precondition, no en interactive.selectedUser04InDraft ni como USER dentro de interactive.selections. En raw, el prerequisito confirma usuario USER, ID opaco preservado, tarjeta/inserción email-only, selección sin request, usuario+App A presentes en el borrador y setup Foundry=0. La selección APPLICATION también quedó sin request. Se enviaron dos setups y una única consulta final.

La respuesta final es HTTP 200 ROLE_USER, un solo Admin esperado, App A presente, App B ausente y Foundry=0. El raw conserva además únicamente el booleano answerOrReferenceContainsRawEmail=true; no persiste el correo. Ese flag por sí solo no identifica la cuenta; el cotejo funcional se sostiene con la identidad USER seleccionada y el ID preservado, los filtros del borrador y la respuesta ROLE_USER acotada a App A. Dictamen **PASS focal fix37**; el exactMatch=false del runner fue una falla de agregación, no del producto.

Addendum saneado evidence/TESTER-Chat68-case58-fix37-offline-addendum-20261206.json SHA FA71299A6D1F3FDE4D0BB16C7AE7D1849DE634A63BF5EC0FCE78F1651BA488ED; raw fuente SHA 8ABEDD7924A2CAD269DD9917989D53822BBEE50546F16D85BDDB4C9D44693233; runner SHA 57B50FEEFAD6D9DA9A5648486FA1B09555F4184436D69D58868BF23D481BE019. Sin nueva consulta, SQL/DML/fixture ni cambios de producto. QA global/cierre permanecen NO.

### TEST-006-122 — T056 Angular focal en fix38 — 2026-12-06 · America/Mexico_City

Preflight propio: candidato fix38 confirmado por SHA local `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`; runbook `Estado` reportó Swagger disponible y `Traer` (solo lectura) permitió comparar 127/127 hashes de archivos activos contra el paquete, incluido el controller. Manifest `sha256:be9a3a8a72340ee8f45e1b0a3ff704b15e772f8bcf45db3fe84a43072fe37c0b`, pin 5. Angular login 200, Swagger 200/ruta presente, login/logout QA 200.

Se envió una sola consulta sintética aprobada desde Faro Angular DEV en la pestaña autorizada. La conversación nueva muestra un mensaje de usuario y una respuesta. El párrafo del asistente tiene 53 caracteres, coincide con el mensaje natural esperado, no es el fallback genérico, es de una línea/acotado y no contiene resultados visibles ni referencias seleccionables. La pregunta/respuesta literal, correo, IDs y secretos no se guardaron en la evidencia.

| Subcriterio | Dictamen |
|---|---|
| Fix38/manifest activo, Angular→API y sesión QA | PASS |
| Respuesta natural segura, no genérica y visible en Angular | PASS focal |
| Cero grupos/elementos visibles en la respuesta sin coincidencias | PASS focal |
| Foundry v5=1, acción `reintentar`, retry `ACCEPTED`, ROLE_USER y cero resultados | PASS en smoke API de Development para la misma candidata; no medido en los encabezados de esta solicitud Angular |
| Igualdad API/UI mediante hash y preservación del filtro después de la reformulación | No acreditado en esta corrida: la sesión Chrome no expuso el body/headers del request; el smoke API no conserva hash de respuesta ni valores de filtro reformulado. La solicitud original sí llevaba sus filtros sintéticos aprobados. |
| Dictamen focal T056 fix38 | **PARTIAL**. La presentación visible pasa; no se eleva a PASS global por falta de correlación por solicitud de Foundry/retry y del filtro ya reformulado. |

La evidencia del smoke API de Development corresponde a la misma candidata: `DEV-Q020-T056-fix38-api-smoke-20261206.json`, SHA `0C4085C9E9CB0FE7374748799548FE330A48971EB7D1436788EAFC045E622998`; acredita una llamada, `reintentar`, retry aceptado, ROLE_USER, cero grupos/ítems y mensaje natural seguro de longitud 53. Este dato se conserva separado de la observación Angular. Los intentos iniciales del runner CDP fallaron antes de producir evidencia funcional; no se atribuyen al producto ni sustituyen la consulta visual única. Fuentes de preflight: `evidence/TESTER-fix38-active-source-preflight-20261206.tar.gz` SHA `2F8A99EBB662BADD24ED6ACB7135D19840A07C39BA445D602AE74939110D2642`; errores CDP saneados `evidence/TESTER-Q020-T056-fix38-angular-cdp-failed-20261206.json` SHA `2A94830A37EC2AD039E0782E77574A78113546C7AA5887AF3814C9E57187A97F`; evidencia focal `evidence/TESTER-Q020-T056-fix38-angular-20261206.json` SHA `1E6AE0BA5E6E7D99F6E6CB9027EEC15CA101D263A23E3A582477F4D4230856F8`. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-123 — Chat68 casos 01/02 en Angular DEV fix38 — 2026-12-06 · America/Mexico_City

Preflight propio: Angular DEV estaba abierto y autenticado en `localhost:4200/administracion-accesos`; Swagger DEV respondía y la ruta `/api/RAG-MarVirtual/chat` constaba disponible. Recalculé el paquete de la candidata indicada: SHA-256 `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`, coincidente con fix38; manifest `sha256:be9a3a8a72340ee8f45e1b0a3ff704b15e772f8bcf45db3fe84a43072fe37c0b`, pin 5, según el registro de candidata/runbook vigente. La evidencia PO anterior (`COORD-Chat68-cases01-02-PO-manual-20261206.md`, SHA `1FD986E7A483FA8FF3615E65364D98391EA1DBD9E1B01E59B1F333B97174AF25`) se usó solo para el expected; no como ejecución Tester.

Se enviaron una vez y en conversaciones separadas las dos formulaciones aprobadas, sin guardar el texto de las preguntas en el artefacto. En ambos resultados la identidad sintética esperada coincidió y el set exacto fue ELFARO, HINEBA, REVANNCHA, SPEC006CHAT68QA App A, SPEC006CHAT68QA App B y TURNNO (6/6). Faro expuso una referencia USER y seis APPLICATION seleccionables. Seleccioné la referencia USER en cada conversación: el borrador recibió solo el correo sintético y no apareció mensaje adicional ni envío automático. No se guardó correo, nombre, texto de consulta/respuesta ni UUID.

| Caso | Resultado funcional y referencias | HTTP / Foundry | Dictamen |
|---:|---|---|---|
| 01 | Identidad esperada; 6/6 aplicaciones exactas; 1 referencia USER + 6 APPLICATION; selección email-only sin mensaje adicional. | No expuestos en UI. | **PARTIAL** |
| 02 | Identidad esperada; 6/6 aplicaciones exactas; 1 referencia USER + 6 APPLICATION; selección email-only sin mensaje adicional. | No expuestos en UI. | **PARTIAL** |

El contenido funcional de ambos casos pasa de forma focal. El dictamen global por caso permanece `PARTIAL` porque esta ejecución de navegador no expuso el status HTTP ni `X-Faro-Agent-Calls`; tampoco medí el request count de red al seleccionar. La ausencia de un mensaje nuevo acredita el no-envío visible en la conversación, pero no permite inferir esos metadatos. No repetí consultas para obtenerlos. No se usó SQL, DML, Load, Reset, Verify ni se modificó fixture/producto. T056/casos 51 y 52 no se tocaron. QA global y cierre permanecen `NO`.

Evidencia saneada: `evidence/TESTER-Chat68-cases01-02-fix38-angular-20261206.json`, SHA-256 `5AD0EBCB7CA14EF4C18DE60045C0E51A124A417DC0F3BCA24ABC7DE5D8E67839`. Contiene solo flags/conteos/estados; no contiene PII ni cuerpos crudos.

### Revisión Tester de pendientes ejecutables — 2026-12-06 · America/Mexico_City

Revisé el estado vigente, los expected de Chat68, la evidencia TEST-006-123 y los handoffs previos. Los hashes de TEST-006-123 fueron cotejados contra los archivos actuales. No ejecuté consultas adicionales porque no hay otra fila Tester con precondiciones completas que no haya sido ya probada, y las instrucciones vigentes prohíben repetir T056/casos01/02 por defecto.

| Pendiente | Dictamen actual | Requisito que falta / acción siguiente |
|---|---|---|
| Chat68 01/02 | PARTIAL global por caso en fix38; contenido 6/6, refs USER/APPLICATION, selección email-only y no-envío PASS focal | No repetir. La UI usada no expuso status HTTP ni X-Faro-Agent-Calls y no se midió el conteo de requests. Resolver solo con evidencia correlacionable ya disponible o autorización/plan previo del Coordinator, sin repetir por defecto. |
| Chat68 04 | BLOCKED | Falta conservar en la misma sesión el contexto y la selección sintética previos de caso03. No enviar una continuación reconstruida. |
| Chat68 51 | PARTIAL manual PO; no es ejecución Tester | Falta confirmar una referencia DEVICE tipada/seleccionable en la respuesta y hacer QA independiente. El resultado visible/manual no basta para saltar a casos dependientes. |
| Chat68 52 | BLOCKED para QA Tester; exploración manual previa PARTIAL | Depende de DEVICE sintético seleccionable y de expected final del límite USER_DEVICE inverso. No consultar ni revelar usuario. |
| Chat68 60 | BLOCKED | Requiere referencia DEVICE sintética seleccionable del 51 y contexto preservado. |
| Chat68 62 | BLOCKED | Falta conversación/selección previa sintética y expected exacto para el seguimiento. |
| T056 | PARTIAL fix38 | No repetir la consulta en fix38; evidencia Angular no tiene correlación HTTP/Foundry por solicitud. |
| T066/Q022 | INCOMPLETO fix36 | Coordinator/PO deben proveer expected exact-set y resolver alcance. No repetir ni tocar fixture/datos. |
| Caso58 | PASS focal solo fix37 | Sin retest nuevo; conservar SHA propia. |
| T072/T073 | PASS solo fix36 | No trasladar a fix38; Coordinator decide análisis de impacto si cambia candidata. |

No se cambió código, fixture, SQL, datos, candidato, agente o permisos. El estado global queda `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No se marca ningún BLOCKED como FAIL.

| Siguiente acción | Responsable | Estado | Evidencia/requisito |
|---|---|---|---|
| Entregar expected sintético exact-set y decisiones de alcance que faltan para T066 | PO (Vladimir) | BLOQUEA T066 | Decisiones y mapping definidos en CURRENT_TASK; sin cambio de fixture. |
| Confirmar DEVICE seleccionable de caso51 y habilitar retest independiente | PO (Vladimir) | BLOQUEA Tester 51/52/60 | Referencia DEVICE sintética visible/seleccionada y sin envío automático; después Tester ejecuta casos autorizados. |
| Mantener casos04/62/60 bloqueados hasta sus contextos de entrada | Tester | En espera de precondición | No reconstruir contexto ni emitir consultas fuera de asignación. |
| Conservar T056 PARTIAL sin repetir y reconciliar la evidencia por candidata | Coordinator | En curso de coordinación | No reintentar en fix38; T072/T073 PASS siguen en fix36. |
**Git / trazabilidad de esta revisión:** rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; `git status` mostró el workspace sucio con numerosos cambios y eliminaciones de proyecto, por lo que no atribuyo el diff global a esta revisión de Tester. No hice commit ni cambio de producto.
### TEST-006-124 — suplemento de telemetría de casos 01/02 — fix38 — 2026-12-06 · America/Mexico_City

A petición explícita del PO medí las solicitudes desde Faro Angular/DEV con Network limpio. La candidata referenciada por el preflight vigente es fix38: paquete `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`, manifest `sha256:be9a3a8a72340ee8f45e1b0a3ff704b15e772f8bcf45db3fe84a43072fe37c0b`, pin 5. Para ambas variantes, `POST /api/RAG-MarVirtual/chat` respondió HTTP 200 y el encabezado de respuesta `X-Faro-Agent-Calls` fue `0`. En cada captura hubo una solicitud al endpoint de chat y dos solicitudes Fetch/XHR: chat más actualización de `/api/RAG-MarVirtual/conversations/list`.

| Caso | Status / Foundry | Solicitudes observadas | Dictamen focal en fix38 |
|---:|---|---|---|
| 01 | POST 200; `X-Faro-Agent-Calls: 0` | 1 al chat; 2 totales incluyendo actualización de lista | **PASS** al combinar con TEST-006-123: identidad y aplicaciones 6/6 exactas; refs USER/APPLICATION; selección email-only y sin envío adicional. |
| 02 | POST 200; `X-Faro-Agent-Calls: 0` | 1 al chat; 2 totales incluyendo actualización de lista | **PASS** al combinar con TEST-006-123 para la variante distinta; mismo expected y evidencia de selección/no-envío. |

Durante la preparación de la captura de caso02 ocurrió un envío anterior antes de reactivar Network. No se le atribuyen status, contador ni resultado en este suplemento. La fila 02 corresponde solo al envío posterior con registro limpio. No se guardaron HAR, cuerpo, pregunta/respuesta, encabezados de autenticación/cookies, PII ni identificadores; los timestamps UTC se conservaron solo en el JSON saneado. La selección/no-envío se mantiene sustentada por TEST-006-123, misma candidata; este addendum no volvió a medir un clic.

Evidencia: `evidence/TESTER-Chat68-cases01-02-fix38-network-supplement-20261206.json`; SHA-256 `4D79BA5BA6E1EAB25BAA21A8645CF3B19B5BAE08F24D56259A3469CAD74C9517`. Los casos 01/02 quedan PASS focal en fix38. `QA_PASSED=NO` y `READY_TO_CLOSE=NO`; quedan gates SPEC006 independientes.
| Siguiente acción | Responsable | Estado | Evidencia |
|---|---|---|---|
| Sincronizar CURRENT_TASK con PASS focal de casos 01/02 en fix38 | Coordinator | Listo para registrar | TEST-006-124: telemetría HTTP/Foundry propia + funcionalidad/selección de TEST-006-123, misma SHA. |
| Mantener la evaluación global de SPEC006 abierta | Coordinator | Pendiente de otros gates | `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. |

**Hash del artefacto TEST-006-124:** SHA-256 `4D79BA5BA6E1EAB25BAA21A8645CF3B19B5BAE08F24D56259A3469CAD74C9517`.
### TEST-006-125 — disponibilidad de contexto original para caso04 — 2026-12-06 · America/Mexico_City

Se revisó el historial de conversaciones de Faro buscando la conversación del caso03 asociada a «Carlos Delgado». La lista indicó que no había coincidencias. No se encontró la conversación original ni una selección USER sintética conservada; por ello tampoco fue posible confirmar desde el contexto de 03 el filtro y la entidad que debe heredar el seguimiento. No se envió «Delgado.», no se reabrió ni repitió el caso03 y no se ejecutó ninguna consulta al chat. Caso04 permanece **BLOCKED**.

Para reanudar hace falta recuperar la conversación original del caso03 en la misma sesión, con su referencia USER sintética seleccionada y el filtro/entidad visibles en contexto. Si esos elementos no están disponibles, el caso permanece bloqueado; no reconstruir el seguimiento en una conversación nueva. Evidencia saneada: `evidence/TESTER-Chat68-case04-availability-20261206.json`. QA global permanece NO.

### TEST-006-126 — Chat68 caso04, contexto sintético nuevo — 2026-12-06 · America/Mexico_City

Por autorización explícita del PO, preparé una conversación nueva en Faro DEV. La consulta de preparación devolvió la identidad sintética `Carlos Delgado SPEC006CHAT68QA`, una referencia USER seleccionable y la aplicación `REVANNCHA`, que es el filtro esperado en la matriz vigente. La candidata declarada para este QA es fix38, paquete SHA-256 `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`; status HTTP y contador Foundry de esta preparación no fueron observables/capturados.

Intenté seleccionar la referencia USER. El borrador permaneció vacío y no apareció señal verificable de selección; por tanto no se acreditó la precondición para ejecutar el seguimiento. No envié «Delgado.». Caso04 permanece **BLOCKED** por selección no confirmada. Falta una interacción que deje la referencia USER sintética seleccionada en el borrador/contexto de esta conversación; después Tester podrá enviar solo «Delgado.» una vez y cotejar que se acote la búsqueda manteniendo `REVANNCHA`. El PASS histórico del caso03 permanece intacto; no repetí ni reabrí el 03.

Evidencia saneada: `evidence/TESTER-Chat68-case04-new-conversation-20261206.json`. No se guardó correo, ID opaco, respuesta raw, token o credencial. QA global permanece NO.
### TEST-006-127 — Chat68 caso04, seguimiento continuo en conversación nueva — fix38 declarado — 2026-12-06

| Caso | Estado | Observación |
|---|---|---|
| 04 | FAIL focal | En conversación DEV nueva, el primer turno devolvió el usuario sintético Carlos y `REVANNCHA`. Tester seleccionó la referencia USER; apareció el control de inserción y el borrador permaneció vacío. Sin recargar ni cambiar de chat, envió una sola vez `Delgado.`. No hubo mensaje de caducidad, pero Faro respondió con una aclaración genérica de categorías y no mencionó ni conservó visiblemente `REVANNCHA`; no acotó el seguimiento según el expected. No repetir. |

Candidata identificada por último estado conocido como fix38, paquete SHA `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`; el runtime/SHA no se revalidó en esta sesión. HTTP y Foundry no observados. La ejecución continua no caducó, por lo que no se activa el handoff condicional a Developer por caducidad. La evidencia manual anterior de caducidad se conserva aparte en `evidence/COORD-Chat68-case04-manual-expired-context-20261206.md`. El PASS del caso03 no cambia.

Evidencia saneada: `evidence/TESTER-Chat68-case04-continuous-retest-fix38-20261206.json`. No se guardaron cuerpos raw, correo, IDs opacos, tokens ni credenciales. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-128 — Chat68 caso04 fix39: preparación no adjudicable — 2026-12-06 · America/Mexico_City

Preflight propio: Angular DEV en `http://localhost:4200/administracion-accesos` cargó con sesión QA visible; el runbook `Estado` indicó que Swagger DEV responde; Swagger de `RAG-MarVirtual` abrió y el POST de solo lectura `/api/RAG-MarVirtual/conversations/list` sin autenticación respondió HTTP 401. La candidata declarada por Development es fix39, paquete SHA-256 `06D3ACE2049C84678A522B94B78DFE59714C013FAFE251F653B912F741291D5E`, manifest `sha256:89eebcf128530109d5c0d4c858b35eab249d52432a85f362536b2ab96680cf5d`; Tester no verificó el hash exacto del runtime activo.

En una conversación DEV nueva se envió una sola preparación con identidad sintética Carlos y filtro explícito `REVANNCHA`. La respuesta visible indicó que no encontró registros activos; no hubo referencia USER y no se acreditó el contexto esperado. No envié `Delgado.`, no repetí ni reintenté la preparación y no cambié de conversación durante el intento. El status de esa llamada, `X-Faro-Agent-Calls` y el conteo de solicitudes no quedaron observados.

**Dictamen: BLOCKED_NOT_ADJUDICABLE antes del seguimiento.** La formulación exacta aprobada para la preparación y su expected no están confirmados; por eso el resultado observado no se adjudica como defecto de fix39. Falta que PO confirme el wording/expected que debe generar el contexto USER sintético con `REVANNCHA`. Hasta entonces no enviar otra consulta. El PASS histórico del caso03 sigue intacto; no se reabrió ni repitió.

Evidencia saneada `evidence/TESTER-Chat68-case04-fix39-preparation-attempt-20261206.json`; sólo flags/conteos, sin cuerpo raw, IDs opacos, correos, tokens o credenciales. No se usó SQL/DML ni se cambiaron fixtures.
### TEST-006-129 — Chat68 caso04, preparación aprobada fix39 — 2026-12-06 · America/Mexico_City

**Preflight e identidad de candidata.** Angular DEV cargó con la sesión QA existente; `Estado` indicó Swagger disponible y el POST anónimo de solo lectura `/api/RAG-MarVirtual/conversations/list` respondió 401. Rehashé el paquete fix39: `06D3ACE2049C84678A522B94B78DFE59714C013FAFE251F653B912F741291D5E`. `Traer` obtuvo el origen activo; al cotejarlo con staging fix39 del paquete coincidieron 127/127 archivos (0 diferencias). SHA del pull saneado: `B1D2CDE06993D0FECD25ABEA624B69B0FB8F9D65704A43011D0140FADF28C745`; manifest declarado por Development: `sha256:89eebcf128530109d5c0d4c858b35eab249d52432a85f362536b2ab96680cf5d`.

En una conversación DEV nueva envié una vez la preparación exacta confirmada por PO, con filtro explícito REVANNCHA. Faro mostró «No encontré registros activos que coincidan con esa consulta» y no presentó referencia USER sintética; tampoco dejó filtro visible. Conforme a la asignación, me detuve: no envié `Delgado.`, no repetí ni reintenté, y no cambié de conversación.

**Dictamen: BLOCKED antes del seguimiento.** La precondición no se cumplió porque no apareció la referencia USER. Faltan una salida de preparación que incluya el USER sintético aprobado y el contexto/filtro REVANNCHA. No atribuyo un defecto a la lógica de seguimiento sin esa precondición. HTTP status, `X-Faro-Agent-Calls` y conteo HTTP de solicitudes no se capturaron: Network no quedó disponible en Chrome/CUA; no infiero sus valores. La instrucción prohíbe continuar sin referencia. TEST-006-128 queda no adjudicable (usó otra frase); esta ejecución exacta es la única de TEST-006-129. El PASS histórico del caso03 permanece intacto.

Evidencia saneada `evidence/TESTER-Chat68-case04-fix39-approved-preparation-20261206.json`; registra flags/conteos, sin body, email, ID opaco, token o credencial. Sin SQL, DML, cambio de fixture, Foundry, producción ni cambio de producto. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.
### TEST-006-130 — Chat68 caso04 — retest focal fix40 — 2026-12-06 · America/Mexico_City

**Preflight independiente.** Confirmé que el paquete fix40 es B7771B63BE77A732677F15A8CC03389CBA1ABC7EB240E12094B265333C2FC7EA, manifest sha256:ff6852e4d4ad1aac3ca3327542aa03b2941380c8615eef4f115d280f9b518bc4, controlador 76A2CF224E6115F8EE30C95433FC657C66D17CFB2B8EAC87707151E495FB2B63. El pull de la fuente activa DEV (SHA 4E7DFBEFEAA59709ABD67C24B60A5E14E8BDBA304EF9BE94B62C394A2DDE5922) coincide con staging en 127/127 archivos, 0 diferencias; el runbook indicó Swagger disponible.

En una conversación nueva envié una sola vez la preparación aprobada para Carlos Delgado con filtro REVANNCHA. Faro devolvió una aclaración ambigua: presentó la referencia sintética esperada junto con otra opción de usuario fuera del expected sintético. No quedó confirmado que REVANNCHA se conservara como contexto de la respuesta. Me detuve sin seleccionar una opción y sin enviar Delgado.; no reabrí el caso03. No repetí la consulta.

| Etapa | Observado | Dictamen |
|---|---|---|
| Preparación | 1 solicitud; opción USER sintética visible junto con una segunda opción fuera del expected; aclaración ambigua; filtro de aplicación no confirmado en contexto | FAIL focal |
| Seguimiento Delgado. | No enviado porque faltó selección única/contexto confirmado | BLOCKED por precondición |
| HTTP / X-Faro-Agent-Calls / requests | No observados. DevTools Network se abrió después de la única solicitud; no se repite para recuperar telemetría | NO_DISPONIBLE |
| Caso04 global | La preparación no estableció el contexto único requerido; seguimiento sin ejecutar | FAIL focal; seguimiento bloqueado |

Evidencia booleana saneada: evidence/TESTER-Chat68-case04-fix40-20261206.json. No conserva cuerpo de respuesta, nombres, correos ni IDs. Sin SQL, DML, cambios de fixture/producto, Foundry, producción u otros casos. El PASS histórico del caso03 permanece intacto. QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-131 — Chat68 caso04, retest focal fix41 — 2026-12-06 · America/Mexico_City

**Preflight independiente.** Angular DEV estuvo disponible y se usó una conversación nueva. El runbook `Estado` confirmó Swagger. El paquete fix41 se rehasheó como `E861233FAD6917F7AE5E61053BA3C71A0BF1BB367E25CE2E88D5A448F56940CD`; manifest post-deploy `sha256:a5536cbf7c340081f243ad893295f6823e5c4519aec913db6175a3374b3e4ef3`; controlador activo `BFBBB58154E3402A603B788D6EA09C3E00D0B1C6ED47B7BA1657AA1D12CF6A72`. Tester ejecutó `Traer` de forma independiente: staging y origen activo coincidieron archivo por archivo, 127/127, cero diferencias; SHA del tar de pull `9F9A0FC133EB048A0C2AAFE51D0FAB3E7C90E5DC1D732C8F69F534D4AAFC272C`.

| Paso | Observación | Dictamen |
|---|---|---|
| Preparación | Una solicitud. Aparecieron dos opciones USER: la sintética esperada y una opción adicional fuera del expected. REVANNCHA no quedó confirmado como contexto visible. Network: POST chat HTTP 200, `X-Faro-Agent-Calls=0`, una solicitud chat; dos Fetch/XHR totales al incluir la actualización de lista. Sin retry. | **FAIL focal de preparación** |
| Selección y seguimiento `Delgado.` | No se seleccionó USER y no se envió el seguimiento porque faltó la precondición única/contextual. | **BLOCKED por precondición** |
| Caso04 | No se pudo evaluar el refinamiento de apellido ni la conservación del filtro en el seguimiento. | **FAIL focal; seguimiento bloqueado** |

No se repitió la preparación y no se reabrió el caso03. La opción adicional y la ausencia de contexto visible incumplen el expected previo al seguimiento; no atribuyo una causa de código solo por esta observación. No se guardaron cuerpos, texto de opciones, nombres/correos, IDs, tokens ni credenciales. Evidencia booleana saneada: `evidence/TESTER-Chat68-case04-fix41-20261206.json`, SHA-256 `AED06C156445322863D5E35AC273644BD215E47A1965FB45E16525B3BE9C86A7`. Caso03 PASS permanece intacto. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-132 — Chat68 caso04 — retest focal fix42 — 2026-12-06 · America/Mexico_City

**Preflight independiente.** Angular DEV mostró una conversación nueva y el runbook `Estado` confirmó Swagger. El paquete rehasheado coincide con fix42: `5D5D16C6F65D7FE666CD24409E082EB478A521E3997A4DBAD6DE75CDDDFF4E35`; manifest post-deploy `sha256:5ae7c72a5ff7049622d0065fc9e2afd05fe444e6c518eeb49fd629295255fbc9`; controlador activo `E9C14DA2C846908C3182204AA80E2AB5FEC074952D5D292A3A2B41BC330BFE1A`. `Traer` independiente comparado con el staging: 127/127 archivos coinciden, cero diferencias. SHA del tar pull `711B537E07D1F77A79FDDD17B63F3E09769B6D56CDDB7D9C658581D5E15FBF6`. Network se limpió antes del envío, quedó grabando y filtrado al endpoint de chat.

| Paso | Observación | Dictamen |
|---|---|---|
| Preparación | Una solicitud; se mostró el USER sintético esperado junto con otra opción USER fuera del conjunto aprobado. No se confirmó `REVANNCHA` en el contexto visible. Network: 1 POST chat HTTP 200, `X-Faro-Agent-Calls=0`; 2 Fetch/XHR totales contando actualización de conversaciones; sin retry. | **FAIL focal de preparación** |
| Selección y seguimiento `Delgado.` | No seleccioné opción y no envié el seguimiento; la preparación no cumplió el resultado único y filtrado requerido. | **BLOCKED por precondición** |
| Caso04 | No se pudo cotejar el refinamiento ni conservación del filtro en seguimiento. | **FAIL focal; seguimiento bloqueado** |

No repetí consultas. Se conservan TEST-006-130 y TEST-006-131 como fallos históricos de sus respectivas candidatas; el PASS histórico del caso03 queda intacto. No guardé cuerpo raw, datos de la opción adicional, nombres/correos, IDs, tokens ni credenciales. Evidencia booleana saneada `evidence/TESTER-Chat68-case04-fix42-20261206.json`, SHA-256 `298C6FA95526E89E7156FDF78311AB70F264EE4AF1E1BBCFED844D0DDF773441`. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-133 — Chat68 caso04, retest focal fix43 — 2026-12-06 · America/Mexico_City

**Preflight independiente.** Verifiqué el paquete fix43 (B65CB3000F9486C6779F6C0C3FA17C3E4AFE8589D6EF82F6C93D44ACC8D9A481), manifest post-deploy sha256:29c3ff470cc946c4b6447abd94db6c5b74a41d5b3d415e6e25bb2db8c601b3f1, controlador A18FCBAE0E46BA6FBD074ED034335BBA6C6F1043761053A86466EA4384C11324, y tag DEV indicado en el artefacto. Traer comparó el paquete con el pull activo: 127/127 archivos coincidentes, cero diferencias; SHA del tar de pull F1BF5D73A3250E6385472C3BE768C036F313A2EF11307382F9A00D00482017C4. El runbook indicó Swagger disponible. Abrí Network antes del envío y limpié las solicitudes previas.

En conversación DEV nueva envié una sola vez la frase aprobada «Busca al usuario de Carlos Delgado en REVANNCHA». Faro presentó dos opciones USER (una adicional fuera del conjunto sintético esperado) y no dejó REVANNCHA visible/confirmable como filtro o contexto. Network registró una solicitud POST al chat, HTTP 200, X-Faro-Agent-Calls=0; dos Fetch/XHR en total al incluir el refresco de conversaciones; sin reintentos. Me detuve sin seleccionar usuario y sin enviar «Delgado.».

| Etapa | Dictamen | Resultado |
|---|---|---|
| Preparación | **FAIL focal** | Opción USER adicional y filtro REVANNCHA no confirmado; HTTP 200 no cambia el fallo funcional. |
| Selección y seguimiento | **BLOCKED por precondición** | No seleccioné una opción y no envié «Delgado.»; el seguimiento no se evaluó. |
| Caso04 en fix43 | **FAIL focal; seguimiento bloqueado** | La preparación no estableció el usuario único ni contexto esperado. |

Evidencia saneada: `evidence/TESTER-Chat68-case04-fix43-20261206.json`, SHA-256 `01D1B535AE232B66C94ABFE22933CC738B4E861B31FFF802DC3A66DC287D8917`. No conserva respuesta/body, datos de la opción adicional, nombres/correos, IDs, tokens ni credenciales. No repetí la consulta, no reabrí el caso03 y no ejecuté SQL/DML ni cambié fixtures/producto/Foundry/pin. Los dictámenes TEST-006-130/131/132 quedan históricos por candidata; el PASS del caso03 permanece intacto. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-134 — Chat68 caso04, preflight bloqueado para fix44 — 2026-12-06 · America/Mexico_City

Development entregó el handoff fix44 y su smoke normal PASS; la evidencia de Development no se presenta como QA independiente. El paquete reportado es 8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D, manifest sha256:f810adff7f2e642b83e5f084705c16051f1758cbb6392ecc7beb593cada32013; smoke de Development DEV-Chat68-case04-fix44-api-smoke-run03-20261206.json, SHA 5B4F98FA8C2DE63A20805DB0F3FE16B1B4526BC4ACA2AE203683B6C149F7F5F1.

El preflight de Tester quedó **BLOCKED antes de login, conversación y consulta**. IAB no está disponible; el único Chrome informado está en el perfil personal ladimir, que no cumple el requisito de sesión QA aislada. No usé esa sesión ni su autenticación. No abrí conversación nueva y no envié la preparación ni Delgado.. Status HTTP, X-Faro-Agent-Calls y conteo de solicitudes de caso04 son **NO_OBSERVADOS** en esta corrida.

**Dictamen Tester: BLOCKED por falta de navegador/sesión QA aislada.** Para reanudar se necesita habilitar Edge/IAB QA aislado, controlable por CUA y sin sesión personal; entonces repetir solo el preflight y, si pasa, ejecutar el flujo fix44 conforme al handoff. TEST-006-130/131/132/133 y PASS histórico del caso03 permanecen intactos. No se usó SQL/DML ni se modificaron datos, fixtures, producto, Foundry o pin. Evidencia saneada vidence/TESTER-Chat68-case04-fix44-20261206.json, SHA-256 $sha. QA_PASSED=NO; READY_TO_CLOSE=NO.

### TEST-006-135 — Chat68 caso04, preflight de pestaña nueva fix44 — 2026-12-06 · America/Mexico_City

El handoff de Development para fix44 y su smoke API PASS se revisaron como evidencia del productor; no sustituyen la prueba Tester. Abrí una pestaña Chrome nueva y navegué a http://localhost:4200/administracion-accesos, como ordenó Coordinator. La pestaña pertenece al único navegador disponible, perfil ladimir; la superficie IAB preparada por Coordinator no aparece en el runtime de Tester. No es posible confirmar que la conversación esté en blanco y el estado QA sin inspeccionar el contenido de conversaciones previas, por lo que me detuve antes de interactuar con la página. No envié la preparación ni Delgado.; solicitudes Tester al chat = 0; status y Foundry no observados.

**Dictamen: BLOCKED antes de ejecutar.** Requisito exacto para reanudar: hacer accesible al Tester la pestaña IAB QA aislada, o proporcionar una nueva sesión/browsing profile QA controlable donde sea visible el estado de login y se pueda iniciar un chat vacío sin contenido ajeno. No usar la sesión actual del perfil ladimir. No se usó SQL/DML ni se cambiaron datos, fixtures, producto, Foundry o pin. TEST-006-130/131/132/133/134 y PASS histórico caso03 permanecen intactos. Evidencia saneada vidence/TESTER-Chat68-case04-fix44-newtab-preflight-20261206.json, SHA-256 $sha. QA_PASSED=NO; READY_TO_CLOSE=NO.

### TEST-006-136 — Chat68 caso04 fix44, pestaña nueva sin sesión QA — 2026-12-06 · America/Mexico_City

En una pestaña nueva navegué a http://localhost:4200/administracion-accesos; la ruta redirigió a /login. El estado visible no estaba autenticado y no apareció control de “nuevo chat” (conteo 0). No leí conversaciones previas, no utilicé perfil personal ni credenciales, y no intenté iniciar sesión. No envié preparación ni seguimiento; solicitudes al chat = 0. Status HTTP de chat y llamadas Foundry = **NO_OBSERVADOS**.

**Dictamen Tester: BLOCKED antes de ejecutar**, por falta de sesión QA autenticada/superficie autorizada con un chat vacío. No es FAIL funcional. Para reanudar se requiere una superficie QA aislada controlable, autenticada por el mecanismo QA autorizado y con la opción visible para iniciar conversación vacía; no se requieren credenciales compartidas. TEST-006-134 queda intacto como antecedente y el PASS del caso03 permanece sin cambios. Evidencia saneada: vidence/TESTER-Chat68-case04-fix44-newtab-login-block-20261206.json, SHA-256 $sha. QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-137 — Chat68 caso04 fix44, preflight del tab actual — 2026-12-06 · America/Mexico_City

El tab actual confirma la ruta Faro DEV http://localhost:4200/administracion-accesos y un composer visible. Sin leer transcripciones, no encontré control visible para crear chat nuevo (botones=0, enlaces=0); por ello no pude confirmar que el composer pertenezca a una conversación vacía. Tampoco hay señal de identidad QA visible en el encabezado, así que no acredité autenticación QA. No abrí DevTools ni inspeccioné almacenamiento/headers/tokens; no usé credenciales. Solicitudes al chat=0; preparación y seguimiento no enviados; status HTTP y Foundry no observados.

**Dictamen Tester: BLOCKED antes de ejecutar**, no FAIL funcional. Requisito para reanudar: sesión QA autorizada identificable y conversación DEV nueva/vacía disponible por control visible. Evidencia saneada vidence/TESTER-Chat68-case04-fix44-current-tab-preflight-20261206.json, SHA-256 $sha. TEST-006-134 y 136 quedan como intentos bloqueados separados; dictámenes históricos fix40–43 y PASS de caso03 permanecen intactos. QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-138 — Chat68 caso04 fix44, solo preparación observada — 2026-12-06 · America/Mexico_City

En el tab Faro DEV visible y con el panel de conversación sin mensajes y composer vacío, envié una sola vez la preparación aprobada. Resultado observado: REVANNCHA visible; la referencia USER sintética esperada apareció email-only; se observaron 2 referencias USER en total. La otra referencia no se verificó como sintética y no se seleccionó. No se envió el seguimiento. No se guardó texto/correo/ID de la otra referencia. HTTP y Foundry no observados. El runtime disponible fue Chrome extension; IAB no está expuesto. El SHA/manifest fix44 proviene del handoff de Development y no se verificó para esta sesión.

**Dictamen Tester: BLOCKED antes de selección/seguimiento**, por aislamiento/precondición y candidata no verificadas para esta sesión; la preparación queda como subresultado observado y no constituye FAIL funcional (el expected no exige que la referencia sintética sea la única referencia USER total). No cambiar TEST-006-134/136/137 ni el PASS de caso03. Evidencia saneada: vidence/TESTER-Chat68-case04-fix44-preparation-only-20261206.json, SHA-256 $sha. QA_PASSED=NO; READY_TO_CLOSE=NO.
### TEST-006-139 — Chat68 casos16–17 — preflight y consultas en @browser — 2026-12-07 · America/Mexico_City

Usé el tab @browser de Faro en `http://localhost:4200/administracion-accesos`. El composer estaba vacío y no abrí conversaciones previas. La identidad QA no estaba visible; tampoco pude verificar SHA/manifest de la API ni que este runtime estuviera conectado al entorno aislado con los dos roles sintéticos documentados por Development. El tablero visible indica catálogo compartido (5 aplicaciones, 13 roles, 93 usuarios), por lo que no acredita la precondición aislada.

Ejecuté una vez cada consulta autorizada:

| Caso / consulta | Resultado visible | Dictamen |
|---|---|---|
| 16 — `Dame la descripción del ROL User` | Una tarjeta para `User · TPRefacciones` con descripción visible. No distinguió dos apps ni pidió seleccionar aplicación. | **BLOCKED** para adjudicación funcional: el runtime no acredita las dos filas sintéticas esperadas. Observación conservada; no se marca FAIL de producto. |
| 17 — `Dame la descripción del ROL User en EL FARO` | «No encontré registros activos que coincidan con esa consulta». | **BLOCKED** por ausencia no verificada del rol sintético ELFARO en este runtime. |
| 17 — `Dame la descripción del ROL User en ELFARO` | «No encontré registros activos que coincidan con esa consulta». | **BLOCKED** por ausencia no verificada del rol sintético ELFARO en este runtime. |

Las acciones de envío se realizaron una vez por formulación y la UI mostró las tres respuestas. Status HTTP, `X-Faro-Agent-Calls`, identidad del runtime y SHA de paquete **NO_OBSERVADOS**. No seleccioné referencias ni abrí contenido de conversaciones previas; no hice SQL, DML ni cambios de datos.

Para un retest válido se requiere que Development/Coordinator proporcione un runtime Angular→API DEV realmente aislado que contenga las dos filas `User` sintéticas previamente documentadas, confirme SHA/manifest activo y permita abrir chat limpio. No se traslada el PASS del harness LocalDB a esta prueba. Evidencia saneada: `evidence/TESTER-Chat68-cases16-17-browser-20261207.json`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Proveer runtime QA aislado casos16–17 | Coordinator | BLOCKED hasta runtime con ambas filas sintéticas y candidata identificada | Sin acción directa ahora; el equipo debe acreditar aislamiento/dataset antes de volver a pedir consultas. |

`QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### TEST-006-139 — Chat68 casos19/20, cotejo offline T066 fix36 — 2026-12-07 · America/Mexico_City

Revisé únicamente el raw existente vidence/TESTER-Q022-fix36-full-20261206.json (77 registros; SHA-256  FF00164484ACDF96EAAEF3F1823D9153B6B861BC913E245473AF3F450735EA5) y la adjudicación T066 (SHA-256 5B9672F355086FA1911CB4168D20DFEF898B9A053F21500C301B554C26D15E2D). El raw declara que no conserva prompts/respuestas/filas ni hmacKey; los registros son por categorías de consulta global y no contienen IDs específicos Chat68 19/20. La adjudicación previa ya clasifica globales APP/SCREEN/ROLE como PARTIAL por no preservar comparación exact-set.

| Caso | Expected PO | Dictamen offline | Motivo / artefacto mínimo faltante |
|---|---|---|---|
| 19 | Exact-set de aplicaciones: HINEBA, HINEBAAPP, SPEC006CHAT68QA App A, SPEC006CHAT68QA App B | **BLOCKED** | Sin miembros de respuesta ni clave HMAC no se puede verificar pertenencia exacta; falta una bandera de comparación xactSetMatches computada en memoria para este caso y las flags de filtro/status/Foundry, o prueba de membresía equivalente. |
| 20 | Exact-set HINEBA sin asignaciones: HINADMIN, HINVENTAS, SPEC006CHAT68QA_ADMIN | **BLOCKED** | Conteo/HMAC global no demuestra el set ni ausencia de asignaciones; falta la bandera xactSetMatches calculada en memoria con scope HINEBA y condición sin asignaciones, más flags de filtro/status/Foundry, o prueba equivalente. |

**Dictamen Tester:** ambos casos continúan BLOCKED; el expected PO no basta para reconstruir las identidades que el raw omitió. No repetí T066, no abrí API/Angular, no ejecuté consultas ni inspeccioné filas. No cambié otros reportes/roles. Candidata vinculada: fix36 paquete SHA AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE. Evidencia de esta adjudicación vidence/TESTER-Chat68-cases19-20-T066-fix36-offline-20261207.json, SHA-256 $sha.
### TEST-006-140 — Chat68 caso62 fix62, preflight IAB sin sesión QA — 2026-12-07 · America/Mexico_City

La asignación pidió repetir en una misma conversación nueva «¿Qué pantallas tiene la aplicación?» y luego «HINEBA.», verificando solo el catálogo de pantallas HINEBA y que no aparezca otra aclaración. Abrí Faro por Codex Desktop @Browser (IAB) en $(System.Collections.Specialized.OrderedDictionary.frontend). La ruta redirigió a /login; el único control ofrecido correspondía a una continuación de Google del perfil personal del PO, no a una sesión QA identificable. No la seleccioné y no usé credenciales ni el Chrome personal.

No se inició conversación ni se enviaron turnos ( ). Status HTTP funcional y Foundry: NO_OBSERVADOS. El paquete fix62 declarado por Development es $(System.Collections.Specialized.OrderedDictionary.candidatoDeclaradoDevelopment) con manifest $(System.Collections.Specialized.OrderedDictionary.manifestDeclaradoDevelopment), pero no pude comprobar la versión desde una sesión Angular autenticada. El resultado es **BLOCKED antes de ejecutar**, no FAIL funcional.

Para reanudar: habilitar una sesión QA autorizada en IAB/Codex Desktop, con conversación vacía iniciable y señal observable de identidad de la candidata; después ejecutar ambos turnos una sola vez en la misma conversación. No se ejecutó SQL ni se modificaron datos/fixture. Evidencia saneada vidence/TESTER-Chat68-case62-fix62-iab-login-block-20261207.json, SHA-256 $sha.


### TESTER-T079 — Observaciones exploratorias de sinónimos; identidad DEV no verificada — 2026-12-07

Por la solicitud del PO observé en Angular 132 formulaciones filtradas (22 por entidad) y controles TURNNO/errata. La candidata no pudo verificarse durante esta sesión: CURRENT_TASK vigente registra que el rollback SSH de fix64 tuvo timeout y que la identidad de DEV quedó NO VERIFICADA; instruye no iniciar QA hasta confirmar release activo. Por eso estas salidas son observaciones exploratorias, no PASS/FAIL atribuibles a SHA alguna. Las ejecuciones posteriores a la condición de bloqueo ya ocurrieron; no repetirlas en un runtime sin identidad.

Conteos/observaciones visibles: 22 envíos por cada entidad; todos mostraron respuesta, conteo de referencias esperado y los marcadores que el runner comprobó. Compañías queda además sin exact-set por frase: solo se comprobó el marcador sintético y conteo 2; la identidad del segundo miembro no se conservó para cada respuesta. Aplicaciones, pantallas, roles, usuarios y dispositivos mostraron conteos/marcadores configurados. No se capturaron cuerpos completos. Los 3 prompts TURNNO mostraron la misma pantalla sintética TURNNO con una referencia; no hubo baseline independiente. El control positivo App A devolvió su pantalla sintética. Erratas ususario/ussuario mostraron el mensaje de rechazo seguro sin ejecutar búsqueda; hallazgo exploratorio, no se atribuye al candidato. Una búsqueda directa ROLE sin app pidió aclaración; con filtro App A mostró el rol sintético.

Status HTTP y Foundry no son observables en este UI y quedan NO_VERIFICADOS, no cero. La corrida no completa la matriz de globales, búsquedas directas y todas las direcciones Q023. No hubo SQL/DML/cambio de fixture, permisos ni producción.

**Dictamen Tester:** T079 formal **BLOCKED** hasta que Development/Coordinator verifique la candidata activa, source pull y SHA/manifest conforme CURRENT_TASK. Tras ese gate, ejecutar la matriz formal aplicable sin reutilizar estos resultados como PASS. Evidencia exploratoria por frase: evidence/TESTER-T079-six-entities-synonyms-fix-c633-20261207.json, SHA-256 D82B56066DD905BEA1384CDE0ADF93757D25240BC346FA616450CAADD717F1C3; candidata al momento de QA: UNVERIFIED.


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