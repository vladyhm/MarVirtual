# Propuesta de ampliación — entrega de API SPEC009 a DEV

**Fecha/zona:** 2026-12-09 · America/Mexico_City.  
**Estado:** propuesta para aprobación del PO; no autoriza Enviar ni modifica todavía el alcance aprobado.  
**Origen:** solicitud de corregir los bloqueos recurrentes al iniciar SPEC.  
**Responsable:** Coordinator prepara la ampliación; Development prepara y entrega la API; Tester valida independientemente.

## Problema acreditado

T001-C observó Swagger200 por el túnel local15009, pero el servicio activo no publica `guided-conversation` ni `application-registration`. T001-B obtuvo open404. Las fuentes locales de API_dev sí contienen esas rutas. La prohibición actual de despliegue impide entregar el proveedor que necesitan T001/T015/T019/T021; el runner de login no puede corregir esa ausencia. Referencia: [evidencia T001-C](evidence/T001-C-active-openapi-20261209.md).

## Cambio que se somete a aprobación

Ampliar SPEC/Plan/Tasks009 para incluir preparación, publicación y verificación de la API aprobada de SPEC009 **solo en el servicio existente `mantarraya-dev`**, por el runbook Mantarraya y el túnel vigentes. Development ejecuta el proceso; el PO no ejecuta comandos. La ampliación incluye smoke de entrega y preparación de fixtures sintéticos/reset para desbloquear integración. QA L3 mantiene su handoff y acuse propios; no se declara iniciada ni aprobada por esta propuesta.

Conservar producción, commit y push excluidos. No autoriza nuevas funcionalidades, cambios de roles/permisos, infraestructura, `.env.dev`, Azure ni migraciones SQL adicionales. Los SP/tablas necesarios de SPEC009 deben cotejarse contra lo ya aprobado/aplicado; si falta un cambio de SQL fuera de ese alcance, detener solo esa parte y presentar el diff antes de aplicarlo.

## Tareas a incorporar tras aprobación

| Tarea propuesta | Responsable | Trabajo y condición de salida |
|---|---|---|
| T031 · Preparar entrega API | Development | Reutilizar referencia Traer/comparación si sigue vigente, revisar diff SPEC009 y compatibilidad, validar staging de Mantarraya.Auth.Api/Utilerias/Hineba.AlphaInventory, ejecutar pruebas relevantes. Registrar paquete exacto SHA256, salida Preparar, reversión y precondiciones SQL. No sustituir el paquete después. |
| T032 · Publicar y comprobar proveedor | Development | Si las rutas ya están disponibles con entrega compatible, no redesplegar. En otro caso Enviar el mismo paquete preparado una vez por la vía aprobada, conservar reversión y registrar recibo. Verificar disponibilidad y métodos/rutas en OpenAPI; si falla arranque/contrato, revertir según runbook e informar. Sin cadena de reintentos ciegos. |
| T033 · Preparar integración | Development | Preparar/reponer fixtures sintéticos propios y reset; retomar captura real T001 y T015/T019/T021 según sus dependencias. Ejecutar smoke T028 contra la entrega. Coordinator recibe resultados y solo después habilita el handoff T029 a Tester. |

Métodos/rutas que deben figurar en el contrato activo tras entrega, conforme a los contratos aprobados:

- POST `/api/RAG-MarVirtual/guided-conversation/v1/open`
- POST `/api/RAG-MarVirtual/guided-conversation/v1/cancel`
- POST `/api/RAG-MarVirtual/application-registration/v1/view`
- POST `/api/RAG-MarVirtual/application-registration/v1/capture`
- POST `/api/RAG-MarVirtual/application-registration/v1/confirm`
- POST `/api/RAG-MarVirtual/application-registration/v1/status`

El GET de OpenAPI no invoca confirm/cancel ni crea datos. Los recorridos funcionales posteriores usan únicamente los datos sintéticos y criterios de SPEC009. Swagger200/rutas presentes no equivalen a PASS funcional; los resultados existentes siguen PARTIAL/BLOCKED hasta la prueba correspondiente.

## Dependencias a corregir en el paquete

Conservar referencias de diseño originales para implementar. Separar T001 en referencia fuente/preparación visual y captura del Application ejecutable: la segunda depende del proveedor entregado por T031/T032, no lo bloquea. Grafo propuesto: contratos y referencias → B1/B2 implementados/verificados → T031/T032 → T033 y captura T001 → integración/smoke T028 → T029 QA. No requiere borrar ni renumerar tareas existentes.

## Evidencia pendiente antes de Enviar

La suite API324/324 es evidencia histórica de Development. No hay en esta propuesta un paquete preparado ni SHA de entrega nueva: Development debe producirlos y vincular sus verificaciones al paquete antes de Enviar. Los hashes de los controladores en T001-C identifican fuente local, no un artefacto desplegable. No afirmar que esta propuesta prepara o publica una imagen.

## Decisión solicitada

«Apruebo ampliar SPEC009 para preparar y publicar en mantarraya-dev la API de su alcance aprobado, con paquete identificado, rollback, verificación de rutas, fixtures sintéticos y smoke de entrega; que Development lo ejecute y Coordinator continúe la integración y el handoff QA conforme a sus puertas». Tras recibirla, Coordinator incorpora T031–T033 y ajusta SPEC/Plan/Tasks y matriz; conserva historial y estados reales.
