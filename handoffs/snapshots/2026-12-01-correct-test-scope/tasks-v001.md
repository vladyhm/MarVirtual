# Tasks — SPEC 004 Chat de Control de Accesos

**Nivel:** L3 · **Estado:** IN DEVELOPMENT / retest QA pendiente de preparación.  
El PO autorizó desarrollo exclusivamente DEV en `D:\Proyectos\API_dev`, crear el módulo `RAG-MarVirtual` dentro de `Mantarraya.Auth.Api`, alojarlo en `mantarraya-dev`, usar deployment existente y preparar la lectura de `FaroChat__Foundry__ApiKey`. El snapshot de Mac ya se trajo y comparó; preservar cambios locales.

## Bloques y dependencias

| Bloque | Resultado | Estado |
|---|---|---|
| B-004-001 | Comparación Mac, mapping Docker y contratos DB/API/config | Evidencia Development reportada; no reabrir como pendiente ya resuelto |
| B-004-002 | Endpoints RAG, clasificación y query/diagnóstico por SP | Implementado y desplegado en candidata r2; QA focalizada pendiente |
| B-004-003 | Historial aislado máximo tres | Implementado; fixtures de 0/1/3/4 y aislamiento pendientes de QA |
| B-004-004 | Angular conectado | Integrado; build Development reporta `PARTIAL` por salida EPERM; validar candidato accesible |
| B-004-005 | E2E y QA L3 en DEV | IN PROGRESS; no `IN_QA` hasta P-DEV-1..4 y acuse Tester |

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

- [ ] T023 Development verifica desde Mac que la candidata accesible coincide con SHA/digest reportados o entrega una nueva versión inmutable; publica URL/puerto, comandos para reproducir y evidencia de smoke del mismo candidato en `DEV_REPORT.md` y `CURRENT_TASK.md`.
- [ ] T024 Development prepara tres identidades de prueba con alcances distintos (`QA004-ADMIN-HINEBA`, `QA004-ADMIN-REVANNCHA`, `QA004-NONADMIN`) y facilita acceso por canal autorizado fuera del repositorio; no registrar correos/contraseñas/tokens en docs. El rol REVANNCHA sólo demuestra aislamiento y denegación de la consulta fuera del alcance HINEBA.
- [ ] T025 Development entrega datos ficticios reiniciables: dos homónimos, accesos y motivo SP conocidos, sujeto de otra app, sujeto inexistente y conversaciones de 0/1/3/4 por dos administradores; incluye seed/reset idempotente, comandos exactos y verificación de limpieza.
- [ ] T026 Development crea perfiles de fallo deterministas para Foundry (JSON inválido, 429, timeout, 5xx) y SQL en un harness aislado, con comandos y reinicio; no cambia la clave/configuración del servicio compartido ni provoca fallo en SQL DEV compartido o producción.
- [ ] T027 Development realiza y registra por separado una llamada real sintética de Responses v1 a Foundry DEV con el secreto ya configurado, sin leer ni modificar `.env.dev`; consigna qué acredita (conectividad/respuesta) y qué no acredita (manejo de fallos, autorización o exactitud SP).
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

La matriz detallada con capa, ambiente, versión, cuenta/rol, fixtures/equipo, setup/reset, expected, evidencia, responsables y estado de referencia del reporte QA vigente está en `tests/test-plan.md`. Ningún caso obligatorio se difiere ni elimina sin decisión expresa del PO. `READY_FOR_QA` requiere T023–T027 completos. `IN_QA` requiere T028; el acuse no equivale a PASS. El retest omite aserciones ya PASS en la misma versión salvo regresión afectada.
