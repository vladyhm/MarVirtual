# CURRENT_TASK — SPEC 005 Explorador de accesos

**Estado:** `CLOSED` por excepción PO · **Nivel:** L3 · **Responsable actual:** Coordinator (cierre formal autorizado; QA incompleta conservada).
**Fecha/zona:** 2026-12-02 · America/Mexico_City.

## Objetivo de la tarea

El Product Owner autorizó «Adelante con el desarrollo» para el SPEC 005: ampliar
el chat actual para buscar/recorrer las seis relaciones en sólo DEV, conservando
la composición aprobada sin cambio visual. Incluye Angular, Mantarraya en
`D:\Proyectos\API_dev`, scripts/migración bajo `MARVIRTUAL`, y candidato DEV
según el Plan. Producción queda excluida. Estado vigente al 2026-12-02:
T028 y T038 `PASS`; T034 `PARTIAL`; T043 y el preflight SQL `BLOCKED`. La
reconciliación más reciente al final de este archivo es la fuente de estado.

**Extensión PO 2026-12-02:** consulta explícita de Email/Phone para un usuario
determinado. Responsable Development: T040/T041/T042; QA Tester T043 queda
posterior al preflight. Se limita a `security.Users` activa, no bloqueada y no
eliminada; revela sólo el campo pedido y aclara homónimos antes de mostrarlo.
No modifica Angular visual, login, permisos, Foundry ni producción.

## Artefactos de decisión

- `specs/005-explorador-accesos/spec.md`
- `specs/005-explorador-accesos/clarify.md`
- `specs/005-explorador-accesos/plan.md`
- `specs/005-explorador-accesos/tasks.md`
- `specs/005-explorador-accesos/analysis.md`
- `specs/005-explorador-accesos/tests/test-plan.md`
- Modelo, investigación, quickstart y contrato enlazados desde el Plan.

## Base confirmada

El diagrama E-R del PO define las seis relaciones esperadas y la inspección
read-only de `MarVirtualDb_Dev` identificó PK/FK para ellas. `Users.CompanyId`
apunta a `REFA.Companies`, no a `GeneralCompanies`, por lo que el alcance por
compañía para usuarios no se presume. El chat sigue usando Mantarraya/RAG-
MarVirtual; producción queda excluida. SPEC 004 queda cerrada e inmutable.

## Bloqueos/decisiones

- Q-001..Q-005: resueltas por el PO; Q-005 validada en DEV por metadata y
  definición de `DeviceRegistration_Upsert`; consultar
  `specs/005-explorador-accesos/clarify.md`.
- Preflight T002: snapshot Mac traído a
  `D:\Proyectos\API_dev\comparaciones\spec005-20261201-183035`, SHA-256
  registrado en Tasks. Cuatro archivos de RAG coinciden; se conservan cuatro
  diferencias de archivos de catálogo compartido. `Utilerias` 6/6 y
  `Hineba.AlphaInventory` 2/2 coinciden; Git `NO_DISPONIBLE`.
- El modelo actual de conversaciones no almacena selecciones; la persistencia
  aprobada se añadirá bajo `MARVIRTUAL` con migración y reversión, antes del
  despliegue. No se aplicó SQL en esta actualización documental.
- La autorización PO cubre el alcance de SPEC 005; la puerta de QA sigue
  requiriendo candidato, fixtures, cuentas/canal y acuse independiente Tester.
- Snapshot pre-cambio para la extensión de contactos: carpeta nueva
  `D:\Proyectos\API_dev\comparaciones\20261202-140548-user-contact`; tar SHA-256
  `78022357E0C65E44306C0CE9DEB9F4ED080D2092F554C7D733A7EA64C9CDBB1F`.
  `RagMarVirtualController.cs` activo en Mac y local coincide en
  `B57017386E1C005DD19DF78A18F2B1D3A0D441E09613A1BB3709C19BCBAFBAEE`.
  Ningún cambio de API para contactos se ha aplicado aún.

## Tester

Acuse de Tester: **no disponible; todavía no se solicita IN_QA**. No se fijó
candidato, versión, URL, build, cuentas ni fixtures. Matriz:
`specs/005-explorador-accesos/tests/test-plan.md`.

## HMS

| Estado | Actor | Resultado |
|---|---|---|
| DRAFT | Coordinator | Paquete SDD en preparación para revisión PO. |
| IN_DEVELOPMENT | Product Owner / Coordinator | Autorización explícita «Adelante con el desarrollo»; preflight T002–T005 completado. |

## Handoff de implementación visual

- **T027:** implementado como componente standalone Angular con seis entidades,
  relaciones y copy de Figma `18:336`; usa glifos Tabler existentes en la
  plantilla. No invoca servicios ni cambia API/SQL.
- **T028:** `PARTIAL`. En la sesión ya autenticada se inspeccionó
  `/administracion-accesos` en desktop (DevTools 1440×900) y móvil (390×844).
  En 1440×900 se observó el bloque con su composición; el viewport físico
  disponible recortó la última tarjeta y el diagrama presenta desplazamiento
  horizontal. En 390×844, el bloque mide 364 px, el diagrama 920 px, el
  contenedor ofrece desplazamiento horizontal y la página exterior conserva
  `scrollWidth` de 364 px. Los valores `Computed` de color, familia, tamaño y
  peso coinciden con Figma: #4b5563 / Instrument Sans 12 px 500 para título y
  subtítulo; #1e40af / Instrument Sans 12 px 500 para etiqueta; #1a1b22 / Wix
  Madefor Display 15 px 600 para títulos de entidad. `document.fonts.check` dio
  `true` para ambas familias; los íconos computan `tabler-icons` con glifos de
  la plantilla. Las capturas se observaron en la sesión de navegador pero no
  quedaron persistidas en un archivo; Figma no ofrece frame móvil. Por ello la
  comparación completa queda `PARTIAL`, no `PASS`.
- Reporte técnico: `handoffs/005-explorador-accesos/DEV_REPORT.md`.

## Handoff a Coordinator

- Development termina su verificación en esta sesión con T028 `PARTIAL` y deja
  el detalle en `DEV_REPORT.md`.
- Coordinator debe reconciliar los estados de T028 en `specs/005-explorador-accesos/tasks.md`
  y `analysis.md` con el reporte técnico, preservando `PARTIAL`; no declarar
  PASS/QA ni cambiar diseño o alcance con esta evidencia.

Estado histórico previo al bloque funcional: en esa fase no se habían ejecutado pruebas funcionales. La actualización vigente de Development registra la implementación y el despliegue del candidato v5.

## Autorización acotada posterior

El PO solicitó el 2026-12-01 implementar la sección visual de cabecera
«Entidades y sus relaciones» según Figma `18:336`. Se registra como aprobación
del bloque independiente B-005-006/T027 únicamente. No aprueba el resto del SPEC,
no activa las consultas del explorador y no permite cambiar API/SQL.
T028 deja evidencia técnica de navegador y computed styles, pero el cotejo
visual completo espera capturas persistidas y una referencia móvil si se exige
comparación móvil estricta. Q-005 y la aprobación general permanecen pendientes.

## Estado vigente de Development — 2026-12-01 19:30:46 -06:00

Development autorizada para funcionalidad de SPEC 005 por el PO («Adelante con el desarrollo»). La API implementada desde `D:\Proyectos\API_dev` y el candidato `mantarraya-dev:rel-c34b39f9f6d5207c223d1008fe56030695482892623b0a0bebf543a51bbe03c9` están desplegados; paquete SHA-256 `C34B39F9F6D5207C223D1008FE56030695482892623B0A0BEBF543A51BBE03C9`. Preparar, Enviar, Estado y la build del proyecto se completaron; Swagger responde. La implementación incluye los seis pares, relación efectiva de pantallas, autorización por solicitud, filtros activos, contexto por conversación y continuidad sin Foundry.
el-c34b39f9f6d5207c223d1008fe56030695482892623b0a0bebf543a51bbe03c9 (paquete SHA-256 C34B39F9F6D5207C223D1008FE56030695482892623B0A0BEBF543A51BBE03C9). Preparar, Enviar, Estado y la build del proyecto se completaron; Swagger responde. La implementación incluye los seis pares, relación efectiva de pantallas, autorización por solicitud, filtros activos, contexto por conversación y continuidad sin Foundry.

- Rutas: POST /api/RAG-MarVirtual/chat, /context/clear, /conversations/list, /conversations/open.
- SQL 003 está aplicado sólo en MarVirtualDb_Dev; reversión creada y no ejecutada.
- Resultado de smoke Development: el listado de aplicaciones activas devolvió seis aplicaciones y una continuación gramatical plural. No consultó personas; no es QA.
- API: build sin errores; filtro SPEC005 35/35; regresión Foundry/SQL SPEC004 7/7. Angular build sin errores, con los avisos de presupuesto registrados en DEV_REPORT.md.
- Harness sintético (D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\900_SPEC005_IntegrationHarness.sql) no pudo probarse porque el principal SQL recibió error 229 al insertar en security.Applications. FixtureRowsAfterRollback=0; ningún dato ficticio quedó en la BD. No se aplicó GRANT.
- **Puerta vigente:** READY_FOR_QA = NO. Se requiere resolver acceso controlado de fixture y dejar acuse de Tester con versión/candidato, cuenta o sesión accesible, URL/proxy y matriz enlazada. La ausencia de estas pruebas no convierte los casos en PASS.
- T028 visual continúa PARTIAL; no hubo cambios visuales ni se actualizó su captura base.

Reporte técnico: handoffs/005-explorador-accesos/DEV_REPORT.md.
Matriz de casos: specs/005-explorador-accesos/tests/test-plan.md.

## Preflight independiente y retest T028 — 2026-12-02

- **Versión/candidato:** Development ya reportó imagen `mantarraya-dev:rel-c34b39f9f6d5207c223d1008fe56030695482892623b0a0bebf543a51bbe03c9`, SHA-256 de paquete `C34B39F9F6D5207C223D1008FE56030695482892623B0A0BEBF543A51BBE03C9`. Tester aún debe confirmar esa misma versión desde el candidato accesible en su entorno, no sólo Swagger.
- **Cuentas/roles:** Development prepara y entrega cuentas Faro de prueba por un canal autorizado; no se registran secretos en este archivo. Si falta designar/aprobar el canal, corresponde al Product Owner esa decisión puntual. Tester debe confirmar login propio para los roles requeridos.
- **Fixtures/datos reset:** Development prepara script persistente y repetible de seed/reset para casos sintéticos. Los harnesses transaccionales previos no acreditan reset de fixtures por QA. Tester ejecuta el reset desde su entorno y registra evidencia.
- **Referencias/capturas:** Development conserva Figma `18:336` como referencia aprobada y persiste capturas del candidato para escritorio y viewport estrecho, con navegador, dimensión y estado identificados. No existe frame móvil aprobado; se evalúa el autoajuste web en los tamaños definidos sin inventar comparación pixel-perfect.
- **Acuse Tester:** pendiente de que Tester, desde su propio entorno, abra el candidato, complete login/roles, reinicie los datos y abra Figma/evidencia. Registrar acuse y enlace a `specs/005-explorador-accesos/tests/test-plan.md` antes de `IN_QA`.
- **Repetición programada como tarea de flujo:** cuando los cuatro prerrequisitos anteriores estén acreditados, Tester ejecutará el retest independiente de T028 y pruebas funcionales obligatorias que quedaron bloqueadas por preparación. Hasta entonces T028=`PARTIAL`, `READY_FOR_QA=NO`; no se simula PASS ni se usa sesión/equipo PO.

## Solicitud visual puntual del Product Owner — 2026-12-02

Retirar únicamente las tarjetas «Alta de usuarios» y «Alta de aplicación» que
marcó en la captura. El mapa de entidades y el chat permanecen. Tarea T029 en
`specs/005-explorador-accesos/tasks.md`; cambio aplicado en
`MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`.
T028 conserva `PARTIAL`; esta petición no aprueba un rediseño ni altera sus
prerrequisitos de QA.

También se autorizó que el panel de mensajes avance al final al enviar/recibir
un mensaje y al abrir un historial; T030 registra el cambio funcional sin
alterar estilos ni estructura visual.

## Corrección aplicada y candidata vigente — 2026-12-02

Development implementó y desplegó la corrección de búsqueda nominal del SPEC 005 y el autodesplazamiento del chat al último mensaje (T030). La búsqueda «Busca al usuario vladyhm» preserva el filtro de sujeto, pide escoger entre cuentas homónimas y evita devolver el catálogo completo. El chat baja al final al enviar/recibir y al abrir una conversación.

- API candidata activa: `mantarraya-dev:rel-4036c9471773c389914fa01bd2e7c14f6e9385e3e279147771adfae0e0350304`.
- Paquete SHA-256: `4036C9471773C389914FA01BD2E7C14F6E9385E3E279147771ADFAE0E0350304`; Swagger responde en DEV.
- Verificación Development: SPEC005 36/36; build Angular PASS, con avisos de tamaño registrados en `DEV_REPORT.md`.
- El smoke desde Angular no se pudo comprobar por separado: el navegador bloqueó el acceso a la sesión autenticada del PO; queda para Tester en su propio entorno. `READY_FOR_QA` sigue NO y T028 sigue `PARTIAL`.

Detalle y límites: `handoffs/005-explorador-accesos/DEV_REPORT.md`. Matriz: `specs/005-explorador-accesos/tests/test-plan.md`.

Actualización DEV del 2026-12-02. Candidata activa rel-431887e3401ad5bdfb462d10e786162482782ecb110b053161ec2448f85b5650 para la aclaración de usuario en pantallas ELFARO. Swagger disponible y regresión técnica 37/37. Detalle en DEV_REPORT.md. QA autenticado pendiente.

### Verificación desde Angular solicitada por el PO — 2026-12-02 · America/Mexico_City

Preflight técnico de Development. La ruta Angular devolvió HTTP 200, Swagger de RAG-MarVirtual devolvió HTTP 200 y POST /api/RAG-MarVirtual/chat a través del proxy Angular devolvió HTTP 401 sin sesión. El recorrido autenticado queda BLOCKED. En el archivo local de credenciales, la entrada de ELFARO corresponde al operador del PO. No se encontró una cuenta Google de QA vinculada y habilitada como administradora de Faro con acceso disponible por el canal autorizado. Los fixtures transaccionales previos ya se revirtieron. Se requiere una sesión propia de QA y un sujeto sintético con pantallas efectivas conocidas para ejecutar los dos turnos y cotejar el resultado. Esto no constituye acuse de Tester ni cambia READY_FOR_QA.

API DEV actualizada el 2026-12-02 con la corrección del conector «de». Paquete activo 00FDD8BAFBB8C5A37F6983FEFAF9A0E78ABC786EEA33E2A3EBB0002024916C9C. Evidencia de Development en DEV_REPORT.md. QA autenticado sigue pendiente.

Candidata DEV actualizada para el catálogo REVANNCHA. SHA-256 37EE398FD777A4C1F3C28E8345BC707A1F8574789ECDEF226581A1DC3BAA59FC. Swagger disponible. Evidencia y alcance de pruebas en DEV_REPORT.md.

## Adenda del Coordinator — 2026-12-02 · America/Mexico_City

B-005-007 documentado en SPEC 005 (FR-021 y SC-013), Plan, Tasks, contrato,
Analyze y matriz T005-27 a T005-31. Pendiente de aprobación para implementar y
preparación de QA con cuenta propia y fixture reiniciable. Esta adenda no
cambia el estado del desarrollo previo ni los dictámenes de pruebas previas.

B-005-007 aprobado por el PO el 2026-12-02. Implementación candidata en DEV con SHA-256 697C75D6EFCB9848FB1524FE12E46FE20545BA660DEED313EF2017EF7C97BE17 y fixtures SPEC005PQA activos y reiniciables. Evidencia en DEV_REPORT.md. El acceso de navegador a la sesión personal designada fue rechazado previamente por revisión automática. Falta QA autenticada y acuse para promover.

## Suite autónoma y seguimiento de cuenta — 2026-12-02 · America/Mexico_City

El piloto B-005-008 tiene comando en la matriz. Development lo ejecutó sin
sesión del PO; 79 PASS en la repetición posterior a la corrección, incluida
T005-09, que falló en el intento anterior. Evidencia:
evidence/suite-20261202-selection/cases.csv y version.csv.
Tester debe repetir el comando desde su entorno y registrar su acuse aquí.
Development prepara la cobertura faltante identificada en DEV_REPORT.md
y Coordinator la mantiene abierta en T037. READY_FOR_QA continúa pendiente.
No se cambió el dictamen de Google real ni el cotejo visual independiente.

### Estado posterior a la última repetición

Reporte actualizado: evidence/suite-20261202-final/cases.csv y version.csv.
84 PASS técnicos. T005-09 corregido y desplegado exclusivamente en DEV.
Tester aún debe acreditar repetición propia. Development prepara las brechas
indicadas en DEV_REPORT.md y conserva Google real separado.

## Handoff de regresión de rol en navegador aislado — 2026-12-02

- **Responsable actual:** Development, tarea T038. Preparar la ejecución Angular
  en navegador limpio con perfil temporal, mocks de identidad/respuestas sólo en
  el harness local, datos sintéticos reiniciables y evidencia por caso. No tocar
  el login de Faro DEV/producción ni invocar Google, Foundry, SQL real o la
  sesión del PO.
- **Versión API activa:** `mantarraya-dev:rel-8aa127a957b618efcbdfd550e9aaacc488617938c7e6a1cbfdbe5941af023cc8`, paquete SHA-256
  `8AA127A957B618EFCBDFD550E9AAACC488617938C7E6A1CBFDBE5941AF023CC8`.
  Development comprobó Swagger y el snapshot posterior. La versión del build
  Angular de pruebas debe quedar registrada por T038 antes del handoff a Tester.
- **Ruta propuesta del harness:** `http://127.0.0.1:4305/administracion-accesos`;
  T038 debe verificarla y entregar el comando real. El candidato Angular en
  navegador limpio todavía no está listo.
- **Comando existente:**
  `pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1 -ApiSource D:\Proyectos\API_dev -ReportDirectory <directorio-nuevo>`.
  Sus casos Angular actuales usan TestBed/jsdom y no cumplen el requisito de
  navegador limpio ni las nuevas consultas de descripción; no es evidencia QA.
- **Pruebas añadidas a la matriz:** T005-32 «Dame la descripción del ROL User»
  y T005-33 «Dame la descripción del ROL User en EL FARO». Tester debe comprobar
  que se muestra la descripción del rol y no coincidencias de cuentas, y que
  el segundo caso conserva `ELFARO`.
- **Siguiente responsable:** al entregar T038, Tester toma T039, abre la versión
  en su propio navegador limpio, ejecuta reset y registra hash, comando y
  evidencia en `handoffs/005-explorador-accesos/TEST_REPORT.md`. La regresión
  Angular está `BLOCKED` hasta esa ejecución independiente.
- **Google real:** fuera de esta prueba y con evidencia separada; no se usa ni se
  simula para pasar T005-32/T005-33.
- **Acuse Tester:** pendiente; `READY_FOR_QA` no se promueve por esta preparación.

## Preflight SQL DEV requerido con SSMS cerrado — 2026-12-02 14:31 · America/Mexico_City

Se aplica el requisito permanente de [`handoffs/WORKFLOW.md`](../WORKFLOW.md#preflight-sql-dev-para-spec-que-requieren-consultar-o-migrar) a SPEC 005.

| Campo | Evidencia / estado |
|---|---|
| Entorno | Windows del proyecto; `sqlcmd` v15.0.1300.359 instalado. |
| SSMS | **BLOCKED**: al comprobar había un proceso SSMS con dos ventanas abiertas, ambas con cambios sin guardar. El PO autorizó cerrarlo, pero CUA no pudo activar las ventanas porque estaban minimizadas; no se forzó el cierre ni se descartaron cambios. |
| Túnel | Puerto `127.0.0.1:11433` escuchando (`Test-NetConnection` = True). |
| Autenticación solicitada | SQL Server, usuario `marvirtual_dev`, base `MarVirtualDb_Dev`; no se usó autenticación integrada ni `sa` para esta comprobación. |
| Almacén de secretos | No disponible para lectura en esta sesión: no está instalado `Get-Secret`/SecretManagement y no apareció una entrada coincidente en los destinos de Credential Manager consultados. No se leyó ni imprimió ningún valor. |
| `sqlcmd` read-only | **BLOCKED / no ejecutado**: condiciones exigidas no satisfechas (SSMS abierto y contraseña no accesible desde almacén autorizado). Por tanto, base/usuario efectivos y permisos de `marvirtual_dev` permanecen sin confirmar con el método requerido. |
| Migración 008 | Ya se había ejecutado antes de esta regla desde SQL Manager; esa conexión se mostraba como `sa`. No se presenta como ejecución autenticada por `marvirtual_dev` ni como evidencia de este preflight. No se repitió ni se cambió nada. |
| Responsable / acción | PO o custodio del almacén: cerrar SSMS (o restaurar las ventanas para que CUA pueda cerrarlo sin descartar cambios) y hacer accesible `marvirtual_dev` mediante el almacén autorizado. Development repite `sqlcmd`, identidad y permisos de migración aprobados. |
| Alcance del bloqueo | Bloquea únicamente validaciones y operaciones que necesiten conexión SQL directa con `marvirtual_dev`; suites locales aisladas, Swagger y pruebas sin acceso directo SQL continúan. El endpoint DEV existente ya tiene su runtime y no se alteró. |

Comando previsto, sin contraseña: `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;"`. La contraseña se leerá del almacén autorizado y se pasará solo por el mecanismo efímero de proceso compatible con sqlcmd; nunca mediante `-P`, archivo o reporte. El resultado actual del preflight es **BLOCKED**, no PASS.

## Revisión de cierre y suite de Development — 2026-12-02 · America/Mexico_City

Evidencia de la repetición local previa al cierre: `evidence/suite-20261202-preclose/cases.csv`
y `version.csv` (inventario/hash de scripts). Development ejecutó la suite con:

```powershell
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1 -ApiSource D:\Proyectos\API_dev -ReportDirectory D:\Proyectos\MarVirtualPlatform\handoffs\005-explorador-accesos\evidence\suite-20261202-preclose
```

| Capa | Resultado | Límite |
|---|---|---|
| Mantarraya + LocalDB sintético | **39 PASS** | Evidencia de Development; no sustituye Tester. |
| Regresión SPEC 004 | **7 PASS** | Evidencia de Development; no sustituye Tester. |
| Casos SPEC 005 backend | **43 PASS** | Evidencia de Development; no sustituye Tester ni recorrido autenticado Angular. |
| Angular | **FAIL del ejecutor** `-1073740791`; **BLOCKED** sin resultados por caso | El proceso terminó en `Building...`; `Angular.log` no muestra aserciones y no se generó `angular.json`. No se clasifica como defecto funcional probado ni como PASS. |
| Preflight SQL directo | **BLOCKED** | SSMS cerrado y túnel arriba, pero no hay almacén de secretos autorizado accesible para `marvirtual_dev`; no se usó `sa` ni autenticación integrada. |

**Acciones antes de cierre normal:** Development completa T038 (harness Chromium limpio,
reset, datos y respuestas sintéticas, smoke), corrige o identifica el ejecutor Angular
y registra candidato/comando reproducibles; Tester ejecuta T039, T036 y los casos
pendientes T034/T043 en su propio entorno y actualiza sólo `TEST_REPORT.md`. El
preflight SQL requiere que el custodio habilite la credencial en el almacén autorizado;
Development repetirá entonces `sqlcmd` con SSMS cerrado y dejará identidad/resultado,
sin revelar el secreto. T028 permanece `PARTIAL`. `READY_FOR_QA` y cierre normal no
están acreditados. No se usó Chrome, Google ni sesión personal del PO.

## Estado del retest independiente — 2026-12-02 · America/Mexico_City

El retest avanzó en las capas que no dependen del inicio Google, de datos
personales ni de SQL DEV. No cambia el estado general `IN_DEVELOPMENT`.

| Tarea/capa | Estado actual | Evidencia / responsable siguiente |
|---|---|---|
| T036 suite autónoma | `PASS` · 92 casos | Tester ejecutó con salida aislada: 3 Angular TestBed, 39 LocalDB, 7 SPEC 004 y 43 SPEC 005. `handoffs/005-explorador-accesos/evidence/suite-20261202-tester-escalated/`. No es llamada al contenedor DEV. |
| T038 harness | `PARTIAL` | Development entregó build/hash, script, URL y smoke. Falta gestión automatizada de perfil temporal y captura por caso. Development conserva la tarea abierta; detalles en DEV_REPORT. |
| T039 T005-32/33 | `PASS` para el comportamiento consultado | Tester abrió una pestaña IAB nueva, sin Google ni Chrome personal, reinició desde estado sin conversaciones y ejecutó ambas frases. Evidencia: `evidence/angular-browser-tester-20261202.md` y `TEST_REPORT.md`. Mock sintético: no acredita API real. |
| T034 T005-27 a T005-31 | `PARTIAL` | La suite local/Angular cubre parte del formato; no se ejecutó cada recorrido en candidato Angular DEV ni el cotejo visual independiente. Sigue con Coordinator/Tester según matriz. |
| T028 / T005-31 visual | `PARTIAL` | Faltan capturas persistidas por viewport y comprobación de Tester de colores/tipografía. No marcar PASS. |
| T043 contacto desde Angular DEV | `BLOCKED` | Falta escenario de QA con cuenta sintética y fixture de contacto reiniciable en el candidato DEV. La suite LocalDB es PASS de contrato, no reemplaza Angular. Responsable: Development prepara; Tester repite. |
| Preflight SQL DEV | `BLOCKED` | No se ejecutó `sqlcmd` con SQL auth porque el almacén autorizado no es accesible desde esta sesión. Sin `sa`, autenticación integrada ni SSMS sustituto. Responsable: custodio del secreto/Development cuando exista lector autorizado. |
| Google real | `NO EJECUTADA` | Prueba de integración separada; responsable y evidencia independientes. |

**Acuse Tester:** build `spec005-harness`, URL
`http://127.0.0.1:4305/administracion-accesos`; comando y reset registrados en
`evidence/angular-browser-tester-20261202.md`. Se comprobó que puede abrir la
ruta en una pestaña aislada y que el escenario sintético se reinicia. Este acuse
se limita a T005-32/33 y no promueve la suite completa a `IN_QA`.

**Siguiente paso:** Development completa la parte pendiente de T038 y prepara
precondiciones de T034/T043; Tester ejecuta sólo esos casos cuando la versión,
fixture y canal de QA estén disponibles. Coordinator conserva T028 `PARTIAL`,
SQL `BLOCKED` y la puerta `READY_FOR_QA` cerrada hasta contar con evidencia.

## Retest consolidado tras cambio de IP del túnel — 2026-12-02

La Mac DEV se verificó en `192.168.3.188`; el SSH preexistente dejó los
forwards `127.0.0.1:11433` y `127.0.0.1:15009` escuchando. El comando de estado
del runbook confirmó Swagger; `/swagger/RAG-MarVirtual/swagger.json` respondió
con título `RAG-MarVirtual` y `/api/RAG-MarVirtual/chat`. Esto solo confirma
disponibilidad del API.

| Caso | Verificado | Pendiente concreto, responsable y desbloqueo |
|---|---|---|
| T038 | Build sintético, hash y smoke T005-32/33 están en `DEV_REPORT.md`; Tester ejecutó ambas frases en navegador aislado. | `PARTIAL`: Development automatiza el perfil Chromium desechable y guarda capturas por caso. |
| T028 | Tester comprobó 1440×900 y 390×844; scroll interno, colores y overflow constan en `evidence/retest-20261202-t038-t028-t043-t034.md`. | `PARTIAL`: faltan las fuentes aprobadas cargadas y capturas persistidas. Development corrige recursos/captura; Tester repite comparación de valores efectivos. |
| T034 | Tester ejecutó API SPEC005 43 PASS, regresión SPEC004 7 PASS y Angular TestBed 3 PASS. | `PARTIAL`: falta fixture reiniciable y recorrido Angular integrado con API DEV para los casos T005-27…31. Development entrega candidato/datos; Tester ejecuta. |
| T043 | Resolver sintético cubre Email/Phone; Swagger DEV responde. Sin consulta de contacto real. | `BLOCKED`: Development prepara sujeto sintético reiniciable y acceso QA independiente; Tester verifica Email, Phone y homónimo. |
| Preflight SQL | Forward 11433 disponible; el registro previo indica SSMS cerrado. | `BLOCKED`: custodio habilita acceso al secreto autorizado `marvirtual_dev`; Development corre `sqlcmd` read-only y confirma base/usuario/permisos. No usar `sa` ni autenticación integrada. |

Evidencia consolidada: `handoffs/005-explorador-accesos/evidence/retest-20261202-t038-t028-t043-t034.md`.
T038/T028/T034 continúan `PARTIAL`; T043/SQL `BLOCKED`; SPEC permanece
`IN_DEVELOPMENT`, sin promover `READY_FOR_QA` ni cerrar. No se usó sesión,
Chrome ni Google del PO.

## Ejecución actual por rol, sin cambios al SDD — 2026-12-02

Se conservó SPEC 005 en `IN_DEVELOPMENT`; no se ejecutó Analyze, no se editaron
SPEC/Plan/Tasks/matriz ni se cambió el selector de `.specify/feature.json`
(sigue seleccionando 006). Las adendas a `DEV_REPORT.md` y `TEST_REPORT.md`
contienen resultados separados y enlaces a la evidencia.

### T038 / T039: harness aislado y primera corrida independiente de Tester

- Development dejó disponible
  `specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1`.
  Ejecuta `npm run build -- --configuration spec005-harness`, sirve sólo por
  loopback en puerto efímero, abre Chrome 158.0.8127.38 con perfil temporal,
  usa fixtures sintéticos, verifica cada respuesta, captura cada caso y limpia
  perfil/procesos al terminar. No usa Google, Chrome personal, Foundry, SQL ni
  Mantarraya DEV.
- Primera corrida Tester: `FAIL` del ejecutor, cero casos; 4305 estaba ocupado.
  No se detuvo el proceso desconocido. Evidencia:
  `evidence/angular-browser-tester-20261202-run1/failure.json`.
- Desarrollo cambió el harness al puerto dinámico y ejecutó su smoke. Tester
  volvió a iniciar desde cero con perfil limpio:
  `pwsh -NoProfile -File specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1 -Role Tester -EvidenceDirectory 'handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202-run4'`.
  URL observada `http://127.0.0.1:34314/administracion-accesos`; el puerto es
  efímero. Hashes del build, reporte y capturas se encuentran en
  `evidence/angular-browser-tester-20261202-run4/report.json`.
- T005-33 pasó en la presentación aislada: «Dame la descripción del ROL User
  en EL FARO» mostró ELFARO y la descripción sintética del rol, sin coincidencias
  de cuentas. Captura `T005-33.png`, SHA-256
  `3DBF2AAE1F13B14F8B6AA2B48A16D1E2D60828E0CA014B690816076A776400F2`.
  T005-32 también pasó y conservó SPEC005PQA_APP_A. Este resultado verifica
  Angular con respuestas controladas; no valida el resolver/SP del API.
- El runner guarda capturas por caso en desktop/narrow y pregunta, perfiles
  temporales y servidor se limpiaron; al finalizar había cero directorios
  `spec005-chrome-*` en `%TEMP%`. No se altera el estado/checklist del SDD en
  esta ronda.

### Avance de tareas y bloqueos acotados

| Caso | Estado/evidencia de esta ronda | Qué falta, intento y responsable |
|---|---|---|
| T038 | Las capacidades solicitadas (build separado, Chrome con perfil temporal, respuestas sintéticas, URL/puerto, SHA, reportes y captura por caso) se ejecutaron en Development y se repitieron por Tester. | No se altera el checklist ni se cierra T038 durante esta ronda; Coordinator conserva el progreso para su revisión junto con el alcance total de B-005-009. Evidencia en DEV_REPORT/TEST_REPORT, run1 y run4. |
| T028 | Tester ejecutó capturas y mediciones 1440×900 y 390×844. Colores y tipografías computadas quedaron en `report.json`; scroll de página no desborda y el diagrama estrecho tiene scroll interno. | `PARTIAL`: ambas familias aprobadas reportan `document.fonts.check=false`, por lo que la fuente efectiva visual no se confirmó. Intento: perfil limpio aislado sin red; no se cambió el diseño ni se cargaron fuentes externas. Responsable: Development debe hacer disponible la fuente aprobada localmente o un recurso autorizado; después Tester repite Computed y compara. |
| T034 | Angular TestBed: Development y Tester ejecutaron 4/4 pruebas; log Tester `evidence/angular-browser-tester-20261202-run2/angular-unit-tester.log`. Dos casos de descripción de rol también se verificaron en navegador sintético. | `PARTIAL`: no se ejecutaron todos los criterios T005-27…31 en el candidato Angular conectado a Mantarraya DEV, porque no hay token/cuenta de QA independiente ni fixture DEV para el flujo protegido. Responsable: Development entrega escenario y acceso QA autorizado; Tester repite los casos integrados. Los casos locales sin SQL ya continuaron. |
| T043 | Sigue `BLOCKED`; no se consultó contacto real. El contrato Email/Phone sintético y la suite de API no prueban el viaje real en Angular DEV. | Faltan contacto sintético reiniciable y una identidad/tokens de administrador de QA por canal autorizado. Intento: se completó el recorrido Angular aislado, que no toca API; no se usó la cuenta personal ni bypass. Responsable: Development prepara fixture y candidato; custodio entrega acceso QA autorizado; Tester ejecuta Email, Phone y ambigüedad en Angular DEV. |
| Preflight SQL DEV | Sigue `BLOCKED`; no ejecutado en esta ronda. El forward es `127.0.0.1:11433`; no se obtuvo credencial. | Falta lector del almacén autorizado para el secreto SQL de `marvirtual_dev`. Al estar ausente, no se puede hacer `sqlcmd` SQL-auth ni confirmar `DB_NAME()`, `USER_NAME()` y permisos. Responsable: custodio habilita acceso al almacén; Development corre consulta de solo lectura con SSMS cerrado. No usar `sa`, autenticación integrada ni elevar permisos. No bloquea el harness aislado. |
| T034 historial / T005-30 | Cuatro pruebas TestBed pasan; incluye la prueba agregada de apertura del historial con presentación estructurada. | `PARTIAL`: falta repetir el flujo de historial en el candidato Angular/API DEV con datos reiniciables. Development entrega candidato/fixtures tras disponer del acceso; Tester valida independiente. |

La repetición visual sólo acredita mediciones/capturas guardadas; no cambia
T028 de `PARTIAL`. T034 permanece `PARTIAL`, T043 y el preflight SQL `BLOCKED`.
La integración Google no se usó ni se infirió. No se promovió `READY_FOR_QA`
ni se recomendó cierre.

## Revisión dirigida para cierre — 2026-12-02

No se ejecutó Analyze ni la suite completa. Se usaron las rutas explícitas de
SPEC 005; `.specify/feature.json` permanece seleccionando SPEC 006.

| Caso | Estado vigente | Evidencia o acción faltante |
|---|---|---|
| T028 / T005-22, T005-31 | `PASS` Tester independiente | `evidence/t028-tester-20261202-run2/`: Computed esperado/observado, fuentes aprobadas cargadas, capturas desktop/narrow/narrow-end y acceso a seis tarjetas. La medición inicial falló porque el perfil aislado no completó las solicitudes a Google Fonts; la retoma permitió `fonts.googleapis.com`/`fonts.gstatic.com` y comprobó pesos exactos. CSS y diseño sin cambios. |
| T038 / T005-32, T005-33 | `PASS` Development + Tester | Copia de fuente sin dependencias: `npm ci` restauró lockfile; ambos roles pasaron T005-32/33 en perfiles separados. Reportes `evidence/angular-browser-development-20261202-clean1/report.json` y `evidence/angular-browser-tester-20261202-clean1/report.json`; huellas iguales. Fallos iniciales preservados en `evidence/t038-clean-install-20261202/clean-install-result.json` y `run1/failure.json`. |
| T034 / SC-013 | `PARTIAL` | Plan/SPEC exige Angular→API DEV para seis relaciones, directas y seguimiento. TestBed 4/4 y LocalDB no sustituyen el E2E. Development entrega candidato/fixture; custodio habilita identidad QA; Tester ejecuta después del preflight. |
| T043 | `BLOCKED` | Falta fixture reiniciable y cuenta QA independiente para probar email, teléfono y ambigüedad. Development/custodio prepara fixture/canal; Tester ejecuta. Sin datos reales ni sesión PO. |
| Preflight SQL | `BLOCKED`, requerido en T034 y para seed/reset SQL de T043 | SSMS cerrado; `sqlcmd.exe` existe; forward `127.0.0.1:11433` no responde; almacén secreto inaccesible. Responsable: custodio restablece forward y lector autorizado; Development ejecuta SQL-auth sin exponer secreto. |

Estado: T028 y T038 PASS; permanece `IN_DEVELOPMENT`, no listo para
`READY_TO_CLOSE` porque T034 y T043 siguen sin PASS. No se cambió el selector
ni se quitaron criterios.

## Preflight y ejecución aislada adicional — 2026-12-02

- Preflight SQL de conexión: `PASS`. PowerShell `vlady`, `sqlcmd` 17, SSMS
  cerrado; Secrets vinculó `marvirtual_dev` a `MarVirtualDb_Dev` en
  `127.0.0.1,11433`. Consulta read-only devolvió base/login/usuario efectivos
  correctos, exit 0. Contraseña nunca expuesta. No se aplicó migración.
- API/SP LocalDB: 39 PASS, cero fallos, base aleatoria eliminada; evidencia
  `evidence/sql-preflight-20261202.md`. Incluye relaciones/seguimientos y
  contrato de contacto sintético, pero no levanta API por HTTP, JWT middleware,
  Angular ni navegador.
- T034/SC-013: sigue `PARTIAL`; falta el recorrido integrado Angular→Mantarraya
  del candidato de DEV y evidencia de presentación/historial por caso.
- T043: sigue `BLOCKED` para email/teléfono/ambigüedad ejecutados desde Angular
  contra el API candidato con identidad de QA y contacto reiniciable. La
  verificación API/SP aislada no sustituye estos casos.
- No se repitió Analyze, TestBed 4/4, ni la suite de navegador. El selector
  continúa en SPEC 006. Estado general sigue `IN_DEVELOPMENT`; no recomendar
  `READY_TO_CLOSE` mientras queden T034 y T043 pendientes.

## Cierre formal por excepción PO — 2026-12-02T17:43:20-06:00

Transición autorizada: `IN_DEVELOPMENT` → `CLOSED` por excepción PO
(`PO-005-CLOSE-001`). El PO informó que realizó T034/SC-013 y T043 y ordenó
«ya adelante con el CIERRE». No entregó artefacto de resultados/capturas en el
handoff; por eso se conserva T034 `PARTIAL` y T043 `BLOCKED` en los dictámenes
de Tester. Su declaración queda registrada y no se transforma en `PASS` ni
`QA_PASSED`. El cierre acepta expresamente ese riesgo residual. No se afirma
`READY_TO_CLOSE` ni se eliminan criterios o tareas.

T028 y T038 conservan los resultados `PASS` documentados previamente. El
preflight SQL de conexión conserva `PASS` de la verificación read-only del
2026-12-02. No se repitieron pruebas ni Analyze. El selector permanece en
`specs/006-portapapeles-visual-chat`; producción no se tocó.

Registro append-only: `handoffs/005-explorador-accesos/AUTHORIZATIONS.md`.
