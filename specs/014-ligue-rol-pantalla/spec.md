# SPEC 014 — Liga guiada de Rol y Pantalla

**Estado:** `CLOSED` por orden expresa del PO A-014-03, como excepción con QA L3 `PARTIAL`; TP-014-09 conserva `NOT_RUN` y su riesgo residual.
**Nivel propuesto:** L3, porque modifica relaciones de autorización y puede ampliar las pantallas visibles por un Rol.  
**Fecha:** 2026-12-15 · America/Mexico_City  
**Destino aprobado:** Angular local y API/SQL DEV por la ruta estándar; producción excluida.

## Objetivo

Permitir a un administrador autorizado vincular un Rol existente con una Pantalla existente desde el conector entre ambas tarjetas. El vínculo se crea únicamente después de que el usuario revise la pareja y pulse Guardar.

## Flujo

1. El usuario pulsa el conector Rol–Pantalla. Faro activa el conector en amarillo/ámbar y abre el panel de captura guiada del lado izquierdo, conservando el chat.
2. Faro reutiliza las selecciones estructuradas vigentes de Rol y Pantalla. Si ambas están elegidas, consulta el estado de la pareja y muestra directamente el resumen; si falta una, pregunta solo por esa selección. Si faltan ambas, solicita Rol y después Pantalla.
3. Las búsquedas presentan coincidencias del catálogo actual con nombre/código y Aplicación. La selección debe ser explícita cuando haya más de una coincidencia. El cliente conserva los IDs, no convierte texto libre en identidad.
4. Solo se ofrecen parejas elegibles: el Rol y la Pantalla pertenecen a la misma Aplicación activa; la Pantalla está activa. El Rol debe existir y pertenecer a esa Aplicación. Si el modelo tiene un estado o baja lógica para el Rol, se exige que sea elegible/activo; si no tiene estado, su existencia en el catálogo es la condición de elegibilidad.
5. El resumen muestra Rol, Aplicación y Pantalla. Guardar es la única acción que crea la relación; no existe una confirmación adicional ni guardado automático.
6. Si la pareja ya está vinculada, Faro informa el estado y no ofrece Guardar. Si Guardar obtiene una respuesta incierta, consulta el estado de esa misma pareja antes de ofrecer otro envío.
7. Cancelar antes de Guardar descarta la propuesta y restaura el chat, historial y selecciones anteriores sin escribir.

## Datos de la selección

| Dato visible | Regla funcional |
|---|---|
| Rol | Obligatorio; seleccionar un Rol existente del catálogo actual. |
| Pantalla | Obligatoria; seleccionar una Pantalla existente y activa. |
| Aplicación | Se muestra como contexto del Rol y la Pantalla; ambos deben pertenecer a la misma Aplicación. No se solicita como tercer dato. |

Los detalles físicos y la política de estado del Rol se determinan en las fuentes vigentes antes de implementar; no se inventará un estado ni se implementará desvinculación en este alcance.

## Autorización e integridad

- Permitir la operación solo al administrador autorizado de Faro y volver a comprobar la autorización en servidor en cada búsqueda, consulta de estado y Guardar.
- El servidor revalida actor, Rol, Pantalla, Aplicación activa, actividad de Pantalla, estado de Rol solo si existe en el modelo y coincidencia de `ApplicationId` al guardar; no confía en el panel, IDs enviados o selección previa.
- No se concede acceso a otra Aplicación: una relación solo puede unir Rol y Pantalla de la misma Aplicación.
- La clave compuesta existente impide duplicar la pareja. Una carrera concurrente se resuelve como `ALREADY_LINKED`, sin segunda fila.
- El servidor realiza la operación mediante la API Mantarraya compartida y persistencia parametrizada/transaccional. Angular no accede a SQL.
- Fallos, rechazo de autorización, cancelación y validación no dejan una relación nueva. La operación no cambia el estado ni los datos de los extremos.
- Alertas Default de PreClinic: Info durante la captura; Warning para pareja ya vinculada o condición corregible; Danger para permiso, validación o error; Success únicamente tras confirmación del servidor.

## Límites

- Un Rol y una Pantalla por guardado. Se pueden agregar otras Pantallas repitiendo el vínculo.
- Solo agregar vínculos. No desvincular, borrar, desactivar ni reactivar relaciones.
- No crear o editar Roles/Pantallas, Aplicaciones, usuarios, membresías, permisos globales ni asignaciones de usuarios.
- No modificar autenticación, permisos, esquema de negocio o producción. Cualquier delta SQL aditivo requiere estar declarado y revisado en el paquete aprobado.
- No crear una API paralela ni bitácora administrativa.
- Reutilizar el componente/conector, panel y alertas existentes; sin cambio visual adicional al estado amarillo/ámbar y la activación del conector específico. Referencia detallada en `design-reference.md`.

## Escenarios y criterios de aceptación

### US1 — Asignar una Pantalla a un Rol (P1)

Como administrador autorizado, quiero seleccionar un Rol y una Pantalla de la misma Aplicación, revisar la pareja y guardarla para conceder esa Pantalla al Rol.

- **AC-014-01:** el conector inicia el flujo guiado, queda resaltado y abre el panel izquierdo sin perder el chat.
- **AC-014-02:** las selecciones estructuradas vigentes se precargan; solo se preguntan las faltantes y no hay escritura antes de Guardar.
- **AC-014-03:** la búsqueda muestra catálogos actuales y requiere selección inequívoca por ID; no hay listas hardcodeadas ni resolución de entidad por texto libre.
- **AC-014-04:** el resumen muestra Rol, Aplicación y Pantalla antes de Guardar; la única confirmación es Guardar.
- **AC-014-05:** Guardar acepta solo Rol/Pantalla existentes y elegibles de la misma Aplicación activa; la Pantalla debe estar activa. Para el Rol, se valida estado/baja solo si el modelo lo ofrece; si no, basta su existencia y pertenencia a esa Aplicación.
- **AC-014-06:** la sesión y autorización se validan en el servidor al consultar y guardar; un actor sin permiso no enumera ni asigna fuera de su alcance.
- **AC-014-07:** la pareja nueva agrega exactamente una fila con los IDs seleccionados y no altera otras filas/entidades.
- **AC-014-08:** pareja ya vinculada, reintento, doble clic o concurrencia no generan duplicados y muestran estado comprensible.
- **AC-014-09:** ante respuesta incierta, el cliente consulta estado de la misma pareja antes de permitir otro envío; nunca muestra Success antes de confirmación.
- **AC-014-10:** cancelar, validación fallida, permiso denegado o fallo transaccional no crean vínculo parcial ni modifican Rol/Pantalla.
- **AC-014-11:** alertas Default usan la variante y color contextual correctos; el control es accesible por teclado y en escritorio/móvil.

## Éxito

- Un administrador autorizado completa el vínculo desde Faro sin reintroducir selecciones vigentes.
- Cada pareja nueva produce exactamente una relación persistida y consultable.
- Ningún caso de selección cruzada, pantalla inactiva, duplicidad, falta de autorización, cancelación o fallo deja una relación no solicitada.
- El resultado incierto se resuelve consultando la pareja; no hay reintento ciego.

## Dependencias y supuestos

- SPEC013 define el precedente visual y operativo: selección estructurada, precarga, panel izquierdo, Guardar/Cancelar, estado del vínculo y alertas Default.
- La documentación vigente registra `security.RoleScreens` con PK `(RoleId, ScreenId)`, `security.Roles.Id` entero y `security.Screens.Id` entero; Desarrollo debe cotejar las claves foráneas, tipos, políticas, estados y operación de persistencia efectivos de DEV antes de cerrar contrato.
- El Swagger DEV consultado el 2026-12-15 no anuncia rutas de búsqueda/estado/guardado para Role–Screen. Se propone un recurso versionado dentro de la API compartida si el inventario confirma que no existe operación compatible.
- La decisión de operación por una pareja, alta solamente y duplicado sin mutación es una propuesta de alcance para revisar junto con el paquete; no es aprobación de implementación.
