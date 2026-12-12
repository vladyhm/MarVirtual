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

Mantener `CURRENT_TASK.md` como estado vigente; un DEV y un QA report consolidado por bloque/ciclo; y los registros `EXECUTIONS.md`, `DEFECTS.md`, `QA_COVERAGE.md`, `EVIDENCE_INDEX.md` en `handoffs/{SPEC}/`. Antes de actualizar archivos vigentes, preservar snapshot completo con versionado canónico; nunca borrar o sobrescribir historial.

Los casos QA admiten únicamente `PASS`, `FAIL`, `PARTIAL`, `BLOCKED`. Cada caso conserva ID, requisito, ejecutor/fuente, fecha, evidencia y limitaciones. Evidencia `PO_MANUAL` se identifica como tal y jamás se transforma en PASS independiente del Tester. Las marcas de tareas completadas no son resultado de QA.

## Handoffs entre roles, chats y automatización

Los tres roles —Coordinator, Development y Tester— trabajan por defecto en el mismo chat de Codex para compartir contexto. Coordinator anuncia en ese chat cada handoff interno y asigna el siguiente responsable con referencias HMS; no crea un chat separado sólo para Tester. El cambio de responsable y el HMS quedan registrados en el handoff/ejecución.

La independencia QA se conserva por su trabajo y evidencia: Tester realiza sus propias comprobaciones y emite su dictamen; no se atribuye como propia una prueba de Development ni se repiten suites sin justificación. Compartir contexto o chat no equivale a compartir resultados ni a aprobarlos.

Sólo se usa otro chat si el Product Owner lo solicita o una limitación técnica lo vuelve necesario. En ese caso, Coordinator explica la causa, prepara HMS y verifica recepción/acuse antes de afirmar transferencia. No simular mensajes ni crear chats por rol. No se configuran automatizaciones persistentes, watchers o triggers por este workflow.

## Resumen al Product Owner

Toda entrega o detención del Coordinator termina con la tabla:

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| acción concreta o “Ninguno — Bloque listo para solicitar cierre” | rol responsable | listo / pendiente / bloqueado | sí/no y acción exacta |

La tabla describe el siguiente paso real; no implica que haya ocurrido un despacho automático.
