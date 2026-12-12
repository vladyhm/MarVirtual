# HMS vigente — SPEC 007 Alta de compañía desde Faro

- **Evento vigente:** SDD-007-002, 2026-12-07T15:33:34-06:00, America/Mexico_City: el PO confirma alta exclusiva de Compañías. Estado anterior/nuevo: DRAFT → DRAFT; responsable Coordinator. Evento previo SDD-007-001 conservado en `snapshots/CURRENT_TASK-v003.md`.
- **SPEC:** `specs/007-alta-compania-chat/spec.md`.
- **Nivel:** L3, por autorización de escritura, datos persistentes y unicidad transaccional.
- **Origen → destino:** Coordinator → PO para revisión de borrador; Developer/Tester participaron solo en investigación estática.
- **Estado:** `DRAFT`. Preparación de TRIBU 07 → especificación documental; no READY_FOR_DEV ni asignación de implementación/QA.
- **Autorización vigente:** `AUTHORIZATIONS.md`, PO-007-DOC-001, corrección visual PO-007-VIS-002/003 y confirmación PO-007-SCOPE-004. Solo documentación y lecturas; sin aprobación de SPEC/Plan/Tasks. Solo el «+» de Compañías tendrá acción; los otros cuatro no habilitan altas ni deshabilitan las consultas/referencias existentes.
- **Candidato/bloque:** no definidos; no build, paquete, imagen o fixture 007.
- **Actividad vigente:** Clarify en curso por PO-007-DOC-005; Q-001 respondida e integrada en `specs/007-alta-compania-chat/clarify.md` y SPEC. Evento SDD-007-003, 2026-12-07T15:37:16-06:00, America/Mexico_City, Coordinator, DRAFT → DRAFT. Plan/Tasks continúan después de resolver las aclaraciones materiales.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; cambios previos conservados. API Git NO_DISPONIBLE según incorporación.
- **Selector:** `.specify/feature.json` selecciona ahora 007; no implica aprobación. Selector previo conservado en `snapshots/FEATURE_SELECTION-v001.json`. SPECIFY_* no presentes al iniciar herramientas.
- **Snapshots previos de esta aclaración:** `snapshots/SPEC-v002.md`, `snapshots/AUTHORIZATIONS-v001.md` y `snapshots/CURRENT_TASK-v003.md`. Se conservan los snapshots anteriores, el índice `handoffs/snapshots/PROJECT_STATUS-v009.md` y la preparación `handoffs/007-preparacion/snapshots/CURRENT_TASK-v002.md`.

## Entrega documental

- SPEC con cuatro historias, FR-001..028, SC-001..008, diagrama Mermaid,
  conversación, catálogo, permiso, aceptación AC-007-01..24 y decisiones.
- `specs/007-alta-compania-chat/references/elementos-visuales.md`: fuentes
  exactas PreClinic, corrección a iconos verdes de Usuarios y brecha de cascada.
- `specs/007-alta-compania-chat/references/catalogo-permiso-escritura.md`:
  hechos estáticos y límites de la autoridad de escritura.
- Dos imágenes originales del PO conservadas en `references/` de la SPEC.
- `specs/007-alta-compania-chat/checklists/requirements.md`: calidad documental
  revisada; decisiones/preparación pendientes sin convertirlas en cumplimiento.
- [Revisión documental ejecutada](evidence/COORD-revision-documental-20261207.md):
  conteos, enlaces, fences, selector y originales conservados. Sin resultado funcional.

## Asignaciones realizadas y acuse

| Actividad | Entrega / productor | Acuse y alcance |
|---|---|---|
| INVEST-007-DEV: catálogo, permiso y escritura | `collaboration.followup_task` a `developer_tribu07`; respuesta recibida a las 15:05:18 America/Mexico_City | Developer entregó evidencia estática de GeneralCompanies, permiso de consulta y ausencia de mecanismo de alta acreditado; sin SQL, secretos ni cambios |
| INVEST-007-VIS: originales y testabilidad | `collaboration.followup_task` a `tester_tribu07`; respuesta recibida en este chat | Tester localizó Outline Success/Primary, glifo Plus, cascada y regresiones; preparación documental, no TEST_REPORT ni PASS funcional |
| Corrección visual posterior | Instrucción y respuesta de ubicación del PO; revisión de Coordinator y acuse estático final de Tester a las 15:18 America/Mexico_City | Cinco recuadros como Usuarios, '+' verde debajo dentro; Dispositivos conservado. Utilidades existentes localizadas; PREP-VIS-007 sigue pendiente, sin dictamen funcional |

## Bloqueos y siguiente acción

| ID | Qué se acreditó / falta | Responsable | Acción concreta |
|---|---|---|---|
| D-001 | RESUELTA funcionalmente Q-002: responsable PO, sin roles nuevos; mecanismo propuesto en Plan | Coordinator | Definir contrato/objetos/destino dentro del paquete para aprobación antes de implementar |
| D-002 | RESUELTA Q-001: toda persona con acceso autorizado vigente al CHAT puede iniciar/confirmar | Coordinator | Trasladar la misma autorización a Plan/contratos/pruebas, sin permiso adicional |
| D-003 | RESUELTA Q-003: Code y Name únicos; 50/100 UTF-16, trim extremos, escritura conservada, activa y CI_AS; metadata real disponible | Coordinator | Diseñar protección de Name e impacto de duplicados existentes, sin corrección automática de datos |
| D-004 | Microcopia de solo lectura/gestión externa no resuelta para el alta | PO (Vladimir) | Aprobar textos propuestos en la SPEC o indicar los exactos |
| PREP-VIS-007 | Originales y Usuarios disponibles; faltan render/computed y ajuste/foco de acción integrada | Developer | Preparar referencias ejecutables cuando exista bloque aprobado |
| PREP-DAT-007 | Falta contrato/SP de alta, fixture/reset/fallo controlado y candidato exacto | Coordinator | Resolver dependencias en Plan/Tasks tras Clarify; no despachar escritura |

La falta de autoridad impide habilitar escritura; no impidió completar el
borrador. No se aplicó SQL ni se alteró la implementación. No se generaron
DEV_REPORT/TEST_REPORT para atribuirles pruebas que no se ejecutaron.

## Siguiente paso

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Revisar borrador y resolver D-001..004 | PO (Vladimir) | DRAFT completo; escritura bloqueada | Sí: confirmar responsable/mecanismo, permiso, reglas de datos y microcopia |
| Incorporar decisiones y continuar Clarify/Plan | Coordinator | Pendiente de respuestas y aprobación aplicable | No |
| Implementar y preparar candidato | Developer | Pendiente de SDD y bloque aprobados | No |
| Ejecutar preflight/QA independiente | Tester | Pendiente de entrega DEV verificable y HMS L3 | No |
