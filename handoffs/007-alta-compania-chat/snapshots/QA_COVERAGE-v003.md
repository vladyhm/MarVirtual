# Cobertura independiente vigente — SPEC007

**Fecha/zona:** 2026-12-07T23:30-06:00, America/Mexico_City. **Productor:** Tester en este chat (runtime raíz para IAB; ejecutor focal `tester_spec007_provider` para E-ISO). Matriz de 24 casos conservada. Estado provisional, sin recomendación de cierre. Los PASS técnicos de Developer se enlazan en el HMS y no se suman a esta cobertura.

**Versiones:** E-UI r5 y cotejo completo r6/r8 observados por Tester; originales directos y CSS idéntico. E-ISO API assembly247B188E…/SQLF9062769… ejercitados por Tester. DEV tar751 desplegado por Developer y smokeHTTP real con reset5/10 completado; Tester realizó negativo API propio. La imagen no fue medida por Tester: Estado solo publica disponibilidad Swagger. IAB DOM/AX respondió; entrada nativa Windows devuelve parada por Escape, sin atribución a Google.

| AC-007 | Estado independiente vigente | Evidencia propia y alcance faltante |
|---|---|---|
| 01 | PASS E-UI | Cinco marcos32×32/radio6/paletaUsuarios y plus dentro/debajo, Dispositivos ámbar sinplus, Q004 y etiqueta/foco; ambos tamaños y Inter cargada en r6/r8. |
| 02 | PASS E-UI | PreClinic original contra Faro, normal/hover/foco/disabled directo, Inter12px/600 y medidas coincidentes en1440×900/390×844; TEST-007-UI-003. |
| 03 | PASS E-UI r5 | Ratón/Enter/Espacio, comando exacto/foco y contadores sin envíos en ambos tamaños. |
| 04 | PASS E-UI r5 | Borrador diferente conservado con aviso, comando idéntico sin duplicación, cero envíos en ambos tamaños. |
| 05 | PARTIAL | UI de otras cuatro entidades PASS; API directa de otra entidad e invariantes DEV pendientes. |
| 06 | PARTIAL | E-ISO401/403/403. Negativo API DEV propio: A-SIN login200, pantallas0, listado403, alta directa403 y sin sesión401, logout200, conteos5/10 intactos. Falta WEB/control positivo integrado; imagen remota no observable por Estado. |
| 07 | BLOCKED | Captura de campos faltantes conservando el otro valor no ejercitada aún por Tester integrado. |
| 08 | BLOCKED | Límites/UTF-16/espacios en recorrido completo pendientes de ejecución propia. |
| 09 | PARTIAL | Colisión Code/Name al confirmar409 y snapshot conserva otro valor en E-ISO. Falta matriz activo/inactivo/CI_AS y Angular/DEV. |
| 10 | BLOCKED | Resumen exacto y botones antes de alta todavía sin recorrido propio integrado. |
| 11 | PARTIAL | Revisión incorrecta409 E-ISO; editar borrador en E-UI deshabilita Aceptar y avisa nuevo resumen. Edición/revisión nueva y acción anterior contra Angular/DEV pendientes. |
| 12 | BLOCKED | Rechazo ordinario sin guardado no ejercitado aún por Tester integrado; carrera de rechazo no sustituye este caso. |
| 13 | PARTIAL | E-ISO confirmación200/COMMITTED, una fila y cero vínculos. Falta Angular→API→SP→DEV con verificación propia. |
| 14 | PARTIAL | E-ISO revocación del propietario después de READY403/0 con mismo JWT; sesión vencida/firma inválida/identidad incompleta401/0. Falta sesión y UX integrada DEV/Angular. |
| 15 | PARTIAL | Dos CONFIRM simultáneos E-ISO: mismo ID/una fila. E-UI busy ambos controles disabled y confirm1/writes0 antes de liberar; falta recorrido real Angular/DEV. |
| 16 | PARTIAL | Commit y fila acreditados antes de IOException local, retry/STATUS mismo resultado y una fila en E-ISO. Falta recuperación Angular/DEV. |
| 17 | PARTIAL | Dos operaciones simultáneas con mismo Code y luego mismo Name: una alta y un error, otro campo conservado en E-ISO. Falta recorrido/controles DEV/Angular. |
| 18 | PASS E-ISO | Fallo real postINSERT/precommit503 genérico, rollback compañía0/READY. La fila de la matriz exige E-ISO; se corrige la exigencia WEB adicional del primer reporte, que se conserva como histórico. |
| 19 | PARTIAL | E-ISO otra persona y otra conversación404 sin snapshot, original intacto. Falta histórico/recarga/cancelación desde Angular/DEV. |
| 20 | PARTIAL | Ocho payloads explícitos de aplicaciones/usuarios/roles/permisos400 sin mutación, texto IA sin aceptación queda READY/0; fingerprint de seis tablas sintéticas intacto. Falta recorrido integrado y catálogos completos DEV. |
| 21 | FAIL histórico / retest pendiente | Consulta TURNNO falló en candidata anterior con error de disponibilidad. Los pares exactos/canónicos y referencias006 bajo751 aún no ejecutados; conservar fallo, no atribuirlo al login. |
| 22 | BLOCKED | Histórico/badges/etiquetas/contexto006 y no reejecución de altas pendientes de QA propia. |
| 23 | PARTIAL | E-ISO carrera CONFIRM/REJECT real y rechazo tardío409 trasCOMMITTED, una fila. Falta representación Angular/DEV. |
| 24 | PARTIAL | SP o destino ausentes503 y rechazo de permiso403 sin compañía ni fallback a REFA, verificados E-ISO. Falta validación del ambiente integrado DEV según su fila. |

**Fuentes propias:** `TEST_REPORT.md` secciones TEST-007-IAB-001/UI-002/UI-003; `evidence/TEST-ui/TEST-IAB-r5-20261207.json`, `TEST-IAB-r8-20261207.json`; `evidence/TEST-provider-20261207.md` y `TEST-negative-api-20261207.md`, con índices propios. AC01/02/03/04 cumplen E-UI; AC18 cumple E-ISO: cinco criterios satisfechos en sus capas, sin pase integral de la SPEC.

La ampliación focal E-ISO fue ejecutada independientemente por Tester:14/14 seguridad y4/4 concurrencia PASS; cinco bases propias retiradas y verificadas. Los casos WEB continúan exclusivamente en IAB del chat cuando esté disponible el control y el handoff correspondiente. A-SIN-CHAT tiene un fixture temporal autorizado PO-021; se retira al terminar todos sus casos y se acredita el estado basal. No se cierra T038 con este informe provisional.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparación de seguridad/concurrencia E-ISO | Developer | COMPLETADA, sin cambios de producto | Conservar fuentes/SHA y evidencia técnica entregada |
| Retest independiente E-ISO | Tester | COMPLETADO:14/14 y4/4 PASS; cinco bases retiradas | Conservar dictamen por capa y corrección de AC18; no repetir sin cambios afectados |
| Recorrido integral y regresiones WEB | Tester | Pendiente de smoke/entrega Developer y control CUA | Probar datos sintéticos y cada caso disponible en el mismo IAB |
| Conciliación y salida final | Coordinator | Aún no READY_TO_CLOSE | Revisar 24 dictámenes/versiones, limpieza y defectos; sin cierre inferido |
