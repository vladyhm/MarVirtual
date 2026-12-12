# SPEC 011 — Alta guiada de Roles

**Estado:** Borrador de análisis; no aprobado para implementación.  
**Nivel propuesto:** L3 — modifica el catálogo de seguridad y afecta decisiones posteriores de autorización.  
**Fecha:** 2026-12-12 · America/Mexico_City  
**Origen:** solicitud del Product Owner para analizar el alta de Roles siguiendo el proceso funcional de Pantallas.

## Clarify

El PO definió los campos y reglas de almacenamiento de Roles, y pidió reutilizar el proceso funcional guiado de Pantallas. La auditoría SPEC010 informa los problemas de ejecución que este paquete previene. No se solicita otra definición para esos puntos.

Pendiente de producto antes de aprobar Plan/Tasks finales: identidad autorizada y alcance de Aplicaciones para crear Roles; no se hereda automáticamente el alcance de SPEC010. La inspección estática de la API actual no encontró operación HTTP soportada de creación de Roles; se planifica como trabajo del proveedor API, no como nueva API paralela. Los límites efectivos de normalización/collation se verificarán técnicamente después de aprobación y preflight. No se consulta SQL DEV en esta preparación.

## Objetivo

Permitir que un administrador autorizado cree un Rol en una Aplicación existente mediante una captura guiada breve. Se guarda el Rol solo al confirmar el resumen y no se asignan Pantallas, Usuarios ni permisos.

## Alcance

- Abrir el panel «Capturando Roles» mediante el comando o el inicio «+» compatible con el patrón Faro.
- Elegir una Aplicación existente del alcance permitido. Si la caja superior ya contiene una selección estructurada válida, usar su `ApplicationId` sin pedir la misma selección otra vez. De lo contrario, buscar por nombre/código y mostrar coincidencias para una elección explícita.
- Capturar `Name` requerido (máximo 50 caracteres) y `Description` opcional (máximo 200).
- Mostrar resumen editable y guardar solo después de la acción explícita Guardar.
- Cancelar sin insertar Rol y restaurar el chat previo.
- Validar permiso y alcance de Aplicación en el servidor; no confiar en selección o rol declarado por el cliente.
- Resolver respuesta perdida consultando el estado de la misma operación antes de ofrecer otro guardado.

## Fuera de alcance

- Asignar `RoleScreens`, `UserRoles`, `ApplicationUsers` o permisos; crear un Rol no le concede acceso a ninguna Pantalla.
- Crear Aplicaciones/Pantallas, usuarios, autenticación nueva o cambiar la relación entre catálogos.
- Modificar tablas/índices existentes si no se demuestra una carencia real; producción; despliegues fuera de DEV aprobada.
- Reabrir SPEC008, SPEC009 o SPEC010, o convertir sus resultados parciales/excepciones en evidencia de SPEC011.

## Datos y reglas

| Campo | Regla conocida por el PO / modelo local | Comportamiento a especificar |
|---|---|---|
| `ApplicationId` | Obligatorio; FK a Aplicación existente | Guardar el ID elegido; validar existencia, estado permitido y alcance en servidor |
| `Name` | `nvarchar(50) NOT NULL`; único por `ApplicationId` | Rechazar vacío y >50; la restricción única de BD es autoridad también ante concurrencia |
| `Description` | `nvarchar(200) NULL`; opcional | Rechazar >200; omisión se representa como `NULL` salvo que el contrato existente indique otra cosa |
| `Id` | `int IDENTITY(1,1)` | Generado por SQL; no lo envía el cliente |

La definición local versionada de `security.Roles` declara `UQ_Roles_App_Name(ApplicationId, Name)` y FK a `security.Applications`. El nombre igual en aplicaciones distintas es válido. La sensibilidad a mayúsculas, acentos, espacios y collation depende de la BD vigente y queda por verificar en el preflight del bloque de implementación; no se inventa normalización.

## US1 — Crear un Rol

Como administrador autorizado, quiero elegir una Aplicación, capturar nombre y descripción opcional, revisar y guardar un Rol para organizar su catálogo sin conceder accesos.

**Prueba independiente principal:** la primera prueba funcional de DEV es el recorrido completo con Aplicación y Rol sintéticos propios: seleccionar, capturar, revisar, guardar, verificar exactamente una fila con los valores/Aplicación esperados y confirmar cero cambios a `RoleScreens`, `UserRoles` y otras asignaciones.

### Criterios de aceptación

- **AC-011-01:** La primera prueba de DEV completa apertura, selección de Aplicación sintética, captura, resumen, Guardar y verificación independiente; persiste exactamente un Rol ligado al `ApplicationId` seleccionado y devuelve su `Id` generado.
- **AC-011-02:** Abrir, seleccionar, capturar y mostrar el resumen no insertan el Rol. Guardar es la única transición que puede crear catálogo.
- **AC-011-03:** Una Aplicación preseleccionada desde la caja de entidades mediante identidad estructurada se acepta una vez, sin segunda confirmación. Una Aplicación escrita en el chat nunca se usa como ID; selector resuelve coincidencias y ambigüedad por nombre/código.
- **AC-011-04:** Nombre vacío/blanco y longitud 51 se rechazan sin perder los otros datos; longitud 50 se acepta. La misma combinación nombre/Aplicación duplicada devuelve conflicto claro sin nueva fila; el mismo nombre en otra Aplicación se permite.
- **AC-011-05:** Descripción omitida o nula se guarda como `NULL`; longitud 200 se acepta y 201 se rechaza conservando Name y Aplicación.
- **AC-011-06:** Cancelar antes de Guardar no crea Rol y restaura el chat e historial preexistente según el mecanismo vigente.
- **AC-011-07:** Doble clic/reintento de la misma confirmación no crea más de un Rol. Ante respuesta perdida, consulta el estado de la misma operación antes de permitir un nuevo envío.
- **AC-011-08:** La autorización y el alcance de Aplicación se revalidan en servidor al guardar; sesión ausente, permiso insuficiente, Aplicación inexistente/fuera del alcance o desactivada según regla acordada no crean Rol ni revelan datos fuera de alcance.
- **AC-011-09:** Crear Rol no agrega ni altera filas en `RoleScreens`, `UserRoles`, `ApplicationUsers` ni otras tablas de asignación.
- **AC-011-10:** Los mensajes de captura se conservan en español correcto; el viewport interno del chat mantiene visible el turno más reciente en desktop y móvil.

## Bordes

Aplicación ambigua/sin resultados; selección obsoleta; nombre con Unicode, espacios exteriores y longitudes 0/1/50/51; descripción 0/200/201; nombre duplicado por concurrencia; repetición con respuesta perdida; timeout en captura/guardado/STATUS; cancelación en cada paso; usuario sin autorización; ausencia de asignaciones nuevas.

## Clasificación propuesta

L3 por creación de entidades en el catálogo que alimenta asignaciones de autorización, con revisión server-side y QA independiente. La ausencia de `RoleScreens` en el alta limita el efecto inmediato, pero no elimina el riesgo de catálogo ni la necesidad de comprobar el permiso de creación.

