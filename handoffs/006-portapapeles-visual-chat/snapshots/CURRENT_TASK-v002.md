# HMS vigente — SPEC 006 Portapapeles visual del chat

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **SPEC/nivel:** `specs/006-portapapeles-visual-chat/`, L3.
- **Origen/destino actual:** Coordinator → Product Owner, revisión del paquete.
- **Estado:** `DRAFT`; Specify → Clarify → Plan → Tasks → Analyze completados documentalmente.
- **Último ciclo:** SDD-006-002, 2026-12-02T15:49:32-06:00 · America/Mexico_City; Clarify → Plan → Tasks → Analyze reejecutados en ese orden con auxiliares oficiales. Evidencia: `SDD_RUN.md`.
- **Autorización:** sólo documentación según `AUTHORIZATIONS.md`. No implementación, tests/build, SQL ni despliegue autorizados por esta entrega.
- **Referencias:** SPEC/Clarify/Plan/Tasks, `contracts/clipboard-chat.md`, `data-model.md`, `research.md`, `visual-map.md`, `quickstart.md`, `tests/test-plan.md`, `analysis.md` en el paquete.
- **Criterios:** FR-001..024 y SC-001..009; 27 casos CT-006-01..27. Checklist documental 16/16.
- **Decisiones:** sólo selecciones temporales; historial/contexto/borrador/chat actual conservados. Badge plano nativo `badge bg-secondary` de plantilla por Q-003; no Primary ni estilos inventados.
- **Evidencia actual:** lectura de fuentes y capturas PO, `EVIDENCE_INDEX.md`; no evidencia de ejecución de producto ni dictamen Tester.
- **Bloqueos/preparación:** T002 fuentes originales locales/referencias; T003–T005 runner/fixture/reset y acceso/canal de integración; candidato/smoke T024–T027. Responsables concretos en Tasks/matriz; sin decisión funcional abierta.
- **Siguiente responsable:** PO revisa; Coordinator conserva control de futuros handoffs L3. No se ha transferido a Development o Tester ni se presume acuse.
- **Snapshots:** `snapshots/` conserva SPEC/Clarify previos a correcciones, Plan/Research/Tasks/mapa visual previos a Q-003, selector previo y estado general previo. No se sobrescribió evidencia ajena.
- **Snapshots del ciclo SDD-006-002:** SPEC-v003, CLARIFY-v003, PLAN-v002, RESEARCH-v002, TASKS-v002, TEST_PLAN-v001, CONTRACT-v001, ANALYSIS-v001 y registros previos, todos en `snapshots/`. Los cambios de contrato de esta revisión son documentales, no código.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol previo con cambios; no commit/push/rama nueva.

## Preflight y acuse antes de QA

| Insumo | Estado / dueño |
|---|---|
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
| Revisar el paquete SDD y decidir el alcance autorizado siguiente | Product Owner → Coordinator | Analyze completado, DRAFT | Sí: revisión/aprobación expresa antes de ejecución. |
