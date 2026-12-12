# HMS — SPEC 009 Alta guiada de Aplicaciones en Faro

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado:** `IN_DEVELOPMENT`; PO aprobó SPEC/Plan/Tasks mediante «Inicia con el desarrollo» el 2026-12-09. B0 está parcial; no `READY_FOR_QA`.  
**Nivel:** L3 por modificar el catálogo persistente de Aplicaciones usado en autenticación/autorización y el ciclo de vida de conversaciones.  
**Origen:** instrucción del Product Owner en este chat.  
**Destinos autorizados:** `MarVirtualWeb/`, API compartida `D:\Proyectos\API_dev\Mantarraya.Auth.Api` y SQL Server DEV mediante SP, sujeto al preflight SQL autenticado. No se autoriza producción, despliegue, commit ni push.  
**Ruta del proyecto:** `D:\Proyectos\MarVirtualPlatform`.  
**Selector Spec-Kit:** `.specify/feature.json` → `specs/009-alta-aplicacion-guiada`.

## Seguimiento — SPEC 009

**Corte:** 2026-12-09 · America/Mexico_City · Coordinator · conciliación posterior a la entrega técnica local.  
**Último evento recuperable:** Development actualizó `DEV_REPORT.md`; Angular build `PASS`, 97/97 pruebas focales; DLL del contrato API `PASS` 25/25. Los scripts SQL `001` y `002` fueron aplicados y reaplicados idempotentemente; las cuatro tablas SPEC009 se comprobaron vacías.  
**Candidato:** Web, build local en `evidence/web-build-final-20261209-r2/`; API, código fuente Windows `D:\Proyectos\API_dev` y SQL DEV. No hay candidata API desplegada ni versión efectiva en DEV acreditada. No hubo smoke ni QA Tester.  
**Preparación:** T002 y T003 pasan conforme al handoff Development; T001 es parcial porque falta comparación visual del flujo Application real. T003 preflight independiente precedió a las migraciones; resultado PASS documentado en `DEV_REPORT.md`. Los scripts reejecutados no insertaron datos y las cuatro tablas continúan en 0 filas.  
**Conciliación:** `DEV_REPORT.md` marca T001 como PASS por disponer del mapa Company; Coordinator lo rebaja a `PARTIAL` porque las capturas allí referidas solo prueban Company y no el estado Application exigido por T001. Sin cambiar el dictamen de Development sobre su trabajo, queda pendiente esa evidencia visual puntual.  
**Límites vigentes:** sin despliegue API, smoke integrado, QA independiente, commit ni push. Tester no está despachado. El HMS permanece `IN_DEVELOPMENT`.

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| B0 · T001 residual | Capturar y comparar el flujo Application real en 1440×900 y 390×844, estado Nombre aceptado/Código pendiente, contra la referencia Company aprobada; registrar navegador, computed styles e íconos | Development | `PARTIAL` | Referencias y variantes ya fijadas; falta la captura real. No cambiar diseño. | `specs/009-alta-aplicacion-guiada/design-references.md`; referencia aprobada `evidence/T001-approved-entity-applications-20261209.png`; capturas SPEC008. Entrega → Coordinator | No |
| B1/B3 · T015 residual | Completar verificaciones funcionales de Application: límites, resumen sin lookup durante captura, `409` con borrador preservado, Code único/carrera, CHAT, cero insert antes de Guardar e idempotencia/estado | Development | `EN CURSO` | APIs y flujo implementados según DEV_REPORT; evidencia actual focal no acredita toda esta matriz. Usar fixture sintético/restaurable y no abrir QA. | Contrato/spec `tests/test-plan.md`; pruebas existentes y reporte DEV. Entrega → Coordinator | No |
| B2/B3 · T019/T025/T026 | Añadir/verificar rechazo, timeout/resultado ambiguo, carrera Guardar/Cancelar y cancelación reusable (repetición, negativos y restauración exacta del contexto) | Development | `PENDIENTE` | Implementación local existe; falta cobertura independiente de los negativos y concurrencia en la versión exacta. | DEV_REPORT y suites focales actuales; añadir evidencia de ejecución atribuible al source actual. Entrega → Coordinator | No |
| B3 · T021/T022 | Verificar responsive, accesibilidad/estados, fidelidad y preguntas/respuestas solo en chat, sin duplicación en panel ni búsqueda durante captura | Development | `PENDIENTE` | T001 visual sirve de referencia; comparar desktop/móvil con el estado real y reportar límites. | `design-references.md`, `tests/test-plan.md`. Entrega → Coordinator | No |
| B4 · T027 | Completar build y regresiones relevantes para la fuente API exacta; documentar SHA/hash fuente y resultado. Sin empaquetar/desplegar en esta orden. | Development | `PARTIAL` | Build y contrato focal pasaron; faltan pruebas/regresiones HINEBA/Faro para esta fuente; API Git `NO_DISPONIBLE`. | `DEV_REPORT.md` registra salida actual; resultado completo → Coordinator | No |
| B4 · T028 | Ejecutar smoke Web/API en la ruta DEV autorizada y guardar evidencia de la candidata exacta, fixtures/reset y vistas desktop/móvil | Development | `PENDIENTE` | Requiere que ruta/candidata ejecutable identifique la versión API; smoke aún no corrido. | Ruta y límites en `WORKFLOW.md`; entregar evidencia → Coordinator | No |
| B4 · T029/T030 | Solo después de DEV smoke y preparación fixture, transferir bloque L3 a Tester; corregir defectos y retestar impactos conservando evidencia anterior | Coordinator → Tester / Development | `PENDIENTE` | `READY_FOR_QA` no satisfecho; no abrir QA ahora. | `tests/test-plan.md`, `DEV_REPORT.md`, `TEST_REPORT.md`; sin acuse Tester | No |

**Entrega y acuse:** Development → Coordinator, 2026-12-09 15:37 · America/Mexico_City · entrega de implementación local en `DEV_REPORT.md`; resultados técnicos referidos arriba. Coordinator despachó T015 a `/root/dev_t015`; recepción e inicio confirmados en este chat: «T015 recibido e iniciado; ejecutaré las pruebas focales del servicio/flujo Application y el contrato API fuente/modelo, y registraré evidencia propia y límites sin tocar QA ni despliegue». Retorno pendiente.  
**Historial/snapshot previo:** `snapshots/COORD-RECONCILE-B0-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T015-DISPATCH-20261209-01-CURRENT_TASK.md` y [snapshot de referencias](snapshots/COORD-RECONCILE-B0-20261209-01-design-references.md).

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

2026-12-09 · B0 conciliado: T002/T003 `PASS`; T001 `PARTIAL` por la evidencia visual Application pendiente. Las referencias y la ausencia exacta de captura están registradas arriba y en `specs/009-alta-aplicacion-guiada/design-references.md`. T015, independiente de la captura visual T001 y de la preparación de QA, está despachada a Development y su inicio fue confirmado. No avanzar tareas que dependan de la referencia visual; no iniciar integración/smoke ni abrir Tester hasta cumplir sus puertas.
