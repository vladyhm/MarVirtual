# HMS vigente — SPEC 006 Portapapeles visual del chat

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **SPEC/nivel:** `specs/006-portapapeles-visual-chat/`, L3.
- **Origen/destino actual:** Development → Coordinator, mismo chat; coordinación de los estados por bloque y handoff L3.
- **Estado:** `IN_DEVELOPMENT`. B-006-001 conserva tareas parciales de recursos/fixture/runner/integración; hay implementación local aprobada en API/Angular. No se declara bloque consumidor listo para QA.
- **Último ciclo:** PO aprobó el paquete e inicio el 2026-12-02T16:04:20-06:00 · America/Mexico_City; aprobación `PO-006-DEV-001`. B-006-001 entra a `READY_FOR_DEV` y luego `IN_DEVELOPMENT`; estado y autorización registrados en `EXECUTIONS.md`.
- **Autorización:** SPEC/Plan/Tasks y actividades declaradas conforme a `AUTHORIZATIONS.md`; destino local Angular, API oficial Windows y comprobaciones DEV con límites explícitos. `Enviar` T026, SQL, producción, `.env.dev`/Azure, commit/push excluidos.
- **Referencias:** SPEC/Clarify/Plan/Tasks, `contracts/clipboard-chat.md`, `data-model.md`, `research.md`, `visual-map.md`, `quickstart.md`, `tests/test-plan.md`, `analysis.md` en el paquete.
- **Criterios:** FR-001..024 y SC-001..009; 27 casos CT-006-01..27. Checklist documental 16/16.
- **Decisiones:** sólo selecciones temporales; historial/contexto/borrador/chat actual conservados. Badge plano nativo `badge bg-secondary` de plantilla por Q-003; no Primary ni estilos inventados.
- **Evidencia actual:** lecturas, comparación Mac y verificaciones de producto de Development en `DEV_REPORT.md` y `EVIDENCE_INDEX.md`; evidencia Angular `evidence/DEV-angular-smoke.json`. Tester independiente aún no ejecuta ni dictamina.
- **Bloque en curso:** B-006-001/preparación local con avances implementados autorizados. T001 PASS: Git plataforma revalidado; `API_dev` Git `NO_DISPONIBLE`; Mac `Traer` desde peer SSH `192.168.3.188`, 116 archivos API comunes iguales/14 sólo locales, Utilerias 6/6 y AlphaInventory 2/2. T003 harness y fixtures sintéticos compilados. T004 comando Node reproducible disponible (cobertura de manifiesto/computed/capturas pendiente). T005 smoke local sintético PASS. T002 recursos de fuente original ausentes; no sustituidos. El forward HTTP/API hacia Mac sigue NO VERIFICADO.
- **Siguiente responsable:** Coordinator concilia avance por bloque/gates y decide siguiente tarea; Development continúa sólo dentro de autorización/tareas aprobadas. Tester no ha sido asignado y no hay acuse independiente.
- **Snapshots:** `snapshots/` conserva SPEC/Clarify previos a correcciones, Plan/Research/Tasks/mapa visual previos a Q-003, selector previo y estado general previo. No se sobrescribió evidencia ajena.
- **Snapshots del ciclo SDD-006-002:** SPEC-v003, CLARIFY-v003, PLAN-v002, RESEARCH-v002, TASKS-v002, TEST_PLAN-v001, CONTRACT-v001, ANALYSIS-v001 y registros previos, todos en `snapshots/`. Los cambios de contrato de esta revisión son documentales, no código.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol previo con cambios; no commit/push/rama nueva.

## Preflight y acuse antes de QA

| Insumo | Estado / dueño |
|---|---|
| Peer SSH para referencia Mac | PASS: `Traer` por `192.168.3.188`, identidad fijada, copia válida y comparación registrada en DEV_REPORT. |
| Forward local de API Mantarraya DEV | NO VERIFICADO: conserva `127.0.0.1:15009` → Mac `127.0.0.1:15008`; el sandbox impide sockets. Se verifica con candidato/smoke T005/T027 desde el entorno permitido. |
| Candidato exacto / manifiesto / build / SHA / imagen / URL | BLOCKED: todavía no implementado/entregado. Development. |
| Identidad sintética de pruebas | Diseñada para harness; no disponible. Development prepara, Tester comprueba. |
| Cuenta/canal propio de integración DEV | No entregado; Development/proveedor autorizado, sin secretos en repositorio. |
| Fixture/reset | F6/H6 definidos en matriz, runner por implementar T003/T004. |
| Referencias | Figma y capturas PO disponibles; Badge nativo localizado. Fuentes locales/capturas/computed de referencia pendientes T002. |
| Smoke Development sintético | PASS: `node scripts/spec006-clipboard-smoke.mjs`; 9 checks, Edge headless y Google Fonts bloqueado. Evidencia Development en `evidence/DEV-angular-smoke.json`. |
| HTTP/API contra DEV Mac | NO VERIFICADO: forward local `127.0.0.1:15009` → Mac `127.0.0.1:15008`; la IP `192.168.3.188` identifica al peer SSH, no se probó por socket desde este entorno. |
| Acuse independiente Tester | NO EXISTE; todavía no se asignó ejecución. |
| Preparación / smoke funcional local | Smoke sintético Development PASS con evidencia; preflight del candidato y acuse independiente aún BLOCKED; no READY_FOR_QA. |

## Comando contractual para el futuro preflight

Runner disponible para arranque y recorrido sintético Angular en Edge headless:

```powershell
node scripts/spec006-clipboard-smoke.mjs
```

La ejecución Developer no equivale al preflight/arranque propio de Tester. Tester
debe ejecutar el comando desde `MarVirtualWeb/`, adjuntar su evidencia/candidato y
reportar inicio independiente antes de que Coordinator considere `READY_FOR_QA`.
El comando no prueba el forward de API DEV ni la comparación tipográfica.

## API / SQL

Development implementó extensión aditiva de proyección RAG en `../API_dev/`,
manteniendo request/endpoints/autorización; 10 pruebas sintéticas API pasan. No
se hizo SQL nuevo ni lectura SQL DEV. T025 validará mapping/paquete SHA/Preparar;
T026 Enviar sólo con alcance DEV aprobado; T031 comprueba integración Angular y
conserva límites de integración.
El preflight SQL permanente se exige si un alcance posterior lo necesita; no
se toma como satisfecho por reportes anteriores.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Coordinar cierre de preparación, gates de integración y eventual handoff independiente de QA | Coordinator | `IN_DEVELOPMENT`; smoke sintético PASS; HTTP DEV y fuentes/computed visuales pendientes | Ninguna para ejecución local ya aprobada; no T026 `Enviar` ni ampliación de destino. |
