# Clarify — SPEC 014 Liga guiada de Rol y Pantalla

**Fecha:** 2026-12-15 · America/Mexico_City  
**Estado:** reglas funcionales aprobadas; inventario y cierre de contrato T001–T005 completados para DEV.
**Clasificación:** L3 por su efecto en autorización y persistencia de relaciones.

## Solicitud del PO

El PO indicó iniciar el siguiente SPEC para ligar Roles con Pantallas y pidió que siga el mecanismo funcional de Compañía–Aplicación. La respuesta de análisis recomendó captura de una pareja por Guardar, solo vínculo aditivo, no duplicar y usar selecciones estructuradas.

## Decisiones y reglas trasladadas

1. El inicio ocurre desde el conector Rol–Pantalla; su estado activo es amarillo/ámbar y el panel guiado queda a la izquierda, como en SPEC013.
2. Si las dos tarjetas contienen selecciones válidas, se usan como valores iniciales; solo se preguntan datos faltantes. La precarga no guarda.
3. El usuario revisa una pareja Rol–Pantalla y pulsa Guardar una vez. Una operación asigna una Pantalla a un Rol; otras Pantallas se agregan con operaciones separadas.
4. Solo se puede ligar una Pantalla activa de la misma Aplicación del Rol, dentro de una Aplicación activa. El backend revalida identidad, estado y permiso al guardar.
5. Una pareja ya existente no genera otra fila. El flujo informa que ya está vinculada; no elimina, desactiva ni reactiva relaciones.
6. Cancelar no modifica datos; las alertas siguen las variantes Default de PreClinic y Success requiere confirmación del servidor.

Estas reglas reflejan el alcance pedido y el patrón de SPEC013. El PO autorizó iniciar Development mediante A-014-01; los hallazgos técnicos pendientes se resolverán en B1 sin ampliar el alcance.

## Verificaciones técnicas completadas en B1

- Confirmar esquema DEV de `security.RoleScreens`, tipos y FK; revisar si las claves o SP existentes garantizan la misma Aplicación.
- Confirmar si `security.Roles` tiene un campo de estado y qué estados permiten asignación; si no lo tiene, la existencia bajo una Aplicación activa define la elegibilidad; no inventar `IsActive`.
- Confirmar la política de autorización y el alcance efectivo de `FARO_ADMIN` para administrar asignaciones.
- Cotejar OpenAPI, repositorios y procedimientos para determinar si hay operación compatible. El Swagger consultado el 2026-12-15 no mostraba rutas de relación Rol–Pantalla.
- Diseñar el endpoint versionado compartido solo si la inspección no encuentra una operación compatible.
- Confirmar estrategia transaccional, errores, clave natural de idempotencia y recuperación por estado.
- Cotejar elemento, clase y colores computados del conector existente; no extender cambios a otros conectores.

## Preguntas abiertas

No quedan decisiones funcionales pendientes en B1. El contrato se cerró contra las fuentes activas; el desarrollo y publicación API autorizados se limitan a DEV. Producción sigue excluida.
