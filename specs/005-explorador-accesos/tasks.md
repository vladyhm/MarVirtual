# Tasks — SPEC 005 Explorador de accesos

**Nivel:** L3 · **Estado:** CLOSED por excepción PO (`PO-005-CLOSE-001`); quedan dictámenes QA incompletos. Autorización de desarrollo: 2026-12-01, «Adelante con el desarrollo».  
**Prerequisitos:** Q-001..Q-005 tienen decisión del PO y Q-005 está validada
técnicamente en DEV; T006 incluye las seis relaciones y no se separa
dispositivos. El paquete completo requiere aprobación antes de `READY_FOR_DEV`.
Validar el contexto contra DEV antes del bloque conversacional.  
**Destino:** `D:\Proyectos\API_dev`, Angular `MarVirtualWeb/`, sólo DEV Mac.

## Bloques y dependencias

| Bloque | Resultado | Estado |
|---|---|---|
| B-005-001 | Modelo E-R, decisiones de alcance, SP/API y candidato base verificados | Preflight T002–T005 completado; Development autorizado |
| B-005-002 | Lectura SP segura para seis relaciones y cálculo efectivo único | No iniciado; depende de B-001 |
| B-005-003 | Clasificación de consulta libre y contexto de continuidad validado | No iniciado; depende de B-001/B-002 y validación en DEV del estado conversacional |
| B-005-004 | Chat Angular conectado sin cambio visual | No iniciado; depende de B-003 |
| B-005-005 | Candidato Mac DEV y pruebas Tester L3 | No iniciado; depende de B-002..004 |
| B-005-006 | Sección visual de entidades en cabecera | Aprobado de forma acotada por PO; independiente de B-002..005 |
| B-005-007 | Formato común de respuestas | Implementado y activo en DEV; QA independiente pendiente |
| B-005-008 | Suite autónoma del Explorador | Suite de API/Angular TestBed existe; repetición independiente Tester pendiente |
| B-005-009 | Regresión en navegador aislado de descripción de roles | T038/T039 PASS: copia limpia, restauración lockfile, capturas y repetición independiente de Tester; evidencia clean1 |
| B-005-010 | Detalle de correo/teléfono por usuario específico | Desarrollo/API implementados; T043 BLOCKED: falta fixture reiniciable y acceso QA independiente en DEV |

Grafo proveedor→consumidor: `B-001 → B-002 → B-003 → B-004 → B-005`; sin
ciclos. Ningún bloque queda READY hasta resolver su dependencia y decisión.

## B-005-006 — Mapa visual de entidades

**Aprobación:** petición explícita del PO del 2026-12-01 para implementar sólo
la sección Figma `18:336`; no aprueba el resto de SPEC 005.

- [x] T027 Implementar sección informativa/no interactiva antes del chat. Seis
  entidades, orden, subtítulos, relación superior Aplicaciones ↔
  Usuarios y conectores deben coincidir con Figma. Usar los iconos Tabler de
  Plantilla Angular (`ti-link`, `ti-building`, `ti-apps`, `ti-device-desktop`,
  `ti-license`, `ti-users-group`, `ti-devices`, `ti-arrows-left-right`), sin
  assets/librerías nuevos, endpoint, servicio, SQL o cambios en otras piezas.
  Fuente objetivo:
  `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`;
  componente `features/access-admin/components/entity-relationships/`.
- [x] T028 Completar la comparación del bloque contra Figma `18:336` en la web,
  en viewport de escritorio y viewport estrecho, con el mismo navegador y estado.
  Retest independiente Tester PASS: fuentes aprobadas cargadas, estilos
  computados y capturas persistidas en `handoffs/005-explorador-accesos/evidence/t028-tester-20261202-run2/`.
  Instrument Sans 12/500 y Wix Madefor Display 15/600; dimensiones y acceso a
  las seis tarjetas en matriz y TEST_REPORT. Enlace:
  `handoffs/005-explorador-accesos/DEV_REPORT.md`. No marcar PASS ni sustituir la
  referencia aprobada.

- [x] T029 Retirar de Administración de accesos las dos tarjetas de referencia
  «Alta de usuarios» y «Alta de aplicación», conforme a la solicitud específica
  del Product Owner en la captura del 2026-12-02. Conservar sin cambios el mapa
  de entidades y el chat. Archivo: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`.

### Estado de preflight y retest T028 — 2026-12-02

**Corte histórico anterior al retest visual de Tester** (actualización vigente:
véase «Reconciliación para cierre» al final de este archivo). En ese corte,
T028 permanecía **`PARTIAL`** (no PASS ni completada), coherente con
`analysis.md` y `handoffs/005-explorador-accesos/DEV_REPORT.md`. Development ya
inspeccionó la ruta y registró valores de estilos observados; faltan capturas
persistidas de escritorio/viewport estrecho con navegador, tamaño y estado
identificados, y el cotejo visual independiente del Tester contra Figma
`18:336`. El reporte técnico es evidencia de lo inspeccionado, no reemplaza las
capturas ni el resultado independiente.

| Prerrequisito | Responsable de preparación | Estado/acción | Responsable de verificación |
|---|---|---|---|
| Candidato exacto y URL accesible desde entorno QA | Development | Identificar SHA/imagen activa y URL/proxy; falta acuse Tester asociado al candidato | Tester abre el candidato desde entorno propio |
| Cuenta/rol Faro para el recorrido | Development prepara; Product Owner identifica/autoriza canal seguro si aún no existe | No guardar credenciales; falta acuse verificable de acceso por el canal | Tester inicia sesión con el rol usando ese canal |
| Datos sintéticos reiniciables para casos funcionales | Development (T021/T022; script persistente de seed/reset) | Harness transaccional no equivale a fixtures reiniciables por Tester; entrega/reset pendiente | Tester ejecuta reset y registra el resultado por separado |
| Referencia Figma `18:336` y capturas del candidato | Development conserva la referencia aprobada y persiste capturas en escritorio y viewport estrecho | Capturas persistidas faltan; no hay frame móvil aprobado, por lo que no se exige cotejo móvil pixel-perfect; sí autoajuste web en viewports acordados | Tester repite la comparación independiente y registra componente, color efectivo y tipografía |

El retest T028 queda en cola y sólo se ejecuta después de que Development
entregue candidato y capturas, y Tester acuse acceso desde su entorno. El
Product Owner sólo interviene si debe designar/aprobar el canal autorizado de
cuentas. No usar su sesión/equipo para cerrar el bloqueo.

El permiso para T027/T028 no mueve el estado general del SPEC ni habilita API,
SQL, classifier o cambios de flujo del chat.

## B-005-001 — Preflight/contrato aprobado

- [x] T001 PO confirmó decisiones de alcance Q-001..Q-005.
- [x] T002 Coordinator/Development trajo la referencia activa por
  `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182` a
  `D:\Proyectos\API_dev\comparaciones\spec005-20261201-183035` (SHA-256
  `19CCB5DA7C2BCFCC8814DBF7F9942028CB5F3DE5F38B0CC84E360C0E8A35256B`). Los
  cuatro archivos de RAG cotejados coinciden con el snapshot; cuatro archivos
  compartidos ajenos al chat presentan diferencias y se preservan. `Utilerias`
  coincide 6/6 archivos y `Hineba.AlphaInventory` 2/2. El mapping Docker existe.
  Git: `NO_DISPONIBLE` (`.git` vacío/no repositorio; no se inicializa Git).
- [x] T003 Coordinator verificó en la conexión activa a `MarVirtualDb_Dev`, en
  modo lectura, metadata y definición de `security.DeviceRegistration_Upsert`:
  `IsActive` (`bit`), `AppVersion` (`nvarchar(20)`) y `LastSeen` (`datetime2`).
  El SP escribe `LastSeen = SYSDATETIME()` al insertar/actualizar, como fecha
  local SQL de alta/actualización del registro de notificaciones. No se leyeron
  filas personales ni tokens. Q-005 queda cerrada.
- [x] T004 Coordinator fijó el contrato en
  `contracts/explorer-chat.md`: body `{question, conversationId}`, sesión
  Bearer, contexto server-side por operador/conversación, seis relaciones,
  continuidad determinista sin Foundry y limpieza al logout con endpoint dentro
  de `RAG-MarVirtual`. El modelo no fija IDs ni permisos. Código local de chat
  y snapshot Mac no contienen persistencia estructurada; se añade tabla/SP bajo
  `MARVIRTUAL`, con migración y reversión antes de despliegue.
- [x] T005 Coordinator enlazó la captura comparativa aprobada del PO en este
  hilo (2026-12-01) y la referencia Figma `1:40`, sección aprobada `18:336`.
  Chat: **sin cambio visual**; fuente
  `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`.

- [x] T030 Al enviar una pregunta, mostrar el mensaje más reciente; al recibir
  la respuesta nueva y al abrir una conversación del historial, desplazar el
  panel del chat hasta el final. Se conserva el componente, estilos y controles
  aprobados. Solicitud explícita del Product Owner en la captura del 2026-12-02.
  Fuente: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`;
  lógica: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`.
  Se conservan `form-control`, `input-group`, `btn-outline-white bg-white`,
  `btn-primary`, ícono `ti ti-send`, burbujas `bg-light`/`bg-primary`, tamaños y
  tokens actuales; servicio `access-admin-chat.service.ts` no añade controles.

## B-005-002 — Consultas SQL autorizadas y cálculo único

- [ ] T006 Development diseña SP parametrizados de sólo lectura bajo
  `MARVIRTUAL` para las seis relaciones y ambos sentidos, incluida la proyección
  segura Usuarios ↔ Dispositivos validada por T003; documenta nombres/firmas,
  excluye filas inactivas con columnas reales, evita la tabla REFA equivocada y
  no crea relación GeneralCompany–User. La API autoriza al operador antes de
  invocar cada SP; el SP aplica reglas de negocio y filtros de consulta.
- [ ] T007 Development refactoriza `Chat_QueryUserAccess` (o contrato aprobado
  que lo sustituya) para que Usuario → Aplicaciones → Pantallas visibles use un
  cálculo único y devuelva cada pantalla una vez. Mantarraya valida el permiso
  del operador antes del SP; el SP aplica reglas de acceso efectivo y no decide
  si el operador puede realizar la operación.
- [ ] T008 Development compara el cálculo con `Auth_GetUserScreens`, resuelve
  diferencias de elegibilidad y prueba paridad para usuarios activos,
  bloqueados, eliminados, membresía inactiva y pantalla inactiva.
- [ ] T009 Development prepara scripts idempotentes, orden, permisos mínimos y
  reversión si se requiere objeto nuevo/ALTER; prueba en DEV autorizado con
  fixtures sintéticos aislados, sin tocar producción.
- [ ] T010 Development automatiza las pruebas de contrato/SP para seis
  relaciones, ambos sentidos, duplicados, estados, cero resultados y fallo SQL.

## B-005-003 — Interpretación segura y continuidad

- [ ] T011 Development reemplaza enum y prompt de dos intents por salida JSON
  allowlisted para entidad/relación/dirección/búsqueda/aclaración; valida
  esquema, longitud, códigos y estado inválido. No interpreta SQL ni acepta IDs
  autoritativos del modelo.
- [ ] T012 Development implementa búsquedas, ambigüedad, homónimos y selección
  de HINEBA/HINEBAAPP a partir del catálogo confirmado; descarta contexto
  incompatible al cambiar selección.
- [ ] T013 Development implementa el contexto de seguimiento aprobado en Q-003,
  aislado por operador/conversación y recuperable al reabrir; no transmite
  registros ni respuestas SQL a Foundry.
- [ ] T014 Development retira del producto la rama exclusiva
  `diagnosticar_acceso`, la sugerencia/flujo independiente y código sin otros
  consumidores; preserva/refactoriza el cálculo efectivo compartido.
- [ ] T015 Development prueba respuesta segura para fuera de alcance, sin
  coincidencias, no autorización, sesión vencida, salida Foundry inválida,
  429/timeout/5xx y SQL no disponible; no falsifica resultados.

## B-005-004 — Angular funcional, composición aprobada intacta

- [ ] T016 Development amplía los modelos y `AccessAdminChatService` existentes
  para el contrato aprobado, manteniendo auth interceptor/Bearer.
- [ ] T017 Development conecta búsqueda libre, seguimiento/selección y
  aclaración al composer/mensajes existentes; no agrega botones ni cambia
  historia, colores, tipografía, iconos o estilos.
- [ ] T018 Development implementa carga/error/vacío de acuerdo con estados ya
  disponibles y aprobados; si requiere un control visible nuevo, se detiene esa
  pieza y consulta al PO antes de codificarla.
- [ ] T019 Development ejecuta build y tests Angular; verifica respuestas,
  validación y prevención de envíos repetidos sin rediseño.
- [ ] T020 Development compara capturas Faro aprobadas contra candidata en
  viewport web de escritorio y viewport web estrecho, mismo navegador/estado, y
  registra Computed color, `::placeholder`, familia/peso/tamaño y variantes
  exactas; evidencia recortada. No requiere una app nativa ni un rediseño móvil.

## B-005-005 — Preparación DEV y QA L3

- [ ] T021 Development genera fixtures persistentes sintéticos y reiniciables
  que cubren todos los extremos, dos compañías, aplicaciones exclusivas y
  compartidas, aplicaciones identificadas por nombre/código literal del
  catálogo, usuarios homónimos, múltiples roles con pantalla común y registros
  de dispositivos sin tokens visibles.
- [ ] T022 Development prepara identidades QA accesibles a Tester por canal
  autorizado (admin Faro y no-admin) y candidato exacto URL/build/SHA/digest;
  registra seed/reset/comandos y smoke del mismo candidato.
- [ ] T023 Development prepara fallas deterministas en harness aislado; no
  cambia secreto/Foundry compartido ni provoca falla en servicios comunes.
- [ ] T024 Coordinator verifica matriz completa, bloqueos, decisiones y
  dependencias antes de READY_FOR_DEV/READY_FOR_QA.
- [ ] T025 Tester, desde su entorno, comprueba URL/build, identidad del
  candidato, cuentas/fixture/equipo; deja acuse en CURRENT_TASK antes de
  IN_QA. Si falta acceso, devuelve bloqueo concreto.
- [ ] T026 Tester ejecuta sólo DEV Mac desde Angular los casos de
  `tests/test-plan.md` y regresiones afectadas; actualiza su reporte consolidado
  sin reescribir historial ni los dictámenes cerrados de SPEC 004.

## B-005-007 — Estándar de presentación (FR-021 / SC-013)

Depende de las consultas de las seis relaciones y de sus reglas de acceso efectivo
(B-005-002/003). Orden de trabajo: T031 → T032 → T033 → T034.

- [ ] T031 Development prepara fixture sintético reiniciable para la matriz
  T005-27 a T005-31, con dos entidades distintas del mismo nombre, grupos
  múltiples, atributos variables permitidos y un caso vacío. Coordinator
  condiciona READY_FOR_DEV a que estén definidos script/reset, responsable y vía
  de acceso de QA, y registra la versión de referencia y la burbuja aprobada
  indicada en el Plan. No reutilizar la sesión del PO.
- [ ] T032 Development entrega la proyección estructurada del turno y la
  reapertura, pruebas de compatibilidad y el filtro de detalle permitido.
  Reutiliza las consultas autorizadas. Si obtener identidades estables o
  persistir la estructura exige cambios SQL, documenta y revisa el impacto antes
  de aplicar cambios.
- [ ] T033 Development conecta el renderizador reutilizable en Angular con la
  burbuja de respuesta aprobada y verifica los estados y la compatibilidad con
  mensajes existentes. Entrega candidato, smoke y evidencias sin cambio visual.
- [ ] T034 Tester acredita el preflight desde su entorno y ejecuta T005-27 a
  T005-31 en el candidato exacto. Registra evidencia funcional y visual en el
  reporte existente.

## Puertas

- **READY_FOR_DEV:** Q-001..005 resueltos; Q-005 ya verificada en DEV; T002–T005
  completadas; aprobación expresa del PO registrada el 2026-12-01; no hay
  contrato/relación/proyección ambigua;
  matriz ejecutable; referencia visual y «sin cambio visual»; aprobación PO.
- **READY_FOR_QA:** candidato inmutable y accesible en DEV; smoke Development;
  fixture/reset; cuentas QA por canal; pasos y resultados; cero pruebas
  obligatorias bloqueadas por falta de preparación.
- **QA_PASSED:** todos los casos obligatorios en PASS Tester; diffs visuales no
  autorizados son FAIL. Nada de `PARTIAL`/`BLOCKED` como PASS.
- **CLOSED:** orden expresa del PO; no cerrar sólo porque compile o funcione en
  la sesión de Development.

## B-005-008 — Suite autónoma del Explorador (SC-014)

- [x] T035 Development entrega el comando, los fixtures aislados y el reporte
  por caso para SPEC 005. Incluye LocalDB temporal, SPEC005PQA, tests de
  Mantarraya y Angular y resultados separados de los pares de integración.
- [x] T036 Tester repite la suite desde procesos propios y navegador de prueba
  sin Google ni sesión del PO. Resultado y huellas en
  `handoffs/005-explorador-accesos/TEST_REPORT.md` y
  `handoffs/005-explorador-accesos/evidence/suite-20261202-tester-escalated/`.
  BLOCKED conserva resultados y sigue con los casos independientes.
- [x] T037 Coordinator asigna corrección de fallos y preparación de cobertura
  faltante según la matriz antes de promover. Development queda responsable de
  completar T038 y preparar fixtures/candidato para T034/T043; Tester repite
  esas pruebas cuando el preflight sea verificable. Coordinator mantiene T028
  `PARTIAL` y `READY_FOR_QA` bloqueado. Autorización/evidencia de Google real,
  si se requiere para cierre general, se gestiona por separado.

## B-005-009 — Regresión en navegador aislado para descripción de roles

La suite actual de T035 ejecuta Angular mediante Vitest/TestBed y `jsdom`;
no abre un navegador limpio. B-005-009 prepara ese modo de ejecución para que
QA no use la pestaña, la identidad ni los datos reales del PO. El login de
Faro DEV y el de Google quedan intactos.

- [x] T038 Development completa el harness de navegador aislado para
  el candidato Angular actual: build de pruebas separado, navegador con perfil
  temporal limpio, respuestas sintéticas controladas para autorización y chat,
  sin llamadas a Faro DEV, Google, Foundry ni SQL real. El mock de identidad y
  los interceptores existen exclusivamente en el build/harness de pruebas; no
  se agregan rutas, bypass ni configuración de login a Faro DEV/producción.
  Entrega el script de ejecución y reset, puerto/URL local, versión verificable
  por SHA, navegador requerido, reportes y capturas por caso. Incluye T005-32 y
  T005-33, ejecuta smoke de Development y deja el ambiente reproducible desde
  checkout limpio. Estado actual `PASS`: se instaló desde `package-lock.json`
  en una copia de fuente sin `node_modules` y Development/Tester ejecutaron
  T005-32/33 en Chrome con perfiles nuevos, puerto efímero y captura por caso.
  Los intentos iniciales online/offline fallidos se conservan; se conserva
  también el fallo inicial del puerto 4305. Evidencia en `evidence/t038-clean-install-20261202/`
  y reportes clean1 de Development/Tester.
- [x] T039 Tester, desde su entorno de navegador aislado, abre esa versión y
  repite T005-32/T005-33 sin la sesión del PO ni Google. Evidencia:
  `handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202-clean1/report.json`
  y capturas por caso. La primera corrida bloqueada por puerto permanece en
  `evidence/angular-browser-tester-20261202-run1/failure.json`.
  El resultado no sustituye QA sobre el API DEV ni la integración real con Google.

## B-005-010 — Consultar Email o Phone de una cuenta específica

**Autorización:** solicitud directa del PO del 2026-12-02; se limita a las
preguntas explícitas de email/teléfono y no cambia permisos, UI ni login.
**Dependencias:** antes de editar API, Development compara el código activo
mediante `Mantarraya-Dev.ps1 -Accion Traer`. Se requiere migración idempotente
008 y reversión; aplicar sólo a `MarVirtualDb_Dev` antes de desplegar.

- [x] T040 Development inspecciona metadatos/firma vigente de
  `security.Users` y `MARVIRTUAL.Chat_ExploreAccess`; implementa intents
  deterministas para Email y Phone, homónimos/selección, y proyección que
  expone exclusivamente el campo pedido. Modifica sólo el SP autorizado bajo
  `MARVIRTUAL`; entrega 008 + rollback, sin nuevas tablas ni endpoint.
- [x] T041 Development registra build y revisión técnica; añade pruebas
  ejecutables a la suite sintética para email, teléfono, teléfono no registrado,
  homónimos antes/después de elegir, y rechazo/filtrado de usuarios inactivos.
  No usar filas ni datos de contacto reales.
- [x] T042 Development prepara y, según el Plan ya aprobado para SPEC 005,
  despliega el mismo candidato sólo en DEV, después de aplicar la migración
  autorizada; registra digest, estado/Swagger, prueba funcional y rollback.
- [ ] T043 Tester, cuando reciba versión, cuenta y fixtures reiniciables,
  comprueba desde su entorno que cada frase muestra sólo el campo pedido y que
  una cuenta ambigua no revela contacto antes de selección; deja evidencia en
  TEST_REPORT existente.
  Registra versión, comando, resultados y evidencia en
  `handoffs/005-explorador-accesos/TEST_REPORT.md`; el resultado de Development
  no sustituye esta ejecución. Después Coordinator revisa preflight y mantiene
  la puerta de QA según los demás casos bloqueados.

### Preparación para cierre — última suite local observada 2026-12-02

Este corte es histórico; la reconciliación final al pie registra los resultados
posteriores dirigidos de T028/T038 y no reabre la suite completa.

La ejecución consolidada `handoffs/005-explorador-accesos/evidence/suite-20261202-preclose/cases.csv`
registra Mantarraya LocalDB **39 PASS**, regresión SPEC 004 **7 PASS** y SPEC
005 **43 PASS**. La fase Angular registra **FAIL** del ejecutor (`-1073740791`)
y **BLOCKED** para resultados por caso: el proceso terminó mientras Angular
mostraba `Building...` y no produjo el archivo JSON. Esto no prueba un defecto
funcional del chat, pero tampoco acredita los criterios Angular.

La preparación para cierre normal sigue abierta: T038 debe preparar un harness
browser reproducible y corregir/verificar el ejecutor de navegador; T039 debe
repetir T005-32/T005-33 independientemente. T036 (repetición Tester de suite),
T043 (contacto) y T034 (presentación) siguen siendo tareas Tester pendientes
según su alcance. T028 conserva `PARTIAL`. El preflight SQL directo por
`marvirtual_dev` también continúa `BLOCKED` porque esta sesión no tiene un lector
del secreto autorizado; no bloquea las pruebas aisladas ya ejecutables.
Ninguno de estos estados equivale a PASS ni habilita cierre normal.

### Retest por tarea tras cambio de IP — 2026-12-02

Resultado consolidado: `handoffs/005-explorador-accesos/evidence/retest-20261202-t038-t028-t043-t034.md`; reportes existentes `DEV_REPORT.md` y `TEST_REPORT.md`.

| Tarea | Dictamen conservado | Próxima acción |
|---|---|---|
| T038 | `PASS` Development + Tester; T005-32/33 `PASS`. | Restore lockfile y harness reproducidos en copia limpia; reportes `evidence/angular-browser-development-20261202-clean1/report.json` y `evidence/angular-browser-tester-20261202-clean1/report.json`. Se conserva el fallo inicial de puerto y los primeros errores npm en el JSON de evidencia. |
| T028 | `PASS` Tester independiente. | Causa del primer falso negativo: el perfil aislado no completó los recursos web de Google Fonts y la comprobación inicial usó el peso por defecto. En el retest autorizado, las fuentes aprobadas cargaron y Computed coincidió con Plan; evidencia `evidence/t028-tester-20261202-run2/`. |
| T034 | `PARTIAL`; Angular TestBed Tester 4/4 PASS, que incluye presentación e historial locales. | Sigue pendiente el E2E Angular conectado a Mantarraya DEV para T005-27…31; requiere preflight, identidad QA y fixtures reiniciables. |
| T043 | `BLOCKED`; recorrido Angular/API DEV no ejecutado. | Development prepara sujeto de contacto sintético reiniciable y cuenta QA independiente; Tester verifica Email, Phone, homónimo/campo omitido. |
| SQL `marvirtual_dev` | `BLOCKED`; el forward local 11433 no responde y el secreto autorizado no es accesible; `sqlcmd` no ejecutado. | Custodio restablece el forward y habilita lector autorizado; Development confirma base/usuario/permisos con SSMS cerrado, sin `sa` ni autenticación integrada. |

Swagger de `RAG-MarVirtual` fue verificado por el túnel actual a `192.168.3.188`; solo acredita disponibilidad. `READY_FOR_QA` y cierre normal siguen cerrados. No se elimina criterio obligatorio ni se cambia alcance.

### Reconciliación para cierre — 2026-12-02

No se ejecutó Analyze ni la suite completa. La revisión se limita a evidencia
existente y a las comprobaciones dirigidas de T028/T038 solicitadas.

| Tarea / criterio | Estado actual | Evidencia y pendiente exacto |
|---|---|---|
| T028 / T005-22 y T005-31 visual | `PASS` Tester | `evidence/t028-tester-20261202-run2/report.json` y capturas desktop, narrow y narrow-end. Valores esperados del Plan coinciden con Computed; Instrument Sans y Wix Madefor Display cargaron tras permitir acceso a sus recursos aprobados de Google Fonts y comprobar los pesos usados; las seis entidades se alcanzan con scroll interno en narrow. No se cambió CSS ni referencia. |
| T038 / T005-32 y T005-33 | `PASS` | La corrida independiente desde copia limpia `evidence/angular-browser-tester-20261202-clean1/report.json` pasó ambas respuestas en perfil temporal y guardó capturas. La restauración `npm ci` pasó después del intento inicial con DNS bloqueado; los errores y fallo de puerto siguen conservados en `evidence/t038-clean-install-20261202/clean-install-result.json` y `evidence/angular-browser-tester-20261202-run1/failure.json`. |
| T034 / SC-013, T005-27…31 | `PARTIAL` | El Plan exige la verificación independiente de las 12 direcciones, consultas directas y seguimientos desde Angular contra DEV. TestBed 4/4 y contratos LocalDB son evidencia de sus capas, no de ese recorrido. No se completó E2E DEV por falta de identidad/cuenta QA y fixture reiniciable accesibles. |
| T043 / consulta Email, Phone y ambigüedad | `BLOCKED` | No hay fixture sintético de contacto reiniciable ni acceso QA independiente para el candidato DEV. Los tests aislados de API no sustituyen el recorrido de Tester. |
| Preflight SQL | `BLOCKED`, prerrequisito del E2E obligatorio T034 y de seed/reset SQL para T043 | No es un criterio de aceptación independiente en SC, pero sí una dependencia explícita del Plan para el E2E T034 y para preparar el fixture DEV de T043. SSMS estaba cerrado, `sqlcmd` disponible, pero `127.0.0.1:11433` no respondió y el almacén autorizado de secretos no está accesible. No se intentó login ni se usó `sa`/integrada. |

El estado global permanece `IN_DEVELOPMENT`. T034 y T043 son criterios
obligatorios pendientes; por ello no se recomienda `READY_TO_CLOSE` todavía.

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
