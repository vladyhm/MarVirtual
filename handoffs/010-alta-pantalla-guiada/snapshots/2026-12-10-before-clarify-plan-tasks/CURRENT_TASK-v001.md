# CURRENT_TASK — SPEC 010 Alta guiada de Pantallas

**Fecha/zona:** 2026-12-10 · America/Mexico_City
**Estado:** DRAFT / NOT APPROVED / NOT READY_FOR_DEV
**Nivel:** L3
**Siguiente responsable:** PO (Vladimir) revisa y aprueba SPEC, Plan y Tasks. Tras aprobación, Coordinator cierra gates y realiza handoff a Development.

## Identidad y número

- Número siguiente disponible confirmado: SPEC010. El repo contiene SPEC002–SPEC009 y no había SPEC010 previo.
- Ruta: specs/010-alta-pantalla-guiada/.
- .specify/feature.json selecciona SPEC010 para herramientas Spec-Kit.
- No se modificaron artefactos SPEC008/009.

## Alcance realizado

Se prepararon spec, plan, tasks, matriz de pruebas y artefactos auxiliares en español. No se implementó código, no se consultó SECRET, no hubo preflight/login, consulta/escritura SQL, prueba de runtime, cambio de permiso, despliegue ni publicación API.

## Hallazgos y gates

1. DDL local confirma relación y longitudes de security.Screens, Code único por ApplicationId, Route no única, defaults IsActive=1 y CreatedAt=sysutcdatetime().
2. Código API examinado no muestra operación de escritura de Screens. my-screens/Auth_GetUserScreens son lectura.
3. Chat_ListEntities lista aplicaciones activas tras guard FARO_ADMIN, pero el controlador lo usa por /chat y registra turno; no evidencia alcance por aplicación. No se usará para respuestas de captura ni como autorización de alta.
4. Antes de READY_FOR_DEV, Development identifica permiso/alcance existentes, selector no conversacional, operación de alta/estado idempotente y visual fuente exacta.
5. Primera prueba funcional será AC-010-01 E2E real DEV por Development y luego Tester independiente. Bordes después. Preflight SQL y smoke del mismo candidato aplican antes de READY_FOR_QA.

## Aprobación y autoridad

La solicitud autoriza preparación documental. Falta aprobación explícita PO de SPEC/Plan/Tasks para implementación/publicación futura en DEV. No autoriza producción. Cierre futuro requiere orden expresa del PO.

## Tabla global

| Referencia/acción | Responsable | Estado verificable | Dependencia/condición de salida | Evidencia/faltante |
|---|---|---|---|---|
| Revisión/aprobación de SPEC010 | PO (Vladimir) | Pendiente; borrador L3 preparado | Revisar spec.md, plan.md y tasks.md; aprobar alcance y autorizar implementación DEV | Paquete en specs/010-alta-pantalla-guiada/; no aprobado |
| Identificar permiso y alcance de Aplicación | Developer | Pendiente de ejecución | Tras aprobación SDD; inspeccionar política vigente sin cambiar grants | research.md describe incertidumbre; falta política exacta |
| Confirmar selector y API de escritura/estado | Developer | Pendiente; no se encontró write API en la inspección | Confirmar operación existente o preparar contrato aprobado; selector no conversacional e idempotencia | Propuestas contracts/application-selector-v1.md y screen-registration-v1.md |
| Candidato DEV, fixture y reset | Developer | NOT_PREPARED | Después de aprobación SDD; fixture sintético propio y cleanup verificable | test-plan.md; sin prueba/preflight |
| E2E alta real AC-010-01 | Developer; después Tester independiente | NOT_RUN; primera prueba funcional | Aprobación, contratos cerrados, autorización DEV, candidato, preflight, cuenta QA con permiso y fixture/reset | test-plan.md; sin build, API, SQL ni E2E |
| Bordes AC-010-04..09 y regresión | Developer; después Tester | NOT_RUN / NOT_PREPARED | Después de AC-010-01 en fixtures separados | test-plan.md |
| Revisión de preparación y READY_FOR_DEV | Coordinator | Pendiente | Decisión PO, contratos/dependencias cerrados, captura exacta y Tasks aprobadas | Borrador no habilita handoff |

PO (Vladimir): revisa y aprueba o devuelve SPEC010, Plan y Tasks. Si apruebas, Coordinator cierra gates de permiso/alcance, selector y API con Development antes de READY_FOR_DEV; no se ha iniciado código, consulta SQL ni despliegue.
