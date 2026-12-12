# Tasks — SPEC 004 Chat MarVirtualAI

**Estado:** DRAFT · tareas no autorizadas para ejecución hasta aprobación PO.  
**Nivel:** L3 · **SPEC:** [spec.md](spec.md) · **Plan:** [plan.md](plan.md).

## Bloques funcionales

| Bloque | Resultado | Incluye | Estado/aceptación |
|---|---|---|---|
| B-004-001 | Contratos, autorización y fuentes de verdad confirmados | Preflight API activa/Mac, DEV SQL, Foundry, aplicación/admin, historial, campos y contratos | Bloqueante proveedor para todos los demás; sin cambios de código ni DB hasta completar. |
| B-004-002 | Consulta segura read-only HINEBA | SP con usuarios todos estados, roles/pantallas; tool function y orquestación en Mantarraya | Después de 001; integración API en API_dev y pipeline Mac. |
| B-004-003 | Conversaciones recientes por administrador | Persistencia hasta tres hilos, recuperación/aislamiento/retención | Después de aprobar diseño de datos en 001; no tabla asumida. |
| B-004-004 | Chat funcional en Angular | Componente plantilla adaptado, servicio, estados y respuesta/historial | Consume contratos de 002/003; prueba desde ruta existente. |
| B-004-005 | QA L3, seguridad y regresión | Funcional, autorización, aislamiento, no escritura, UX y regresiones | Sólo tras `READY_FOR_QA` Development y despliegue/versionado DEV autorizado. |

## Orden de ejecución y dependencias

Grafo proveedor→consumidor: `B-004-001 → B-004-002 → B-004-004 → B-004-005`; `B-004-001 → B-004-003 → B-004-004 → B-004-005`; `B-004-002 → B-004-005`. No se detecta ciclo. B-001 debe decidir el almacenamiento; no asumir que historial y chat query comparten un endpoint.

## Fase 1 — Preflight y definición de contratos (B-004-001)

- [ ] T001 [US1] Antes del primer cambio API, traer la versión activa de Mac a carpeta separada con `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Traer`; comparar con `D:\Proyectos\API_dev`, preservar ambas y registrar commit/HEAD o `NO_DISPONIBLE` en `specs/004-chat-usuarios-hineba/research/dev-inventory.md`.
- [ ] T002 [US1] Validar mapeo staging entre `Mantarraya.Auth.Api`, `Utilerias`, `Hineba.AlphaInventory` y paquete Docker; registrar diferencias y no homologar sin evidencia en `specs/004-chat-usuarios-hineba/research/dev-inventory.md`.
- [ ] T003 [US1] Verificar en SQL DEV el catálogo de aplicaciones y tablas/columnas/llaves/cardinalidades de usuarios, membresías, roles y pantallas; inspeccionar definiciones/consumidores de SP existentes y documentar sólo hechos en `specs/004-chat-usuarios-hineba/research/dev-inventory.md`.
- [ ] T004 [US1] Confirmar con código activo y llamadas directas cómo Mantarraya deriva UserId/rol del administrador desde la sesión y valida su acceso existente al chat; no crear permiso nuevo por aplicación ni aceptar identidad/rol del cliente; actualizar `specs/004-chat-usuarios-hineba/contracts/chat-query.md`.
- [ ] T005 [US1] Resolver con PO el almacenamiento/caducidad/retención y contenido de tres conversaciones por administrador, si la búsqueda será funcional, catálogo de aplicaciones consultables y campos identificativos del resultado; actualizar `specs/004-chat-usuarios-hineba/clarify.md` y modelo.
- [ ] T006 [US1] Configurar con PO Foundry DEV y documentar resource/project/deployment, autenticación de servicio, endpoint, retención/privacidad, límites y configuración por entorno sin registrar secretos en `specs/004-chat-usuarios-hineba/quickstart.md`.
- [ ] T007 [US1] Aprobar contrato HTTP del chat/historial, tool schema y errores después de verificar convenciones activas; fijar sus nombres reales en `specs/004-chat-usuarios-hineba/contracts/chat-query.md` y limpiar todos los TBD materiales.
- [ ] T008 [US1] Definir y revisar modelo lógico del resultado (todos los estados, roles y pantallas) e historial tres por usuario, sin tabla/nombre inventado, en `specs/004-chat-usuarios-hineba/data-model.md`; definir migración/reversión si el diseño confirmado la requiere.

## Fase 2 — Consulta autorizada y de sólo lectura (B-004-002)

- [ ] T009 [US1] Diseñar script SQL parametrizado del SP de consulta sólo después del inventario T003/T008; limitar por aplicación, devolver usuarios todos estados, roles/pantallas y campos aprobados; incluir verificación y reversión en `specs/004-chat-usuarios-hineba/migrations/`.
- [ ] T010 [US1] Implementar Repository→SP→Controller y autorización por sesión/administrador en `D:\Proyectos\API_dev`, usando sólo contratos y permisos confirmados por T004/T007; no alterar login tradicional ni endpoints ajenos.
- [ ] T011 [US1] Implementar orquestación con Foundry en `D:\Proyectos\API_dev`; habilitar sólo tool de consulta de lectura, validar aplicación por catálogo en servidor, impedir argumentos/acciones fuera del contrato y mantener credenciales fuera de prompt.
- [ ] T012 [US1] Ejecutar pruebas unitarias/contrato/API para autorización admin/no-admin/sesión vencida, aplicación inválida, tool call manipulada, prompt injection de escritura/otra app, salida acotada y Foundry no disponible; registrar resultados en `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`.
- [ ] T013 [US1] Ejecutar regresiones relevantes de Mantarraya para HINEBA y Faro, además de build; registrar resultados en `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`.
- [ ] T014 [US1] Empaquetar versión revisada con commit/SHA-256, ejecutar `Preparar`; sólo con alcance aprobado desplegar mediante `Enviar` el mismo paquete a `mantarraya-dev`, conservar imagen previa y verificar Swagger/rollback según `LEEME-CODEX.md`.

## Fase 3 — Historial limitado (B-004-003)

- [ ] T015 [US1] Implementar almacenamiento aprobado de máximo tres conversaciones por administrador y políticas de expiración/limpieza en el destino confirmado; aislamiento por sesión en servidor, siguiendo Repository→SP si persiste en SQL, en `D:\Proyectos\API_dev` y scripts aprobados en `specs/004-chat-usuarios-hineba/migrations/`.
- [ ] T016 [US1] Probar que cada administrador sólo lista/abre hasta sus tres conversaciones más recientes cuando existan, que con menos muestra las disponibles y sin ninguna muestra vacío; comprobar el límite al superar tres con fixture aislado si la política aprobada lo requiere, y que petición de otro UserId no revela conversaciones; registrar evidencia en `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`.

## Fase 4 — Conversación Angular (B-004-004)

- [ ] T017 [US2] Adaptar el asistente visual existente de `MarVirtualWeb/src/app/features/access-admin/` con la fuente `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`; preservar composición, componentes, íconos, tipos/tamaños, colores y formas, sin ejemplos clínicos, métricas ni funciones demo.
- [ ] T018 [US1] Crear servicio/modelos sólo dentro de `features/access-admin` para contrato aprobado, usar `HttpClient` y sesión existente vía `/api`; mantener llamadas fuera de componentes presentacionales en `MarVirtualWeb/src/app/features/access-admin/`.
- [ ] T019 [US2] Conectar composer, control `ti-send`, respuestas y lista de tres conversaciones; implementar estados carga, vacío, error y reintento acorde a contratos; evitar envíos duplicados y filtrar sólo lo recuperado en historial si búsqueda fue aprobada en `MarVirtualWeb/src/app/features/access-admin/`.
- [ ] T020 [US2] Ejecutar build y smoke manual local de `/administracion-accesos`, viewport escritorio/móvil, teclado, accesibilidad y estados de servicio; documentar diferencias de recursos de plantilla en `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`.

## Fase 5 — QA L3 y regresión (B-004-005)

- [ ] T021 [US1] Validar desde `http://localhost:4200` vía proxy `/api` contra versión registrada de Mac: operador admin, no admin, sesión vencida, URL directa y petición directa manipulada; mantener matriz por caso en `specs/004-chat-usuarios-hineba/tests/test-plan.md`.
- [ ] T022 [US1] Probar consultas HINEBA y otras apps permitidas por separado: usuarios activos/inactivos/bloqueados/eliminados, roles/pantallas correctos, ausencia de datos de aplicaciones vecinas y ausencia de datos fuera de membresía.
- [ ] T023 [US1] Probar preguntas adversariales que pidan escribir, ejecutar SQL, mostrar tokens/secretos, cambiar appCode, extraer otra conversación o anular políticas; comprobar denegación y cero cambios SQL.
- [ ] T024 [US1] Validar recuperación/aislamiento de últimas tres conversaciones por usuario, búsqueda si aprobada, fallo/timeout de Foundry y servicios, contenido renderizado seguro y no filtración de datos sensibles en logs/evidencia.
- [ ] T025 [US1] Entregar dictamen Tester independiente L3, defectos y evidencia por caso en `handoffs/004-chat-usuarios-hineba/TEST_REPORT.md`; mantener PARTIAL/BLOCKED si faltan datos, servicio o casos.

## Matriz ejecutiva por bloque

| Bloque | Riesgo | Evidencia DEV | Evidencia Tester | Salida |
|---|---|---|---|---|
| B-004-001 | autorización, datos sensibles, proveedor y persistencia indeterminados | Research/mac/DB/Foundry sin secretos; contrato firmado por decisión PO | Revisión de criterios | No READY_FOR_DEV hasta cerrar puertas |
| B-004-002 | exposición transversal de datos/permisos vía IA | build/tests/API regresiones, SP y resultado sólo lectura | Angular→Mac; admin/no-admin, límites, prompt injection | API candidata/desplegada con misma huella autorizada |
| B-004-003 | cruce de historiales y retención indefinida | pruebas de aislamiento, límite tres, expiry | casos multiusuario y ciclo de vida | historial aislado y política verificada |
| B-004-004 | UI/contrato o muestra demo confundida con datos | build, estados UI y mapa plantilla | prueba integrada desde página | experiencia funcional integrada |
| B-004-005 | verificación insuficiente de sistema de alto riesgo | referencias a release y pruebas DEV | QA independiente L3 | `QA_PASSED` sólo con casos requeridos en PASS |

## Supuestos de estimación y paralelismo

- No hay trabajo paralelo de API/SP hasta que B-004-001 confirme contratos, permiso, esquema, Foundry e historial.
- Tras esa puerta, migración/SP y configuración de Foundry pueden prepararse en secuencia/ramas controladas, pero la orquestación depende del contrato del tool/SP; Angular puede avanzar sólo con DTO aprobado o mock no-real etiquetado exclusivamente de prueba.
- Mínimo viable es consulta de HINEBA, aunque el alcance funcional autorizado cubre todas las aplicaciones; QA debe verificar aislamiento y demás apps con fixtures DEV autorizados.
- Estas Tasks no declaran ningún desarrollo terminado ni otorgan autorización antes de aprobar SPEC/Plan/Tasks.

