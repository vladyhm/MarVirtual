# Handoff Mínimo Suficiente — MarVirtualFaro

## Seguimiento vigente — [SPEC-ID]

Mantener un único bloque vigente al inicio conforme a [Resumen al Product Owner](../WORKFLOW.md#resumen-al-product-owner). Conservar las actualizaciones anteriores en historial/snapshots; sus tablas no son estado actual. Completar este bloque con referencias, sin copiar reportes ni secretos.

- Configuración propia de la SPEC: identificador / proyecto y raíz / nombre del
  chat principal / referencia exacta de Codex verificada / alias Faro o Tribu
  cuando exista. No copiar el destino de una SPEC anterior:
- Corte / fecha-hora y zona / actualiza / evento:
- SPEC / nivel / bloque o alcance:
- Estado formal del flujo / autorización vigente / límites del turno:
- Candidato por componente y entorno: commit/build/SHA o manifiesto exacto,
  URL/artefacto, productor; preparado / publicado / comprobado por Tester:
- Preflight/smoke DEV, versión y evidencia:
- Acuse Tester propio antes de IN_QA, alcance, versión y evidencia
  (L1: autoverificación DEV; QA independiente no aplica):
- Tasks: completas / total y fuente; no equivalen a aceptación funcional:
- Cobertura: PASS / FAIL / PARTIAL / BLOCKED sobre total, fuente y versiones;
  casos afectados pendientes de retest; no sumar pases como QA integral:
- Fuentes: SPEC / Plan / Tasks / diseño de pruebas / matriz única de resultados /
  DEV_REPORT / TEST_REPORT aplicable:
- Por conciliar: discrepancia / fuente / responsable / acción, o ninguna:
- Snapshot anterior / resultado de la última entrega:

La tabla contiene únicamente pendientes todavía no ejecutados o el residual por ejecutar de una tarea parcial. Excluir acciones completadas y pruebas ya ejecutadas; enlazar sus reportes como antecedente. Conciliar los pendientes de todo el SPEC, incluidas dependencias y acciones futuras. Mientras el estado no sea `CLOSED`, mantener al menos una fila pendiente real: preparación, desarrollo, QA, limpieza, comprobación final o decisión de cierre, según lo que falte. Si todo lo técnico terminó, conservar la comprobación de salida o decisión de cierre pendiente; no inventar tareas ni publicar una tabla vacía.

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| Bloque + Task/caso/criterio/defecto | Acción concreta | Coordinator | PENDIENTE | Requisito, proveedor y salida verificable | Ruta/ID, productor/versión; entrega → receptor y acuse real | No, o sí: acción exacta y motivo |

Al publicar en el chat, colocar inmediatamente debajo de la tabla la única orden imperativa definida en WORKFLOW. No dar por iniciada una orden escrita ni detener tareas independientes por un bloqueo focal. Si no hay acción técnica factible, identificar la gestión o intervención concreta que libera el bloqueo con su responsable; no usar una frase de estado como siguiente tarea. En revisión documental o prueba de publicación, declarar antes de la tabla el alcance del turno. Sólo informar SPEC cerrado con orden PO y CLOSED registrados.

**Continuidad ante bloqueos:** todo bloqueo interno genera una acción de preparación, diagnóstico o corrección con responsable, evidencia y condición de salida. La Tribu sigue con lo independiente. Sólo detener globalmente cuando todo el trabajo restante dependa de una intervención exclusiva del PO. Antes de esa detención, registrar los pendientes afectados, alternativas autorizadas intentadas, qué debe resolver exactamente el PO y qué resultado permitirá reanudar; al recibirlo, verificarlo y continuar sin confirmaciones rutinarias. Una limitación técnica o un despacho no confirmado se atiende como recuperación, no como motivo suficiente para finalizar. Conservar los límites de plataforma, permisos y alcance; si ninguna vía autorizada resuelve el impedimento, especificar la intervención del PO. Respetar sus órdenes expresas de detener y el alcance limitado de una revisión documental.

## HMS y transferencia vigente

Aplicar el **ciclo completo obligatorio** de WORKFLOW: asignar, ejecutar, recibir resultado, actualizar tabla y asignar siguiente tarea. El pie es una sola orden: «[skill del responsable], ejecuta [siguiente acción concreta pendiente, con ID] y entrega [resultado/evidencia]». La última línea comienza directamente con la skill y contiene «ejecuta»; no usar los prefijos «Siguiente tarea:», «Responsable:», «Ejecutar:», «Entregar:» ni «Despacho:». Esta misma redacción se exige al publicar una tabla de prueba. Para intervención exclusiva del PO, nombrar al PO y la decisión concreta. Registrar estado y despacho en la tabla o antes de ella. «Mantener PARTIAL», «no repetir» y «esperar evidencia» no son acciones; seleccionar el residual o la gestión específica de desbloqueo. Registrar el retorno y su procesamiento antes del siguiente despacho. Coordinator espera los resultados delegados procesables antes de finalizar; el arranque por sí solo no completa la coordinación. Publicar la tabla requiere despachar realmente la orden autorizada, confirmar inicio/acuse y procesar el retorno; escribir la orden no activa al responsable. No imponer «sólo publicación» o «despacho no solicitado» por iniciativa propia ni heredar esa restricción de una prueba anterior sustituida por ejecución. Respetar una instrucción expresa vigente del PO de no ejecutar o detener y los bloqueos reales.

Derivar estos campos del mismo bloque vigente; no mantener otro estado o candidato en paralelo. En la tabla, reemplazar el rol/estado de ejemplo por un único valor permitido de WORKFLOW.

- SPEC:
- Nivel: L1 / L2 / L3
- Origen:
- Destino:
- Estado:
- Autorización y alcance: ruta o ID recuperable.
- Referencias a archivos modificados: rutas o IDs; no copiar contenido.
- Criterios aplicables: IDs recuperables.
- Evidencia: rutas o IDs y productor.
- Bloqueos, límites y siguiente responsable:
- Si cambia API: código Windows oficial `D:\Proyectos\API_dev`, DEV Mac,
  referencia activa `Traer`, mapeo de staging, commit/SHA-256, estado `Preparar`
  / `Enviar` y versión esperada para QA:
- Historial/snapshot previo: ruta o `No aplica`.
- Entrega: emisor → receptor, fecha/zona, alcance/casos y candidata; evidencia:
- Recepción/acuse: referencia real o no confirmado; inicio efectivo separado
  (ejecución/turno/acuse de inicio), o no iniciado:
- Retorno previsto: reporte dueño, evidencia y condición para el siguiente rol:

HMS no acredita envío ni acuse. Para L2 Development→Tester directo exige la
autorización específica del PO, `READY_FOR_QA`, DEV_REPORT/criterios localizables,
sin bloqueo material, chat identificado y acuse verificable. L3 conserva el
handoff completo que requiera el riesgo; L1 no transfiere a Tester.

## Preflight y acuse antes de IN_QA

- Candidato exacto (commit/build/SHA, URL o artefacto):
- Cuentas/roles entregados mediante canal autorizado (sin credenciales aquí):
- Fixture sintético y pasos/comando de reset:
- Referencias visuales aprobadas y ubicación:
- Smoke de Development sobre el mismo candidato:
- Acuse de Tester desde entorno propio: candidato abierto [sí/no], login con
  roles requeridos [sí/no], reset reproducido [sí/no], referencias accesibles
  [sí/no], fecha/zona, evidencia:
- Preparación (estado/owner) separada del resultado funcional:
- Bloqueos y acción correctiva/owner:

No marcar `IN_QA` en L2/L3 sin acuse de Tester. Abrir URL no basta para probar
un flujo Angular. No usar sesión/equipo del PO ni guardar secretos.

## Preflight SQL DEV (si la SPEC consulta o migra)

Regla y comando sin secretos: [`WORKFLOW.md`](../WORKFLOW.md#preflight-sql-dev-para-spec-que-requieren-consultar-o-migrar).

- Entorno que ejecuta el trabajo / fecha y zona:
- Conexión independiente desde el proceso de Development, sin reutilizar una sesión interactiva:
- Túnel/puerto comprobado:
- Herramienta y comando sin secretos:
- Destino / base confirmada:
- Usuario efectivo confirmado por consulta read-only:
- Permisos mínimos requeridos por migración / verificación read-only (si aplica):
- Resultado: `PASS` / `FAIL` / `BLOCKED` / `NA`:
- Si falla: clase concreta (túnel / secreto no accesible / permiso), responsable,
  acción correctiva y tareas SQL bloqueadas:
- Pruebas independientes de SQL que continúan:
- Evidencia (sin contraseña, tokens ni valores de secretos):

Antes de ejecutar una migración aprobada, repetir la confirmación de destino,
base y usuario en la misma sesión `sqlcmd`; ejecutar solo el script autorizado
para DEV. No usar `sa`, autenticación integrada ni elevación automática.

## Ejecución y bloqueos por caso

Regla permanente: [`WORKFLOW.md`](../WORKFLOW.md#ejecucion-y-manejo-de-bloqueos-en-todo-spec).

| Caso/criterio | Rol ejecutor | Versión | Comando/pasos | Resultado (`PASS`/`FAIL`/`PARTIAL`/`BLOCKED`) | Qué se verificó | Qué falta / intentos | Requisito y responsable | Acción para desbloquear | Evidencia/enlace | Casos independientes que continúan |
|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | |

No atribuir a Tester una ejecución de Development ni marcar `PASS` sin evidencia de ejecución. Los reportes permanecen separados por rol y el cierre formal requiere autorización expresa del PO.
