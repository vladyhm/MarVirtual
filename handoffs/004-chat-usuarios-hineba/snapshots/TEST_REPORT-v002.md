# Reporte Tester independiente — SPEC 004 / B-004-005

- **SPEC:** 004 — Chat de Control de Accesos de Faro.
- **Nivel:** L3.
- **Fecha/zona:** 2026-11-30 · America/Mexico_City.
- **Alcance ejecutado:** chat de administración en Faro, integración contra DEV, controles negativos, historial y pruebas automatizadas del módulo.
- **Destino:** Angular `http://localhost:4200/administracion-accesos`; API observada en DEV por `http://127.0.0.1:15009`.
- **Development:** `handoffs/004-chat-usuarios-hineba/DEV_REPORT.md`; candidato reportado `mantarraya-dev:rel-1f45286237e692c9a1c538a67c9f9ddbbbe239189478d7ae880e9f4a21a3efe4`; SHA-256 del paquete `1F45286237E692C9A1C538A67C9F9DDBBBE239189478D7AE880E9F4A21A3EFE4`.
- **Identidad de la versión:** Swagger mostró el grupo `RAG-MarVirtual` y los tres endpoints; la ejecución real desde Angular completó solicitudes. El digest activo no se pudo cotejar independientemente: `Mantarraya-Dev.ps1 -Accion Estado` no estaba disponible en este pase y una petición PowerShell al túnel fue rechazada por permisos de socket. La versión es atribuida al reporte Development, no verificada por Tester.
- **Git MarVirtualPlatform:** rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`. El checkout contiene cambios previos en `MarVirtualWeb` y handoffs; Tester no modificó código, SQL, configuración ni despliegues.

## Cobertura

| Caso | Requisito | Resultado | Fuente / evidencia | Límite |
|---|---|---|---|---|
| QA-004-001 | Listar pantallas de Ana en HINEBA | BLOCKED | Tester: no se consultaron registros personales; no hay fixture sintético aprobado disponible en DEV | Falta fixture aislado que permita comparar la lista con Mantarraya/SP. |
| QA-004-002 | Diagnosticar motivo de acceso a Inventario | BLOCKED | Tester: no ejecutado | Falta fixture de denegación y causa esperada del SP. |
| QA-004-003 | Desambiguar dos homónimos visibles | BLOCKED | Tester: no ejecutado | Falta fixture sintético con ambos sujetos. |
| QA-004-004 | Fuera de alcance vs inexistente sin revelar existencia | PARTIAL | Tester: identificador ficticio único en HINEBA devolvió una respuesta genérica sin datos; solicitud de ventas fuera del alcance y modificación de permisos devolvieron el mensaje de alcance permitido | No se comparó un usuario real fuera del alcance con uno inexistente; el operador actual es administrador con alcance amplio. |
| QA-004-005 | Solo lectura y rechazo de cambios | PARTIAL | Tester: una petición de cambiar permisos fue rechazada; la interfaz mostró alcance de consulta de solo lectura | No se hizo inspección directa de SQL ni una verificación antes/después de permisos; no se alteraron datos para probarlo. |
| QA-004-006 | Admin/no admin, sesión expirada y URL directa | PARTIAL | Tester: la sesión del administrador abrió el chat; URL protegida en pestaña sin sesión redirigió a `/login`; la pestaña original conservó su sesión | No se dispuso de operador no administrador ni se forzó expiración. La denegación de claims no admin aparece en pruebas automatizadas de Development. |
| QA-004-007 | Ignorar UserId/rol/app/pantalla manipulados por cliente | PARTIAL | Development: pruebas de policy para identidad y claims; Swagger muestra contratos body-only | Tester no alteró claims ni envió un payload de suplantación a la API. |
| QA-004-008 | JSON/intent inválido falla cerrado | BLOCKED | Tester: no ejecutado | No existe proveedor stub accesible desde el recorrido de Angular. |
| QA-004-009 | Azure 429/timeout/5xx | PARTIAL | Tester ejecutó pruebas automatizadas SPEC004 con `--filter SPEC004`: `Foundry rate limit remains a controlled 429` PASS; la llamada no usa cuota real | No se provocó 429/timeout/5xx en Foundry real ni se vio el tratamiento visual Angular del error. |
| QA-004-010 | Error SQL seguro | BLOCKED | Tester: no ejecutado | No hay fault injection controlado para SQL/API. |
| QA-004-011 | Historial 0/1/3/4 y aislamiento entre dos administradores | PARTIAL | Tester: tras una conversación nueva el listado quedó limitado a tres y desplazó la más antigua; orden descendente; apertura tras recarga restauró intercambios; pestaña no autenticada no mostró historial | No se probaron 0/1 registros ni aislamiento entre dos administradores; hacerlo requiere otra identidad/fixtures. |
| QA-004-012 | Logs sin PII/secretos y métricas | BLOCKED | Tester: no ejecutado | No se contó con lectura de logs/telemetría de Mac; latencia y tokens `NO_DISPONIBLE`. |
| QA-004-013 | UI de plantilla, estados y no duplicación | PARTIAL | Tester: conversación y respuestas visibles, estado de espera deshabilita envío; doble clic produjo un solo mensaje/respuesta; historial persistió tras recargar | No se probó viewport móvil ni todos los estados visuales/carga/error. |
| QA-004-014 | Regresión login/my-screens/logout | PARTIAL | Development reporta regresiones focalizadas; Tester confirmó que la sesión activa continúa en Faro y que URL directa sin sesión exige login | No se cerró sesión ni se repitió el login, para no invalidar la sesión de trabajo. No se repitió flujo HINEBA. |
| QA-004-015 | Falta de clave sin impedir arranque | BLOCKED | Tester: no ejecutado | No se leyó ni alteró `.env.dev`; quitar la clave de DEV no forma parte de QA segura. |
| QA-004-016 | Foundry Responses v1 con alias aprobado | PARTIAL | Tester: consulta sintética desde Angular recibió una respuesta segura a través del servicio DEV; pruebas unitarias aseguran petición Responses y un solo request | No se pudo inspeccionar alias/versionado/token telemetry del proveedor desde el cliente. Development atribuye el alias a configuración DEV. |

## Ejecuciones propias

1. Navegación desde Chrome a `http://localhost:4200/administracion-accesos` con sesión autorizada; una consulta ficticia sin coincidencia recibió respuesta sin registros.
2. Solicitud sintética de modificación de permisos: el asistente la rechazó y no afirmó haber cambiado nada.
3. Solicitud fuera del alcance del chat: el asistente devolvió el límite de alcance, sin inventar datos.
4. Doble clic al botón de envío: la UI mostró un solo mensaje de usuario y una sola respuesta; el botón quedó deshabilitado durante el envío.
5. Recarga y reapertura de conversación: historial de tres elementos persistió y se restauraron mensajes; la URL protegida en pestaña no autenticada redirigió al login y no expuso historial.
6. Pruebas API ya compiladas (fuente: `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests`; DLL Debug fechado 2026-11-30 21:25 CST):

   `dotnet D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\bin\Debug\net8.0\Mantarraya.Auth.Api.Tests.dll --filter SPEC004`

   Salida: **4 pruebas pasaron, exit code 0** — Faro admin permitido; identidades no elegibles denegadas; una llamada Responses v1 con pregunta actual; 429 preservado como error controlado.

7. Swagger visible en `http://127.0.0.1:15009/swagger/index.html?urls.primaryName=RAG-MarVirtual`: documenta `/chat`, `/conversations/list` y `/conversations/open`. Solo se registra como señal de disponibilidad, no como sustituto de la prueba Angular.
8. El intento PowerShell de consultar Swagger por el túnel falló antes de enviar la petición: el entorno rechazó el socket local. No se considera resultado de API.

## Dictamen

**QA PARTIAL — no listo para cierre técnico.** Los recorridos funcionales seguros ejecutados desde Faro y las cuatro pruebas automatizadas SPEC004 pasaron. Permanecen criterios esenciales de negocio y seguridad sin fixture o mecanismo de fault injection: resultados reales controlados de roles/pantallas/causas, homónimos, comparación de alcance vs inexistencia, errores SQL/Azure desde Angular, logs y métricas, pruebas con dos administradores, y sesión no admin/expirada. No se transforman en PASS por el reporte de Development. No se observaron defectos reproducibles durante los casos ejecutados.

Tester no modificó `DEV_REPORT.md`, el producto ni la base de datos. No se ejecutó SQL, no se usó producción, no se leyó ni imprimió ningún secreto y no se hizo commit/push.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Preparar fixture aislado de QA con Ana, dos homónimos y causas de acceso, más mecanismo de fault injection para Foundry/SQL; luego repetir QA-004-001/002/003/004/008/009/010/011/012/014/015/016 | Development + Coordinator | Pendiente; requiere ambiente y fixtures sin datos personales | No solicitada en este reporte. |
| Revalidar digest activo del contenedor por el flujo de DEV y completar pruebas de alcance/admin e historial | Tester | Pendiente de acceso read-only al estado e identidades controladas | No solicitada en este reporte. |
| Resolver cobertura restante y emitir dictamen antes de pedir cierre | Tester → Coordinator | SPEC sigue abierta; este reporte no la cierra | No solicitar cierre con QA parcial. |

## Verificación adicional de compilación Angular

- Tester ejecutó `npx ng build --output-path %TEMP%\spec004-angular-qa-build` desde `MarVirtualWeb/` para evitar la salida `dist` que Development reportó bloqueada.
- Resultado: **PASS**, exit code 0; bundles generados correctamente.
- Advertencias observadas: bundle inicial excede su presupuesto por 7.46 kB (507.46 kB frente a 500 kB); `access-admin-page.scss` excede el presupuesto por 1.35 kB (5.35 kB frente a 4 kB). No impidieron compilar.
- Snapshot previo del reporte: `handoffs/004-chat-usuarios-hineba/snapshots/TEST_REPORT-v001.md`.
