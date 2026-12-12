# Analyze — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City · **Nivel:** L3  
**Resultado histórico del análisis:** preflight `Traer` aprobado; listo para Development cuando se valide el contrato remoto de DB/SP y se cierre el mapping de empaquetado; L3 seguridad/PII.  
**Estado actual del paquete:** CLOSED por excepción expresa del PO (2026-12-01); QA permanece PARTIAL/BLOCKED según sus reportes. Ver `handoffs/004-chat-usuarios-hineba/CLOSURE.md`.

## Hallazgos

| ID | Severidad | Ubicación | Hallazgo | Acción |
|---|---|---|---|---|
| A-01 | RESOLVED | Research/Plan/Tasks | `Traer` con IP nueva `192.168.3.182` fue exitoso y `Estado` confirma Swagger respondiendo. Snapshot/hash registrados en Research; comparación encontró 4 diferencias Auth, 11 archivos locales solamente, 102 idénticos; Utilerias (6) y Hineba.AlphaInventory (2) idénticos | Preservar los cuatro cambios locales y terminar mapping del paquete antes de desplegar |
| A-02 | CRITICAL | SPEC/Contract/Research | `security.Auth_GetUserScreens` cubre pantallas del usuario de sesión, no consulta a terceros bajo el alcance del operador ni diagnostica motivo de falta de acceso | Verificar esquema/SP reales en SQL DEV y diseño de contrato; no implementar joins inferidos |
| A-03 | HIGH | Plan/Clarify/Tasks | No se ha probado que `.env.dev` inyecte `FaroChat__Foundry__ApiKey` al contenedor | Añadir setting como opcional; verificar wiring sin imprimir valor; PO lo carga directamente |
| A-04 | MEDIUM | Plan/Tests | `faro-chat` no se ha probado con JSON Schema estricto/Responses v1 en runtime | Probar con clave presente, dato ficticio y output sin credenciales |

## Cobertura Requirements → Tasks

Hay 14 FR y 9 SC. Cada uno se mapea al menos a una tarea: FR-001/002 → T006–T009; FR-003/004 → T008/T011; FR-005–007 → T003/T010/T011; FR-008/009 → T009–T012; FR-010 → T014/T015/T018; FR-011–014 → T016–T021. SC-001–009 están mapeados a T003/T010–T021. La suite incluye intent inválida, no-write, autorización, ambigüedad, 429/error, key ausente, E2E, métricas y visual.

## Cobertura de decisión y consistencia

- El PO resolvió backend nuevo/ubicación: `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`, .NET 8 existente, endpoints de chat agrupados ahí y publicados por el mismo proceso/contenedor `mantarraya-dev`.
- El PO confirmó `FaroChat__Foundry__ApiKey` desde `.env.dev` Mac, carga manual por su parte, sin tocar `AzureOpenAI__*`; ausencia no debe impedir startup y devuelve `Faro Chat no configurado`.
- SPEC/Clarify/Plan/Tasks/Contract coinciden en Luna sólo intención, ningún dato del SP de vuelta a Luna y respuesta determinística del backend. La respuesta debe incluir estado/roles/pantallas en todos los estados, según SP.
- Nuevos objetos SQL aprobados para esta iniciativa se nombran bajo `MARVIRTUAL`; la definición del esquema efectivo/SP en DB DEV sigue pendiente de verificación directa.
- Deployment/base/modelo/cuota son los valores comunicados por PO; sólo endpoint Responses `/responses` se cotejó con documentación Microsoft. No se consultó Azure.
- Tasks tienen grafo acíclico proveedor→consumidor; sin paralelismo antes del preflight. No hay nuevas tools, MCP, SQL IA, API Angular→SQL o cambio de AzureOpenAI/TPRefacciones.

## Métricas del Analyze

| Métrica | Resultado |
|---|---:|
| Requisitos FR/SC | 23 |
| Tasks | 22 |
| Requisitos con tarea | 23/23 (100%) |
| Issues críticos | 2 |
| Ambigüedades de contrato bloqueantes | 1 (schema/SP DEV, sujeto a verificación) |
| Duplicaciones materiales | 0 |

## Puertas L3

| Puerta | Estado |
|---|---|
| Nivel L3 | PASS — autorización y datos sensibles |
| Decisiones de producto | PASS — intención, contenedor, módulo, setting y respuesta sin key |
| Preflight Mac | PASS — snapshot activo y SHA capturados; Swagger responde por túnel |
| Fuente de verdad/contrato SP | BLOCKED — falta comprobación del esquema/SP en SQL DEV |
| READY_FOR_DEV | PARCIAL — Development puede completar validación de contratos antes de implementar el SP; sin despliegue hasta cerrar mapping y preflight técnico |
| READY_FOR_QA | NO — sin implementación ni despliegue |

## Cierre del análisis

El despliegue Azure existente queda seleccionado; no se crea otro. El paquete activo fue comparado y no se modificó ningún código, SQL, `.env.dev`, Azure, secreto ni contenedor. La implementación puede avanzar en `D:\Proyectos\API_dev` tras verificar el esquema/SP efectivo y cerrar el mapping de paquete. La clave no se solicita al PO hasta que el backend esté preparado para captura en Mac.

## Reanálisis de preparación de retest — 2026-12-01

Este apartado reemplaza sólo el estado operativo anterior, que describía el preflight inicial antes de la implementación. Conserva ese análisis como historial. El paquete ya tiene reporte Development de build, pruebas técnicas, migración y despliegue DEV; el reporte Tester existente mantiene QA `PARTIAL`. La implementación no vuelve a `READY_FOR_DEV` ni se reabre su alcance funcional.

| Requisito de readiness | Resultado actual | Acción / dueño |
|---|---|---|
| Matriz con todos los campos por caso | CUBIERTO documentalmente para QA-004-001..017; contiene criterio, capa, entorno, versión, cuenta/rol, datos/equipo, setup/reset, esperado, evidencia y responsables | Coordinator mantiene `tests/test-plan.md` y la relación con las Tasks |
| Candidato exacto accesible desde Tester | PARTIAL: source activo de Mac coincide 120/120 con r2; el forward y Swagger responden. Angular compiló y el puerto 4200 está ocupado, pero el HTTP desde el entorno y la automatización del navegador no se completaron | T023 Development acredita el recorrido Angular/proxy desde un navegador accesible y publica URL/versión para Tester |
| Roles/cuentas de prueba | PENDIENTE: el PO confirmó que los dos admins compartirán el `FARO_ADMIN` global; faltan identidades QA separadas y accesibles a Tester | T024 Development + PO preparan identidades/canal; no se fabrican grants |
| Fixtures sintéticos reiniciables | PASS Development para contrato SP/SQL: `Invoke-ChatDbFixtureSmoke.ps1` ejecutó casos sintéticos en transacción externa y verificó rollback sin filas residuales. No deja filas visibles para otra conexión ni reemplaza E2E/API | T025 completada en capa SQL/SP; T023/T024 continúan requeridas para Angular/API y Tester independiente |
| Fallos reproducibles sin afectar servicios compartidos | PASS Development: 5/5 harness local; QA independiente no ejecutada | T026 evidencia en `DEV_REPORT.md`; Tester revisa/reproduce de forma aislada |
| Llamada real Foundry DEV separada | PASS Development: smoke sintético Angular→API DEV obtuvo respuesta funcional, cuya clasificación requiere Responses v1; no se registró telemetría de proveedor/tokens/latencia | T027 completada por Development; Tester revisa evidencia, sin una segunda llamada rutinaria |
| Acuse previo de Tester | NO INICIADO; Tester no está en `IN_QA` | T028 Tester abre candidato y registra acuse en `CURRENT_TASK.md` |

La nueva matriz cuenta 17 casos obligatorios y no propone diferimientos. El piloto conserva el alcance de consultas a HINEBA. Ambos administradores usan el mismo alcance Faro global; el caso de denegación se ejecuta con el no-admin, y el aislamiento se prueba entre los dos administradores.

**Puerta:** T023–T027 son necesarias para `READY_FOR_QA`; T028 es necesaria para `IN_QA`. T026/T027 ya tienen evidencia Development; eso no equivale al resultado QA. La meta de cero casos bloqueados por falta de preparación se comprueba en el acuse de Tester. Hoy el bloque aún no está listo para QA. No se crea un segundo TEST_REPORT ni se cambia el reporte de Tester vigente.

**Decisión PO pendiente:** identificar el canal autorizado para facilitar a Tester las tres identidades Google de prueba, sin compartir credenciales en repositorio o chat. Si no se necesita login Google para un caso de harness, ese caso usa sesión ficticia de prueba, no la sesión del PO.
