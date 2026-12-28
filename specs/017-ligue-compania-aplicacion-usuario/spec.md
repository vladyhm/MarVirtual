# SPEC 017 — Ligue de Compañía, Aplicación y Usuario

**Estado** Aprobado para desarrollo DEV · L3. Orden PO registrada en AUTHORIZATIONS.md.
**Destino propuesto** Faro Angular, Mantarraya compartida y SQL DEV de la Mac. Sin producción.

## Objetivo
Un administrador de Faro puede asociar un usuario existente a una compañía general y una aplicación existente mediante el nuevo conector superior del diagrama.

## Historias de usuario
### US1 · Seleccionar y revisar
Como administrador, al pulsar el conector Compañía–Aplicación–Usuario quiero reutilizar las selecciones vigentes del diagrama y completar solo lo faltante. El conector se ilumina en amarillo, el panel izquierdo muestra los pasos y el resumen permite editar antes de Guardar.
**Aceptación** Se muestran identidades inequívocas y contexto; una selección incompatible se invalida y se explica. Cancelar limpia la captura sin guardar.

### US2 · Registrar el vínculo
Como administrador quiero guardar una asociación válida para que quede registrada en el catálogo existente.
**Aceptación** Guardar revalida permisos y elegibilidad en servidor, registra una sola relación y confirma su estado. Repetir no duplica. Una relación inactiva no se reactiva automáticamente.

### US3 · Recuperar y entender
Como administrador quiero saber por qué no puedo guardar y recuperar una respuesta incierta sin duplicar.
**Aceptación** Una alerta informa selección inválida, vínculo existente, conflicto o servicio no disponible. Ante resultado incierto se consulta el estado del mismo triple antes de reintentar.

## Requisitos
- FR-001 Abrir el flujo desde el conector nuevo; preservar los demás conectores y el historial.
- FR-002 Precargar selecciones estructuradas vigentes de Compañía, Aplicación y Usuario; pedir únicamente lo faltante.
- FR-003 Buscar en catálogo actual con IDs, nombre y código o correo para desambiguar. No persistir texto libre.
- FR-004 Mostrar compañías y aplicaciones activas autorizadas; aplicaciones ligadas activamente a la compañía seleccionada.
- FR-005 Seleccionar usuario global elegible con membresía activa en la aplicación. Exigir IsActive=1, IsBlocked=0, IsDeleted=0, EmailActivated=1 y SalesActivationStatus=1 conforme al patrón de SPEC015. No crear cuentas ni membresías.
- FR-006 Mostrar resumen del triple y guardar solo por acción explícita.
- FR-007 Revalidar en servidor la sesión administrativa, los tres elementos y las dos relaciones base activas.
- FR-008 Insertar como máximo una fila activa en security.UserCompanyApplications; si ya existe activa informar sin duplicar, si está inactiva rechazar sin reactivar.
- FR-009 Obtener CreatedByUserId de la identidad autenticada y conservar valores por defecto del servidor SQL. No confiar en actor enviado por cliente.
- FR-010 Cancelar no escribe. Ante fallo no dejar cambios parciales; ante respuesta incierta consultar estado antes de repetir.
- FR-011 Usar alertas Default de la plantilla y estados de carga, vacío, error y éxito confirmado.
- FR-012 No modificar perfiles, roles, permisos, membresías o vínculos previos; no crear tablas ni bitácora.

## Reglas y límites
La compañía procede de GeneralCompanies, nunca de REFA.Companies. La combinación requiere CompanyApplications y ApplicationUsers activas. No se infiere que Users.CompanyId autorice el acceso. Se conserva el alcance de administración Faro validado en servidor. No hay alta de compañía, aplicación o usuario en este flujo. No se cambia el esquema ni se despliega por esta definición.

## Criterios de aceptación
- AC-017-01 Conector activo y panel coherentes; precarga de los tres extremos y cada combinación faltante.
- AC-017-02 Búsqueda dinámica, selección inequívoca y descarte de dependientes incompatibles al editar.
- AC-017-03 Resumen y confirmación explícita; Cancelar limpia captura sin escrituras.
- AC-017-04 Guardado válido produce exactamente una relación con actor autenticado.
- AC-017-05 Repetición/concurrencia no duplica; relación inactiva no se reactiva.
- AC-017-06 Rechazar entidades o relaciones base ausentes/inactivas, y permisos insuficientes, sin escritura.
- AC-017-07 Fallo transaccional sin escritura parcial; respuesta incierta resuelta por consulta de estado.
- AC-017-08 Alertas semánticas y navegación accesible en escritorio y móvil; otros flujos conservados.

## Éxito
En los casos definidos, el triple válido queda una sola vez, los casos rechazados dejan cero cambios y todas las combinaciones de precarga funcionan sin pedir datos ya seleccionados.

