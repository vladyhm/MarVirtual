# HMS vigente — SPEC 006 Portapapeles visual del chat

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **SPEC/nivel:** `specs/006-portapapeles-visual-chat/`, L3.
- **Origen/destino actual:** Coordinator → Development, mismo chat; sólo bloque B-006-001.
- **Estado:** `IN_DEVELOPMENT` para preparación B-006-001. Los bloques consumidores no se promocionan hasta satisfacer sus dependencias.
- **Último ciclo:** PO aprobó el paquete e inicio el 2026-12-02T16:04:20-06:00 · America/Mexico_City; aprobación `PO-006-DEV-001`. B-006-001 entra a `READY_FOR_DEV` y luego `IN_DEVELOPMENT`; estado y autorización registrados en `EXECUTIONS.md`.
- **Autorización:** SPEC/Plan/Tasks y actividades declaradas conforme a `AUTHORIZATIONS.md`; destino local Angular, API oficial Windows y comprobaciones DEV con límites explícitos. `Enviar` T026, SQL, producción, `.env.dev`/Azure, commit/push excluidos.
- **Referencias:** SPEC/Clarify/Plan/Tasks, `contracts/clipboard-chat.md`, `data-model.md`, `research.md`, `visual-map.md`, `quickstart.md`, `tests/test-plan.md`, `analysis.md` en el paquete.
- **Criterios:** FR-001..024 y SC-001..009; 27 casos CT-006-01..27. Checklist documental 16/16.
- **Decisiones:** sólo selecciones temporales; historial/contexto/borrador/chat actual conservados. Badge plano nativo `badge bg-secondary` de plantilla por Q-003; no Primary ni estilos inventados.
- **Evidencia actual:** lectura de fuentes y capturas PO, `EVIDENCE_INDEX.md`; no evidencia de ejecución de producto ni dictamen Tester.
- **Bloque en curso:** B-006-001, T001–T005. T001 PASS: Git de plataforma revalidado; `API_dev` Git `NO_DISPONIBLE`; copia Mac por SSH desde `192.168.3.188` comparada. Auth: 116 comunes iguales/14 archivos locales adicionales; Utilerias 6/6 iguales; AlphaInventory 2/2 iguales. T002 fuentes/computed pendiente; T003–T004 harness/fixtures; T005 smoke pendiente.
- **Siguiente responsable:** Development ejecuta B-006-001; Coordinator conserva control de cambios HMS/estado y futuros handoffs L3. Tester no ha sido asignado y no hay acuse.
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
| Smoke Development | NO EJECUTADO. |
| Acuse independiente Tester | NO EXISTE; todavía no se asignó ejecución. |
| Preparación y resultado funcional | Separados: preparación BLOCKED, producto no ejecutado; no PASS/READY_FOR_QA. |

## Comando contractual para el futuro preflight

**No existe todavía el script; no ejecutado.** Se implementa en T004 después de
aprobación. No se presenta como entrega técnica lista:

```powershell
pwsh -NoProfile -File specs/006-portapapeles-visual-chat/tests/Invoke-Spec006ClipboardSuite.ps1 -Mode Preflight -ReportDirectory handoffs/006-portapapeles-visual-chat/evidence/QA-preflight-001
```

Tester registrará aquí comando real, candidato/versión/hash, navegador/perfil,
reset y evidencia del arranque propio lista→selección→caja→inserción sin envío.
Sin ese acuse Coordinator no promueve READY_FOR_QA ni IN_QA. Abrir URL no basta.

## API / SQL

El diseño propone extensión aditiva de proyección RAG en `../API_dev/`,
manteniendo request/endpoints/autorización. Sin SQL nuevo ni lectura SQL DEV en
esta etapa. Si se aprueba implementación: T001 trae/compara referencia Mac antes
de editar; T025 valida mapping/paquete SHA/Preparar; T026 Enviar sólo con alcance
DEV aprobado; T031 comprueba desde Angular y conserva límites de integración.
El preflight SQL permanente se exige si un alcance posterior lo necesita; no
se toma como satisfecho por reportes anteriores.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar preparación local del bloque B-006-001 | Development | `IN_DEVELOPMENT`; T001–T005; integración por túnel permanece BLOCKED | No: cubierto por `PO-006-DEV-001`; sin T026 `Enviar`. |
