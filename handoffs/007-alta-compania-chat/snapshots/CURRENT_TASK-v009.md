# HMS vigente — SPEC 007 Alta de compañía desde Faro

- **Evento vigente:** SDD-007-004, 2026-12-07, America/Mexico_City: Clarify completado y Plan/Tasks/matriz preparados; Analyze solicitado por el PO en este chat. DRAFT → DRAFT; responsable Coordinator. Eventos previos conservados en snapshots.
- **SPEC:** `specs/007-alta-compania-chat/spec.md`.
- **Nivel:** L3, por autorización de escritura, datos persistentes y unicidad transaccional.
- **Origen → destino:** Coordinator → PO para revisión de borrador; Developer/Tester participaron solo en investigación estática.
- **Estado:** `DRAFT`. Preparación de TRIBU 07 → especificación documental; no READY_FOR_DEV ni asignación de implementación/QA.
- **Autorización vigente:** `AUTHORIZATIONS.md`, decisiones originales y Q-001..004; PO-007-DOC-005 autoriza Clarify/Plan/Tasks y PO-007-DOC-010 autoriza Analyze. Solo documentación/investigación de lectura; sin aprobación global para implementar/migrar/desplegar. Solo el «+» de Compañías tiene acción; las consultas/referencias existentes se conservan.
- **Candidato/bloque:** no definidos; no build, paquete, imagen o fixture 007.
- **Actividad vigente:** Clarify cerrado (4/4 respuestas), Plan/research/modelo/contratos/quickstart redactados, 39 Tasks en cinco bloques y matriz de24 AC completa. Analyze se ejecuta a continuación en modo solo lectura; su dictamen se entrega en el chat, sin inferir aprobación ni resultado QA.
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
- Plan y artefactos en `specs/007-alta-compania-chat/`: `plan.md`, `research.md`,
  `data-model.md`, `contracts/company-registration-v1.md`, `quickstart.md`,
  `tasks.md` y `tests/test-plan.md`. Cuatro decisiones resueltas; código/nombre
  únicos, responsable PO y misma autorización vigente del CHAT.
- [Metadata e impacto reales de Developer](evidence/DEV-metadata-plan-20261207.md):
  preflight independiente y agregados sin duplicados, sin DDL/DML. Capacidad
  técnica de ALTER no equivale a autorización de migración.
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
| D-004 | RESUELTA Q-004: dos textos propuestos aprobados, con estilos conservados | Coordinator | Trasladar textos exactos a Plan/Tasks y AC-007-01 |
| PREP-VIS-007 | Fuentes/diseño definidos; render/Inter/ajuste/foco no verificados aún | Developer | T002/T014/T017 antes de sus consumidores; no afirmar conformidad visual por lectura |
| PREP-DAT-007 | Contrato/SP propuestos; faltan implementación, permisos completos/SET de escritores, fixture/reset/fallos y candidata | Developer | T003..010/T023/T025/T027..031 con bloque aprobado; conservar BLOCKED en casos dependientes |

La falta de autoridad impide habilitar escritura; no impidió completar el
borrador. No se aplicó SQL ni se alteró la implementación. No se generaron
DEV_REPORT/TEST_REPORT para atribuirles pruebas que no se ejecutaron.

## Siguiente paso

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Ejecutar Analyze del paquete y comunicar hallazgos | Coordinator | Solicitado; documentos y matriz disponibles; solo lectura | No |
| Revisar dictamen y paquete para aprobación | PO (Vladimir) | Pendiente del resultado de Analyze; D-001..004 ya resueltas | Sí: revisar/decidir sobre el paquete concreto, sin aprobación inferida |
| Implementar y preparar candidato | Developer | Pendiente de SDD y bloque aprobados | No |
| Ejecutar preflight/QA independiente | Tester | Pendiente de entrega DEV verificable y HMS L3 | No |
