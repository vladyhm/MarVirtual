# Clarify — SPEC 011 Alta guiada de Roles

**Estado:** análisis inicial completado; una decisión de producto pendiente antes de aprobar Plan/Tasks finales. La verificación técnica de collation se agenda para después de aprobación y preflight.  
**Fecha:** 2026-12-12 · America/Mexico_City

## Resuelto por la solicitud del PO

1. Datos: Aplicación existente obligatoria, `Name` obligatorio hasta 50, `Description` opcional hasta 200, `Id` generado por SQL.
2. Unicidad: `Name` no se repite dentro de una Aplicación; puede repetirse en otra.
3. Recorrido: reutiliza el patrón funcional de Alta de Pantallas: selección, captura por pasos, revisión, guardado explícito y cancelación.
4. Límite: crear Rol no significa asignar Pantallas/usuarios ni crear grants.
5. Selección ya estructurada: no repetir confirmación de Aplicación; usar el ID seleccionado.

## Verificaciones y única decisión material pendiente

| Tema | Estado | Salida requerida |
|---|---|---|
| Endpoint de escritura existente | La inspección estática de controladores/repositorios actuales halló `screen-registration/v1` y `application-registration/v1`; no halló una operación HTTP soportada para crear el catálogo `security.Roles`. `Auth/User_AssignRole` asigna un Rol existente a un usuario y no satisface este caso. | Resuelto para el diseño: incluir la operación en la API compartida existente; no inventar una API paralela ni confundir asignación con creación. La implementación confirma ownership y contrato del proveedor. |
| Permiso/alcance | La política Faro existente requiere sesión administrativa `FARO_ADMIN` en `ELFARO`; no se comprobó que esa policy por sí sola autorice crear Roles ni qué Aplicaciones puede administrar. El permiso de SPEC010 no se transfiere a SPEC011. | Recomendación al PO: reutilizar el mismo actor/policy ya vigente de administración Faro y el mismo alcance sobre Aplicaciones activas que quedó definido para SPEC010, validado en servidor. Riesgo aceptado: el mismo administrador puede crear roles en todas las Aplicaciones activas y futuras asignaciones siguen siendo otra operación. Si no es la intención, definir alcance antes de implementación. |
| Comparación de nombres | El índice único compuesto está en el SQL local; collation/normalización efectiva no se verificó contra DEV. | En implementación, el índice es autoridad para concurrencia; obtener semántica desde preflight/consulta permitida. Sin nueva regla de normalización sin decisión. |
| Referencia visual | Reutilizar markup, timeline, estados y alerta del flujo Pantallas; solo cambian etiquetas y número de pasos. | Development/Tester cotejan componentes exactos con la fuente/capturas vigentes de Pantallas; cambio se marca sin rediseño. Si falta referencia del punto afectado, mantener esa pieza fuera de DEV hasta resolverla y continuar lo demás. |

La recomendación de permisos es la única decisión de producto que el análisis local no puede resolver. No se solicita autorización por login, preflight, fixtures sintéticos, build, prueba ni retest rutinarios cubiertos por aprobación futura de SPEC/Plan/Tasks.

