# CURRENT_TASK — SPEC 004 Chat de Control de Accesos

**Fecha/zona:** 2026-12-01 · America/Mexico_City  
**Responsable actual:** Coordinator registró el cierre por excepción solicitado por el PO.  
**Nivel:** L3 · **Estado:** CLOSED por excepción PO (2026-12-01)  
**Snapshot anterior:** `handoffs/snapshots/2026-12-01-testability-spec004/CURRENT_TASK-v001.md`

## Alcance y autorizaciones vigentes

- Retest focalizado del chat existente, sólo DEV; consultas funcionales continúan limitadas a HINEBA. El PO confirmó que los dos administradores tienen el mismo alcance global `FARO_ADMIN`; no se asigna uno a REVANNCHA ni a otra aplicación. No ampliar funcionalidad ni rediseñar la interfaz.
- Esta preparación es una aplicación retroactiva de la nueva puerta al retest; no afirma que la matriz anterior satisficiera estos campos antes del `READY_FOR_DEV` original.
- API oficial en `D:\Proyectos\API_dev`; candidato DEV reportado como paquete SHA-256 `1F45286237E692C9A1C538A67C9F9DDBBBE239189478D7AE880E9F4A21A3EFE4`, imagen `mantarraya-dev:rel-1f45286237e692c9a1c538a67c9f9ddbbbe239189478d7ae880e9f4a21a3efe4`, digest reportado `sha256:9450a50da03f6f8a380e418d539bf04b1dda451f409eb31d00e3f774ab2e6f26`.
- Esta identidad es el último registro Development; Tester no ha podido cotejarla independientemente como versión actualmente accesible. Development debe revalidar y dejar URL de Angular/API más SHA/digest exactos antes de `READY_FOR_QA`.
- No usar sesión del PO ni datos reales salvo autorización expresa y puntual del PO para un caso sintético. En esta ronda el PO autorizó una consulta sintética en su sesión; no se usaron datos personales. No quitar/modificar la clave Foundry compartida ni inducir fallos en DB DEV compartida. Foundry/SQL faults se ejercitan en harness aislado; llamada real Foundry DEV sintética va por separado.

## Artefactos de decisión y evidencia existente

| Artefacto | Referencia / estado |
|---|---|
| SPEC, Plan, Tasks | `specs/004-chat-usuarios-hineba/`; alcance sin cambios |
| Matriz ejecutable | [`specs/004-chat-usuarios-hineba/tests/test-plan.md`](../../specs/004-chat-usuarios-hineba/tests/test-plan.md); QA-004-001..017 y puertas P-DEV-1..4/P-TESTER |
| Reporte Development | [`DEV_REPORT.md`](DEV_REPORT.md); incluye smoke focalizado, candidato r2, límites y build Angular PARTIAL |
| Reporte Tester consolidado | [`TEST_REPORT.md`](TEST_REPORT.md); conserva dictamen y pendientes anteriores; no crear duplicado ni reescribir historial |
| Snapshot de este cambio | `handoffs/snapshots/2026-12-01-testability-spec004/` |

La actualización de la matriz no cambia ni borra resultados QA existentes. El smoke previo de Development desde Angular acredita una consulta ficticia sin coincidencia, la carga de conversación y la llamada real de Foundry en el flujo de DEV; el harness T026 y el preflight posterior del candidato están documentados en `DEV_REPORT.md`. Ninguno acredita por sí solo el QA independiente, homónimos, aislamiento entre dos administradores ni el acceso de Tester.

## Pendientes antes de QA

| Task | Responsable | Salida requerida | Estado |
|---|---|---|---|
| T023 | Development | Snapshot activo r2 comparado: 120/120 archivos iguales; el forward de `.secrets\Credenciales.env` permitió llegar a API/SQL DEV; Swagger y grupo `RAG-MarVirtual` respondieron 200. En una sesión Faro autorizada por el PO se envió una pregunta sintética desde `/administracion-accesos` y se recibió respuesta del chat. | PARTIAL — recorrido Angular/API responde, pero no se cotejó el digest exacto de la instancia actual y no se dejó candidato accesible verificado para QA independiente; no `READY_FOR_QA` |
| T024 | Development + PO para canal de entrega | El PO confirmó dos admins con el mismo alcance global `FARO_ADMIN` y un no-admin. La cuenta SQL del archivo `.secrets` se usó para inspección read-only; no es una cuenta de login Faro ni sustituye credenciales independientes de Tester | PENDIENTE — faltan identidades de QA accesibles a Tester y canal autorizado |
| T025 | Development | [`fixtures/Invoke-ChatDbFixtureSmoke.ps1`](fixtures/Invoke-ChatDbFixtureSmoke.ps1), SHA-256 `933286F8DEF67C76818D3478E86C5612320CEB56F5B6D98D58759D19F29E7EF7`; salida repetida [`T025-fixture-smoke-output.txt`](fixtures/T025-fixture-smoke-output.txt), SHA-256 `B7E10A29407863E2EA9C4B126993362809B42D03C34655F543C9D249C56EAE52`. Probó homónimos, razones, estados, historial y aislamiento; rollback dejó cero usuarios QA | PASS Development para SP/SQL sintéticos. Los datos no quedan visibles a Angular/API en otra conexión; T023/T024 mantienen pendiente el retest E2E |
| T026 | Development | Harness aislado reproducible para Foundry JSON inválido/429/timeout/5xx y fallo SQL; sin impacto en servicios compartidos | PASS DEV — 5/5 casos; QA independiente sigue pendiente |
| T027 | Development | Una llamada real sintética a Responses v1 en DEV; registrar sólo qué acredita, status, latencia/tokens si disponibles, sin revelar secreto | PASS DEV — acreditada por smoke Angular previo; latencia/tokens `NO_DISPONIBLE`; no repetir por rutina |
| T028 | Tester | Desde su entorno abrir el candidato exacto, comprobar acceso y reiniciar escenarios críticos; registrar acuse abajo antes de `IN_QA` | NO INICIADO — no hay handoff `READY_FOR_QA`; la consulta del PO no sustituye el acuse ni las cuentas de prueba |

## Acuse de preparación de Tester

**Estado:** PENDIENTE. Aún no existe acuse ni dictamen de retest en este archivo.  
Cuando T023–T027 estén entregadas, Tester anotará aquí: fecha/zona; URL/build y SHA/digest comprobados; enlace a matriz; cuentas/datos/equipo accesibles; escenarios críticos preparados/reset; bloqueos concretos restantes. Este acuse permite iniciar QA, no equivale a PASS.

## Decisión que requiere Product Owner

La decisión de alcance ya está resuelta: ambos administradores tendrán el mismo rol global `FARO_ADMIN`. La matriz se corrigió para probar el aislamiento de conversaciones entre ambos y el rechazo del no-admin, sin scopes inventados. La cuenta SQL de `.secrets` se usó en Development para lectura del catálogo; no contiene una cuenta de inicio de sesión Faro para Tester. Sigue pendiente que el PO indique un canal seguro para entregar a Tester identidades de prueba separadas. No enviar contraseñas, tokens ni códigos por este chat.

**Siguiente responsable:** Development continúa T023 para comprobar Angular/proxy con el candidato; Product Owner define el canal seguro para proporcionar a Tester las identidades de QA separadas. T025 ya quedó completada en capa SQL/SP. Coordinator no declara `READY_FOR_QA` hasta cerrar T023/T024 y las demás puertas; Tester no inicia `IN_QA` hasta validar acceso y dejar el acuse T028.

## Retest incremental — 2026-12-01

- El PO autorizó continuar usando la sesión Faro que ya estaba abierta, limitada a preguntas sintéticas. Se consultó `QA-Faro-001` en HINEBA; el chat respondió que no encontró coincidencia. Esto es evidencia parcial para el caso sin coincidencia y de disponibilidad del recorrido Angular→API; no consultó personas reales, no prueba resultados de pantallas/roles ni identifica por sí solo el digest desplegado.
- El Tester reejecutó el DLL ya compilado `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll`, SHA-256 `50456750806509971098AFE6D928D9B7E35A6596AEF94CF02952A19092F96071`, con `--filter SPEC004`: **9/9 PASS**. Incluye autorización, formato Responses, 429, JSON inválido, timeout, 503 y fallo SQL aislado. No contactó Foundry ni SQL compartido en las pruebas de fault injection.
- No fue posible reconectar al navegador para continuar inspección; la herramienta detuvo la interacción al no poder determinar la URL con seguridad. No se forzó una segunda conexión. La comprobación oficial `Mantarraya-Dev.ps1 -Accion Estado` devolvió SSH 255/`Permission denied` tanto para `192.168.3.152` como para `192.168.3.182`; el digest actual no se verificó. T023 continúa PARTIAL y T028 no tiene acuse.
- **Lo que falta para poder completar QA:** tres identidades de Faro de prueba (dos `FARO_ADMIN` con alcance global igual y un no-admin) accesibles al Tester por canal seguro; fixture SQL sintético persistente/reiniciable o un harness que conecte sesiones de prueba al API/UI; acceso verificable a la huella del candidato; navegador independiente para medir colores/tipografía en escritorio y móvil. El operador SQL de `.secrets` no sustituye una cuenta Faro.

## Cierre por excepción — 2026-12-01

El PO ordenó cerrar SPEC 004 para continuar con el siguiente SPEC. Estado del
paquete: `CLOSED` por excepción. Los pendientes anteriores describen el QA que
no se completó y se conservan; no implican tareas activas bajo este paquete. No
se modifica el dictamen de `TEST_REPORT.md` ni se declara QA PASS. Registro:
[`CLOSURE.md`](CLOSURE.md) y [`AUTHORIZATIONS.md`](AUTHORIZATIONS.md), entrada
`PO-004-CLOSE-001`.
