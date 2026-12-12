# Clarify — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City · **Nivel:** L3  
**Estado:** decisiones de producto incorporadas; bloqueos arquitectónicos impiden `READY_FOR_DEV`.

## Decisiones respondidas por el PO

| ID | Decisión | Respuesta incorporada |
|---|---|---|
| C-001 | Operador y alcance | Sólo administradores que acceden a la pantalla; el chat usa el rol/identidad de la sesión. La consulta se somete a permisos reales del operador. |
| C-002 | Datos de usuario | Se requieren todos los estados, estado, roles y pantallas dentro del alcance; el flujo nuevo minimiza lo que se resuelve y entrega sólo lo necesario para la consulta autorizada. No filtrar sólo activos. |
| C-003 | Historial | Tres conversaciones por administrador; probar las tres últimas si existen. |
| C-004 | Intenciones | Sólo listar pantallas o diagnosticar acceso. Luna clasifica; backend valida/resuelve/autoriza; SP determina acceso/motivo; backend redacta. |
| C-005 | Azure DEV | Usar el deployment existente indicado por PO. Base `https://marvi-mno3bsdf-eastus2.services.ai.azure.com/openai/v1/`; Responses v1; alias `faro-chat`; modelo `gpt-6-luna`, versión `2026-09-22`; cuota reportada 10,000 tokens/minuto y 10 solicitudes/minuto. |
| C-006 | RAG y datos | Endpoint de este proyecto en `RAG-MarVirtual`; objetos DB nuevos, si se justifican, bajo esquema `MARVIRTUAL`. El modelo no recibe registros de permisos de vuelta. |
| C-007 | Host de Foundry | El contenedor `mantarraya-dev` hará la llamada. `RAG-MarVirtual` será un módulo dentro del backend oficial `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`, publicado por el mismo proceso/contenedor, sin contenedor nuevo. |
| C-008 | Secreto Azure | El backend leerá `FaroChat__Foundry__ApiKey` desde la configuración proveniente de `.env.dev` local de la Mac. Si falta/vacía, API inicia y el chat responde `Faro Chat no configurado`. El PO captura el valor directamente en Mac. Nunca tocar `AzureOpenAI__*`, usado por TPRefacciones. |

## Preguntas que bloquean implementación

| ID | Pregunta concreta | Por qué bloquea |
|---|---|---|
| B-001 | ¿Qué contrato/objetos actuales autorizan al operador a consultar pantallas de terceros y diagnosticar su falta de acceso? | `security.Auth_GetUserScreens` sólo resuelve al usuario/app de sesión; no alcanza el flujo. Esquema y SP efectivos deben verificarse tras recuperar SSH/SQL DEV. |

## Resuelto sin pregunta adicional

- Si el inventario DEV demuestra que faltan objetos/SP para la consulta segura, la autorización previa del PO permite diseñarlos bajo `MARVIRTUAL`, documentar scripts y reversión, y ejecutarlos sólo en DEV conforme a la secuencia aprobada. Primero hay que verificar esquema/catálogo reales; no inventar joins.
- Las pruebas usarán fixtures ficticios aislados para Ana, homónimos y motivo de acceso; no se alterarán cuentas ni datos operativos.
- Se seleccionó `mantarraya-dev` como único host de Foundry/chat y lectura `FaroChat__Foundry__ApiKey`; la configuración de clave se completa directamente en la Mac por el PO.

## Resuelto o no bloqueante

- Entradas fuera de alcance: backend devuelve una denegación genérica, sin confirmar existencia. Dos homónimos dentro del alcance: pide aclaración.
- Historial: se conservan únicamente tres conversaciones por administrador; la política de almacenamiento exacta se ajusta al mecanismo existente una vez localizado RAG. No enviar respuestas/datos SQL a Luna como contexto histórico.
- Respuesta 429/timeout/error: estado de error y opción de reintento manual, sin simular éxito. Cuota es compartida del deployment; límites técnicos se aplican en el backend.
- Una llamada Responses v1 en flujo normal; JSON estructurado estricto. Si deployment no admite el formato pedido, falla cerrada y no se parsea texto libre como autorización.
- No se necesita correo de invitación, cuenta nueva, cambio de roles, escritura ni otro deployment Azure para este SPEC.

## Estado

La aprobación del usuario de “implementar sólo en DEV”, crear `RAG-MarVirtual`, alojarlo en `mantarraya-dev`, diseñar objetos requeridos bajo `MARVIRTUAL` y leer la clave indicada cubre esos destinos. `Traer` y `Estado` ya se completaron usando `192.168.3.182`; el paquete quedó comparado y preservado aparte. Antes de desplegar hay que cerrar B-001 validando los contratos/SP contra SQL DEV y terminar el mapping del paquete. La captura de la clave sigue siendo una acción del PO en Mac.
