# Tasks — SPEC 004 Chat de Control de Accesos

**Nivel:** L3 · **Estado:** CLOSED por excepción expresa del PO (2026-12-01).  
Las tareas y pruebas sin ejecutar conservan su estado pendiente; el cierre no las
marca como completadas ni como PASS. Ver
`handoffs/004-chat-usuarios-hineba/CLOSURE.md` y el reporte QA consolidado.  
El PO autorizó desarrollo exclusivamente DEV en `D:\Proyectos\API_dev`, crear el módulo `RAG-MarVirtual` dentro de `Mantarraya.Auth.Api`, alojarlo en `mantarraya-dev`, usar deployment existente y preparar la lectura de `FaroChat__Foundry__ApiKey`. El snapshot de Mac ya se trajo y comparó; preservar cambios locales.

## Bloques y dependencias

| Bloque | Resultado | Estado |
|---|---|---|
| B-004-001 | Comparación Mac, mapping Docker y contratos DB/API/config | Cerrado por excepción PO; evidencia Development conservada |
| B-004-002 | Endpoints RAG, clasificación y query/diagnóstico por SP | Cerrado por excepción PO; QA focalizada pendiente |
| B-004-003 | Historial aislado máximo tres | Cerrado por excepción PO; fixtures y aislamiento con QA pendiente |
| B-004-004 | Angular conectado | Cerrado por excepción PO; build Development PARTIAL y candidato accesible no verificado por Tester |
| B-004-005 | E2E y QA L3 en DEV | Cerrado por excepción PO antes de `IN_QA`; cobertura Tester incompleta |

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

## B-004-005 — Preparación de QA (puertas añadidas al retest, no amplían alcance)

- [ ] T023 Development verifica desde Mac que la candidata accesible coincide con SHA/digest reportados o entrega una nueva versión inmutable; publica URL/puerto, comandos para reproducir y evidencia de smoke del mismo candidato en `DEV_REPORT.md` y `CURRENT_TASK.md`. La API DEV y Swagger ya responden por el túnel; falta comprobar Angular por navegador/proxy desde el mismo entorno.
- [ ] T024 Development prepara tres identidades de prueba: dos administradores (`QA004-ADMIN-A`, `QA004-ADMIN-B`) con el mismo alcance global `FARO_ADMIN`, como confirmó el PO, y un no-admin (`QA004-NONADMIN`). Facilitar acceso a Tester por canal autorizado fuera del repositorio; no registrar correos/contraseñas/tokens. La cuenta SQL de `.secrets` sirve para comprobaciones de Development, no como login Faro.
- [x] T025 Development entrega smoke fixture SQL sintético y reversible en `handoffs/004-chat-usuarios-hineba/fixtures/Invoke-ChatDbFixtureSmoke.ps1` (SHA-256 `933286F8DEF67C76818D3478E86C5612320CEB56F5B6D98D58759D19F29E7EF7`) y salida `T025-fixture-smoke-output.txt` (SHA-256 `B7E10A29407863E2EA9C4B126993362809B42D03C34655F543C9D249C56EAE52`). Usa SP existentes, prueba dos admins del mismo alcance, no-admin, homónimos, acceso/no acceso, estados, `NO_MATCH`, historias 0/1/3/4, aislamiento y rollback con cero filas sintéticas restantes. La transacción no expone los fixtures a otra conexión; no acredita todavía E2E Angular/API.
- [x] T026 Development crea perfiles de fallo deterministas para Foundry (JSON inválido, 429, timeout, 5xx) y SQL en un harness aislado, con comandos y reinicio; no cambia la clave/configuración del servicio compartido ni provoca fallo en SQL DEV compartido o producción. Evidencia: `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`, sección T026; 5/5 PASS Development.
- [x] T027 Development registra como llamada real sintética de Responses v1 el smoke Angular→API Mac DEV ya ejecutado con `FaroPruebaSinRegistro`; no se consumió cuota con una segunda petición redundante. Acredita conectividad/respuesta real del flujo; no acredita fallos, autorización ni exactitud completa del SP. Tokens/latencia `NO_DISPONIBLE`. Evidencia: `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`, sección T027.
- [ ] T028 Tester, desde su entorno, abre el candidato exacto, valida las cuentas/accesos y prepara o reinicia un escenario por dependencia crítica. Sólo entonces agrega en `CURRENT_TASK.md` acuse con versión y enlace a matriz. Si falta una dependencia, la devuelve al dueño; los casos independientes pueden continuar.

## B-004-005 — Ejecución focalizada y dictamen QA L3

- [ ] T020 Tras `READY_FOR_QA`, Tester recorre `http://localhost:4200/administracion-accesos` por proxy `/api` contra versión DEV exacta; confirma identidad SHA/digest y acceso; antes de `IN_QA` registra T028 en `CURRENT_TASK.md`; repite cotejo visual por elemento afectado.
- [ ] T021 Repetir sólo las aserciones PARTIAL/BLOCKED o sin ejecución de `tests/test-plan.md` y las regresiones afectadas; no repetir aserciones PASS con misma versión sin causa. Registrar evidencia por caso, latencia/tokens agregados sólo cuando disponibles y nunca PII/secreto.
- [ ] T022 Tester actualiza el reporte consolidado existente `handoffs/004-chat-usuarios-hineba/TEST_REPORT.md`; conserva resultados anteriores y estados BLOCKED/PARTIAL/FAIL hasta retest demostrado.

## Matriz ejecutiva

| Bloque | Evidencia de salida | Condición |
|---|---|---|
| B-004-001 | SSH/snapshot/hash, mapping, contrato real, configuración inyectada sin valor | Traer exitoso |
| B-004-002 | build, pruebas, SP/contrato, no writes, integración Responses, SHA/candidata | B-001 concluido |
| B-004-003 | tres recientes, aislamiento y política | persistencia verificada |
| B-004-004 | aplicación Angular integrada/plantilla revisada | contrato HTTP final |
| B-004-005 | QA desde Angular contra Mac DEV y evidencia | despliegue exacto identificado |

La matriz detallada con capa, ambiente, versión, cuenta/rol, fixtures/equipo, setup/reset, expected, evidencia, responsables y estado de referencia del reporte QA vigente está en `tests/test-plan.md`. Ningún caso obligatorio se difiere ni elimina sin decisión expresa del PO. T025 está `PASS Development` para SP/SQL con fixture transaccional; T026/T027 también están completadas por Development. T023 sigue `PARTIAL` y T024 pendiente de identidades/canal para el candidato Angular/API. `READY_FOR_QA` requiere T023–T027 completos. `IN_QA` requiere T028; el acuse no equivale a PASS. El retest omite aserciones ya PASS en la misma versión salvo regresión afectada.
