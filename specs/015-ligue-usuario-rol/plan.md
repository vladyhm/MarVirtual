# Plan — SPEC 015 Liga guiada de Usuario y Rol

**Fecha:** 2026-12-16 · America/Mexico_City  
**Estado:** `CLOSED` por excepción PO A-015-02 (2026-12-16); QA L3 `PARTIAL`. El PO autorizó iniciar desarrollo y pruebas DEV con la instrucción directa «Adelante con el desarrollo» el 2026-12-16.  
**Nivel:** L3.  
**Destino:** Angular local, API/SQL DEV de Mantarraya por túnel existente. Publicación API DEV incluida y realizada; producción excluida.

## Enfoque

Extender el comportamiento ya presente en los conectores Compañía–Aplicación y Pantalla–Rol al conector Rol–Usuario. Se conservan activación del conector, selección superior por ID, panel guiado izquierdo, consulta solo del dato faltante, resumen, estado consultable, Guardar/Cancelar y Default Alerts. Una operación concede un Rol a un Usuario existente. No se introduce un segundo sistema de captura.

La diferencia del modelo se resuelve usando `security.UserRoles` y, cuando falta, `security.ApplicationUsers`. La inserción de ambas relaciones es atómica; el flujo nunca modifica `Users`, elimina roles previos ni reactiva membresías inactivas.

## Contexto técnico

| Área | Decisión del plan |
|---|---|
| Cliente | Angular en `MarVirtualWeb/src/app/features/access-admin/`; ampliar el conector existente, manteniendo sus estados y servicios del dominio. |
| API | API compartida Mantarraya en `../API_dev`; operación versionada `api/RAG-MarVirtual/user-role-link/v1` porque el inventario de la fuente Mac no encontró una ruta compatible. No crear API paralela. |
| Persistencia | SQL Server DEV mediante `MARVIRTUAL.UserRoleLink_v1` parametrizado; tablas existentes `Users`, `Applications`, `ApplicationUsers`, `Roles`, `UserRoles`, `Screens`, `RoleScreens`. No se agregan tablas, columnas, índices ni bitácora. |
| Autorización | Policy administrativa Faro vigente; verificar identidad y alcance en cada búsqueda, estado y Guardar. Administrador puede conceder Roles de todas las Aplicaciones según decisión de SPEC012. |
| Integridad | Validar mismo ApplicationId por relación, elegibilidad de cuenta, Aplicación activa, al menos una pantalla activa en el Rol y membresía. Transacción para membresía faltante + UserRole; respetar unicidad/idempotencia existente. |
| UI | IDs de catálogo, selección inequívoca, estado `ASSIGNED`/`MISSING` y membresía `ACTIVE`/`MISSING`/`INACTIVE`; un solo botón Guardar, sin autosave ni confirmación redundante. |
| Evidencia | DEV_REPORT por Development, TEST_REPORT propio e independiente por Tester; identificadores saneados, sin credenciales/tokens. |

## Alcance y exclusiones

Incluye búsquedas, estado, concesión de un Rol, creación condicional de membresía faltante, recuperación de respuesta incierta y pruebas L3 en DEV. La publicación DEV de la API modificada se autorizó con el inicio de desarrollo y está registrada en DEV_REPORT. Excluye producción, despliegues fuera de DEV, alta/edición de cuentas o Roles, desasignación, edición de perfil, reactivación de membresía, grants nuevos, cambios de esquema, bitácora administrativa y cambios visuales fuera del conector.

## Bloques, dependencias y gates

| Bloque | Resultado | Dependencias | Salida |
|---|---|---|---|
| B1 — Inventario, Clarify y contrato | Cotejo fuente/OpenAPI/policy/esquema y contrato final | Instrucción directa del PO de iniciar SPEC015; preflight antes de actividad SQL DEV | Sin ambigüedad de ruta, autorización, tipos, atomicidad ni estados; sin esquema nuevo. |
| B2 — API y persistencia | Búsqueda, estado y Guardar seguro sobre tablas existentes | B1; preflight SQL DEV autenticado | Pruebas de contrato/SP, rollback e idempotencia; publicación DEV autorizada por paquete; rutas OpenAPI cotejadas. |
| B3 — Flujo Angular | Conector, precarga, captura, revisión y recuperación | Contrato de B1 y API publicada | Suite Angular/build focal; referencia visual y alertas respetadas. |
| B4 — E2E Development | Alta de asignación sintética y postchecks | B2+B3, login/preflight, fixture propio reiniciable | Recorrido real UI→API→SQL, casos negativos, rollback y cleanup exacto. |
| B5 — QA L3 y conciliación | Retest independiente de los criterios | Candidata DEV y gates de preparación | TEST_REPORT por caso; resultados parciales no se elevan; recomendación de cierre al PO. |

Grafo proveedor→consumidor: B1 → B2 → B3 → B4 → B5. Pruebas UI aisladas pueden avanzar antes de B2 solo después de aprobación y sin presentar mocks como integración. Si túnel o proveedor falla, bloquear solo casos dependientes y continuar lo independiente.

## Reglas de ejecución y riesgo

- T001 determina si existe operación compatible; el SP legado por sí solo es insuficiente en la definición revisada. No cambiar SQL/esquema ni inventar tablas para sortear la brecha.
- Ejecutar preflight SQL DEV autenticado conforme a `handoffs/WORKFLOW.md` antes de consultas de esquema/datos o migraciones dependientes.
- Toda escritura de negocio usa fixtures sintéticos propios en DEV, baseline exacto, correlación, postcheck y cleanup solo de registros propios.
- Antes de enviar QA: Development registra candidata exacta, OpenAPI, preflight y smoke; Tester autentica en su contexto y emite resultados independientes.
- Nunca guardar password/token/hash/salt ni mostrarlos en chat, transcript o evidencia. No incluir PII innecesaria en logs/reportes.
- Riesgo principal: asignar `UserRoles` sin membresía activa o con rol inválido; mitigación: revalidación server-side y transacción única. Riesgo de reintento: mitigación por clave única, estado y respuesta idempotente.

## Condición de inicio y cierre

El PO indicó explícitamente «Adelante con el desarrollo» el 2026-12-16. La instrucción habilita esta implementación en DEV dentro del alcance descrito. Se mantienen los gates proveedor→consumidor y QA L3 de Tasks. El cierre normal requiere criterios obligatorios con QA L3; solo el PO puede cerrar aceptando residuales, preservando el estado real de QA. Por orden expresa posterior «ok cerremos el SPEC», SPEC015 queda cerrado por excepción conforme al registro `handoffs/015-ligue-usuario-rol/AUTHORIZATIONS.md` A-015-02 y al acta `CLOSURE.md`; no equivale a completar QA L3.
