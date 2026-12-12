# MarVirtualFaro — Flujo SDD y handoffs

Este es el workflow operativo local para Coordinator, Development y Tester. El detalle de bloques, registros y métricas está en [`SDD_BLOCKS.md`](SDD_BLOCKS.md). `handoffs/` registra el trabajo; no reemplaza Constitution ni los artefactos SDD aprobados.

## Aplicación general a cada SPEC y chat de trabajo

Estas reglas se aplican a cualquier SPEC de la plataforma y a su chat principal, cualquiera que sea su nombre, alias Faro o Tribu, o numeración. Este archivo no configura una instancia ni selecciona un chat concreto. Coordinator registra la identidad, rutas, autorizaciones y destino propios de cada SPEC en `handoffs/<SPEC>/CURRENT_TASK.md`; los demás roles los consultan allí. No heredar el número, chat, estado, candidata ni autorizaciones de una SPEC anterior. Los nombres del producto, skills y rutas técnicas de esta plataforma no identifican un Faro o una Tribu numerados.

## Autoridad y precedencia

Aplicar la jerarquía completa de `SDD_BLOCKS.md`: instrucciones superiores y permisos de plataforma; Constitution; SPEC/Plan/Tasks aprobados; `AGENTS.md` y este workflow; skills/referencias; evidencia. Una referencia auxiliar o configuración genérica de Spec-Kit no puede anular la política local ni la aprobación del PO.

El ciclo MarVirtualFaro es Specify → Clarify → Plan → Tasks → Analyze → aprobación → Implement → verificación → QA según nivel → recomendación de cierre → cierre autorizado. No editar comandos, plantillas ni skills oficiales de Spec-Kit. Coordinator mantiene los artefactos SDD; Development implementa y reporta; Tester valida independientemente en L2/L3.

Las puertas v3.0 de dependencias entre bloques, cierre de decisiones funcionales y preflight/smoke de Development se definen canónicamente en [`SDD_BLOCKS.md`](SDD_BLOCKS.md). Son condiciones de preparación/salida dentro del flujo existente; no crean una etapa nueva de Spec-Kit ni alteran los estados autorizados.

La clasificación L1/L2/L3 y HMS se definen canónicamente en `SDD_BLOCKS.md` y
en la Constitution. L1 usa `DEV_VERIFIED` y no exige QA independiente;
L2 conserva QA focalizada y L3 exige QA independiente por defecto, con excepción
de cierre sólo por orden expresa del PO conforme a esta norma. Las instrucciones de rol
están en `AGENTES/`; las skills locales sólo son puntos de invocación.

## Autorización

La aprobación explícita del Product Owner de SPEC, Plan y Tasks autoriza las actividades declaradas, incluidas las operaciones previstas en el destino expresamente indicado, Development, QA, correcciones, regresiones y retests. No pedir autorización por cada ID de ejecución. `CURRENT_TASK.md` debe enlazar las aprobaciones y fijar alcance, destino, límites y periodo si está especificado; si no hay vencimiento, rige hasta revocación, cierre o cambio de alcance.

- **Cubierto por la aprobación vigente:** ejecutar pruebas, corregir defectos, repetir casos afectados y preparar evidencias dentro del alcance y destino aprobados. Reutilizar la vía autorizada que corresponda a la sesión y al SPEC actual; un resultado previo no transfiere credenciales ni permisos.
- **Datos sintéticos de desarrollo y QA:** Developer o Tester crea, repone y verifica los datos y conversaciones de prueba necesarios, sin pedir autorización separada al PO por cada dato o conversación. Usar únicamente el entorno DEV o local del bloque aprobado, cuentas QA propias, datos ficticios identificables y vías ya permitidas. Si un dato de prueba anterior no está disponible, preparar uno nuevo en vez de escalar la elección al PO; respetar la propiedad y no alterar datos ajenos. Registrar en el handoff o reporte del rol el identificador o referencia, propósito, entorno y cómo reponerlo o limpiarlo cuando aplique, sin guardar secretos ni contenido sensible. No crear un registro de autorización por esta preparación rutinaria. Esta regla no habilita datos reales, otros entornos, cambios de permisos, SQL o despliegues fuera de alcance, ni modifica límites expresos de una prueba o retest vigente.
- **Autorización expresa separada cuando aplique:** cambios materiales de alcance o de destino; cambios visuales específicos; secretos, permisos, infraestructura o costos fuera del alcance; migraciones, envío a DEV, producción o cierre según su regla vigente. Si el SPEC o runbook exige aprobación por SHA exacto, el hash autorizado no cubre una candidata distinta. Congelar el paquete tras `Preparar`; verificar la misma huella antes de `Enviar`. No convertir verificaciones rutinarias en nuevas solicitudes ni inferir permiso de un PASS o una instrucción documental.

**Autonomía de ejecución en DEV y QA.** Si la acción ya está cubierta por el SPEC, Plan y Tasks aprobados y no cambia el alcance, destino, permisos ni riesgo, Developer o Tester la ejecuta y documenta sin pedir otro visto bueno al PO. Esto incluye consultas de solo lectura por la vía aprobada, arranque local, preflight, diagnóstico saneado, preparación de datos sintéticos y retests focales de defectos dentro del bloque autorizado. Coordinator agrupa el diagnóstico, la verificación y, cuando esté prevista, la recuperación del mismo caso en una sola orden con límites y condición de parada; no convierte cada paso ni cada reintento rutinario en una decisión del PO. Una orden específica de intento único, no repetir, no leer o no escribir sigue vigente. Si el preflight no está listo o la operación propia no puede identificarse inequívocamente, no consumir el intento ni ejecutar Cancel, limpieza o escritura; seguir con lo independiente. Una aprobación técnica que Codex exige no es una nueva autorización de alcance: usar primero las vías autorizadas disponibles y, si no queda alternativa, reportar el bloqueo real una sola vez. Escalar al PO solo lo que necesita su decisión según las reglas anteriores, con recomendación, riesgo y siguiente acción.

Una autorización general no cubre acciones omitidas ni riesgos fuera del alcance. Detenerse ante cambio de alcance/destino, producción, secretos/credenciales, infraestructura/costos relevantes, cambio material contractual/arquitectónico, riesgo de seguridad no contemplado, acción irreversible no declarada o bloqueo que requiere decisión humana. Producción nunca se usa como entorno de pruebas. Sólo el Product Owner usuario dueño de este proyecto puede autorizar cierre formal y debe ordenarlo explícitamente en el chat vigente; ningún estado `PASS`, reporte, agente ni interpretación del Coordinator sustituye esa orden.

El PO puede ordenar `CLOSED` como excepción aun con QA `PARTIAL`/`BLOCKED` o sin `READY_TO_CLOSE`. Coordinator registra la orden, los casos pendientes y la aceptación del riesgo residual como excepción PO; conserva los estados y dictámenes originales y no los convierte en `PASS`/`QA_PASSED`. Sin instrucción explícita del PO, no se cierra.

`AUTHORIZATIONS.md` conserva append-only decisiones y excepciones; su ausencia de un ID exclusivo DEV/QA no bloquea tareas ya cubiertas por aprobación vigente. Registrar ahí autorizaciones materiales, cambios de alcance/destino/periodo, acciones manuales y cierre; no duplicar una entrada para cada ejecución rutinaria.

## Ejecutor común para QA DEV de Faro

Por instrucción expresa del PO del 2026-12-08, la secuencia de acceso rutinario es:

1. Abrir el navegador QA en `http://localhost:4200/login`.
2. Introducir usuario y contraseña QA leídos en memoria desde SECRET mediante el lector existente.
3. Pulsar **Iniciar sesión** y esperar el resultado.

La entrada directa en los campos mediante la automatización soportada está autorizada. Usar cuenta y contexto QA propios en el host local aprobado; mantener esa página/contexto al continuar las pruebas. El procedimiento y comando común persisten entre tribus y se documentan en [QA_LOGIN_DEV.md](QA_LOGIN_DEV.md):

```powershell
npm run --prefix tools/faro-qa-runner login -- --alias A-CHAT
```

El login es parte del preflight y puede ejecutarse antes de IN_QA. No exigir SSH, otro host, provisión de worker remoto, IAB/portapapeles, marcador, manifiesto T041/4218, fixture/reset de negocio ni nueva aprobación por intento para permitirlo. La independencia de Tester se acredita con sus propias comprobaciones, contexto QA, evidencia y dictamen; no requiere otro equipo.

Cada prueba funcional conserva candidata, datos, referencias y permisos propios. Esos requisitos condicionan su ejecución y dictamen, sin impedir el ingreso rutinario. La propiedad de un fixture restringe Apply/Reset/modificación, no el login normal de la cuenta QA autorizada. A-CHAT es el control positivo; A-MFRIOS y A-SIN-CHAT son identidades negativas existentes, sin conceder roles por sus nombres.

Credenciales solo en memoria y en el formulario; sin valores en argumentos, logs, chat, capturas ni reportes. No usar la sesión personal del PO. Registrar autenticación y autorización por separado; un 401 no acredita una denegación de permiso. Un login exitoso no concede PASS global ni permisos de escritura/producción. Continuar los casos autorizados desde la sesión propia y cerrarla al terminar.

Las exigencias anteriores de SSH, otro host y exclusividad IAB/portapapeles están sustituidas para este acceso. Su historia y T041/4218 se conservan en [snapshot previo](007-alta-compania-chat/snapshots/COORD-login-simple-20261208/handoffs__WORKFLOW.md) y reportes de SPEC007.

## Ruta estándar de desarrollo y QA Web en DEV

Para el desarrollo y las pruebas Web de MarVirtualPlatform, usar Angular local
en `http://localhost:4200`. Angular consume Mantarraya por el proxy `/api`
hacia `http://127.0.0.1:15009`, reenviado por el túnel SSH existente a
`127.0.0.1:15008` en la Mac mini. Cuando el caso requiere SQL, Development usa
`127.0.0.1,11433` en Windows, reenviado a `127.0.0.1:1433` en la Mac mini.
Angular no conecta directamente a SQL. Reutilizar el destino y mapeo documentados;
no pedir al PO que los reconfirme ni preparar otro entorno por rutina.

Los roles comprueban solo el tramo que necesita cada caso desde su propio
entorno. Si un tramo falla, registrar la comprobación y su error, asignar el
diagnóstico por la vía aprobada y continuar lo independiente. No pedir acceso
Docker, inspecciones, recibos, IDs de imagen ni digests para usar esta ruta,
hacer smoke o ejecutar QA en DEV. Si el caso debe probar una candidata exacta,
reutilizar la evidencia de entrega que acredite esa versión; si no alcanza,
reportar lo observado en DEV, sin atribuir un PASS a la candidata. Los cambios
de destino, despliegues y migraciones conservan sus autorizaciones específicas.

**Aviso al PO por indisponibilidad de DEV.** Si el túnel a la Mac o un servicio
necesario para el trabajo Web (Angular local, Mantarraya API o SQL DEV) no está
disponible y el equipo lo confirma con una comprobación no invasiva desde el
entorno autorizado, Coordinator lo registra en el seguimiento y avisa al PO al
confirmarlo, aunque no requiera que él intervenga. Indicar una sola vez por
incidente qué tramo está caído, hora y evidencia breve, tareas afectadas y
quién atiende la recuperación. Si únicamente se observa una limitación del
ejecutor o un error funcional con el servicio disponible, no presentarlo como
caída. Coordinator mantiene el diagnóstico y continúa lo independiente;
solo asigna una acción al PO si realmente depende de él. Actualizar si se
restablece el servicio o cambia el impacto. No pedir acceso ni recibos de Docker.

## SPEC que modifica la API unificada

### Dependencia de publicación desde la planificación

Antes de aprobar el Plan de cada SPEC con cambios de API, Coordinator identifica qué método/ruta requiere cada caso y Development coteja por GET el OpenAPI del DEV acordado. Registrar por separado: servicio accesible, rutas publicadas y versión de entrega disponible. Un Swagger 200 o `info.version=v1` no prueba que el contrato nuevo esté desplegado; el código local tampoco lo prueba. El cotejo de rutas es preparación, no resultado funcional ni sustituto de QA.

Si la SPEC introduce rutas que todavía no existen, no exigir que estén publicadas antes de implementarlas. Crear en el grafo la secuencia explícita: contrato/referencia aprobados → implementación y pruebas del proveedor API/SQL → paquete y Preparar → publicación DEV autorizada → cotejo GET de métodos/rutas → fixture/reset → integración y comparación visual → smoke → QA independiente. Una captura del flujo nuevo no puede bloquear la implementación/publicación del mismo proveedor que necesita para existir. Resolver primero la referencia fuente aprobada; capturar la implementación real después de entregar el proveedor, sin inventar una referencia ni aprobar un rediseño.

Al presentar SPEC/Plan/Tasks al PO, declarar si la entrega incluye publicación en `mantarraya-dev` o solo código local. Cuando las pruebas requieren endpoints nuevos, incluir una tarea de publicación DEV con responsable Development, rollback, rutas esperadas y condición de salida, y resolver esa autorización junto con el paquete SDD. Si el PO excluye publicación, registrar de inmediato que integración/smoke/QA dependientes no son ejecutables hasta otra entrega autorizada; no descubrirlo al llegar a Tester ni pedir al PO localizar una candidata como preparación rutinaria. Esta regla exige planificar la autorización; no autoriza despliegues por sí sola.

Development conserva la preparación técnica y los comandos; el PO decide alcance/publicación. Usar el runner y túnel existentes; no trasladar al PO login, instalación, fixtures o diagnóstico rutinario. Reutilizar evidencia compatible y no repetir POST para comprobar presencia de rutas cuando basta OpenAPI. Cambios del proveedor después del cotejo requieren revalidar las rutas afectadas antes del consumidor.

Aplicar el flujo permanente de la Constitution y el runbook
`C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md`: código fuente en
`D:\Proyectos\API_dev`; Mac mini como DEV; no editar código del contenedor ni
mantener API separadas para HINEBA/Faro. Antes del primer cambio, traer la API
activa con `Mantarraya-Dev.ps1 -Accion Traer` a una carpeta aparte y comparar sin
sobrescribir el código Windows. Resolver y registrar el mapeo a Docker de
`Mantarraya.Auth.Api`, `Utilerias` y `Hineba.AlphaInventory` antes de empaquetar.

Development entrega pruebas y regresiones, commit o SHA-256 del paquete, salida
de `Preparar` y, si el SPEC autoriza el despliegue, evidencia de `Enviar`, misma
huella del paquete, Swagger y reversión si aplicó. Registrar la identidad de la
imagen activa solo si ya consta en la entrega, sin solicitarla ni inspeccionar
Docker para ejecutar pruebas. Tester usa la [ruta estándar Web en DEV](#ruta-estándar-de-desarrollo-y-qa-web-en-dev).

**Pruebas en DEV: sin validación rutinaria de la imagen activa.** No exigir un
recibo de Docker (`.Image` o digest equivalente) para iniciar pruebas autorizadas
en el servicio DEV acordado. Reutilizar la evidencia de versión existente, sin
repetir inspecciones ni pedirla al PO por caso o por SPEC. Sin evidencia suficiente,
registrar el resultado como observado en DEV, con identidad de imagen no
acreditada; no atribuirlo a una candidata exacta ni marcar ese criterio como PASS.
Una discrepancia material conocida o una condición expresa de la autorización
vigente afecta solo las pruebas que dependen de ella; no detiene los demás casos.
Esta regla no sustituye autorizaciones específicas ni amplía alcance, permisos
o destino. Tampoco elimina el smoke, la QA independiente ni sus criterios.
Swagger/build aislados no satisfacen QA de integración ni permiten cerrar una
SPEC de integración. Cualquier migración SQL se planifica y ejecuta como paso
separado según el SDD. Producción queda fuera de este flujo y exige liberación
separada.

## Preflight SQL DEV para SPEC que requieren consultar o migrar

Aplica a toda SPEC de Faro que necesite conectarse a SQL DEV o ejecutar una
migración. Antes de `READY_FOR_DEV`, Development verifica acceso desde el mismo
Windows/entorno que usará para la tarea, aunque SSMS esté abierto, sin depender de una
sesión interactiva del PO. Si el túnel corre en Windows, usa el destino
`127.0.0.1,11433`, autenticación SQL y el principal `marvirtual_dev` en
`MarVirtualDb_Dev`; no uses autenticación integrada, `sa` ni elevación de
permisos como sustituto del preflight.

La contraseña se obtiene exclusivamente del almacén de secretos autorizado
para el entorno. No se incluye en argumentos (`-P`), archivos, código,
variables persistentes, reportes ni evidencia. Para `sqlcmd`, el lector del
almacén debe suministrarla de forma efímera al proceso mediante el mecanismo de
secreto de proceso compatible (por ejemplo `SQLCMDPASSWORD`) y retirarla al
terminar. El comando de conexión no contiene la contraseña:

```powershell
sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -Q "SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;"
```

El resultado debe confirmar la base y el usuario efectivos. `Get-Secret` no es un requisito. Si no está disponible, Development verifica con el custodio si existe otro lector ya autorizado para el flujo y la sesión actuales; registra el procedimiento y su evidencia en el handoff de la SPEC vigente. Una referencia histórica sirve como antecedente, no como comprobación actual. No reutilizar una sesión personal ni presumir que la autorización anterior cubre el SPEC actual. Si no se puede usar un lector autorizado, registrar la habilitación concreta que falta y continuar los casos que no dependen de SQL. Si la SPEC incluye
migración, antes de `READY_FOR_DEV` se comprueban, además, los permisos mínimos
que el script aprobado requiere mediante una consulta de solo lectura. Antes de
aplicarla, volver a confirmar destino/base/usuario en esa conexión y ejecutar
únicamente la migración autorizada para DEV.

El handoff vigente registra: entorno, herramienta/comando sin
secretos, destino, base, usuario efectivo, resultado y permisos requeridos; no
incluye la contraseña ni valores de secreto. Si falla, distinguir túnel,
disponibilidad del almacén/credencial y permisos. Asignar responsable y bloquear
solo las tareas que dependen de SQL; los casos aislados sin SQL continúan. La
ausencia de acceso SQL nunca autoriza a cambiar de principal ni a elevarlo.

## Estados

L2/L3: `DRAFT` → `READY_FOR_DEV` → `IN_DEVELOPMENT` → `READY_FOR_QA` → `IN_QA` → `QA_PASSED` → `READY_TO_CLOSE` → `CLOSED`. Excepción: orden explícita del PO permite `CLOSED` directamente desde el estado vigente, conservando QA incompleta y registrando aceptación del riesgo residual; no simula `QA_PASSED` ni `READY_TO_CLOSE`.

L1: `DRAFT` → `READY_FOR_DEV` → `IN_DEVELOPMENT` → `DEV_VERIFIED` → `READY_TO_CLOSE` → `CLOSED`. `DEV_VERIFIED` acredita autoverificación Development y no equivale a `QA_PASSED`.

Ruta de fallo: `QA_FAILED` → corrección `IN_DEVELOPMENT` / `READY_FOR_QA` → `READY_FOR_RETEST` → `IN_QA`; conservar el fallo original. `BLOCKED` se documenta sin fingir que avanzó el flujo. Coordinator puede avanzar la coordinación sin autorización rutinaria si alcance, destino y límites siguen cubiertos; el despacho efectivo entre chats puede ser manual/asistido. `CLOSED` requiere orden expresa del Product Owner usuario de este proyecto; éste puede aceptar pendientes QA como excepción documentada.

Cada transición debe conservar estado anterior/nuevo, hora y zona (`America/Mexico_City` por defecto), actor, bloque, ejecución, motivo y entrega/evidencia. Las convenciones de ID, snapshots e índices se definen en `SDD_BLOCKS.md`.

## Fidelidad visual para cada cambio de interfaz

La fidelidad a PreClinic Angular aplica a toda implementación y modificación,
no sólo a la primera versión. Cada cambio funcional es «sin cambio visual» por
defecto. SPEC, Plan y Tasks aprobados no autorizan rediseño; un cambio visual
requiere aprobación específica del PO que nombre el elemento y cómo cambiarlo.

Antes de `READY_FOR_DEV`, Coordinator deja en la tarea la captura aprobada y,
por cada elemento afectado, su archivo fuente y clase/token/variante exacta.
Identifica componentes, íconos, colores, tipografía, espaciados, bordes y
estados pertinentes. Si falta una pieza o la referencia es ambigua, presenta al
PO sólo esa pieza y las opciones que existen en la plantilla; bloquea esa parte
y mantiene el trabajo independiente en curso. No se despacha referencia sin
resolver.

Antes de `DEV_VERIFIED` o `READY_FOR_QA`, Development compara Faro aprobado con
implementado en escritorio y móvil, con el mismo navegador, dimensiones de
ventana y estado. Adjunta evidencia recortada al elemento afectado y conserva
la captura base. Registra valores esperados/observados de color en `Computed →
color` y `::placeholder`, familia/peso/tamaño tipográficos y variante de los
botones e íconos afectados. Color distinto sin autorización específica es
`FAIL`; no se reemplaza la captura de referencia. Para L1 esta evidencia es de
Development y no activa Tester.

En L2/L3, Tester repite la comparación de forma independiente. Diferencia no
autorizada: `FAIL`. Evidencia o comparación no ejecutada: `BLOCKED`, nunca
`PASS`. El reporte de QA referencia evidencia recortada del elemento, no exige
que el PO inspeccione la pantalla completa para detectar faltantes de SDD.

## Preparación verificable antes de QA

Para cada prueba obligatoria, Coordinator completa la matriz antes de
`READY_FOR_DEV`: criterio, capa mínima que demuestra el criterio, entorno,
versión, cuenta/rol, datos/equipo, pasos para preparar y reiniciar, resultado
esperado, evidencia y responsables. Si no hay ejecución viable, primero crea
una tarea de preparación. Un diferimiento requiere motivo y aprobación expresa
del PO; el caso permanece en la matriz.

Antes de `READY_FOR_QA`, Development entrega la versión inmutable y accesible
(URL/build/APK según aplique), identidad verificable del artefacto, cuentas por
canal autorizado, datos sintéticos reiniciables y comandos/pasos reproducibles.
Cuando aplique, entrega también las referencias visuales aprobadas y disponibles, incluidos los tamaños/estados y la fuente exacta requerida para reproducir el cotejo. Preparar ese recurso de prueba no autoriza cambiar familia, color, tamaños o componentes en Faro.
Hace un smoke breve con ese mismo candidato y registra evidencia en el reporte
Development vigente y `CURRENT_TASK.md`. Compilar o probar sólo en su sesión no
demuestra que Tester puede ejecutar el candidato.

Antes de `IN_QA`, Tester abre desde su propio entorno el candidato exacto,
comprueba acceso a cuentas/equipo y prepara o reinicia un escenario por cada
dependencia crítica. Agrega acuse breve al `CURRENT_TASK.md` existente con
versión comprobada y enlace a la matriz. El acuse habilita empezar; no es PASS.
Usar cuenta y sesión QA propias en el host localhost:4200 autorizado por el PO; no depender de su sesión personal ni guardar secretos en repositorio o evidencia. Si falta una dependencia, devuelve el bloqueo al responsable concreto. Los
casos independientes pueden avanzar sin esperar ese bloqueo.

La puerta de entrada de QA debe quedar sin casos obligatorios bloqueados por
falta de preparación. Los resultados se registran aparte de la preparación:
ejecutado con error=`FAIL`, no ejecutado=`BLOCKED`, parcialmente demostrado=
`PARTIAL`. Ninguno equivale a `PASS`. No duplicar reportes ni borrar casos para
alcanzar cierre. `PO_MANUAL` sólo aplica si se acordó desde el Plan. En L1,
Development deja la evidencia requerida y no invoca Tester; en L2/L3, Tester
conserva QA independiente.

### Diagnóstico en DEV y continuidad por caso

Antes de activar un diagnóstico temporal en DEV, Developer demuestra desde su
propio entorno que puede recuperar el resultado mínimo por la vía autorizada.
Usa una comprobación no invasiva con evidencia existente o una muestra sintética
equivalente y registra la vía, los campos permitidos y el resultado de lectura
en DEV_REPORT. No consume el intento funcional para probar el acceso, ni pide
acceso a Docker, logs completos o permisos nuevos por defecto. Si no acredita
la lectura, no activa el diagnóstico ni ejecuta la llamada diagnóstica: reproduce
el problema en local con datos sintéticos o usa evidencia ya accesible. Antes de
activar, deja previsto cómo retirar y verificar la retirada por la vía autorizada.

Cuando una prueba se bloquee, Coordinator identifica en la matriz solo los casos
que dependen directamente del requisito faltante, registra ese requisito con
responsable y condición de salida, y asigna de inmediato los casos independientes
listos y autorizados. Si solo se puede comprobar una parte en local o con dobles,
se registra por separado y no se presenta como PASS de integración ni libera
una puerta formal de QA o cierre. Mantener los casos obligatorios pendientes;
no dispensar sus requisitos ni ampliar una autorización vigente.

## Ciclo por bloque

1. Coordinator clasifica el nivel y prepara el bloque verificable, con HMS y condiciones proporcionales; L2/L3 incluyen puertas v3.0 resueltas. La aprobación del Plan/Tasks cubre solo los bloques incluidos.
2. Development ejecuta y valida técnicamente el bloque, incluido preflight y smoke aplicables; L1 registra `DEV_VERIFIED`, L2/L3 `READY_FOR_QA`, o bloqueo material.
3. En L2/L3, Coordinator verifica HMS y evidencia de salida Development antes de preparar QA. Tester determina estrategia independiente basada en riesgo. En L1 no se genera handoff a Tester ni dictamen QA.
4. QA `FAIL`: registrar defecto, asignar corrección dentro del mismo bloque, retest focalizado y regresión por impacto; no crear una Task nueva por cada defecto salvo que se apruebe cambio material del SDD.
5. QA `PASS`: aceptar el bloque técnicamente y preparar el siguiente bloque aprobado. `PARTIAL`/`BLOCKED` no equivalen a aceptación.
6. Al completar todos los bloques, Coordinator verifica cobertura transversal, excepciones, defectos y dependencias y recomienda `READY_TO_CLOSE`.
7. El PO decide manualmente si ordena `CLOSED`. No automatizar ni inferir cierre. Si acepta pendientes o QA incompleta, registrar su orden como excepción, mantener los dictámenes originales y no afirmar que esos casos pasaron.

5–8 bloques es una guía para SPEC medianas, no un límite. Agrupar por resultado funcional completo; mantener subtareas cuando representen dependencias técnicas verificables. No cambiar IDs existentes.

## Evidencia, reportes y registros

Por SPEC, `CURRENT_TASK.md` es la fuente del estado operativo, candidato, siguiente acción y bloqueos vigentes. Mantener un bloque vigente al inicio; el historial se conserva separado. `QA_COVERAGE.md` es la fuente del dictamen vigente por caso cuando exista; si una SPEC anterior usa otra matriz aprobada, `CURRENT_TASK.md` identifica esa única matriz. `TEST_REPORT.md` registra ejecuciones independientes; `DEV_REPORT.md` registra las de Development. `EXECUTIONS.md`, `DEFECTS.md` y `EVIDENCE_INDEX.md` conservan sus funciones.

`PROJECT_STATUS.md` sólo indexa los handoffs. `.specify/feature.json` sólo selecciona la SPEC para las herramientas. SPEC/Plan/Tasks describen alcance y trabajo; `analysis.md` registra la revisión de consistencia, no el estado operativo. Para correcciones, retests o desbloqueos dentro del alcance, se actualiza el dueño de la evidencia, no se repite Analyze. Si cambia materialmente el alcance o aparece riesgo no previsto, se aplica el ciclo de revisión vigente. Antes de actualizar archivos vigentes, preservar snapshot completo con versionado canónico; nunca borrar o sobrescribir historial.

Los casos QA admiten únicamente `PASS`, `FAIL`, `PARTIAL`, `BLOCKED`. Cada caso conserva ID, requisito, ejecutor/fuente, fecha, evidencia y limitaciones. Evidencia `PO_MANUAL` se identifica como tal y jamás se transforma en PASS independiente del Tester. Las marcas de tareas completadas no son resultado de QA.

## Handoffs entre roles, chats y automatización

Los tres roles —Coordinator, Development y Tester— trabajan por defecto en el mismo chat de Codex para compartir contexto. Coordinator anuncia en ese chat cada handoff interno y asigna el siguiente responsable con referencias HMS; no crea un chat separado sólo para Tester. El cambio de responsable y el HMS quedan registrados en el handoff/ejecución.

La independencia QA se conserva por su trabajo y evidencia: Tester realiza sus propias comprobaciones y emite su dictamen; no se atribuye como propia una prueba de Development ni se repiten suites sin justificación. Compartir contexto o chat no equivale a compartir resultados ni a aprobarlos.

Sólo se usa otro chat si el Product Owner lo solicita o una limitación técnica lo vuelve necesario. En ese caso, Coordinator explica la causa, prepara HMS y verifica recepción/acuse antes de afirmar transferencia. No simular mensajes ni crear chats por rol. No se configuran automatizaciones persistentes, watchers o triggers por este workflow.

## Resumen al Product Owner

Toda entrega o detención SDD incluye el seguimiento, también cuando reporta Developer o Tester. Su propósito es permitir que el siguiente responsable retome desde evidencia verificable, sin reconstruir el chat. El formato canónico se mantiene al inicio de `handoffs/<SPEC>/CURRENT_TASK.md` y se publica como «Seguimiento — [ID del SPEC]». En el chat principal de trabajo, lleva justo debajo la orden ejecutable o el estado de cierre aplicable, según esta sección.

**Contexto obligatorio antes de la tabla.** Registrar una sola vez:

- SPEC, nivel, bloque o alcance del corte, fecha/hora con zona, rol que actualiza y último evento recuperable.
- Estado formal del flujo según [Estados](#estados), autorización vigente y límites del turno. El estado formal no se deduce del número de tareas completadas.
- Candidato por componente y entorno: commit/build/SHA completo o enlace al manifiesto que lo contiene, URL/artefacto y productor. Distinguir fuente preparada, publicada/desplegada y verificada por Tester; si no se comprobó la versión efectiva, declararlo.
- Preparación DEV (preflight/smoke) y acuse propio de Tester, con versión y alcance. Mantenerlos separados del resultado funcional; en L1 indicar autoverificación DEV y QA independiente no aplicable.
- Avance de Tasks y cobertura por caso, cada uno con denominador y fuente. Los PASS de distintas versiones no constituyen un PASS integral de la candidata actual. Identificar casos afectados pendientes de retest sin repetir suites ajenas al impacto.
- Fuentes vigentes: SPEC/Plan/Tasks, matriz de diseño de pruebas, matriz única de resultados, reportes dueños y snapshot anterior. Una discrepancia se publica como «Por conciliar», con responsable y acción; no se elige un dato por estar al inicio de un reporte histórico.

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| Bloque + Task/caso/criterio/defecto existente | Acción concreta dentro del alcance | Coordinator | PENDIENTE | Qué falta, proveedor y resultado comprobable que libera el paso | Enlace/ID, productor y versión; entrega esperada → rol receptor y acuse cuando corresponda | No, o sí: decisión/intervención exacta y motivo |

La tabla muestra **únicamente tareas o acciones pendientes del SPEC**, todavía no ejecutadas o con trabajo residual por ejecutar. No incluir filas de acciones completadas, pruebas ya ejecutadas ni actividades terminadas de esta revisión. Su resultado permanece en el reporte/historial dueño y puede resumirse fuera de la tabla. Para una tarea parcialmente ejecutada, describir sólo el residual; si una prueba falló, la fila contiene la corrección o el retest pendiente y enlaza el FAIL conservado. Una Task que cruza roles conserva su ID y separa la entrega DEV del retest Tester cuando sus pendientes tengan condiciones de salida diferentes. La tabla no es una segunda matriz de QA ni una copia de los casos PASS.

**Prioridad de la prueba funcional principal.** Coordinator identifica en el SPEC aprobado el recorrido principal del usuario y lo vincula a su criterio y a la Task o caso existente. Mientras quede trabajo para demostrar ese recorrido, su pendiente ocupa la primera fila de la tabla global. Una vez listos los prerrequisitos ya definidos que aplican al caso, Developer ejecuta primero ese recorrido de punta a punta en el entorno autorizado, antes de los casos secundarios, y registra el resultado y la evidencia de la candidata probada. Si no puede completarlo, registra el último paso verificado, el primero que falló o no se ejecutó, su causa y el responsable de resolverlo. Se continúa el trabajo independiente autorizado sin tratar sus resultados como prueba del recorrido principal. Esta prioridad no agrega casos, aprobaciones ni puertas, no altera el formato de la tabla ni la orden y el despacho que la siguen, y no sustituye el dictamen independiente de Tester cuando aplica.

**Continuidad obligatoria hasta CLOSED.** Mientras el estado formal sea distinto de `CLOSED`, conservar al menos una fila pendiente real y conciliada con SPEC/Plan/Tasks, criterios y puertas aplicables. Revisar todo el SPEC, no sólo el último encargo:

- Mantener visibles las tareas no ejecutadas, el residual de las parcialmente ejecutadas, las preparaciones, correcciones, retests, limpiezas y decisiones que falten dentro del alcance. Las acciones futuras permanecen `PENDIENTE` o `BLOQUEADO` con su dependencia; no se ocultan por no estar listas.
- Si el desarrollo y las pruebas terminaron, mantener la comprobación final de salida de Coordinator mientras falte. Después, conservar la decisión/orden de cierre del PO hasta que exista y se registre `CLOSED`. Referenciar los criterios/puertas existentes sin inventar trabajo ni nuevos IDs para llenar la tabla.
- Si ninguna tarea funcional está lista, asignar y atender su preparación, diagnóstico o corrección, y continuar las acciones independientes. Mantener el resultado real del caso; un bloqueo de una fila no detiene toda la Tribu. Para detener la ejecución global debe cumplirse la condición de intervención exclusiva del PO definida abajo.
- Terminar una revisión, prueba focal o turno no termina el SPEC ni vacía su seguimiento. Conservar los pendientes globales y señalar el límite del encargo actual; no ordenar trabajo fuera de ese encargo.
- Sólo después de registrar el cierre explícito del PO puede indicarse que no quedan acciones del ciclo abierto. Un cierre por excepción conserva sus casos incompletos, riesgos y aceptación en el registro de cierre; no los convierte en PASS ni en tareas ejecutadas.

**Condición de continuidad de la Tribu.** Todo bloqueo interno genera una acción de preparación, diagnóstico o corrección con responsable. La Tribu continúa con las acciones independientes. Sólo puede detenerse cuando todo el trabajo restante depende de una intervención exclusiva del PO, indicando exactamente qué debe resolver y qué permitirá reanudar.

Esta condición rige el ciclo operativo autorizado de cualquier SPEC, Faro o Tribu, para Coordinator, Developer y Tester. Un fallo técnico, una prueba fallida, un recurso faltante o un despacho no confirmado bloquea sus casos dependientes y genera trabajo de recuperación, no una detención global automática. Coordinator asigna ese trabajo, despacha la orden, recibe el resultado y vuelve a evaluar todos los pendientes; una actividad en ejecución se espera y procesa.

Antes de detener la Tribu, Coordinator debe dejar en el seguimiento: (a) qué pendientes quedan y por qué todos dependen del PO; (b) qué alternativas autorizadas se intentaron y su evidencia; (c) la decisión, acceso, capacidad o canalización concreta que sólo el PO puede aportar; y (d) el resultado comprobable que permitirá reanudar. No escalar por comodidad ni volver a pedir una autorización ya vigente. Si el PO debe canalizar una intervención externa, precisar qué recurso falta; no suponer que él ejecutará la tarea técnica. Al llegar su respuesta o recurso, verificar la condición de salida y retomar el ciclo sin pedir confirmaciones rutinarias.

Se mantienen los límites efectivos de plataforma, permisos, seguridad, alcance y destinos aprobados: no eludirlos ni afirmar ejecución imposible. Si ninguna vía autorizada resuelve un límite, convertirlo en la solicitud concreta al PO descrita arriba y continuar lo independiente. Una orden expresa del PO de detener/no ejecutar y el cierre formal siguen vigentes. Una revisión documental limitada no inicia implementación del producto por sí sola.

**Estados del trabajo.** Son etiquetas de las filas, no estados nuevos del flujo ni dictámenes de QA:

| Estado | Condición para publicarlo |
|---|---|
| `PENDIENTE` | Trabajo identificado; preparación o disponibilidad aún por comprobar. |
| `LISTO` | Dependencias satisfechas con evidencia, autorización vigente y ejecución factible en el alcance del turno. No implica despacho. |
| `ASIGNADO` | Encargo entregado por una vía verificable; registrar referencia y recepción/acuse disponible. Escribir una orden no basta. |
| `EN_CURSO` | Inicio efectivo acreditado por ejecución, acuse de inicio o turno observado; citarlo. Estar en cola no acredita inicio. |
| `EN_REVISIÓN` | Entrega producida y recibida por el revisor identificado; falta comprobar su condición de aceptación. No implica PASS. |
| `BLOQUEADO` | Falta un requisito concreto: indicar intentos/evidencia, proveedor, responsable de desbloqueo y condición para reanudar. |

Una acción terminada sale del seguimiento pendiente después de registrar resultado y entrega en su fuente/historial. No se elimina evidencia ni se reabre una tarea resuelta para rellenar la tabla. `PASS`, `FAIL`, `PARTIAL` y `BLOCKED` pertenecen al resultado por caso; se conservan en su matriz/reporte y pueden citarse en la condición, sin mezclarlos con el estado del trabajo.

La columna **Responsable** admite exclusivamente estos cuatro valores, escritos tal cual: `Coordinator`, `Developer`, `Tester` y `PO (Vladimir)`. El rol interno `Development` se publica como `Developer`; `Product Owner`, `PO` o `Vladimir` se publican como `PO (Vladimir)`. Los nombres internos de agentes, carpetas y skills no cambian.

No publicar nombres de personas, equipos ni roles adicionales en esa columna. Si un pendiente requiere una intervención externa o un rol no reconocido (por ejemplo, operador de Mac, custodio o administrador de Entra), asignar la **revisión** a `PO (Vladimir)` y consignar el acceso, la persona o la capacidad requerida en **Dependencia y condición de salida**. En **Acción manual del Product Owner**, indicar si debe decidir, autorizar, canalizar o intervenir. No suponer que el PO ejecutará la tarea técnica ni que el acceso ya está aprobado. Si el equipo puede obtener el requisito dentro del alcance autorizado, conservar al rol interno que ejecuta el paso y describir el requisito en su condición.

Antes de publicar, validar cada celda de **Responsable** contra esos cuatro valores y corregir las demás. Si el SPEC sigue abierto y no aparecen pendientes, conciliar las fuentes y conservar la comprobación de salida o la decisión de cierre que realmente falte. No publicar una tabla vacía para un SPEC abierto ni agregar filas de trabajo completado. La tabla por sí sola no confirma un envío, no autoriza acciones ni cambia las puertas SDD.


## Validación obligatoria de tabla, orden y actividad antes de esperar

Esta comprobación complementa todas las reglas anteriores y aplica a cualquier SPEC, Faro, Tribu, rol y monitor. Se realiza antes de decidir que una tabla está vigente, esperar por actividad o dar por atendido un ciclo de supervisión.

1. **Tabla válida.** Verificar la última tabla global publicada en el chat principal y los resultados posteriores. Cada pendiente debe tener referencia/ID, siguiente acción concreta, **Responsable** explícito, estado verificable, dependencia/condición de salida y referencia de evidencia o indicación de que aún falta. Responsable admite únicamente `Coordinator`, `Developer`, `Tester` o `PO (Vladimir)`. La ausencia de la columna, una celda vacía o un destinatario implícito invalida la tabla. Una skill mencionada fuera de la tabla no sustituye Responsable. Un enlace a CURRENT_TASK tampoco sustituye la tabla publicada. Conciliar todos los pendientes reales del SPEC; no incluir tareas terminadas ni sustituir la global por el resumen del último encargo.
2. **Orden válida.** Comprobar la única línea inmediatamente debajo de la tabla: responsable, ID/acción pendiente y resultado esperado deben coincidir con una fila. Para una acción interna lista, usar la orden imperativa vigente con «ejecuta» y «entrega». Invalidar un pie ausente, sin destinatario, sobre trabajo terminado o que sólo diga «cuando haya», «esperar» o «mantener el estado» sin asignar la preparación concreta. Si existe encargo activo/cola confirmada para esa acción, conservar su referencia y esperar/procesar el resultado sin duplicarlo. Si todo lo restante exige exclusivamente al PO, el pie debe dirigirse a `PO (Vladimir)` con la intervención exacta y condición de reanudación; no simular una orden interna ejecutable.
3. **Actividad independiente.** Registrar por separado validez de tabla, validez de orden y actividad real del principal y del ejecutor para la misma acción. Un turno activo no convierte una tabla incompleta en vigente ni acredita despacho, progreso o resultado. Una entrega completada no puede conservarse como EN_CURSO.
4. **Recuperación obligatoria.** Si la tabla o el pie son inválidos y el chat está libre, solicitar una nueva tabla global con Responsable en cada fila, orden final válida y despacho real de la siguiente acción interna lista y autorizada; comprobar recepción e inicio. Si el chat está ocupado, registrar desde ese ciclo «tabla/orden inválida; corrección pendiente» y su referencia, y pedirla en el primer ciclo libre. Evitar solicitudes duplicadas aún activas; una solicitud anterior ya atendida no exime de corregir una nueva omisión. No interrumpir una ejecución real para corregir formato ni clasificar la tabla como vigente para justificar la espera.
5. **Resultado del control.** El rol o monitor registra: referencia de tabla revisada; TABLA VÁLIDA/INVÁLIDA y campos faltantes; ORDEN VÁLIDA/INVÁLIDA y motivo; actividad observada; solicitud de corrección enviada/pendiente con referencia; despacho e inicio verificados/no verificados; resultado recibido y procesamiento; siguiente acción. No declarar la revisión conforme sólo porque exista una tabla o un turno abierto. La prueba completa exige observar corrección, asignación, ejecución y retorno conforme al ciclo obligatorio ya establecido. No inventar trabajo ni repetir pruebas para validar el formato.

**Tabla de seguimiento del SPEC vigente (los tres roles).** Antes de publicarla, identifica el SPEC y cruza su alcance y criterios de aceptación aprobados, su plan y lista de tareas con el bloque vigente de `CURRENT_TASK.md`. Usa la matriz QA y los reportes o evidencias pertinentes para comprobar cambios de estado; un resumen del último encargo no sustituye el estado operativo del SPEC. Conserva los pendientes relevantes con sus dependencias y próxima acción, aunque el último turno haya atendido sólo uno. Si las fuentes discrepan, indica qué falta conciliar y no declares cerrado lo no verificado.

**Actualización y traspaso.** Aplicar esta secuencia en cada entrega, devolución, bloqueo o cambio de candidata:

1. El rol ejecutor registra primero su resultado, versión, evidencia, limitaciones y siguiente receptor en su reporte propio. No cambia dictámenes ni artefactos de otro rol.
2. Coordinator concilia el bloque vigente y la tabla global en `CURRENT_TASK.md`, preservando snapshot e historial. Developer/Tester publican el mismo formato desde ese bloque y añaden su entrega focal con referencias; si falta conciliación, lo indican sin reemplazar el seguimiento global. El acuse Tester previsto antes de `IN_QA` se registra en el handoff existente.
3. Cada traspaso enlaza entrega y recepción/inicio por separado: emisor → receptor, alcance/casos, candidata, condición de entrada y acuse real. Sin recepción comprobada no se afirma «recibido»; sin inicio comprobado no se afirma `EN_CURSO`.
4. Ante defecto, conservar el FAIL original, identificar corrección DEV y retest Tester con el mismo caso/defecto y la nueva versión. El cambio de candidata obliga a revisar el impacto y la vigencia de la evidencia; no hereda automáticamente PASS anteriores ni invalida sin motivo los casos independientes.
5. Antes de elegir una orden, comprobar todos los pendientes del SPEC y su prioridad/dependencias. Retirar de la tabla lo completado después de registrar su evidencia; conservar el residual no ejecutado, los bloqueos, tareas independientes, limpieza de fixtures y acciones de cierre pendientes hasta `CLOSED`. Una tabla histórica nunca compite con el bloque vigente.

En una revisión documental, mostrar pendientes de implementación o QA no amplía el encargo del turno. Registrar que permanecen en el chat principal, sin afirmar despacho, inicio ni resultado nuevo. Informar que la revisión terminó sin declarar agotadas las tareas del SPEC.

Al elegir la única orden al pie, sigue la prioridad vigente del SPEC y selecciona la primera acción que esté lista, autorizada y dentro del alcance del turno. Una fila bloqueada, en ejecución o dependiente del PO no impide avanzar con una tarea independiente autorizada. Si una prueba tiene alcance limitado, identifica su tabla como «Prueba focal — [ID del SPEC]» y referencia el seguimiento global vigente; no lo sustituyas ni avances fuera de la autorización del turno. Si no puede continuar esa prueba, indicar su dependencia y la actividad global que sigue pendiente; no declarar agotado el trabajo del SPEC. Coordinator mantiene el seguimiento global conciliado en `CURRENT_TASK.md`; esta regla de publicación también aplica a Developer y Tester.

**Configuración por SPEC.** Coordinator registra en `handoffs/<SPEC>/CURRENT_TASK.md` el identificador de SPEC, proyecto/raíz, nombre del chat principal y referencia exacta de Codex verificada. El alias Faro o Tribu, cuando exista, es un dato de esa instancia; nunca un destino fijo de este workflow. Si falta el destino o no coincide con la SPEC vigente, registrar como pendiente su identificación/verificación y no reutilizar el chat de una SPEC anterior. Para cada SPEC nueva se completa su propia configuración antes del despacho. Un monitor, si existe, se configura por SPEC para supervisión; no es requisito para ejecutar la orden ni recibe por defecto sus traspasos. Esto no crea ni activa tareas programadas.

**Despacho al publicar la tabla (todos los SPEC).** Coordinator, Developer o Tester selecciona la primera acción pendiente, lista y autorizada en el orden publicado. Si existe esa acción, justo debajo de la tabla escribe una sola orden: «[skill del responsable], ejecuta ahora [acción concreta] y reporta [evidencia esperada]». Usa `$faro-coordinador`, `$faro-developer` o `$faro-tester`. La orden no autoriza trabajo nuevo ni sustituye los requisitos de aprobación o QA.

**Tabla → orden → ejecución.** Si la siguiente acción puede ejecutarse en el turno actual, publica la tabla y la orden como actualización de avance, no como respuesta final. Luego actúa de inmediato. Si cambia el responsable, anuncia el cambio de rol, carga su skill y aplica sus requisitos antes de ejecutar la acción en el mismo turno; si es el mismo rol, continúa desde el último avance. No te reenvíes la orden, no esperes a que el chat quede libre y no dependas de un monitor. No repitas lo completado. Antes de cerrar, entrega el resultado o el requisito concreto que impide avanzar. Un cambio de rol en el mismo turno no acredita independencia de QA.

**Excepción: turno separado obligatorio.** Si la tarea necesita independencia, otro entorno o un nuevo turno por su runbook, no simules ese requisito cambiando de rol dentro del mismo turno. Antes de cerrar, encola una sola vez la orden para un nuevo turno principal en el chat configurado, solo si existe una vía autorizada y Codex confirma que quedó en cola. Si no puedes confirmar la cola, registra «No encolado» o «Envío no confirmado», según corresponda, con el motivo exacto; no des el arranque por hecho ni lo dejes a cargo de un monitor por defecto. Ese fallo genera una acción interna de recuperación del despacho: comprobar destino, capacidad y acuse sin duplicar envíos inciertos, utilizar otra vía ya autorizada cuando exista y continuar lo independiente. Sólo detener globalmente cuando se acredite la intervención exclusiva del PO para todo el trabajo restante. Una mención, una orden escrita en la tabla o un mensaje agregado al turno saliente no constituye una cola ni un turno nuevo.

**Verificación del destino antes de despachar (los tres roles).** Para un envío real, consulta en Codex el chat principal configurado y confirma su nombre, proyecto y referencia. Usa directamente el ID exacto devuelto por Codex; nunca lo reescribas a mano ni lo tomes de un mensaje de cierre. Ante `Invalid conversation`, vuelve a consultar y reintenta una sola vez únicamente si el rechazo fue inequívoco, no hay encargo equivalente en cola ni en ejecución, y el chat admite el envío sin interrumpir un turno. Si la entrega es incierta o vuelve a fallar, no reenvíes. Verifica en Codex el inicio del turno distinto cuando corresponda; «En curso» requiere un inicio comprobado.

**Confirmación de despacho (todos los SPEC y roles).** Antes de cerrar una tabla de ejecución, el rol que publica debe entregar la primera acción lista y autorizada al ejecutor real, no solo escribir la orden. Si cambia de responsable y hay delegación autorizada, abre o reanuda el turno de ese responsable mediante la herramienta de delegación, con tarea, alcance y evidencia esperada; si el runbook exige turno principal separado, aplica la regla anterior. El mismo responsable ejecuta en el turno actual cuando corresponda. Comprueba el acuse, la cola o el inicio y registra su referencia en la fila y en el pie: «En cola» solo con confirmación de cola; «En curso» solo cuando el turno del ejecutor inició. Si el turno previo terminó sin entregar y la acción sigue lista, ordena continuar desde el último avance en vez de dejarla como «En curso». Si ya hay un turno activo o en cola para esa misma acción, no dupliques; una acción independiente puede avanzar. Si no hay vía autorizada o no se confirma la entrega, registra el bloqueo y asigna su recuperación con responsable, acción y evidencia de salida; no finalices por conservarlo como pendiente. Si ninguna vía autorizada permite resolverlo, concreta la capacidad o intervención exclusiva que debe aportar el PO y comprueba si queda trabajo independiente antes de detener la Tribu. La prueba de despacho requiere observar un turno real del ejecutor para una tarea lista y sin encargo; publicar una tabla o mostrar un turno que ya existía solo prueba el formato. No depende de un monitor ni de nombres fijos de SPEC, Faro o Tribu.

**Cierre visible para Coordinator, Tester y Developer.** Pon la evidencia y las limitaciones antes de la tabla. Justo debajo escribe una sola línea, sin párrafos posteriores en ese mensaje. Antes de publicarla, identifica el SPEC activo en `.specify/feature.json` y revisa su `CURRENT_TASK.md` para obtener el chat principal configurado; confirma en Codex que título, proyecto y referencia pertenecen a ese SPEC. Si la configuración falta o no coincide, regístrala como pendiente y no infieras el destino a partir del alias Faro/Tribu ni de un SPEC anterior. Comprueba por separado el turno principal, los encargos delegados y la cola respecto de la misma acción, usando el estado observable de Codex y de los agentes. La fila y la única línea inmediatamente debajo deben nombrar la misma tarea y responsable y expresar el mismo estado verificable. Usa estos estados: **En curso** solo con inicio confirmado, indicando quién la atiende y qué falta; **En cola** solo con cola confirmada y sin duplicar el envío; **Lista** solo si no está activa ni en cola y está autorizada; **Bloqueada** si falta una dependencia concreta, indicando requisito y responsable. Si no se puede confirmar el arranque o la cola, dilo literalmente («Arranque no confirmado» o «Envío no confirmado») y el motivo; no lo presentes como ejecución ni reenvíes a ciegas. Mantén los cierres expresos del PO y de una SPEC cerrada. Usa una de estas cuatro formas de cierre:

- **Orden ejecutable.** Si hay una acción interna lista y autorizada, publica el destinatario, la acción y la evidencia esperada como avance, y ejecútala sin cerrar el turno si puede hacerse ahí. Si exige turno separado, solo deja una orden de despacho en el cierre cuando esté en cola confirmada o el turno ya haya iniciado. Si ya consta en cola o en curso, informa su estado sin duplicarla. Una acción concreta y autorizada de desbloqueo cuenta aunque el caso esté bloqueado.
- **Acción requerida del PO.** Si la siguiente acción depende de una decisión, permiso o intervención exclusiva del PO, indícalo en la fila y cierra con «Acción requerida del PO: [decisión o intervención exacta y por qué]». No dejes una orden a un rol interno esperando esa autorización; no contactes a terceros sin autorización.
- **Continuidad pendiente.** Si no hay una acción funcional lista, publicar el avance, asignar y ejecutar la preparación, diagnóstico o corrección que falta y continuar lo independiente; no finalizar el ciclo operativo por esa sola condición. Si está en cola o en curso, esperar y procesar el resultado sin duplicar el encargo. Si falló el despacho, registrar el error y atender su recuperación. La detención global sólo procede cuando todo el trabajo restante depende de la intervención exclusiva del PO; entonces usar la forma «Acción requerida del PO» con su solicitud y condición de reanudación. En una revisión documental limitada, terminar ese encargo no altera el estado ni autoriza implementación del SPEC por sí mismo.
- **SPEC cerrado.** Sólo con `CLOSED` registrado por orden expresa del PO, informar el cierre y su evidencia, incluidas excepciones si existen. La ausencia de tareas técnicas por sí sola no habilita esta forma.

**Ciclo completo obligatorio: asignar → ejecutar → recibir resultado → actualizar tabla → asignar siguiente tarea.** Esta regla complementa las anteriores para cualquier SPEC, Faro o Tribu y todos los roles. Confirmar el arranque no completa el traspaso ni permite abandonar la coordinación mientras se espera un resultado procesable.

1. Publicar la tabla global con todos los pendientes del SPEC y elegir la siguiente acción concreta, autorizada y sin encargo duplicado. Una tabla focal enlaza la global y no elimina pendientes de desarrollo, QA, limpieza o cierre.
2. Inmediatamente debajo de cada tabla de resumen/seguimiento, escribir una sola orden directa: **«[skill del responsable], ejecuta [siguiente acción concreta pendiente, con ID] y entrega [resultado o evidencia esperada]».** Usar `$faro-coordinador`, `$faro-developer` o `$faro-tester`; para una intervención exclusiva del PO, «PO (Vladimir), [decisión o intervención concreta requerida]». La orden debe contener el verbo **ejecuta**, no sólo la etiqueta «Ejecutar:». La última línea empieza directamente por la skill del responsable; no anteponer «Siguiente tarea:», «Responsable:» ni «Ejecutar:», ni añadir «Entregar:» o «Despacho:» después. Ejemplo de formato: «$faro-developer, ejecuta [ID y acción pendiente] y entrega [evidencia]». Comprobar literalmente este formato antes de publicar, también en una prueba de sólo publicación; su alcance se declara antes de la tabla. El estado, el acuse y el despacho van antes de la tabla o en sus columnas; no sustituyen ni alargan la orden final. Las formas de cierre descritas anteriormente conservan sus condiciones, pero usan esta redacción imperativa cuando hay una siguiente acción; no se cierran con una frase de estado en su lugar. Esta redacción sustituye el formato de pie enumerado «Siguiente tarea / Responsable / Ejecutar / Entregar / Despacho», conservando los requisitos de evidencia, alcance, recepción y ejecución. Publicar la tabla implica despachar efectivamente la orden final autorizada, también cuando se comprueba el funcionamiento del seguimiento. No añadir por iniciativa del agente «sólo publicación», «despacho no solicitado» ni otra restricción que impida cumplir el objetivo de ejecución del PO. Sólo una instrucción expresa y vigente del PO de no ejecutar o detener limita el despacho; no arrastrar restricciones de una prueba anterior que el PO ya sustituyó por ejecución. En CLOSED, informar la orden PO y evidencia de cierre sin inventar otra tarea.
3. Entregar efectivamente la acción al responsable y confirmar inicio/acuse. Registrar el estado de despacho separado del estado del trabajo: iniciado, en cola confirmada, envío/arranque no confirmado o bloqueado con motivo. Si ya existe ejecución, mantener la misma y esperar su resultado; no generar otra orden para la misma acción.
4. Cuando se delega trabajo que puede resolverse en el ciclo actual, Coordinator mantiene su turno abierto y usa la espera de agentes/chats disponible para recibir la terminación, fallo o bloqueo. Puede continuar tareas independientes autorizadas mientras espera. No emitir respuesta final sólo porque el encargado arrancó. Un chat principal libre no acredita que el delegado haya terminado; un resultado delegado posterior al cierre del principal no acredita que Coordinator lo haya procesado. Si una limitación obliga a otro turno, dejar continuidad efectivamente confirmada y seguir su retorno. Si no existe esa vía, atender la recuperación por los medios autorizados y continuar lo independiente. Una limitación documentada no es por sí sola una salida del ciclo: si no puede resolverse, convertirla en una intervención exclusiva y concreta del PO y comprobar la condición de detención global; no afirmar que habrá reanudación automática.
5. Al recibir el resultado, Coordinator lo lee, verifica alcance y evidencia, registra el retorno y concilia CURRENT_TASK y la tabla. El rol productor mantiene su reporte propio; Coordinator no reescribe dictámenes ajenos. Si termina un paso de una Task parcial, selecciona el residual siguiente. Si aparece bloqueo, asigna la preparación o canalización concreta con responsable y condición de salida, y continúa lo independiente; no conserva un turno terminado como «En curso».
6. Publicar otra vez la tabla global y su orden imperativa directa al pie, y ejecutar/despachar la siguiente acción interna lista dentro de la autorización vigente. Repetir mientras haya trabajo interno autorizado por atender, incluidas recuperaciones y acciones independientes. La Tribu sólo puede detener la ejecución global cuando todo el trabajo restante dependa de una intervención exclusiva del PO, con solicitud exacta y condición de reanudación registradas. Al completar desarrollo y QA, preparar la recomendación y solicitar la orden expresa de cierre; CLOSED sólo se registra después de esa orden. No crear trabajo ficticio, repetir pruebas completadas ni promover QA por esta regla.

**Selección de una acción real.** «Mantener PARTIAL/BLOCKED», «conservar el estado», «no repetir» y «esperar evidencia» son estados, límites o condiciones, no una siguiente tarea. Registrarlos en sus columnas. Al completar una revisión, retirar esa revisión de los pendientes; seleccionar el residual ejecutable o la gestión concreta del bloqueo: qué recurso/decisión falta, quién puede resolverlo y qué resultado libera el caso. Antes de pedir otra autorización, cotejar la vigente y las instrucciones posteriores del PO. Si sólo falta una intervención humana, indicar esa intervención exacta sin simular una orden técnica ejecutable. No generar revisiones repetidas para rellenar la tabla ni convertir una restricción en una prohibición general de continuar.

**Despacho obligatorio al publicar.** La orden escrita al pie no inicia por sí misma al responsable. El rol que publica debe ejecutarla en su propio turno cuando corresponda o realizar la llamada efectiva de asignación al ejecutor autorizado, verificar inicio/acuse y esperar/procesar el resultado según el ciclo completo. No cerrar sólo con la tabla ni con la orden escrita. Ante una dependencia real, despachar la acción concreta autorizada de desbloqueo; si requiere exclusivamente al PO, entregar la solicitud exacta y conservar el bloqueo. Nunca afirmar ejecución de una tarea bloqueada, duplicar encargos activos ni ampliar alcance, destinos, candidata o autorizaciones.

**Comprobación de continuidad.** Una prueba de esta regla debe acreditar: tabla global y pie completos; encargo entregado; inicio real; resultado recibido; procesamiento por Coordinator; tabla actualizada y siguiente acción efectivamente iniciada; si se detuvo la Tribu, acreditar que todo el trabajo restante depende de una intervención exclusiva del PO, con solicitud concreta y condición de reanudación. Publicar la tabla, observar sólo el inicio o recibir un resultado sin procesarlo es comprobación parcial, nunca prueba completa de continuidad. No crear monitores ni automatizaciones persistentes para suplir este ciclo.

No cierres el turno con una orden interna que nadie inició ni quedó en cola confirmada. Si la ejecución sigue en el mismo turno, entrega su resultado en una actualización posterior y aplica esta misma comprobación antes de publicar la tabla final. Cuando exista trabajo delegado procesable pendiente, aplica además la espera y el retorno obligatorios de este ciclo completo.

**Traspaso a Tester solo cuando la tarea requiere específicamente @Browser/IAB (no el login rutinario).** La orden debe iniciar el siguiente turno principal del mismo chat con `$faro-tester` y `@Browser`; no delegar a un subagente ni transferir IDs de pestaña o sesiones desde el turno de Coordinator. Tester inicializa el navegador en su propio turno y hace la comprobación descrita en [QA_LOGIN_DEV.md](QA_LOGIN_DEV.md). El envío de una orden no acredita acceso al navegador. Si el navegador no está disponible tras una apertura directa en ese turno, registra el error y detén solo ese caso; Coordinator no vuelve a despachar la misma comprobación sin un cambio de capacidad y sigue con el QA independiente. No se pide al PO rehacer el login ni exponer una pestaña sin un paso de habilitación concreto y documentado.

## Suite funcional autónoma para pruebas de chat

Aplicar [Preparación verificable antes de QA](#preparación-verificable-antes-de-qa) sin cambiar sus puertas. Para la suite de chat, Development entrega el comando del candidato y los datos reiniciables; Tester acredita ejecución desde su entorno aislado sin credenciales ni sesión del PO. Conservar la evidencia propia por capa.

El aislamiento separa producto y pruebas. Los dobles de identidad y servicios
existen solo en el ejecutor de pruebas. La suite no usa Chrome del PO, secretos,
datos reales ni producción. La integración con Google se ejecuta y registra
por separado. Solo condiciona el cierre general cuando hay un criterio de
cierre aprobado específicamente para esa integración; no condiciona la suite
funcional diaria.

## Ejecución y manejo de bloqueos en todo SPEC

**Ciclo de trabajo: analiza, desarrolla y prueba.** Con el alcance aprobado, Coordinator toma las decisiones operativas y encadena las asignaciones autorizadas sin solicitar confirmaciones de rutina. Si una sesión tiene asignados varios roles, registra cada cambio de rol y continúa en la misma sesión, sin esperar otro chat, respetando la evidencia y la independencia exigidas por el nivel. Si una prueba falla, conserva el resultado, corrige y reejecuta el caso afectado y las regresiones que correspondan. No repitas Analyze por correcciones o retests dentro del alcance; vuelve a esa etapa solo si cambia materialmente el alcance o aparece un riesgo no previsto. Pide al PO únicamente las decisiones o accesos que le corresponden y la autorización de cierre; mientras tanto, continúa con los casos no afectados.

**No agregar requisitos bloqueantes después de aprobar el SPEC.** Una vez aprobados SPEC, Plan y Tasks, Coordinator, Developer y Tester no convierten sugerencias, diagnósticos, mejoras ni comprobaciones nuevas en requisitos de avance o cierre por su cuenta. Si falla un criterio aprobado, el rol responsable corrige y vuelve a probar dentro del alcance autorizado, sin pedir otro permiso por el reintento rutinario. Si el hallazgo queda fuera del alcance y no introduce un riesgo real ni impide entregar la función principal, se registra para después y no bloquea este SPEC. Si aparece un riesgo material no previsto o la función principal no puede entregarse sin cambiar lo acordado, Coordinator describe en una línea qué recomienda, qué riesgo se aceptaría y qué hará al recibir la decisión del PO; mientras tanto, despacha los casos independientes. Si el impedimento es técnico y se puede resolver dentro del alcance, lo resuelve el equipo. Se mantienen los criterios y controles obligatorios ya vigentes, las autorizaciones expresas y las reglas de cierre; esta regla no agrega una etapa ni una aprobación.

Cuando exista un hallazgo ejecutable dentro del alcance autorizado, convertirlo en una tarea del rol dueño y ejecutarla en el ciclo actual: Coordinator ordena y asigna, Development prepara o corrige, y Tester ejecuta y registra su propio resultado cuando el nivel exige QA. No dejar una acción autorizada como mera recomendación ni afirmar independencia si ejecutó otro rol. En L1 conserva la autoverificación de Development.

Un impedimento bloquea únicamente los casos que dependen de él. Antes de escalar, intentar las alternativas ya autorizadas y continuar con todo caso independiente. Cada `BLOCKED` o `PARTIAL` identifica el caso, lo verificado, lo pendiente, los intentos realizados, el requisito concreto que falta, responsable y acción de desbloqueo. Solicitar intervención del PO solo cuando el paso requiera su acceso o decisión.

Registrar evidencia antes de avanzar: versión exacta, comando o pasos, resultado por caso y enlace a la evidencia en el reporte dueño del rol. No marcar `PASS` sin ejecución ni recomendar cierre normal si queda un criterio obligatorio pendiente. El cierre formal sigue requiriendo orden expresa del PO; una excepción conserva los resultados originales y sus pendientes.

La plantilla local `handoffs/templates/CURRENT_TASK.md` y las tres guías de rol apuntan a esta regla. No modificar por esta regla las plantillas oficiales de Spec Kit.
