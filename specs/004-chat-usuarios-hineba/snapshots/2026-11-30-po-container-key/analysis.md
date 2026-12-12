# Analyze — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City · **Nivel:** L3  
**Resultado:** BLOCKED antes de READY_FOR_DEV. Revisión documental cruzada de SPEC, Plan, Tasks, contrato, modelo y test plan; no ejecución funcional.

## Hallazgos

| ID | Severidad | Archivos | Hallazgo | Resolución |
|---|---|---|---|---|
| A-01 | CRITICAL | SPEC/Plan/Tasks/Research | El backend indicado por PO (`RAG-MarVirtual`) no existe en los paths/workspace local revisados; no hay runtime/host definido | B-001/B-002 bloquean crear/editar backend para evitar duplicado y tecnología/hosting no aprobados |
| A-02 | CRITICAL | SPEC/Contract/Research | `Auth_GetUserScreens` sólo resuelve pantallas de un usuario/app autenticado; falta contrato Mantarraya para autorización del operador, lookup dentro del scope y motivo de diagnóstico | B-003 bloquea una consulta segura; no inventar endpoint/SP ni acceso SQL desde RAG |
| A-03 | HIGH | SPEC/Plan/Quickstart/Clarify | No se localizó secret store/setting de credencial Foundry en backend DEV | B-004 bloquea integración real; no modificar `.env.dev` ni leer/exponer secreto |
| A-04 | HIGH | Tasks/Constitution/AGENTS | El runtime de RAG y su deployment no tienen mapeo al pipeline de API Mantarraya; el flujo de integración E2E no se puede ejecutar aún | Resolver host/puerto y pipeline RAG DEV en B-001/B-002 antes de READY_FOR_DEV |
| A-05 | MEDIUM | Contract/Plan | Modelo `gpt-6-luna` con salida JSON schema estricta no ha sido verificado en `faro-chat` | T006 prueba en backend DEV con dato ficticio; salida no soportada falla cerrada |
| A-06 | MEDIUM | Data Model/Tasks | Persistencia y retención técnica de tres conversaciones requiere identificar mecanismo existente; no se localizó RAG | B-001 y B-003; máximo tres por propietario confirmado, sin schema/tabla inventada |

## Cobertura SPEC → Tasks

| Requisito/criterio | Tareas | Cobertura |
|---|---|---|
| FR-001/002, SC-005: endpoint RAG y autorización | T001–T005, T007, T018 | Cubierto, bloqueado por destino y contrato |
| FR-003/004/008, SC-006: intención estructurada validada, ambigüedad/privacidad | T006–T010, T018–T019 | Cubierto |
| FR-005/006/007, SC-001/002: Mantarraya/SP como autoridad y redacción sin modelo | T003, T008–T010, T018–T019 | Cubierto, contrato faltante |
| FR-009, SC-004: sólo lectura/no cambios | T009–T010, T019 | Cubierto; si crea persistencia sólo bajo scope aprobado |
| FR-010, SC-007: máximo tres conversaciones | T012–T013, T016, T019 | Cubierto, mecanismo por localizar |
| FR-011/012/013, SC-008: Angular, métricas sin PII/secreto | T014–T017, T019 | Cubierto |
| SC-009: plantilla | T014, T017, T019 | Cubierto |
| SC-003: fuera de alcance vs no existe indistinguible | T010, T018–T019 | Cubierto |
| Regresiones de Auth | T011, T020* | Cubierto parcialmente: incluir regresión en Dev smoke; tester prueba flujo del SPEC, no sustituir regresión Development |

`T020*` se refiere al control de handoff/test report por Tester; los build/regression propios siguen en T011.

## Alineación y consistencia

- El flujo de SPEC, Plan y Contract coincide: Luna sólo devuelve intención, no hay tool calling ni permisos/datos al modelo; Mantarraya/SP es la fuente de acceso/motivo; backend redacta respuesta determinista.
- Azure settings coinciden entre SPEC, Plan y Contract. Se distinguen valores informados por PO de comprobaciones no ejecutadas. Se añade endpoint `/responses` según Microsoft Learn, con credencial aún no localizada y cuota no validada en runtime.
- Los nuevos endpoints del proyecto van en `RAG-MarVirtual`; cambios persistentes nuevos usan `MARVIRTUAL`; se incorporó esta regla permanente a Constitution por instrucción del PO.
- Alcance ya no dice todos los usuarios de todas las apps: consulta sólo dentro del scope real del operador; no revela si una persona fuera de scope existe.
- Pruebas cubren errores Azure/SQL/429, tokens/latencia y privacidad, historial 0/1/3/4, intents y no writes.
- Tareas están ordenadas por dependencias y no hay tareas sin bloque. No hay paralelismo propuesto antes de resolver el destino.

## Puertas L3 v3.0

| Puerta | Estado | Evidencia/condición |
|---|---|---|
| Clasificación L3 | PASS | Acceso a usuarios y permisos corporativos, autenticación y datos sensibles |
| Dependencias proveedor→consumidor | PARCIAL | Grafo acíclico; el proveedor RAG no está disponible |
| Decisiones funcionales | PARCIAL | Funciones/seguridad/intent resueltas; ubicación/runtime, contrato Mantarraya y secret setting abiertos |
| READY_FOR_DEV | NO | 4 preguntas bloqueantes en Clarify; no cambiar código aún |
| READY_FOR_QA | NO | No hay implementación/preflight |

## Estado de trabajo

Se actualizaron artefactos y se guardó copia previa en `snapshots/2026-11-30-pre-flujo-seguro/`. No se modificó `MarVirtualWeb`, API_dev, SQL, Azure, configuración, secrets ni producción. La autorización “solo DEV” permanece vigente; los bloqueos son falta de destino y contrato, no falta de autorización de rutina. La pregunta mínima para continuar está en `clarify.md`.
