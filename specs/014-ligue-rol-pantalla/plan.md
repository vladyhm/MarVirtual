# Plan — SPEC 014 Liga guiada de Rol y Pantalla

**Fecha:** 2026-12-15 · America/Mexico_City  
**Estado:** `CLOSED` por orden expresa del PO A-014-03; excepción con QA L3 `PARTIAL` y TP-014-09 `NOT_RUN`; producción excluida.
**Nivel:** L3.  
**Destino propuesto:** Angular local y API/SQL DEV por túnel existente; publicación a `mantarraya-dev` incluida si cambia el proveedor API; producción excluida.

## Enfoque

Extender el patrón de relaciones de SPEC013 a la pareja Rol–Pantalla: selección estructurada, precarga, captura asistida solo de campos faltantes, revisión, Guardar/Cancelar y estado de la relación. Una operación agrega como máximo una pareja. El servidor comparte Mantarraya, revalida autorización y elegibilidad y escribe mediante SP parametrizado en una transacción. No se presupone ni crea un almacenamiento temporal de captura cuando la clave natural de `RoleScreens` permite recuperar el estado.

## Contexto técnico

| Área | Propuesta |
|---|---|
| Cliente | Angular en `MarVirtualWeb/src/app/features/access-admin/`, componente `entity-relationships` y flujos/servicios/modelos del dominio. |
| API | Proveedor Mantarraya compartido `D:\Proyectos\API_dev`; Swagger DEV observado no contiene una operación Role–Screen. Crear recurso versionado dentro de `RAG-MarVirtual` solo si T002 confirma ausencia de ruta compatible. |
| SQL | SQL Server DEV por API/SP; `security.RoleScreens` y catálogos existentes. T002 confirma constraints/FK y T003 fija si basta el modelo sin migración. |
| Seguridad | Policy Faro vigente; servidor valida identidad, aplicación, actividad, alcance y permiso en búsqueda/estado/guardado. |
| Idempotencia | PK natural `(RoleId, ScreenId)`; estado consultable por pareja. Insert concurrente conflictivo devuelve `ALREADY_LINKED`; sin duplicados. |
| Pruebas | Angular/Vitest, API/SQL contractuales, E2E Developer y QA L3 independiente. Angular local `http://localhost:4200`; API/SQL por túnel existente documentado. |
| Visual | Cambio acotado al conector Rol–Pantalla y panel/alertas del patrón aprobado; sin cambio visual adicional. Mapa exacto en `design-reference.md`. |

## Alcance y exclusiones

Incluye búsqueda de Roles/Pantallas elegibles, consulta de estado y alta de un vínculo por vez. Si se implementa una ruta nueva o se modifica la API, el envío de esa versión a `mantarraya-dev` forma parte del alcance aprobado del paquete para permitir la integración. Excluye desvincular, alta/edición de Rol/Pantalla, Aplicación, usuario, cambios a grants, producción, API paralela, tabla auxiliar por defecto y bitácora de cambios.

## Bloques y dependencias

| Bloque | Entrega | Depende de | Salida |
|---|---|---|---|
| B-SPEC014-001 — Contrato e inventario | Esquema, policy, operación existente, filtros y contrato final | A-014-01 | COMPLETO; campos/tipos/FK/estado/alcance confirmados; contrato cerrado. |
| B-SPEC014-002 — Proveedor API/SQL | Búsquedas, status, save, transacción e idempotencia | B1 completo y preflight SQL T002 | Contrato disponible; pruebas proveedor/regresiones; paquete publicado a DEV conforme A-014-01. |
| B-SPEC014-003 — Flujo Angular | Conector, precarga, selección, revisión, Cancelar y alertas | Contrato y rutas/proveedor | Cliente consume IDs/contrato; suite y build focales. |
| B-SPEC014-004 — E2E Developer | Vínculo nuevo desde Faro y casos de elegibilidad | B2+B3, candidata y fixture propio | Recorrido real, postchecks exactos, rollback/cleanup. |
| B-SPEC014-005 — QA L3 y conciliación | Validación independiente, riesgos, reporte y recomendación | B4 y gates de QA | Tester emite dictamen por caso; solo PO cierra. |

**Grafo:** B1 → B2 → B3 → B4 → B5. Dentro de B1, T002/T003 proveen contrato y persistencia a B2; B2 entrega el proveedor a B3/B4. B3 puede avanzar en pruebas aisladas no dependientes del proveedor, pero integración espera rutas cotejadas. No hay ciclo identificado.

## Seguridad, preflight y entrega

- A-014-01 autoriza Development en DEV. T001–T005 cerraron el inventario y contrato; B2 puede implementarse conforme a este paquete.
- Antes de consultas o cambios SQL, ejecutar preflight SQL DEV autenticado del WORKFLOW. Bloquear solo tareas dependientes si falla.
- Si cambia API, traer referencia activa Mac, comparar, mapear staging, compilar/pruebas y regresiones HINEBA/Faro; el envío a `mantarraya-dev` queda incluido por A-014-01. Cotejar rutas OpenAPI del mismo paquete. Producción y cambios de ambiente siguen excluidos.
- E2E inicia con una pareja sintética nueva, sin usar datos reales; postcheck exacto y cleanup solo propio. No ejecutar fixtures mutables en paralelo.
- Antes de QA, Developer acredita candidata, preflight/smoke y fixture reiniciable; Tester verifica preparación de manera independiente según WORKFLOW. L3 requiere dictamen independiente. Build/Swagger no equivalen a PASS funcional.
- No commit/push, producción, permisos nuevos ni eliminación de vínculos.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Un Rol ve pantallas de otra Aplicación | Igualdad de ApplicationId validada dentro de la operación de escritura; casos negativos cruzados. |
| Permiso por UI solamente | Policy y alcance server-side en cada endpoint. |
| Pantalla desactivada después de la revisión | Revalidar estado al guardar en la misma transacción/consistencia equivalente. |
| Duplicidad por clic/reintento/concurrencia | PK compuesta, respuesta `ALREADY_LINKED`, `/status` antes de reintento. |
| Respuesta de éxito prematura | UI Success únicamente en confirmación del servidor. |
| Falla parcial | Operación atómica, fault test con cero relación después del rollback. |
| Errores de UI en historial/estilo | Reutilizar flujo de selección y panel existente; pruebas de captura, restauración, alertas, teclado y viewport. |

## Salida del Plan

El inventario confirmó que se requiere la nueva ruta versionada y SP descritos en el contrato. A-014-01 autoriza implementación y publicación en DEV declaradas; no autoriza producción. El cambio se limita al SP nuevo, sin alterar tablas o esquema de catálogos.
