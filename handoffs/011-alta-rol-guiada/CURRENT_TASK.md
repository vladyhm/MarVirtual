# Seguimiento — SPEC011 Alta guiada de Roles

**Fecha/zona:** 2026-12-12 · America/Mexico_City  
**Estado:** ANÁLISIS DOCUMENTAL COMPLETADO / BORRADOR; pendiente de aprobación PO. No hay implementación, consulta a SQL DEV, API runtime, despliegue ni QA.

## Alcance autorizado en este turno

Auditoría estática de SPEC010, preparación del borrador SDD de SPEC011 y análisis de cobertura. No se modifican SPEC008–010. `.specify/feature.json` selecciona ahora SPEC011 para que Spec-Kit opere sobre este borrador.

## Evidencia de revisión

- Siguiente número confirmado por paquetes/index: `specs/011-alta-rol-guiada`.
- Spec-Kit preflight documental exit 0: `FEATURE_DIR=specs/011-alta-rol-guiada`; detectó `research.md`, `data-model.md`, `contracts/`, `quickstart.md` y `tasks.md`.
- SQL local: `D:/Proyectos/API_dev/DataBase/security.Roles.Table.sql`, `Id IDENTITY`, `Name nvarchar(50)`, `Description nvarchar(200) NULL`, `ApplicationId` FK y unique `(ApplicationId,Name)`.
- Búsqueda estática de controllers/repositorios: no se encontró operación HTTP para crear Role; `User_AssignRole` es una asignación a usuario, operación distinta.
- El alcance de permisos de SPEC010 no se heredó; el API local tiene policy `FARO_ADMIN`, falta confirmar permiso/alcance específico para crear Role.
- No se hizo login, consulta SQL, API, build, prueba, deploy ni cambio productivo.

## Auditoría de repetición SPEC010

- Nueve registros `PO-010-001..009` abarcan decisiones materiales distintas: fixture/retención, layout, selección de entidad, búsquedas, cambios focales y cierre. No es correcto calificarlos todos de innecesarios.
- Se repitieron diagnósticos cuando los recibos no guardaron etapa, IDs/correlación completos, error SQLCMD, estado de sesión o candidato. T014 muestra helper/salidas con correladores truncados y varios intentos de recuperación; T022 registró intento con `postcheck=NOT_RUN` y sin correladores recuperables; T019 tuvo correcciones repetidas de fixture/locator y separación entre contrato/local/runtime.
- El paquete T028 llegó a numerar scripts hasta `attempt-21`; los nombres prueban una secuencia de helpers, no que cada uno sea una ejecución efectiva. La causa de fondo fue evidencia/setup insuficiente y ajustes a cada paso, que generaron nuevas rondas.
- Parte de los bloqueos sí era legítima: T028 confirmó que `context/clear` no borra mensajes persistidos; T034/T038 fueron `NOT_RUN` por transcripts sin cleanup exacto. No se debía resolver ignorando la retención de datos.
- Hubo hallazgos reales y correcciones sucesivas: `buscar` ausente, parser que rechazaba app explícita, mojibake, selección redundante y pérdida de respuesta Capture. El error de proceso fue posponer diagnósticos completos y repetir pruebas de capas diferentes sin declarar qué señal nueva medirían.
- T044 aplicó una recuperación controlada: después de respuesta perdida, una sola lectura `view` correlacionada; 17/17 pruebas locales y build PASS, luego el PO reportó manualmente que funcionó. No se infiere QA independiente.

## Política anti-retrabajo propuesta para SPEC011

Tope por escenario: hasta dos intentos; el segundo solo si aporta una hipótesis/señal diferente y el estado previo permite repetir con seguridad. Preparar recibo completo antes del intento 1; para mutaciones inciertas consultar el estado de la misma operación antes de otro POST. Sin repetir PASS, pruebas sin cleanup o código/candidato no identificado. Tras dos resultados no concluyentes, aislar solo ese caso y seguir los independientes. Los pasos rutinarios cubiertos por SPEC aprobado se ejecutan sin permiso PO por ID.

## Tabla de trabajo

| Referencia | Responsable | Estado | Dependencia/condición de salida | Evidencia/faltante |
|---|---|---|---|---|
| Permiso y alcance de alta de Rol | PO (Vladimir) | Decisión pendiente; análisis local no puede inferirlo | Confirmar el actor `FARO_ADMIN` en `ELFARO` y todas las Aplicaciones activas, o indicar el alcance distinto | `specs/011-alta-rol-guiada/clarify.md`; no heredar aprobación SPEC010 |
| Semántica efectiva de Name/collation | Developer | Pendiente técnico, diferido | Tras aprobación y preflight SQL rutinario; consultar solo metadato necesario, sin filas de negocio | Constraint local conocida; collation DEV no consultada |
| Revisión independiente del plan L3 | Tester | Pendiente, diferida | Tras decisión de permiso y aprobación del paquete; revisar SDD y plan, no QA de implementación todavía | `specs/011-alta-rol-guiada/tests/test-plan.md`; no hay dictamen |

## Salida

El paquete cubre el alcance de datos y el flujo funcional con controles contra los problemas observados en SPEC010. Para cerrar Clarify y aprobar el paquete falta resolver solo actor/alcance de creación de Roles. Después, T002 (collation) usa el preflight rutinario ya documentado; no se pide credencial, conexión, login ni aprobación por cada caso.

