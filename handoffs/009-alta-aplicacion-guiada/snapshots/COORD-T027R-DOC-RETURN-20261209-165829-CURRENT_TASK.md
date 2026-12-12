# HMS — SPEC 009 Alta guiada de Aplicaciones en Faro

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT`; PO aprobó SPEC/Plan/Tasks mediante «Inicia con el desarrollo» el 2026-12-09. B0 está parcial; no `READY_FOR_QA`.  
**Nivel:** L3 por modificar el catálogo persistente de Aplicaciones usado en autenticación/autorización y el ciclo de vida de conversaciones.  
**Origen:** instrucción del Product Owner en este chat.  
**Destinos autorizados:** `MarVirtualWeb/`, API compartida `D:\Proyectos\API_dev\Mantarraya.Auth.Api` y SQL Server DEV mediante SP, sujeto al preflight SQL autenticado. No se autoriza producción, despliegue, commit ni push.  
**Ruta del proyecto:** `D:\Proyectos\MarVirtualPlatform`.  
**Selector Spec-Kit:** `.specify/feature.json` → `specs/009-alta-aplicacion-guiada`.

## Seguimiento — SPEC 009

**Corte:** 2026-12-09 · America/Mexico_City · Coordinator · conciliación de resultados y despacho de tarea independiente.  
**Último estado verificado:** T001 `PARTIAL`; T002/T003 `PASS`; T015/T019 `PARTIAL`; T022 `PASS` (39/39); T024 `PASS` focal (40/40 servicios, 52/52 páginas); T027 `PARTIAL` (build API 0 errores, regresiones seleccionadas 81/81, suite predeterminada 312/324 con 12 fallas de rutas). Angular pasó 97/97 antes del incremento de T015 y 99/99 después; contrato API fuente/modelo 25/25. Los scripts SQL `001` y `002` se aplicaron/reaplicaron idempotentemente; cuatro tablas SPEC009 vacías.  
**Candidato:** Web, build local en `evidence/web-build-final-20261209-r2/`; API, código fuente Windows `D:\Proyectos\API_dev` y SQL DEV. No hay candidata API desplegada ni versión efectiva en DEV acreditada. No hubo smoke ni QA Tester.  
**Preparación:** T002 y T003 pasan conforme al handoff Development; T001 es parcial porque falta comparación visual del flujo Application real. T003 preflight independiente precedió a las migraciones; resultado PASS documentado en `DEV_REPORT.md`. Los scripts reejecutados no insertaron datos y las cuatro tablas continúan en 0 filas.  
**Conciliación:** `DEV_REPORT.md` marca T001 como PASS por disponer del mapa Company; Coordinator lo rebaja a `PARTIAL` porque las capturas allí referidas solo prueban Company y no el estado Application exigido por T001. Sin cambiar el dictamen de Development sobre su trabajo, queda pendiente esa evidencia visual puntual.  
**Límites vigentes:** sin despliegue API, smoke integrado, QA independiente, commit ni push. Tester no está despachado. El HMS permanece `IN_DEVELOPMENT`.

| Referencia | Pendiente real | Responsable | Estado | Dependencia/bloqueo | Acuse y evidencia disponible | Acción del PO |
|---|---|---|---|---|---|---|
| B0 · T001 | Capturar y comparar la pantalla real Application en 1440×900 y 390×844, Nombre aceptado/Código pendiente; medir computed styles | Development | `PARTIAL` | App local no disponible (`localhost:4200` no escucha, `/login` agota tiempo; API Application no publicada). B0 continúa abierto. | No hubo inicio/acuse nuevo; esperar vista local. Mapa y pieza faltante: `design-references.md`; referencia aprobada: `evidence/T001-approved-entity-applications-20261209.png`. | No |
| B1/B3 · T015 | Acreditar en API/SQL/fixture límites del SP, permiso CHAT, cero insert antes de Guardar, unicidad concurrente de Code y replay real | Development | `PARTIAL` | Las pruebas 99/99, Flow 5/5 y contrato 25/25 son offline; falta endpoint/fixture ejecutable. | Evidencia existente: `evidence/T015-DEV-tests-20261209.md`; requiere candidato/fixture. | No |
| B2/B3 · T019 | Acreditar persistencia antes/después y concurrencia transaccional de validación, rechazo y Guardar/Cancelar | Development | `PARTIAL` | Pruebas cliente 422 y carreras con mocks; API/SQL/fixture real no ejecutados. | Evidencia existente: `evidence/T019-T024-DEV-recovery-20261209.md`; requiere API/fixture. | No |
| B3 · T021 | Verificar responsive, accesibilidad/estados y fidelidad visual desktop/móvil | Development | `BLOCKED` | Depende de cerrar T001/B0; no comenzar antes. | Referencias en `design-references.md` y `tests/test-plan.md`; sin acuse porque no se despachó. | No |
| B4 · T027-R cierre documental | Registrar el diagnóstico recibido en evidencia Development y `DEV_REPORT.md`, preservando 312/324 como resultado `PARTIAL` | Development | `IN_PROGRESS` | El diagnóstico ya terminó; esta fila es solo su persistencia en el reporte oficial. No repetir análisis ni suite. | `/root/dev_t015` confirmó recepción e inicio el 2026-12-09 16:57 · America/Mexico_City; turno del subagente activo (collaboration status `running`). Referencia de ejecución: `evidence/T027-api-default-suite-20261209.md` y `.log`. | No |
| B4 · T027 residual | Resolver los 12 fallos del runner y obtener suite completa | Product Owner → Development | `BLOCKED` | T027-R concluyó que no hay workaround aislado por proceso: se necesita cambio al descubrimiento de rutas/layout del runner, fuera del despacho de diagnóstico actual. No modificar sin autorización expresa. | T027-R diagnóstico recibido; detalle provisional abajo. Resultado actual 312 PASS/12 FAIL; log SHA-256 `6B9E655A059314F0E25A25319CC633E22A5EA7CCDAF3599EE6C5AEB9D61E0A6D`. | Sí: autorizar o no el cambio del runner |
| B4 · T028 | Ejecutar smoke Web/API DEV contra candidata identificada y registrar evidencia | Development | `PENDIENTE` | No hay API publicada/versionada como candidata; en esta orden está expresamente prohibido iniciar smoke. | Sin acuse/ejecución; requiere candidata y gates de `WORKFLOW.md`. | No |
| B4 · T029/T030 | Ejecutar QA L3 independiente y retests de defectos | Coordinator → Tester / Development | `PENDIENTE` | Espera smoke, candidata exacta, fixtures/reset y `READY_FOR_QA`; no iniciar QA. | Sin acuse Tester; referencia `tests/test-plan.md`, `DEV_REPORT.md`, `TEST_REPORT.md`. | No |

**T027-R — resultado recibido de Development:** acuse e inicio ocurrieron en el turno `/root/dev_t015`; el Developer concluyó diagnóstico sin mutaciones, sin repetir la suite. `Program.cs:583, 751–760`, `FaceDetectionApiTests.cs:42, 52–56` y `HinebaCatalogContractTests.cs:118, 180, 190, 223, 249, 256, 418, 528, 766–772, 950, 1451–1463` resuelven fuentes con `AppContext.BaseDirectory`/`ProjectRoot()` hacia `D:\Proyectos\specs` o `D:\Proyectos\Database\Scripts\Migrations`. El DLL actual devuelve `D:\Proyectos\API_dev`; el directorio de trabajo no cambia esas rutas. No son configurables por entorno; esas ubicaciones no existen y los archivos esperados no están en los otros layouts revisados. Reubicar/copy output o filtrar casos no produciría la suite completa. Conclusión: sin workaround seguro de proceso; se requiere autorización del PO para modificar descubrimiento/layout del runner. El resultado detallado se conserva en el turno Development; falta anexarlo al reporte oficial.

**Acuses y snapshots:** el estado previo está en `snapshots/COORD-T027R-RESULT-20261209-165607-CURRENT_TASK.md`; también se conservan los snapshots históricos `COORD-T015-*`, `COORD-T001-*`, `COORD-T019-*`, `COORD-T024-*`, `COORD-T027-*` y `COORD-T022-RETURN-*`. Sin smoke, QA, despliegue, commit ni push.

**Orden vigente:** Development está ejecutando el cierre documental T027-R, con acuse recibido en `/root/dev_t015` y estado `running`; debe entregar evidencia y actualización de `DEV_REPORT.md`. La suite queda `PARTIAL` y cualquier corrección al runner espera autorización expresa del PO. B0 sigue `PARTIAL` por T001 y T021 sigue bloqueada por esa dependencia. No iniciar smoke, QA o despliegue.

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

2026-12-09 · Coordinator. Estado vigente: T002/T003 `PASS`; T001 `PARTIAL` (falta captura Application real y comparación visual); T015/T019 `PARTIAL`; T022 `PASS` offline 39/39; T024 `PASS` focal cliente (40/40 servicios, 52/52 páginas); T027 `PARTIAL` (81/81 regresiones seleccionadas, suite 312/324 por 12 rutas ausentes); T027-R `IN_PROGRESS` con acuse Development confirmado. T021 espera cierre B0. No iniciar tareas dependientes de B0 ni T021; no smoke, QA, despliegue, commit o push.
