# Propuesta de contrato — registro de Pantallas v1 (SPEC010)

**Estado:** propuesta; no se encontró operación de escritura de security.Screens en el código API consultado.

## Ciclo esperado

Contrato versionado con acciones conceptuales open, capture, status, confirm y cancel, alineado con captura temporal vigente. Rutas exactas se determinan por convenciones API tras revisar operaciones existentes. Respuestas contienen estado, revisión, Aplicación, propuesta, errores tipados e identidad estable de operación; nunca secretos.

## Confirmación

Solicitud conceptual de Confirm contiene applicationId, code, route, title opcional, sortOrder opcional, operationId, revision y clave idempotente estable. API deriva operador de sesión, revalida permiso, alcance y Aplicación activa, valida longitudes y persiste únicamente tras Confirm explícito. Omite IsActive y CreatedAt para aplicar defaults.

## Estado tras respuesta perdida

status consulta por identidad de operación, propietario, sesión y tipo de flujo. Solo informa COMMITTED si el servidor demuestra el resultado. Repetir confirmación no crea segunda fila. Ante estado ambiguo, consultar status antes de ofrecer Guardar nuevamente.

## Cancelación

Antes de confirmar, descartar solo temporal propia según mecanismo vigente; no eliminar conversación ordinaria/preexistente. Confirmar/cancelar concurrentes deben dejar resultado servidor único; nunca compensar Confirm exitoso borrando Pantalla.

## Errores esperados

- Error tipado por campo; conservar valores válidos.
- Aplicación inexistente, fuera de alcance o inactiva: rechazo seguro y sin fila.
- Code duplicado en misma Aplicación: conflicto recuperable y propuesta preservada.
- Replay: mismo resultado sin nueva fila.
- Falla de red: estado incierto y consulta con la misma clave.

## Persistencia y permisos

Destino lógico security.Screens; ver data-model.md. No insertar RoleScreens ni alterar permisos, tablas o constraints. Pruebas parciales de SPEC008/009 no acreditan este recurso. Elegir SP/escritura tras revisar implementación vigente; no agregar esquema salvo necesidad demostrada y aprobación separada.
