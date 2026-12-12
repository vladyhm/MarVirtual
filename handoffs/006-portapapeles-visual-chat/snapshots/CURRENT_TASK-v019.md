# HMS vigente — SPEC 006 Portapapeles visual del chat

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **SPEC/nivel:** `specs/006-portapapeles-visual-chat/`, L3.
- **Origen/destino actual:** Tester → Coordinator, mismo chat; preprueba y retest reportados, coordinación de gaps restantes.
- **Estado:** `IN_DEVELOPMENT`. B-006-001 conserva tareas parciales de recursos/fixture/runner/integración; hay implementación local aprobada en API/Angular. No se declara bloque consumidor listo para QA.
- **Último ciclo:** PO aprobó el paquete e inicio el 2026-12-02T16:04:20-06:00 · America/Mexico_City; aprobación `PO-006-DEV-001`. B-006-001 entra a `READY_FOR_DEV` y luego `IN_DEVELOPMENT`; estado y autorización registrados en `EXECUTIONS.md`.
- **Autorización:** SPEC/Plan/Tasks y actividades declaradas conforme a `AUTHORIZATIONS.md`; destino local Angular, API oficial Windows y comprobaciones DEV con límites explícitos. `Enviar` T026, SQL, producción, `.env.dev`/Azure, commit/push excluidos.
- **Referencias:** SPEC/Clarify/Plan/Tasks, `contracts/clipboard-chat.md`, `data-model.md`, `research.md`, `visual-map.md`, `quickstart.md`, `tests/test-plan.md`, `analysis.md` en el paquete.
- **Criterios:** FR-001..024 y SC-001..009; 27 casos CT-006-01..27. Checklist documental 16/16.
- **Decisiones:** sólo selecciones temporales; historial/contexto/borrador/chat actual conservados. Badge plano nativo `badge bg-secondary` de plantilla por Q-003; no Primary ni estilos inventados.
- **Evidencia actual:** lecturas/comparación Mac y reportes de Development en `DEV_REPORT.md`; Tester ejecutó el flujo, registró fallo inicial `EBUSY` y retest corregido 9/9 PASS en `TEST_REPORT.md`; ambos JSON en `evidence/`. Tester ejecutó independientemente el arranque sintético, sin acuse de candidato exacto.
- **Bloque en curso:** B-006-001/preparación local con avances implementados autorizados. T001 PASS: Git plataforma revalidado; `API_dev` Git `NO_DISPONIBLE`; Mac `Traer` desde peer SSH `192.168.3.188`, 116 archivos API comunes iguales/14 sólo locales, Utilerias 6/6 y AlphaInventory 2/2. T003 harness y fixtures sintéticos compilados. T004 comando Node reproducible disponible (cobertura de manifiesto/computed/capturas pendiente). T005 smoke local sintético PASS. T002 recursos de fuente original ausentes; no sustituidos. Swagger RAG-MarVirtual respondió HTTP 200 por forward `127.0.0.1:15009`; campos SPEC006 no observados en el servidor, integración funcional no probada.
- **Avance por bloque (sin elevar a QA):** B-006-001 PARTIAL (fuentes exactas y runner formal/manifiesto pendientes); B-006-002 PARTIAL (T007/T008 implementados, T006 parcial, T009/T010 pendientes); B-006-003 PARTIAL (seis cajas y render/select están, casos negativos/ubicaciones historial pendientes); B-006-004 PARTIAL (inserción implementada, variantes rango/límites/teclado incompletas); B-006-005 PARTIAL (cleanup probado en smoke, historial/efectos tardíos/storage no); B-006-006 PARTIAL (Badge de plantilla integrado, visual/computed/foco de teclado no cotejados); B-006-007 BLOCKED para candidato/QA formal. No se promueve ningún bloque como QA_ACCEPTED.
- **Siguiente responsable:** Coordinator concilia los checks cubiertos y resuelve preparación bloqueante. Tester queda disponible para QA L3 cuando exista handoff/candidato exacto; API/DEV sigue sin handoff.

## Asignación Tester — preflight sintético solicitado por PO

- **Asignación/alcance:** `PO-006-DEV-001` también pide demostración Tester del flujo completo Angular sintético sin Google ni navegador del PO. Coordinator asigna a Tester en el mismo chat una comprobación independiente del runner de preparación, anterior a la puerta formal, limitada al arranque y CT-006-01..20 aplicables al recorrido descrito. No autoriza cambiar código ni probar el forward HTTP/API/DEV.
- **Comando desde `MarVirtualWeb/`:**

```powershell
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-angular-smoke.json'
node scripts/spec006-clipboard-smoke.mjs
```

- **HMS/referencias:** `DEV_REPORT.md`, `specs/006-portapapeles-visual-chat/tests/test-plan.md`, `TEST_REPORT.md`. El runner abre Edge headless con perfil temporal, usa fixtures sintéticos, bloquea Google Fonts, y cierra sus propios procesos. Evidencia Developer es sólo referencia, no ejecución Tester.
- **Límite de puerta:** es una preprueba puntual del arranque por instrucción PO, no `READY_FOR_QA`, no `IN_QA`, no acuse contractual CT-006-26 (falta candidato inmutable/manifiesto/hash, referencia visual completa y reset/cuentas conforme al test-plan), y no PASS de CT-006-01..25 como suite completa. Tester registra sólo lo que ejecute y las limitaciones.

### Retest final del caso de logout

Development agregó la verificación de que, tras cerrar sesión y reabrir el chat,
las cajas están vacías. Development smoke PASS 9/9. Tester repitió el comando
de manera independiente con `SPEC006_EVIDENCE_PATH` en
`evidence/TESTER-angular-smoke-retest-02.json`; exit code 0, 9/9 PASS y limpieza
completa. Las dos ejecuciones previas permanecen como historial. TEST_REPORT y
QA_COVERAGE recibieron la actualización. La puerta formal sigue cerrada.

### Retest después de corrección del runner

Development corrigió el cierre del árbol Edge/Angular y la eliminación del perfil;
el retest Developer pasó (DEV_REPORT/evidence Developer). Tester repitió por su
cuenta el comando, con `SPEC006_EVIDENCE_PATH` en
`evidence/TESTER-angular-smoke-retest.json`; exit code 0 y 9/9 checks PASS. El
primer intento `EBUSY` y su JSON quedan conservados. Esta demostración satisface
que Tester puede arrancar el arnés local autónomamente, pero no los insumos de
CT-006-26: candidato inmutable/manifiesto/hash, referencias/computed, identidad
QA/canal y reset formal. `READY_FOR_QA=NO` e `IN_QA=NO`. Tester entregó
`TEST_REPORT.md`; Coordinator recibió el resultado y conserva la asignación QA
formal para después de resolver esas dependencias.
- **Snapshots:** `snapshots/` conserva SPEC/Clarify previos a correcciones, Plan/Research/Tasks/mapa visual previos a Q-003, selector previo y estado general previo. No se sobrescribió evidencia ajena.
- **Snapshots del ciclo SDD-006-002:** SPEC-v003, CLARIFY-v003, PLAN-v002, RESEARCH-v002, TASKS-v002, TEST_PLAN-v001, CONTRACT-v001, ANALYSIS-v001 y registros previos, todos en `snapshots/`. Los cambios de contrato de esta revisión son documentales, no código.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol previo con cambios; no commit/push/rama nueva.

## Preflight y acuse antes de QA

| Insumo | Estado / dueño |
|---|---|
| Peer SSH para referencia Mac | PASS: `Traer` por `192.168.3.188`, identidad fijada, copia válida y comparación registrada en DEV_REPORT. |
| Forward local de API Mantarraya DEV | Disponibilidad PASS: Swagger `RAG-MarVirtual` HTTP 200 en `127.0.0.1:15009`; proxy continúa a Mac `127.0.0.1:15008`. Eso no prueba que SPEC006 esté desplegado (campos no observados) ni integración con candidato. |
| Candidato exacto / manifiesto / build / SHA / imagen / URL | BLOCKED: todavía no implementado/entregado. Development. |
| Identidad sintética de pruebas | Diseñada para harness; no disponible. Development prepara, Tester comprueba. |
| Cuenta/canal propio de integración DEV | No entregado; Development/proveedor autorizado, sin secretos en repositorio. |
| Fixture/reset | F6/H6 definidos en matriz, runner por implementar T003/T004. |
| Referencias | Figma y capturas PO disponibles; Badge nativo localizado; Inter de plantilla aprobado y aplicado por Q-004. Capturas/computed de referencia y comparación siguen pendientes T002/T023. |
| Smoke Development sintético | PASS: `node scripts/spec006-clipboard-smoke.mjs`; 9 checks, Edge headless y Google Fonts bloqueado. Evidencia Development en `evidence/DEV-angular-smoke.json`. |
| HTTP/API contra DEV Mac | Forward disponible (Swagger 200); integración funcional/código SPEC006 no verificados. `192.168.3.188` identifica al peer SSH; forward local permanece `127.0.0.1:15009` → Mac `127.0.0.1:15008`. |
| Asignación/acuses Tester | Preprueba sintética completada; no existe acuse contractual del candidato para IN_QA. |
| Preparación / smoke funcional local | Smoke Development PASS y preprueba sintética independiente Tester PASS 9/9; preflight formal del candidato/API/visuales BLOCKED; no READY_FOR_QA. |

## Comando contractual para el futuro preflight

Runner disponible para arranque y recorrido sintético Angular en Edge headless:

```powershell
node scripts/spec006-clipboard-smoke.mjs
```

Development y Tester ejecutaron el comando cada uno en perfil aislado; los
resultados propios están separados en `DEV_REPORT.md` y `TEST_REPORT.md`. Tester
demostró que puede iniciar el arnés sin Google ni sesión PO. El comando no
identifica un candidato inmutable ni prueba el forward API DEV/comparación
tipográfica, que siguen bloqueando la puerta formal.

## API / SQL

Development implementó extensión aditiva de proyección RAG en `../API_dev/`,
manteniendo request/endpoints/autorización; 10 pruebas sintéticas API pasan. No
se hizo SQL nuevo ni lectura SQL DEV. T025 validará mapping/paquete SHA/Preparar;
T026 Enviar sólo con alcance DEV aprobado; T031 comprueba integración Angular y
conserva límites de integración.
El preflight SQL permanente se exige si un alcance posterior lo necesita; no
se toma como satisfecho por reportes anteriores.

## Addendum de coordinación — decisión de fuentes y avance vigente

**2026-12-02 · America/Mexico_City.** El PO emitió PO-006-VIS-003: seguir las
fuentes de la plantilla. Coordinator integró Q-004 en SPEC/Clarify/mapa/Tasks;
Development aplicó Inter a los cuatro selectores del componente, quitó los
imports exclusivos de Instrument Sans/Wix y obtuvo `npm run build --
--configuration development` PASS. No se cambiaron otros valores visuales.
Al momento de esta nota, T009 había llegado a 12 pruebas API (incluye serialización/reapertura y legacy);
En ese corte T006 seguía PARTIAL; la actualización posterior DEV-006-008 lo elevó a PASS. CT-006-23/24 permanece BLOCKED por
candidato/referencia, mediciones/capturas desktop/mobile y teclado; no se exige
descargar tres familias anteriores. T006/T009 quedan PASS para Development con
13/13 pruebas de contrato; T010 queda PASS: 12 catálogo/compatibilidad en su corrida inicial,
43 SPEC005, 7 SPEC004 y 5 multi-app. Las corridas de Tester anteriores al
cambio de fuente siguen siendo sólo evidencia funcional sintética y no cubren
fidelidad visual del nuevo candidato. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Coordinar cierre de preparación, gates de integración y eventual handoff QA L3 | Coordinator | `IN_DEVELOPMENT`; preprueba Tester 9/9 PASS; Swagger disponible; API funcional y fuentes/computed visuales pendientes | Ninguna para verificación local; no T026 `Enviar` ni ampliar destino. |

## Actualización Development — 2026-12-02 17:17-06:00

T011 PASS. Angular unitarios 8/8: referencias/versión inválida legibles sin
acción, etiqueta discordante, ID/tipo/textos inválidos, estructura inválida,
caret/rango conservando texto, inserción al final, reemplazo por tipo, límite y
cero llamada a sendMessage. T014/T015 siguen PARTIAL: falta cursor inicial y
obsoleto, además de inspección formal de requests/storage. La suite API actual
queda 13/13 para T006/T009; T010 PASS con regresiones locales declaradas.
Resultados en DEV_REPORT addenda DEV-006-008/009. CT formales no se elevan por
estos checks de Development; READY_FOR_QA=NO e IN_QA=NO.
