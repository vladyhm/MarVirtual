# HMS — SPEC 009 Alta guiada de Aplicaciones en Faro

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT`; PO aprobó SPEC/Plan/Tasks mediante «Inicia con el desarrollo» el 2026-12-09. B0 está parcial; no `READY_FOR_QA`.  
**Nivel:** L3 por modificar el catálogo persistente de Aplicaciones usado en autenticación/autorización y el ciclo de vida de conversaciones.  
**Origen:** instrucción del Product Owner en este chat.  
**Destinos autorizados:** `MarVirtualWeb/`, API compartida `D:\Proyectos\API_dev\Mantarraya.Auth.Api` y SQL Server DEV mediante SP, sujeto al preflight SQL autenticado. No se autoriza producción, despliegue, commit ni push.  
**Ruta del proyecto:** `D:\Proyectos\MarVirtualPlatform`.  
**Selector Spec-Kit:** `.specify/feature.json` → `specs/009-alta-aplicacion-guiada`.

## Seguimiento — SPEC 009

**Corte:** 2026-12-09 · America/Mexico_City · Coordinator · preparación de intervención PO tras T001-B.
**Último estado verificado:** T001 PARTIAL/BLOCKED; T001-A y T001-B completadas sin evidencia visual de Application. T002/T003 PASS; T015/T019 PARTIAL; T021 BLOCKED; T022 PASS (39/39); T024 PASS focal (40/40 servicios, 52/52 páginas); T027/T027-R PASS (suite API 324/324). No hay candidata API efectiva acreditada en DEV. Sin smoke, QA Tester, despliegue, commit ni push.
**Candidata y ruta:** Web local http://localhost:4200; proxy /api por 127.0.0.1:15009 a Mantarraya DEV. SQL preflight PASS para MarVirtualDb_Dev/marvirtual_dev por 127.0.0.1,11433. El listener del puerto API es el túnel SSH PID 7244, conservado. El endpoint de apertura no existe en el servicio actualmente alcanzado: POST /api/RAG-MarVirtual/guided-conversation/v1/open devolvió 404. El DLL local no pudo enlazar al puerto ocupado; no se alteró puerto ni se publicó API.

| Referencia | Pendiente real | Responsable | Estado | Dependencia/acción | Evidencia | Acuse/turno |
|---|---|---|---|---|---|---|
| B0 · T001 | Capturar el flujo Application real en 1440×900 y 390×844, incluyendo estado temporal y computed styles | Development | PARTIAL · BLOCKED | Requiere candidata API DEV alcanzable por la ruta aprobada y con guided-conversation/v1/open funcional. | Runner preflight FORM_HTTP=200; login A-CHAT, my-screens e historial 200; open 404. No se creó temporal ni se llamó view/capture/cancel. evidence/T001-B-application-visual-20261209.md, SHA-256 F574091B98D73EDA54C2E6259619B13DD1DE830F19082D34F62900B41B07BFE6. | Development /root/dev_t015: despachada, acusó IN_PROGRESS, entregó evidencia y terminó (completed); sin UUID de turno disponible. |
| B1/B3 · T015 | Verificar por API/SQL/fixture límites, permiso CHAT, cero inserts antes de Guardar, 409, unicidad concurrente y replay | Development | PARTIAL | Pruebas 99/99, Flow 5/5 y contrato 25/25 son offline; falta endpoint candidato funcional y fixture reiniciable. | evidence/T015-DEV-tests-20261209.md; el API DEV observado devuelve 404 para open. | Sin despacho nuevo: dependiente de candidato y B0. |
| B2/B3 · T019 | Verificar persistencia, recuperación, Guardar/Cancelar y concurrencia transaccional | Development | PARTIAL | Pruebas cliente no acreditan API/SQL real; faltan candidato compatible y fixture/reset. | evidence/T019-T024-DEV-recovery-20261209.md; persistencia y concurrencia real pendientes. | Sin despacho nuevo: dependiente de API y fixture. |
| B3 · T021 | Verificar responsive, accesibilidad/estados y fidelidad visual | Development | BLOCKED | Depende de cerrar T001/B0 con referencia visual real. | design-references.md, tests/test-plan.md; sin captura Application. | No despachada; no iniciar antes de B0. |
| B4 · T028 | Smoke Web/API DEV contra candidata identificada | Development | PENDIENTE | Prohibido en esta instrucción; requiere candidata exacta y gates del workflow. | Sin ejecución. | No despachada. |
| B4 · T029/T030 | QA L3 independiente y retests de defectos | Coordinator → Tester / Development | PENDIENTE | Requiere smoke, candidata, fixtures/reset y READY_FOR_QA; QA excluida en esta instrucción. | tests/test-plan.md, DEV_REPORT.md, TEST_REPORT.md. | Tester no despachado. |

**Preparación de decisión PO — completada por Coordinator en este turno:** se verificó la evidencia T001-B y la ruta estándar de handoffs/WORKFLOW.md, junto con la secuencia de API de Constitution y C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md. El problema confirmado es funcional/versionado en la API que responde por el túnel (open 404), no una falla de login ni del preflight SQL. El 404 no identifica por sí solo qué versión está activa; no hay una candidata API desplegada/versionada acreditada. La preparación no cambió código, configuración, puerto, datos, API ni SQL; no repitió llamadas o login. No se despachó otro trabajo técnico: los siguientes items dependen de B0/API/fixture o están expresamente prohibidos/gated.

**Alternativa A — usar candidata DEV ya existente:** el PO identifica su URL/base path y versión/SHA o referencia de entrega, confirma que POST /api/RAG-MarVirtual/guided-conversation/v1/open está servido por la ruta aprobada (proxy existente) y enlaza la entrega con ese artefacto. Development comprueba esa identidad usando evidencia disponible y prepara fixture sintético y reset conforme al SDD si aún no existen. Con API accesible y fixture, se reanuda T001; después T015/T019 en sus endpoints/casos reales. No requiere publicación nueva si la candidata ya está alineada.

**Alternativa B — autorizar inclusión y publicación/alineación en DEV:** el PO autoriza por separado cambiar el alcance aprobado para incluir publicación de la API SPEC009 en mantarraya-dev. El paquete SPEC/Plan/Tasks debe actualizarse y recibir aprobación expresa antes de enviar, porque el SDD vigente excluye despliegue y el runbook condiciona Enviar a que SPEC/Plan/Tasks lo autoricen. Después Development completa Traer/comparación de referencia activa, pruebas y regresiones, mapeo, staging, SHA-256 y Preparar; con el alcance SDD aprobado, Enviar el mismo paquete, validar Swagger y conservar/revertir la imagen previa si falla. La aprobación SPEC actual no cubre esa publicación. Acreditado el endpoint/versión, se reanudan T001 y, con fixture/reset, T015/T019. No incluye smoke, QA Tester, commit ni push.

**Datos exactos que faltan:** opción A requiere referencia de versión/build (hash o entrega), URL/base route alcanzable por el proxy y evidencia del endpoint; Development puede preparar el fixture/reset sintético bajo el SDD. Opción B requiere autorización expresa para cambiar y aprobar el SDD de SPEC009 de modo que incluya publicación a mantarraya-dev; después el hash SHA-256 se registra antes de Preparar/Enviar. No hay tarea técnica independiente lista hasta resolver una alternativa y cerrar B0.
**T027-R — resultado recibido y documentado:** asignación, acuse e inicio verificados para el agente `/root/dev_t015`; estado de colaboración `running` y después `completed`, retorno el 2026-12-09 16:58 · America/Mexico_City. La colaboración no expuso UUID de turno; el identificador verificable disponible es el del agente. Diagnosticó sin mutaciones y no repitió la suite. `Program.cs:583, 751–760`, `FaceDetectionApiTests.cs:42, 52–56` y `HinebaCatalogContractTests.cs:118, 180, 190, 223, 249, 256, 418, 528, 766–772, 950, 1451–1463` resuelven fuentes con `AppContext.BaseDirectory`/`ProjectRoot()` hacia `D:\Proyectos\specs` o `D:\Proyectos\Database\Scripts\Migrations`. El DLL actual devuelve `D:\Proyectos\API_dev`; el directorio de trabajo no cambia esas rutas. No son configurables por entorno; esas ubicaciones no existen y los archivos esperados no están en los otros layouts revisados. Reubicar/copy output o filtrar casos no produciría la suite completa. No hay workaround seguro de proceso; se necesita autorización PO para cambiar descubrimiento/layout del runner. Evidencia detallada en `evidence/T027-R-diagnosis-20261209.md`; addendum en `DEV_REPORT.md`; ambos hashes figuran en la fila T027 residual.

**T001-A — resultado recibido:** el script existente `npm start -- --host 127.0.0.1 --port 4200` completó build y reportó `http://127.0.0.1:4200/`, con dos warnings SCSS existentes. La ruta soportada `/administracion-accesos` redirigió a `/login`; `faroAccessGuard` requiere sesión y `ACCESOS_SISTEMAS` obtenido con `/auth/my-screens`. `AccessAdminPage` carga historial y Application necesita `guided-conversation/v1/open` más `application-registration/v1/view/capture` vía proxy `127.0.0.1:15009`; probes TCP sin respuesta. El harness SPEC007 es solo Company, y los specs Angular son TestBed con mocks, no una página soportada para captura. No se cambió código/harness/tests/API ni se inició login/API; Angular se detuvo. Sin captura/computed styles. El resultado no equivale a smoke o integración.

**T001-B — resultado:** preflight runner PASS (`FORM_HTTP=200`) y SQL PASS (`MarVirtualDb_Dev`, `marvirtual_dev`). El helper oficial A-CHAT confirmó login 200, `my-screens` 200 e historial 200 en `/administracion-accesos`. El único click instrumentado devolvió `404` en `POST /api/RAG-MarVirtual/guided-conversation/v1/open`; no hubo llamadas `view`, `capture`, `confirm`, `save` o `cancel`, ni temporal. Listener PID 7244 (`ssh`) conservado. T001 queda `PARTIAL/BLOCKED` por falta de una candidata DEV que exponga la apertura aprobada; sin captura/computed styles. Evidencia Development: `evidence/T001-B-application-visual-20261209.md` SHA-256 `F574091B98D73EDA54C2E6259619B13DD1DE830F19082D34F62900B41B07BFE6`; `DEV_REPORT.md` SHA-256 `B649EA6693A43576AC6E864D2E7E32B37D53F32EA2B5BC94C6C851CDA52B6BDA`. No se cambió código, harness, runner, API, SQL de negocio, referencias de diseño ni configuración. Sin smoke, QA Tester, despliegue, commit ni push.
**T027 — resultado final recibido y verificado:** no había otro Developer activo; `/root/dev_t015` recibió el despacho y acusó `IN_PROGRESS` 17:13 · America/Mexico_City. La aprobación sandbox permitió cambios solo a `Mantarraya.Auth.Api.Tests/Program.cs`, `FaceDetectionApiTests.cs` y `HinebaCatalogContractTests.cs`; el build/suite `bin/obj` fue aprobado separadamente. Build PASS, 0 errores y 10 warnings existentes. Suite predeterminada sin argumentos: **324/324 PASS**, exit 0; cero `FAIL`/`FileNotFoundException`. Sin filtros ni casos simulados. No se tocaron fuentes de Hineba/Turnno ni API/SQL de negocio; el build generó artefactos de dependencia, incluida Hineba.AlphaInventory. Evidencia Development: `evidence/T027-R-api-default-suite-20261209.md` SHA-256 `A3F05D7B525A3F72EECA5F61398528734D06ED05296BEE11E33287291E022F58`; log SHA-256 `3C805A595B4BDABCF3D25AB484AB44812DC3A53F4F88CA0236463DE0158AA455`; `DEV_REPORT.md` SHA-256 `731F3F1AC25472DB5D5348461FC979513251784B72A4937D8FD5977E46BE6DD3`. T027-R reemplaza el resultado histórico 312/324 como dictamen vigente; los registros anteriores se conservan como historial.

**Acuses y snapshots:** T027-R diagnóstico, T001-A y T027 suite concluidos por `/root/dev_t015`. T001-B fue despachada a `/root/dev_t015`, acuse e inicio `IN_PROGRESS` confirmados; Development cerró el encargo y entregó evidencia y reporte. La herramienta muestra agente/estado, no UUID de turno. Snapshot de esta conciliación: `snapshots/COORD-T001B-404-20261209-1755-CURRENT_TASK.md`; se conservan los snapshots anteriores. `git diff --check` reportó limpio según Development. No se despachó otro pendiente: T015/T019 requieren endpoint/candidata y fixture; T021 depende de T001/B0; T028 no se inicia bajo la prohibición de smoke; T029/T030 esperan sus gates. Sin smoke, QA Tester, despliegue, commit ni push.
**Orden vigente:** no hay trabajo interno independiente listo que respete B0 y las restricciones actuales. T001/B0 permanece `PARTIAL/BLOCKED`; T015/T019 dependen del endpoint DEV y fixture; T021 espera B0; T028 está excluida por la orden sin smoke; T029/T030 conservan sus gates. Intervención requerida: el PO debe identificar una candidata API DEV exacta que tenga habilitado el endpoint de apertura y el fixture/plan de reset compatible; si no existe, deberá autorizar por separado su publicación en DEV. Reanudación: al disponer de URL/versión candidata y fixture/reset, Development retoma T001 y luego T015/T019 según dependencias. No se solicita ni se ejecuta despliegue en este ciclo.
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