# Registro de coordinación — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

| Evento | Actor / tipo | Estado anterior → nuevo | Motivo / entrega | Autorización / destino |
|---|---|---|---|---|
| SDD-006-001 | Coordinator / documental | Sin paquete → DRAFT | Specify/Clarify/Plan/Tasks/matriz/Analyze elaborados; decisiones Q-001..003; 7 bloques/32 tareas/27 casos. | PO-006-SDD-001 y PO-006-LIMIT-001; documentos locales. |
| SDD-006-002 | Coordinator / documental | DRAFT → DRAFT | 2026-12-02T15:49:32-06:00 · America/Mexico_City. Clarify → Plan → Tasks → Analyze reejecutados secuencialmente; scripts documentales oficiales y revisión de artefactos, sin ejecución de producto. Evidencia `SDD_RUN.md`; snapshots previos preservados. | PO-006-SDD-002; sólo documentos/auxiliares locales. |

Ejecuciones DEV=0, QA=0. No se emitió ID DEV/QA ni se simuló transferencia a
otro rol. El apoyo de investigación fue sólo lectura. Git `main`, HEAD
`469a8b19274cc729180b4f3e11f6936b812d645d`; cambios previos conservados.
Tiempo activo NO MEDIBLE. No commit/push ni ejecución de producto.

| DEV-006-001 | B-006-001 / T001, T005 | 2026-12-02T16:04:20-06:00 · America/Mexico_City | PO aprobación + Development preflight | `DRAFT` → `READY_FOR_DEV` → `IN_DEVELOPMENT` (sólo B-006-001) | PO-006-DEV-001; destinos/límites fijados en CURRENT_TASK. Git MarVirtualPlatform `main` / `469a8b19274cc729180b4f3e11f6936b812d645d`; túnel comunicado `192.168.3.188:15009` | B-001 autorizado. TCP al túnel no conectó desde este entorno; T001 API Traer/comparación pendiente antes de primer cambio API. No producto editado en este evento. |

| DEV-006-002 | B-006-001 / T001 | 2026-12-02T16:09:32-06:00 · America/Mexico_City | Development / lectura + comparación | `PARTIAL` → `PASS` T001 | PO-006-DEV-001; peer SSH Mac `192.168.3.188`; sin escritura a fuentes | `Traer` PASS; tar SHA-256 `B21729921309BD5D1BEE100C39997AD75F9D0F63D0BFF950E00DFF6E832401CB`. Auth 116 comunes iguales/14 sólo local; Utilerias 6 iguales; AlphaInventory 2 iguales. `API_dev` Git `NO_DISPONIBLE`. Corrige la inferencia del evento DEV-006-001: `:15009` era puerto incorrecto para probar en la IP peer y los sockets están restringidos en sandbox. El forward local queda sin probar. Ningún archivo de producto modificado. |

| DEV-006-003 | SPEC006 / implementación local y smoke | 2026-12-02T16:44:20-06:00 · America/Mexico_City | Development / código + verificación sintética | `IN_DEVELOPMENT` | PO-006-DEV-001; Angular local, API_dev local, Edge headless; límites existentes | Angular build desarrollo y harness PASS; `npm run test -- --watch=false` 4/4; runner SPEC006 9 checks PASS y evidencia `evidence/DEV-angular-smoke.json`; API `--spec006-catalog` 10/10 PASS. Implementadas referencias tipadas/selecciones/inserción/lifecycle y contrato aditivo. Runner cierra procesos/perfil propio. No HTTP hacia la Mac, SQL, despliegue, `Enviar`, commit/push. Falta Tester independiente y dependencia de fuentes originales para QA visual. |

| COORD-006-003 | SPEC006 / conciliación de autorización y estado | 2026-12-02T16:39:16-06:00 · America/Mexico_City | Coordinator / revisión documental posterior a Development | `DRAFT` (al término de Analyze) → `IN_DEVELOPMENT` (PO-006-DEV-001 ya registrado) | Aprobación PO expresa; código/evidencia permanecen bajo propiedad Development; no dictamen QA | Actualizados estado de Plan/Tasks/SPEC, estado general y handoff para reflejar avances y gaps. T001 PASS; T002–T006 parciales; T007–T008 y tareas UI enumeradas con evidencia. QA formal/preflight continúa BLOCKED; `READY_FOR_QA=NO`. Sin `Enviar`, SQL, commit/push ni cierre. |

| COORD-006-004 | Asignación Tester preliminar | 2026-12-02T16:44:20-06:00 · America/Mexico_City | Coordinator → Tester, mismo chat | QA formal sigue fuera de puerta; se asigna sólo preprueba de arranque sintético pre-READY por instrucción expresa PO | PO-006-DEV-001; `CURRENT_TASK.md`; alcance limitado al runner Angular aislado. No probar API HTTP/DEV, no editar código y no presentar como CT-006-26 completo. Tester registra su evidencia/reporte propios. |

| DEV-006-004 | Corrección de limpieza del runner SPEC006 | 2026-12-02T16:47:41-06:00 · America/Mexico_City | Development / retest técnico del mismo smoke | `IN_DEVELOPMENT` | Hallazgo inicial TEST-006-001; PO-006-DEV-001; sólo runner local | Se cambió el orden de terminación del proceso Edge y el árbol Angular; perfil se elimina después de esperar cierre y el JSON se escribe únicamente tras completar la limpieza. Retest Developer exit code 0, 9/9 checks; evidencia `evidence/DEV-angular-smoke.json`. Retest independiente Tester pendiente. Sin SQL/API HTTP/despliegue/`Enviar`/commit/push. |

| COORD-006-005 | Reasignación de retest Tester | 2026-12-02T16:47:41-06:00 · America/Mexico_City | Coordinator → Tester, mismo chat | Primer comando Tester FAIL por `EBUSY`; runner corregido por Development; retest asignado | `TEST_REPORT.md`, `DEV_REPORT.md`, `CURRENT_TASK.md`; mismo smoke y fixtures. Tester escribirá JSON nuevo sin sobrescribir `TESTER-angular-smoke.json`. QA formal y CT-006-26 siguen fuera de puerta. |

| TEST-006-001/002 | Preprueba autónoma de flujo sintético | 2026-12-02T16:46:21-06:00 / 2026-12-02T16:48:53-06:00 · America/Mexico_City | Tester / ejecución independiente en Edge headless | Intento 001 FAIL por `EBUSY`; retest 002 PASS 9/9 checks y exit code 0 | `TEST_REPORT.md`; JSON separado de ambos intentos en `evidence/`. Tester verificó los nueve escenarios pedidos con mocks sintéticos y Google Fonts bloqueado. No es ejecución formal de los 27 CT; formal READY_FOR_QA/IN_QA continúa NO por candidato/manifiesto/visual/API DEV faltantes. |

| COORD-006-006 | Recepción de reporte Tester y conciliación preliminar | 2026-12-02T16:48:53-06:00 · America/Mexico_City | Tester → Coordinator, mismo chat | Preprueba documentada; `IN_DEVELOPMENT` se conserva | `TEST_REPORT.md`, `QA_COVERAGE.md`, `evidence/TESTER-angular-smoke*.json`. Los escenarios pedidos por PO pasan en retest independiente; 13 CT PARTIAL/14 BLOCKED/0 PASS formal. CT-006-26 formal y CT-006-27 siguen BLOCKED; no READY_FOR_QA/IN_QA. |

| COORD-006-007 | Asignación Tester de assertion ampliada | 2026-12-02T16:54:46-06:00 · America/Mexico_City | Coordinator → Tester, mismo chat | Se amplió runner con assertion de cajas vacías después de reabrir chat tras logout; retest Tester requerido antes de actualizar dictamen | `DEV_REPORT.md`, `CURRENT_TASK.md`; evidencia Tester debe ir a `evidence/TESTER-angular-smoke-retest-02.json`. QA formal sigue fuera de puerta. |

| DEV-006-005 | Logout seguido de reentrada vacía | 2026-12-02T16:54:46-06:00 · America/Mexico_City | Development / verificación técnica | `IN_DEVELOPMENT` | Corrección adicional del runner en alcance autorizado | Agrega assertion para reabrir chat tras logout y comprobar seis cajas vacías; Development PASS, 9/9 checks, evidencia actualizada `evidence/DEV-angular-smoke.json`. |

| TEST-006-003 | Retest independiente de logout/reentrada | 2026-12-02T16:55:45-06:00 · America/Mexico_City | Tester / Edge headless aislado | PASS del recorrido sintético pedido; `IN_QA` no iniciado | `TEST_REPORT.md`; `evidence/TESTER-angular-smoke-retest-02.json`. 9/9 assertions, exit code 0 y cleanup PASS. Primer `EBUSY` y retest anterior quedan conservados. Formal CT-006-26/27 siguen BLOCKED por inputs/candidato/integración. |

| COORD-006-008 | Conciliación del retest ampliado | 2026-12-02T16:55:45-06:00 · America/Mexico_City | Tester → Coordinator, mismo chat | Resultados sintéticos confirmados; `READY_FOR_QA=NO`, `IN_QA=NO` | Actualizados `CURRENT_TASK.md`, `TEST_REPORT.md`, `QA_COVERAGE.md` y `EVIDENCE_INDEX.md`. 13 CT PARTIAL/14 BLOCKED/0 formal PASS; Swagger disponible pero integración funcional no verificada. |
