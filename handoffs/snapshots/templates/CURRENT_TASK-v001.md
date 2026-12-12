# Handoff Mínimo Suficiente — MarVirtualFaro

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
