# Clarify — SPEC 011 Alta guiada de Roles

**Estado:** decisiones funcionales confirmadas; Clarify cerrado. El PO aprobó el paquete e inicio de desarrollo DEV el 2026-12-12. La collation se verificó en T002.
**Fecha:** 2026-12-12 · America/Mexico_City

## Resuelto por la solicitud del PO

1. Datos: Aplicación existente obligatoria, `Name` obligatorio hasta 50, `Description` opcional hasta 200, `Id` generado por SQL.
2. Unicidad: `Name` no se repite dentro de una Aplicación; puede repetirse en otra.
3. Recorrido: reutiliza el patrón funcional de Alta de Pantallas: selección, captura por pasos, revisión, guardado explícito y cancelación.
4. Límite: crear Rol no significa asignar Pantallas/usuarios ni crear grants.
5. Selección ya estructurada: no repetir confirmación de Aplicación; usar el ID seleccionado.

## Verificaciones y decisiones confirmadas

| Tema | Estado | Salida requerida |
|---|---|---|
| Endpoint de escritura existente | La inspección estática de controladores/repositorios actuales halló `screen-registration/v1` y `application-registration/v1`; no halló una operación HTTP soportada para crear el catálogo `security.Roles`. `Auth/User_AssignRole` asigna un Rol existente a un usuario y no satisface este caso. | Resuelto para el diseño: incluir la operación en la API compartida existente; no inventar una API paralela ni confundir asignación con creación. La implementación confirma ownership y contrato del proveedor. |
| Permiso/alcance | El PO confirmó «SI»: `FARO_ADMIN` en `ELFARO` puede crear Roles para todas las Aplicaciones activas. | Decisión incorporada a SPEC: el servidor valida sesión, rol y Aplicación activa al guardar. No se crean asignaciones ni se transfiere automáticamente la autorización de SPEC010. |
| Comparación de nombres | El índice único compuesto está en el SQL local; collation/normalización efectiva no se verificó contra DEV. | En implementación, el índice es autoridad para concurrencia; obtener semántica desde preflight/consulta permitida. Sin nueva regla de normalización sin decisión. |
| Referencia visual | Reutilizar markup, timeline, estados y alerta del flujo Pantallas; solo cambian etiquetas y número de pasos. | Development/Tester cotejan componentes exactos con la fuente/capturas vigentes de Pantallas; cambio se marca sin rediseño. Si falta referencia del punto afectado, mantener esa pieza fuera de DEV hasta resolverla y continuar lo demás. |

El PO respondió «SI» y confirmó `FARO_ADMIN` en `ELFARO` con alcance sobre todas las Aplicaciones activas. La decisión queda incorporada a SPEC y Plan; el servidor revalida sesión, rol y que la Aplicación siga activa al guardar. No se crean asignaciones. No se solicita autorización por login, preflight, fixtures sintéticos, build, prueba ni retest rutinarios cubiertos por aprobación de SPEC/Plan/Tasks.

- Q: ¿Aplica `FARO_ADMIN` en `ELFARO` sobre todas las Aplicaciones activas, como recomendación, o indicar otro alcance? → A: Sí; `FARO_ADMIN` puede crear Roles en todas las Aplicaciones activas. El servidor revalida sesión, rol y estado activo al guardar.

