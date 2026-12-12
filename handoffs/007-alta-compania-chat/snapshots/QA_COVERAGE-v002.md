# Cobertura independiente vigente — SPEC007

**Fecha/zona:** 2026-12-07T23:30-06:00, America/Mexico_City. **Productor:** Tester en este chat (runtime raíz para IAB; ejecutor focal `tester_spec007_provider` para E-ISO). Matriz de 24 casos conservada. Estado provisional, sin recomendación de cierre. Los PASS técnicos de Developer se enlazan en el HMS y no se suman a esta cobertura.

**Versiones:** E-UI r5 observado por Tester; r6 disponible, sin observación todavía. E-ISO API assembly247B188E…/SQLF9062769… ejercitados por Tester; no equivale a probar el tar751 remotamente. DEV tar751 desplegado por Developer, smoke integrado en curso. Las dependencias WEB están detenidas por la parada CUA actual, sin atribución a Google.

| AC-007 | Estado independiente vigente | Evidencia propia y alcance faltante |
|---|---|---|
| 01 | PARTIAL | Marcos/paleta/glifo y Dispositivos observados en ambos tamaños r5. Falta Inter real, cotejo completo y estados. |
| 02 | BLOCKED | Falta cotejo PreClinic normal/hover/foco/disabled y fuente real en IAB. |
| 03 | PASS E-UI r5 | Ratón/Enter/Espacio, comando exacto/foco y contadores sin envíos en ambos tamaños. |
| 04 | PASS E-UI r5 | Borrador diferente conservado con aviso, comando idéntico sin duplicación, cero envíos en ambos tamaños. |
| 05 | PARTIAL | UI de otras cuatro entidades PASS; API directa de otra entidad e invariantes DEV pendientes. |
| 06 | PARTIAL | E-ISO401/403/403 bajo sesión/policy/assertion. Falta A-SIN-CHAT real propio y control positivo integrado. |
| 07 | BLOCKED | Captura de campos faltantes conservando el otro valor no ejercitada aún por Tester integrado. |
| 08 | BLOCKED | Límites/UTF-16/espacios en recorrido completo pendientes de ejecución propia. |
| 09 | PARTIAL | Colisión Code/Name al confirmar409 y snapshot conserva otro valor en E-ISO. Falta matriz activo/inactivo/CI_AS y Angular/DEV. |
| 10 | BLOCKED | Resumen exacto y botones antes de alta todavía sin recorrido propio integrado. |
| 11 | PARTIAL | Revisión incorrecta409 E-ISO. Edición/revisión nueva y acción del resumen anterior desde Angular/DEV pendientes. |
| 12 | BLOCKED | Rechazo ordinario sin guardado no ejercitado aún por Tester integrado; carrera de rechazo no sustituye este caso. |
| 13 | PARTIAL | E-ISO confirmación200/COMMITTED, una fila y cero vínculos. Falta Angular→API→SP→DEV con verificación propia. |
| 14 | PARTIAL | E-ISO revocación del propietario después de READY403/0 con mismo JWT; sesión vencida/firma inválida/identidad incompleta401/0. Falta sesión y UX integrada DEV/Angular. |
| 15 | PARTIAL | Dos CONFIRM simultáneos en dos conexiones con barrera: mismo ID COMMITTED, una fila. Falta doble clic/disabled y recorrido Angular/DEV. |
| 16 | PARTIAL | Commit y fila acreditados antes de IOException local, retry/STATUS mismo resultado y una fila en E-ISO. Falta recuperación Angular/DEV. |
| 17 | PARTIAL | Dos operaciones simultáneas con mismo Code y luego mismo Name: una alta y un error, otro campo conservado en E-ISO. Falta recorrido/controles DEV/Angular. |
| 18 | PASS E-ISO | Fallo real postINSERT/precommit503 genérico, rollback compañía0/READY. La fila de la matriz exige E-ISO; se corrige la exigencia WEB adicional del primer reporte, que se conserva como histórico. |
| 19 | PARTIAL | E-ISO otra persona y otra conversación404 sin snapshot, original intacto. Falta histórico/recarga/cancelación desde Angular/DEV. |
| 20 | PARTIAL | Ocho payloads explícitos de aplicaciones/usuarios/roles/permisos400 sin mutación, texto IA sin aceptación queda READY/0; fingerprint de seis tablas sintéticas intacto. Falta recorrido integrado y catálogos completos DEV. |
| 21 | FAIL histórico / retest pendiente | Consulta TURNNO falló en candidata anterior con error de disponibilidad. Los pares exactos/canónicos y referencias006 bajo751 aún no ejecutados; conservar fallo, no atribuirlo al login. |
| 22 | BLOCKED | Histórico/badges/etiquetas/contexto006 y no reejecución de altas pendientes de QA propia. |
| 23 | PARTIAL | E-ISO carrera CONFIRM/REJECT real y rechazo tardío409 trasCOMMITTED, una fila. Falta representación Angular/DEV. |
| 24 | PARTIAL | SP o destino ausentes503 y rechazo de permiso403 sin compañía ni fallback a REFA, verificados E-ISO. Falta validación del ambiente integrado DEV según su fila. |

**Fuentes propias:** `TEST_REPORT.md` secciones TEST-007-IAB-001 y TEST-007-UI-002; `evidence/TEST-ui/TEST-IAB-r5-20261207.json`; `evidence/TEST-provider-20261207.md`, ampliación TEST-007-PROVIDER-002, y su índice de ejecución. AC03/04 son dos criterios E-UI satisfechos en r5; AC18 satisface E-ISO. Son tres criterios cumplidos en sus capas exigidas, sin pase integral de la SPEC ni pase automático de r6.

La ampliación focal E-ISO fue ejecutada independientemente por Tester:14/14 seguridad y4/4 concurrencia PASS; cinco bases propias retiradas y verificadas. Los casos WEB continúan exclusivamente en IAB del chat cuando esté disponible el control y el handoff correspondiente. A-SIN-CHAT tiene un fixture temporal autorizado PO-021; se retira al terminar todos sus casos y se acredita el estado basal. No se cierra T038 con este informe provisional.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparación de seguridad/concurrencia E-ISO | Developer | COMPLETADA, sin cambios de producto | Conservar fuentes/SHA y evidencia técnica entregada |
| Retest independiente E-ISO | Tester | COMPLETADO:14/14 y4/4 PASS; cinco bases retiradas | Conservar dictamen por capa y corrección de AC18; no repetir sin cambios afectados |
| Recorrido integral y regresiones WEB | Tester | Pendiente de smoke/entrega Developer y control CUA | Probar datos sintéticos y cada caso disponible en el mismo IAB |
| Conciliación y salida final | Coordinator | Aún no READY_TO_CLOSE | Revisar 24 dictámenes/versiones, limpieza y defectos; sin cierre inferido |
