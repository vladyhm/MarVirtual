# Tasks — SPEC 001

**Estado:** DRAFT · Pendiente de Clarify, Analyze y aprobación PO. IDs propuestos; no ejecutar hasta aprobación de SPEC, Plan y Tasks.

| ID / Bloque | Resultado | Requisitos | Tareas incluidas | Criterios de salida | Riesgo/dependencias |
|---|---|---|---|---|---|
| B-001 Identidad y límites | Decisión verificable de quién entra al portal y a qué | FR-001, NFR-001, NFR-002 | Acordar estructura `MarVirtualWeb/` y `API/`; confirmar destino DEV; definir configuración segura; mapear Auth; definir registro/aplicación y rol administrador; diseñar matriz de autorización y contrato; definir `RAG-MarVirtual`. | No existe ruta de administración sin autorización explícita; bootstrap controlado definido; destino DEV documentado sin secretos; RAG especificado. | L3; bloquea el resto. |
| B-002 Usuarios | Operación central de cuentas segura | FR-002, FR-003, FR-004, FR-010 | Diseñar búsqueda/paginación, vista de detalle, altas/campos editables, estados globales, manejo de contraseña inicial. | UI diferencia estados; API protege campos secretos; aceptación de desactivación global comprobable. | Depende B-001 y de flujos User_* actuales. |
| B-003 Membresías por aplicación | El admin gestiona acceso por cada app | FR-005, FR-010 | Consultar, habilitar y deshabilitar `ApplicationUsers`; modelar asignaciones múltiples sin duplicar cuenta global. | Cambiar membresía sólo afecta la app seleccionada y estado posterior es visible. | Revisar invalidación de sesiones y capacidad aplicación. |
| B-004 Roles de usuario | Roles vinculados a membresías de una app | FR-006, FR-009 | Leer roles por app; asignar/quitar roles; mostrar roles y pantallas resultantes. | No admite rol de otra app; matriz coincide con acceso efectivo devuelto por Auth. | Depende B-003 y política de asignación. |
| B-005 Catálogos de roles y pantallas | Administrar menú/permisos por app | FR-007, FR-008, FR-009 | CRUD de roles; CRUD de pantallas; matriz rol-pantalla; verificar transacciones/índice único y consistencia por app. | No se puede asociar pantalla de otra app; rutas sirven la mecánica vigente de cada aplicación. | Contrato `my-screens`/equivalente por verificar; casos TP búsqueda a revisar. |
| B-006 Portal Angular | Flujos web listos e integrados | FR-001 a FR-010, NFR-004, NFR-005 | Estructura por dominios; shell, navegación, tablas/forms, feedback y adaptabilidad; consumir contratos aprobados. | Rutas sólo aparecen cuando se autorizan; estados accesibles y acciones nombran su ámbito. | Depende contratos B-001 a B-005. |
| B-007 Integración y seguridad | Verificación transversal independiente | FR-001 a FR-011, NFR-001 a NFR-007 | pruebas contrato/API/SQL, autorización, transacciones, UX, regresión Auth y compatibilidad; revisión Tester. | Todos los criterios tienen evidencia; fallos y límites registrados; L3 QA listo para cierre. | Depende de todos los bloques y ambiente autorizado. |

## Dependencias proveedor → consumidor

```text
B-001 → B-002 → B-003 → B-004 → B-006
                   └→ B-005 → B-006
B-001, B-002, B-003, B-004, B-005, B-006 → B-007
```

## Puertas pendientes

- Completar Clarify: identidad/rol del administrador, alta de usuario, políticas globales, efecto sobre sesiones activas y autoridad CRUD de catálogos.
- Inspeccionar contratos actuales de Mantarraya Auth y SP existentes sin mostrar secretos ni leer credenciales.
- Validar si las rutas del portal central se registran como pantallas en la aplicación que lo aloje.
- Cerrar decisiones de integridad de `RoleScreens` y validación cross-app.
- Crear matriz ejecutiva de pruebas acorde L3 durante Plan/Analyze.

