# HMS — SPEC 009 Alta guiada de Aplicaciones en Faro

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT`; PO aprobó SPEC/Plan/Tasks mediante «Inicia con el desarrollo» el 2026-12-09. B0 está parcial; no `READY_FOR_QA`.  
**Nivel:** L3 por modificar el catálogo persistente de Aplicaciones usado en autenticación/autorización y el ciclo de vida de conversaciones.  
**Origen:** instrucción del Product Owner en este chat.  
**Destinos autorizados:** `MarVirtualWeb/`, API compartida `D:\Proyectos\API_dev\Mantarraya.Auth.Api` y SQL Server DEV mediante SP, sujeto al preflight SQL autenticado. No se autoriza producción, despliegue, commit ni push.  
**Ruta del proyecto:** `D:\Proyectos\MarVirtualPlatform`.  
**Selector Spec-Kit:** `.specify/feature.json` → `specs/009-alta-aplicacion-guiada`.

## Seguimiento — SPEC 009

**Corte:** 2026-12-09 · America/Mexico_City · Coordinator · seguimiento T001-A y actualización de autorización T027.  
**Último estado verificado:** T001 `PARTIAL`; T001-A preparación local `PASS` para inicio Angular, pero bloqueada para vista Application por guard/sesión/API; T002/T003 `PASS`; T015/T019 `PARTIAL`; T022 `PASS` (39/39); T024 `PASS` focal (40/40 servicios, 52/52 páginas); T027 `PARTIAL` (build API 0 errores, regresiones seleccionadas 81/81, suite predeterminada 312/324 con 12 fallas de rutas). T027-R diagnóstico no mutante `PASS`, sin workaround de proceso; cierre en evidencia Development y `DEV_REPORT.md`. El PO autorizó el cambio del runner, pero T027 permanece pendiente de secuencia. Angular pasó 97/97 antes del incremento de T015 y 99/99 después; contrato API fuente/modelo 25/25. Los scripts SQL `001` y `002` se aplicaron/reaplicaron idempotentemente; cuatro tablas SPEC009 vacías.  
**Candidato:** Web, build local en `evidence/web-build-final-20261209-r2/`; API, código fuente Windows `D:\Proyectos\API_dev` y SQL DEV. No hay candidata API desplegada ni versión efectiva en DEV acreditada. No hubo smoke ni QA Tester.  
**Preparación:** T002 y T003 pasan conforme al handoff Development; T001 es parcial porque falta comparación visual del flujo Application real. T003 preflight independiente precedió a las migraciones; resultado PASS documentado en `DEV_REPORT.md`. Los scripts reejecutados no insertaron datos y las cuatro tablas continúan en 0 filas.  
**Conciliación:** `DEV_REPORT.md` marca T001 como PASS por disponer del mapa Company; Coordinator lo rebaja a `PARTIAL` porque las capturas allí referidas solo prueban Company y no el estado Application exigido por T001. Sin cambiar el dictamen de Development sobre su trabajo, queda pendiente esa evidencia visual puntual.  
**Límites vigentes:** sin despliegue API, smoke integrado, QA independiente, commit ni push. Tester no está despachado. El HMS permanece `IN_DEVELOPMENT`.

| Referencia | Pendiente real | Responsable | Estado | Dependencia/bloqueo | Acuse y evidencia disponible | Acción del PO |
|---|---|---|---|---|---|---|
| B0 · T001 | Obtener sesión/API local existente o un mecanismo sintético soportado/aprobado; después capturar y comparar el componente Application real a 1440×900 y 390×844, Nombre aceptado/Código pendiente, y registrar computed styles | Development | `PARTIAL · BLOCKED` | T001-A recuperó Angular, pero `/administracion-accesos` redirige a `/login`; guard exige sesión+`ACCESOS_SISTEMAS`, y el flujo requiere API en `127.0.0.1:15009`. No hay demo Application en rutas ni harness soportado; no usar mocks como integración. | T001-A asignada a `/root/dev_t015`, acuse `IN_PROGRESS` 17:03 y resultado `completed` 17:07 · America/Mexico_City; UUID de turno no expuesto. Evidencia y pieza faltante: `design-references.md`; referencias inspeccionadas: `MarVirtualWeb/src/app/core/guards/faro-access.guard.ts`, `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`, `MarVirtualWeb/src/app/app.routes.ts`, `MarVirtualWeb/src/test-harness/spec007/main.ts`, `MarVirtualWeb/proxy.mantarraya-dev.json`. | No |
| B1/B3 · T015 | Acreditar en API/SQL/fixture límites del SP, permiso CHAT, cero insert antes de Guardar, unicidad concurrente de Code y replay real | Development | `PARTIAL` | Las pruebas 99/99, Flow 5/5 y contrato 25/25 son offline; falta endpoint/fixture ejecutable. | Evidencia existente: `evidence/T015-DEV-tests-20261209.md`; requiere candidato/fixture. | No |
| B2/B3 · T019 | Acreditar persistencia antes/después y concurrencia transaccional de validación, rechazo y Guardar/Cancelar | Development | `PARTIAL` | Pruebas cliente 422 y carreras con mocks; API/SQL/fixture real no ejecutados. | Evidencia existente: `evidence/T019-T024-DEV-recovery-20261209.md`; requiere API/fixture. | No |
| B3 · T021 | Verificar responsive, accesibilidad/estados y fidelidad visual desktop/móvil | Development | `BLOCKED` | Depende de cerrar T001/B0; no comenzar antes. | Referencias en `design-references.md` y `tests/test-plan.md`; sin acuse porque no se despachó. | No |
| B4 · T027 residual | Resolver los 12 fallos del runner y obtener suite completa | Development | `AUTHORIZED / PENDING SEQUENCE` | Vladimir respondió «autorizado» el 2026-12-09; ejecutar solo cuando corresponda por orden vigente. Requiere cambiar descubrimiento/layout; sin workaround por proceso. T001/B0 sigue abierto y los bloques anteriores conservan sus dependencias. | Diagnóstico: `evidence/T027-R-diagnosis-20261209.md`, SHA-256 `5A5D234C92015B5AC46CB6EA54236A583E1B4140A7DD8074435C560BA02A442B`; `DEV_REPORT.md` SHA-256 `E26E39B21D838C88D15FCD8019F558FE0636269B70213EDF5F473796F4C1AB78`; suite `312/324`, log SHA-256 `6B9E655A059314F0E25A25319CC633E22A5EA7CCDAF3599EE6C5AEB9D61E0A6D`. | No; ya autorizó |
| B4 · T028 | Ejecutar smoke Web/API DEV contra candidata identificada y registrar evidencia | Development | `PENDIENTE` | No hay API publicada/versionada como candidata; en esta orden está expresamente prohibido iniciar smoke. | Sin acuse/ejecución; requiere candidata y gates de `WORKFLOW.md`. | No |
| B4 · T029/T030 | Ejecutar QA L3 independiente y retests de defectos | Coordinator → Tester / Development | `PENDIENTE` | Espera smoke, candidata exacta, fixtures/reset y `READY_FOR_QA`; no iniciar QA. | Sin acuse Tester; referencia `tests/test-plan.md`, `DEV_REPORT.md`, `TEST_REPORT.md`. | No |

**T027-R — resultado recibido y documentado:** asignación, acuse e inicio verificados para el agente `/root/dev_t015`; estado de colaboración `running` y después `completed`, retorno el 2026-12-09 16:58 · America/Mexico_City. La colaboración no expuso UUID de turno; el identificador verificable disponible es el del agente. Diagnosticó sin mutaciones y no repitió la suite. `Program.cs:583, 751–760`, `FaceDetectionApiTests.cs:42, 52–56` y `HinebaCatalogContractTests.cs:118, 180, 190, 223, 249, 256, 418, 528, 766–772, 950, 1451–1463` resuelven fuentes con `AppContext.BaseDirectory`/`ProjectRoot()` hacia `D:\Proyectos\specs` o `D:\Proyectos\Database\Scripts\Migrations`. El DLL actual devuelve `D:\Proyectos\API_dev`; el directorio de trabajo no cambia esas rutas. No son configurables por entorno; esas ubicaciones no existen y los archivos esperados no están en los otros layouts revisados. Reubicar/copy output o filtrar casos no produciría la suite completa. No hay workaround seguro de proceso; se necesita autorización PO para cambiar descubrimiento/layout del runner. Evidencia detallada en `evidence/T027-R-diagnosis-20261209.md`; addendum en `DEV_REPORT.md`; ambos hashes figuran en la fila T027 residual.

**T001-A — resultado recibido:** el script existente `npm start -- --host 127.0.0.1 --port 4200` completó build y reportó `http://127.0.0.1:4200/`, con dos warnings SCSS existentes. La ruta soportada `/administracion-accesos` redirigió a `/login`; `faroAccessGuard` requiere sesión y `ACCESOS_SISTEMAS` obtenido con `/auth/my-screens`. `AccessAdminPage` carga historial y Application necesita `guided-conversation/v1/open` más `application-registration/v1/view/capture` vía proxy `127.0.0.1:15009`; probes TCP sin respuesta. El harness SPEC007 es solo Company, y los specs Angular son TestBed con mocks, no una página soportada para captura. No se cambió código/harness/tests/API ni se inició login/API; Angular se detuvo. Sin captura/computed styles. El resultado no equivale a smoke o integración.

**Acuses y snapshots:** T027-R diagnóstico/cierre documental concluidos por `/root/dev_t015`. T001-A se asignó a ese Developer al verificar que no existía otro encargo activo equivalente; acuse `IN_PROGRESS` 17:03 y retorno `completed` 17:07 · America/Mexico_City. La herramienta expone `/root/dev_t015` y estados, no UUID de turno. Snapshot previo a esta actualización: `snapshots/COORD-T001A-RESULT-20261209-170748-CURRENT_TASK.md`; se conservan también `COORD-T001A-DISPATCH-*`, `COORD-T001A-PROGRESS-*`, `COORD-T027R-DOC-RETURN-*`, `COORD-T027R-RESULT-*` y los snapshots históricos. Sin smoke, QA, despliegue, commit ni push.

**Orden vigente:** T001-A cerrada con impedimento exacto. Para completar B0, no hay otro paso ejecutable hasta disponer de una sesión/API local soportadas o de un mecanismo sintético soportado y aprobado. T027 ya está autorizado, pero espera secuencia; no iniciar hasta que la orden vigente lo alcance. T015/T019 esperan API/fixture; T021 depende de B0; T028/T029/T030 conservan sus gates. No iniciar smoke, QA, despliegue, commit o push.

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

2026-12-09 · Coordinator. Solo pendientes reales: T001 `PARTIAL/BLOCKED` (preparación local T001-A completada; falta sesión/API o mecanismo sintético soportado); T015/T019 `PARTIAL`; T021 `BLOCKED` por B0; T027 `AUTHORIZED / PENDING SEQUENCE` por autorización PO, sin iniciar; T028 smoke `PENDIENTE`; T029/T030 `PENDIENTE` tras sus gates. T027-R diagnóstico y documentación `PASS`. No iniciar trabajo dependiente de B0 ni smoke/QA/deploy/commit/push.
