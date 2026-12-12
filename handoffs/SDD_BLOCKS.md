# Proceso SDD optimizado por bloques — MarVirtualFaro v3.0

Este documento adapta el modelo de agrupación funcional, handoffs y métricas de los agentes de HINEBA al proyecto MarVirtualFaro. Se aplica a SPEC nuevas o expresamente reabiertas y al trabajo futuro aprobado; no cambia estados, aprobaciones ni evidencias existentes. `handoffs/WORKFLOW.md` es la norma operativa de estados y autorizaciones y prevalece si hubiera discrepancia. Constitution y decisiones aprobadas del Product Owner prevalecen sobre ambos.

## Precedencia documental

1. Instrucciones de sistema/desarrollador de la plataforma y permisos efectivos; ningún archivo local puede anularlas.
2. Constitution vigente.
3. SPEC, Plan y Tasks aprobados por el Product Owner.
4. `AGENTS.md` y `handoffs/WORKFLOW.md` para gobierno local; este documento detalla el trabajo por bloques.
5. Skills MarVirtualFaro y referencias, que operacionalizan los niveles anteriores y no pueden contradecirlos.
6. Evidencia/handoffs, que registran el trabajo y no amplían alcance ni autorización.

La configuración genérica de Spec-Kit no sustituye el flujo local. El proceso MarVirtualFaro es Specify → Clarify → Plan → Tasks → Analyze → aprobación del Product Owner → Implement → QA → recomendación de cierre → autorización expresa de cierre. Las personalizaciones de MarVirtualFaro documentan cómo cumplirlo; no modificar comandos, plantillas o skills oficiales de Spec-Kit.

## Niveles adaptativos y Handoff Mínimo Suficiente

La Constitution define los niveles; esta sección los operacionaliza. Toda SPEC
nueva o expresamente reabierta registra nivel y justificación antes de Clarify,
Plan, Tasks y Analyze. En duda se usa L3 y un riesgo/dependencia nuevo obliga a
reclasificar. SPEC cerradas conservan su evidencia y no se reclasifican de forma
retrospectiva.

| Nivel | Uso | Salida de Development | Revisión independiente |
|---|---|---|---|
| L1 | Cambio localizado, reversible y bajo riesgo sin áreas excluidas por Constitution | `DEV_VERIFIED` con autoverificación y evidencia por criterio | No aplica; no usa `READY_FOR_QA`, `QA_PASSED` ni `TEST_REPORT`. |
| L2 | Funcionalidad o integración delimitada | `READY_FOR_QA` con preflight/smoke proporcionales | Tester focalizado; `QA_PASSED` salvo excepción expresa del PO. |
| L3 | Seguridad, datos sensibles, transacciones, migración compleja, arquitectura o difícil reversión | `READY_FOR_QA` con SDD, riesgos y puertas completos | Tester independiente con cobertura proporcional al riesgo. Sólo el PO puede ordenar cierre por excepción con QA incompleta; la excepción preserva resultados y riesgos, sin convertirlos en PASS. |

El **Handoff Mínimo Suficiente (HMS)** contiene exclusivamente: SPEC, nivel,
origen, destino, estado, referencias recuperables a archivos modificados,
criterios, evidencia y bloqueos. Se usan rutas relativas o IDs; no se copian
SPEC, Plan, Tasks, reportes ni historial. HMS conserva autorizaciones,
snapshots y limitaciones reales, pero escribirlo no despierta chats ni acredita
envío/acuse.

En L2, Development puede transferir directamente a Tester sólo con autorización
específica del PO para ese modo, alcance aprobado, `READY_FOR_QA`, DEV_REPORT y
criterios localizables, ausencia de bloqueo material, chat identificado (por
defecto el vigente) y acuse explícito en ese hilo. Coordinator conserva la
autoridad y recibe el dictamen. L3 usa los
handoffs completos que exija su riesgo; L1 no inicia Tester. Ninguna variante
autoriza acciones fuera de alcance.

### Chat compartido por defecto

Coordinator, Development y Tester trabajan por defecto dentro del mismo chat de
Codex para que los tres roles conserven el contexto de la SPEC, sus decisiones y
evidencia. Coordinator marca explícitamente el cambio de responsable y entrega
el HMS en la conversación vigente; no debe abrir un chat separado sólo para QA.
El Tester mantiene independencia funcional: ejecuta sus propias pruebas,
registra productor y evidencia, y no reporta como propias las verificaciones de
Development. El contexto común no convierte pruebas DEV en QA ni obliga a
repetirlas.

Un chat separado sólo se usa por solicitud del Product Owner o por una
limitación técnica que impida seguir en el mismo. Coordinator documenta el
motivo y las referencias HMS, verifica el acuse y no presume que el chat nuevo
hereda el contexto automáticamente.

### Plan de pruebas y Matriz Ejecutiva por Bloque

Después de Tasks, Coordinator genera/actualiza `tests/test-plan.md` antes de
Analyze. En **L1**, el plan documenta criterios, autoverificación Development,
evidencia por criterio y el resultado `DEV_VERIFIED`; no atribuye ejecución a
Tester ni exige catálogo QA o `TEST_REPORT`. En **L2/L3**, conserva casos de
prueba estables, Matriz Ejecutiva por Bloque, responsabilidad Tester y estados
QA permitidos. La matriz indica productor de evidencia, evidencia revisada y
ejecución propia; una evidencia DEV reutilizada no se presenta como prueba
Tester. Tester focaliza por riesgo y justifica toda repetición; cada retest se
limita al defecto y regresiones relacionadas.

### Escenarios documentales de verificación adaptativa

| Escenario | Resultado requerido |
|---|---|
| L1: corrección localizada y reversible sin áreas excluidas | Coordinator registra L1; Development aporta evidencia por criterio y puede quedar `DEV_VERIFIED`; no se crea TEST_REPORT ni se invoca Tester. |
| L2: integración delimitada con handoff directo autorizado | Development llega a `READY_FOR_QA`; sólo con autorización específica del PO, HMS completo, chat identificado y acuse verificable puede transferir a Tester, que emite QA focalizada. |
| L3: cambio de alto riesgo | Coordinator exige SDD completo, riesgos, puertas v3.0 y handoff proporcional; Development entrega preflight/smoke y Tester realiza QA independiente. |

## Bloque funcional

Cada `tasks.md` agrupa las tareas técnicas existentes o nuevas bajo un bloque verificable. No renumerar ni cambiar IDs de tareas aprobadas. ID nuevo: `B-{SPEC}-001`, secuencial y único dentro de la SPEC.

Campos requeridos por bloque:

- **ID y resultado funcional:** resultado visible/persistido completo que se entrega.
- **Objetivo y alcance:** requisitos y módulos incluidos; exclusiones y entorno/destino.
- **Tasks técnicas:** IDs de `tasks.md`; subtareas solo cuando expresen dependencias reales.
- **Dependencias:** bloques, decisiones, datos y entornos previos.
- **Aceptación:** criterios de SPEC y casos positivos, negativos y límites verificables.
- **Riesgo:** funcional, técnico, seguridad, integridad de datos y mitigaciones.
- **Evidencia:** builds/pruebas/consultas autorizadas, dueño de cada evidencia y ruta.
- **Terminación:** condiciones de entrega Development y aceptación QA; requisitos pendientes no se marcan satisfechos.

Cinco a ocho bloques es una guía para SPEC medianas, no una cuota. Un bloque puede agrupar pruebas/documentación con la funcionalidad a la que pertenecen. No crear tareas por archivo/método ni una nueva tarea SDD por cada defecto. Defectos se registran en el registro del bloque y sus correcciones quedan vinculadas a las tareas aprobadas; si no caben en el alcance, el Coordinator solicita decisión y actualiza SDD antes de continuar.

La trazabilidad es requisito → bloque → tasks → implementación/DEV → caso QA → evidencia. Reabrir planificación/Tasks solo por cambio material de alcance, arquitectura, contrato o dependencias aprobadas; nunca por defecto de implementación dentro del alcance.

## Puertas de preparación: dependencias y decisiones funcionales

Esta sección es la fuente canónica para las tres puertas SDD v3.0. Se aplica a SPEC nuevas o reabiertas; no modifica retrospectivamente SPEC cerradas. El Coordinator la completa al finalizar `$speckit-tasks` y antes de concluir `$speckit-analyze`. Las tablas pueden vivir dentro del apartado de bloques de `tasks.md` o en el artefacto SDD vigente que las referencie; no se crea un documento duplicado sólo para ellas.

### Dependencias entre bloques

Por cada bloque, registrar una fila compacta:

| Bloque | Depende de | Proveedor | Condición de inicio | Estado |
|---|---|---|---|---|

El Coordinator construye y revisa un grafo dirigido **proveedor → consumidor**. Debe identificar contratos, interfaces, datos, fixtures y pruebas que dependan de otro bloque, incluidas dependencias externas. Antes de `READY_FOR_DEV`, el grafo no puede contener ciclos; cada dependencia debe tener proveedor, contrato/mock/fixture autorizado o condición verificable; el orden de implementación debe respetar el grafo; y el bloque debe ser verificable por Development y entregable a QA en el punto declarado.

Un ciclo o dependencia material sin proveedor verificable bloquea la preparación para Development. El Coordinator reorganiza bloques, contratos o componentes y actualiza las dependencias en los artefactos SDD aplicables; si ello cambia alcance funcional, contrato aprobado o destino, solicita decisión del Product Owner antes de actualizarlo. No se inventan dependencias ni se inicia Development con un bloqueo conocido oculto.

Para bloques que modifican la API unificada, incluir como proveedores y
condiciones de salida: comparación entre `D:\Proyectos\API_dev` y la referencia
activa de Mac traída a carpeta separada; mapeo validado al paquete Docker;
regresiones HINEBA/Faro; candidato `Preparar`; y `Enviar` sólo si el bloque
aprobado autoriza desplegar. El handoff Development→QA identifica el commit o
SHA-256 y el paquete, si aplica, con la evidencia de entrega disponible. Para
ejecutar QA se usa la [ruta estándar Web en DEV](WORKFLOW.md#ruta-estándar-de-desarrollo-y-qa-web-en-dev)
sin pedir acceso a Docker, inspección ni recibo de imagen. Registrar lo observado
en DEV y atribuirlo a la candidata exacta solo cuando la evidencia de entrega
lo acredite. Sin verificación funcional no se acepta integración ni se
recomienda cierre por el solo hecho de compilar.

### Decisiones funcionales materiales

Clarify identifica las decisiones; Plan las concreta y Analyze confirma que están cerradas para cada bloque. Por cada escenario relevante, mantener esta matriz compacta:

| ID | Bloque | Escenario | Regla aprobada | Criterio de aceptación | Estado |
|---|---|---|---|---|---|

Los únicos estados son `RESUELTA`, `PENDIENTE` y `NO_APLICA`. La matriz cubre, cuando aplique, regla de negocio, rutas normal/negativa/límite, resultado de persistencia, actualización/preservación, criterio verificable y una decisión pendiente que pueda cambiar el comportamiento.

Una decisión `PENDIENTE` sobre resultados comerciales, datos persistidos, contratos, seguridad o criterios de aceptación impide `READY_FOR_DEV`. El Coordinator presenta al Product Owner alternativas y consecuencias concisas; no inventa una regla. Una duda menor sin impacto en comportamiento ni prueba puede documentarse sin bloquear. Analyze no permite declarar el bloque listo si la matriz contradice SPEC, Plan o Tasks.

## Handoffs y ciclo por bloque

SPEC, Plan y Tasks aprobados autorizan automáticamente el trabajo, correcciones, regresiones, retests y QA definidos en sus bloques, únicamente dentro de alcance, destino, límites y vigencia documentados. No se pide autorización nueva por ID de ejecución. Si la aprobación declara un periodo, se respeta; si no fija vencimiento, es vigente hasta revocación, cierre o cambio de alcance. Registrar referencia de aprobación en `CURRENT_TASK.md`.

La preparación rutinaria de datos sintéticos es tarea del equipo, no del PO. Developer o Tester puede crear y reponer sus propios datos de prueba en el entorno aprobado sin autorización por registro, y documenta referencia, propósito y reposición o limpieza en el handoff o en su reporte. Aplicar los límites de [Autorización](WORKFLOW.md#autorización); no ampliar el alcance del caso ni reutilizar datos reales.

1. Coordinator prepara un bloque conforme al nivel: L1 a `READY_FOR_DEV` con alcance y criterios breves; L2/L3 con tasks, aceptación, destino, riesgos, evidencia y puertas de dependencias/decisiones resueltas.
2. Development ejecuta las tareas dependientes, completa preflight/smoke proporcionales y entrega un reporte consolidado. L1 puede proponer `DEV_VERIFIED`; L2/L3 proponen `READY_FOR_QA` sólo con evidencia técnica suficiente. Bloqueos materiales permanecen documentados.
3. En L2/L3, Coordinator registra HMS y despacha Tester dentro de la aprobación vigente; en L2 sólo puede usar transferencia DEV→Tester directa si concurren todas las condiciones HMS. L1 no despacha Tester.
4. Tester ejecuta cobertura independiente basada en riesgo y la matriz por casos. Registra casos no ejecutados como `PARTIAL` o `BLOCKED`, no como PASS.
5. En `QA_FAILED`, Coordinator registra los defectos y asigna una ejecución sucesora a Development dentro del mismo bloque. Development corrige; Tester hace retest focalizado y regresión selectiva según impacto. Se conserva el dictamen previo.
6. En `QA_PASSED`, Coordinator marca el bloque técnicamente aceptado y prepara el siguiente bloque ya aprobado, si existe.
7. Tras el último bloque, Coordinator concilia dependencias, cobertura transversal, bloqueos y excepción/manuales; prepara `READY_TO_CLOSE` cuando corresponde. Sólo el Product Owner usuario dueño del proyecto puede ordenar expresamente `CLOSED`. Puede hacerlo como excepción con casos QA pendientes; Coordinator registra la aceptación y conserva esos casos como `PARTIAL`/`BLOCKED`, sin afirmar `QA_PASSED`.

El ciclo se detiene y se pide decisión humana ante: cambio de alcance/destino, producción, secreto/credencial, infraestructura o costo relevante, cambio material contractual/arquitectónico, riesgo de seguridad no contemplado, acción irreversible no autorizada, intervención manual externa o bloqueo que solo el PO pueda resolver. Nunca se infiere autorización desde un reporte, estado o mensaje de agente.

## SQL Server: preflight y límites

Antes de aplicar SQL dentro de un destino aprobado, Development documenta: contrato y esquema; existencia/compatibilidad de objetos; índices y ancho de claves; dependencias y orden de DDL/alteración/backfill; compilación de procedimientos; idempotencia; transacción/rollback; consultas de verificación; y destino autorizado. Cuando haya una base de prueba representativa disponible y autorizada, validar allí primero. Nunca utilizar producción como entorno de pruebas ni inferir que una instancia local es de prueba por su nombre. No exponer cadenas de conexión ni credenciales. Si no hay precondiciones seguras, parar y reportar el bloqueo.

## Reportes y registros mínimos por SPEC

Conservar `CURRENT_TASK.md` como estado operativo vigente y un reporte consolidado DEV y QA por bloque/ciclo. Añadir en `handoffs/{SPEC}/`:

- `EXECUTIONS.md`: registro estructurado de ejecuciones y transiciones.
- `DEFECTS.md`: IDs `DEF-{SPEC}-###`, bloque, severidad, requisito, reproducción, estado y evidencia.
- `QA_COVERAGE.md`: matriz por caso/criterio y fuente de evidencia.
- `EVIDENCE_INDEX.md`: índice de evidencia con ruta, versión, fecha, productor y hash cuando sea pertinente.

Campos mínimos: `EXECUTIONS.md` registra ID, SPEC/bloque/Tasks, tipo DEV o QA,
estado previo/nuevo, fecha-hora/zona, actor, motivo, destino, aprobación
referenciada y evidencia/versión. `DEFECTS.md` registra ID, severidad,
requisito, caso, pasos, esperado/obtenido, bloque, estado, corrección/retest y
evidencia. `QA_COVERAGE.md` registra los campos de caso definidos arriba y
permite filtrar por requisito, bloque, estado y fuente. `EVIDENCE_INDEX.md`
registra ID, ruta, versión/hash si aplica, fecha, productor, caso/requisito y
sensibilidad/redacción. No repetir en registros información sensible.

Formato de ejecución/transición: ID, bloque, tarea, estado anterior/nuevo, fecha-hora con zona, responsable, ejecución DEV/QA, motivo, entrega/evidencia, destino si corresponde y referencia a autorización aprobada. Historial append-only: antes de actualizar los reportes vigentes, conservar snapshot completo con ID/versionado sin sobrescribir ni borrar archivos históricos. Nombre canónico de snapshot: `{ARTEFACTO}-v{NNN}.md` dentro de carpeta del bloque o ejecución; registrar versión previa/nueva. `CURRENT_TASK.md` referencia el último evento y snapshot.

La cobertura registra cada caso con ID, requisito, resultado (`PASS`, `FAIL`, `PARTIAL`, `BLOCKED`), ejecutado por/fuente (`TESTER`, `DEVELOPMENT`, `PO_MANUAL`), fecha/zona, evidencia y limitaciones. En L1, el plan registra criterios/autoverificación y `DEV_VERIFIED`, sin atribuirlos a Tester ni crear TEST_REPORT. `PO_MANUAL` es confirmación o evidencia del PO, nunca PASS independiente del Tester. Casos no aplicables deben incluir razón de alcance.

Reportes concisos: resumen, tasks/criterios cubiertos, cambios o pruebas ejecutadas con resultado real, defectos/bloqueos, índice de evidencia y siguiente paso. El historial conserva reportes previos y resultados por caso; no hace falta copiar narrativa completa de cada subtarea al reporte vigente.

### Preflight técnico y smoke de integración (salida Development)

#### Puerta de fidelidad visual para toda implementación o modificación

Aplica a cualquier cambio de interfaz, incluidas correcciones y cambios de
comportamiento que no soliciten rediseño. Se hereda de Constitution y se
verifica junto con las puertas del bloque:

- **Coordinator:** antes de `READY_FOR_DEV`, registra la captura aprobada y el
  archivo/clase/token/variante exactos por elemento afectado. Declara «sin
  cambio visual» o enlaza la aprobación específica del PO con elemento y cambio.
  No despacha referencias pendientes; bloquea sólo las piezas dependientes.
- **Development:** antes de `DEV_VERIFIED`/`READY_FOR_QA`, compara referencia e
  implementación en escritorio y móvil con navegador, ventana y estado iguales.
  Adjunta recortes del elemento afectado, conserva la referencia y registra
  color esperado/observado desde `Computed → color` y `::placeholder`,
  tipografía y variantes de botones/íconos. Una diferencia no autorizada es
  `FAIL` y se corrige antes de PASS.
- **Tester L2/L3:** repite esa comprobación independientemente. Diferencia no
  autorizada es `FAIL`; falta de comparación/evidencia es `BLOCKED`, nunca
  `PASS`. **L1:** Development aporta la misma evidencia sin invocar Tester.
- No se muestran pantallas demo completas ni se sustituyen piezas por otras
  parecidas. Si una variante exacta falta o es ambigua, el PO ve sólo la pieza y
  las alternativas disponibles en PreClinic Angular. La aprobación queda
  limitada a esa pieza.

#### Matriz ejecutable y preparación de Tester

Las puertas y los requisitos de preparación se rigen por [Preparación verificable antes de QA](WORKFLOW.md#preparación-verificable-antes-de-qa). El detalle que sigue define el smoke técnico del bloque, sin sustituir la verificación independiente de Tester.

Antes de proponer `READY_FOR_QA`, Development ejecuta y registra las verificaciones aplicables al alcance y riesgo del bloque: build, pruebas unitarias e integración disponibles, dependencias técnicas, compatibilidad entre modelos/DTO y contratos, configuración y conectividad del destino autorizado, idempotencia/rollback, aislamiento de fixtures y ausencia de defectos críticos conocidos.

Para bloques SQL Server, verificar además: objetos y firmas requeridos; tipos, tamaños, precisión, nulabilidad y aliases; versión de contrato; índices, claves y restricciones; compatibilidad y orden de scripts/migraciones/ALTER/backfill; compilación de procedimientos; transacción, rollback e idempotencia. Los fixtures SQL que compartan datos mutables no se ejecutan en paralelo salvo una prueba explícita de concurrencia.

Development ejecuta un smoke mínimo del recorrido real afectado: por ejemplo `Angular → API Marvirtual → repositorio → SP → SQL Server DEV → respuesta → UI`, o el tramo aprobado del backend. Comprueba parámetros/versión, autorización de servidor, modelos/DTO, aliases de lectura, resultado de lectura/escritura, estados, timeout, error básico, integridad y limpieza del fixture cuando aplique. Usa datos sintéticos, aislados y reversibles cuando sea posible; nunca producción ni datos comerciales reales para efectos destructivos.

Si un smoke crítico no es viable, Development realiza la máxima validación segura posible y documenta exactamente la integración faltante. Un `FAIL` o `BLOCKED` crítico impide el handoff normal a QA: el bloque queda `BLOCKED` y se escala su causa. `NA` exige justificación. El reporte DEV vigente incorpora la tabla compacta siguiente, no un reporte paralelo:

| Verificación | Resultado | Evidencia |
|---|---|---|
| Build | PASS / FAIL / NA / BLOCKED | Referencia |
| Unit tests | PASS / FAIL / NA / BLOCKED | Referencia |
| Integration tests | PASS / FAIL / NA / BLOCKED | Referencia |
| SQL contract | PASS / FAIL / NA / BLOCKED | Referencia |
| Smoke test | PASS / FAIL / NA / BLOCKED | Referencia |
| Fixture/rollback | PASS / FAIL / NA / BLOCKED | Referencia |

Tester conserva independencia: esta puerta acredita preparación técnica, no resultado QA ni aceptación funcional.

### Validación documental de las puertas v3.0

Antes de usar el modelo en una SPEC nueva, Coordinator documenta que las reglas producen estos resultados, sin alterar estado ni ejecutar producto:

| Escenario | Resultado requerido |
|---|---|
| Dos bloques dependen entre sí | Se detecta ciclo y no hay `READY_FOR_DEV` hasta reorganizar proveedor/consumidor. |
| Precio activo sin regla de sustitución | Se registra `PENDIENTE`, se solicita decisión al PO y no se inventa comportamiento. |
| UI espera alias distinto al SQL | Preflight/smoke detecta incompatibilidad antes de `READY_FOR_QA`. |
| SQL autorizado no disponible | Development registra `BLOCKED`; no declara smoke PASS ni entrega normal a QA. |
| Bloque sin dependencias ni decisiones abiertas, con preflight completo | Puede seguir el flujo normal a `READY_FOR_QA`. |

## Métricas por SPEC y bloque

Registrar conteos de bloques, tasks técnicas, ejecuciones DEV/QA, defectos por severidad/estado, retests, handoffs, bloqueos, intervenciones PO y casos QA cubiertos/pendientes. Medir tiempo activo solo si la ejecución registra inicio/fin de trabajo real por rol; indicar instrumento y precisión. No calcular tiempo activo ni administrativo a partir de marcas horarias de autorizaciones, transiciones o reportes. El baseline se construye únicamente con evidencia real de MarVirtualFaro; un periodo sin medición se registra `NO MEDIBLE`.

Resumen mínimo al cierre de cada bloque/SPEC: `bloques total/aceptados`,
`Tasks técnicas`, `DEV`, `QA`, `defectos abiertos/cerrados`, `retests`,
`handoffs`, `bloqueos`, `intervenciones PO`, `casos QA PASS/FAIL/PARTIAL/
BLOCKED/no ejecutados`, `tiempo activo por rol (o NO MEDIBLE)` y referencia a
fuentes. Al comparar SPEC del proyecto, incluir definición y límites de
cómputo; no tratar conteos o marcas históricas como tiempo efectivo.

Reglas de conteo: una ejecución DEV/QA es un ID emitido, incluso si queda
bloqueada; retest es un nuevo QA que valida una corrección; handoff es una
transferencia de rol registrada con emisor/destinatario y acuse o estado
pendiente; intervención PO es una decisión/acción material única, no cada
mensaje o copia del mismo registro. Mostrar conteos reportados y deduplicación
explicada cuando los archivos históricos tengan discrepancias.

## Ejemplo de bloque (esquemático)

### `B-{SPEC}-001` — Administrar una asignación de acceso delimitada

- Objetivo: entregar una operación de acceso según las reglas aprobadas para una aplicación seleccionada.
- Alcance: requisitos, módulos Angular/API y objetos SQL declarados en el Plan; destino DEV aprobado. Excluye despliegue productivo.
- Tasks técnicas: T001 contratos; T002 procedimiento idempotente; T003 integración de servicio; T004 recuperación/observabilidad.
- Dependencias: contrato autenticado aprobado, objetos SQL disponibles y fixture de prueba aislado.
- Aceptación: la operación afecta sólo la aplicación autorizada, rechaza asignaciones entre aplicaciones y conserva integridad; el reintento respeta el contrato.
- Riesgo: integridad y duplicación (alto); transacción, preflight, rollback y fixture saneado como controles.
- Evidencia: build/test automatizado DEV; reportes de queries y ejecución QA independientes; índice de evidencias.
- Terminación: tareas técnicas verificadas, casos aplicables PASS o excepciones aprobadas claramente identificadas; ningún defecto crítico abierto.

Ejemplo solo documental; no crea alcance, aprobación ni tareas de una SPEC real.

## Simulación documental del ciclo

- **PASS:** `READY_FOR_DEV → IN_DEVELOPMENT → READY_FOR_QA → IN_QA → QA_PASSED`. Coordinator registra aceptación del bloque; despacha siguiente bloque autorizado o prepara `READY_TO_CLOSE`; ningún paso cierra la SPEC sin autorización explícita del PO.
- **FAIL y retest:** Tester registra `DEF-{SPEC}-001` y `QA_FAILED`; Coordinator asigna corrección cubierta en el bloque; DEV deja la corrección y evidencia en `READY_FOR_QA`; QA realiza retest y regresión selectiva. El FAIL previo permanece. Si no se resuelve, el bloque queda abierto/`PARTIAL` o bloqueado; no se avanza como aceptado.
- **Cambio de alcance:** se detiene el bloque y se conserva el último estado comprobable. Coordinator solicita decisión del PO; si se aprueba, actualiza Specify/Clarify/Plan/Tasks/Analyze según impacto y vuelve a pedir aprobación antes de ejecutar trabajo añadido. No se amplía el permiso por continuidad.

## Capacidad real de coordinación

Los archivos y reportes pueden preparar handoffs y registrar transferencias verificables. No se afirma que Codex despachó, recibió o reanudó otro agente/chat sin evidencia de la herramienta y del acuse correspondiente. Las instrucciones de este proceso no configuran watchers, triggers ni agentes autónomos persistentes. Si la plataforma no proporciona esa coordinación real autorizada, Coordinator presenta la transferencia como pendiente/manual o asistida; los mensajes externos a chats requieren la autorización humana aplicable. La automatización documental no implica ejecución automática de código ni SQL.
## Validación de testabilidad y preflight (obligatoria)

Aplicar la [regla de la Constitution](../.specify/memory/constitution.md#puerta-transversal-de-pruebas-ejecutables-y-preflight-independiente) mediante [Preparación verificable antes de QA](WORKFLOW.md#preparación-verificable-antes-de-qa). La plantilla local de Analyze comprueba consistencia documental; no reemplaza la matriz de ejecución ni el estado operativo.

Aplicar también [Diagnóstico en DEV y continuidad por caso](WORKFLOW.md#diagnóstico-en-dev-y-continuidad-por-caso):
acreditar la recuperación de la evidencia mínima antes de activar un diagnóstico
temporal en DEV y separar los casos bloqueados de los independientes, sin cambiar
la puerta formal ni los criterios obligatorios.

### Piloto de suite autónoma de chat

Para SPEC 005, aplicar la puerta de [suite funcional autónoma](WORKFLOW.md#suite-funcional-autónoma-para-pruebas-de-chat).
En la matriz, identificar la capa y el comando de cada caso. Separar la prueba
del componente Angular con respuestas controladas, el backend con SQL aislado
y el login real con Google. Registrar la preparación, ejecución técnica y
repetición independiente como evidencias diferentes.
