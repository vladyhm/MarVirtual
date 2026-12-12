# Clarify — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-11-30 · America/Mexico_City · **Nivel:** L3  
**Estado del paquete:** CLOSED por excepción expresa del PO (2026-12-01). Las decisiones aquí registradas se conservan; el cierre no convierte el retest L3 pendiente en PASS. Ver `handoffs/004-chat-usuarios-hineba/CLOSURE.md`.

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

## Enmienda de preparación de QA — 2026-12-01

El estado anterior describe la etapa de planificación inicial y no el estado del retest. Development reporta el endpoint, SP y tablas implementados/aplicados en DEV, candidata r2 desplegada y smoke focalizado; Tester conserva su reporte independiente `PARTIAL`. No reabrir esos trabajos ni cambiar el alcance funcional. Los detalles actuales de preparación están en `specs/004-chat-usuarios-hineba/tests/test-plan.md` y `handoffs/004-chat-usuarios-hineba/CURRENT_TASK.md`.

| ID | Decisión/insumo pendiente | Efecto |
|---|---|---|
| QA-CH-001 | **Resuelto por el PO (2026-12-01):** ambos administradores de QA tienen el mismo alcance global `FARO_ADMIN`; no se asignan a HINEBA o REVANNCHA como scopes distintos. El PO debe indicar el canal seguro para que Tester reciba identidades de QA separadas; no guardar credenciales en repo/chat. | Queda retirada la dependencia de scopes distintos. T024 y el acuse de Tester siguen pendientes de identidades accesibles y canal autorizado. |
| QA-CH-002 | Development entrega y confirma versión exacta, fixtures sintéticos reiniciables y harness de fallos. API candidata/Swagger respondieron tras iniciar el forward desde `.secrets`; source comparado 120/120; Angular compiló, pero no se verificó HTTP al puerto 4200. Fixture SQL transaccional `Invoke-ChatDbFixtureSmoke.ps1` pasó y revirtió todas las filas; T026 pasó y el smoke previo acredita T027. Tokens/latencia no disponibles. | T023 permanece PARTIAL hasta browser/proxy; T025 PASS Development para contrato SP/SQL, sin datos persistentes; T026/T027 completadas por Development. No `READY_FOR_QA` mientras falten candidato E2E accesible y accesos de Tester. |
| QA-CH-003 | Tester comprueba candidato, identidades, datos/equipo y reinicia un escenario crítico desde su propio entorno; acusa en el `CURRENT_TASK.md` existente. | Bloquea `IN_QA` hasta T028; el acuse no es resultado PASS. |

No se propone diferir ninguna prueba obligatoria. La lista, capas y evidencia por caso se conservan en la matriz única. La identidad del PO ubicada en `.secrets` está autorizada sólo para comprobaciones de Development; no reemplaza las cuentas independientes de Tester. Si una prueba manual del PO llegara a ser necesaria, debe acordarse en el Plan antes de ejecutarse; ninguna está definida como PO_MANUAL actualmente.
