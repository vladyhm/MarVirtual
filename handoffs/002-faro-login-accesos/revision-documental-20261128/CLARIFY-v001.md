# Clarify — SPEC 001

**Estado:** DRAFT · La información confirmada está registrada en `spec.md`; estas preguntas tienen impacto material sobre autenticación, alcance o integridad.

| ID | Pregunta | Decisión recomendada para avanzar | Razón |
|---|---|---|---|
| C-001 | ¿Cómo autentican los administradores en esta plataforma y qué identidad/rol controla acceso al portal? | Usar el Auth de API Marvirtual y registrar la plataforma como aplicación, con rol administrador central que no se pueda asignar desde la propia UI. | Cierra el principal riesgo de escalamiento. |
| C-002 | ¿MVP debe crear usuarios y establecer contraseña inicial o sólo administrar usuarios ya creados? | Reutilizar el flujo seguro existente `User_Create` y recuperación/cambio obligatorio, siempre que se defina el primer acceso; no permitir contraseña visible ni fija. | La tabla incluye alta y procedimientos, pero el flujo operativo no está confirmado. |
| C-003 | Al bloquear cuenta o deshabilitar acceso a una app, ¿qué ocurre con sesiones y JWT vigentes? | Revocar refresh tokens correspondientes y hacer que API valide estado en operaciones sensibles; acordar la latencia de revocación JWT. | Define si la revocación es inmediata. |
| C-004 | ¿El administrador central puede gestionar todas las aplicaciones? ¿Se requieren administradores limitados por aplicación? | MVP con alcance global sólo para un rol central explícito; dejar delegación por app fuera. | Reduce complejidad de autorización inicial. |
| C-005 | ¿Se permite crear/editar/activar/desactivar aplicaciones desde UI o sólo administrarlas como catálogo estable? | UI consulta catálogo; CRUD de aplicaciones queda restringido a mantenimiento controlado en MVP. | Evita cambiar códigos que son dependencias de cliente/API. |
| C-006 | ¿Qué campos personales se pueden editar y qué política aplica a cuentas eliminadas, correos duplicados o cuentas bloqueadas? | Permitir nombre, teléfono y correo sólo si API valida unicidad y estado; eliminación lógica conserva reglas actuales. | Aclara comportamiento de `Users`. |
| C-007 | ¿Cambiar roles/pantallas debe surtir efecto al instante en sesiones ya iniciadas? | Reconsultar `my-screens` al refrescar/renovar sesión; fijar además política para datos protegidos del API. | Define consistencia entre UI y servidor. |
| C-008 | ¿El alta de pantallas se realiza sólo desde el portal o también por despliegues de cada equipo de aplicación? | Mantener una sola fuente (BD) y permitir portal + despliegue idempotente versionado si ambas rutas son necesarias. | Evita catálogos desincronizados; pendiente dueños de aplicaciones. |
| C-009 | TURNNO: ¿MVP incluye usuarios/roles/pantallas y pospone dispositivos, o todo el módulo TURNNO se deja para después? | Postergar operación TURNNO completa hasta que la app esté lista, conservando sólo lectura de catálogo/usuarios si es seguro. | TURNNO está declarado sin terminar. |
| C-010 | ¿Se usará `GeneralCompanies` ahora? | No condicionar acceso individual por empresa en MVP; administrar habilitación de aplicación por empresa sólo si hay caso operativo concreto. | No existe relación confirmada de usuario a empresa general. |
| C-011 | ¿Cómo se organizará y configurará `RAG-MarVirtual` (tipo de RAG, fuentes iniciales y consumo desde API)? | Crear un RAG dedicado al conocimiento generado por esta plataforma y formalizar fuentes, ciclo de actualización y contrato de consulta en B-001. | El PO indicó crear el RAG; sus detalles operativos aún no se especifican. |

No avanzar a contrato de implementación para C-001 y C-003 sin decisión. Las respuestas pueden quedar expresadas por el Product Owner en la conversación y luego consolidarse en esta tabla antes de aprobar SPEC/Plan/Tasks.

