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
**Último evento recuperable:** Development entregó T024 `PASS` focal sobre el hash actual `68E333…`; Cancelar Company usa el coordinador público con y sin propuesta; retests 40/40 servicios y 52/52 páginas. T019 queda parcial. Build Angular `PASS`, suite anterior 99/99, Application Flow 5/5 y contrato API fuente/modelo 25/25. Los scripts SQL `001` y `002` se aplicaron/reaplicaron idempotentemente; cuatro tablas SPEC009 vacías.  
**Candidato:** Web, build local en `evidence/web-build-final-20261209-r2/`; API, código fuente Windows `D:\Proyectos\API_dev` y SQL DEV. No hay candidata API desplegada ni versión efectiva en DEV acreditada. No hubo smoke ni QA Tester.  
**Preparación:** T002 y T003 pasan conforme al handoff Development; T001 es parcial porque falta comparación visual del flujo Application real. T003 preflight independiente precedió a las migraciones; resultado PASS documentado en `DEV_REPORT.md`. Los scripts reejecutados no insertaron datos y las cuatro tablas continúan en 0 filas.  
**Conciliación:** `DEV_REPORT.md` marca T001 como PASS por disponer del mapa Company; Coordinator lo rebaja a `PARTIAL` porque las capturas allí referidas solo prueban Company y no el estado Application exigido por T001. Sin cambiar el dictamen de Development sobre su trabajo, queda pendiente esa evidencia visual puntual.  
**Límites vigentes:** sin despliegue API, smoke integrado, QA independiente, commit ni push. Tester no está despachado. El HMS permanece `IN_DEVELOPMENT`.

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| B0 · T001 residual | Capturar y comparar el flujo Application real en 1440×900 y 390×844, estado Nombre aceptado/Código pendiente, contra la referencia Company aprobada; registrar navegador, computed styles e íconos | Development | `PARTIAL` | Development comprobó que `localhost:4200` no escucha y `/login` agotó tiempo; API Application no publicada. Sin captura ni computed styles. No desplegar ni simular vista integrada. | `design-references.md` registra el resultado recibido; imagen aprobada `evidence/T001-approved-entity-applications-20261209.png`; reporte de retorno en chat. Reintentar cuando exista una vista local del componente real. Entrega → Coordinator | No |
| B1/B3 · T015 residual | Acreditar contra código/API/SQL ejecutable límites del SP, permiso CHAT vivo, cero insert previo a Guardar, carrera Code única y replay real del Guardar | Development | `PARTIAL` | Angular 8/8 archivos y 99/99; Flow 5/5; contrato fuente/modelo 25/25. Estas pruebas no llaman API/SQL; no se desplegará ni abrirá QA. | `evidence/T015-DEV-tests-20261209.md`, hashes incluidos; addendum de `DEV_REPORT.md`. Requiere candidato/fixture futuro → Coordinator | No |
| B2/B3 · T019 residual | Acreditar la persistencia sintética antes/después y concurrencia transaccional del servidor para validación, rechazo y carrera Guardar/Cancelar | Development | `PARTIAL` | Cliente: validación `422` y ambas direcciones de carrera pasan en pruebas controladas. No se ejecutó API/SQL real ni persistencia; requiere API/fixture. Sin despliegue, smoke o QA en este turno. | `evidence/T019-T024-DEV-recovery-20261209.md`; entrega → Coordinator | No |
| B3 · T021 | Completar responsive/accesibilidad/estados y fidelidad visual desktop/móvil usando la captura Application real; reutilizar la evidencia T001, sin duplicarla | Development | `PENDIENTE` | Depende de la comparación real Application T001, hoy bloqueada por servidor Web local ausente y API no publicada. Sin despliegue/smoke/QA. | `design-references.md`, `tests/test-plan.md`. Entrega → Coordinator | No |
| B4 · T027 residual | Auditar seguridad del runner predeterminado y ejecutar suite API offline completa si excluye llamadas remotas/SQL; documentar total y gaps sin pasar a integración | Development | `EN CURSO` | 81/81 pruebas seleccionadas y ambos builds PASS. Developer inspecciona clases del runner; API Git `NO_DISPONIBLE`. No API/SQL viva, paquete, despliegue, smoke o QA. | `evidence/T027-API-regression-20261209.md` y addendum actualizado. Entrega → Coordinator | No |
| B4 · T028 | Ejecutar smoke Web/API en la ruta DEV autorizada y guardar evidencia de la candidata exacta, fixtures/reset y vistas desktop/móvil | Development | `PENDIENTE` | Requiere que ruta/candidata ejecutable identifique la versión API; smoke aún no corrido. | Ruta y límites en `WORKFLOW.md`; entregar evidencia → Coordinator | No |
| B4 · T029/T030 | Solo después de DEV smoke y preparación fixture, transferir bloque L3 a Tester; corregir defectos y retestar impactos conservando evidencia anterior | Coordinator → Tester / Development | `PENDIENTE` | `READY_FOR_QA` no satisfecho; no abrir QA ahora. | `tests/test-plan.md`, `DEV_REPORT.md`, `TEST_REPORT.md`; sin acuse Tester | No |

**Entrega y acuse:** T015 `PARTIAL`: Angular 8/8 archivos/99 pruebas; Application Flow 5/5; contrato fuente/modelo API 25/25. T001 `PARTIAL`: localhost 4200 no escucha, `/login` agotó tiempo y API Application no publicada; sin captura/computed styles. T019 `PARTIAL`: tests Application y recovery cliente; no persistencia API/SQL ni concurrencia transaccional. T024 reabierto tras la confirmación PO de las 15:56; Development recibió/inició 15:57 y retornó `PASS` focal a las 15:59, hash actual verificado `68E3333DFCBB65B2E9BC54206510FFE2D248F5D5FDE3506171BE7AE5985A1DB2`; retests 40/40 servicios y 52/52 páginas. Se preservan FAIL/hashes intermedios en `evidence/T019-T024-DEV-recovery-20261209.md`. Coordinator despachó T027 a `/root/dev_t027_api`; recepción/inicio confirmados 2026-12-09 16:00 · America/Mexico_City; retorno pendiente. Sin integración, despliegue, smoke, QA, commit ni push.  
**Historial/snapshot previo:** `snapshots/COORD-RECONCILE-B0-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T015-DISPATCH-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T015-RETURN-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T001-DISPATCH-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T001-RESULT-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T019-DISPATCH-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T019-FINDING-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T019-FINAL-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T024-REAUTH-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T024-RETURN-20261209-01-CURRENT_TASK.md`, `snapshots/COORD-T027-DISPATCH-20261209-01-CURRENT_TASK.md` y snapshots de referencias en `snapshots/`.

**Retorno posterior al corte:** T027 `PARTIAL`, build API/proyecto de tests `PASS`/0 errores y 81/81 regresiones seleccionadas offline; evidencia `evidence/T027-API-regression-20261209.md`, sin suite API completa ni API/SQL vivo. T022 `PASS` para verificación DOM con TestBed/API controlada: `access-admin-page.spec.ts` 39/39 y `git diff --check` `PASS`; preguntas/respuestas solo en chat, panel sin prompt duplicado, capture sin llamadas a búsqueda/status/confirm/chat/lista. Evidencia `evidence/T022-DEV-angular-offline-20261209.md`; `DEV_REPORT.md` addendum. El primer agente T022 falló por límite de uso antes de entregar; la reasignación a `/root/dev_t015` se completó. Sin smoke, despliegue ni QA.  
**Actividad activa:** Development `/root/dev_t015` recibió T027 residual y confirmó que el runner por defecto separa los modos SQL/API remota/Azure/despliegue detrás de flags; está terminando la auditoría de las clases incluidas antes de ejecutar. Recepción/inicio: 2026-12-09 16:10 · America/Mexico_City; retorno pendiente.  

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

2026-12-09 · B0 conciliado: T002/T003 `PASS`; T001 `PARTIAL`. T015/T019 `PARTIAL`; T024 `PASS` focal cliente; T022 `PASS` TestBed offline. T027 regresiones seleccionadas `PASS`, residual de suite offline en curso. T021 visual sigue pendiente por T001. Sin Tester, API/SQL vivo, smoke ni despliegue.
