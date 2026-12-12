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

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| B0 · T001 residual | Obtener y comparar la vista Application real en 1440×900 y 390×844, Nombre aceptado/Código pendiente; registrar navegador y computed styles | Development | `PARTIAL` | La vista no está disponible: `localhost:4200` no escucha, `/login` agotó tiempo y API Application no publicada. No generar simulaciones ni desplegar. B0 sigue abierto por esta pieza. | Mapa de referencias, pieza faltante exacta e imagen aprobada: `design-references.md`, `evidence/T001-approved-entity-applications-20261209.png`; reintentar cuando exista vista local → Coordinator | No |
| B0 · T002 | Revalidar destino API oficial y compatibilidad observada sin modificarlo | Development | `PASS` | Estructura revisada y referencia activa Mac comparada por hashes; Git API `NO_DISPONIBLE`. | `DEV_REPORT.md`, evidencia `T002-api-reference-20261209-143547` → Coordinator | No |
| B0 · T003 | Preflight SQL DEV autenticado independiente antes de cualquier otra tarea SQL | Development | `PASS` | Identidad/base/permisos de migración comprobados antes de ejecutar; scripts `001`/`002` aplicados y repetidos idempotentemente; cuatro tablas SPEC009 vacías. | `DEV_REPORT.md` y addenda de migración/preflight → Coordinator | No |
| B1/B3 · T015 residual | Acreditar límites SP, permiso CHAT vivo, cero insert previo a Guardar, carrera Code y replay real | Development | `PARTIAL` | 99/99 Access Admin, Flow 5/5 y contrato fuente/modelo 25/25 son pruebas offline; no cubren API/SQL vivo ni fixture. | `evidence/T015-DEV-tests-20261209.md`, addendum `DEV_REPORT.md`; requiere candidato/fixture → Coordinator | No |
| B2/B3 · T019 residual | Acreditar persistencia antes/después y concurrencia transaccional para validación, rechazo y Guardar/Cancelar | Development | `PARTIAL` | Validación 422 y ambas direcciones de carrera pasan con mocks; API/SQL/fixture real no ejecutados. | `evidence/T019-T024-DEV-recovery-20261209.md` → Coordinator | No |
| B2 · T024 | Cancelar reusable en Company alineado con el contrato T024 aprobado | Development | `PASS` focal cliente | Fuente actual SHA-256 `68E3333DFCBB65B2E9BC54206510FFE2D248F5D5FDE3506171BE7AE5985A1DB2`; servicios 40/40 y páginas 52/52. Sin integración API/SQL. | `DEV_REPORT.md`, `evidence/T019-T024-DEV-recovery-20261209.md` → Coordinator | No |
| B3 · T022 | Preguntas/respuestas solo en chat y avance sin duplicar mensajes ni llamadas de búsqueda durante captura | Development | `PASS` offline | TestBed `access-admin-page.spec.ts` 39/39 y `git diff --check` PASS; no acredita HTTP/SQL vivo. | `evidence/T022-DEV-angular-offline-20261209.md` → Coordinator | No |
| B3 · T021 | Verificar responsive, accesibilidad/estados y fidelidad visual desktop/móvil | Development | `PENDIENTE` | Depende de la referencia Application real T001; no iniciar hasta cerrar B0. | `design-references.md`, `tests/test-plan.md` → Coordinator | No |
| B4 · T027 | Build/regresión API offline y auditoría de seguridad de runner predeterminado | Development | `PARTIAL` | Ambos builds PASS/0 errores con 6 warnings ImageSharp; regresiones seleccionadas 81/81; runner total 312/324 PASS, 12 FAIL por rutas absolutas que apuntan fuera del checkout. Evidencia de suite: `evidence/T027-api-default-suite-20261209.md` y `.log`. | Diagnóstico residual T027-R en curso → Coordinator | No |
| B4 · T027-R | Diagnosticar sin mutaciones las 12 rutas fallidas y comprobar si cabe una ejecución aislada por proceso, sin editar ni enlazar archivos | Development | `IN_PROGRESS` | Acuse recibido; inspección de constructores de ruta y overrides de entorno. No repetir suite ni salir del workspace; si no hay workaround seguro, solicitar cambio autorizado del runner. Independiente de T001/B0 visual. | Resultado esperado: análisis de rutas, alternativas seguras y recomendación → Coordinator | No |
| B4 · T028 | Smoke Web/API en la ruta DEV y candidata exacta | Development | `PENDIENTE` | No hay API publicada/versionada como candidata; no ejecutar en esta orden. | Requiere candidata y evidencia según `WORKFLOW.md` → Coordinator | No |
| B4 · T029/T030 | QA L3 independiente y retests de defectos | Coordinator → Tester / Development | `PENDIENTE` | Solo tras DEV smoke, candidata exacta y fixtures/reset; `READY_FOR_QA` no satisfecho. | `tests/test-plan.md`, `DEV_REPORT.md`, `TEST_REPORT.md`; sin dispatch a Tester → Coordinator | No |

**Acuses y cortes:** T015, T001 residual, T019/T024, T027 suite y T022 tuvieron despacho/acuse/retorno documentados en los snapshots `COORD-T015-*`, `COORD-T001-*`, `COORD-T019-*`, `COORD-T024-*`, `COORD-T027-*` y `COORD-T022-RETURN-*`. T027 finalizó `PARTIAL` en 312/324, no continúa “en curso”. T022 finalizó `PASS` offline. T024 está alineado con la confirmación PO sobre el cambio concurrente ajeno y su hash final está registrado arriba. T027-R fue recibido e iniciado por Development el 2026-12-09 16:18 · America/Mexico_City; análisis solo lectura, acuse verificable en el chat. Sin smoke, QA, despliegue, commit ni push.  
**Snapshots:** incluye el estado previo en `snapshots/COORD-FINAL-RECONCILE-20261209-161608-CURRENT_TASK.md` y los snapshots históricos de dispatch/retorno enumerados arriba.

**Retorno posterior al corte:** T027 auditó que la ruta predeterminada no invoca API remota ni SQL; compiló API y tests con 0 errores y ejecutó 81 regresiones seleccionadas offline PASS. La suite predeterminada total fue 312 PASS/12 FAIL de 324; los fallos son `FileNotFoundException` por supuestos `D:\Proyectos\specs` y `D:\Proyectos\Database\Scripts` en lugar de `D:\Proyectos\MarVirtualPlatform\...`. El DLL/log/hash están en `evidence/T027-api-default-suite-20261209.md` y `.log`. T022 es PASS offline 39/39. Sin SQL/API externa, smoke, QA o despliegue.

**Orden vigente:** cerrar B0 requiere exclusivamente la captura y comparación de la vista Application real T001. Mientras tanto, no iniciar tareas dependientes de B0 ni T021. T027-R es la tarea independiente vigente; Development confirmó recepción e inicio. Al devolver el diagnóstico, reportar si existe workaround aislado dentro del workspace o si hace falta autorización para modificar el runner. No iniciar smoke/QA/despliegue.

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
