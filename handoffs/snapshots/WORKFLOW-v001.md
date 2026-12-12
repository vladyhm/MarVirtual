# MarVirtualFaro — Flujo SDD y handoffs

Este es el workflow operativo local para Coordinator, Development y Tester. El detalle de bloques, registros y métricas está en [`SDD_BLOCKS.md`](SDD_BLOCKS.md). `handoffs/` registra el trabajo; no reemplaza Constitution ni los artefactos SDD aprobados.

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
- **Autorización expresa separada cuando aplique:** cambios materiales de alcance o de destino; cambios visuales específicos; secretos, permisos, infraestructura o costos fuera del alcance; migraciones, envío a DEV, producción o cierre según su regla vigente. Si el SPEC o runbook exige aprobación por SHA exacto, el hash autorizado no cubre una candidata distinta. Congelar el paquete tras `Preparar`; verificar la misma huella antes de `Enviar`. No convertir verificaciones rutinarias en nuevas solicitudes ni inferir permiso de un PASS o una instrucción documental.

Una autorización general no cubre acciones omitidas ni riesgos fuera del alcance. Detenerse ante cambio de alcance/destino, producción, secretos/credenciales, infraestructura/costos relevantes, cambio material contractual/arquitectónico, riesgo de seguridad no contemplado, acción irreversible no declarada o bloqueo que requiere decisión humana. Producción nunca se usa como entorno de pruebas. Sólo el Product Owner usuario dueño de este proyecto puede autorizar cierre formal y debe ordenarlo explícitamente en el chat vigente; ningún estado `PASS`, reporte, agente ni interpretación del Coordinator sustituye esa orden.

El PO puede ordenar `CLOSED` como excepción aun con QA `PARTIAL`/`BLOCKED` o sin `READY_TO_CLOSE`. Coordinator registra la orden, los casos pendientes y la aceptación del riesgo residual como excepción PO; conserva los estados y dictámenes originales y no los convierte en `PASS`/`QA_PASSED`. Sin instrucción explícita del PO, no se cierra.

`AUTHORIZATIONS.md` conserva append-only decisiones y excepciones; su ausencia de un ID exclusivo DEV/QA no bloquea tareas ya cubiertas por aprobación vigente. Registrar ahí autorizaciones materiales, cambios de alcance/destino/periodo, acciones manuales y cierre; no duplicar una entrada para cada ejecución rutinaria.

## SPEC que modifica la API unificada

Aplicar el flujo permanente de la Constitution y el runbook
`C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md`: código fuente en
`D:\Proyectos\API_dev`; Mac mini como DEV; no editar código del contenedor ni
mantener API separadas para HINEBA/Faro. Antes del primer cambio, traer la API
activa con `Mantarraya-Dev.ps1 -Accion Traer` a una carpeta aparte y comparar sin
sobrescribir el código Windows. Resolver y registrar el mapeo a Docker de
`Mantarraya.Auth.Api`, `Utilerias` y `Hineba.AlphaInventory` antes de empaquetar.

Development entrega pruebas y regresiones, commit o SHA-256 del paquete, salida
de `Preparar` y, si el SPEC autoriza el despliegue, evidencia de `Enviar`, misma
huella del paquete, versión/imagen activa, Swagger y reversión si aplicó. Tester
comprueba el flujo desde Angular local mediante proxy `/api` al túnel
`127.0.0.1:15009` y verifica la versión de DEV contra el paquete declarado.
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

El resultado debe confirmar la base y el usuario efectivos. `Get-Secret` no es un requisito. Si no está disponible, Development verifica con el custodio si existe otro lector ya autorizado para el flujo y la sesión actuales; puede tomar como referencia el [preflight comprobado de SPEC 005](005-explorador-accesos/evidence/sql-preflight-20261202.md). No reutilizar una sesión personal ni presumir que la autorización anterior cubre el SPEC actual. Si no se puede usar un lector autorizado, registrar la habilitación concreta que falta y continuar los casos que no dependen de SQL. Si la SPEC incluye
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
No depender de la sesión o equipo del PO ni guardar secretos en repositorio o evidencia. Si falta una dependencia, devuelve el bloqueo al responsable concreto. Los
casos independientes pueden avanzar sin esperar ese bloqueo.

La puerta de entrada de QA debe quedar sin casos obligatorios bloqueados por
falta de preparación. Los resultados se registran aparte de la preparación:
ejecutado con error=`FAIL`, no ejecutado=`BLOCKED`, parcialmente demostrado=
`PARTIAL`. Ninguno equivale a `PASS`. No duplicar reportes ni borrar casos para
alcanzar cierre. `PO_MANUAL` sólo aplica si se acordó desde el Plan. En L1,
Development deja la evidencia requerida y no invoca Tester; en L2/L3, Tester
conserva QA independiente.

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

Toda entrega o detención SDD termina con esta tabla, también cuando reporta Developer o Tester:

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Acción concreta y verificable | Coordinator, Developer, Tester o PO (Vladimir): uno por fila | Listo / pendiente / en curso / bloqueado, con requisito y evidencia cuando apliquen | No, o sí: acción exacta que se pide al PO |

La columna **Responsable** admite exclusivamente estos cuatro valores, escritos tal cual: `Coordinator`, `Developer`, `Tester` y `PO (Vladimir)`. El rol interno `Development` se publica como `Developer`; `Product Owner`, `PO` o `Vladimir` se publican como `PO (Vladimir)`. Los nombres internos de agentes, carpetas y skills no cambian.

No publicar nombres de personas, equipos ni roles adicionales en esa columna. Si un pendiente requiere una intervención externa o un rol no reconocido (por ejemplo, operador de Mac, custodio o administrador de Entra), asignar la **revisión** a `PO (Vladimir)` y consignar el acceso, la persona o la capacidad requerida en **Estado / condición**. En **Acción manual del Product Owner**, indicar si debe decidir, autorizar, canalizar o intervenir. No suponer que el PO ejecutará la tarea técnica ni que el acceso ya está aprobado. Si el equipo puede obtener el requisito dentro del alcance autorizado, conservar al rol interno que ejecuta el paso y describir el requisito en su condición.

Antes de publicar, validar cada celda de **Responsable** contra esos cuatro valores y corregir las demás. Si no hay pendientes, anotarlo fuera de la tabla; si corresponde solicitar cierre, registrar la acción real con su responsable. La tabla describe los pasos pendientes; no implica despacho automático, autorización ni cambio de las puertas SDD.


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

Cuando exista un hallazgo ejecutable dentro del alcance autorizado, convertirlo en una tarea del rol dueño y ejecutarla en el ciclo actual: Coordinator ordena y asigna, Development prepara o corrige, y Tester ejecuta y registra su propio resultado cuando el nivel exige QA. No dejar una acción autorizada como mera recomendación ni afirmar independencia si ejecutó otro rol. En L1 conserva la autoverificación de Development.

Un impedimento bloquea únicamente los casos que dependen de él. Antes de escalar, intentar las alternativas ya autorizadas y continuar con todo caso independiente. Cada `BLOCKED` o `PARTIAL` identifica el caso, lo verificado, lo pendiente, los intentos realizados, el requisito concreto que falta, responsable y acción de desbloqueo. Solicitar intervención del PO solo cuando el paso requiera su acceso o decisión.

Registrar evidencia antes de avanzar: versión exacta, comando o pasos, resultado por caso y enlace a la evidencia en el reporte dueño del rol. No marcar `PASS` sin ejecución ni recomendar cierre normal si queda un criterio obligatorio pendiente. El cierre formal sigue requiriendo orden expresa del PO; una excepción conserva los resultados originales y sus pendientes.

La plantilla local `handoffs/templates/CURRENT_TASK.md` y las tres guías de rol apuntan a esta regla. No modificar por esta regla las plantillas oficiales de Spec Kit.
