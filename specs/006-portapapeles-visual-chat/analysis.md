# Analyze — SPEC 006 Portapapeles visual del chat

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3.  
**Estado del paquete/puerta:** `DRAFT`. **Analyze documental:** COMPLETADO, reejecución SDD-006-002 / paso 4.  
**Responsable:** Coordinator. Esta acta conserva el resultado del análisis read-only; no es ejecución Development, dictamen Tester ni aprobación PO.

## Método y fuentes

Se revisaron SPEC/Clarify/Plan/Tasks, research, modelo, contrato, mapa visual y
matriz después de generar Tasks y test-plan. Se cotejaron Constitution 1.7.0,
WORKFLOW/SDD_BLOCKS y las instrucciones/correcciones del PO. La detección fue
de sólo lectura sobre los insumos: inventario FR/SC, historias/acciones, tareas,
dependencias, cobertura y puertas. En el ciclo actual, solicitado expresamente
por el PO, se ejecutaron en orden los auxiliares documentales oficiales de
Clarify, Plan, Tasks y Analyze. Para este paso se ejecutó
`check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks` y se
confirmaron SPEC/Plan/Tasks y documentos asociados de la feature correcta.
No hay hooks de extensión instalados que despachar. No se alteraron los insumos
durante la detección; se conserva este reporte como resultado de coordinación.

La secuencia/comandos/resultado y hashes de insumos se registran en
`handoffs/006-portapapeles-visual-chat/SDD_RUN.md`. El ciclo anterior fue
preservado en `handoffs/006-portapapeles-visual-chat/snapshots/ANALYSIS-v001.md`.

Raíz y selección: `specs/006-portapapeles-visual-chat/`, dentro de
MarVirtualPlatform. Sin variables SPECIFY_* heredadas. Git revalidado en `main`,
HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, con cambios previos conservados.
No se revalidó runtime/SQL/imagen de API ni se afirma candidato disponible.

## Hallazgos y condiciones pendientes

| ID | Categoría / severidad | Ubicación | Hallazgo | Acción / dueño |
|---|---|---|---|---|
| A-006-01 | Preparación / MEDIA | `quickstart.md`, `tasks.md` T003–T005/T027–T029 | Runner/candidato SPEC 006 no existen aún; el comando es un contrato futuro, no prueba ejecutable entregada. | Development prepara runner/fixture/reset/hash/smoke; Tester reproduce startup. Bloquear consumidor/READY_FOR_QA hasta evidencia. |
| A-006-02 | Recursos / MEDIA | `visual-map.md`, GAP-FONT-001, T002 | Fuentes originales locales no acreditadas; el CSS actual importa Google Fonts y no sirve para una prueba visual autónoma sin Google. | Development prepara originales locales y referencias/computed; no usar fallback como PASS. Bloquea cotejo dependiente. |
| A-006-03 | Integración / MEDIA | `tests/test-plan.md`, E-DEV/CT-006-27; T005/T027 | No hay candidato/identidad QA/canal/fixture-reset DEV entregados para la regresión contra Mantarraya. | Development/proveedor autorizado prepara; Tester acusa desde su entorno. No usar sesión PO ni afirmar E2E DEV a partir de mocks. Suite aislada independiente. |
| A-006-04 | Baseline / BAJA | `research.md`, baseline SPEC 005; T001/T010/T020 | SPEC 005 tiene QA/preflight pendientes y resúmenes históricos desactualizados. Su existencia no acredita aceptación de regresiones. | Registrar versión/límite y comprobar sólo impacto en esta SPEC, conservando sus dictámenes originales. |

En esta reejecución no se encontraron contradicciones materiales sin resolver ni requisitos sin
tarea/caso en la versión analizada. Las condiciones anteriores son preparación
futura explícita, no defectos funcionales ejecutados ni excepciones a las puertas.

## Consistencia y decisiones

- Q-001 corrige la solicitud inicial: sólo se limpian selecciones; historial,
  mensajes, borrador y contexto mantienen el comportamiento existente. Ningún
  artefacto propone modo efímero de API o borrado de historial.
- Q-002 identifica el Badge; Q-003 posterior ordena usar la plantilla. La pieza
  vigente es `badge bg-secondary`, plano, Cyan/Secondary `#00D3C7` y reglas
  nativas. Los valores diferentes de Figma se conservan como antecedente, no
  como obligación simultánea. GAP-VIS-001 está resuelta por esa decisión.
- Las referencias tipadas son metadata autorizada del resultado; el estado de
  cajas es sólo local. Guardar el mensaje con metadata no equivale a guardar
  qué Badge seleccionó el operador.
- La proyección API ya dispone de identidades; se diseñó UUID opaco de resultado
  sin exponer PK de dispositivo ni cambiar SP. No hay consulta SQL nueva,
  migración, tablas ni filtros/permisos derivados de las cajas.
- Request/endpoints y autorización se conservan. Seleccionar no edita borrador;
  activar caja sólo inserta. Cero consultas/submit/modelo hasta envío explícito.
- Grafo de siete bloques sin ciclos. T001 trae/compara la referencia antes de
  editar API; T025 empaqueta después de pruebas, sin arista inversa al proveedor.
- El contrato, T007/T011/T014 y CT-006-20 precisan la misma regla: sólo versión
  1/estructura válida; referencia inválida conserva texto sin acción y
  estructura/versiones no admitidas usan fallback completo, sin truncación.
- No hay tarea fuera de las historias, seguridad, preparación o aceptación
  declaradas. No se modificaron reportes Development/Tester previos.

## Cobertura requisito → tarea → caso

| Requisito | Tareas | Casos de matriz |
|---|---|---|
| FR-001 | T013/T014 | CT-006-01 |
| FR-002 | T012/T014/T020 | CT-006-01/18/25 |
| FR-003 | T006–T008/T011–T014 | CT-006-02/03/20/21 |
| FR-004 | T007–T009/T011/T012 | CT-006-03/04/20/21/27 |
| FR-005 | T013/T014 | CT-006-05/07 |
| FR-006 | T006/T008/T013/T014 | CT-006-06/21 |
| FR-007 | T012/T014/T017 | CT-006-02/12/25 |
| FR-008 | T015/T016 | CT-006-08/09/13 |
| FR-009 | T015/T016/T022 | CT-006-08/10/24 |
| FR-010 | T015–T017/T022 | CT-006-12/13/24 |
| FR-011 | T010/T017 | CT-006-14 |
| FR-012 | T018–T020 | CT-006-15/16/19 |
| FR-013 | T018–T020 | CT-006-15/16/17/25 |
| FR-014 | T009/T018/T020/T031 | CT-006-17/18/25/27 |
| FR-015 | T009/T020 | CT-006-19/22 |
| FR-016 | T006–T008/T010 | CT-006-03/06/21/22 |
| FR-017 | T010/T017/T031 | CT-006-14/22/27 |
| FR-018 | T002/T021/T023 | CT-006-23 |
| FR-019 | T017/T022 | CT-006-12/24 |
| FR-020 | T015/T016 | CT-006-11 |
| FR-021 | T003–T005/T029/T030 | CT-006-26 y suite 01..25 |
| FR-022 | T004/T024–T032 | CT-006-26/27 y reportes de casos |
| FR-023 | T009/T011/T012/T020 | CT-006-18/20/22 |
| FR-024 | T012/T014 | CT-006-02/04/13 |
| SC-001 | T012–T014/T020 | CT-006-01/20/25 |
| SC-002 | T006–T014 | CT-006-03..07/21 |
| SC-003 | T012/T016/T017 | CT-006-02/13 |
| SC-004 | T015–T017/T022 | CT-006-08..12/24 |
| SC-005 | T018–T020/T031 | CT-006-15..18/25 |
| SC-006 | T006–T010/T017/T020/T031 | CT-006-14/19..22/27 |
| SC-007 | T002/T021–T023/T030 | CT-006-23/24 |
| SC-008 | T003–T005/T027–T030 | CT-006-26 y repetición independiente |
| SC-009 | T029–T032 | CT-006-01..27, preparación separada de funcionalidad |

**Cobertura documental:** 33/33 requisitos/criterios con tareas y casos (100 %).
No equivale a cobertura ejecutada. T001–T005 preparan los insumos de FR-018/021/022;
T025–T028 la entrega/candidato de FR-022; T032 concilia SC-009. Cero tareas huérfanas.

## Validación de pruebas ejecutables y promoción

La [matriz](tests/test-plan.md) identifica caso, capa mínima, entorno/versión,
cuenta/rol, datos, preparación/reset, resultado/evidencia y preparador/ejecutor.
Las 27 filas tienen preparación BLOCKED; 26 son casos funcionales/contrato/
integración y CT-006-26 es preflight autónomo. Sus dependencias y tareas están
asignadas, pero aún no satisfechas. No se elimina/difiere ningún caso.

| Condición | Resultado actual | Propietario / salida requerida |
|---|---|---|
| SPEC/Plan/Tasks aprobados | PENDIENTE | PO revisa este paquete; pedir definición no es aprobar implementación. |
| Matriz / decisiones / grafo | Completo documentalmente | 33 criterios cubiertos; Q-001..003 y seis decisiones resueltas, sin ciclos. |
| Recursos y ejecutor de consumidores | BLOCKED | T002–T005; fuentes originales, referencias, fixture/reset y runner reproducibles. |
| Candidato exacto accesible | BLOCKED | T024–T027; fuente/build/SHA/imagen/URL y herramientas/versiones. |
| Smoke Development | NO EJECUTADO | T005/T027; misma versión que se entregará. |
| Arranque/reset independiente de Tester | BLOCKED / NO EJECUTADO | T029/CT-006-26 y acuse propio en CURRENT_TASK. |
| Pruebas funcionales / fidelidad | NO EJECUTADAS | T030/T031, evidencia y dictamen Tester propios. |

**Rechazo obligatorio:** si el comando no existe, la referencia/fuente no está
disponible, el reset falla o Tester sólo abre una URL sin recorrer Angular,
rechazar `READY_FOR_QA` como BLOCKED. Asignar el insumo a Development/proveedor,
permitir casos independientes y repetir el preflight con el mismo candidato.
Nunca usar la sesión PO ni un PASS de Development como acuse Tester.

## Métricas y dictamen

- 6 historias, 24 FR, 9 SC, 7 bloques y 32 tareas técnicas/coordinación abiertas.
- 27 casos diseñados; ejecuciones Development=0, Tester=0, PASS funcionales=0.
- Checklist documental 16/16. Dos preguntas respondidas y una decisión posterior
  de plantilla integrada. Ambigüedades funcionales abiertas=0; duplicaciones
  materiales=0; problemas críticos=0; cobertura documental=100 %.
- Reejecución SDD-006-002: preguntas nuevas=0; 32 IDs de tarea únicos/completos;
  27 casos; enlaces Markdown locales rotos=0; marcadores pendientes=0. Grafo
  verificado con orden B-006-001→002→003→004→005→006→007, sin ciclos.
- Preparación pendiente: runner/fixture/candidato, fuentes/referencias y acceso
  de integración DEV. No hay defecto funcional demostrado por este Analyze.
- Tiempo activo por rol: NO MEDIBLE. No se deduce de fechas de mensajes/archivos.

**Dictamen documental:** paquete consistente y disponible para revisión PO.
**Puerta permitida:** mantener `DRAFT`; `READY_FOR_DEV=NO`, `READY_FOR_QA=NO`,
`IN_QA=NO`. No se ejecutó implementación ni verificación de producto. El trabajo
autorizado termina con esta definición y registro del resultado. No se requiere
remediación de contradicción SDD; sí aprobación y preparación antes de despachar
los bloques correspondientes. Cierre formal no solicitado ni autorizado.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Revisar SPEC/Plan/Tasks y límites; decidir autorización posterior | Product Owner → Coordinator | Analyze completado; paquete DRAFT | Sí: revisar y, si corresponde, aprobar explícitamente alcance/bloques/destinos. No se inicia ejecución por terminar Analyze. |

## Addendum de puerta posterior — 2026-12-02 · America/Mexico_City

La conclusión de Analyze anterior conserva su estado y cronología: completar
Analyze por sí solo no aprobaba ejecución. Posteriormente el PO aprobó el paquete
y el inicio de Development mediante `PO-006-DEV-001` en `AUTHORIZATIONS.md`.
El estado actual pasa a `IN_DEVELOPMENT`; las dependencias por tarea, la
verificación del forward HTTP, los recursos visuales ausentes y la prueba
independiente de Tester permanecen abiertos. `READY_FOR_QA=NO` y `IN_QA=NO`.
Resultados y límites reales están en `DEV_REPORT.md` y `CURRENT_TASK.md`.

## Addendum de decisión visual PO-006-VIS-003 — 2026-12-02 · America/Mexico_City

El PO ordenó seguir las fuentes de la plantilla para levantar el bloqueo tipográfico. Q-004 establece Inter como familia del componente de relaciones en los selectores que declaraban Wix Madefor Display o Instrument Sans. No se modifican tamaños, pesos, colores, línea, espaciados ni otras piezas. `GAP-FONT-001` deja de ser una decisión pendiente; sí permanecen pendientes la medición computed, capturas y evaluación de render/carga en el navegador aislado, que no se consideran PASS hasta ejecutarse. Esta decisión no cambia `READY_FOR_QA=NO` ni los gates de QA autónoma.

## Addendum de presentación de selección USER — PO-006-UI-003

El PO precisó que la eliminación del nombre parentético ocurre al subir la
selección a la caja. Q-005/FR-025/SC-010 aplican sólo a referencias estructuradas
`USER` con formato correo + nombre: la caja y la inserción conservan el correo,
el mensaje visible y el ID/type originales no cambian. La regla es local y en
memoria, sin mutación de perfil, petición API ni persistencia. La cobertura
ancla la verificación en CT-006-03/13 y la implementación en T033. No altera
la autorización/despliegue API ya verificado ni la puerta QA; T033 requiere
unitario Angular y smoke Developer antes de retest independiente.

## Addendum de Analyze — T036, defectos reportados por PO

T036 agrupa únicamente tres regresiones funcionales observadas en capturas y
una regla de aislamiento ya acordada: la consulta de usuarios de HINEBA debe
resolver `APPLICATION_USER/LEFT_TO_RIGHT`; la consulta “qué roles tiene
TURNNO” debe resolver `ROLE_DESCRIPTION/LEFT_TO_RIGHT`; la ficha temporal USER
debe extraer únicamente el correo aunque la referencia incluya username y
ámbito; y el grupo USER de `ROLE_USER/RIGHT_TO_LEFT` no debe ser seleccionable.
Se conservan IDs estructurados, lista visible, mensajes, demás cajas y contrato
del chat. No se cambia el diseño aprobado, permisos, SQL/SP, Foundry al
seleccionar ni retención.

Dependencias proveedor→consumidor: intent determinista y proyección API →
metadata de respuesta → normalización/selección Angular → pruebas sintéticas
Development → candidato y preflight Tester → retest L3. El usuario HINEBA se
interpreta como aplicación conforme a la relación de usuarios por aplicación;
la compañía general sólo se utiliza para el caso explícito de catálogo de
aplicaciones. CT-31..34 cubren clasificación, aislamiento de ámbito y UI.
Riesgo residual: QA de catálogo real sigue dependiendo de cuenta/canal/fixture
autenticados; las pruebas sintéticas no lo sustituyen. API DEV no se actualiza
sin autorización PO del SHA exacto del nuevo paquete.

Resultado: criterios, tareas, plan y casos quedan vinculados; T036 `IN_DEVELOPMENT`.
`READY_FOR_QA=NO`, `IN_QA=NO`; el cambio de código y las verificaciones
Development aún están pendientes. No se declara QA ni cierre.

## Addendum Analyze — T037, regresiones reproducidas por PO

Tres hallazgos quedan reunidos: (1) HINEBA debe listar usuarios, no el lado Aplicación de `APPLICATION_USER`; el listado usa `RIGHT_TO_LEFT` porque `ListEntityOnly` proyecta el lado izquierdo. El test T036 esperaba la dirección contraria y por eso pasó sin detectar la respuesta observada. (2) La forma “El usuario correo, ¿qué roles tiene en la aplicación EL FARO?” no extrae el sujeto: el normalizador anterior admitía “Del usuario… que roles…” o “qué roles tiene <sujeto> en…”, no este orden de palabras. Debe normalizar a email exacto + `ELFARO`. (3) La referencia USER fue suprimida del encabezado agrupado ROLE_USER, impidiendo selección; se restaura como referencia explícita, y el normalizador Angular ya limita ficha/inserción al correo.

Q-011/Q-012 documentan la instrucción más reciente del PO; sin cambio visual, datos persistidos, SQL/SP, permisos ni comportamiento de envío. Proveedor→consumidor: resolver dirección/consulta API y proyección USER → selectableContent USER+ID → Angular actualiza caja sólo ante clic → pruebas sintéticas API/Angular → candidato exacto → Tester retest. La API activa en DEV (SHA tar T036) coincide con fuente; el túnel local apunta a `192.168.3.188` (alias SSH `.152` sólo identifica host key), sin cambios de túnel.

Riesgo: T036 ya fue desplegado, pero su test de unidad validó un intento incorrecto y la prueba real de lista HINEBA aún no está acreditada. Nuevo `Enviar` requiere autorización del SHA exacto; consulta integrada de catálogo real permanece bloqueada por ausencia de fixture/canal QA.

Estado: T037 aprobado por instrucciones directas PO, L3, `IN_DEVELOPMENT`; `READY_FOR_QA=NO`, `IN_QA=NO`, sin QA_PASSED/cierre.

## Analyze — delta T038–T040, defectos de clasificación reproducidos por PO

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Prerrequisitos verificados con `check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks`; SPEC activa `specs/006-portapapeles-visual-chat`. No existe `.specify/extensions.yml`; no hay hooks de Analyze.

| Hallazgo | Artefactos | Resultado / resolución |
|---|---|---|
| A-T038-01 — Catálogo “dame las aplicaciones” y las otras cinco entidades no se reconoce | spec FR-033/SC-017; plan B-006-010; tasks T038; CT-37..43 | Cubierto para las seis relaciones estructuradas. Los prompts con compañía/aplicación explícitas se prueban como negativos para asegurar que mantienen filtro y dirección; no se llena caja al consultar. |
| A-T039-01 — La consulta de usuarios por rol mezcla FARO_ADMIN de ELFARO con HINEBA | spec FR-034/SC-018; plan B-006-010; tasks T039; CT-44..45 | Se exige conservar rol y aplicación como filtros simultáneos; caso inexistente devuelve vacío. Se excluye herencia de caja/conversación previa. |
| A-T040-01 — Tres variantes de roles de correo devuelven vacío | spec FR-035/SC-019; plan B-006-009; tasks T040; CT-46..47 | Se exige resolver el correo exacto y listar asignaciones agrupadas por app; filtros explícitos de app se conservan. Un usuario sin asignaciones devuelve vacío. |

**Cobertura:** FR-033/SC-017 → T038 / CT-37..43; FR-034/SC-018 → T039 / CT-44..45; FR-035/SC-019 → T040 / CT-46..47. Las seis entidades tienen caso individual. Los tasks incluyen regresión negativa y cubren todas las decisiones del delta. No se alteran IDs previos ni se encuentran duplicados FR/SC tras la revisión.

**Constitution/arquitectura:** sin contradicciones. API compartida autorizada por instrucción PO; cambios se limitan a resolución/normalización de prompts y pruebas sintéticas. Sin SQL/SP, contrato externo, autorización, persistencia, Angular, UI, Foundry al seleccionar, producción, secretos, commit o push. Resolver específico y filtros explícitos preceden al fallback genérico; el catálogo por rol, roles del usuario y usuarios por rol son intenciones distintas.

**Métricas del delta:** requisitos nuevos 3; tareas nuevas 3 (T038–T040); cobertura de requisitos nuevos 100%; ambigüedades materiales abiertas 0; duplicaciones/contradicciones nuevas 0; problemas críticos 0. La dirección y proyección de cada relación se verifican por tests API contra el contrato existente antes de aceptarse como implementada. Ningún test se ha ejecutado en Analyze; la evidencia de implementación/QA queda pendiente.

**Salida:** Analyze completado. El PO aprobó la corrección local con `PO-006-SDD-004`. Handoff Coordinator → Development en `CURRENT_TASK.md`; `IN_DEVELOPMENT`, `READY_FOR_QA=NO`, `IN_QA=NO`. El SHA T037 no autoriza el despliegue de un paquete T038–T040; se requerirá aprobación exacta adicional.

### Analyze de precisión de la ficha de rol — ampliación de T039

El PO añade dos formas de solicitar usuarios por rol: el texto completo de ficha `FARO_ADMIN-ELFARO` (rol y app concatenados) y «FARO_ADMIN de HINEBA» (app explícita). Se actualizan Q-014/FR-034/T039/CT-44..45/48 para exigir extracción de ambos valores y prioridad del ámbito de la pregunta sobre conversación/caja previa. CT-48 valida ambas formas con contexto previo ELFARO y HINEBA sin asignación; cubre la no contaminación solicitada. No se crea requisito/tarea duplicado, no hay decisión material pendiente. El mapeo de role/app se verifica por regresión sintética, sin tocar persistencia/contrato.
## Analyze — Q-016/T041 “Todas” y contexto expirado

**Fecha/zona:** 2026-12-02 · America/Mexico_City. El criterio deriva de la instrucción PO de la revisión Chat68: “Todas” conserva relación, filtros y autorización; un contexto caducado requiere selección nueva.

| Hallazgo | Artefactos | Resolución |
|---|---|---|
| A-T041-01 — “Todas” no tiene resolución follow-up determinista | Q-016/FR-036/SC-020; Plan Q-016; T041; CT-49 | Consultar sólo la relación y filtros del contexto vigente; no tratar “Todas” como entidad ni limpiar filtros. |
| A-T041-02 — Contexto expirado puede caer a catálogo global | FR-036/SC-020; T041; CT-50 | Con conversación previa y contexto ya inexistente por expiración, solicitar nueva selección y bloquear fallback global; sin historial, pedir relación. No reconstruir valores expirados desde mensajes. |

**Riesgo/arquitectura:** no añadir persistencia/SP; usar historial sólo para reconocer que hubo una conversación anterior, nunca para recuperar filtros. Se mantiene validación de autorización por petición.

**Dependencias:** Development cambia el controller oficial API_dev y prueba en DB efímera; Coordinator revisa el candidato; Tester repite su propio arranque B y CT-49/50 disponibles. Integración C sigue bloqueada por túnel/cuenta/fixture, sin datos reales.

**Salida Analyze:** flujo proveedor→consumidor validado. 1 requisito, 1 task y 2 CT nuevos; SQL/SP=0, permisos=0, visuales=0. PO autorizó corrección/retest local en el alcance expresado. No reabre SPEC005. Gates de QA siguen cerrados hasta el preflight del candidato integrado.

## Revisión de la instrucción Q-018 — identidad QA existente

**Fecha/zona:** 2026-12-03 · America/Mexico_City. El PO ordena usar la misma identidad indicada en Secrets, con sus roles actuales y sin crear cuenta sustituta; se conserva para pruebas de pantallas futuras. Q-018 reemplaza la limitación original a chat-only/sin `FARO_ADMIN`. Permanecen no usar sesión personal, Google Login intacto, pruebas sólo hacia DEV, no tocar producción y usar datos sintéticos aislados en Chat68.

| Verificación | Resultado observado |
|---|---|
| Cuenta de `vladyhm@gmail.com` mostrada en la captura | Consulta read-only a DEV mostró `FARO_ADMIN` en ELFARO; no se inició sesión con esa identidad. |
| Login de la entrada QA de Secrets | POST al login existente por proxy local devolvió HTTP 401; no emitió token ni se invocó el chat. |
| Cotejo de identidad QA | Consulta parametrizada read-only por el identificador exacto de Secrets no encontró registro en `security.Users` ni membresía en ELFARO DEV. La identidad/credencial no se imprimió. |
| Datos de Chat68 | No se acreditó fuente QA aislada. Se prohíbe consultar el catálogo compartido `MarVirtualDb_Dev` con prompts Chat68. |

**Acción externa mínima:** custodio de identidad/DB debe asociar la identidad existente de Secrets a ELFARO en DEV mediante el flujo normal, conservando sus roles. No crear una segunda cuenta. Después, Developer repite login en DEV. Custodio de datos/API debe habilitar DB/fuente sintética aislada y comando Load/Reset/Verify. Tester ejecuta smoke consulta→reset→misma respuesta y sólo entonces los 68 casos. Preflight SQL pasó con SSMS abierto bajo permiso PO; no hubo DDL, DML, cambios de roles, API, `.env.dev` ni producción.

**Estado:** Q-018 resuelve la decisión de producto; preparación e integración pendientes de los dos custodios. Los 68 casos C siguen BLOCKED; no READY_FOR_QA, QA_PASSED ni cierre.

## Seguimiento tras corrección de la entrada Secrets QA — 2026-12-03

El PO corrigió la sección QA. Un nuevo login por `localhost:4200/api/auth/login` con `ApplicationCode=ELFARO` respondió HTTP 200. Una consulta parametrizada confirmó usuario activo, email activado, sales activation habilitada, no bloqueado/eliminado y rol ELFARO `FARO_ADMIN`; no se alteró ese rol. El refresh de la única sesión reciente se revocó por el SP existente. Evidencia `handoffs/006-portapapeles-visual-chat/evidence/COORD-ChatQA-login-corrected-20261203.md`. Esto reemplaza sólo el estado anterior de credencial incorrecta; no constituye prueba de Tester ni autoriza consultas sobre el catálogo compartido.

Consulta de permisos del principal DEV: `CREATE ANY DATABASE=0`, `ALTER ANY DATABASE=0`, `CREATE SCHEMA=1`, `CREATE TABLE=1` dentro de `MarVirtualDb_Dev`. Por tanto `marvirtual_dev` no puede provisionar por sí mismo el origen SQL aislado; el custodio SQL debe entregar la DB QA y el custodio API/DEV una instancia T042 conectada a ella, sin alterar `.env.dev`.

## Analyze — ajuste PO de T045/Chat68 a DEV compartido

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Motivo:** el PO corrigió el destino aprobado: «sí debe apuntar a la base de DEV compartida». Este addendum supersede la decisión de fuente aislada de los bloques históricos anteriores; no crea otra DB/API y conserva la identidad QA existente con sus roles actuales.

| ID | Categoría | Severidad | Artefactos | Hallazgo / resolución |
|---|---|---|---|---|
| A-SHARED-01 | Alcance/seguridad de datos | Alto, resuelto en SDD | FR-039/SC-022; Plan T045; Tasks T045–046; CT-53 | Se reemplazó la DB sintética aislada por filas fixture aditivas en `MarVirtualDb_Dev` detrás del API T042. El fixture usa IDs deterministas donde procede y claves naturales con prefijo reservado; no toca filas preexistentes, esquema, SP, roles, configuración ni producción. Loader detiene ante colisiones/desvíos y usa transacción. |
| A-SHARED-02 | Cobertura | Resuelto | SC-022 ↔ T045/T046 ↔ CT-51/53 | El recorrido consulta→Reset→consulta y posterior suite de 68 casos queda cubierto; CT-51 permanece PARTIAL hasta el smoke real. Tester usa alias sintéticos en sujetos personales y evidencia por metadatos/valores del fixture. |
| A-SHARED-03 | Riesgo residual de visualización | Aceptado por instrucción PO | Plan de ejecución; CT-006-27; Chat68 | Consultas amplias pueden presentar otras filas de la base DEV en el chat, que conserva su historial normalmente. Es una consecuencia del destino compartido solicitado; los resultados ajenos no se replican en reportes/evidencias. El smoke previo usa filtro exclusivo `SPEC006CHAT68QA_COMPANY` para devolver sólo apps sintéticas.

**Cobertura:** FR-039 y SC-022 tienen tareas/casos vinculados (T045–046; CT-51/53). Dependencia secuencial: T045 `Load/Reset/Verify` → smoke Tester → suite Chat68. No hay requisito sin tarea ni tarea huérfana en el delta. No se cambia contrato ni código del producto.

**Preflight observado:** `sqlcmd` confirmó con SSMS cerrado `MarVirtualDb_Dev`, principal `marvirtual_dev`, `CREATE ANY DATABASE=0`, `ALTER ANY DATABASE=0`, `CREATE TABLE=1` y DML en las tablas objetivo. La inspección fue sólo de metadatos/códigos de compañía/apps; no modificó filas. El primer borrador T-SQL pasó `PARSEONLY`; después se agregaron guardas estáticas y el parseo de la versión final queda pendiente porque SSMS se abrió. No se ha escrito dato alguno. La empresa HINEBA en `security.GeneralCompanies` observada tiene código `MarV01` y nombre `HINEBA Soluciones H y N`; el fixture sólo añadirá las relaciones de dos aplicaciones sintéticas a ese registro.

**Salida Analyze:** no hay conflicto restante entre SPEC, Plan, Tasks y test-plan. Implementación sigue `IN_DEVELOPMENT`; T045 y T046 aún no se declaran completos. `READY_FOR_QA=NO`, `QA_PASSED=NO`, SPEC abierto.

## Analyze — delta Q-019 / T047–T050 — 2026-12-03

**Prerrequisito:** `check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks` confirmó SPEC006 activa y artifacts `spec.md`, `plan.md` y `tasks.md`; `.specify/extensions.yml` no existe, no hay hooks before_analyze.

| ID | Categoría | Severidad | Ubicación | Hallazgo | Acción |
|---|---|---|---|---|---|
| A-Q019-01 | Cobertura | LOW | FR-040, SC-023; B-006-014 T047–T050; CT-006-55 | Contexto del clasificador, validación API, reintento semántico, copy de no coincidencia y prueba Angular→Foundry real están cubiertos por tareas/caso focalizado. | Sin gap documental; mantener T050 pendiente hasta Tester. |
| A-Q019-02 | Dependencia | MEDIUM | T050 / CT-006-55 | Los stubs verifican contrato, orden y límites, pero no comprueban corrección semántica del modelo remoto. | Criterio explícito de PASS exige Angular→API DEV→Foundry real con fixture reiniciable; todavía pendiente. |
| A-Q019-03 | Compatibilidad | LOW | FR-040, Plan Q-019, T048–T049 | La regla de una sola reconsulta podría leerse como límite global de llamadas SP e interferir con la búsqueda por tokens previamente probada. | Redacción acota la repetición al reintento semántico y conserva las subconsultas internas aprobadas por tokens. |

**Cobertura:** FR-040 y SC-023 trazan a T047–T050 y CT-006-55. **Constitución:** no hay cambios de SQL/SP, permisos, UI, persistencia, secretos, API paralela, ni producción. **Dictamen de consistencia:** no se detectan contradicciones críticas entre SPEC, Plan, Tasks y prueba; el único gate sustantivo restante es QA integrado real de Tester. Esto no cierra SPEC006.

## Re-Analyze — hallazgo integrado Q-019 / caso Chat68 60 — 2026-12-03

La ejecución de Tester sobre el candidato r3 detectó que «¿Qué dispositivos tiene registrados <alias QA>?» seguido de «Dispositivos» puede convertirse en `USER_DEVICE` sin filtro y devolver el catálogo global (97 elementos observados en DEV). Esto contradice el requisito de preservar filtros/contexto y el principio de no ampliar accesos. El sujeto del caso era sintético; las respuestas sólo se comparan mediante metadatos/hash saneados.

| ID | Categoría | Severidad | Ubicación | Hallazgo | Acción |
|---|---|---|---|---|---|
| A-Q019-04 | Seguridad/consistencia de filtro | HIGH | FR-040, SC-024, B-006-014 T051, CT-006-56 | La clasificación de un seguimiento no recibió el filtro estructurado previo y pudo degradarlo a listado general. | Enviar a Foundry sólo relación/dirección/filtros mínimos vigentes; validar la salida contra éstos; impedir SQL si perdió/amplió filtros. Retest sintético Angular→Foundry→DEV requerido. |
| A-Q019-05 | Regresión de contenido | MEDIUM | T050, matriz Chat68 r3 | 13/68 hashes de respuesta difieren del candidato previo; 55 permanecen idénticos. HTTP 200 no demuestra contenido correcto. | Cotejar cambios contra modelo e-R y datos fixture, priorizar casos 35, 42, 55, 60 y 66; registrar expected/observed por ID. |

**Dictamen:** Q-019 tuvo PASS focalizado en typo/reset/aclaración, pero la regresión global r3 es `PARTIAL/FAIL` por expansión del caso 60. T050 no está completada y CT-006-56 queda bloqueado hasta el fix/retest. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no cerrar SPEC006. No se detectó cambio SQL/SP, acceso de producción, permisos o filas reales dentro de la evidencia.

## Analyze — delta Q-020 / agente Responses `faro-control-accesos` v4 — 2026-12-03

**Actualización de mecanismo de routing por instrucción PO:** endpoint directo Responses + `x-agent-version-override: 4` sustituye la ruta compartida y body `agent_reference` de las filas siguientes. Plan/Tasks/SPEC incluyen la prevalencia. T052 cuenta con utilidad independiente sin API/SQL/SSH, lista para ejecución manual en Mac; su build y sintaxis PASS no acreditan identidad ni agente real. T052 conserva BLOCKED hasta JSON real; T053–T056 dependen de PASS. No requiere nueva aprobación para ejecutar la utilidad solicitada. Conserva resto del dictamen.

**Precondiciones de análisis:** `check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks` confirmó `FEATURE_DIR=specs/006-portapapeles-visual-chat` y `spec.md`, `plan.md`, `tasks.md`; `.specify/extensions.yml` no existe, por tanto no hay hooks before/after Analyze. Skill `speckit-analyze` aplicada como revisión no mutante. Q-020 procede de instrucción expresa del PO que autoriza API compartida y destino mantarraya-dev, sin aprobar otros destinos.

| ID | Categoría | Severidad | Ubicación | Hallazgo / resolución |
|---|---|---|---|---|
| A-Q020-01 | Bloqueo de preflight | HIGH | T052, CT-006-57, CURRENT_TASK | Es obligatorio probar desde el contenedor activo antes de editar el flujo. SSH a `192.168.3.182` terminó exit 255 `Permission denied`; el wrapper vigente no expone ejecución de comandos dentro del contenedor. Se detiene sólo el trabajo dependiente del preflight; se registra restauración de la llave autorizada y comando de diagnóstico restringido a una llamada sintética. Evidencia `evidence/DEV-Q020-agent-preflight-20261203.md`. |
| A-Q020-02 | Precedencia/inconsistencia heredada | HIGH | Q-019/FR-040/SC-023, Q-020/FR-041, Plan Q-019/Q-020, CT-006-55/57 | El fallback previo activaba Foundry cuando una consulta válida devolvía cero filas. Q-020 lo sustituye expresamente: intención determinista válida, cero filas incluidas, conserva respuesta y cero llamadas al agente; sólo intención no catalogable lo invoca. Se añadieron cláusulas de prevalencia a SPEC, Plan y test-plan; la matriz CT-57 trae la regla vigente. |
| A-Q020-03 | Identidad/RBAC | HIGH | FR-047, Plan, T052, CT-57 | El caller debe usar la identidad app Entra que ya existe en runtime; no model key ni credencial personal. Para direct agent endpoint el mínimo documentado por Microsoft es `Foundry Agent Consumer` al scope individual del agente con `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`. Asignación actual no verificada, no se cambiará RBAC. Si hay 403, resolver con custodio Entra/Foundry. |
| A-Q020-04 | Contrato / rechazo seguro | HIGH | FR-043–046, T053–054, CT-57 | Acción enum, reformulación acotada y mensaje plano deben validarse como datos no confiables. Se cubren rechazo de formato, no segunda llamada, no SP antes de autorización y no paso directo al modelo. El message copy debe reutilizar el error controlado del API cuando el proveedor falle; nunca mostrar respuesta cruda/error sensible. |
| A-Q020-05 | Testabilidad de agente inmutable | MEDIUM | SC-026, T054/T056, CT-57 | La v4 externa no debe modificarse para forzar errores/formato inválido. Tests con transporte falso prueban la rama de fallo de la implementación pero no equivalen a integración real DEV; si no se puede provocar esa salida de forma segura con agente v4, Tester la deja BLOCKED, sin reportar PASS integrado. La reformulación real exitosa y mensajes reales requieren Angular→API DEV→Foundry. |
| A-Q020-06 | Versionado de contrato | MEDIUM | FR-041/047, Plan Q-020, T052/T053 | Responses admite `agent_reference.version`; se fija el agent name, type y versión 4 explícitamente en body. T052 también determina que el recurso sea direct agent endpoint, no Agent Application; si el recurso difiere, se detiene sin modificar Azure ni el protocolo. |
| A-Q020-07 | Reversión DEV | LOW | T055 | Se requiere procedimiento manual con tag de imagen anterior e identidad del servicio compose. El runbook evidencia retención de imagen `prev-*`, pero el wrapper local no expone acción manual rollback; Development debe documentar los comandos operativos recuperables del custodio, no añadir una ruta de fallback semántico. |

**Cobertura FR/SC → tareas:** FR-041 → T053/T054/T056; FR-042 → T053/T054; FR-043–045 → T054/T056; FR-046 → T054/T056; FR-047 → T053/T055. SC-025 → T052/T055; SC-026 → T054/T056; SC-027 → T054/T056; SC-028 → T053/T054. No hay requisito Q-020 sin tarea ni task huérfana. Secuencia proveedor→consumidor sin ciclo: T052 preflight → T053 integración → T054 verificación de contrato/regresión → T055 paquete/smoke DEV → T056 QA independiente. El destino, datos, identidad, evidencia y ejecutor están definidos en cada caso.

**Alineación con Constitution:** L3; código sólo en API compartida oficial `D:\Proyectos\API_dev`; no UI/login, SQL/SP, Azure/Foundry, secretos, producción, API paralela, commit/push o cierre. Mantarraya conserva autorización/SP. Tester separa mocks de integración. Documentación de rollback manual queda en T055.

**Dictamen Analyze:** el delta está suficientemente definido y aprobado por el PO para pasar a Development **sólo en T052**. No hay `READY_FOR_DEV` del código ni cambio API hasta demostrar el preflight real; T053–T056 dependen de esa puerta. No se declara SPEC listo, `READY_FOR_QA` ni QA. El único bloqueante actual del inicio de código es acceso al comando restringido de ejecución dentro del contenedor y autorización SSH; el permiso exacto para Entra sólo será adicional si el diagnóstico regresa 403. Mantener `QA_PASSED=NO`, `READY_TO_CLOSE=NO` y SPEC abierto.

## Analyze — delta Q-021, catálogos generales deterministas — 2026-12-03

**Clasificación:** L3. Se amplía el catálogo SQL consultable y el parser determinista de una API que entrega datos de acceso; se requiere autorización de servidor, integridad del modelo e-R, fixture aislada y QA independiente.

**Consistencia:** FR-048/049 definen un diccionario único y patrones comunes; FR-050/052 requieren listado propio autorizado y cero llamadas Foundry; FR-051 conserva la orientación de relaciones y seguimientos ya aprobados. FR-053 declara el destino API oficial, SQL DEV compartido, SP aditivo, fixture y límites. SC-029–032 tienen cobertura en T057–T061 y la matriz automatizada CT-Q021. La consulta general de compañías no debe depender de `CompanyApplications`; el dato verificado `MarV02` activa con cero asociaciones da una regresión concreta. La app huérfana sintética verifica el mismo principio para aplicaciones.

**Dependencias sin ciclo:** T057 fija proyección/eligibilidad/contrato → T058 produce SP y fixture → T059 integra y prueba API → T060 empaqueta/despliega/smokea → T061 instala y verifica Angular. Las pruebas puras del parser pueden desarrollarse en paralelo a T058. Tester no inicia integración hasta que Development deje candidato, fixture y comando accesibles desde su propio entorno.

**Riesgos/controles:** (1) una asociación accidental convertiría un global en parcial: consultas por entidad sin joins de asociación y pruebas huérfanas; (2) precedencia de follow-up podría filtrar un plural global o borrar contexto: global explícito antes del fallback genérico y seguimiento aprobado contextualizado conserva relación; (3) alias corto parcial o «permisos» podría abrir una relación equivocada: boundaries y negativos; (4) proyección sin ID impediría la selección existente: contrato con IDs reales tipados y prueba de selección; (5) errores de SP podrían expandir autorización: reusar guard, parámetros enum, no grants, operador no autorizado con cero filas; (6) regresiones fuera de Faro: no alterar `Chat_ExploreAccess`, regresión SPEC005/004.

**SQL preflight:** `evidence/Q021-SQL-preflight-TPRefacciones.txt` confirma `MarVirtualDb_Dev`, `marvirtual_dev`, `CREATE PROCEDURE=1`, `ALTER MARVIRTUAL schema=1`, `EXECUTE Chat authorization=1`; el script sólo consultó. Preflight se repite para escritura inmediatamente antes de migración y se registra aparte, conforme a `handoffs/WORKFLOW.md`.

**Dictamen Analyze:** SDD Q-021 listo para Development en T057/T058/T059 dentro del alcance Q-021 autorizado. T057 resuelve nombres/PK exactos leyendo el schema antes de migrar. `READY_FOR_QA=NO`; T060/T061 no acreditados. No se cambia estado general Q-020 ni se cierra SPEC006; T055/T056 previos y QA siguen abiertos.
