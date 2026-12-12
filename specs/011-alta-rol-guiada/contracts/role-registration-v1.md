# Contrato propuesto — role-registration/v1

**Estado:** propuesta provisional; no se presume implementado ni aprobado.  
**Proveedor:** API compartida Mantarraya existente. Angular no conecta con SQL.

## Propósito

Capturar temporalmente un Role y confirmarlo contra `security.Roles`. No reutilizar el buscador general para las respuestas del formulario. La existencia y uso de rutas equivalentes debe verificarse antes de crear una ruta nueva.

## Operaciones lógicas provisionales

Si no existe un contrato compatible, proponer en API existente una acción tipada y versionada con equivalentes a:

- `open`: crea/reutiliza operación temporal idempotente y entrega OperationId/revisión/estado.
- `view`: devuelve snapshot actual de una operación correlacionada.
- `capture`: acepta solo `APPLICATION`, `NAME` o `DESCRIPTION`; valida orden y límites y devuelve snapshot tipado.
- `confirm`: valida permiso/alcance actual y crea exactamente un Role; respuesta incluye estado terminal e Id generado.
- `status`: permite recuperar resultado de una misma operación tras timeout.
- `cancel`: descarta solo operación propia no confirmada.

Los nombres/rutas son vocabulario de propuesta; Developer debe cotejar el API y los contratos actuales antes de fijarlos. No agregar esquema si puede resolverse con tablas y recursos temporales existentes. No declarar permiso efectivo solo por `[Authorize]`: verificar policy y ownership de Application del lado servidor.

## Reglas de request/respuesta

- Sesión/identidad sale de claims; no aceptar actor/rol desde body.
- `ApplicationId` solo proviene de selección por identidad y se valida al guardar.
- `Name` requerido, longitud 1–50; `Description` null u opcional, máximo 200.
- Errores de campo, duplicidad, sesión y autorización tienen códigos estables, mensaje seguro y no incluyen body/secret.
- Revisiones/OperationId evitan captura fuera de orden y doble confirmación; same-operation retry devuelve mismo resultado.
- Unique conflict de `(ApplicationId, Name)` se transforma en conflicto funcional; constraint SQL protege carrera.
- `RoleScreens`/`UserRoles` no se invocan.

