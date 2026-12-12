# Tasks — SPEC 007 Alta de compañía desde Faro

**Fecha/zona:** 2026-12-08 · America/Mexico_City. **Nivel:** L3. **41 Tasks.** Estado, versión, entregas y bloqueos vigentes en [CURRENT_TASK](../../handoffs/007-alta-compania-chat/CURRENT_TASK.md). Login autónomo DEV en [QA_LOGIN_DEV](../../handoffs/QA_LOGIN_DEV.md). T003 Google conserva su comprobación independiente.

Todos los paths siguientes parten de la raíz del proyecto. Los archivos de
implementación007 deben acreditarse por evidencia: nombrarlos no acredita que existan. Developer
posee T001..031 y T040..041; Tester T032..038; Coordinator T039. Las tareas de roles no
crean roles de producto. «PO» es responsable funcional del catálogo.

## Fase 1 — Preparación común, B-007-001

**Resultado:** insumos verificables antes de sus consumidores, sin fingir candidata o acceso. **Riesgo:** trabajar sobre fuente/datos/referencia equivocados. **Salida:** T001..004 y manifiestos recuperables; cada dependencia faltante bloquea solo su consumidor.

- [x] T001 Revalidar Git/selector y traer referencia Mac a carpeta separada antes del primer cambio API, comparar y registrar mapeo Auth/Utilerias/AlphaInventory y baseline006 por SHA/caso en `handoffs/007-alta-compania-chat/evidence/DEV-source-manifest.md`; no sobrescribir `../API_dev` ni heredar QA006.
- [x] T002 [P] Preparar referencias inmutables de cinco recuadros, «+» debajo dentro, foco nativo y dos confirmaciones desde `specs/007-alta-compania-chat/references/elementos-visuales.md`, con capturas/computed light1440×900/390×844, Inter real y fuente exacta. Baseline técnico entregado en `handoffs/007-alta-compania-chat/evidence/DEV-ui-r8-technical-baseline-20261208.md`, con referencia explícita a observación propia Tester `evidence/TEST-ui/TEST-IAB-r8-20261207.json`; no atribuir esa ejecución WEB a Developer.
- [ ] T003 [P] Con el lector autorizado, localizar por encabezados exactos en SECRET # Usuario ADMIN portal FARO (QA) (A-CHAT) y # Usuario SIN ACCEOS portal FARO (QA) (A-SIN-CHAT); verificar Google DEV y permiso efectivo del CHAT sin exponer correo completo ni credenciales. Google queda como verificación pendiente separada y no condiciona B-007-006. No crear roles/permisos ni usar cuenta personal del PO. Registrar método/evidencia saneados en handoffs/007-alta-compania-chat/evidence/DEV-fixture-manifest.md; si falta acceso, bloquear concretamente.
- [x] T004 [P] Completar preflight SQL autenticado, permisos mínimos CREATE TABLE/PROCEDURE y ALTER de schema/tabla, dependencias21 FK, SET/determinismo de escritores e impacto canónico, en `handoffs/007-alta-compania-chat/evidence/DEV-sql-preflight.md`; solo lecturas en esta preparación, sin elevar principal ni considerar capacidad técnica como aprobación de migrar.

## Fase 2 — Proveedor SQL/API completo, B-007-002

**Orden operativo SDD-007-053:** ante el mandato del PO de continuar y terminar
el desarrollo, preparar en paralelo las fuentes SQL/API, cliente y fixture
contra el contrato aprobado, con comprobaciones en memoria/LocalDB propias.
Esta preparación no aplica scripts ni cambia la base compartida. T004 conserva
su condición de salida antes de T010; el proveedor debe acreditar su contrato
antes de aceptar la integración consumidora. No marcar una tarea de recorrido
DEV terminada por una prueba aislada ni sustituir por dobles el QA obligatorio.

**Resultado:** contrato de registro completo comprobable por API/SQL, antes de sus consumidores Angular. **Dependencias:** T005 es scaffold aislado y puede empezar tras T001/esquema aprobado, sin DEV ni identidades reales. T006–T010 requieren gates de datos/auth/SQL; migrar solo tras T004 completo. B003 visual sigue independiente. **Riesgo:** integridad, permisos, estados y compatibilidad de tabla compartida. **Salida:** contrato+pruebas técnicas, fixture verificable y SQL DEV solo si está autorizado; los AC de recorrido Angular completo no se declaran cerrados por pruebas de proveedor.

- [x] T005 Preparar pruebas representativas aisladas de migración, unicidad, estados, vista/revisión y rollback en `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs`, con el esquema real y dobles solo del ejecutor; demostrar conflictos canónicos sin modificar DEV.
- [x] T006 Implementar `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` conforme al modelo/contrato: claves PERSISTED e índices globales, tablas operativas y SP allowlist. Aplicar «Code obligatorio máximo50 UTF-16», «Name obligatorio máximo100 UTF-16», «ambos únicos CI_AS incluyendo inactivos», «recorte U+0020», «alta activa», «Revision int positivo», «State CAPTURING/READY/CANCELLED/COMMITTED/EXPIRED», «IsPending consistente con State y único pendiente por ViewId», «15min desde BEGIN sin renovación silenciosa», «nonce único por operador/aplicación y una vista vigente por conversación», «ClientRequestId único por ViewId», «FK operativas sin cascada y sin FK a ChatConversations», «COMMITTED con resultado durable, sin caducidad». Conservar Id/CreatedAt/defaults/UQ Code/filas; parámetros nvarchar(max) antes de validar, preflight bajo exclusión e idempotencia por versión, sin limpiar datos.
- [x] T007 Implementar DTO v1 y proveedor HTTP tipado en `../API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/CompanyRegistrationContracts.cs`, parcial `Controllers/Rag/RagMarVirtualCompanyRegistration.cs` y métodos de `Data/RagMarVirtualRepository.cs`; misma autorización del CHAT, datos/estados en SP, sin IA escribiendo, y consultas existentes compatibles.
- [x] T008 Integrar y ejecutar contrato de proveedor/autoridad/historial y entrada de suite007 en `../API_dev/Mantarraya.Auth.Api.Tests/Program.cs` y `Spec007CompanyRegistrationTests.cs`; comprobar OPEN_VIEW/BEGIN idempotentes, vista vieja, poda de historial, revisión exacta, nombres/códigos duplicados y cero asignaciones; no confundir schema fake con DEV.
- [x] T009 Implementar fixture/verificador propio Load/Verify/Reset en `specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1` y `tests/fixtures/CompanyRegistration.Dev.sql`, con RunId/manifiesto, datos de frontera50/100, Code/Name duplicados activos/inactivos y registros de control; solo identidades sintéticas propias y cuentas ya autorizadas, sin tocar fixture006 compartido ni limpiar por prefijo amplio.
- [x] T010 Tras aprobación del bloque SQL, repetir preflight/SET/duplicados bajo exclusión, probar scripts en base aislada y aplicar solo migración aprobada a DEV; acreditar compilación SP, objetos/firmas/tipos, invariantes y reversión conservadora en `handoffs/007-alta-compania-chat/DEV_REPORT.md` y runbook `../API_dev/DataBase/RAG-MarVirtual/SPEC007/002_CompanyRegistrationRollback.md`; conservar resultados COMMITTED, sin rollback destructivo automático.

## Fase 3 — US1: disparador y cinco recuadros, B-007-003 (P1)

**Resultado:** comando preparado sin envío, iconos homologados y otras altas sin acción. **Dependencias:** fuentes/clases estáticas aprobadas de T002 y contrato UI; no depende de cuentas reales para pruebas unitarias/harness local con servicios simulados. T003 es requisito de autenticación API/QA, no del código UI aislado. La captura/computed/foco de T002 sigue siendo gate de aceptación visual T014/T033, no se declara conformidad antes de verificarlo; independiente de SQL. **Prueba independiente:** AC01/03/04 y subcaso UI de AC05 en Angular aislado. B003 no cierra AC05 completo: su subcaso servidor se prepara en B004 y cierra en B005. **Riesgo:** pérdida de borrador, submit accidental o rediseño no autorizado.

- [x] T011 [P] [US1] Añadir casos de comando exacto, borrador intacto, teclado y cero solicitudes/altas de otras entidades en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` y harness `MarVirtualWeb/src/test-harness/spec007/main.ts`; preservar casos006 existentes.
- [x] T012 [US1] Reutilizar `.entity-icon.green` de Usuarios y `ti ti-plus` debajo dentro en `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html`, sus archivos `.scss` y `.ts` del mismo componente, con única acción integrada COMPANY y nombre accesible; cuatro «+» sin acción, Dispositivos conservado, sin botón Primary independiente ni cambios de badges/conectores.
- [x] T013 [US1] Preparar el comando en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`, con aviso/vaciado voluntario y no duplicación, retorno de foco y cero HTTP; no mezclar eventos de referencia. Aplicar en `.html` y configuración de Compañías los dos textos exactos Q-004 conservando estilos.
- [x] T014 [US1] Implementar modo UI aislado del runner `MarVirtualWeb/scripts/spec007-company-registration.mjs`, ejecutar AC01/03/04 y AC05-UI con baselineT002 en ambos tamaños, incluir contadores y evidencia técnica en `handoffs/007-alta-compania-chat/evidence/DEV-ui/` y ejecución WEB propia Tester en `evidence/TEST-ui/`; no declarar AC05 completo ni su subcaso servidor probado desde este harness.

## Fase 4 — US2: captura y resumen, B-007-004 (P1)

**Resultado:** persona con CHAT puede capturar, corregir y ver resumen exacto sin alta todavía. **Dependencias:** proveedor B002, UI B003 e insumos T002/T003/T009. **Prueba independiente:** capturar a partir de propuesta sintética, incluyendo faltantes y duplicados independientes de cada campo. **Riesgo:** interpretar consultas como datos o aceptar reglas distintas a SQL.

- [x] T015 [US2] Añadir pruebas cliente de respuestas/errores tipados, campos faltantes, colisión Code y Name y resumen correcto en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts`, sin duplicar reglas SQL como autoridad.
- [x] T016 [US2] Extender modelos y HttpClient v1 de `MarVirtualWeb/src/app/features/access-admin/models/access-admin-chat.models.ts` y `services/access-admin-chat.service.ts`, conservando contratos006; no aceptar actor/asignaciones como datos de alta y no serializar fichas como filtros ocultos.
- [x] T017 [US2] Crear presentación de resumen en `MarVirtualWeb/src/app/features/access-admin/components/company-registration-summary/` con TS/HTML/SCSS separados, datos/eventos sin HTTP, y `btn btn-outline-success` / `btn btn-outline-primary` de PreClinic originales; integrar módulo original de estilos/dependencias con alcance local y tokens originales, sin recrear CSS ni cambiar composer. «Code máximo50 UTF-16», «Name máximo100 UTF-16», ambos visibles.
- [x] T018 [US2] Integrar captura y feedback en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` y su plantilla `access-admin-page.html`; preservar dato válido, resumen/versión y consultas normales. Evidencia Developer: captura/validación/resumen AC02/07..10 y control positivo integrados; el residual AC06 WEB negativo que impedía completar la tarea fue probado por Tester: A-SIN-CHAT y A-MFRIOS login200, `my-screens` count0, guard `/login`, history403/confirm403/logout200, cero altas. Referencias: `DEV_REPORT.md` (secciones DEV-FRONTEND-RECONCILIACION-20261208 y T018) y `TEST_REPORT.md` (Addendum Tester SDD-007-123). AC06 como criterio de aceptación conserva PARTIAL por la candidata/API efectiva de la alta positiva; completar la tarea no cambia el dictamen QA.

## Fase 5 — US3: confirmar y cancelar, B-007-004 (P1)

**Resultado:** solo resumen vigente acepta/rechaza; historial no reactiva. **Prueba independiente:** fixture READY y cuentas autorizada/no autorizada, revisión vieja y vista reemplazada. **Riesgo:** aceptar otra persona/conversación, replay viejo o falsa cancelación tras commit.

- [x] T019 [US3] Añadir pruebas de vista nueva/reintento antiguo, resúmenes reemplazados, expiración, recarga, conversación ajena y carreras Aceptar/Rechazar en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` y `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs`.
- [x] T020 [US3] Integrar ciclo de vista/nonce y revisión en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`; abrir historial como lectura de acciones, inicializar vista tipada sin pregunta fabricada, invalidar capacidades locales al editar/salir/cambiar conversación y no persistirlas en storage.
- [x] T021 [US3] Conectar Aceptar/Rechazar al HttpClient en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`, su plantilla `access-admin-page.html` y servicio del dominio `services/access-admin-chat.service.ts`, con una solicitud activa, disabled nativo y rechazo de datos/revisiones ajenas; no usar texto del modelo como confirmación.
- [x] T022 [US3] Verificar AC11/12/14/19/23, incluyendo poda de tres conversaciones y rechazo posterior a commit, en `MarVirtualWeb/scripts/spec007-company-registration.mjs`; enlazar evidencias y casos en `handoffs/007-alta-compania-chat/DEV_REPORT.md`, sin alterar matrices SDD de decisión.

## Fase 6 — US4: guardado real, recuperación e invariantes, B-007-004 (P1)

**Resultado:** guardado único y veraz, sin accesos; errores conservan identidad. **Prueba independiente:** proveedor completo y fixture de commit/fallo, dos conexiones y datos nuevos reservados. **Riesgo:** falso éxito, duplicación y fixture contaminado.

- [x] T023 [US4] Preparar inyección exclusivamente en el ejecutor `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs`: barrera de dos conexiones, fallo después de escritura antes de commit y pérdida de respuesta después de commit acreditado; no flags peligrosos en producto ni timeout ambiguo como prueba.
- [x] T024 [US4] Implementar estados guardando/error/resultado incierto y recuperación en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` y su plantilla `access-admin-page.html`; éxito solo COMMITTED y mensaje exacto de no asignación, sin nuevo inicio automático ni doble mensaje de éxito al recuperar.
- [x] T025 [US4] Completar verificador de compañía/asignaciones y reset de operaciones/vistas propias en `specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1`; comparar identidades sintéticas e invariantes antes/después, no solo conteos, y conservar CompanyApplications=0 para la compañía creada, sin exportar datos personales.
- [x] T026 [US4] Ejecutar AC13/15..18/20/24 en entorno aislado y E-DEV mediante el IAB de este chat y ejecutores PowerShell acotados (sustitución operativa del modo DEV de `MarVirtualWeb/scripts/spec007-company-registration.mjs`, que conserva solo su uso técnico aislado), preparando también AC05-API contra E-DEV tras B002 y T025; demostrar rechazo de alta de otra entidad y cero escrituras mediante invariantes. Publicar resultados por subcaso y comandos/límites mediante handoff a Coordinator para `specs/007-alta-compania-chat/quickstart.md`, sin atribuir pruebas aún no realizadas.

## Fase 7 — Candidata y salida Development, B-007-004

- [x] T027 Ejecutar build Angular/.NET, pruebas del cambio y regresiones HINEBA/Faro relevantes; registrar fuente/hash, contrato, fixture/rollback y errores conocidos en `handoffs/007-alta-compania-chat/DEV_REPORT.md`; no proponer READY_FOR_QA con fallo crítico.
- [x] T028 Preparar staging validado Auth/Utilerias/AlphaInventory y paquete congelado desde `../API_dev`, ejecutar Preparar Mac dentro del alcance aprobado y registrar SHA/imagen/mapeo en `handoffs/007-alta-compania-chat/evidence/DEV-candidate-manifest.md`; sin sustitución de paquete posterior.
- [x] T029 Verificar compatibilidad de SQL DEV contra ese paquete y permisos/firmas/collation/SET definitivos, y actualizar `handoffs/007-alta-compania-chat/evidence/DEV-sql-preflight.md`; bloquear consumidor si falta objeto o cambia esquema.
- [x] T030 Solo con despliegue DEV autorizado en el paquete SDD y respetando cualquier condición de SHA, ejecutar Enviar del mismo paquete y verificar imagen/Swagger/rollback por runbook; registrar en `handoffs/007-alta-compania-chat/DEV_REPORT.md`. No producción, Azure, secretos ni nuevas autorizaciones rutinarias fuera de lo exigido por la aprobación vigente.
- [x] T031 Ejecutar smoke Angular→API→SP→DEV del candidato exacto, referencias/cuentas/reset/fallos accesibles y fidelidad visual de elementos afectados; entregar comandos reproducibles y manifiesto en `handoffs/007-alta-compania-chat/DEV_REPORT.md` y acuse de entrega a Coordinator para actualizar HMS.

## Fase 8 — QA independiente y regresión, B-007-005

**Resultado:** dictamen por caso sobre candidato exacto, con cobertura y pendientes reales. **Dependencias:** B004 candidato/smoke y B001..003 insumos. **Salida:** todos los casos obligatorios con resultado real o bloqueo identificado; cierre normal requiere todos PASS y orden PO aparte.

- [ ] T032 Tester ejecuta el login QA en http://localhost:4200/login como parte del preflight: abre navegador/contexto propio, rellena usuario/contraseña de SECRET en memoria y pulsa Iniciar sesión. No esperar IN_QA, SSH, otro host, portapapeles ni fixture/reset para autenticar. Verifica aparte candidata, datos/reset y referencias de los casos que lo requieran, y registra acuse integral pre-IN_QA separado del resultado; Google se reporta por separado.
- [x] T033 Tester ejecuta AC01..04 y AC05-UI en ambos tamaños/estados; ejecuta AC05-API sobre la candidata E-DEV preparada por T026/T031 y verifica rechazo/cero escrituras. Solo ambas comprobaciones permiten cerrar el padre AC05. Registrar evidencia propia en `handoffs/007-alta-compania-chat/TEST_REPORT.md` y `evidence/TEST-ui/`, sin tomar evidencia DEV como ejecución suya.
- [x] T034 Tester ejecutó AC06..10 y registró evidencia en `handoffs/007-alta-compania-chat/TEST_REPORT.md`: casos 07..10 permanecen PASS; la dimensión negativa AC06 se comprobó con A-SIN-CHAT y A-MFRIOS (login200, count0, guard `/login`, dos403, cero altas) y el control positivo tiene evidencia histórica de alta/captura. AC06 conserva PARTIAL integral porque no se pudo correlacionar la alta positiva histórica con el runtime API efectivo de la candidata actual (`NO_DISPONIBLE`); conservar ese residual QA en `QA_COVERAGE.md`, sin crear permiso adicional.
- [x] T035 Tester ejecuta AC11..20/23/24, con confirmación ajena/vieja, revocación, commit/fallo y concurrencia real, y registra resultados/invariantes en `handoffs/007-alta-compania-chat/TEST_REPORT.md`.
- [ ] T036 Developer implementa D-005 en el resolver conversacional existente, con pruebas focales sintéticas y regresiones; después Tester ejecuta AC21/22 y regresión 006 afectada sobre la candidata identificada en Angular, conservando pendientes en `handoffs/007-alta-compania-chat/TEST_REPORT.md`. Para «roles de HINEBA», usar código exacto de aplicación; si coincide exactamente con pantalla, aclarar sin consultar; conservar formas explícitas y pantalla no coincidente. No trasladar PASS de otra candidata. Ver `handoffs/007-alta-compania-chat/evidence/DEV-roles-application-resolution-proposal-20261208.md` y D-005 en `spec.md`.
 Pendiente concreto de comparación posdesarrollo: `handoffs/007-alta-compania-chat/PENDING_REGRESSION_QUERIES.md`; conversaciones nuevas bajo misma candidata, usuarios solo sintéticos, HTTP/intención/filtro/Foundry observados por caso.
- [x] T037 Tester registra defectos reproducibles en `handoffs/007-alta-compania-chat/DEFECTS.md`; Coordinator asigna correcciones cubiertas por los bloques y Tester hace retest/impacto tras nueva entrega DEV, sin ampliar alcance ni editar DEV_REPORT.
- [x] T038 Tester consolida cobertura y evidencia propia en `handoffs/007-alta-compania-chat/QA_COVERAGE.md`, `EVIDENCE_INDEX.md` y `TEST_REPORT.md`, preservando snapshots y PASS/FAIL/PARTIAL/BLOCKED, productor, versión y limitaciones.
- [x] T039 Coordinator concilia cobertura/excepciones, HMS, ejecuciones y métricas reales en `handoffs/007-alta-compania-chat/CURRENT_TASK.md` y recomienda READY_TO_CLOSE solo si corresponde; CLOSED requiere orden expresa del PO. No commit/push sin autorización.

## Fase 9 — Invitado A-CHAT en Faro DEV con flujo HINEBA, B-007-006 (P0)

**Resultado:** formulario de invitado de prueba disponible solo en Faro DEV, basado en el formulario normal HINEBA y autenticado por el mismo endpoint, sesión y autorización; A-CHAT es la única cuenta de esta fase. **Dependencias:** PO-007-DEV-018, API compartida DEV disponible y fuentes de HINEBA/Faro identificadas. No usar sesión anónima/branch `GUEST`; no cambiar API/HINEBA ni habilitar SP de alta/QA integral. **Riesgo:** incluir el formulario de invitado en Release o apartarse de la autorización normal.

- [x] T040 [P] Developer adapta en Faro DEV el formulario existente de acceso usando como referencia directa `D:/Proyectos/Hineba/PlataformaWeb/src/app/features/login/pages/login-page/login-page.component.{ts,html,css}` y `components/login-form/login-form.component.{ts,html,css}`; conserva su secuencia/clases aprobadas y personaliza identidad/microcopia para ELFARO. En Faro reutiliza `AuthSessionService`; envía `POST /api/Auth/login` con el código configurado `ELFARO`. Procesa solo la sección A-CHAT de `.secrets/Credenciales.env` en memoria y comprueba que su `applicationCode` corresponde a ELFARO; ante discrepancia, detener el login e informar sin publicar el valor. No pone valores en argumentos, código, logs, reportes, capturas o chat. La superficie invitado solo aparece en configuración/build DEV; Release conserva la pantalla actual y no incluye el formulario de prueba. No modifica HINEBA, API, policy ni claims. El login normal solo puede producir efectos estándar de sesión en el almacén DEV (último acceso/refresh token); no ejecuta SP/alta de compañía ni otro DML. Prueba autenticación y autorización CHAT por separado; registra hashes y evidencia saneada. No usa A-SIN-CHAT ahora; no despliega ni hace commit/push.

## Fase 10 — Etapas y espera acotada para login QA DEV, B-007-006 (P0)

**Autorización expresa:** PO-007-DEV-023. **Dependencia:** T040 completa; completar estas pruebas simuladas antes del siguiente intento Web A-SIN-CHAT. No esperar ni reintentar el intento anterior de 07:21. Mantener intacta la pestaña con sesión activa.

- [x] T041 Developer separa en un candidato QA aislado del login DEV las etapas «Iniciando sesión…» (`POST /api/Auth/login`) y «Verificando acceso…» (navegación/guard y `my-screens`). Aplica límite cancelable de 15 s por etapa, diagnóstico saneado, recuperación del formulario y sin reenvío automático; simulaciones y regresiones login/company 13/13 y 21/21 PASS; builds dev/prod exit 0. SHA, manifest y evidencia están en DEV_REPORT. El candidato se integró al runner aislado, no se aplicó a `4200` ni Release y no supone QA funcional.

## Dependencias proveedor → consumidor

| Bloque | Tasks | Proveedor / condición de inicio | Criterio de salida / evidencia | Estado documental |
|---|---|---|---|---|
| B-007-001 Preparación | T001..004 | Q-001..004 y paquete aprobado | Manifiestos/acceso/metadata/SET y referencias | T001/T002/T004 completas; T003 Google separado del login normal DEV. A-SIN preparada PO-021, WEB pendiente |
| B-007-002 Motor SQL/API | T005..010 | Proveedor y consumidor, gates SQL/alcance | Backend/scripts/fixture/migración verificados | T005..010 completas técnicamente, SQLF906 y candidata revisada segúnHMS; QA propio por capa acreditado sin inferir Angular |
| B-007-003 Disparador | T011..014 | Fuentes/clases originales y preparación visual | Disparador/foco/fidelidad comprobables | T011..014 completas; AC01..05 PASS en sus capas UI/API, originales y ambos tamaños cotejados por Tester |
| B-007-004 Flujo integrado/candidata | T015..031 | B002/B003/cuentas y SQL autorizado | Smoke y DEV_REPORT/candidata exacta | T022/T026/T031 completas con evidencias por capa; T018 pendiente solo negativoWEB. Correcciones de lectura/etiqueta retestadas; T036 espera decisión funcional de la abreviatura. Resto técnico completo |
| B-007-005 QA/regresión | T032..039 | Candidata/entrega/acceso por capa/IAB | Dictámenes, evidencia, defectos/retest y evaluación de salida | 23PASS/06PARTIAL; T036 pendiente decisión de abreviatura. T037/038 y evaluación T039 entregadas con NO READY_TO_CLOSE. Google T003 separado y entradaWindows bloquea negativoWEB |
| B-007-006 invitado QA DEV | T040/T041 | PO-007-DEV-018 y PO-007-DEV-023, flujo normal de sesión/autorización | Acceso DEV ELFARO con diagnóstico por etapa, pruebas simuladas y Release Google preservado | T040 completa; T041 autorizada/en ejecución. A-SIN WEB pendiente; no cambiar autorización |

```mermaid
flowchart LR
  P["B001 Preparación"] --> S["B002 Motor SQL/API"]
  P --> U["B003 Disparador"]
  S --> I["B004 Flujo integrado y candidata"]
  U --> I
  I --> Q["B005 QA y regresión"]
```

Sin ciclos. Preparar mecanismos de fallo/fixture del proveedor no depende de
haber aceptado su consumidor: T005/T009/T023 los crean antes de su prueba.
No convertir la salida backend en aceptación de un criterio Angular→DEV.

## Decisiones materiales resueltas

| ID | Regla vigente | Estado |
|---|---|---|
| Q-001 / D-002 | Toda persona con acceso vigente al CHAT puede iniciar/confirmar, revalidado; sin permiso adicional | RESUELTA |
| Q-002 / D-001 | PO responsable funcional; mecanismo nuevo propuesto API compartida/SP, aprobación SDD antes de implementar | RESUELTA |
| Q-003 / D-003 | Code50/Name100 UTF-16 obligatorios, trim U+0020, escritura conservada, activa; ambos únicos CI_AS global | RESUELTA |
| Q-004 / D-004 | Dos microcopias exactas aprobadas; solo cinco iconos y dos confirmaciones según referencias | RESUELTA |

## Preparación por criterio y orden de entrega

La [matriz ejecutable](tests/test-plan.md) conserva todos los AC con datos,
cuentas, reset, capa, evidencia y dueño. T002/T003/T004/T009/T023 son proveedores
de preparación, con condiciones de salida anteriores a sus consumidores.
Ningún caso se elimina o difiere sin PO. Candidato accesible no equivale a flujo
ejecutable; T031 y T032 son verificaciones distintas.

Paralelo permitido: T001/T002/T003/T004 trabajan sobre evidencias distintas;
con sus insumos listos, B002 y B003 pueden avanzar por separado. Dentro de US1,
runner/CDP y pruebas de proveedor usan archivos separados. US2/US3/US4 modifican
la misma página/contrato: secuenciar T016→018→020→021→024. No ejecutar fixtures
mutables en paralelo salvo los casos explícitos de concurrencia con barrera.

MVP técnico: US1 demuestra preparación del comando; no es alta terminada ni
cierra la SPEC. Entrega funcional mínima: US1..US4, proveedor completo y QA L3.
No se hace commit después de cada tarea: autorización expresa sigue requerida.

## Trazabilidad de requisitos y criterios

| Requisitos | Tasks principales | Criterios de éxito / casos |
|---|---|---|
| FR-001, FR-023, FR-029 | T002/T012/T013/T014/T033 | SC-007; AC01/03 |
| FR-002, FR-024 | T011/T012/T014/T033 | SC-004; AC05 |
| FR-003, FR-004 | T011/T013/T014/T033 | SC-001; AC03/04 |
| FR-005, FR-025 | T001/T011/T016/T020/T022/T036 | SC-008; AC21/22 |
| FR-006, FR-014 | T006/T007/T008/T019/T034/T035 | SC-004; AC06/14 |
| FR-007, FR-008, FR-009 | T005/T006/T007/T015/T018/T034 | SC-002; AC07/08/09 |
| FR-010 | T017/T018/T034 | SC-003; AC10 |
| FR-011, FR-012 | T006/T008/T019/T020/T021/T035 | SC-004; AC11/19 |
| FR-013, FR-017 | T006/T019/T021/T022/T035 | SC-004; AC12/23 |
| FR-015, FR-016 | T005/T006/T008/T023/T025/T026/T035 | SC-005; AC15/16/17/18 |
| FR-018 | T024/T026/T035 | SC-006; AC16/18 |
| FR-019, FR-020 | T006/T007/T025/T026/T035 | SC-003; AC13/20 |
| FR-021 | T004/T006/T010/T029/T035 | SC-004; AC24 |
| FR-022, FR-027 | T001/T002/T014/T017/T027/T028/T030/T031/T033 | SC-007; AC01/02 |
| FR-026 | T003/T007/T027/T031/T035/T038 | SC-006; AC18/20 |
| FR-028 | T003/T009/T023/T025/T031/T032/T037/T038/T039 | SC-001..008, preparación/acuse/evidencia comunes |
| Preparación de acceso autenticado DEV-QA (PO-007-DEV-013) | T040/T032/T039 | Preflight de QA, fuera del conteo de 24 AC; no cambia la autorización del producto |



## Entregas verificadas de preparación

T009/T025: código y pruebas propias del fixture entregados por Developer en handoffs/007-alta-compania-chat/evidence/DEV-fixture-implementation-20261207.md, ocho casos aislados PASS y huellas cotejadas por Coordinator. La compatibilidad del fixture con T006 final y su ejecución DEV se verifican antes de T010/T026/T031; estas marcas no son QA ni acreditan datos ya cargados en DEV.

T005/T006/T023: pruebas técnicas sobre el script SQL real (SHA F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA), 21/21 PASS en LocalDB propia; fuente cotejada con el reporte evidence/DEV-provider-draft-tests/provider-F9062769-run6.json. Incluye metadata/indexabilidad, opciones SET en misma conexión, conflictos/drift con rollback y pruebas pre/postcommit/concurrencia. Sin SQL DEV ni PASS HTTP/browser; T007/T008/T010 conservan sus entregables.

## Fase 11 — Ejecutor reutilizable QA DEV, B-007-007 (P0, PO-007-DEV-024)
- [x] T042 Developer: entregar comando común reusable en tools/faro-qa-runner para abrir http://localhost:4200/login, cargar por alias usuario/contraseña desde el lector SECRET existente en memoria y pulsar Iniciar sesión. Permitir continuar escenarios en la misma página QA. Sin exigir otro host, SSH, IAB/portapapeles, marcador o manifiesto T041 para el login rutinario. Mantener contexto/cuenta QA propios, errores/evidencia saneados y credenciales fuera de argumentos/logs. Verificar el entrypoint común; preservar las sesiones previas y los requisitos de las pruebas funcionales. Entregado src/login-dev.mjs y script npm login; 11/11 checks offline Developer. Tester verificó el comando real con A-CHAT/A-MFRIOS/A-SIN-CHAT: tres ejecuciones exit0, login200 y logout200; evidencia TEST-login4200-20261208-tester01/TEST-common-command.md. Esto completa el medio de acceso, no las rondas/casos de T044.
- [x] T043 Developer: actualizar QA_LOGIN_DEV.md, WORKFLOW.md, AGENTS.md, AGENTES/DEVELOPMENT/AGENTS.md y AGENTES/TESTER/AGENTS.md con ubicación/comando copiable, prerequisitos, alias/opciones sin secretos, versiones/candidato, etapas/códigos, preparación/reset/cleanup y diagnóstico; sin dependencia de IAB IDs o rutas temporales de evidence007. Mantener separados Google y fidelidad visual. Entrega y hash final en DEV_REPORT.
- [x] T044 Tester: completar el acceso QA normal y sus rondas en `localhost:4200` con contextos propios. Evidencia Tester: tres rondas A-CHAT con login200/history200/cleanup; tres rondas A-MFRIOS y una A-SIN-CHAT con login200, `my-screens` count0, guard `/login`, history403/confirm403, logout200 y cero altas. QA-RUN-04 revisado contra pruebas simuladas del Developer (no ejecución Tester del candidate); QA-RUN-05 revisado documentalmente con pruebas sintéticas 17/17 del runner. No se modificaron relaciones, roles, DB ni fixture. Evidencia y límites: [TEST_REPORT.md](../../handoffs/007-alta-compania-chat/TEST_REPORT.md#addendum-tester-sdd-007-123--continuación-tras-helper-negativo-revisado), SHA-256 `E5078CC9B0B43B5785510DD230FA1381768CE8F85E87CD1A91051476ECD2EBE1`; [QA_COVERAGE.md](../../handoffs/007-alta-compania-chat/QA_COVERAGE.md), SHA-256 `8CCB6B5F2ECF48E5A07DF153A305CC9D056523800A2FB5A819268158DE1C3B5A`. T044 completa el ejecutor y rondas que define; no cambia AC06 ni AC21 de PARTIAL ni equivale a QA global/cierre.

- [x] T045 Developer: verificar bajo PO-026 la pertenencia A-MFRIOS→ELFARO en `security.ApplicationUsers` sin roles/pantallas/CHAT. Preflight SQL read-only acreditó 1 relación activa, 0 inactivas, 0 roles, 0 filas exactas de fixture propio y cero cambios. La relación ya existía y no tiene propiedad atribuible a T045; por eso no se aplicó DML ni Reset. La identidad queda como SIN-CHAT para T044; no cambiar A-SIN-CHAT/PO-021. Evidencia saneada y SHA en DEV_REPORT.
