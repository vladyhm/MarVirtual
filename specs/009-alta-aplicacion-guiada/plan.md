# Plan: Alta guiada de Aplicaciones en Faro

**Branch**: `009-alta-aplicacion-guiada` | **Fecha**: 2026-12-09 | **SPEC**: [spec.md](spec.md)  
**Nivel**: L3 | **Estado del paquete**: aprobado por instrucción expresa del PO en este chat, 2026-12-09; desarrollo autorizado dentro del alcance y destinos documentados.

## Resumen

Agregar el alta guiada de Aplicaciones en Faro, solicitando Nombre y luego Código, con el mismo patrón de interacción de Compañías: preguntas y respuestas en el chat, línea de vida y resumen en el panel lateral, confirmación explícita y cancelación recuperable. La propuesta requiere una operación versionada en la API compartida Mantarraya y un SP para registrar en `security.Applications`, pues la investigación no encontró operación de alta existente. También requiere registrar de forma confiable el origen temporal de la conversación iniciada por «+» y habilitar su borrado acotado al cancelar; se reutilizará para Aplicaciones y el caso limitado de Compañías descrito en SPEC 008. No se alterará el esquema de Aplicaciones salvo sus registros ni se creará API paralela.

## Contexto técnico

| Área | Decisión de planificación |
|---|---|
| Web | Angular y TypeScript del proyecto `MarVirtualWeb/`; conservar la estructura `features/access-admin/` y los componentes/servicios de registro guiado existentes. |
| API | Proyecto oficial compartido `D:\Proyectos\API_dev\Mantarraya.Auth.Api`, C# / .NET 8.0; Controller → Repository → SP. Crear contrato versionado dentro de la API existente. |
| Datos | SQL Server existente. `security.Applications` conserva esquema y restricciones actuales. SP de alta en el esquema `security`; metadatos de conversación temporal en `MARVIRTUAL` solo si la inspección de esquema confirma esa pertenencia y no hay estructura existente reutilizable. |
| Dependencia | La operación de alta de Aplicaciones y la operación segura de cancelar conversación no se encontraron en el API/SQL revisados. Requieren implementación aprobada por SPEC/Plan/Tasks. |
| Pruebas | Pruebas unitarias/API disponibles en la solución compartida y verificación Web desde Angular local; casos funcionales y visuales se detallan en [tests/test-plan.md](tests/test-plan.md). No se han ejecutado. |
| Entorno objetivo | Desarrollo en Windows dentro de `API_dev` y `MarVirtualWeb`; integración Web con Faro DEV en Mac mini por la ruta local vigente. PO-009-001 incluye la publicación autorizada del paquete exacto en `mantarraya-dev`; producción continúa excluida. |
| Rendimiento | Sin objetivo numérico nuevo; una captura guiada es interactiva y secuencial. Cada operación debe terminar en estado explícito y no crear duplicados al repetirse. |
| Alcance | Alta de una Aplicación y corrección limitada del cancelado de conversación temporal para Aplicaciones/Compañías. Sin edición/baja, asignaciones, permisos nuevos ni rediseño. |

## Comprobación contra Constitution

- **L3**: crea dato persistente que integra el catálogo de autenticación/autorización, reutiliza autorización CHAT y requiere borrado con límite de propiedad. SDD completo y QA independiente obligatorios.
- Angular solo consume HTTP; Mantarraya valida CHAT en cada operación y ejecuta persistencia mediante SP. No se añade API paralela ni conexión SQL en el navegador.
- La creación de Aplicación y la cancelación temporal deben ser idempotentes o tener resultado consultable para resolver reintentos/timeouts sin duplicidad ni borrado de chats preexistentes.
- La regla `Name`/`Code` y defaults viene del DDL vigente. No se importa el modelo de datos de Compañías.
- UI sin cambio visual por defecto: reutilizar la composición y las variantes aprobadas de SPEC 008 / PreClinic Angular. Antes de `READY_FOR_DEV`, especificar captura aprobada y archivos/clases exactos por pieza; si una referencia no cubre la nueva pieza, bloquear solo esa pieza y resolver con el PO.
- El flujo SQL DEV requiere el preflight autenticado e independiente de `handoffs/WORKFLOW.md` antes de trabajos dependientes de SQL. No consultar ni migrar SQL en esta etapa documental.
- No aplicar migraciones, desplegar API, alterar servicios, publicar, hacer commit ni push en esta etapa.

## Decisiones de diseño

1. **Captura y persistencia**: durante captura, validar requeridos/formato/máximos (Name 100 y Code 50 unidades UTF-16), guardar la propuesta temporal y no consultar duplicados. Mostrar resumen con ambos datos válidos aunque Code ya exista. Al Guardar, API/SP resuelven Code único en una operación final atómica; `security.Applications` no documenta unicidad de Name. Un conflicto devuelve `409` asociado a Code y mantiene el borrador recuperable. El SP inserta solo Name/Code; `Id`, `IsActive=1` y `CreatedAt` quedan a cargo de defaults. La respuesta y `operationId` resuelven resultado e idempotencia.
2. **Errores/reintentos**: la operación de confirmación recibe un `operationId` de idempotencia ligado a la persona, aplicación y propuesta. Un conflicto de `Code` devuelve error de dominio sin borrar la propuesta; ante timeout, consultar estado por el mismo identificador antes de repetir un insert.
   Para la carrera Confirm/Cancel aprobada en Q7, un `1205`/conflicto de serialización con ganador desconocido produce `503 OPERATION_UNKNOWN`; STATUS consulta el registro durable de ciclo de vida/cancelación y reporta `CANCELLED` si Cancel ganó. El cliente cierra y restaura el contexto sin repetir Guardar. Si Confirm ganó, Cancel responde `409 ALREADY_COMMITTED` y conserva chat y Aplicación. La prueba debe controlar ambos órdenes.
3. **CHAT**: reutilizar el permiso vigente que habilita CHAT y el alta de Compañías, según decisión del PO: todas las personas con acceso CHAT pueden realizar las acciones del chat. Comprobar identidad/sesión, `appId` y esa autorización en cada endpoint, incluida cancelación. El gate/API actual debe cotejarse contra esta semántica; si exige un rol adicional o excluye una cuenta con CHAT, se corrige dentro del alcance aprobado antes de despacho.
4. **Ciclo de vida reusable**: cuando «+» abre una conversación sin selección previa, `POST /guided-conversation/v1/open` crea por transacción idempotente conversación, comando inicial, primera pregunta, estado del flujo y marcador temporal. `POST /guided-conversation/v1/cancel` es el coordinador público común para handlers registrados: despacha la cancelación de propuesta por `flowKind` y decide eliminación/preservación del chat bajo una sola transacción y contrato. En SPEC009 los handlers son Application y Company; otras entidades requieren registrarse y aprobarse en su propio alcance. La eliminación se limita al chat cuyo marcador/propietario/aplicación/estado validan; falla de forma segura si la marca no existe. Repetir operación devuelve el resultado final. No aceptar un ID arbitrario como autorización suficiente.
5. **Paridad Compañías**: integrar la misma operación de cancelación temporal al flujo de Compañías solo en el escenario «+» sin conversación seleccionada. No cambiar captura, permisos, reglas de negocio, errores ni otros comportamientos de la SPEC 008.
6. **Estado recuperable**: propuesta capturada, etapa y resultado de la operación se recuperan desde estado transitorio versionado del servidor (operación/vista) asociado a conversación y propietario, siguiendo el patrón existente de registro de Compañías sin reutilizar su entidad de negocio. Al cancelar, descartar propuesta primero; eliminar conversación temporal solo si el servidor confirma la pertenencia temporal. Si el borrado falla, mostrar error accionable y conservar el identificador/contexto para reintentar; no afirmar que se eliminó.
7. **Presentación**: chat conserva mensajes de pregunta/respuesta; panel lateral conserva línea de vida, valores aceptados, resumen y acciones. No duplicar las preguntas o respuestas en la línea de vida.

## Riesgos y mitigaciones

| Riesgo | Mitigación prevista |
|---|---|
| Falta operación actual para insertar Aplicaciones. | Diseñar endpoint/DTO y SP explícitos; validar restricción única en SQL y mapear conflicto a error seguro; no enviar SQL desde Angular. |
| Consulta temprana de duplicado ocultaría el resumen o tendría una carrera. | No consultar duplicados durante capture; confirmar Code con la restricción única y el resultado atómico de Guardar; reintentos usan `operationId` y devuelven el mismo resultado. |
| Borrar por ID pudiera eliminar un chat ordinario o de otra persona. | Marcador de temporalidad creado por servidor, verificación de dueño/app/permiso CHAT, operación transaccional e idempotente; no borrar si el marcador no valida. |
| Estado ambiguo tras timeout de Guardar. | `operationId`, consulta de resultado y no repetir un insert sin resolver el estado anterior. |
| Cancelación y Guardar concurren. | Máquina de estados server-side y transición atómica. Si Cancel gana, Confirm comunica `503 OPERATION_UNKNOWN` y STATUS resuelve `CANCELLED`; la UI sale y restaura contexto sin reintentar Guardar. Si Confirm gana, Cancel devuelve `ALREADY_COMMITTED` y preserva el chat. Probar ambos órdenes de serialización; la evidencia vigente solo cubre Cancel ganador. |
| El historial recién creado se persiste antes de marcarlo temporal. | Creación del chat, comando inicial y marcador en la misma transacción del servidor o secuencia con compensación segura; bloquear despacho si el mecanismo no puede garantizar el límite. |
| Referencia visual de nueva entidad incompleta. | Reusar patrón de Compañías sin rediseño; documentar mapa visual exacto antes de implementación. Sin referencia, preparar captura/revisión para la pieza afectada antes de `READY_FOR_DEV`. |
| Cambio compartido API afecta HINEBA u otros consumidores. | DTOs/rutas nuevas versionadas y aditivas, pruebas de compatibilidad y regresiones delimitadas en API compartida. |

## Grafo de dependencias y bloques propuestos

| Bloque | Entrega | Proveedor → consumidor | Criterio de salida |
|---|---|---|---|
| B0 — Contratos, preparación visual y preflight | Contratos aprobados, mapa de UI, compatibilidad y preflight API/SQL | SPEC/Plan/Tasks → B1/B2/B3 | Sin decisión material pendiente; captura/clases aprobadas localizables; acceso/SQL DEV comprobado para tareas que lo requieran. |
| B1 — API y persistencia | Permiso CHAT, estado guiado, alta de Aplicaciones e idempotencia | Contrato → B2 y B3 | SP/API probados; rechazo duplicado y timeout recuperable; cancelación segura no toca conversaciones previas. |
| B2 — Ciclo de vida común de conversación | Apertura atómica/idempotente y cancelación extensible a handlers de Application y Company | B1/contrato → B3 | Reintentar apertura no duplica conversación/comando/prompt; cancelar «+» sin selección elimina solo chat temporal; conversación previa se conserva; tipos no registrados se rechazan. |
| B3 — UI Angular Aplicaciones | Captura Nombre→Código, resumen/guardar/cancelar, estados y panel lateral | B1+B2 → B4 | Flujo funcional sin búsquedas accidentales, fidelidad visual referenciada, mensajes conservados según especificación. |
| B4 — Integración y regresión | Preflight/smoke Development, QA independiente Tester, correcciones y retests | B1+B2+B3 → cierre | Candidata exacta, fixtures resetables, matrices/evidencias completas, sin FAIL/BLOCKED crítico. |

Los bloques son una propuesta de secuencia y no autorización de trabajo. El grafo actual es acíclico: contrato → API/SQL → flujos de cliente → integración/QA. Antes de `READY_FOR_DEV`, Coordinator confirmará dependencias reales y decisiones funcionales cerradas. Un fallo de preflight SQL bloquea solo el bloque dependiente de SQL.

## Estructura afectada prevista

```text
MarVirtualWeb/src/app/features/access-admin/
├── pages/access-admin-page.html|ts|scss
├── models/ (modelos de registro y estado de conversación temporal)
├── services/ (flujo de alta y cliente HTTP versionado)
└── components/ (resumen/estado lateral existente o extensión puntual)

D:/Proyectos/API_dev/
├── Mantarraya.Auth.Api/Controllers/Rag/ (endpoint versionado)
├── Mantarraya.Auth.Api/Models/RagMarVirtual/ (DTOs)
├── Mantarraya.Auth.Api/Data/ (repository/SP)
└── DataBase/ (SP de alta security y almacenamiento/cancelación temporal aprobado)

specs/009-alta-aplicacion-guiada/
├── contracts/
├── tests/test-plan.md
└── tareas y reportes según propiedad de rol
```

La lista de archivos del API es una propuesta sujeta a inspección de su estructura vigente antes de modificarla. Los destinos externos solo se trabajarán después de aprobar el paquete SDD y cumplir su preflight/autorización.

## Puertas de verificación

- Antes de implementación: aprobación expresa de SPEC/Plan/Tasks; referencias visuales exactas; contratos/versiones revisados; preflight SQL autenticado e independiente; ruta estándar API/Web DEV disponible para las tareas que la necesiten.
- Development: pruebas de SP/API, unicidad/idempotencia, CHAT positivo/negativo, aislamiento entre usuarios/conversaciones, operación API compartida, Angular y smoke de cada bloque; candidato exacto y comparación visual escritorio/móvil.
- Tester L3: validación independiente de los casos de [matriz de pruebas](tests/test-plan.md), con cuenta CHAT y controles negativos ya autorizados, ambiente/candidata identificados y fixtures resetables.
- Resultados no ejecutados permanecen `NOT_RUN`/`NOT_PREPARED`; el estado de implementación y QA se mantiene en `handoffs/009-alta-aplicacion-guiada/CURRENT_TASK.md`.

## Entrega y publicación DEV — PO-009-001

El SDD aprobado ahora incluye preparar y publicar en el `mantarraya-dev` existente los endpoints y SP de SPEC009. Development debe completar T031 (Traer/comparar, pruebas/regresiones, staging y paquete SHA), T032 (Preparar, rollback verificado, Enviar el mismo paquete una vez y cotejar rutas) y T033 (fixtures/reset, T001 y smoke). No reconstruir ni sustituir el paquete entre Preparar y Enviar. Cualquier precondición fallida detiene solo el tramo dependiente y conserva evidencia; revertir si el despliegue/health falla. Producción, Azure, `.env.dev`, permisos, commit y push siguen excluidos. El GET de OpenAPI verifica contrato publicado, no funcionamiento; T028/T029 conservan sus pruebas funcionales y QA L3.

## Ajuste aprobado de T005/T006 — alcance local

El PO aprobó que `/open` entregue el estado inicial completo y que los marcadores de Aplicaciones y Compañías expiren a las 24 horas, bloqueen Capturar/Guardar y preserven el historial. El replay devuelve la conversación/estado vigente sin duplicar mensajes. Cancelar continúa siendo explícito y elimina únicamente la conversación temporal no confirmada creada con «+» sin selección; ambos flujos comparten estas reglas. Development puede alinear y verificar fuentes/API/SP localmente sin depender del 503. T032 conserva el resultado de su paquete ya enviado; cualquier paquete distinto requiere un T031 separado y la aprobación de su SHA exacto antes de transferencia/publicación.

## Nueva preparación local T031-R — PO-009-009

El PO autorizó una vuelta adicional, local y separada de T031 para comparar la fuente API actual contra la referencia activa traída a una carpeta aparte, ejecutar las pruebas/regresiones pertinentes establecidas, validar el staging/layout, generar un paquete nuevo, calcular su SHA-256 y entregar manifiesto/resultados/rollback para revisión. Se conserva inmutable el paquete histórico T032. Esta vuelta no incluye el paso remoto del runbook `Preparar`, transferencia, `Enviar`, publicación/despliegue, llamadas funcionales, smoke, QA Tester, migración SQL, commit ni push. La publicación del nuevo paquete requiere una aprobación posterior del PO vinculada al SHA exacto.

T031-R local concluyó PASS y entregó el paquete `SPEC009-application-guided-candidate-T031-R-20261210.tar.gz`, SHA-256 `36FC02EDB63D2AA2C5FA10C8B31C73D046AE9CF9982E2CD36BE8F6F3D976C948`. El candidato queda congelado. El PO aprobó esta huella para publicación en PO-009-010; Development puede ejecutar T032-R únicamente con el mismo archivo, sujeto al runbook, los gates y rollback establecido.

## Fuentes

- DDL leído: `D:\Proyectos\API_dev\DataBase\security.Applications.Table.sql`.
- API compartida: `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj` (net8.0) y controlador actual de registro guiado de Compañías.
- Referencia visual/contrato precedente: `specs/008-alta-compania-guiada/design-references.md` y `specs/008-alta-compania-guiada/contracts/company-registration-capture-v1.md`.
- Gobierno: `.specify/memory/constitution.md`, `handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md` y `AGENTS.md`.
T032-R concluyó `PASS` según la salida del runbook `Enviar` y `Estado`: se publicó la huella aprobada y Swagger responde; no se ejecutaron pruebas funcionales ni smoke. La evidencia de ejecución, digest distinto por cada build, respuesta curl 52 transitoria y ausencia de rollback queda en `handoffs/009-alta-aplicacion-guiada/evidence/T032-R-publication-20261210.md`.

## Implementación Q7 — PO-009-011

El PO aprobó persistir `OperationId UNIQUEIDENTIFIER NULL` en el tombstone compartido de cancelación y consultarlo desde STATUS en Application y Company. Cancel captura la operación activa dentro de la transacción que crea el tombstone y elimina el flujo. STATUS devuelve `CANCELLED` solo con coincidencia exacta de `OperationId`, propietario, aplicación y flujo; filas previas con NULL, operación desconocida o clave distinta devuelven el `404 FLOW_NOT_FOUND` genérico del contrato y no afirman cancelación. No hay backfill ni repetición de la carrera Confirm/Cancel ya acreditada. Development ejecuta preflight SQL antes de cualquier consulta/cambio SQL en DEV, prepara migración reversible/idempotente y pruebas AC-009-29. Cualquier nuevo paquete API requiere aprobación posterior de su SHA exacto antes de publicación.
