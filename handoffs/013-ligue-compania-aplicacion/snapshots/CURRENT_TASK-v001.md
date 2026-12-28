# CURRENT TASK — SPEC 013 Liga guiada de Compañía y Aplicación

**Actualizado:** 2026-12-14 · America/Mexico_City
**Estado:** `DRAFT`; Clarify C-013-01, Plan, Tasks y Analyze actualizados con la respuesta PO. Aprobación conjunta del paquete y desarrollo pendientes.
**Nivel:** L3 — crea un vínculo persistente de catálogo y necesita autorización e integridad server-side.
**Destino propuesto:** Angular local y API/SQL DEV por túnel existente; producción excluida.
**Selector:** `.specify/feature.json` apunta a `specs/013-ligue-compania-aplicacion`.

## Alcance y evidencia

El PO pidió iniciar SPEC para relacionar Compañía existente con Aplicación existente desde el conector entre las tarjetas. Precargar ambas selecciones estructuradas si están presentes; preguntar solo por las que falten; resumen y un único Guardar; validaciones de catálogo/permiso/duplicidad y alertas Default. La imagen del chat es referencia de ubicación del conector; el color amarillo/ámbar fue solicitado textualmente.

La guía del proyecto y la inspección estática del componente sustentan el diagrama/catálogos; aún no se verificaron esquema físico, operación API/SP ni policy. No se hicieron consultas SQL/API, pruebas, escrituras de negocio ni despliegues.

## Tabla global de preparación

| Referencia/acción | Responsable | Estado | Dependencia/condición de salida | Evidencia/faltante |
|---|---|---|---|---|
| Paquete SPEC013: `spec.md`, `clarify.md`, `plan.md`, `tasks.md`, `tests/test-plan.md`, `analyze.md`, checklist y modelos | Coordinator | Borrador documental completo; Clarify C-013-01 resuelta y Tasks T001 marcada | Revisión y aprobación conjunta del PO antes de implementación | Archivos bajo `specs/013-ligue-compania-aplicacion/`; decisión PO “De acuerdo” incorporada en `clarify.md` |
| Aprobación conjunta de SPEC/Plan/Tasks/test-plan | PO (Vladimir) | Pendiente | Aprobar el paquete o devolver correcciones concretas; habilita continuar la secuencia SDD | Alcance y reglas C-013-01 ya reflejados en artefactos; no equivale a aprobación DEV |
| T002 · inventario físico/API/SP/policy de `CompanyApplications` | Developer | Pendiente; no despachado antes de aprobación del paquete | Bloque aprobado y tarea T002 autorizada; acceso por rutas ya documentadas | Research confirma que el conector visual no implementa evento de ligue; esquema/contrato no acreditados |
| T005 · variante visual/token exacto | Coordinator | Pendiente de cotejo de referencia PreClinic | Completar mapa visual antes de READY_FOR_DEV | Solicitud visual del PO está registrada; clase/token exactos faltan |

PO (Vladimir), revisa y aprueba o devuelve conjuntamente SPEC/Plan/Tasks/test-plan de SPEC013; C-013-01 ya incorpora tu acuerdo, y después de la aprobación Developer ejecutará el inventario T002 y Coordinator completará el mapa visual T005 antes de READY_FOR_DEV.
