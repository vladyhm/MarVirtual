# Tasks — SPEC 004 Chat de Control de Accesos

**Nivel:** L3 · **Estado:** IN PROGRESS / snapshot Mac obtenido; contrato DB y mapping pendientes.  
El PO autorizó desarrollo exclusivamente DEV en `D:\Proyectos\API_dev`, crear el módulo `RAG-MarVirtual` dentro de `Mantarraya.Auth.Api`, alojarlo en `mantarraya-dev`, usar deployment existente y preparar la lectura de `FaroChat__Foundry__ApiKey`. El snapshot de Mac ya se trajo y comparó; preservar cambios locales.

## Bloques y dependencias

| Bloque | Resultado | Estado |
|---|---|---|
| B-004-001 | Comparación Mac, mapping Docker y contratos DB/API/config | IN PROGRESS — Traer/Estado completados; validar SQL DEV y mapping de paquete |
| B-004-002 | Endpoints RAG, clasificación y query/diagnóstico por SP | bloqueado por B-001 |
| B-004-003 | Historial aislado máximo tres | bloqueado por B-001 |
| B-004-004 | Angular conectado | bloqueado por DTO de B-002/B-003 |
| B-004-005 | E2E y QA L3 en DEV | bloqueado hasta versión desplegada |

Grafo: `B-004-001 → B-004-002 → B-004-004 → B-004-005`; `B-004-001 → B-004-003 → B-004-004 → B-004-005`. Sin ciclos.

## B-004-001 — Preflight

- [x] T001 Ejecutar `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182` a carpeta separada, registrar SHA-256 y comparar con `D:\Proyectos\API_dev` sin sobrescribir locales. Snapshot: `comparaciones\20261130-204503\referencia-mac`; SHA `4AA0CB9CA2148CF68072955986D22924A8DC0121523A01B1DF3C47A1C0858BFE`. Auth: 102 iguales, 4 diferentes, 11 sólo local; Utilerias 6/6 iguales; AlphaInventory 2/2 iguales. `Estado` confirma Swagger.
- [ ] T002 Resolver mapping para `Mantarraya.Auth.Api`, `Utilerias` y `Hineba.AlphaInventory`; preservar los cuatro archivos Auth distintos y los 11 archivos locales antes del empaquetado.
- [ ] T003 Verificar esquema DEV, tablas, SP, catálogo ELFARO/HINEBA y autorización del operador; determinar contrato/read models de listar pantallas y motivo Inventario sin inventar relaciones. Documentar nombres y firmas en `research.md`.
- [ ] T004 Confirmar sin leer valores que `.env.dev` inyecte `FaroChat__Foundry__ApiKey` en `mantarraya-dev`; nunca modificar ese archivo ni `AzureOpenAI__*`. Reportar si falta el setting.
- [ ] T005 Cerrar el contrato del endpoint RAG y los SP efectivos, retención de historial y estados de error en `contracts/chat-query.md`; habilitar bloque de implementación sólo con hechos verificados.

## B-004-002 — Módulo RAG y Foundry

- [ ] T006 Crear código de endpoints en `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`, usando el runtime .NET 8 existente y publicándolo dentro del proceso/container `mantarraya-dev`; mantener rutas del chat agrupadas en ese módulo.
- [ ] T007 Leer `FaroChat__Foundry__ApiKey` como configuración opcional por variable de entorno. Si vacía/ausente, API inicia normalmente y endpoint devuelve `Faro Chat no configurado` (503 según convención); no usar `AzureOpenAI__*`, no escribir valores a archivos de proyecto ni logs.
- [ ] T008 Invocar deployment existente con Responses v1 `POST {base}/responses`, `model=faro-chat`, JSON Schema estricto y sólo `listar_pantallas`/`diagnosticar_acceso`; una llamada normal, sin tools; fail closed si schema no soportado/invalidado. Con clave cargada por PO en Mac, probar llamada real sin mostrar secreto.
- [ ] T009 Autenticar cada endpoint por sesión de Mantarraya; validar admin y scope antes de invocar Foundry; ignorar UserId/rol enviados por cliente/modelo.
- [ ] T010 Consultar sólo el SP/contrato confirmado; el SP decide estado, roles, pantallas y razón; construir respuesta española determinística. No enviar resultados del SP ni historial de respuestas a Luna.
- [ ] T011 Si el inventario justifica objetos nuevos, crear migración, verificación y rollback idempotentes en schema `MARVIRTUAL`, aplicar sólo en DEV según orden SDD; probar cero escrituras de negocio.
- [ ] T012 Pruebas técnicas: admin/no-admin, sesión, scope, homónimos, denegación indistinguible, mutación, prompt injection, JSON inválido, SQL, Azure 429/timeout/error, falta de key con startup sano; regresiones HINEBA/Faro.
- [ ] T013 Build/empacar/candidato; registrar commit o SHA. Ejecutar `Preparar`; `Enviar` únicamente al mismo `mantarraya-dev` con paquete idéntico, conservar imagen anterior y verificar Swagger/rollback.

## B-004-003 — Historial

- [ ] T014 Reutilizar persistencia existente; si falta, crear sólo después de verificar contrato/modelo, bajo `MARVIRTUAL`, con propietario de sesión y límite tres. No conservar credenciales ni respuestas innecesarias de Azure.
- [ ] T015 Probar 0/1/3/4 conversaciones, orden, expulsión de la más antigua y aislamiento entre dos administradores con solicitudes manipuladas.

## B-004-004 — Angular

- [ ] T016 Con el mapa de Coordinator resuelto (captura aprobada, archivo y clase/token/variante por elemento), adaptar `MarVirtualWeb/src/app/features/access-admin/` desde `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`; reutilizar componentes y variantes exactos de PreClinic Angular y conservar la composición aprobada de Faro. No copiar demo completa ni introducir cambio visual no autorizado.
- [ ] T017 Implementar modelos y servicios Angular tipados con HttpClient; consumir RAG vía configuración/proxy existente, nunca incluir key Azure ni decidir permiso en Angular.
- [ ] T018 Conectar intents, conversación/historial, estados vacío/carga/error, aclaración y retry manual sin doble envío usando sólo variantes visuales mapeadas; pedir al PO decisión puntual antes de implementar cualquier estado o control visible sin referencia exacta.
- [ ] T019 Build; revisar teclado/logs y comparar por elemento afectado la captura aprobada y la implementación en escritorio/móvil bajo el mismo navegador, tamaño y estado. Registrar fuente/clase/token/variante, color esperado/observado (`Computed → color`, `::placeholder`), tipografía, botones e íconos; adjuntar recortes sin sustituir la referencia. Diferencia no autorizada impide DEV_VERIFIED/READY_FOR_QA.

## B-004-005 — Integración y QA L3

- [ ] T020 Tester recorre `http://localhost:4200/administracion-accesos` por proxy `/api` contra versión DEV registrada; captura host, imagen, commit/SHA y ruta probada, y repite independientemente el cotejo visual por elemento afectado.
- [ ] T021 Ejecutar escenarios de `tests/test-plan.md` con datos ficticios; registrar latencia y tokens agregados, nunca PII/secreto.
- [ ] T022 Tester emite dictamen L3 en `handoffs/004-chat-usuarios-hineba/TEST_REPORT.md`; conservar BLOCKED/PARTIAL si falta evidencia.

## Matriz ejecutiva

| Bloque | Evidencia de salida | Condición |
|---|---|---|
| B-004-001 | SSH/snapshot/hash, mapping, contrato real, configuración inyectada sin valor | Traer exitoso |
| B-004-002 | build, pruebas, SP/contrato, no writes, integración Responses, SHA/candidata | B-001 concluido |
| B-004-003 | tres recientes, aislamiento y política | persistencia verificada |
| B-004-004 | aplicación Angular integrada/plantilla revisada | contrato HTTP final |
| B-004-005 | QA desde Angular contra Mac DEV y evidencia | despliegue exacto identificado |
