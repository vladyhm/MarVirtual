# Decisiones y autorizaciones — SPEC013

Registro append-only de decisiones materiales del PO. La resolución de Clarify no equivale a aprobación del paquete ni a autorización de implementación.

| ID | Fecha | Autoridad | Decisión | Efecto y límite |
|---|---|---|---|---|
| C-013-01 | 2026-12-14 · America/Mexico_City | PO (Vladimir), en este chat | «permitir solo entidades activas y autorizadas, y no duplicar ni reactivar implícitamente un vínculo existente. De acuerdo». | Solo Compañía/Aplicación activa y autorizada; un par activo existente no se duplica; vínculo inactivo no se reactiva ni se recrea implícitamente. El servidor valida al guardar. Es decisión funcional para Clarify; no aprueba SPEC/Plan/Tasks ni inicia desarrollo. |
| PO-013-DEV-001 | 2026-12-14 · America/Mexico_City | PO (Vladimir), en este chat | «adelante con el desarrollo». Aprobación del paquete SPEC/Plan/Tasks/test-plan y ejecución de las tareas declaradas. | Desarrollo y verificación en MarVirtualWeb/API compartida y DEV según el Plan; producción, cambios fuera de alcance y commit/push excluidos. La publicación API se hará solo si la ruta aprobada del bloque la incluye y sus gates se cumplen; el paquete no autoriza producción. |
| PO-013-CLOSE-001 | 2026-12-14 · America/Mexico_City | PO (Vladimir), en este chat | «cierra el SPEC». | Orden expresa de cierre por excepción. Se conservan TP-013-01–09 como `PASS_QA_FOCAL`, T017 como `PARTIAL` y sin `QA L3 PASS`; se acepta el riesgo de que la corrección Angular más reciente se probó en el árbol local compartido sin una candidata completa congelada por SHA. No autoriza producción, commit ni push. |

La autorización de desarrollo está registrada; no hay autorización de producción, commit o push.
