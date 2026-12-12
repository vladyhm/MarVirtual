# HMS — SPEC 009 Alta guiada de Aplicaciones en Faro

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT`; PO aprobó SPEC/Plan/Tasks mediante «Inicia con el desarrollo» el 2026-12-09. B0 está parcial; no `READY_FOR_QA`.  
**Nivel:** L3 por modificar el catálogo persistente de Aplicaciones usado en autenticación/autorización y el ciclo de vida de conversaciones.  
**Origen:** instrucción del Product Owner en este chat.  
**Destinos autorizados:** `MarVirtualWeb/`, API compartida `D:\Proyectos\API_dev\Mantarraya.Auth.Api`, SQL Server DEV mediante SP con preflight SQL autenticado y publicación en el servicio existente `mantarraya-dev` conforme a PO-009-001. Producción, commit y push siguen excluidos.  
**Ruta del proyecto:** `D:\Proyectos\MarVirtualPlatform`.  
**Selector Spec-Kit:** `.specify/feature.json` → `specs/009-alta-aplicacion-guiada`.

## Seguimiento — SPEC 009

**Corte:** 2026-12-09 · America/Mexico_City · Coordinator · conciliación T001-C por el túnel DEV vigente.
**Último estado verificado antes de PO-009-001:** T001 PARTIAL/BLOCKED; T001-A/B no obtuvieron captura de Application. T001-C PASS únicamente para inspección GET de OpenAPI. T002/T003 PASS; T015/T019 PARTIAL; T021 BLOCKED; T022 PASS (39/39); T024 PASS focal (40/40 servicios, 52/52 páginas); T027/T027-R PASS (324/324). Sin smoke ni QA Tester.
**Ruta y diagnóstico:** el túnel existente está operativo: GET http://localhost:15009/swagger/RAG-MarVirtual/swagger.json respondió 200 (Kestrel), OpenAPI 3.0.1, RAG-MarVirtual/v1. El documento activo no publica guided-conversation ni application-registration; no incluye build/commit/deployment ID. La llamada POST de T001-B a /api/RAG-MarVirtual/guided-conversation/v1/open respondió 404 y no se repitió. Esas rutas sí aparecen en fuentes locales de API_dev; los hashes de fuente están en la evidencia T001-C, sin afirmar que estén desplegadas. SQL preflight PASS para MarVirtualDb_Dev/marvirtual_dev. PID 7244 es el túnel SSH conservado; no es un bloqueo de conectividad.

| Referencia | Pendiente real | Responsable | Estado | Dependencia/acción | Evidencia | Acuse/turno |
|---|---|---|---|---|---|---|
| B0 · T001 | Fijar referencias originales y variantes de UI; capturar Application ejecutable en 1440×900 y 390×844 cuando el proveedor API esté disponible | Development | PARTIAL; implementación/publicación autorizada en PO-009-001 | La captura final depende de T032; no bloquea T031/T032. Contrastar las fuentes originales y mapa aprobado ahora; después de publicar, completar recorrido y computed styles. | T001-B: open 404, sin temporal/captura. T001-C: Swagger GET 200, faltan open/application paths. evidence/T001-B-application-visual-20261209.md SHA-256 F574091B98D73EDA54C2E6259619B13DD1DE830F19082D34F62900B41B07BFE6; evidence/T001-C-active-openapi-20261209.md SHA-256 DC36056579AF02D3263D3A1C8C367FE2E35EA998F4E6F291D70668642CFAF301. | En curso: T031→T032 proveedor; T033 retoma captura T001. |
| B1/B3 · T015 | Verificar por API/SQL/fixture límites, permiso CHAT, cero inserts antes de Guardar, 409, unicidad concurrente y replay | Development | PARTIAL | Las pruebas 99/99, Flow 5/5 y contrato 25/25 son offline; el servicio activo carece de endpoint de Application y falta fixture reiniciable. | evidence/T015-DEV-tests-20261209.md; OpenAPI activo sin las rutas requeridas. | Sin despacho nuevo: dependiente de B0 y de API/fixture. |
| B2/B3 · T019 | Verificar persistencia, recuperación, Guardar/Cancelar y concurrencia transaccional | Development | PARTIAL | Pruebas cliente no acreditan API/SQL real; faltan endpoints activos y fixture/reset. | evidence/T019-T024-DEV-recovery-20261209.md; persistencia y concurrencia real pendientes. | Sin despacho nuevo: dependiente de API/fixture. |
| B3 · T021 | Verificar responsive, accesibilidad/estados y fidelidad visual | Development | BLOCKED | Depende de cerrar T001/B0 con referencia Application real. | design-references.md, tests/test-plan.md; sin captura Application. | No despachada; depende de B0. |
| B4 · T028 | Smoke Web/API DEV contra candidata identificada | Development | PENDIENTE | Incluido tras T032/T033 por PO-009-001; requiere paquete exacto, rutas verificadas y fixtures/reset. | Sin ejecución; sin candidato identificado aún. | En cola detrás de T031–T033. |
| B4 · T029/T030 | QA L3 independiente y retests de defectos | Coordinator → Tester / Development | PENDIENTE | Requiere candidata, smoke, fixture/reset y READY_FOR_QA; QA excluida de esta instrucción. | tests/test-plan.md, DEV_REPORT.md, TEST_REPORT.md. | Tester no despachado. |

**Preparación Coordinator completada en este turno:** se atendió la corrección del PO y se usó la ruta ya establecida. Development confirmó por GET que el túnel llega al OpenAPI activo. Se revisaron los 9 paths publicados: el documento expone registro de Company y conversaciones normales, no son alias de Application. La candidata local documenta open y view/capture, pero no se atribuye al servicio activo. Evidencia Development: evidence/T001-C-active-openapi-20261209.md, SHA-256 DC36056579AF02D3263D3A1C8C367FE2E35EA998F4E6F291D70668642CFAF301; DEV_REPORT.md SHA-256 8C28C119E5240C1CD0E9BF4EB7C279AF70EF5CDE7F7CB336BAB38ED751A73CC1. No se repitió login ni POST, no hubo cambio de API/túnel/puerto/SQL/datos y no se despachó trabajo dependiente.

**Ruta A — otra candidata existente:** aún sirve si hay una API DEV ya publicada distinta de la que respondió por el túnel. Se necesita URL/base path alcanzable por el proxy vigente, referencia de versión/build o SHA y evidencia de que ese artefacto incluye los paths guiados. El OpenAPI activo consultado no da versión de despliegue, por lo que “RAG-MarVirtual v1” no identifica el build. Development puede preparar fixture y reset sintéticos bajo el SDD. Al acreditar la candidata, reanudar T001 y luego T015/T019 cuando estén listos sus endpoints y datos.

**Ruta B — alinear/publicar la fuente local:** inicialmente fuera de alcance, ahora autorizada por PO-009-001. Development ejecuta T031–T033 en el orden registrado; publica únicamente el paquete aprobado en mantarraya-dev, conserva rollback y verifica rutas/health. La autorización no convierte Swagger en PASS ni habilita producción, commit o push.

**Datos pendientes:** Ruta A necesita una candidata existente y su identidad/ruta; el túnel y el SQL preflight ya están confirmados, no se requiere intervención para abrirlos. Ruta B necesita aprobación del cambio de alcance a publicación en mantarraya-dev. No hay tarea técnica independiente lista hasta resolver cuál API servirá las rutas y cerrar B0.
**T027-R — resultado recibido y documentado:** asignación, acuse e inicio verificados para el agente `/root/dev_t015`; estado de colaboración `running` y después `completed`, retorno el 2026-12-09 16:58 · America/Mexico_City. La colaboración no expuso UUID de turno; el identificador verificable disponible es el del agente. Diagnosticó sin mutaciones y no repitió la suite. `Program.cs:583, 751–760`, `FaceDetectionApiTests.cs:42, 52–56` y `HinebaCatalogContractTests.cs:118, 180, 190, 223, 249, 256, 418, 528, 766–772, 950, 1451–1463` resuelven fuentes con `AppContext.BaseDirectory`/`ProjectRoot()` hacia `D:\Proyectos\specs` o `D:\Proyectos\Database\Scripts\Migrations`. El DLL actual devuelve `D:\Proyectos\API_dev`; el directorio de trabajo no cambia esas rutas. No son configurables por entorno; esas ubicaciones no existen y los archivos esperados no están en los otros layouts revisados. Reubicar/copy output o filtrar casos no produciría la suite completa. No hay workaround seguro de proceso; se necesita autorización PO para cambiar descubrimiento/layout del runner. Evidencia detallada en `evidence/T027-R-diagnosis-20261209.md`; addendum en `DEV_REPORT.md`; ambos hashes figuran en la fila T027 residual.

**T001-A — resultado recibido:** el script existente `npm start -- --host 127.0.0.1 --port 4200` completó build y reportó `http://127.0.0.1:4200/`, con dos warnings SCSS existentes. La ruta soportada `/administracion-accesos` redirigió a `/login`; `faroAccessGuard` requiere sesión y `ACCESOS_SISTEMAS` obtenido con `/auth/my-screens`. `AccessAdminPage` carga historial y Application necesita `guided-conversation/v1/open` más `application-registration/v1/view/capture` vía proxy `127.0.0.1:15009`; probes TCP sin respuesta. El harness SPEC007 es solo Company, y los specs Angular son TestBed con mocks, no una página soportada para captura. No se cambió código/harness/tests/API ni se inició login/API; Angular se detuvo. Sin captura/computed styles. El resultado no equivale a smoke o integración.

**T001-B — resultado:** preflight runner PASS (`FORM_HTTP=200`) y SQL PASS (`MarVirtualDb_Dev`, `marvirtual_dev`). El helper oficial A-CHAT confirmó login 200, `my-screens` 200 e historial 200 en `/administracion-accesos`. El único click instrumentado devolvió `404` en `POST /api/RAG-MarVirtual/guided-conversation/v1/open`; no hubo llamadas `view`, `capture`, `confirm`, `save` o `cancel`, ni temporal. Listener PID 7244 (`ssh`) conservado. T001 queda `PARTIAL/BLOCKED` por falta de una candidata DEV que exponga la apertura aprobada; sin captura/computed styles. Evidencia Development: `evidence/T001-B-application-visual-20261209.md` SHA-256 `F574091B98D73EDA54C2E6259619B13DD1DE830F19082D34F62900B41B07BFE6`; `DEV_REPORT.md` SHA-256 `B649EA6693A43576AC6E864D2E7E32B37D53F32EA2B5BC94C6C851CDA52B6BDA`. No se cambió código, harness, runner, API, SQL de negocio, referencias de diseño ni configuración. Sin smoke, QA Tester, despliegue, commit ni push.
**T027 — resultado final recibido y verificado:** no había otro Developer activo; `/root/dev_t015` recibió el despacho y acusó `IN_PROGRESS` 17:13 · America/Mexico_City. La aprobación sandbox permitió cambios solo a `Mantarraya.Auth.Api.Tests/Program.cs`, `FaceDetectionApiTests.cs` y `HinebaCatalogContractTests.cs`; el build/suite `bin/obj` fue aprobado separadamente. Build PASS, 0 errores y 10 warnings existentes. Suite predeterminada sin argumentos: **324/324 PASS**, exit 0; cero `FAIL`/`FileNotFoundException`. Sin filtros ni casos simulados. No se tocaron fuentes de Hineba/Turnno ni API/SQL de negocio; el build generó artefactos de dependencia, incluida Hineba.AlphaInventory. Evidencia Development: `evidence/T027-R-api-default-suite-20261209.md` SHA-256 `A3F05D7B525A3F72EECA5F61398528734D06ED05296BEE11E33287291E022F58`; log SHA-256 `3C805A595B4BDABCF3D25AB484AB44812DC3A53F4F88CA0236463DE0158AA455`; `DEV_REPORT.md` SHA-256 `731F3F1AC25472DB5D5348461FC979513251784B72A4937D8FD5977E46BE6DD3`. T027-R reemplaza el resultado histórico 312/324 como dictamen vigente; los registros anteriores se conservan como historial.

**Acuses y snapshots:** T027-R diagnóstico, T001-A y T027 suite concluidos por `/root/dev_t015`. T001-B fue despachada a `/root/dev_t015`, acuse e inicio `IN_PROGRESS` confirmados; Development cerró el encargo y entregó evidencia y reporte. La herramienta muestra agente/estado, no UUID de turno. Snapshot de esta conciliación: `snapshots/COORD-T001B-404-20261209-1755-CURRENT_TASK.md`; se conservan los snapshots anteriores. `git diff --check` reportó limpio según Development. No se despachó otro pendiente: T015/T019 requieren endpoint/candidata y fixture; T021 depende de T001/B0; T028 no se inicia bajo la prohibición de smoke; T029/T030 esperan sus gates. Sin smoke, QA Tester, despliegue, commit ni push.
**Orden vigente antes de PO-009-001:** el texto histórico de esta sección queda sustituido por la autorización y el despacho que siguen; sus estados reportan la situación previa.
## Paquete

- [SPEC](../../specs/009-alta-aplicacion-guiada/spec.md)
- [Clarify](../../specs/009-alta-aplicacion-guiada/clarify.md)
- [Checklist de requisitos](../../specs/009-alta-aplicacion-guiada/checklists/requirements.md)
- [Plan](../../specs/009-alta-aplicacion-guiada/plan.md)
- [Research](../../specs/009-alta-aplicacion-guiada/research.md)
- [Modelo de datos](../../specs/009-alta-aplicacion-guiada/data-model.md)
- [Contratos](../../specs/009-alta-aplicacion-guiada/contracts/)
- [Tasks](../../specs/009-alta-aplicacion-guiada/tasks.md)
- [Matriz de pruebas](../../specs/009-alta-aplicacion-guiada/tests/test-plan.md)

## Alcance propuesto

Alta guiada de una Aplicación solicitando Nombre y Código en pasos; conversación de preguntas/respuestas en el chat y línea de vida/avance en el panel lateral; resumen, Guardar, Cancelar y recuperación de errores. Incluye la corrección acotada para que el alta de Compañías comparta la regla de borrar la conversación temporal creada por «+» cuando se cancela sin selección previa. No asume que las reglas de datos de Compañías apliquen a Aplicaciones.

## Aprobación PO — SPEC/Plan/Tasks

2026-12-09 · America/Mexico_City. El PO ordenó «Inicia con el desarrollo». Se registra como aprobación expresa del paquete SPEC/Plan/Tasks y autorización para implementar sus bloques, módulos, criterios y destinos descritos. Permanecen fuera de alcance producción, despliegue API, commit y push. Tareas SQL requieren preflight autenticado previo. Snapshot del handoff anterior: `snapshots/COORD-PO-DEV-AUTH-20261209-01-CURRENT_TASK.md`.

## Estado, decisiones y hallazgos

- Las cuatro historias de usuario están documentadas en estado DRAFT.
- Clasificación L3 confirmada para planificación por persistencia, autorización e integridad de conversaciones.
- Resuelto Q1: reutilizar el permiso vigente de CHAT; toda persona con ese acceso puede realizar las acciones del chat, incluido el alta. El servidor valida el permiso.
- Resuelto Q2: usar las reglas/defaults reales de `security.Applications`; DDL confirma Name requerido `nvarchar(100)`, Code requerido `nvarchar(50)` único, `IsActive=1` y defaults para Id/CreatedAt; Name no tiene unicidad documentada.
- Resuelto Q3: al cancelar en conversación creada por «+» sin selección previa, eliminar esa conversación y el comando inicial, y restaurar los historiales/selección anteriores.
- Resuelto Q4: aplicar la misma eliminación temporal al flujo de Compañías; no se cambian otros comportamientos de Compañías.
- Resuelto Q5: no consultar duplicados durante captura; en Guardar comprobar Code único de forma atómica y preservar propuesta con `409` corregible. Name no tiene unicidad documentada.
- Investigación Plan: el DDL confirma Code `nvarchar(50)` único, Name `nvarchar(100)` requerido, `IsActive=1`, defaults de Id/CreatedAt; la API no contiene operación de alta de Aplicaciones ni de borrado temporal de conversaciones.
- El Plan propone contrato versionado y persistencia API/SP; el borrado temporal verifica autorización CHAT, propiedad, aplicación, flujo y marca de servidor, y elimina únicamente la conversación temporal.
- Q4: se aplicará la misma regla de cancelación a Compañías, solo cuando «+» haya creado conversación nueva por ausencia de selección.
- El Plan define propuestas de contrato/API/SP; este borrador no autoriza esos cambios.
- La interfaz conserva preguntas/respuestas en el chat; el panel lateral muestra el progreso sin duplicar esos mensajes.

### Registro de aclaraciones

- 2026-12-09 · Q1: permiso CHAT existente para todas las acciones del chat, incluido el alta.
- 2026-12-09 · Q2: utilizar reglas/defaults reales de Aplicaciones; límites y defaults confirmados contra DDL y documentados en SPEC/Plan/modelo.
- Snapshot previo a Q2: `snapshots/COORD-CLARIFY-Q2-20261209-01/CURRENT_TASK.md`.
- 2026-12-09 · Q3: cancelar elimina la conversación y el comando inicial creados solo para iniciar este alta, y restaura el estado previo.
- Snapshot previo a Q3: `snapshots/COORD-CLARIFY-Q3-20261209-01/CURRENT_TASK.md`.
- Snapshot previo a Q4: `snapshots/COORD-CLARIFY-Q4-PARITY-20261209-01/CURRENT_TASK.md`.
- Snapshot previo a Plan/Tasks: `snapshots/COORD-PLAN-TASKS-ANALYZE-20261209-01-CURRENT_TASK.md`.
- Snapshot previo a la actualización de reanálisis: `snapshots/COORD-ANALYZE-REVALIDATION-20261209-01-CURRENT_TASK.md`.
- Snapshot previo a registrar timing de duplicidad: `snapshots/COORD-PO-APP-DUPLICATE-TIMING-20261209-01-CURRENT_TASK.md`.

### Registro de alcance PO — paridad Compañías/Aplicaciones

- 2026-12-09: al cancelar después de «+» con cero conversación seleccionada, eliminar solo la conversación temporal creada para el alta y sus mensajes, incluido el comando inicial; restaurar historiales y selección previos. Aplica a ambos flujos; ningún otro comportamiento de Compañías cambia.

## Decisión PO — contrato reusable de ciclo de vida guiado

2026-12-09 · America/Mexico_City. El PO autorizó consolidar Cancelar en una operación pública y hacer reutilizable el contrato para flujos guiados. El contrato define `open` idempotente para el «+» sin selección y `cancel` compartido, que despacha el handler registrado, descarta la propuesta y elimina solo conversaciones temporales verificadas. En SPEC009 quedan registrados Application y Company; otras entidades requieren registro y aprobación en su propio SDD. El comando manual conserva el comportamiento normal del chat. Evidencia documental: `specs/009-alta-aplicacion-guiada/contracts/temporary-guided-conversation-v1.md`, FR-016, T006/T023 y AC-009-22/23.

## Analyze — revalidación documental

2026-12-09 · America/Mexico_City. `check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks` seleccionó `specs/009-alta-aplicacion-guiada`; no hay `.specify/extensions.yml`. Revisión solo lectura de SPEC/Plan/Tasks/Constitution y matriz: 20 requisitos (16 FR + 4 SC), 30 tareas, 23 casos únicos; cobertura 100%; cero hallazgos críticos, inconsistencias o tareas sin mapear. No se ejecutaron pruebas, preflight SQL, migraciones ni implementación. La rama observada es `main`, HEAD `469a8b1`; el workspace ya tenía cambios previos no relacionados.

## Decisión PO — timing de duplicidad en Aplicaciones

2026-12-09 · America/Mexico_City. A solicitud del PO, se registró el patrón de confirmación tardía incorporado al flujo de Compañías, adaptado al esquema de Aplicaciones: durante captura validar formato/longitud, conservar la propuesta y no consultar duplicados; al Guardar, resolver Code único de manera atómica en la operación final. Un conflicto responde `409` asociado a Code, no inserta y conserva el borrador para corregir/reintentar; Name no se considera único porque el DDL no declara esa restricción. Referencias: SPEC Q5/FR-017/US1 AC6, contrato Application v1, T008/T015, AC-009-06/24.

## Analyze — revalidación del timing de duplicidad

2026-12-09 · America/Mexico_City. Reejecutado sobre selector 009 con prerequisites completos. Cobertura: 21 requisitos (17 FR + 4 SC), 30 tareas y 24 casos únicos; 100% de requisitos con tarea; cero hallazgos críticos, inconsistencias o tareas sin mapear. El conteo Q1–Q4 que se conservaba en checklist/Clarify se corrigió a Q1–Q5 antes del cierre del análisis. Solo validación documental; sin pruebas, preflight SQL, migraciones ni implementación.

## Orden vigente

2026-12-09 · Coordinator. Pendientes reales: T001 `PARTIAL/BLOCKED`, T015/T019 `PARTIAL`, T021 `BLOCKED`, T028 `PENDIENTE`, T029/T030 `PENDIENTE`; T027/T027-R siguen `PASS`. No hay tarea técnica independiente lista. PO: elige Alternativa A — identifica candidata API DEV existente mediante URL/ruta y versión/SHA o entrega; acredita que open está disponible por el proxy vigente; Development prepara fixture/reset sintético si falta. Reanudar T001, luego T015/T019 cuando endpoints y fixture estén disponibles. O Alternativa B — autoriza modificar y aprobar SPEC/Plan/Tasks para incluir publicación a `mantarraya-dev`, hoy excluida; tras esa aprobación Development ejecuta el proceso de Traer/comparar, pruebas/regresiones, staging/hash/Preparar y después Enviar el mismo paquete y validar Swagger/rollback según runbook. Sin alternativa, mantener los estados bloqueados/parciales. Esta orden no habilita smoke, QA Tester, commit ni push.
## Propuesta de corrección de dependencia de entrega — 2026-12-09 · America/Mexico_City

A petición del PO en Login en la Tribu se preparó [PROPUESTA_PUBLICACION_DEV.md](PROPUESTA_PUBLICACION_DEV.md). No es aprobación de despliegue: propone incluir T031–T033 de preparación/publicación/verificación en mantarraya-dev, fixtures y smoke de entrega, y corregir la dependencia circular entre captura T001 y disponibilidad del nuevo proveedor API. El flujo común WORKFLOW ahora exige resolver desde Plan la publicación cuando hay rutas nuevas y distinguir Swagger200 de disponibilidad de contrato. Se conservan T001 PARTIAL/BLOCKED, T015/T019 PARTIAL y T021 BLOCKED. No se repitió login, GET, POST, SQL ni despliegue. Siguiente decisión del PO: aprobar o ajustar la ampliación; después Coordinator concilia SPEC/Plan/Tasks y Development ejecuta dentro de alcance. La propuesta no afirma un paquete ni SHA preparado.

**PO-009-001 y despacho de publicación DEV (2026-12-09 · America/Mexico_City):** el PO aprobó ampliar SPEC009 y publicar su API aprobada en `mantarraya-dev`; registro append-only `AUTHORIZATIONS.md`. Se incorporaron T031–T033 en Tasks y alcance DEV en Plan; producción/commit/push siguen excluidos. T001 separa confirmar fuentes visuales ahora de capturar UI ejecutable tras T032, evitando que el consumidor visual bloquee al proveedor API. Development fue instruido para T031→T032→T033 y continuar T001/T015/T019/T021/T028; Tester conserva gates L3 antes de T029. Estados anteriores documentan la línea base previa. No se afirma paquete preparado/desplegado. La ejecución de Development está pendiente de acuse; ningún comando corresponde al PO.
