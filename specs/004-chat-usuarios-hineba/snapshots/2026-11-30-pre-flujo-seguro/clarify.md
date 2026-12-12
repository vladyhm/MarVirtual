# Clarify — SPEC 004 Chat MarVirtualAI

**Estado:** decisiones del PO incorporadas; quedan bloqueos técnicos para preflight y detalles de persistencia.  
**Nivel:** L3.  
**Fecha/zona:** 2026-11-30 · `America/Mexico_City`.

## Decisiones respondidas por el PO

| ID | Pregunta | Respuesta | Efecto en SDD |
|---|---|---|---|
| C-001 | ¿Quién puede consultar los datos y qué contexto usa el chat? | Sólo los administradores llegan al chat; debe usar el rol de quien entró. No se requiere un permiso adicional por aplicación. | Mantarraya deriva identidad/rol de la sesión autenticada y aplica el acceso existente al chat; no acepta identidad/rol del cliente. |
| C-002 | ¿Qué usuarios/datos se devuelven? | Todos los estados, con estado, roles y pantallas. | La consulta no filtra sólo activos. El diseño del SP deberá precisar el significado de estado según el modelo existente y minimizar campos. |
| C-003 | ¿Qué Foundry usar y qué historial? | Configurar Foundry junto con el PO; conservar sólo las últimas tres conversaciones. | No asumir ningún recurso/deployment. La puesta a punto de Foundry requiere decisión/configuración colaborativa dentro del DEV autorizado. |
| C-004 | ¿A quién pertenecen las tres conversaciones y qué mostrar si no hay tres? | Tres por administrador; mostrar las últimas tres si existen. | Se muestran las disponibles en orden reciente, hasta tres; sin conversaciones se muestra vacío. No crear datos reales/ficticios sólo para llenar la lista. |

## Preguntas funcionales resueltas

1. ¿La consulta inicial debe limitarse a HINEBA? **No:** el administrador puede consultar todas las aplicaciones; HINEBA es la primera pregunta y el caso primario de aceptación.
2. ¿Incluye estados inactivos, bloqueados o eliminados? **Todos los estados** presentes en el modelo de aplicación, mostrando su estado; la disponibilidad y semántica de cada uno se verificará en DEV.
3. ¿Qué campos de acceso son necesarios? **Roles y pantallas**, además del estado del usuario. El PO aún no aprobó exponer correo ni más datos personales.
4. ¿Se conserva historial? **Sí, sólo las tres conversaciones más recientes de cada administrador; se prueban si existen y, si no hay ninguna, se comprueba el estado vacío.** El almacenamiento, caducidad por tiempo y campos persistidos siguen sin decisión técnica/producto.
5. ¿Qué servicio Foundry? **Se configurará junto con el PO durante la implementación**; resource, project, deployment, identidad de servicio y variables de entorno aún no están seleccionados.

## Decisiones técnicas pendientes que bloquean READY_FOR_DEV

- Verificar mediante código y contrato activo cómo se deriva el UserId/rol administrativo de la sesión vigente y cómo se autoriza el acceso existente al chat. No se agrega permiso específico por aplicación ni se confía en identidad/rol recibidos por request.
- Determinar dónde se guardan las tres conversaciones por administrador y si se guarda transcripción completa, sólo mensajes recientes o metadatos; definir caducidad, eliminación y protección de datos. No inventar una tabla ni almacenar contenido en browser sin aprobación.
- Definir formato de salida de datos de usuario y máximo/tamaño de resultados; decidir si los datos se representan estructuradamente (tabla/lista) además de la síntesis del modelo. Todos los estados pueden aumentar volumen.
- Seleccionar/configurar con el PO Microsoft Foundry DEV: recurso, proyecto/agente o endpoint de modelo, deployment, identidad/credencial segura, límites de costo, red y retención/configuración de contenido. No registrar secretos en artefactos.
- Verificar el catálogo vigente de aplicaciones y cómo aplicar pertenencia/aislamiento, junto con las relaciones/columnas reales de usuarios, membresías, roles y pantallas en SQL DEV.
- Confirmar contrato HTTP y estrategia de continuidad de conversación (ID opaco en body o correlación del servidor); no exponer parámetros sensibles en URL.
- Confirmar si el campo de búsqueda del historial de la plantilla será funcional para filtrar las tres conversaciones persistidas o sólo visual; hasta entonces el caso de búsqueda en `test-plan.md` queda condicionado a aprobación.

## Estado de clarificación

Las decisiones de producto principales están resueltas. Los pendientes enumerados son decisiones materiales de seguridad, datos, persistencia, contrato o proveedor externo. La regla administrativa se implementará usando rol/identidad de la sesión, no un permiso nuevo por aplicación; hay que mapearla al contrato vigente. Hasta resolver pendientes materiales no se marca `READY_FOR_DEV`. No se ejecutaron consultas de negocio, configuración de Foundry ni pruebas.

