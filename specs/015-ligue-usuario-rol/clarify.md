# Clarify — SPEC 015 Liga guiada de Usuario y Rol

**Estado:** decisiones funcionales resueltas con decisiones explícitas vigentes de SPEC012 y el patrón aprobado de SPEC013/014. El PO autorizó iniciar el desarrollo de SPEC015 el 2026-12-16; decisiones vigentes no ampliadas.

| ID | Decisión | Resolución y fuente | Efecto |
|---|---|---|---|
| C-015-01 | ¿Qué Roles puede conceder un administrador Faro? | Todos los Roles de todas las Aplicaciones, decisión expresa PO registrada en SPEC012. Solo se ofrecen roles de aplicaciones activas y la API vuelve a autorizar cada operación. | Sin selector de alcance adicional; autorización server-side obligatoria. |
| C-015-02 | ¿Qué datos se capturan? | Usuario existente y Rol. La Aplicación se deriva de `Roles.ApplicationId`; no se captura compañía. | El flujo no crea usuarios ni cambia perfil. |
| C-015-03 | ¿Qué hacer con `ApplicationUsers`? | Reutilizar si está activa; crear si falta al guardar el rol; rechazar si está inactiva, sin reactivación implícita. Regla aprobada en SPEC012. | Si falta, membresía y rol se confirman en una sola transacción. |
| C-015-04 | ¿Qué cuenta puede recibir el rol? | Cuenta existente con estado elegible: activa, no bloqueada/eliminada, correo activado y `SalesActivationStatus=1`, conforme al modelo aprobado de SPEC012. Revalidar al guardar. | Rechazo sin nuevas relaciones ante cambio de estado. |
| C-015-05 | ¿Qué hace el flujo ante asignación repetida? | Consultar estado por IDs estructurados; una pareja ya existente no se duplica. Respuesta incierta se resuelve consultando el mismo estado antes de reintentar. | Operación idempotente apoyada por clave existente. |
| C-015-06 | ¿Se agrega infraestructura de captura? | No. Copiar comportamiento observable de los conectores anteriores y persistir solo en tablas existentes. | No se crea tabla, columna, historial de negocio ni UI paralela. |
| C-015-07 | ¿Qué API/SP se usa? | No se presume que el SP legado sea suficiente. T001 coteja fuente/OpenAPI para reutilizar una ruta compartida compatible; si no existe, el contrato prevé una operación versionada dentro de Mantarraya compartida. | Nunca una API paralela. No se autoriza cambio de esquema; si fuera imprescindible, se detiene para decisión de alcance. |

No quedan preguntas funcionales abiertas para producir Plan y Tasks. La comprobación de disponibilidad técnica de una ruta/SP es un análisis de proveedor de T001, no una decisión de producto ni autorización automática para cambiar esquema.
