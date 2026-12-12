# Reporte Development — SPEC 006

## Addendum — T037: consultas filtradas y selección del usuario — 2026-12-02 · America/Mexico_City

- **Estado:** correcciones de código terminadas y verificadas localmente; `READY_FOR_QA=NO`, `IN_QA=NO`. Se creó un paquete local verificable, sin staging remoto ni activación. Las autorizaciones previas de envío están limitadas a hashes T035/T036.
- **Fuentes modificadas:** API oficial `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs`, `RagMarVirtualSelectablePresentation.cs`, `RagMarVirtualPresentation.cs` y pruebas `Mantarraya.Auth.Api.Tests\RagMarVirtualExplorerTests.cs`, `Spec006SelectablePresentationTests.cs`; Angular `MarVirtualWeb\src\app\features\access-admin\pages\access-admin-page.spec.ts`.
- **Correcciones:** `Tráeme todos los usuarios de HINEBA` ahora proyecta el lado USER de `APPLICATION_USER/RIGHT_TO_LEFT` y no presenta la pregunta de seguimiento de aplicaciones; la consulta «El usuario <correo>, ¿qué roles tiene en la aplicación EL FARO?» extrae el correo exacto y canoniza `EL FARO` como `ELFARO`; el encabezado USER agrupador de `ROLE_USER` ahora lleva referencia seleccionable, mantiene la respuesta completa y la caja conserva únicamente el correo; seleccionar un ROLE cambia sólo Roles.
- **Verificación Angular:** `npm test -- --watch=false` — PASS, 16/16; evidencia `evidence/T037-angular-unit.txt`.
- **Verificación API:** `dotnet run --no-build --project Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` — las pruebas SPEC006 nuevas pasan, incluida resolución de ambas consultas y proyección seleccionable independiente USER/ROLE. Suite completa: 16 fallos ajenos a T037 porque esta copia de API_dev no incluye rutas de repositorios hermanos requeridas por pruebas (por ejemplo `D:\Proyectos\specs\...`, `D:\Proyectos\API\...` y raíz Hineba). Evidencia completa `evidence/T037-api-suite.txt`; no se reporta suite completa PASS.
- **Paquetes locales:** el primer archivo `evidence/SPEC006-T037-T037-20261202-2138.tar.gz` (SHA-256 `DFCA2F5810B1ED5148E68F661B8B173E1FB186BE08DFC4FE1F6239A9936618B3`) fue rechazado por el validador remoto antes de construir o activar, debido a carpetas de perfiles de publicación con espacios; no reemplazó la API. Se excluyeron esos perfiles y se generó `evidence/SPEC006-T037-20261202-2150.tar.gz` (165096 bytes/147 entradas), SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`; ruta allowlist válida y cero configuración sensible, según `evidence/T037-package-integrity.txt`. En el registro inicial este hash aún no estaba preparado ni enviado; el resultado final del staging/envío se documenta en el addendum de despliegue T037.

## Addendum — envío T037 autorizado por SHA exacto — 2026-12-02 · America/Mexico_City

- **Autorización:** respuesta PO «Sí, preparar y enviar este paquete a DEV» al paquete `SPEC006-T037-20261202-2150.tar.gz`, SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`, destino `mantarraya-dev` en `192.168.3.188`.
- **Preparar:** PASS. El runbook creó `mantarraya-dev:rel-c2bb989fd338b618f8ce5b71bf28b66bfd92a0996f5004349834ff02981fec28`; digest de manifiesto Docker `sha256:73d4b69ae5f50b8e4b203ff7d6136d602adc5b1db2e5a7cedee6ed9b1b66f18d`.
- **Enviar:** PASS; runbook reportó `Despliegue DEV validado por Swagger` para release `c2bb989fd338b618f8ce5b71bf28b66bfd92a0996f5004349834ff02981fec28`. Digest manifest Docker del build usado por Enviar `sha256:ab4ed64f0678921d7b932df281aeee7e116564e834962dfcbb1d7291fbc463bb`. La primera comprobación durante reinicio devolvió `Empty reply`; el runbook continuó/reintentó y pasó health check; no hubo rollback.
- **Posverificación:** `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.188` PASS. `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` HTTP 200, v1; expone `RagChatEntityReference`, `RagChatSelectableContent`, `RagChatTextFragment` y la ruta de chat.
- **Paquete/controles:** registro de SHA y revisión de allowlist/sensibles en `evidence/T037-package-integrity.txt`. Ningún cambio SQL/SP, permisos, producción, `.env.dev`/Azure, secreto, commit o push.
- **Smoke Development:** `Invoke-Spec006ClipboardSuite.ps1 -Mode All` PASS 22/22 en Angular/Edge aislado, con servicio sintético y Google Fonts bloqueado. Manifiesto exacto `evidence/suite-All-20261202-214504/candidate.json`, SHA-256 `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`; evidencia `evidence/suite-All-20261202-214504/`.
- **Calidad API:** suite completa sigue con 16 fallos por rutas externas/repositorios hermanos ausentes en el checkout; las pruebas SPEC006 modificadas pasan. No presentar suite completa como PASS. QA independiente del candidato sintético completada según `TEST_REPORT.md` TEST-006-013; no se ejecutó consulta funcional contra API DEV/SQL con catálogo real, que sigue bloqueada por identidad/canal/fixture QA.
- **Entorno:** UI localhost sigue usando proxy al túnel vigente que termina en `192.168.3.188`; `HostKeyAlias=192.168.3.152` no es el destino. No se cerró ni modificó el túnel; tampoco se cambió API activa, datos, SQL, permisos, UI visual, producción o secretos.
- **Pendiente de puerta:** solicitar autorización PO para preparar candidata nueva T037 a `mantarraya-dev` en `.188`; una vez preparada, presentar SHA-256 exacto para autorización independiente de `Enviar`. Después Coordinator revisa el preflight y entrega el candidato a Tester independiente. No declarar `READY_FOR_QA` hasta que Tester pueda iniciar por su cuenta.

- **SPEC / bloque / ejecución:** 006 / B-006-001 (preparación) y avance de implementación autorizado / DEV-006-003.
- **Nivel / autor / última actualización-zona:** L3 · Development · 2026-12-02T17:25:00-06:00 · America/Mexico_City.
- **Autorización:** `PO-006-DEV-001` y autorización de despliegue acotada `PO-006-DEV-002` para paquete API a DEV; desarrollo Angular local `MarVirtualWeb/`. El despliegue aprobado no cubre Angular, producción, SQL, `.env.dev`/Azure, commit ni push.
- **HMS:** `CURRENT_TASK.md`; decisiones y alcance en `AUTHORIZATIONS.md`.
- **Baseline Git:** `MarVirtualPlatform` `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol ya modificado, preservado. `API_dev`: Git `NO_DISPONIBLE` (no es repositorio utilizable); no se inicializó Git.

## Cambios

- Angular renderiza referencias seleccionables sólo cuando `selectionVersion=1` trae entidad tipada, UUID válido, etiqueta visible coincidente y texto de inserción válido. Agrega botones de resultado a las seis cajas; un tipo reemplaza sólo su valor. Usa el badge existente `badge bg-secondary`; no añade CSS de color/tamaño/tipografía.
- El borrador recibe el texto en el cursor recordado (o al final), conserva el resto y no envía. Selecciones viven en señales de la página y se limpian al salir/destruir la vista, recargar o cerrar sesión; no se persisten en browser storage.
- API agrega campos opcionales `selectionVersion`/`selectableContent`, referencias con enum cerrado de seis tipos e IDs opacos por respuesta. Mantiene las proyecciones legacy, requests y persistencia existente. Mapeo explícito por relación/dirección e identidades del resultado estructurado; homónimos se muestran distintos. Sin cambio SQL.
- Arnés Angular sintético: seis tipos, reemplazo de aplicaciones, dos cuentas homónimas, perfil/sesión de prueba en memoria y servicio de chat aislado. El runner levanta servidor Angular y Edge headless con perfil temporal limpio, bloquea dominios de Google Fonts, cierra sus procesos y emite JSON con checks.
- Retest de Development tras el hallazgo Tester: ahora termina primero el árbol de Edge/servidor, espera su salida, reintenta sólo la eliminación de su perfil temporal y escribe el JSON después de una limpieza completa. La ejecución Development volvió a exit code 0; evidencia actualizada.

## Fuentes y comparación

- `Traer` oficial PASS desde peer SSH Mac `192.168.3.188`; identidad SSH fijada existente. Archivo `%TEMP%/Mantarraya-Mac-SPEC006-7c842f9496ee485dabdd3f05d25d43d6.tar.gz`, SHA-256 `B21729921309BD5D1BEE100C39997AD75F9D0F63D0BFF950E00DFF6E832401CB`; extracción independiente `%TEMP%/SPEC006-Mac-Reference-20261202-1604/`.
- Comparación previa a escritura: API 116 archivos comunes idénticos y 14 sólo locales (preservados); `Utilerias` 6/6; `Hineba.AlphaInventory` 2/2. Los dos archivos API tocados se verificaron otra vez contra baseline antes de copiar; respaldos preescritura guardados bajo `%TEMP%/SPEC006-API-prewrite-20261202-*`.
- `192.168.3.188` es peer SSH. El forward local conserva `/api` → `127.0.0.1:15009` → Mac `127.0.0.1:15008`. Swagger comprobado en loopback; no se cambió el proxy.
- Baseline previa a PO-006-VIS-003: el componente aún declaraba Instrument Sans/Wix Madefor Display. El addendum DEV-006-004 registra el cambio posterior a Inter de plantilla y el alcance exacto.

## Verificaciones realizadas

| Verificación | Resultado | Alcance |
|---|---|---|
| `npm run build -- --configuration development --output-path %TEMP%\SPEC006-Angular-Build-*` | PASS | Angular de aplicación compiló; salida bajo `%TEMP%` por restricciones al escribir `dist`. |
| `npm run build -- --configuration spec006-harness --output-path %TEMP%\SPEC006-Harness-Build` | PASS | Arnés Angular aislado compiló. |
| `npm run test -- --watch=false` | PASS, 8/8 últimas | 1 archivo: 4 regresiones SPEC005 y 4 casos SPEC006 de metadata inválida, rango/caret/fallback/límite y ausencia de `sendMessage`; evidencia/alcance adicional en DEV-006-009. |
| `node scripts/spec006-clipboard-smoke.mjs` | PASS | Edge headless aislado; 9 checks: cajas vacías, lista→selección→caja, reemplazo, seis tipos, homónimos, inserción con texto conservado sin envío, limpieza al salir/recargar y tras logout+reentrada. Google Fonts bloqueado; procesos/perfil cerrados. Evidencia `evidence/DEV-angular-smoke.json`. |
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --spec006-catalog` desde `D:\Proyectos\API_dev` | PASS, 13/13 últimas | Incluye contrato selectivo, seis tipos/direcciones, privacidad, serialización/reapertura y legacy; sin SQL ni servicios externos. |
| Traer/comparación Mac | PASS | Referencia activa separada y hashes indicados arriba. |
| Disponibilidad HTTP del forward | PASS (Swagger 200) | `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` → HTTP 200, 8.535 bytes. Confirma forward/API disponibles. El Swagger observado no expone campos SPEC006 y no prueba despliegue del código local. |
| Integración funcional con API DEV | NO VERIFICADA | No se enviaron consultas autenticadas ni datos; T026 `Enviar` excluido. No se cotejó versión/paquete del servidor con API_dev. |
| SQL / despliegue / `Enviar` | NA / no ejecutado | Fuera del alcance aprobado. |

## Addendum DEV-006-004 — decisión tipográfica PO y T009

**Fecha/zona:** 2026-12-02 · America/Mexico_City. El PO resolvió el bloqueo visual de fuentes indicando seguir las de la plantilla (PO-006-VIS-003). En `entity-relationships.component.scss`, los cuatro selectores que declaraban Instrument Sans o Wix Madefor Display ahora declaran `Inter, Arial, Helvetica, sans-serif`, coincidente con la familia base declarada en `Plantilla/angular/src/assets/scss/_variables.scss` y la pila global Faro. Se removió de `src/styles.scss` la importación Google exclusiva de Instrument Sans/Wix; se conserva la importación Inter existente. No cambiaron color, tamaño, peso, interlínea, espaciado, dimensiones, botones ni cajas. El navegador con Google bloqueado usará fallback si Inter no está disponible; carga/render computados y comparación de capturas quedan para la verificación visual formal.

| Verificación adicional | Resultado | Alcance |
|---|---|---|
| `npm run build -- --configuration development` | PASS | Compilación Angular de aplicación tras cambio tipográfico; salida `MarVirtualWeb/dist/marvirtual-faro`. |
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --spec006-catalog` en `D:\Proyectos\API_dev` | PASS, 12 pruebas | Incluye serialización/reapertura JSON de campos seleccionables y compatibilidad de historial legacy (T009), además de suite de catálogo. Sin SQL ni servicio externo. |

La tabla histórica de pruebas registra la corrida inicial de 10 casos; el resultado más reciente de 12 es el vigente para T009. Esta actualización no prueba integración funcional con la API desplegada ni emite `READY_FOR_QA`.

## Addendum DEV-006-007 — T010, regresiones locales

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

| Comando (desde `D:\Proyectos\API_dev`) | Resultado | Alcance / límite |
|---|---|---|
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --filter SPEC005` | PASS, 43 pruebas | Regresiones deterministas de queries/resultados Faro, Foundry, contextos, errores y parsing; dobles/memoria, sin llamada a Foundry ni SQL. |
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --filter SPEC004` | PASS, 7 pruebas | Dos verificaciones de autorización de RAG-MarVirtual más fault harness sintético; no cambia ni elude política. |
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --filter Multiapp` | PASS, 5 pruebas | Login/claims, rechazo de credenciales y membresías, refresh/logout y estados en memoria para consumidores multiaplicación. |
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --spec006-catalog` | PASS, 12 pruebas | Catálogo HINEBA y contrato selectivo RAG: autenticación/alcance, proyección, seis entidades, homónimos, respuesta legacy y serialización/reapertura. Dobles y pruebas locales; sin SQL/servicio externo. |

## Addendum DEV-006-008 — cierre de T006 y corrida final de contrato

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Development amplió `Spec006SelectablePresentationTests.cs`: ahora prueba ambas direcciones de `COMPANY_APPLICATION`, `APPLICATION_SCREEN`, `SCREEN_ROLE`, `ROLE_USER`, `APPLICATION_USER` y `USER_DEVICE`; también verifica que la metadata no publique IDs fuente, InstallationId ni propiedades PushToken/PasswordHash/PasswordSalt. Las etiquetas/insertionText deben coincidir con el texto visible. Una aserción inicial exigía sólo el nombre base del dispositivo, pero su etiqueta aprobada incluye AppVersion/LastSeen; se corrigió para comparar contra el valor legacy visible, sin cambiar código de producto.

| Comando | Resultado | Alcance |
|---|---|---|
| `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --spec006-catalog` | PASS, 13/13 | Incluye las nuevas verificaciones bidireccionales/no exposición, seis tipos, homónimos, JSON metadata y legacy. Dobles locales; sin SQL. |

T006 y T009 quedan completos para Development. QA contractual CT-006-21/22 sigue sujeto a candidato y ejecución independiente Tester; `READY_FOR_QA=NO`.

**Incidente de invocación:** un intento con `--filter Multiapp HTTP` envió dos argumentos al filtro. El runner cayó al modo suite amplia; 16 pruebas ajenas fallaron al buscar archivos de otros checkouts (`D:\Proyectos\specs\003-...` y `D:\Proyectos\API\...`). No se atribuye ese resultado a SPEC006 ni se usa como PASS. El filtro corregido `--filter Multiapp` aisló 5/5 PASS; no se hicieron cambios para ocultar o reparar esas rutas ajenas.

Las cuatro corridas locales no consultaron servicios externos/SQL ni prueban la API desplegada. Las advertencias ImageSharp de dependencias permanecen preexistentes.

La suite API reportó advertencias de dependencias ImageSharp ya existentes y advertencias de nulabilidad/obsolescencia fuera de estos cambios. No se modificaron dependencias.

## Addendum DEV-006-009 — validación Angular de selección e inserción

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Se ampliaron las pruebas en access-admin-page.spec.ts para referencias válidas/versión desconocida, etiqueta discordante, ID/tipo/textos inválidos, estructura inválida y fallback legible. La inserción cubre caret/rango seleccionado preservando los caracteres, fallback al final, reemplazo sólo del tipo elegido, límite de 2.000 caracteres y cero llamadas a sendMessage.

| Comando | Resultado | Alcance |
|---|---|---|
| npm run test -- --watch=false desde MarVirtualWeb/ | PASS, 8/8 | 1 archivo; 4 regresiones previas SPEC005 y 4 casos SPEC006. |

Durante la autoría hubo dos fallos de compilación en los tipos del fixture de prueba; se corrigieron y la ejecución final compiló y pasó. No se cambiaron contratos de servicio ni lógica adicional para ocultar esos fallos. T011 PASS; T014/T015 PARTIAL por cursor obsoleto/inicial, historial/storage y request completo pendientes.

## Comando disponible para Tester

Desde `MarVirtualWeb/`, sin sesión personal, cuenta, Google, Mantarraya o datos vivos:

```powershell
node scripts/spec006-clipboard-smoke.mjs
```

El runner inicia `ng serve --configuration spec006-harness` en loopback y Microsoft Edge headless con perfil temporal; bloquea `fonts.googleapis.com` y `fonts.gstatic.com`; termina sus propios procesos; produce `SPEC006-angular-smoke.json` en `%TEMP%`. Para apuntar a otro Edge: `$env:SPEC006_EDGE_PATH='ruta\msedge.exe'`.

La ejecución Development (`DEV-angular-smoke.json`) y la ejecución Tester
(`TEST_REPORT.md`, `evidence/TESTER-angular-smoke-retest.json`) tienen productores
y evidencias separados. Tester demostró arranque y nueve checks sintéticos. No
se emitió `READY_FOR_QA` ni `IN_QA`; falta el preflight contractual del
candidato exacto y la integración autenticada.

## Estado y siguiente paso

Estado de Development: `IN_DEVELOPMENT`. Build y verificaciones locales pasan; queda pendiente la integración con el candidato de referencia, medición/capturas de comparación visual y la prueba formal independiente de Tester sobre candidato. La decisión tipográfica está resuelta con Inter de plantilla; la disponibilidad de Inter con Google bloqueado sólo afecta la evaluación de render, no el recorrido funcional. `T026 Enviar` no se ejecutó. No se declara aprobado el cierre.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Revisar avance y reconciliar bloques/gates; después solicitar handoff independiente a Tester cuando el candidato y sus dependencias estén listos | Coordinator | L3 `IN_DEVELOPMENT`; integración HTTP/visuales pendientes; no `READY_FOR_QA` | Ninguna para verificaciones locales declaradas; no `Enviar` ni ampliar destinos. |

## Addendum DEV-006-010 — pila exacta de fuente de plantilla

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Se ajustaron los cuatro selectores del componente de relaciones de Faro a la declaración literal de la plantilla: `font-family: 'Inter', sans-serif`. Permanecen iguales tamaños, pesos, colores, alturas de línea, espaciado y geometría. En `src/styles.scss` se conserva la importación Inter ya existente; se eliminaron las importaciones exclusivas de Instrument Sans/Wix.

| Comando | Resultado | Alcance |
|---|---|---|
| `npm run build -- --configuration development --output-path <carpeta-temporal-única>` | PASS | Bundle y assets de la aplicación completos en la salida temporal. |
| `npm run test -- --watch=false` | PASS, 8/8 | Unitarios Angular después del ajuste literal de pila. |
| `node scripts/spec006-clipboard-smoke.mjs` | PASS, Tester 9/9 | Reejecución independiente del workspace actual, Edge headless, Google Fonts bloqueado; JSON `evidence/TESTER-angular-smoke-fonts-retest-02.json`. |

Una build dirigida a `dist` emitió bundles pero finalizó con EPERM al crear `dist/marvirtual-faro/browser/assets/template`; no se reporta como PASS. La repetición con salida temporal única pasó. La decisión tipográfica está resuelta; computed/render contra Figma y capturas desktop/móvil permanecen pendientes, por lo que T002 y CT-006-23 no se declaran PASS.

## Addendum DEV-006-011 — cobertura local y smoke de continuación

**Fecha/zona:** 2026-12-02 · America/Mexico_City. HMS: Development ejecuta
cobertura de componente autorizada; Coordinator recibe resultados y bloqueos.

| Comando | Resultado | Evidencia / alcance |
|---|---|---|
| `npm run test -- --watch=false` desde `MarVirtualWeb/` | PASS, 13/13 | `access-admin-page.spec.ts`: validación estructurada, seis ranuras y reemplazo aislado, cursor inicial/obsoleto al final, rango conservado, límite, activación teclado, sin escritura a Storage y respuesta tardía ignorada luego de destruir el chat. No es CT browser completo. |
| `npm run build -- --configuration development --output-path <TEMP único>` | PASS | Bundle y 23 archivos de salida generados en carpeta temporal única fuera del repositorio. |
| `node scripts/spec006-clipboard-smoke.mjs` desde `MarVirtualWeb/` | BLOCKED en esta corrida | Angular `spec006-harness` arrancó en loopback, pero Edge no completó conexión CDP; se detuvo sin crear JSON. No se cuenta como PASS ni se adjunta evidencia de producto. El smoke independiente Tester anterior sigue PASS 9/9 en `evidence/TESTER-angular-smoke-fonts-retest-02.json`. |

Se ampliaron pruebas de Development; no cambió producción de chat/API ni los
contratos. T014/T015 y comprobaciones de T017/T019/T020 siguen PARTIAL porque
la matriz de browser/historial/errores/request no está completa. El runner formal
T004, fixtures/reset, candidato/versionado, cotejo visual y preflight contractual
siguen pendientes; `READY_FOR_QA=NO`, `IN_QA=NO`. No se ejecutó `Enviar`, SQL ni
operación externa.

## Addendum DEV-006-012 — smoke Edge propio completado

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Reintento de Development con
ruta explícita de Microsoft Edge y loopback local habilitado después del intento
sin CDP de DEV-006-011.

| Comando | Resultado | Evidencia / alcance |
|---|---|---|
| `node scripts/spec006-clipboard-smoke.mjs` desde `MarVirtualWeb/` con `SPEC006_EDGE_PATH` y `SPEC006_EVIDENCE_PATH` | PASS, 9/9 | `evidence/DEV-006-angular-smoke-final.json`; Edge headless/perfil aislado, harness sintético, hosts Google Fonts bloqueados y limpieza del runner. Confirma cajas vacías, lista→selección→caja, reemplazo, seis entidades, homónimos, inserción sin envío, salida/reentrada, reload y logout/reentrada. |

Esta corrida propia corrige el estado del intento sin CDP: aquel se conserva como
fallido y no se oculta. El smoke no cubre matriz completa ni CT-006-26 formal;
no verifica candidato/build SHA, manifiesto integral, reset por caso, identidad
QA, computed/render visual, API DEV ni integración autenticada. `T004` y gates
formales siguen PARTIAL/BLOCKED. `READY_FOR_QA=NO`, `IN_QA=NO`.

## Addendum DEV-006-013 — T024 preflight local

**Fecha/zona:** 2026-12-02 · America/Mexico_City. T024 queda PASS para la
verificación técnica local declarada:

- Build Angular Development en salida temporal y configuración `spec006-harness`
  previa; ambas finalizaron con bundle generado.
- Unitarios Angular vigentes: 13/13 PASS. Smoke Development sintético Edge:
  9/9 PASS (`evidence/DEV-006-angular-smoke-final.json`).
- API compartida compila como proyecto referenciado por la suite de tests;
  corridas registradas: contrato SPEC006 13/13, SPEC005 43/43, SPEC004 7/7 y
  Multiapp 5/5 PASS. Sin SQL ni servicios externos.
- Revisión de `sendMessage` confirma request sólo con `question` y
  `conversationId`; `selectEntity` actualiza sólo signal local. Unitarios
  comprueban cero llamada desde selección e inexistencia de escritura a Storage.
  El estado no se incluye en requests ni persistencia.

Esto no equivale a API/DEV desplegada, lectura de tráfico de integración ni
QA contractual. T024 no autoriza T026 `Enviar`. T025 tiene como siguiente
trabajo validación de staging/paquete e imagen candidata conforme al runbook;
la candidata no se activa y no sustituye el preflight de Tester. `READY_FOR_QA=NO`.

## Addendum DEV-006-014 — T025 staging local y gate de preparación remota

**Fecha/zona:** 2026-12-02 · America/Mexico_City.

- Se validó staging temporal con estructura Docker autorizada: `Auth` 117
  archivos versus 116 en snapshot activo; `Utilerias` 6/6 y
  `Hineba.AlphaInventory` 2/2. Los tres archivos diferenciales son
  `RagMarVirtualPresentation.cs`, nuevo `RagMarVirtualSelectablePresentation.cs`
  y `RagChatContracts.cs`. Staging coincide con sus fuentes en todos los hashes.
- Tres perfiles `PublishProfiles`, `ServiceDependencies` y `launchSettings.json`
  se excluyeron del staging por contener configuración de publicación o por no
  ser necesarios en el contenedor. Tar saneado local:
  `evidence/SPEC006-candidate-local.tar.gz`, 146 entradas,
  SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`;
  listado sin `.env`, `appsettings*.json`, perfiles/configuración excluidos ni
  archivos llave/certificado.
- No se ejecutó `Preparar`. Auto-review rechazó la llamada que enviaría el tar
  a la Mac y compilaría la imagen candidata; su razón fue que el contexto de
  aprobación visible no confirma explícitamente ese payload/destino. No se
  intentó una ruta alterna. El paquete permanece local y sin activar.

Resultado T025: PARTIAL; staging, paquete y SHA validados, imagen candidata
remota sin compilar por rechazo de aprobación automática. T026 `Enviar` sigue
excluido; no hubo SQL, cambios de configuración, producción ni reinicio de API.
La aprobación explícita del PO para enviar ese paquete saneado a `192.168.3.188`
para `Preparar` permitiría terminar T025; no autorizaría `Enviar`.

## Addendum DEV-006-015 — T025 Preparar y T026 Enviar en DEV

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Autorización de despliegue:
`PO-006-DEV-002`; Plan/Tasks actualizados antes de `Enviar`.

| Paso | Resultado | Evidencia |
|---|---|---|
| Revalidación del paquete antes/después | PASS | `evidence/SPEC006-candidate-local.tar.gz` sin cambio; SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`. |
| `Preparar` en `192.168.3.188` | PASS | Runbook compiló `mantarraya-dev:rel-289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5`; manifest digest `sha256:e813a610721e7a821322566e2d0f919ce03f27891f6bd7dff0ddc3f4fac7134f`. Salida expresa: “Imagen preparada, API sin cambios”. |
| `Enviar` del mismo paquete | PASS | T026 autorizado por PO-006-DEV-002. Runbook informó “Despliegue DEV validado por Swagger: 289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5”. Build final manifest digest `sha256:debd4f8d5e6753658ff919dc978ca207d0b3e68a8546873f6cc512e78cc273db`; image config `sha256:eae90cb0fbbbe3fe0e8e22dbab2056300e7177900b52b1e7b0f75609fcd38c92`. |
| Verificación posterior | PASS | Acción `Estado`: Swagger Auth DEV responde. GET `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json`: HTTP 200, 11.586 bytes, `info.version=v1`; esquema contiene `selectionVersion` y `selectableContent`. El primer curl del health check durante la recreación recibió respuesta vacía; el loop de salud del runbook volvió a consultar y terminó en PASS. |
| Rollback | NA | No fue requerido; el runbook terminó con despliegue validado y la verificación posterior contestó. |

Docker emitió avisos de NuGet sobre ImageSharp 3.1.12 (NU1902/NU1903) y
advertencias de nulabilidad C# en código fuera de los tres archivos SPEC006;
la compilación terminó correctamente. No se corrigieron dependencias fuera de
alcance. T026 PASS; sin SQL, `.env.dev`, Azure, producción, commit ni push.
El despliegue no sustituye el QA independiente: falta fixture/cuenta autorizada
para CT-006-27, candidato Angular/manifiesto formal, CT-006-26 contractual y
cotejo visual/computed. `READY_FOR_QA=NO`, `IN_QA=NO`.

## Addendum DEV-006-016 — T033 correo en ficha de usuario

**Fecha/zona:** 2026-12-02T18:02-06:00 · America/Mexico_City.  
**Autorización:** PO-006-UI-003, limitada al formato temporal de la referencia
seleccionada en la caja Usuarios.

- Al seleccionar una referencia tipada `USER` con etiqueta correo seguida del
  nombre entre paréntesis, la ficha y `insertionText` usan sólo el correo.
  `entityType` y `entityId` se conservan; la respuesta original permanece
  intacta. No se altera el perfil del usuario, el contrato API ni los requests.
- `npm run test -- --watch=false`: PASS, 14/14. Incluye normalización de la
  etiqueta/inserción, respuesta original visible y ausencia de envío.
- `npm run build -- --configuration development --output-path
  $env:TEMP\SPEC006-Angular-Build-T033`: PASS. Bundle Angular generado en salida
  temporal, fuera de `dist/`.
- `node scripts/spec006-clipboard-smoke.mjs`: PASS, 10/10, Edge headless
  aislado, Google Fonts bloqueado y fixtures sintéticos. Comprueba lista →
  selección → caja, seis tipos, reemplazo, homónimos, inserción con borrador
  conservado sin envío, respuesta original con paréntesis y limpieza al salir,
  recargar y cerrar sesión. Evidencia:
  `evidence/DEV-006-angular-smoke-user-email-box-final.json`.
- El primer intento del smoke dentro del sandbox no alcanzó loopback y fue
  interrumpido; la corrida PASS se realizó con loopback local habilitado.

T033 PASS para Development. La corrida es evidencia de Development y no cambia
el dictamen independiente de Tester ni resuelve los casos visuales, el preflight
contractual ni el acuse de QA. `READY_FOR_QA=NO`, `IN_QA=NO`.

## Addendum DEV-006-017 — T002–T005: recursos, fixtures, runner y preflight técnico

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Candidato Angular local `spec006-angular-20261202-182207`; SHA-256 de manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.

- **T002 — PARTIAL.** Se corrigió la composición de la ficha de entidad para mantener icono/texto en fila y centrar debajo el `badge bg-secondary` nativo del template, alto total 74 px y tarjeta legible en viewport móvil mediante scroll horizontal. Se inspeccionaron los nodos Figma aprobados 1:40 y 18:350, y se guardaron capturas de 1440×900, 390×844, recorte del badge y `computed-styles.json` en `evidence/suite-All-20261202-182207/visuals/`. Computed confirma badge de plantilla, blanco sobre cian `rgb(0, 211, 199)`, 10.5 px/700, radio 4.8 px y padding del componente. La familia declarada es `Inter, Arial, Helvetica, sans-serif`; Edge aislado informa que el glifo fue renderizado por Arial debido a que el runner bloquea Google Fonts. Por ello la tipografía renderizada no se declara conforme todavía. No se modificaron los tokens visuales ni se descargaron fuentes.
- **T003 — PASS técnico.** El harness contiene fixtures deterministas para seis entidades, aplicaciones reemplazables, homónimos con identidad/etiqueta diferenciadas, historial con y sin metadata y agrupación seleccionable; ofrece reset y errores inyectables por operación, y perfiles sintéticos admin/no-admin. La suite All recorrió los fixtures de rol/error/reset sin servicios ni datos reales. Evidencia `evidence/suite-All-20261202-182207/All-evidence.json`.
- **T004 — PASS técnico.** Se completó runner PowerShell/Python con modos `Preflight`, `Functional` y `All`, servidor loopback `127.0.0.1:4306`, navegador Edge aislado, manifiesto de assets/SHA-256, CSV/JSON por caso y capturas/computed en All. El modo Functional usó `-CandidatePath` para servir sin rebuild el candidato exacto; el driver cerró con 16/16 checks PASS. Evidencia `evidence/retest-Functional-20261202-182724/`, resumen en `summary.json`. La suite All del candidato fue 17/17 PASS y generó el paquete visual citado arriba.
- **T005 — PARTIAL.** La suite Angular local y su candidato pasaron. La disponibilidad observada del Swagger RAG DEV fue HTTP 200, 11.586 bytes, versión v1 y campos `selectionVersion`/`selectableContent`, bajo `PO-006-DEV-002`. No se realizó llamada autenticada ni consulta de catálogo contra la API, y no hay cuenta/canal/fixture QA autorizado acreditado en esta ejecución; la integración funcional real permanece pendiente. El despliegue autorizado cubrió sólo el paquete API; Angular no fue desplegado.
- `npm run test -- --watch=false`: PASS, 14/14, ejecutado de nuevo el 2026-12-02T18:28-06:00 tras el ajuste responsive.

Estos resultados son evidencia Development. No elevan los CT contractuales, no acreditan cuenta independiente de QA y no autorizan `READY_FOR_QA`. `READY_FOR_QA=NO`, `IN_QA=NO`.

## Addendum DEV-006-018 — T034: correcciones de búsquedas y homónimos

**Fecha/zona:** 2026-12-02T19:07-06:00 · America/Mexico_City.

- Los resolvers deterministas clasifican “Dame las aplicaciones de HINEBA” como `COMPANY_APPLICATION/LEFT_TO_RIGHT` con `CompanyQuery=HINEBA` (compañía `GeneralCompanies`); “Dime los roles disponibles para HINEBA” y “los roles de la aplicación TURNNO” como `ROLE_DESCRIPTION/LEFT_TO_RIGHT` con el filtro de aplicación; y “Los roles de ConsultaCatalogo” como `SCREEN_ROLE/RIGHT_TO_LEFT`. La selección de homónimos conserva referencias `USER` con IDs y etiquetas distintas en la aclaración estructurada.
- El Product Owner retiró el último alcance rol→pantallas y el análisis de la etiqueta completa de rol. Se eliminó su parser/prueba antes de la corrida final; permanece el catálogo de roles TURNNO. No se cambió SQL, autorización, permisos ni sesión.
- `dotnet run --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests' --no-restore -- --filter SPEC006`: PASS, 15/15. Resumen `evidence/T034-api-SPEC006.txt`.
- `dotnet run --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests' --no-restore -- --filter SPEC005`: PASS, 43/43. Resumen `evidence/T034-api-SPEC005.txt`.
- `npm run test -- --watch=false`: PASS, 14/14 (suite Angular actual).
- `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Functional`: PASS, 17/17 en Edge `158.0.4370.45`; Google Fonts bloqueado y harness sintético. Incluye seis cajas, reemplazo, IDs/etiquetas homónimos, selección de la aclaración e inserción de correo sin nombre ni envío. Candidato local `spec006-angular-20261202-190550`, manifiesto SHA-256 `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`; evidencia `evidence/suite-Functional-20261202-190550/`.
- Un primer smoke Functional falló porque la aserción aún esperaba el usuario de un fixture anterior después de seleccionar el homónimo; se corrigió la expectativa para verificar el correo elegido y la repetición completa pasó.
- Las pruebas clasifican filtros con dobles sintéticos; no ejecutan consulta autenticada contra Mantarraya/SQL DEV ni demuestran los resultados reales de catálogo. No se preparó ni desplegó un paquete API nuevo. La autorización previa estaba restringida al hash del paquete anterior.

**Estado de Development:** correcciones de T034 probadas localmente; integración real, nueva preparación de paquete y QA independiente pendientes. `READY_FOR_QA=NO`, `IN_QA=NO`.

## Addendum DEV-006-019 — T034: candidata API preparada en DEV

**Fecha/zona:** 2026-12-02T19:10-06:00 · America/Mexico_City.

- Tar final generado por `Mantarraya-Dev.ps1 -Accion Empacar` desde la referencia Mac validada, sustituyendo Auth API por `API_dev` y excluyendo los perfiles locales Visual Studio. SHA-256 del tar: `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`; 147 entradas bajo las tres rutas que admite el runbook. Archivos `appsettings`, `.env`, `.user`, perfiles de publicación, llaves y certificados no forman parte del tar final.
- `Mantarraya-Dev.ps1 -Accion Preparar -MacIP 192.168.3.188`: PASS. Candidata Docker `mantarraya-dev:rel-e920737966a7d08a197ea0e5337729baaebe4a8783e21df31c7bf49d46eca7f4`; digest de manifest list `sha256:d432f57d578d2c0db7c13296de7f8a6bd7b5325af5516e1f3ee6bc4484c2051f`. Runbook confirmó “Imagen preparada, API sin cambios”. `Mantarraya-Dev.ps1 -Accion Estado`: PASS, Swagger DEV sigue respondiendo.
- Primer tar rechazado antes de extracción/build por rutas `Properties/PublishProfiles` con espacios (`1DD0B5C8F01F707D6268A926EC094C1A494493090865C5756F0C3D9DA6A2C20C`). Se comprobó localmente que los `.pubxml.user` con campos de credenciales fueron excluidos por Empacar; los `.pubxml` incluidos sólo tenían metadatos de endpoint. El wrapper crea `~/.mantarraya-dev-releases/carga.*` antes de validar y no borra la carga al rechazarla; por ello puede quedar un directorio temporal en Mac DEV. No se activó ni construyó una imagen desde ese tar. El wrapper restringido no ofrece acción de limpieza.
- Fuentes finales (SHA-256): `RagMarVirtualController.cs` `12A839EBD9555BEBAA0815F22FFC5FEE72C5CEF9FAC23CCEF318C1A194726F73`; `RagMarVirtualSelectablePresentation.cs` `5E505066B46BCDDEA6647FFBA2F8B74D467D3A51271703A943EABA37426929AB`; `RagMarVirtualExplorerTests.cs` `B24F2C5B3AA19720E130C23DD17C4B5A922010465FA49E69884063C0FB221237`.
- **No se ejecutó `Enviar`.** La autorización PO-006-DEV-002 corresponde a otro hash de paquete. La candidata nueva requiere aprobación específica para este tar/destino. El estado API activo no cambió; el digest anterior no se sustituyó.

`READY_FOR_QA=NO`, `IN_QA=NO`; falta la aprobación del envío y la verificación independiente de Tester sobre el candidato actualizado. No se consultaron resultados reales del catálogo TURNNO.

| Siguiente paso | Responsable | Estado / condición | Acción del Product Owner |
|---|---|---|---|
| Decidir si se activa la imagen candidata exacta | PO; Development ejecuta sólo tras aprobación | Tar y Docker image preparados; servicio actual responde y no se ha cambiado. | Aprobar explícitamente Enviar del tar SHA-256 E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4 a mantarraya-dev en 192.168.3.188, incluyendo verificación Swagger y reversa del runbook. |
| Retestar con Tester independiente la candidata y criterios restantes | Coordinator / Tester tras disponibilidad de candidato | No READY_FOR_QA. QA del candidato anterior no cubre este paquete API. | Ninguna hasta decidir el envío y entregar el canal/fixture de QA requerido. |

## Addendum DEV-006-020 — T034: envío autorizado y salud posterior

**Fecha/zona:** 2026-12-02T19:20-06:00 · America/Mexico_City.

- Autorización PO-006-DEV-003 para enviar el tar exacto `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4` a `mantarraya-dev` en `192.168.3.188`.
- `Mantarraya-Dev.ps1 -Accion Enviar -Paquete C:\Users\vlady\AppData\Local\Temp\SPEC006-T034-API-20261202-1913.tar.gz -MacIP 192.168.3.188`: PASS. Runbook desplegó release `e920737966a7d08a197ea0e5337729baaebe4a8783e21df31c7bf49d46eca7f4`, conservó la imagen previa y validó Swagger. Digest de manifest list tras el envío: `sha256:18275507032d44c9e5b4f782a90045e72fb551272745be22782a2431907c57f4`. No se requirió rollback.
- La primera solicitud de salud durante el reinicio devolvió “Empty reply”; el reintento interno del runbook alcanzó salud y finalizó la validación PASS. Comprobación posterior `Estado`: PASS. GET Auth Swagger y RAG Swagger en `127.0.0.1:15009`: HTTP 200; RAG Swagger v1, 11.586 bytes, incluye `selectionVersion` y `selectableContent`.
- El despliegue no incluyó SQL, migraciones, `.env.dev`, Azure, producción, commit ni push. La build previa de Preparar mostró avisos NU1902/NU1903 para SixLabors.ImageSharp 3.1.12 y advertencias de nulabilidad existentes; no se alteraron dependencias fuera de alcance.
- Límite: aún no se envió una consulta autenticada “roles de la aplicación TURNNO”; Swagger no acredita que el catálogo real responda. CT-006-27 queda pendiente para Tester/proveedor de identidad y fixture autorizados. La carga temporal del tar anterior rechazado puede quedar bajo `carga.*`; se registró en DEV-006-019, no contenía `.pubxml.user` ni credenciales y el wrapper limitado no ofrece limpieza.

**Estado de Development:** paquete T034 desplegado y salud de servicio verificada; resultados reales de catálogo y QA independiente pendientes. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción del Product Owner |
|---|---|---|---|
| Retestar arranque y recorrido sintético en candidato Angular exacto | Coordinator → Tester, mismo chat | Candidato `spec006-angular-20261202-190550`, 17 checks Development; requiere evidencia y dictamen propios de Tester. | Ninguna para el retest sintético autorizado. |
| Comprobar resultados reales de rol TURNNO en DEV | Tester/proveedor con identidad y fixture autorizados | CT-006-27 no probado autenticadamente; no inferir resultado por la clasificación sintética. | Entregar o habilitar el canal/identidad de QA y fixture/reset aprobados si la integración real forma parte de este retest. |

## Addendum DEV-006-021 — T035 roles por aplicación

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Autorización:** `PO-006-SDD-003`, implementación local en `MarVirtualWeb/` y API fuente `D:\Proyectos\API_dev`.

- En respuestas ROLE se suprime el texto de estado genérico cuando no hay estado; los estados reales se presentan como `Estado: <valor>`. La selección ROLE usa la identidad estructurada del rol y el ámbito de aplicación para `displayLabel`/`insertionText` en formato `ROL-APLICACION` (p.ej. `ADMIN-TURNNO`). La lista legible original se conserva.
- La normalización de «qué roles tiene <correo> en REVANNCHA» extrae el correo completo (incluido `.com`) y `ApplicationQuery=REVANNCHA`; soporta también «en la aplicación REVANNCHA». Mantiene `ROLE_USER/RIGHT_TO_LEFT`, el sujeto correo y el filtro de aplicación en consulta. No se infiere entidad leyendo texto de respuesta.
- Archivos API modificados y SHA-256:
  - `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs` — `03B13B2FEC77D2389D3B587274C0A6FC9278CC4B9CF9817BA1EE3A16A5B136C7`
  - `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualPresentation.cs` — `D52B0802DE50E802960B5B99756E82AED08F2338D75E2A979E8C64B1803D240A`
  - `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualSelectablePresentation.cs` — `022516A73BF7A13AB4072283B11965A20193490C2B0DCDAD443A4B9E2EC94B8E`
  - `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\RagMarVirtualExplorerTests.cs` — `F9688171A0F46B7018CBBA102D821544DC2AC39EB1C09AEA82556F3AAE7AF491`
- Verificación: `dotnet run --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests' --no-restore -- --filter SPEC006` PASS 15/15; misma suite con `--filter SPEC005` PASS 43/43; `npm run test -- --watch=false` en `MarVirtualWeb/` PASS 14/14. Los resultados están en `evidence/T035-verification.txt`.
- Una corrida inicial de SPEC005 detectó truncamiento del sujeto en el punto de `.com`; corregida la frontera del parser y repetida la suite completa, 43/43 PASS. Una prueba SPEC006 inicial detectó regresión de etiquetas de aplicaciones homónimas; se restringió el display `ROL-APLICACION` a referencias ROLE y la corrida final pasó 15/15.
- Los tests API usan dobles sintéticos. No se consultó API/SQL DEV autenticada ni datos reales TURNNO/REVANNCHA; no se afirma que el catálogo real tenga resultados correctos. No se modificó Angular porque ya consume la etiqueta/inserción de referencia seleccionable.
- No se preparó ni desplegó paquete T035. La autorización de envío existente PO-006-DEV-003 es exclusivamente para el tar T034 SHA `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`. Cualquier envío T035 necesita autorización de su SHA exacto. `READY_FOR_QA=NO` para T035; Tester debe ejecutar CT-006-28..30 de manera independiente sobre un candidato actualizado. Consulta real sigue pendiente de identidad/canal y fixture/reset QA.
- Git API `NO_DISPONIBLE`; no se hizo commit/push. Build produjo advertencias existentes NU1902/NU1903 de ImageSharp 3.1.12 y advertencias de nulabilidad fuera de estos cambios; no se modificaron dependencias.

| Siguiente paso | Responsable | Estado / condición | Acción del Product Owner |
|---|---|---|---|
| Preparar candidato T035 y recalcular SHA | Development | No ejecutado; el usuario aprobó implementación local, no el nuevo paquete/despliegue | Autorizar `Enviar` sólo después de presentar SHA exacto/destino; `Preparar` requiere seguir el gate/runbook aplicable |
| Ejecutar CT-006-28..30 en candidato | Coordinator → Tester | Pendiente; debe recibir candidato vigente y registrar ejecución propia. CT de catálogo real necesita canal/fixture QA | Proveer identidad/canal y fixture/reset autorizados para integración real |

`READY_FOR_QA=NO`; no se declara T035 QA aceptado.

## Addendum DEV-006-022 — candidata API T035 preparada en DEV

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Autorización:** `PO-006-DEV-004`, preparar candidata en `mantarraya-dev` (`192.168.3.188`).

- Staging derivado del paquete T034 validado en `SPEC006-T034-PackageSource-20261202-1910`, en copia temporal nueva `SPEC006-T035-PackageSource-20261202-2020`. Se sustituyeron únicamente `RagMarVirtualController.cs`, `RagMarVirtualPresentation.cs` y `RagMarVirtualSelectablePresentation.cs` por las fuentes T035 verificadas en DEV-006-021. Los tres SHA coinciden exactamente con el reporte de implementación. Componentes no API conservados del staging previamente validado.
- `Mantarraya-Dev.ps1 -Accion Empacar`: PASS. Tar `C:\Users\vlady\AppData\Local\Temp\SPEC006-T035-API-20261202-2020.tar.gz`; SHA-256 `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`; 147 entradas. Inspección del archivo: cero rutas `.env`, `appsettings*.json`, llaves/certificados o `.user`; cero archivos de pruebas empaquetados.
- `Mantarraya-Dev.ps1 -Accion Preparar` PASS. La imagen `mantarraya-dev:rel-2ab53d2def08f35d891bc1ba8670e2a3be709bfe297d78802ec65cfb44b2e990` tiene manifest digest `sha256:e7335cc3199482251133c3342477bebd85bfc455393e907647f1dc482cbb9c8d` y config digest `sha256:08e825a0475332c2f424694fb370f732f06095928beb69146c8fb7898af1fb39`. La salida confirma `Imagen preparada, API sin cambios`. `Estado` posterior PASS: Swagger responde.
- El mismo `Preparar` sobre el mismo hash se ejecutó de nuevo para capturar el resultado completo; Docker informó las etapas en caché y reprodujo los mismos digests/tag. No se sustituyó ni reinició la API activa.
- Build reportó advertencias NU1902/NU1903 existentes para SixLabors.ImageSharp 3.1.12; no se modificaron dependencias.
- `Enviar` NO ejecutado. La instrucción general de proceder a despliegue quedó registrada; en cumplimiento del handoff aprobado, se solicita confirmación final vinculada al SHA exacto antes de cambiar servicio activo. No SQL, migraciones, `.env.dev`, Azure, producción, commit ni push.

| Siguiente paso | Responsable | Estado / condición | Acción del Product Owner |
|---|---|---|---|
| Activar la candidata preparada | PO aprueba hash; Development ejecuta `Enviar` | Candidata exacta lista; API activa sigue en la versión anterior. Se requiere confirmar SHA `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990` para `mantarraya-dev` en `192.168.3.188`; runbook conserva imagen previa, valida Swagger y revierte si falla. | Confirmar `Enviar` de ese SHA/destino exacto. |
| Retestar independiente y consulta catálogo real | Coordinator → Tester | Después de activar el paquete; CT-006-28..30 y consulta real aún sin probar. La parte real depende de identidad/canal y fixture/reset QA. | Proveer canal/identidad y fixture/reset autorizados para datos reales, si aplica. |

`READY_FOR_QA=NO`; la candidata no es la API activa y el despliegue no se afirma.

## Addendum DEV-006-023 — T035 enviado a Mantarraya DEV

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Autorización:** `PO-006-DEV-005`, SHA exacto T035 a `mantarraya-dev` (`192.168.3.188`).

- SHA-256 revalidado antes de envío y después de despliegue: `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`.
- `Mantarraya-Dev.ps1 -Accion Enviar`: PASS, salida “Despliegue DEV validado por Swagger”. Tag `rel-2ab53d2def08f35d891bc1ba8670e2a3be709bfe297d78802ec65cfb44b2e990`; manifest digest posterior al envío `sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256`; config digest `sha256:08e825a0475332c2f424694fb370f732f06095928beb69146c8fb7898af1fb39`.
- La primera solicitud curl dentro del reinicio devolvió `Empty reply`; el runbook reintentó y reportó despliegue validado. `Mantarraya-Dev.ps1 -Accion Estado` posterior: PASS, Swagger responde. Comprobación independiente RAG Swagger en `127.0.0.1:15009`: HTTP 200, versión v1, campos `selectionVersion`, `selectableContent`, `displayLabel` e `insertionText` presentes. Rollback no requerido.
- La invocación externa que agrupó Enviar+Estado detuvo la llamada adicional por el código transitorio de curl, pese al mensaje PASS del runbook; Estado se ejecutó por separado y pasó. El resultado final del runbook y la comprobación independiente coinciden.
- Evidencia compacta: `evidence/T035-deploy.txt`. Build/Preparar tuvo avisos NU1902/NU1903 de ImageSharp preexistentes; no se alteraron dependencias.
- El deploy no demuestra que el catálogo real de roles devuelva los datos esperados. No se hizo consulta autenticada ni se usó fixture/cuenta QA. No SQL/migraciones, `.env.dev`, Azure, producción, commit/push.

| Siguiente paso | Responsable | Estado / condición | Acción del Product Owner |
|---|---|---|---|
| Retest independiente del candidato y CT-006-28..30 | Coordinator → Tester | Pendiente; API T035 activa. QA sintético separado de Development; integración con catálogo real requiere identidad/canal y fixture/reset autorizados | Ninguna para el retest sintético; habilitar cuenta/canal y fixture/reset para consulta real si se solicita |

`READY_FOR_QA=NO` hasta que Tester ejecute su propio preflight/arranque para el candidato de retest T035. `QA_PASSED=NO`; no cierre.

## Addendum DEV-006-024 — corrección Angular para etiquetas ROLE por aplicación

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Asignación:** `COORD-006-029`; criterio FR-027/CT-28/30 T035.

- El retest Tester descubrió que `normalizeReference` descartaba cualquier referencia estructurada si `fragment.text !== displayLabel`. Esto era incompatible con el contrato T035: conservar “ADMIN · Descripción: Administrador TURNNO” en el mensaje mientras la ficha/insert usa `ADMIN-TURNNO`. Development corrigió el normalizador: mantiene validación allowlist de tipo, UUID, label e insertion no vacíos y dentro de límites; normaliza/renderiza el fragmento sin exigir que el texto legible iguale el label de caja. No se cambió HTML/CSS, plantilla, tokens o visuales.
- El harness/runner ahora usa respuesta ROLE sintética con texto visible original y `displayLabel`/`insertionText` `ADMIN-TURNNO`, más un rol homónimo en REVANNCHA con UUID diferente. Aserciones verifican omisión de `Estado de los resultados`, asociación estructurada ROLE, mensaje conservado, seis otras cajas intactas, reemplazo de Roles, inserción al borrador y cero requests adicionales.
- Dos corridas de smoke se conservaron como fallos diagnósticos: primero la referencia no renderizó como seleccionable por el equality guard; luego el encabezado fixture `ROLE_USER` no formaba parte de la presentation consumida por Angular. Se corrigió el normalizador y se movió usuario/aplicación al heading sintético; la tercera corrida final pasó.
- Archivos finales y SHA-256:
  - `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` — `577FF71FA16E17189BFE6EA26397CDF5192B6643BB4B226AFD42A7EAC76033C6`
  - `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` — `1C43AFE1744E34C57CADA77F180AA34BE3D5AF1D3A4E45F457C6EEB36AB6ADD0`
  - `MarVirtualWeb/src/test-harness/spec006/main.ts` — `C6D31D201B8D9CEC07F446B24A50DBFCDA0B5912BC3CCEE939A6A61609E25D42`
  - `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs` — `0C8A13C05ADFE0DF7848380947C6CC1901CD48AF6A9F6179EC96CE7CDD861B2C`
- **Verificación Development:** `npm run test -- --watch=false`: PASS, 14/14; evidencia `evidence/T035-angular-unit.txt`. Candidate `spec006-angular-20261202-202523`, URL `http://127.0.0.1:4306/administracion-accesos`, manifest SHA-256 `1BB168A7830F7B813CA54E8442C91D577697F8700EF0435C0C1A89551222CA45`; smoke Functional 19/19 PASS, evidencia `evidence/suite-Functional-20261202-202523/Functional-evidence.json`. Development Preflight 3/3 PASS en ese manifest, evidencia `evidence/retest-Preflight-20261202-202609/Preflight-evidence.json`.
- Los datos de la nueva ruta son sintéticos. No se consultó RAG como usuario autenticado ni catálogo real; HTTP Swagger sólo verifica versión/contrato. API T035 ya activa con tar SHA `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`; esta corrección Angular es local y no se desplegó en un servicio web.

| Siguiente paso | Responsable | Estado / condición | Acción |
|---|---|---|---|
| Tester repite por su cuenta Preflight y Functional 19/19 en manifest `1BB168...CA45`; revisa CT-28 y CT-30 | Coordinator → Tester | Development smoke/preflight PASS; el candidate incorpora el fixture y fix de label. El harness sigue simulado, no acredita API real. | Tester ejecuta con perfil propio, sin Google ni sesión PO, y emite dictamen separado. |
| CT-29 sobre consulta real de usuario/aplicación | QA proveedor / Coordinator / Tester | BLOCKED hasta identidad/canal y fixture-reset autenticados autorizados | Proveer el canal y fixture; no usar datos reales personales. |

`READY_FOR_QA=NO` hasta el retest independiente de arranque del candidato exacto y acuse Tester. `QA_PASSED=NO`.

## Addendum DEV-006-025 — corrección de defectos de selección y consultas T036

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Asignación:** T036, conforme a `CURRENT_TASK.md`. Sin cambio visual.

- **API:** `TryResolveApplicationUserListingQuestion` fija “Tráeme todos los usuarios de HINEBA” como `APPLICATION_USER/LEFT_TO_RIGHT`, `ApplicationQuery=HINEBA`, listado amplio; ya no se delega al clasificador que respondía con aplicaciones. `TryResolveRoleCatalogQuestion` reconoce “qué roles tiene TURNNO” como `ROLE_DESCRIPTION/LEFT_TO_RIGHT` filtrado por TURNNO. En `ROLE_USER/RIGHT_TO_LEFT`, el encabezado USER agrupador es texto informativo, mientras los roles conservan referencias seleccionables.
- **Angular:** la normalización de referencias USER ahora extrae el correo aun si la etiqueta de origen además contiene username y ámbito de aplicación. Sólo la ficha/inserción de memoria usa el correo; el mensaje original, tipo e ID quedan intactos. Fixture sintético y smoke usan `user.qa@example.test (qauser) · REVANNCHA`.
- **Verificación API:** `dotnet run --no-restore --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC006` — PASS 17/17; `--filter SPEC005` — PASS 43/43; `--filter SPEC004` — PASS 7/7. Evidencia `evidence/T036-api-focused-tests.txt`. Compilación completada. Corrida amplia del ejecutable produjo 16 fallos de pruebas fuera de alcance por rutas de specs/repositorios no existentes en el checkout `D:\Proyectos`; las suites focalizadas SPEC006/005/004 pasaron.
- **Verificación Angular:** `npm run test -- --watch=false` — PASS 15/15; `node scripts/spec006-clipboard-smoke.mjs` en Edge 158.0.4370.45 — PASS 19/19, Google Fonts bloqueado; evidencia `evidence/T036-angular-smoke.json`. Se agregó espera de disponibilidad del control sintético después de recarga. Candidato All exacto `spec006-angular-20261202-205235`, ruta `evidence/suite-All-20261202-205235/candidate.json`, SHA manifiesto `B92F2D1DD9E530FE145C463099DF1F4B4F15D57445E360E308F5397E7678EAA0`; suite All PASS 20 checks, evidencia junto al candidato.
- **Fuente/API activa previa:** `Traer` del peer `192.168.3.188` PASS. El controller local coincidió con la referencia activa antes de editar (SHA previo `03B13B2FEC77D2389D3B587274C0A6FC9278CC4B9CF9817BA1EE3A16A5B136C7`). Git `status` de `D:\Proyectos\API_dev` no fue accesible desde el entorno; se registra `NO_DISPONIBLE`, sin inicializar repositorio ni afirmar limpieza.
- **Paquete/Preparar:** primer intento rechazado por contener perfiles de publicación con espacios, sin activar imagen. Se excluyeron `Properties/PublishProfiles` y `Properties/ServiceDependencies`; el paquete revisado tiene 147 rutas permitidas y sin archivos de configuración/secretos excluidos. SHA-256 exacto `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B`, archivo `evidence/SPEC006-T036-20261202-r1.tar.gz`. `Preparar` en `192.168.3.188` PASS: tag `rel-302226fd04a495f97ae9e6fc5459c1012417acb68ebec6c48e8a648c40e4646b`, manifest `sha256:fad06c9374208fa5925e52904d1701fb11e46f24ad2e6810f851bcb59d2cc810`. Se mantuvo intacta la imagen activa. Warnings NU1902/NU1903 de ImageSharp preexistentes; no se cambiaron dependencias.
- **Límites/gates:** no se ejecutó `Enviar`; exige aprobación PO de este SHA exacto. No hubo SQL/SP, cambios de permisos, Foundry al seleccionar ni datos personales reales. Smoke/tests son sintéticos y no prueban aún catálogo autenticado real. Tester independiente pendiente sobre candidato T036; no `QA_PASSED`, `READY_FOR_QA` ni cierre.
- **Hashes de fuentes principales:** Angular `access-admin-page.ts` `05980D840B9BDEE21A372B229336AF37285AE2654B071B7190E691A5AACD5171`; API `RagMarVirtualController.cs` `CDA16A952E7FFF1AA627E4C45795162D713DF6CF536E655AC6B2CB2092937072`; API `RagMarVirtualSelectablePresentation.cs` `5678B87B23F81C3111CDB84381D8A9845BA10E93EEAAA64F6DC3887DBBF4CEED`.

**Handoff Development → Coordinator:** T036 implementado localmente y candidato/package preparados; siguiente paso es acuse Preflight y retest independiente de Tester. Activación DEV permanece pendiente de la aprobación del SHA exacto anterior.

## Addendum DEV-006-026 — prueba Angular para CT-006-34

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Asignación:** COORD-006-033; sólo prueba unitaria, sin cambio de HTML/CSS ni código runtime.

- Se agregó un escenario Angular estructurado `ROLE_USER/RIGHT_TO_LEFT`: encabeza un USER informativo sin referencia y ofrece un ROLE seleccionable. Parte con un USER preseleccionado; click del encabezado no cambia Usuarios, click del rol actualiza sólo Roles y no invoca `sendMessage`.
- `npm run test -- --watch=false`: PASS 16/16; evidencia `evidence/T036-angular-unit-retest.txt`; SHA de `access-admin-page.spec.ts`: `5FF3E15C5199AD426229F6064A54CFE1117D12BDD1521CC18A4549E728534A77`.
- Smoke de Development actualizado: PASS 19/19; evidencia `evidence/T036-angular-smoke-retest.json`, Edge 158.0.4370.45, Google Fonts bloqueado, perfil propio.
- Candidato final regenerado: `spec006-angular-20261202-210214`; CandidatePath `evidence/suite-All-20261202-210214/candidate.json`; manifest SHA-256 `F9D22E44A3DA7138B695CC8498D2FBCBF94573E2E3960A8A616A67475C9F3B8B`. `Invoke-Spec006ClipboardSuite.ps1 -Mode All`: PASS 20 checks; evidencia `evidence/suite-All-20261202-210214/All-evidence.json`.
- El paquete API no cambió: SHA-256 `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B`, `Preparar` PASS; `Enviar` pendiente de aprobación de ese hash. No hay build/deploy Angular a servicio web.

**Handoff Development → Coordinator:** CT-34 ahora tiene cobertura Angular unitaria y el candidato está actualizado. Siguiente: Tester repite Preflight/Functional en el nuevo manifest y ejecuta Angular unitarios por su cuenta. No se presume QA PASS a partir de Development.
## Despliegue API DEV T036 — DEV-006-027

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Autorización PO del paquete SHA exacto registrada en el chat.

- Ejecutado `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.188` antes de enviar: PASS, Swagger responde.
- Ejecutado `Mantarraya-Dev.ps1 -Accion Enviar -Paquete 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\SPEC006-T036-20261202-r1.tar.gz' -MacIP 192.168.3.188`: PASS; el runbook respondió `Despliegue DEV validado por Swagger` para el tag `rel-302226fd04a495f97ae9e6fc5459c1012417acb68ebec6c48e8a648c40e4646b`. El paquete SHA-256 es `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B`. La primera lectura durante el reinicio devolvió `Empty reply`; el runbook reintentó y validó Swagger. No se requirió rollback.
- Posverificación independiente: `Mantarraya-Dev.ps1 -Accion Estado` PASS; `GET http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` HTTP 200, Swagger v1; están presentes los campos `selectionVersion`, `selectableContent`, `displayLabel` e `insertionText`.
- Evidencia: `evidence/T036-api-deploy.txt` y transcript de consola del runbook en la ejecución. Ninguna consulta de catálogo real fue enviada; CT-29 sigue bloqueado por falta de identidad/canal/fixture-reset QA autorizados. La comprobación Swagger no se registra como QA funcional.
- No hubo SQL/SP, permisos, producción, cambio de infraestructura, commit ni push.

**Handoff Development → Coordinator:** paquete T036 enviado bajo aprobación PO exacta y DEV validado por Swagger. Los resultados sintéticos Tester permanecen vigentes; el Coordinator conserva CT-29 BLOCKED y no declara QA_PASSED ni cierre.

## Addendum DEV-006-029 — T038–T040: catálogos y consultas exactas de roles

**Fecha/zona:** 2026-12-02T22:23-06:00 · America/Mexico_City. **Handoff:** Development → Coordinator, mismo chat. Código y pruebas técnicas locales completos; despliegue y QA independiente pendientes.

- **T038:** se añade un resolver determinista previo al clasificador para los listados genéricos de compañías, aplicaciones, pantallas, roles, usuarios y dispositivos. Devuelve la relación/dirección del tipo pedido, sin filtros. Las consultas específicas con compañía/aplicación se mantienen en sus resolvers previos. Las cajas de Angular no cambian y no se llenan al consultar.
- **T039:** “usuarios con el rol” usa `ROLE_USER/LEFT_TO_RIGHT`, conserva rol y aplicación como filtros independientes; reconoce etiqueta estructurada `ROL-APLICACION` (`FARO_ADMIN-ELFARO`) y aplicación textual (`FARO_ADMIN de HINEBA`). El filtro explícito prevalece y una petición sin asignación devuelve la respuesta vacía. El normalizador legacy distingue ese intent de “qué roles tiene un usuario”.
- **T040:** variantes “dame los roles de”, “roles de” y “dime los roles de <correo>” resuelven `ROLE_USER/RIGHT_TO_LEFT` con el correo exacto, permiten agrupación por aplicación y conservan filtro cuando la pregunta lo expresa.
- **Fuente activa previa:** `Traer` creó comparación `D:\Proyectos\API_dev\comparaciones\20261202-220540\`; tar Mac SHA-256 `86ACF37359AAF67A055CEA43F7A9203A232109AC1BF90A980C3FBF0CC4972737`. `Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs` coincidía con Mac antes del cambio (SHA `D0046FF5363510E2E24E28F6A29884980C1F8556D236C8C3C521A0606D0BCEE6`); `Utilerias` 6/6 y `Hineba.AlphaInventory` 2/2 idénticos. Auth difería sólo por 13 archivos de configuración/publicación locales, preservados y no usados como referencia. Git API_dev `NO_DISPONIBLE`.
- **Archivos modificados en API_dev:** `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`, SHA actual `421A4418B9FB5BA14D418B542A9B4A6945CD231227ABC9B2CB31A3F1FCAD0865`; `Mantarraya.Auth.Api.Tests/Spec006SelectablePresentationTests.cs`, SHA `302C8C8E3E1FBDA81002B939B30DC638BE65DA8D47B701428965700B7FB4D677`. No cambios en Angular, contratos externos, permisos o SQL/SP.
- **Verificación técnica:** `dotnet run --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --filter SPEC006` — **23/23 PASS**; `dotnet run --no-build --no-restore --project ... -- --filter SPEC005` — **43/43 PASS**; `dotnet run --no-build --no-restore --project ... -- --filter SPEC004` — **7/7 PASS**. Evidencia `evidence/T038-T040-api-suite-final-23.txt`, `T038-T040-SPEC005-regression-verified.txt`, `T038-T040-SPEC004-regression-verified.txt`. La primera corrida de SPEC005 detectó que el guard interfería con una intención legacy de dirección ausente; se corrigió y la suite final pasó. Build/test aún advierte vulnerabilidades conocidas NU1902/NU1903 de `SixLabors.ImageSharp` preexistente; no son parte de este delta.
- **Paquete exacto saneado:** `evidence/SPEC006-T038-T040-20261202-sanitized.tar.gz`, SHA-256 `A197363F3EADE82731505E9627184A3ABC38A3414C416C754E953A954B5B7896`, 156 entradas, 167779 bytes. Mapeo Docker validado y se excluyeron perfiles de publicación, `appsettings`, `.env` y certificados. Un tar inicial con perfiles sin credenciales se descartó y no está en el handoff.
- **Límite:** No se ejecutó `Preparar` ni `Enviar`, no cambió la imagen activa. La autorización `PO-006-DEV-006` cubre sólo el paquete T037 SHA `C2BB...EC28`; T037 sigue desplegado en `mantarraya-dev` `.188`. Esta candidata T038–T040 requiere aprobación PO de paquete/destino exactos antes de promocionar.
- **Estado:** Desarrollo local PASS. Tester no ha probado esta candidata ni Angular→API DEV; no `READY_FOR_QA`, no `IN_QA`, no `QA_PASSED`, no cierre. Sin consulta de catálogo real.

## Addendum DEV-006-030 — regresión de contexto y candidata saneada r4

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Handoff:** Development → Coordinator, mismo chat. Corrección dentro del delta T038–T040; sin cambio visual, contrato, permisos ni SQL.

- La corrida inicial LocalDB `chat68-localdb-spec005-current-source-20261202-retry2.txt` quedó **39/40**: `Roles` entraba al resolver genérico antes de procesar contexto. Se corrigió la prioridad del follow-up, conservando primero resolvers específicos, luego `TryFollowUp`, y después catálogo genérico.
- **Retest final Development:** SPEC006 23/23, LocalDB sintética desechable 40/40, regresiones SPEC005 43/43 y SPEC004 7/7. Evidencias: `T038-T040-followup-fix-SPEC006.txt`, `T038-T040-followup-fix-localdb.txt`, `T038-T040-followup-fix-SPEC005.txt`, `T038-T040-followup-fix-SPEC004.txt`. No se ejecutó SQL DEV ni datos reales.
- **Fuente final:** controller SHA-256 `1A197B83C4DD8512AE7749A7B1E10DC3798DC00DD5B72643D06B6E9302204DE5`. La regresión añadida está en `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Spec005LocalChatTests.cs`; no se incluye el proyecto de pruebas en el paquete de API.
- **Paquete r4:** `evidence/SPEC006-T038-T040-20261202-r4.tar.gz`, SHA-256 `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864`; 145 entradas/165083 bytes; inspección de rutas no permitidas: 0. Mapeo desde staging r4 conserva Auth/Utilerias/AlphaInventory; `Properties`, configuraciones locales, bin/obj no entran en el tar.
- **Operación DEV:** paquete creado y saneado; sin `Preparar` ni `Enviar`; aprobación previa cubría T037, no el hash r4. La prueba del puerto `127.0.0.1:11433` falló, bloqueando integración SQL QA. Swagger por sí solo no se usó para afirmar flujo funcional.
- **Cobertura del adjunto Chat68:** Development y Coordinator registraron la matriz `evidence/CHAT68_MATRIX_20261202.md`. No se afirma que los 68 prompts hayan pasado. C requiere túnel/cuenta/fixture QA.
- **Advertencias:** build/API conserva avisos preexistentes NU1902/NU1903 ImageSharp y nullability; sin cambios de dependencias. Sin commit/push.

**Handoff Development → Coordinator:** fuente/retest técnico completos para la corrección contextual; retest Tester B 22/22 independiente; envío r4 espera autorización exacta; integración C y parte de Chat68 siguen bloqueadas/parciales.

## Addendum DEV-006-031 — T041 follow-up “Todas” y contexto expirado

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Handoff:** Development → Coordinator; corrección local autorizada Q-016/T041.

- **Causa:** el follow-up “Todas” no se transformaba en intención de consulta con el contexto existente; al no resolverla, quedaba en fallback. Un seguimiento corto con contexto vencido podía interpretarse como un catálogo global.
- **Cambio API:** `TryFollowUp` reconoce “todo/toda/todos/todas” y conserva relación, dirección, filtros y autorización de la conversación vigente. Sin conversación/contexto, resuelve a aclaración de relación. Si el historial de esa conversación existe pero ya no hay contexto, la API responde que el contexto caducó y pide volver a seleccionar/escribir la consulta completa; no recupera filtros ni resultados del historial. No cambia SQL/SP, historial, permisos, Angular ni Foundry al continuar.
- **SDD activo:** SPEC006 Q-016, FR-036, SC-020, Plan incremental, T041, CT-49/50; sin reabrir SPEC005 ni modificar su histórico.
- **Build Development:** `dotnet build --no-restore Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` — PASS, 0 errores, 61 avisos preexistentes; salida `evidence/DEV-T041-build.txt`.
- **Pruebas Development:** LocalDB efímera 41/41 PASS (antes se conservaron falla del assert inicial y salida diagnóstica); SPEC006 23/23, SPEC005 43/43, SPEC004 7/7 PASS. Logs finales `T041-final-LocalDB.txt`, `T041-escalated-SPEC006.txt`, `T041-escalated-SPEC005.txt`, `T041-escalated-SPEC004.txt`.
- **Fuente final:** `RagMarVirtualController.cs` SHA-256 `22F6E9AE2CE53BC622E36330E5707D2C2D60996DA7F4EB4BC69190CEC6D82A4A`; test LocalDB `Spec005LocalChatTests.cs` contiene `SPEC006 T041 Todas conserva filtros vigentes y contexto vencido pide nueva selección`.
- **Candidato API saneado r5:** `evidence/SPEC006-T038-T041-20261202-r5.tar.gz`; SHA-256 `1711DA954B2CED886C263735168E82C3792B39E055BE7314F7A83EB75A964AF4`; 145 entradas/165476 bytes; cero rutas de publicación/configuración/secretos/bin/obj. Se conserva el mapeo Auth/Utilerias/AlphaInventory. No se ejecutó Preparar ni Enviar; el r4 quedó supersedido por T041.
- **Límite:** TCP `127.0.0.1:11433` sigue sin conexión; no se verificó integración QA/DEV. No datos reales, SQL DEV/SP, cuenta real, permisos, producción, commit o push. La aprobación general de despliegue no sustituye el gate de SHA exacto del adjunto.

**Handoff Development → Coordinator:** T041 corregido, compilado y con pruebas locales PASS; candidato r5 saneado espera autorización por SHA; C permanece bloqueada.

## Addendum DEV-006-032 — hardening de aclaración T041 y paquete r6

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Handoff:** Development → Coordinator; misma tarea T041/Q-016.

- Al probar “Todas” sin contexto, se añadió una protección adicional: responder sólo “Roles” a la aclaración de relación no dispara una búsqueda global ni la relación ROLE_USER incompleta; conserva la aclaración hasta recibir una relación explícita. El caso se incorporó a la regresión LocalDB; no se amplía el catálogo consultado ni se cambia el historial.
- **Build final:** `dotnet build --no-restore Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj` — PASS, 0 errores/61 avisos preexistentes. Evidencia `DEV-T041-build.txt` (build final Developer previo al empaquetado; Tester volvió a construir por su cuenta).
- **Regresiones finales Development:** LocalDB 41/41; SPEC006 23/23; SPEC005 43/43; SPEC004 7/7. Logs finales r2: `T041-final-LocalDB-r2.txt`, `T041-final-r2-SPEC006.txt`, `T041-final-r2-SPEC005.txt`, `T041-final-r2-SPEC004.txt`. El primer fallo de aserción anterior queda conservado; correspondía a que el test esperaba el Code oculto en lugar del nombre visible de la app sintética, se ajustó al Name del fixture, no al comportamiento requerido.
- **Fuente final:** controller SHA-256 `EC93A4716A604A34CFACC10E8D4DF012C38B34874F799B458CFA187584C5F9D0`.
- **Paquete final saneado r6:** `evidence/SPEC006-T038-T041-20261202-r6.tar.gz`, SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`; 145 entradas/165540 bytes; 0 rutas prohibidas. El r5 queda supersedido y no se preparó/desplegó.
- **Estado DEV:** sin Preparar/Enviar por gate de SHA exacto; T037 continúa activo. Capa C sigue BLOCKED: puerto SQL 11433, cuenta/canal y fixture QA ausentes. La verificación sintética no demuestra catálogo integrado.

**Handoff Development → Coordinator:** T041 final corregido/verificado; paquete r6 exacto listo para autorización, sin operaciones DEV.

## Addendum DEV-006-033 — corrección del Badge nativo Q-003

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Handoff:** Development → Coordinator; T023/CT-006-23, corrección local acotada.

- **Hallazgo recibido:** QA TEST-006-017 midió `padding: 3.675px 6.825px` y Bootstrap `vertical-align: baseline` frente a PreClinic Angular `_badge.scss` (`padding: 0.25rem 0.45rem`, `vertical-align: middle`).
- **Corrección:** en `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss`, el Badge `badge bg-secondary` de las tarjetas ahora recibe explícitamente los dos valores originales de PreClinic. No cambié color, familia, tamaño, peso, radius, composición o interacción.
- **Instrumentación:** `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs` registra `verticalAlign` en `computed-styles.json`, además de las propiedades existentes; no altera el producto.
- **Build/smoke Development:** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode All` — build `spec006-harness` PASS y 22/22 checks PASS, Edge 158.0.4370.45, sin Google Fonts, fixture sintético. Log `evidence/DEV-Chat68-Badge-All-20261203.txt`.
- **Computed post-fix:** color fondo `rgb(0,211,199)`, texto blanco, 10.5 px/700/línea 10.5, radio 4.8 px, padding `4px 7.2px`, vertical-align `middle`, alto 18.5 px. Inter sigue sin render local: CDP lista Arial porque la plantilla sólo declara Inter por Google y no existe archivo Inter local revisado.
- **Candidato Angular para retest Tester:** `spec006-angular-20261202-234318`, `evidence/suite-All-20261202-234318/candidate.json`, manifest SHA-256 `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A`; URL loopback `http://127.0.0.1:4306/administracion-accesos`. Evidencia: `suite-All-20261202-234318/{All-evidence.json,cases.csv,visuals/}`. No representa API/DEV.
- **Hashes fuente:** SCSS `1E6333D30F621A4CA3B59787EFE23B97F9431CD778E564099CC370C719D3DEAE`; script humo `CD9DC0D164679A9863461BE5097FCF68329BC8384415C856F208C7EF787A869C`.
- **Límites:** fuente Inter renderizada, estados/foco de CT-23 y capa C siguen sin demostrar. Ningún acceso personal/Google, SQL/DEV, secreto, cambio de producción, commit o push. `READY_FOR_QA=NO` para integración; espera retest Tester focalizado del candidato citado.

**Handoff Development → Coordinator:** badge local corregido, build/smoke sintético PASS, candidato exacto de Angular listo para retest independiente; se solicita asignación Tester CT-006-23. Capa C permanece bloqueada.

## Addendum DEV-006-034 — preparar y desplegar r6 a DEV

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Coordinator → Development → Coordinator.

- **Autorización:** el PO aprobó «Adelante» sobre el SHA exacto mostrado en el hilo y registrado en `AUTHORIZATIONS.md`; destino único `mantarraya-dev` en `192.168.3.188`.
- **Integridad:** antes de `Preparar` y `Enviar`, `Get-FileHash` verificó el tar `evidence/SPEC006-T038-T041-20261202-r6.tar.gz`: `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`.
- **Preparar:** `Mantarraya-Dev.ps1 -Accion Preparar -Paquete <r6> -MacIP 192.168.3.188` — exit 0; compiló la candidata/tag `mantarraya-dev:rel-7c8c67ad5c74ea7a8bf05d6db40cbcf048ed203a10ff4881845e85f7f73d8b65`. Salida `evidence/DEV-r6-Preparar-20261203.txt`.
- **Enviar:** mismo archivo y hash exacto, mismo script `-Accion Enviar` — exit 0; reemplazó el servicio `mantarraya-dev`, esperó Swagger y reportó `Despliegue DEV validado por Swagger` para el release SHA indicado. Digest de manifest Docker reportado por el build de Enviar: `sha256:b63fa74939011aa8c529aa9cb93cd8b08719d32653ec5c4595006cac972f0441`. Salida íntegra sin secretos `evidence/DEV-r6-Enviar-20261203.txt`. El runbook conserva la imagen anterior y hace rollback automático ante fallo; no se activó rollback.
- **Estado/contrato:** `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.188` — Swagger responde. GET `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` devolvió HTTP 200, `RAG-MarVirtual v1`, incluye `/api/RAG-MarVirtual/chat` (POST). Build mostró avisos existentes de ImageSharp/nullability; compilación exitosa.
- **Alcance:** despliegue API a DEV solamente. Sin migración ni consulta SQL, sin cambio `.env.dev`, Azure, permisos o producción; sin cuenta/sesión personal, token, secreto, commit ni push.
- **Handoff Development → Coordinator:** imagen r6 activa y Swagger sano. Esto satisface el despliegue, no la QA funcional autenticada Chat68; ver TEST-006-019.

## Addendum DEV-006-035 — estado de preflight post r6

**Fecha/zona:** 2026-12-03 · America/Mexico_City. Tras el deploy r6 se revalidó el túnel: SSH/Swagger API y TCP `127.0.0.1:11433` disponibles. El puerto SQL abierto sólo confirma TCP; Development no autenticó ni consultó SQL. El preflight autenticado requerido por WORKFLOW no se puede ejecutar de forma segura ahora: SSMS permanece abierto y `Get-Secret` no existe en este entorno. No se cerró la sesión de SSMS ni se buscó/expuso credencial. Angular `127.0.0.1:4200` también está cerrado. Evidencia de metadata únicamente: `evidence/DEV-r6-preflight-safe-checks-20261203.txt`.

**Desbloqueo mínimo:** usuario/proveedor cierra SSMS; administrador habilita el almacén de secretos autorizado sin revelar el secreto al chat/repo; Development ejecuta el preflight exacto de `handoffs/WORKFLOW.md` y registra sólo DatabaseName/UserName. Para CT-27, administrador/proveedor QA también entrega listener Angular/proxy `4200`, identidad QA por canal autorizado y fixture sintético reiniciable. Sin SQL query, cambio de esquema, producción o sesión personal.

## Addendum DEV-006-036 — recorrido sintético de consultas Chat68 T042

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Coordinator → Development → Coordinator. **Alcance:** corrección de las tres consultas fallidas reportadas en Chat68, sin ampliar entidades, permisos ni SQL.

- **Base activa:** Development ejecutó `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.188 -Paquete evidence/api-current-before-T042-20261203.tar.gz`. Archivo SHA-256 `8D8EBDBBCB00FE9FB39D0B3B011AD3681BEDE670C0DD15B3A79C461CD1DA4864`. El controlador extraído del paquete activo r6 tiene SHA-256 `EC93A4716A604A34CFACC10E8D4DF012C38B34874F799B458CFA187584C5F9D0`, igual al deploy r6. Comparación de 122 archivos `.cs` del API contra staging r6: una diferencia, `Controllers/Rag/RagMarVirtualController.cs`.
- **Causa reproducida:** una búsqueda por frase contigua `Carlos Delgado` no encuentra `Carlos Santiago Delgado` con el patrón SQL `LIKE '%Carlos Delgado%'`. El resolver sintáctico, por sí solo, no había cubierto el recorrido hasta los resultados; la primera LocalDB nueva hizo visible la falla y conservó el log diagnóstico `evidence/DEV-T042-diagnostic-20261203.md`.
- **Corrección:** el controlador conserva el intento exacto. Sólo para búsqueda por nombre en `APPLICATION_USER/RIGHT_TO_LEFT`, si el intento exacto queda sin filas y hay de 2 a 5 tokens alfabéticos, reintenta cada token por separado y cruza identidades de usuario estructuradas. Mantiene el filtro de aplicación cuando existe. No cambia `Chat_ExploreAccess`, esquemas/SP, contratos, Foundry, permisos ni UI. El selector de aplicación y las respuestas previas permanecen intactas.
- **Pruebas de recorrido:** `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` — **45/45 PASS**, LocalDB aleatoria temporal y sintética. Casos nuevos: frase HINEBA devuelve dos cuentas esperadas, Carlos Delgado resuelve a Carlos Santiago Delgado conservando aplicación, y correo exacto `vladyhm@gmail.com` devuelve sólo el rol sintético de REVANNCHA. Evidencia `evidence/DEV-T042-LocalDB-20261203.txt`.
- **Regresiones:** filtro SPEC006 — **23/23 PASS** (`evidence/DEV-T042-SPEC006-20261203.txt`); autorización y fault harness SPEC004 — **7/7 PASS** (`evidence/DEV-T042-SPEC004-20261203.txt`). Build `dotnet build --no-restore ...Mantarraya.Auth.Api.Tests.csproj` — **0 errores**, 6 avisos NU1902/NU1903 preexistentes de ImageSharp; evidencia `evidence/DEV-T042-build-20261203.txt`.
- **Candidato saneado:** `evidence/SPEC006-T042-20261203-r1.tar.gz`, SHA-256 `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`, 166162 bytes/145 entradas. Se creó con la acción local `Empacar` de `Mantarraya-Dev.ps1`, partiendo del artefacto r6 activo y sustituyendo sólo el controlador. Verificación contra fuente: SHA de controller dentro del tar coincide con `8B5D1FB23093CE2B37DA1BF1FB81CE00FCBFEC490A2A788A4F27FE837CB5853B`. Inspección: 0 rutas `bin/obj/.git/.vs/.secrets`, appsettings, `.env`, llaves o certificados.
- **Gate:** paquete sólo preparado localmente; `Preparar` y `Enviar` no se ejecutaron. La autorización anterior de SHA no cubre este paquete nuevo. Solicitar al PO aprobación del SHA exacto antes de envío. La suite amplia API conserva 16 pruebas de otros SPEC bloqueadas por rutas/repositorios ausentes, documentadas en `TEST_REPORT.md`; son externas a estos casos y no se declaran PASS.
- **Límites:** no se usaron sesiones/cuentas personales, no se consultó DEV/SQL real, no hubo migraciones, cambios de permisos, producción, secretos, commit ni push. La capa integrada de los casos Chat68 y la suite Angular de usuario siguen pendientes de Tester contra el candidato desplegado y un fixture/identidad QA sintéticos autorizados.

**Fuente final:** controller `8B5D1FB23093CE2B37DA1BF1FB81CE00FCBFEC490A2A788A4F27FE837CB5853B`; tests LocalDB `F903258B0D907EB4C04A102347CCD4FEFC5F4D181E8B1B749880EC62607D1C91`.

**Handoff Development → Coordinator:** la corrección de código y pruebas sintéticas está lista en r1. Espera autorización del SHA exacto para `Preparar`/`Enviar`; Tester no inicia QA integrado hasta contar con la versión desplegada, identidad QA y fixture reiniciable.

## Addendum DEV-006-037 — despliegue autorizado T042 a DEV

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Development → Coordinator.

- El PO autorizó el paquete T042 por su SHA exacto. El primer intento local de `Preparar` fue rechazado antes de SSH por el permiso de red del entorno; el reintento autorizado por el entorno completó `Preparar` y `Enviar` contra `mantarraya-dev` en `192.168.3.188`.
- SHA recalculado antes de ambas acciones: `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`, idéntico al aprobado. Imagen: `mantarraya-dev:rel-22e06ab878c618d7227b20da46ae3e2815a278373052baa3cee9ee3f949cc640`; manifest de Enviar `sha256:a8150bc64e05ec94da92706af7c1c38d52a443c17b5682dd8f728581f86832df`. Preparar/Enviar terminaron con exit 0; no hubo rollback.
- Swagger verificado independientemente después del despliegue: GET `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` HTTP 200, `RAG-MarVirtual v1`, ruta `/api/RAG-MarVirtual/chat` presente. El `curl (52) Empty reply` del primer instante de arranque fue transitorio; la operación final y el GET posterior confirmaron servicio sano.
- Evidencia de despliegue: `evidence/DEV-T042-deploy-20261203.txt`. Este resultado actualiza el párrafo previo de DEV-006-036 que indicaba “sin Preparar/Enviar”.
- **Handoff:** candidato T042 ya está en DEV; las pruebas sintéticas locales previas siguen vigentes. Tester aún debe repetir desde Angular las tres consultas reportadas contra esta versión. No declarar `READY_FOR_QA`/`QA_PASSED`: faltan identidad QA autorizada y fixture sintético reiniciable para las consultas integradas; responsable administrador/proveedor QA y proveedor de datos.

## Addendum DEV-006-038 — loader sintético T045 en DB DEV compartida

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Handoff:** Development → Coordinator. **Tarea:** T045, alcance cambiado por instrucción expresa PO a `MarVirtualDb_Dev` compartida; API candidata conserva T042.

- **Destino:** preflight `sqlcmd` autenticado confirmó `MarVirtualDb_Dev`, principal `marvirtual_dev`, SSMS cerrado en esa ejecución, permisos `CREATE TABLE=1`, `CREATE ANY DATABASE=0`, `ALTER ANY DATABASE=0` y `SELECT/INSERT/UPDATE/DELETE=1` en las tablas de fixture consultadas. Lectura de metadatos y códigos de compañía/aplicaciones; sin filas de personas/roles y sin modificaciones.
- **Fixture creado como código de prueba:** `specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1` y `tests/fixtures/Chat68.SharedDev.sql`. Sólo usa prefijo/IDs reservados `SPEC006CHAT68QA`; no hace DDL, DELETE, TRUNCATE, cambios de SP, permisos, `.env.dev`, roles de cuentas ni modifica registros ajenos. Transacción; verifica colisiones, filas y relaciones; usa `Reset` para devolver valores sintéticos a la línea base. Wrapper lee la entrada local autorizada en memoria y establece `SQLCMDPASSWORD` temporal, sin poner password en argumentos/salida/evidencia.
- **Preflight offline:** PowerShell parser PASS y T-SQL `PARSEONLY` PASS antes de la última revisión estática. Evidencia saneada `evidence/DEV-Chat68-SharedFixture-preflight-20261203.md`.
- **Intento actual `Load`: BLOCKED antes de SQL.** El guard del wrapper detectó SSMS abierto y terminó antes de invocar `sqlcmd`; no se escribió ni restableció ninguna fila. La instrucción operativa vigente de `AGENTS.md`/`WORKFLOW.md` exige SSMS cerrado. Responsable del desbloqueo: usuario local/PO; acción mínima: cerrar SSMS y mantener el túnel DEV vigente.
- **Dictamen:** T045 parcialmente preparado, aún no verificado en vivo. Fixture no cargado; `Load`, `Reset`, `Verify`, smoke API y Tester siguen pendientes. No iniciar la consulta de Angular ni ejecutar las 68 preguntas antes de `Load` + `Verify`. No `READY_FOR_QA` ni `QA_PASSED`.
- **Comando disponible para Tester desde la raíz del repo:** `pwsh -NoProfile -File specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1 -Action <Load|Reset|Verify>`.

Snapshot previo: `snapshots/DEV-006-T045-loader-before-20261203/DEV_REPORT.md`.

### Verificación final y reintento detenido — 2026-12-03

- T-SQL final `SET PARSEONLY ON` terminó PASS por loopback habilitado; ese modo sólo analizó sintaxis y no ejecutó DML.
- En el siguiente paso el guard volvió a detectar `Ssms` y abortó `Load` antes de iniciar `sqlcmd`; no hubo conexión SQL ni cambios. No se forzó el cierre de SSMS.
- Fixture sigue sin cargar; T045 PARTIAL. El usuario local debe cerrar SSMS y mantener el túnel. Después Development ejecuta `Load` + `Verify`; Tester puede correr `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-ChatQA-reset-smoke.mjs`.

### Segundo intento con canal DEV habilitado — 2026-12-03

El proceso `Load` volvió a encontrar `Ssms` y abortó antes de SQL. La comprobación no elevada inmediatamente posterior no vio el proceso, pero durante la invocación que tiene acceso al loopback sí estaba presente. No se ejecutó `sqlcmd` ni hubo DML. Para continuar se requiere que el usuario local cierre SSMS y lo mantenga cerrado mientras se ejecuta el runner autorizado; no se forzará el cierre de la aplicación.

### Reintento tras cambio de IP del túnel — 2026-12-03

El forward local `127.0.0.1:11433` responde TCP (`TUNNEL_FORWARD_OPEN`), por lo que el puerto del túnel está accesible. El runner de carga volvió a detectar SSMS (`SSMS_OPEN`) y abortó antes de `sqlcmd`. No se autenticó contra SQL ni se ejecutó DML; la nueva IP remota `192.168.3.182` aún no queda validada por una sesión SQL autenticada. Para continuar: mantener SSMS cerrado durante `Load` y `Verify`, requisito de `AGENTS.md`/`WORKFLOW.md`.

### Intento tras confirmación del usuario — 2026-12-03

El usuario indicó que se podía ejecutar. La comprobación en el contexto elevado del runner detectó `SSMS.exe` PID 31288 con ventana de consulta conectada a `127.0.0.1,11433` / `MarVirtualDb_Dev`; TCP del forward está abierto. `Load` abortó antes de iniciar `sqlcmd`, sin autenticación ni DML. No se cerró la aplicación del usuario ni se omitió el control requerido por WORKFLOW. Acción mínima: cerrar SSMS y mantenerlo cerrado durante `Load`/`Verify`; después correr smoke Tester.

## Addendum DEV-006-043 — corrección de acceso a pantallas por rol compuesto (T044)

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Destino:** API DEV, T044; frontend sin cambio visual. **Handoff:** Development → Tester → Coordinator.

- Se corrigió la resolución determinista de las frases «A qué pantallas tiene acceso con el rol FARO_ADMIN-ELFARO» y «El rol FARO_ADMIN-ELFARO a qué pantallas tiene acceso». El analizador separa el sufijo de aplicación ELFARO del nombre FARO_ADMIN y emite `SCREEN_ROLE` con el filtro de aplicación y rol explícitos; la consulta no depende de clasificador/Foundry.
- Se conservó la referencia estructurada de tipo ROLE; su `displayLabel`/`insertionText` distingue la aplicación como `FARO_ADMIN-ELFARO`. Las pruebas locales agregadas cubren ambas variantes y la selección compuesta.
- Pruebas técnicas de la fuente que conforma T044: `--filter SPEC006` 24/24 PASS (`evidence/DEV-T044-SPEC006-20261203.txt`); fixtures LocalDB SPEC005 45/45 PASS (`evidence/DEV-T044-SPEC005-LocalDB-20261203.txt`).
- Paquete exacto T044: `evidence/SPEC006-T044-20261203-r1.tar.gz`, SHA-256 `62BCE231F417E1F3CCC9356DBD87B7E9991A6AEA483BEBF9E1DA5B905E77FD10`; controlador SHA-256 `F2F7F7856AC5CB762E17F6C1F64AB4CD646FC9BC99841ADE69BF9E716FA52CA1`. El paquete parte del artefacto activo T043 (archivo de referencia SHA-256 `BC99C9BC3FF13138600FE95D52800991AEE79CE72B25D6C8F1779B92E6D7ADB5`) y sustituye sólo el controller declarado en el manifest.
- No se modificaron SQL, SP, esquema, Angular, permisos ni producción. El fixture Chat68 permanece sintético y reiniciable.
- **Handoff a Tester:** T044 fue verificado desde Angular `localhost:4200` contra la API DEV por sesión QA aislada. Véase TEST-006-026 y `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`; Development no atribuye a sí mismo ese dictamen QA.
- **Estado:** las dos variantes y el flujo de selección/inserción se integraron PASS. El resultado de la matriz completa conserva `EXECUTED_REQUIRES_EXPECTED_RESULT_REVIEW`; la evidencia HTTP 200 no convierte los 68 casos en PASS funcional. SPEC006 abierto.

## Addendum DEV-006-044 — interpretación Foundry y reintento semántico Q-019

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Destino:** Mantarraya DEV (`192.168.3.182`, observado en el túnel activo). **Alcance:** T047–T049; sólo controller/clasificador/contrato API.

- **Integridad de base:** se obtuvo la referencia activa con `Mantarraya-Dev.ps1 -Accion Traer` en `D:\Proyectos\API_dev\comparaciones\20261203-Q019-182\Mantarraya-Mac-20261203-Q019.tar.gz` (SHA-256 `D035A014050E9166542A656305163ACF9100E9F826A13FAFA09EC05DE6A994A1`). Inventario de Auth coincide salvo configuración local y perfiles de publicación excluidos; los únicos cambios de contenido son `RagMarVirtualController.cs`, `RagChatContracts.cs` y `FoundryRagChatIntentClassifier.cs`. Utilerias y AlphaInventory: inventario/hash coincidente. `API_dev` no expone un repo Git verificable: `NO_DISPONIBLE`.
- **Cambio:** Foundry recibe sólo la pregunta actual y el contexto estático de las seis relaciones y sus direcciones. El prompt pide entender errores ortográficos de vocabulario, preservar literalmente identificadores y no afirmar resultados. Mantarraya conserva el intento determinista; sólo consulta Foundry si no arma intención, o después de cero filas válidas. La salida estructurada se valida y usa el mismo explorador/SP. Hay como máximo un llamado Foundry y un reintento semántico adicional; siguen intactas las subconsultas internas existentes de búsqueda por tokens. Aclaración irresuelta usa `clarificationText`; si la búsqueda reintentada confirma cero filas, Faro usa `noMatchText` seguro. Nunca se envían historial, filas SQL ni secretos. No SQL/SP/esquema, permisos, Angular, presentación o persistencia cambiaron.
- **Regresión nueva:** la frase sintética con «usasario» se deriva a Foundry y conserva el correo exacto; consulta determinista conocida por email mantiene respuesta y cero llamadas Foundry; intención con cero filas provoca una sola pasada Foundry y muestra su texto de no coincidencia; aclaración natural de Foundry se presenta sin falso resultado vacío.
- **Build y pruebas:** `dotnet build ...Mantarraya.Auth.Api.Tests.csproj --no-restore -v:q` — PASS, 0 errores. `--filter SPEC006` — 25/25; `--filter SPEC005` — 43/43; `--filter SPEC004` — 7/7; `--spec005-local D:\Proyectos\API_dev` — 49/49 PASS, fixtures LocalDB temporales sintéticos borrados al terminar. Logs `evidence/DEV-Q019-build-20261203.txt`, `DEV-Q019-SPEC006-20261203.txt`, `DEV-Q019-SPEC005-20261203.txt`, `DEV-Q019-SPEC004-20261203.txt`, `DEV-Q019-LocalDB-20261203.txt`. Persisten advertencias preexistentes NU1902/NU1903 de ImageSharp y nullability; no se cambiaron dependencias.
- **Paquete intermedio:** r1 `83E9B42AA17D54EFA763EAC2C1DDBA083A827718F018541693A7D55969E44EE1` fue rechazado antes de preparar por incluir perfiles de publicación; r2 `E7ADBADBC852BBE4C44AC0619CB70DC3D24755D0AA1A765884B63210232F3BA6` se preparó y desplegó con el primer tramo de interpretación. Tras la aclaración PO del flujo de dos pasadas se reemplazó por r3.
- **Candidato vigente:** `evidence/SPEC006-Q019-20261203-r3.tar.gz`, SHA-256 `B902E6EF20D7A3F4E6F1D13F47667D0C4A3D17005E45EA0DA4179962B5DFB95F`, 145 rutas saneadas. `Preparar` PASS; tag `mantarraya-dev:rel-b902e6ef20d7a3f4e6f1d13f47667d0c4a3d17005e45ea0da4179962b5dfb95f`. `Enviar` con el mismo hash PASS; manifest Docker `sha256:f97ffbcf7b5e3c10c5651f3d806e548150e6ba0476d7d94923fcbc8f05deff2e`. No rollback; imagen previa conservada. `Estado` confirma Swagger y GET `/swagger/RAG-MarVirtual/swagger.json` HTTP 200 con `/api/RAG-MarVirtual/chat`.
- **Estado de entrega:** T047–T049 completadas técnicamente. Se solicita a Tester iniciar T050 con Angular local, cuenta QA existente y fixture DEV reiniciable. Build/LocalDB/Swagger no sustituyen la prueba integrada con Foundry real. `READY_FOR_QA=YES` sólo para Q-019; `IN_QA=NO`, `QA_PASSED=NO`, SPEC006 sigue abierto. Evidencias de paquete/preparación/envío: `evidence/DEV-Q019-r3-Preparar-20261203.txt`, `DEV-Q019-r3-Enviar-20261203.txt`.

## DEV-006-T052 — utilidad diagnóstica ejecutable entregada

2026-12-03 · America/Mexico_City. Development preparó únicamente la utilidad independiente de preflight T052 solicitada por el PO. Artefacto: `tools/T052/T052-preflight-mac.sh`, SHA-256 `B8290A75994B87AF77DC488BEF95FB8C21CEA00FED3B73F0E43FBF3C6C0E3944`. Build Release, integridad de payload y sintaxis shell PASS; salida local sin credencial `IDENTITY_UNAVAILABLE`, sin llamada al agente. La ejecución en Mac sigue pendiente; T052 no pasa por estos checks. Detalles: `tools/T052/DEV_ENTREGA.md` y `tools/T052/LEEME.md`. No cambios en API_dev/SQL/SSH/Azure/servicios. Snapshot previo `snapshots/T052-runner-before-20261203/DEV_REPORT.md`.

## DEV-006-T052-r2 — extracción corregida y resultado aportado por el PO

2026-12-03 · America/Mexico_City. El PO reportó ejecución real del payload en mantarraya-dev: IDENTITY_UNAVAILABLE (credencial y HTTP nulos), sin llamada a Foundry, a las 17:25:40-06:00. Se preserva atribución en evidence/T052-Mac-20261203-172540.json. Development incorporó al runner la extracción con docker exec -i tar --no-same-owner --no-same-permissions que funcionó al PO y el project endpoint confirmado como predeterminado. SHA-256 nuevo: 94CC218657A6B1EA829147425C91D0492E9ED1745880C55B2E897DE86C535454. No se modificó el ejecutable diagnóstico ni la API; no se administró Entra/SQL/infraestructura. Runner/DEV_REPORT anteriores en snapshots/T052-identity-result-20261203/. La ejecución del payload con el arreglo aportado no acredita validación integral del nuevo runner. T052 continúa BLOCKED hasta disponer de identidad y PASS real.

## DEV-006-Q020-IMPLEMENTACION — T053/T054

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Responsable:** Development, handoff recibido del Coordinator en el mismo chat después de T052 PASS aportado por el PO (EnvironmentCredential, HTTP200, JSON aclarar, versión4 solicitada). Se aplicó faro-developer y su AGENTS canónico. Solo backend oficial API_dev y pruebas técnicas; sin cambio visual, Angular, login, SQL/SP DEV, Azure/Foundry, secretos, producción, commit o push.

**Referencia antes de código:** Coordinator ejecutó Traer a `evidence/Q020-active-before-agent/source.tar.gz`, SHA-256 `FEAC58D3224FB6F7CA507A34AB759F79CA0C67C0A04E8378CD4FC466D021F2CD`. Development comparó los cinco archivos afectados contra el source activo traído: contenido idéntico antes de editar. `API_dev` no tiene Git verificable según el estado de handoff: `NO_DISPONIBLE`; no se inicializa. Se preserva todo el source ajeno al delta.

**Implementación:**

- `Services/IRagChatIntentClassifier.cs` ahora devuelve el contrato del agente `RagChatAgentResponse` (`accion`, `consultaReformulada`, `mensajeAlUsuario`), no una intención de acceso decidida por el modelo. Tipo agregado en `Models/RagMarVirtual/RagChatContracts.cs`.
- `Services/FoundryRagChatIntentClassifier.cs` solicita token app-only para `https://ai.azure.com/.default` mediante credenciales explícitas Environment (solo con tenant/client y secret o certificado), Workload y Managed Identity. Excluye Environment username/password, Azure CLI, PowerShell, sesión personal y DefaultAzureCredential. TokenCredential es inyectable para pruebas sin identidad real.
- Usa un AgentEndpoint nuevo con default confirmado, independiente de los campos históricos Endpoint/Model/ApiKey que pueden seguir presentes en .env.dev. HTTP POST al endpoint directo de `faro-control-accesos`, `api-version=v1`, header `x-agent-version-override:4`, `store=false`, `stream=false`, `tool_choice=none`. Solo pregunta actual; no system prompt, historial, filas SQL, IDs internos o secretos. Una llamada sin retry y sin fallback directo al modelo. No se modifican agente/modelo Azure.
- Plazo global token+HTTP acotado por TimeoutSeconds. Valida esquema/campos/acciones/límites/duplicados, rechaza markup/control y formas inválidas, salida incompleta o tool calls; formatos inválidos resultan JsonException controlada. Maneja 429/401/403/5xx/red/identidad de manera segura sin exponer texto crudo/token.
- `Controllers/Rag/RagMarVirtualController.cs`: resolver determinista primero; intención válida no llama al agente ni aunque SQL devuelva cero. Solo si no resuelve, una invocación agente; aclarar/fuera muestran su mensaje validado; reintentar pasa la frase una vez por el mismo resolver. Si no resuelve o altera correos/filtros explícitos, presenta mensaje validado sin consulta de catálogo. Reautoriza tras la propuesta antes de ExploreAsync. Mantiene proyecciones, selecciones y SP actuales. Se retiró el reintento Q019 tras cero filas, supersedido por Q020.
- `Program.cs` registra TokenCredential y HttpContextAccessor; el handler no sigue redirects. Por aprobación/documentación Coordinator, header `X-Faro-Agent-Calls` solo en Development: 0 al ingresar Chat; 1 justo antes del SendAsync real, después de obtener token. No hay header fuera Development ni cambio de JSON/UI. Prueba de ausencia en Production incluida.

**Pruebas técnicas finales (sin Foundry ni SQL DEV):**

| Comando / caso | Resultado | Evidencia |
|---|---|---|
| dotnet build Mantarraya.Auth.Api.Tests --no-restore --nologo -v:q | PASS exit0, 0 errores; warnings preexistentes de nulabilidad/obsolescencia y advisories ImageSharp | `evidence/DEV-Q020-build.txt` |
| dotnet run --project Mantarraya.Auth.Api.Tests --no-build -- --filter SPEC006 | PASS 38/38 exit0 | `evidence/DEV-Q020-SPEC006.txt` |
| dotnet run --project Mantarraya.Auth.Api.Tests --no-build -- --filter SPEC005 | PASS 35/35 exit0 | `evidence/DEV-Q020-SPEC005.txt` |
| dotnet run --project Mantarraya.Auth.Api.Tests --no-build -- --filter SPEC004 | PASS 7/7 exit0 | `evidence/DEV-Q020-SPEC004.txt` |
| dotnet run --project Mantarraya.Auth.Api.Tests --no-build -- --spec005-local D:\Proyectos\API_dev | PASS 54/54 exit0; LocalDB efímera creada y eliminada en finally | `evidence/DEV-Q020-LocalDB.txt` |

Pruebas relevantes: Responses Entra versión fija y payload mínimo; tres acciones; unknown/empty/missing/markup/oversized/duplicated/old-model schema; malformed outer shapes no causan 500; 429/403/5xx una llamada; timeout una llamada; identity unavailable cero peticiones; diagnóstico solo Development; typo corregido recatalogable conserva correo exacto y retorna fila sintética; directo con cero no llama; reformulada no catalogable muestra mensaje; agente no puede borrar correo/cambiar aplicación; acción inválida da502; revocación de operador durante llamada al agente da403 en reautorización antes de ejecutar propuesta. SQL de esos escenarios corre solo en LocalDB aislada.

**Adaptación consciente del harness histórico:** las 12 direcciones y sus seguimientos usaban `Consulta sintética` y el modelo doble devolvía una intención arbitraria, sin paso por catálogo. Para Q020, solo los setups que empiezan `Consulta...` preparan un contexto real en LocalDB con SaveConversationTurn/SaveContext y el agente doble propone `Todas`; el API la recataloga y ejecuta los mismos SP/aserciones de proyección, homónimos, rutas, filtros y autorización. Las preguntas exactas conocidas y casos Q020 typo/clarificación/cero no usan ese atajo de setup. No se desactiva ni elimina un criterio; se conserva explícita la separación entre capas. Se cambiaron solo las expectativas Q019 que enviaban al proveedor consultas deterministas vacías, conforme a su supersesión aprobada.

**Archivos cambiados:** cinco fuentes API listados arriba y tests `RagMarVirtualFoundryTests.cs`, `Spec004FaultInjectionTests.cs`, `Spec005LocalChatTests.cs`. Hashes API finales en `evidence/DEV-Q020-source-hashes.tsv`. Helpers de preparación revisables en `tools/Q020/`; no son parte de la API desplegada. Snapshot anterior del reporte en `snapshots/DEV_REPORT-Q020-implementation-before-20261203.md`.

**Estado:** T053/T054 técnicamente completadas. Development entrega fuente congelada a Coordinator para T055 (staging/mapeo, hash, Preparar/Enviar, smoke real y reversión manual) y luego T056 QA independiente. No se ejecutó paquete/deploy ni invocación real desde esta implementación. No se promueven QA_PASSED ni cierre; el PASS T052 no sustituye integración Angular/API/SP.

## DEV-006-Q020-r2 — corrección de activación DI tras smoke DEV

**Fecha/zona:** 2026-12-03 · America/Mexico_City. Root informó que la primera candidata desplegada respondía HTTP500 en todas las consultas, incluso deterministas, sin header diagnóstico; Swagger/login seguían HTTP200. Development reprodujo primero sin editar el API: `ActivatorUtilities.CreateFactory(typeof(FoundryRagChatIntentClassifier), [typeof(HttpClient)])` produjo InvalidOperationException por varios constructores aplicables. Evidencia `evidence/DEV-Q020-DI-before.txt`.

**Causa:** el typed HttpClientFactory no puede seleccionar entre los constructores públicos de dos y cinco argumentos compatibles. Los tests técnicos anteriores construían el clasificador explícitamente con dobles y no cubrían su activación real por DI; build y Swagger no detectaron el defecto.

**Corrección única del API r2:** eliminar el constructor público redundante de dos argumentos de `Services/FoundryRagChatIntentClassifier.cs`. Se conserva el constructor con TokenCredential y dependencias opcionales de diagnóstico, resuelto por el host. No cambia el flujo, cadena de identidad, endpoint, payload, autorización, SQL o contrato. Environment y Workload ya eran condicionales según variables app; no se alteraron para esta corrección.

**Prueba nueva significativa:** ServiceCollection con AddLogging/AddOptions/AddHttpContextAccessor, TokenCredential app simulado, IHostEnvironment y AddHttpClient<IRagChatIntentClassifier,FoundryRagChatIntentClassifier>; resolver mediante GetRequiredService y hacer ClassifyAsync por el typed client. Usa HTTP handler sintético, no red ni identidad real; también construye la cadena de credenciales sin pedir token. La prueba habría fallado antes del cambio. Se incluye en `RagMarVirtualFoundryTests.cs` y comprueba que la credencial registrada se usa para una sola petición.

**Validación r2:** build exit0/0errores; suite focal Q020 17/17 PASS; probe ActivatorUtilities posterior PASS, exit0. Evidencia `evidence/DEV-Q020-r2-build.txt`, `DEV-Q020-r2-tests.txt`, `DEV-Q020-DI-after.txt`. No se repitieron las suites amplias ya acreditadas porque el único cambio afecta selección de constructor y la nueva prueba recorre exactamente esa ruta; la compilación incluye todos los consumidores. Los resultados amplios de r1 mantienen atribución a r1, no se presentan como prueba de host r2. Hashes actuales en `evidence/DEV-Q020-r2-source-hashes.tsv`.

**Handoff:** fuente r2 congelada y entregada a Coordinator para nuevo paquete/smoke DEV; Development no empaquetó ni desplegó. T055 sigue requiriendo prueba autenticada real del chat y T056 dictamen independiente. No se declara QA_PASSED ni cierre. Snapshot previo `snapshots/DEV_REPORT-Q020-DI-before-20261203.md`.

## DEV-006-Q020-r3 — presupuesto independiente de agente y observabilidad por petición autorizada

**Fecha/zona:** 2026-12-03 · America/Mexico_City. Root informó que el smoke r2 resolvió DI: consulta directa positiva y vacía HTTP200 con resultados correctos; la consulta al agente agotó 30s (HTTP504) y el header no apareció en ningún caso. El código restringía el diagnóstico por IsDevelopment, sin evidencia accesible del EnvironmentName del contenedor. No se fuerza ni modifica ambiente, Compose o infraestructura.

**Decisión técnica del Coordinator documentada en Plan/test-plan:** medir el contador solamente en la ruta chat ya autenticada y autorizada, mediante marca por HttpContext, independientemente del nombre de ambiente. No hay datos SQL, token, pregunta, texto o datos personales en el header. Esto sustituye la política técnica previa DEV-only; sigue autorizado únicamente despliegue DEV. No se conserva la afirmación previa de ausencia de header en Production: la nueva restricción es autorización del chat y marca interna, no EnvironmentName.

**Cambios r3:**

- Agregar `AgentTimeoutSeconds=60` a RagChatFoundryOptions. Program y el clasificador usan esta opción para HttpClient y presupuesto global token+HTTP, acotado entre1–120s. La opción antigua TimeoutSeconds=30 del modelo queda inerte junto con Endpoint/Model/ApiKey, por lo que una variable histórica no vuelve a reducir el plazo a30s. No requiere editar .env.dev.
- Chat inicializa `HttpContext.Items[FoundryRagChatIntentClassifier.AuthorizedCounterKey]=0` y `X-Faro-Agent-Calls:0` **después** de AssertFaroAdminAsync. El clasificador modifica el contador/header a1 justo antes del SendAsync real, después del token, solo si existe la marca de contexto autorizada. El estado es propio de cada HttpContext, sin contador estático compartido ni header en otras rutas/contextos no marcados.
- Quitar la dependencia IHostEnvironment del único constructor del clasificador; conserva el constructor único compatible con typed HttpClient DI. No agrega logs, endpoints, UI o campos JSON.
- Cambiar la prueba técnica de noheader-Production por aislamiento real: contexto sin marca no recibe header; contexto marcado como chat autorizado cambia contador/header a1. Prueba typed DI sigue pasando.

**Verificación:** build final exit0/0errores; Q02017/17 PASS con AgentTimeoutSeconds; LocalDB54/54 PASS durante esta revisión antes de separar el nombre de timeout (misma lógica funcional). Logs `evidence/DEV-Q020-r3-build.txt`, `DEV-Q020-r3-tests.txt`, `DEV-Q020-r3-LocalDB.txt`. No se ejecutó Foundry o SQL DEV desde Development, ni se hizo cambio de API/infraestructura activa. Los resultados del smoke r2 son del Coordinator y no se atribuyen a ejecución Development. No prueban que r3 ya esté desplegada ni que el agente reformule correctamente.

**Entrega:** fuente r3 congelada al Coordinator; hashes en `evidence/DEV-Q020-r3-source-hashes.tsv`. Snapshot previo del reporte `snapshots/DEV_REPORT-Q020-r3-before-20261203.md`. T055 requiere paquete/smoke nuevo y T056 QA independiente. No QA_PASSED ni cierre.

## DEV-006-Q020-T055 — r3 desplegada; integración token pendiente

2026-12-03 · America/Mexico_City. Coordinator/Development empaquetó/preparó/envió r3 SHA6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1; manifest imagen Enviar sha256:ea73e0d9552aabb91b610d44bb004bc8ef29a5f0f0391fd9286b0533dfa8cfca. Traer posterior125/125 archivos activos iguales a manifiesto, tarC82C90C3A39BEE0E7A9EB9662413094E3CAC9B17AD2A004A4CF831918ECB6B51. Smoke login/logout200; directos positivo/vacío200 con expected y contador0 PASS; rama agente60s→504FOUNDRY_TIMEOUTcontador0 antes del envío Responses. T055 no completa. Ver evidence/DEV-Q020-deployment-20261203.md para paquetes r1/r2/r3, fallos/correcciones, logs, rollback manual, fixture Reset/Verify y siguiente diagnóstico. No se infiere ausencia de variables ni RBAC faltante por un timeout de token. T052 anterior PASS se conserva. Sin cambios SQL/SP, Angular/login, .env.dev, Azure, SSH o producción. T056 normal no inicia, Tester investiga únicamente ramas independientes. Siguiente verificación mínima desde Mac: tools/T052/Check-Runtime-Entra-Mac.sh; solo presencia, nunca valores.

## DEV-006-Q020-r4 — diagnóstico de identidad saneado en chat autorizado

**Fecha/zona:** 2026-12-03 · America/Mexico_City. El Coordinator reportó persistencia de las tres variables runtime y misma imagen verificada por el PO; smoke API r3 posterior: consultas directas200/contador0 correctas, fallback503 FOUNDRY_IDENTITY_UNAVAILABLE/contador0 en aproximadamente1s. Esta información procede del PO/Coordinator, no de una inspección de credenciales por Development. No se concluye aún qué error Entra devolvió.

**Solicitud técnica y alcance:** añadir únicamente un header de diagnóstico X-Faro-Identity-Error en el contexto interno de chat ya autorizado, para obtener el código Entra sin pedir ni exponer secretos. No cambia la identidad/SDK chain, token audience, timeout, endpoint, autorización, repositorios, permisos, UI, JSON, configuración o infraestructura.

**Implementación r4:** solo `Services/FoundryRagChatIntentClassifier.cs`. Al capturar CredentialUnavailableException o AuthenticationFailedException, inspecciona en memoria Message y excepciones internas/AggregateException hasta32 elementos. Si encuentra un token completo que satisface `\bAADSTS[0-9]{5,10}\b`, ese código es el único valor del header. Si no hay código, usa exclusivamente CREDENTIAL_UNAVAILABLE o AUTHENTICATION_FAILED. La emisión requiere `HttpContext.Items[AuthorizedCounterKey]` inicializado por el controlador después de AssertFaroAdminAsync. Sin esa marca no hay header. El mensaje completo, stack, tenant/client IDs, pregunta, credencial o token no se imprimen ni se registran en archivos/logs. La respuesta API conserva503/FOUNDRY_IDENTITY_UNAVAILABLE y contador0; no se invoca el proveedor ni se agrega otro intento.

**Verificación significativa:** la prueba nueva inserta secreto, token y tenant sintéticos en el error externo/interno y comprueba que solo se expone AADSTS7000215; contexto sin marca no recibe header; errores sin código reciben únicamente los valores fijos; todos hacen cero peticiones HTTP. Conserva pruebas de typed client DI, contrato, versión y fallos.

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Build del API/tests | PASS exit0, 0errores | `evidence/DEV-Q020-r4-build.txt` |
| Suite focal Q020 | PASS18/18 exit0 | `evidence/DEV-Q020-r4-tests.txt` |
| Regresión seguridad/fallos SPEC004 | PASS7/7 exit0 | `evidence/DEV-Q020-r4-SPEC004.txt` |

No se repiten SQL/regresiones amplias porque esta instrumentación no altera catálogo/repositorio y se comprobó exactamente la rama modificada. No se prueba aquí ninguna credencial real, Foundry o SQL DEV. La utilidad y secretos seguros del PO quedan intactos. Fuente congelada entregada al Coordinator para empaquetado/despliegue y smoke r4; Development no despliega. Hash del único delta API en `evidence/DEV-Q020-r4-source-hashes.tsv`. Snapshot previo del reporte `snapshots/DEV_REPORT-Q020-r4-before-20261203.md`. T055/T056 siguen sujetos al resultado real y al dictamen QA; sin cierre.

## DEV-006-Q021 — catálogos generales y lenguaje compartido, T058/T059 preparados

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Responsable:** Development; handoff Coordinator para T058/T059, con T057 confirmado por metadatos SQL leídos por Coordinator. Desarrollo sólo en API_dev y fixtures autorizados; sin Angular/diseño/login/Azure/Foundry/producción/commit/push. No se ejecuta migración, fixture o DDL/DML sobre DEV en este pase. La migración DEV queda al Coordinator después de revisar scripts y repetir preflight. No se publica r5 diagnóstico por separado; se conserva el delta local previo, como pidió el handoff.

**Referencia fuente:** runbook Traer ejecutado a `evidence/Q021-active-before-catalog/source.tar.gz`, SHA-256 `D2E89308F4C9E8821DE3941C517B09A5901193DDACA54189C7A486B53D53AAEA`. Source API local Q020r5 preservado antes de cambios en `snapshots/Q021-local-before-catalog-20261203/`. Comparación final de todos los .cs/.csproj contra snapshot activo, excluyendo bin/obj, produjo exactamente6 archivos diferentes/nuevos, listados con hashes base/final en `evidence/DEV-Q021-source-delta.tsv`; no hay delta de servicio Foundry, Program o proyecto. El controller incluye los headers Q020r5 preservados; esos headers no exponen contenido y ahora también pasaron el harness LocalDB de Q021. Git de API_dev no verificable según handoff; no se inicializa.

**Contrato T057 implementado:** `MARVIRTUAL.Chat_ListEntities(@OperatorUserId uniqueidentifier,@OperatorApplicationId uniqueidentifier,@EntityType varchar(16))`. Guard Chat_AssertFaroAdmin antes de consultar; allowlist COMPANY/APPLICATION/SCREEN/ROLE/USER/DEVICE. Proyección11 columnas de RagExplorerRow, entidad solicitada a izquierda y campos derechos nulos; LeftIdentity guarda PK interna como string y selección sigue usando UUID opaco. PK GUID compañía/app/user; PKint screen/role/device. LeftCode admite256 para Email256 sin truncar. No devuelve PasswordHash/Salt, InstallationId o PushToken. AppName es Code de app para distinguir roles/pantallas. Elegibilidad confirmada por lectura del Coordinator: compañía/app activas; pantalla activa+appactiva; rol con appactiva (no tiene IsActive); usuario activo/no bloqueado/no eliminado; dispositivo activo con usuario elegible. No se exige CompanyApplications/ApplicationUsers/UserRoles/RoleScreens para formar catálogos.

**Implementación API:**

- `Services/RagChatCatalogLanguage.cs`: diccionario único por EntityType, alias completos y patrones normalizados; soporta todos los de FR048/049. Roles nunca incluye permisos. Acentos/mayúsculas/puntuación se normalizan sólo al reconocer globales; filtros relacionales no pasan por ese normalizador destructivo de puntuación. Se conservan formas previas con artículos y todos/todas.
- `RagChatIntent.CatalogEntityType` distingue catálogo general de ListEntityOnly relacional; sólo ese flag llama al nuevo repositorio ListEntitiesAsync/SP. ListEntityOnly permanece para reutilizar proyección/listas ya existentes, sin convertir los seguimientos anteriores en consultas globales.
- Resolver global explícito precede fallback de contexto/selección; preguntas filtradas no hacen full-match global y mantienen relación/dirección. Plurales sin verbo conservan los seguimientos aprobados Roles/Dispositivos/Pantallas cuando hay contexto válido; otros alias sin seguimiento válido van al catálogo y no se tratan como nombres elegidos. Todas/caducidad conservan el contrato anterior. Badges de Angular nunca se leen ni se agregan al request.
- Compañías de la aplicación X es dirección inversa explícita; aplicaciones de la compañía X mantiene la dirección directa y el filtro de compañía, sin incluir el conector en el nombre. Se preserva puntuación interna de filtros como APP.V2.
- `RagMarVirtualPresentation.cs` produce listado plano de catálogo incluso para ROLE_DESCRIPTION; `EntityTypeFor` usa CatalogEntityType para el tipo izquierdo. Homónimos de rol/pantalla incluyen app; referencias opacas y etiquetas/inserción de rol conservan rol-app. Usuarios mantienen email+nombre legibles y correo en LeftCode para el normalizador Angular Q005 existente; no se cambia el contrato relacional de referencias de usuario. La prueba de caja solo correo corresponde al Tester UI.

**SQL/fixture preparados (sin aplicar DEV):**

- `DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql` y copia revisable `tools/Q021/009_SPEC006_GeneralCatalogs.sql`: creación aditiva guardada por DB_NAME y OBJECT_ID ausente, nunca ALTER ni overwrite; no grants, datos o tablas nuevas persistentes. #Catalog es una tabla temporal de la operación de lectura. Preserva Chat_ExploreAccess.
- Rollback manual correspondiente sólo DROP del procedimiento nuevo tras revertir API; aborta si falta/no es visible OBJECT_DEFINITION o no contiene el marker Q021. Se probó que la repetición de migración aborta sin sobrescribir y que el rollback no toca Chat_ExploreAccess.
- Fixture `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql`: única fila añadida AppOrphan GUID `D5E00668-0000-4000-8000-000000000103`, Code `SPEC006CHAT68QA_APP_ORPHAN`, activa, fuera de @Apps para que no reciba compañías, usuarios, roles o pantallas. Guardas de colisión y relaciones inesperadas antes de escribir; Load inserta ausente y rechaza drift, Reset restaura sólo Name/IsActive de su fila reservada, Verify comprueba ausencia de asociaciones. Conteo aplicacionesQA pasa2→3; las relaciones Chat68 previas mantienen conteos e IDs. Snapshot de fixture anterior preservado.
- `tools/Q021/Chat68.Q021Orphan.rollback.sql`: limpieza manual opcional sólo de la fila reservada exacta, con principal/DB y ausencia de asociaciones verificados. Nunca se ejecutó contra DEV.

**Verificación técnica real:**

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Build final API/tests | PASS exit0, 0errores | `evidence/DEV-Q021-build-final.txt` |
| Matriz Q021 | PASS5 grupos;1056 variantes patrón/alias/caso/acentos más negativos/contexto/proyección | `evidence/DEV-Q021-parser-final.txt` |
| Regresión SPEC006 | PASS45/45 exit0 | `evidence/DEV-Q021-SPEC006-final.txt` |
| Regresión SPEC005 | PASS35/35 exit0 | `evidence/DEV-Q021-SPEC005.txt` |
| Regresión SPEC004 | PASS7/7 exit0 | `evidence/DEV-Q021-SPEC004.txt` |
| LocalDB efímera | PASS59/59 exit0 | `evidence/DEV-Q021-LocalDB-final.txt` |

La última compilación/matriz focal verificó los pequeños ajustes posteriores de formas previas con artículo/todas y puntuación interna del filtro; las suites amplias están atribuidas a su ejecución inmediatamente anterior. Sin cambios posteriores a SP/fixture probados. No se repitieron suites amplias sin cambio que las afectara.

**Cobertura significativa:** contexto nulo/vigente/lista/vencido ante globales explícitos, bare plural con/sin seguimiento aprobado, Todas, fronteras completas/negativo permisos y filtros; proyección seis tipos y homónimos porapp, ausencia IDs internos o campos de dispositivo; catálogos reales en LocalDB incluyen empresa/app sin asociación con Foundry0, existentes seis catálogos elegibles, globalexpreso no hereda usuario/app, autorización/SP y entity inválido. Shared fixture Load/Reset/Verify, driftLoadrejected, collisionResetrejected y checksum de fila no-manifiesto intacto; migración repetida rechazada y rollback sólo nuevoSP. Para ejecutar el fixture DEV estricto dentro de LocalDB, únicamente en el harness se adaptan los literales de DB y principal al destino efímero; el archivo real conserva guardas MarVirtualDb_Dev/marvirtual_dev. Se crea y elimina la DB efímera en finally; no se usó SQL DEV ni sesión SSMS.

**Entrega:** código/API y SQL/fixture congelados para revisión/aplicación/despliegue por Coordinator. T058 preparada/validada localmente; aplicaciónDEV aún pendiente. T059 implementación/pruebas técnicas completadas. T060/T061 requieren preflight actual, migración/repeticiónVerify DEV, paquete/smoke y QA independiente Angular. No READY_TO_CLOSE ni QA_PASSED por estas pruebas. Snapshot previo del reporte `snapshots/Q021-local-before-catalog-20261203/DEV_REPORT.md`.

## DEV-006-Q021-relación — falso negativo de marker y handoff T060

**Fecha/zona:** 2026-12-03 · America/Mexico_City. El Coordinator reportó que el smoke inicial del candidato Q021 no encontraba el marker `SPEC006CHAT68QA_APP_A` al preguntar `Dame las aplicaciones de la compañía SPEC006CHAT68QA_COMPANY`. Development inspeccionó primero el resolver existente y comprobó que ya quita el alias completo compañía/empresa y conserva COMPANY_APPLICATION/LEFT_TO_RIGHT con CompanyQuery correcto. No se modificó API, SQL, esquema o fixture por ese reporte: el fallo era del esperado técnico del smoke, no del resultado funcional.

**Causa del falso negativo:** la presentación aprobada muestra por defecto el nombre visible `SPEC006CHAT68QA App A`, no el código técnico con guiones bajos. Los códigos se muestran sólo cuando se solicitan. Cambiar el API para satisfacer el marker habría alterado el contrato visual/de exposición existente.

**Pruebas añadidas:** sin cambio API, ampliar el test de parser con la frase exacta y su alias empresa, verificando tipo no global, relación y dirección y filtro sin conector. Añadir un caso LocalDB usando el shared fixture real sintético: ambas frases devuelven los nombres App A y App B, con cero llamadas a Foundry, sin códigos técnicos por defecto ni PK fuente en el JSON seleccionable. Build exit0/0errores, matriz Q0215 grupos PASS y LocalDB60/60 PASS. Evidencia `evidence/DEV-Q021-relation-build.txt`, `DEV-Q021-relation-parser.txt`, `DEV-Q021-relation-LocalDB.txt`. Estas son ejecuciones Development sobre LocalDB efímera, sin consultas o cambios SQL DEV.

**Integración DEV atribuida al Coordinator:** el smoke corregido `evidence/DEV-Q021-smoke-r3.json` reporta candidato SHA-256 `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`, login/logout200, tres casos PASS (`companies-global`, `applications-global`, `applications-by-company`), todos HTTP200/Intent COMPANY_APPLICATION/Foundry0 y marker visible. En compañías verifica TPRefacciones Refa; en aplicaciones verifica la huérfana sintética; en relación verifica el nombre visible correcto. La terminación UTC2026-12-04T02:05:28 equivale a 2026-12-03T20:05:28-06:00. El sufijo r3 identifica la repetición del smoke; no implica un nuevo cambio del API o un despliegue r3 de código. Esta evidencia fue ejecutada por Coordinator, no por Development ni Tester independiente.

**Entrega técnica:** aplicación/migración y smoke backend de T060 quedan sustentados por los registros del Coordinator `evidence/Q021-DEV-migration-20261203.md`, manifiesto/paquete del candidato y el smoke citado. No es dictamen de T061: siguen siendo necesarias las siete frases de aplicaciones y demás tipos desde Angular, selección con Badge sin filtro, homónimos, seguimientos y fidelidad visual según la matriz. Se entrega a Coordinator para transferencia a Tester con ese candidato exacto. No cierre ni QA_PASSED global. Snapshot del reporte previo `snapshots/DEV_REPORT-Q021-relation-proof-before-20261203.md`.

## DEV-006-Q021-T060 — acuse de entrega DEV y reversión manual preparada

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Procedencia:** los hechos operativos de migración, permisos, fixture DEV, paquete/despliegue/smoke y preparación de reversión de esta sección fueron ejecutados y comunicados por **Coordinator**. Development los incorpora al handoff con referencias verificables; no se atribuye esas ejecuciones ni emite dictamen Tester. Esta actualización append-only supersede los estados históricos T058/T060 pendientes sin modificar los resultados antiguos ni las59 pruebas LocalDB reportadas inicialmente.

**SQL DEV aplicado:** `MARVIRTUAL.Chat_ListEntities` creado de manera aditiva en `MarVirtualDb_Dev`, sin ALTER de consultas relacionales, datos reales, grants, tablas o permisos. Migración `009_SPEC006_GeneralCatalogs.sql` SHA-256 `286BB776144BF7BE02A14892457BCAA6F0B78AB6B4ACB86B7CB6B9DAD3790E2B`. Coordinator repitió el preflight y verificó objeto/marker Q021; definición SQL SHA-256 `9B9E09D2439932FD12DBD9EF3926739D81457AE0FFBAF5F91A131A1E4C34A00C`. Postcheck efectivo bajo `marvirtual_dev`: EXECUTE de esquema MARVIRTUAL, nuevo SP y autorización chat =1. Evidencia `evidence/Q021-DEV-migration-20261203.md` y `evidence/Q021-SQL-preflight-TPRefacciones.txt`; T057 y aplicación técnica T058 sustentadas.

**Fixture DEV real:** Coordinator ejecutó Load y Verify a las2026-12-03T20:10:47-06:00; ambos PASS en `MarVirtualDb_Dev` / `marvirtual_dev`. Resumen idéntico: `company=1;apps=3;orphan_apps=1;users=4;roles=6;screens=6;company_apps=4;app_users=14;user_roles=6;role_screens=6;devices=1`. Evidencia `evidence/Q021-T060-fixture-load-verify-20261203.txt`. La app huérfana es la fila aditiva reservada; no se insertó ni duplicó TPRefacciones y se conservan las relaciones Chat68. La prueba local previa de Reset/colisiones/no-manifiesto se mantiene separada de esta ejecución DEV de Load/Verify.

**Candidato exacto desplegado:** `evidence/SPEC006-Q021-20261203-r1.tar.gz`, SHA-256 `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`; manifiesto de fuentes `evidence/SPEC006-Q021-20261203-r1-manifest.json`. Coordinator ejecutó el runbook de preparación/envío sólo para `mantarraya-dev`, informó el tag activo `mantarraya-dev:rel-443dd82849f458effed0a5d69530042b208943bac15422022a12d8feb443dec0` y OCI digest `sha256:a2c52020f520e89c025d7b3618f8abc08256a088fb72107bbb7387f99645406b`; Swagger responde. Referencia de estado operativo: actualización vigente Q021 en `CURRENT_TASK.md`. No se deriva una equivalencia de imágenes por compilación local: estos identificadores provienen de la operación Coordinator.

**Smoke real backend vía proxy:** `evidence/DEV-Q021-smoke-r3.json`, terminado2026-12-03T20:05:28-06:00, reporta `PASS_SMOKE_ONLY` con3/3 casos correctos. Login/logout200; compañías generales incluye TPRefacciones Refa sin aplicaciones; aplicaciones generales incluye la app huérfana sintética; relación compañía→aplicaciones devuelve el nombre visible esperado. Los tres casos HTTP200, intent COMPANY_APPLICATION y contadorFoundry0. Es acuse de integración backend por proxy Angular→Mantarraya DEV→SQL DEV, **no** prueba browser independiente de T061.

**Intentos conservados:** `evidence/DEV-Q021-smoke-r2.json` continúa en estadoFAIL. El único caso fallido esperaba código `SPEC006CHAT68QA_APP_A` en la respuesta por defecto y devolvía correctamente el nombre visible `SPEC006CHAT68QA App A`. El retest r3 corrigió esa aserción; el AnswerSha256 de la relación es idéntico en ambos archivos (`9A1487496342C66536A56DF46441E7BAD92B1964AE00090970B2E31823D03E6F`), sin cambio de API/SQL/fixture para hacer pasar el esperado. Development agregó después una aserción exacta a LocalDB y variantes compañía/empresa: el caso adicional60PASS no reescribe las59pruebas iniciales.

**Reversión manual preparada, inactiva:** Coordinator empaquetó y preparó la candidata anterior de rollback, SHA-256 `96CF4FDF858FCC4D0FA5AA9B8334377E4125095113B35B08FDF89A17B71E7D47`, tag `mantarraya-dev:rel-96cf4fdf858fcc4d0fa5aa9b8334377e4125095113b35b08fdf89a17b71e7d47`, OCI digest `sha256:c354a287d2ccc89f8459cadac1307c7e7aa87cbdd381584a22509540458780e1`. **No se activó.** Si se ordena revertir: verificar SHA del paquete previo preparado, usar el runbook Enviar sólo para esa candidata y comprobar Swagger/chat; después, si se decide retirar el objeto aditivo, ejecutar manualmente `009_SPEC006_GeneralCatalogs.rollback.sql` (SHA-256 `943EE0360FC1C77BF2E160C95264F2322F8B7D33DF9DBB44CF3DCE6B2BACCE50`), con sus guardas DB/objeto/definición/marker, sin afectar Chat_ExploreAccess. La limpieza opcional de la fila huérfana está separada en `tools/Q021/Chat68.Q021Orphan.rollback.sql`, exige identidad/clave exactas y ausencia de relaciones. No usar el rollback ni el modelo directo como respaldo semántico automático.

**Acuse T060 / siguiente responsable:** Development recibe la evidencia operativa del Coordinator y da por completa la entrega técnica T060 del candidato indicado, dentro del alcance de ese smoke y preparación. Coordinator prepara/actualiza su handoff a Tester y asigna T061 con el mismo SHA, Angular/proxy y fixture accesibles. **T061 permanece pendiente** hasta ejecución/dictamen propios: siete frases históricas de aplicaciones, demás entidades, equivalencia, Badges sin filtro, homónimos y seguimientos/filtros. No se declara QA_PASSED global ni cierre; Q020 y otros pendientes previos conservan sus estados. Snapshot previo `snapshots/DEV_REPORT-Q021-T060-ack-before-20261203.md`.

## DEV-006-Q021-T061 — diagnóstico técnico del comparador y marker

**Fecha/zona:** 2026-12-03T20:25:00-06:00 · America/Mexico_City. Development revisó el runner y las fuentes después del dictamen independiente `TEST-006-034` / `FAIL_T061_FOCUSED`, sin cambiar API, Angular, SQL, fixture ni el reporte/runner de Tester.

**Causas verificadas:** el HMAC del runner incluye `entityId` junto a tipo, etiqueta e inserción (`evidence/TESTER-Q021-DEV-20261204.mjs`, líneas129–130). El API crea el diccionario de referencias por respuesta y asigna `Guid.NewGuid()` al generar cada referencia (`Controllers/Rag/RagMarVirtualSelectablePresentation.cs`, líneas52 y258–260). Por diseño, el ID opaco permite seleccionar un resultado dentro de su respuesta; no es una clave estable entre respuestas equivalentes. Ordenar las filas antes del HMAC no elimina esa diferencia. Además, el marker usado era el código `SPEC006CHAT68QA_APP_ORPHAN`; el nombre visible aprobado por defecto es `SPEC006CHAT68QA App Orphan`. La búsqueda de ficha por código no podía encontrar ese nombre y el segundo envío del caso Badge no llegó a ejecutarse.

**Alcance de la evidencia:** las siete variantes devolvieron HTTP200,11 referencias APPLICATION y contadorFoundry0; seis fallaron la igualdad HMAC y la variante baseline falló el marker aunque su autoequivalencia era verdadera. El seguimiento también comparaba IDs efímeros. Esas señales no acreditan por sí solas igualdad semántica de todos los contenidos. La evidencia saneada sólo conserva HMAC/conteos/booleanos: no permite recalcular el conjunto sin IDs ni conceder PASS retroactivo. Se conserva íntegro el resultado fallido de Tester. No se establece un defecto de producto a partir de esas aserciones.

**Verificación técnica del diagnóstico:** experimento puramente sintético `tools/Q021/Diagnose-T061-Hmac.mjs`, sin API/SQL/Foundry ni datos reales. `evidence/DEV-Q021-T061-hmac-diagnosis.json` verifica que cambiar únicamente UUID opacos cambia el HMAC original; comparar el multiconjunto ordenado `[entityType,displayLabel,insertionText]` conserva equivalencia al cambiar IDs/orden, detecta cambio de etiqueta y conserva multiplicidad; también demuestra la incompatibilidad código/nombre del marker. Todos los booleanos resultaron verdaderos, exit0.

**Handoff:** Coordinator asignó a Tester corregir sólo el comparador entre respuestas para excluir IDs efímeros, conservar las validaciones de ID dentro de cada respuesta y no deduplicar homónimos; usar el nombre visible sintético como marker y retestar los casos afectados. Development no modifica producto ni publica candidata. **T061 permanece pendiente del retest y dictamen independiente**; sin QA_PASSED ni cierre de SPEC006.

## DEV-006-Q021-T061 — sincronización de la aserción Badge

**Fecha/zona:** 2026-12-03T20:28:16-06:00 · America/Mexico_City. Tras `TEST-006-035`, Coordinator solicita análisis estático del paso de selección aún no demostrado. El reporte independiente de Tester acredita las siete frases de aplicaciones, relación/seguimiento y referencia huérfana visible vinculada a su ID; el badge posterior al click y el envío global aún no están demostrados. Development no ejecutó ese retest ni cambió producto/runner.

**Acción y selector correctos:** el resultado APPLICATION es un `span` con `data-selectable-entity`, `data-entity-id` y `(click)="activateEntity(reference, $event)"` en `pages/access-admin-page.html`, líneas174–184. `activateEntity` impide propagación y llama a `selectEntity`; ésta actualiza síncronamente el signal `clipboard` (`pages/access-admin-page.ts`, líneas202–205 y243–246). No requiere `isTrusted`, una llamada HTTP ni una promesa. `target.click()` activa el handler real. El contenedor recibe `[selections]="clipboard()"` y el componente hijo crea el badge mediante `@if(selections[entity.entityType])`, con `data-clipboard-box` y el ID de esa selección (`components/entity-relationships/entity-relationships.component.html`, líneas32–43).

**Carrera comprobada en la aserción:** el signal cambia dentro del click, pero el DOM dependiente se actualiza en el render posterior de Angular. El scheduler instalado programa el tick mediante callback microtask o RAF/timer (`node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs`, líneas19672–19677). La sonda consulta la caja inmediatamente tras `target.click()` dentro de la misma expresión síncrona de CDP; todavía no ha cedido el turno al scheduler. Que `badgePresent=false` en ese instante no acredita que falle la selección tras renderizar. El envío global siguiente no se ejecutó, por lo que tampoco está demostrado ese criterio.

**Delta mínimo propuesto a Tester:** separar selección y observación: capturar en memoria el ID opaco del resultado y validar su pertenencia a la respuesta actual; pulsar exactamente una vez; después reutilizar `waitFor` del runner (sondeo200ms, timeout acotado, por ejemplo5s) mediante evaluaciones CDP independientes hasta que exista `[data-clipboard-box="APPLICATION"]` con ese mismo ID y etiqueta sintética visible exacta. Sólo entonces registrar selección e iniciar la consulta global sin navegación/fresh. No repetir click ni forzar `detectChanges`, modificar signals internos o insertar DOM. Si vence el plazo, guardar únicamente booleanos saneados y clasificar el resultado como fallo observable pendiente de diagnóstico. No basta esperar un microtask aislado, ya que el scheduler también puede usar RAF/timer. La espera de condición debe conservar la igualdad de ID dentro de esta respuesta; entre respuestas se conserva el HMAC público ya corregido. **T061 sigue pendiente del nuevo gate/retest independiente; sin PASS ni despliegue.**

## DEV-006-Q023-T067 — preflight bloqueado, sin cambios

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Development ejecutó únicamente la preparación read-only exigida antes de editar Q023. El runbook `Traer` a `192.168.3.182` terminó con SSH `Permission denied`; no produjo paquete válido. Los puertos Windows `127.0.0.1:11433` y `:15009` respondieron `False`; `Get-Secret` no está disponible. No se ejecutó `sqlcmd` ni se consultó/escribió SQL; no hay DDL/DML ni cambio de API/fixture. Un archivo tar vacío de la operación fallida se retiró y no se usa como evidencia.

La comprobación Tester de 126/126 archivos del candidato Q022 r5 se referencia sólo como antecedente, no como verificación activa T067 de Q023. Se requiere reabrir el forward autorizado y que el lector local aprobado del secreto `#DB development` pueda entregar `marvirtual_dev` de forma efímera. Si el `Traer` sigue rechazado, el custodio de la llave Mac debe restablecer el acceso existente; Development no cambió SSH/infraestructura. Evidencia y acción detalladas: `evidence/DEV-Q023-T067-preflight-20261204.md`.

**Dictamen Development:** `T067=BLOCKED`; sin `READY_FOR_DEV`. T068–T073 no iniciadas; Q022/T066 permanece aceptada por separado. No hubo pruebas de producto Q023.

## DEV-006-Q023-T067 — reintento por aviso de túnel disponible

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Ante el aviso de que el túnel estaba disponible, Development repitió las verificaciones sin cambiar SSH ni infraestructura. `127.0.0.1:11433` y `:15009` devolvieron `False`; el runbook read-only `Traer` a `192.168.3.182` devolvió `Permission denied`. `Get-Secret` continúa no disponible. El archivo vacío del wrapper se verificó y retiró. No se accedió a SQL ni se modificó producto. T067 sigue `BLOCKED`; evidencia adicional en `evidence/DEV-Q023-T067-preflight-20261204.md`.

## DEV-006-Q023-T067 — preflight PASS

**Fecha/zona:** 2026-12-04 · America/Mexico_City. El acceso de red aprobado para el proceso Development permitió ejecutar el flujo con el forward y el lector `.secrets\Credenciales.env` ya existentes. Runbook `Estado` y `Traer` PASS; Swagger DEV responde. Paquete activo SHA-256 `86F24EEB1E46750C4201E488C84D6D174C977B632AB47F3EEAF183DB0C9B9B10`; cotejo SHA de 118/118 archivos contra `D:\Proyectos\API_dev\Mantarraya.Auth.Api`, sin diferencias. `API_dev` no tiene un HEAD Git verificable (`NO_DISPONIBLE`).

Preflight SQL read-only confirmó `MarVirtualDb_Dev | marvirtual_dev | marvirtual_dev`. Fixture `Verify` PASS. Agregados sintéticos confirmaron 1 rol sin usuarios, 4 usuarios con ApplicationUsers y sin pertenencia empresarial, y 1 aplicación huérfana. `Chat_AssertFaroAdmin`/`Chat_ExploreAccess`, allowlist actual, filtros y guard presentes; `marvirtual_dev` tiene ALTER sobre el objeto existente y esquema, suficientes para extender el procedimiento existente. No se ejecutó DDL/DML. Resultado detallado y hashes: `evidence/DEV-Q023-T067-preflight-20261204.md`.

**Resultado:** `T067=PASS`; Development puede iniciar T068. Revalidar permisos/destino justo antes de la migración DEV. No deployment Q023 ni prueba funcional de Q023 todavía.

## DEV-006-Q023-T068–T071 — implementación, pruebas locales y revisión de reglas

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Tras el gate T067 PASS, se amplió aditivamente el procedimiento ya existente `MARVIRTUAL.Chat_ExploreAccess` en `MarVirtualDb_Dev`, sin tablas, grants, cambios de permisos ni datos reales. El marcador Q023 es 1; firma de parámetros preservada. Definición activa SHA-256 `B268FB24515FD5F83390A0683161CC96F789010F3DB081ACF8FB002FFF0FAC54`. Fixture existente: `company=1;apps=3;orphan_apps=1;users=4;roles=6;screens=6;company_apps=4;app_users=14;user_roles=6;role_screens=6;devices=1`; `Verify` PASS.

La API implementa intents estructurados y respeta relaciones/direcciones/filtros Q023. El cambio de limpieza retiró solamente `TryResolveDeviceOwnerQuestion` y su invocación, que podían convertir una pregunta inversa no soportada en consulta `USER_DEVICE/RIGHT_TO_LEFT`. El parser central ahora devuelve explicación local para esa forma. Las reglas restantes se documentan como `MANTENER`, `REEMPLAZAR/RETIRAR` o `FUERA_DE_ALCANCE` en `specs/006-portapapeles-visual-chat/q023/T071-rule-inventory.md`.

**Validación de fuente:** `dotnet build API.Tests --no-restore` PASS, 0 errores, 62 advertencias preexistentes; Q023 5/5, SPEC006 53/53, SPEC005 35/35, SPEC004 7/7. Resultados: `evidence/DEV-Q023-T070-build-20261204.txt`, `DEV-Q023-T070-Q023-20261204.txt`, `DEV-Q023-T070-SPEC006-20261204.txt`, `DEV-Q023-T070-SPEC005-20261204.txt`, `DEV-Q023-T070-SPEC004-20261204.txt`. Estos PASS son de build/tests de código; no se extrapolan a integración HTTP.

## DEV-006-Q023-T072 — candidato r4 desplegado, integración relacional FAIL

Paquete r4 desplegado sólo en `mantarraya-dev`: SHA-256 `86BE07CFDD4673FEF80D883F009A62D3A046BA08E955944967EA797C8049BDA0`; OCI `sha256:dc095a52cd28f53b458fc32a3ca46ae8dad6263e342ffd6d19f4b91d6ea080d8`. Swagger responde HTTP 200 y expone `/api/RAG-MarVirtual/chat`; el procedimiento y Verify del fixture también pasan.

Sin embargo, smoke autenticado de cinco consultas sintéticas relacionales a través del endpoint chat termina con HTTP 500 y cuerpo/headers vacíos. Login QA y listado general directo funcionan (HTTP 200, Foundry 0). Una ejecución read-only directa de `Chat_AssertFaroAdmin`/`Chat_ExploreAccess` devuelve la relación sintética esperada. La falla se localiza en el tramo HTTP de la aplicación, pero la excepción no está observada; no se cambia el código especulativamente ni se publica un reemplazo hasta ver las líneas saneadas del log. Evidencia: `evidence/DEV-Q023-T072-http-smoke-failure-20261204.md`.

**Estado técnico:** T068–T071 completadas en su alcance; T072 permanece FAIL. No `READY_FOR_QA`. El último acceso desde este proceso fue `127.0.0.1:15009=False`, `:11433=False`; runbook SSH recibió `Permission denied`. No se modificó/reinició túnel, SSH ni servicio. El operador de Mac con acceso Docker debe entregar el resultado filtrado del comando read-only especificado en la evidencia T072; eso identifica el punto de excepción y desbloquea el arreglo/retest. T073 no puede iniciar hasta que T072 pase.

### Reintento focal de acceso a logs — 2026-12-04 13:23:32 UTC

Development repitió sólo `Estado` por el runbook autorizado. SSH a la Mac fue rechazado (`Permission denied`, exit 255), los forwards locales API/SQL devolvieron 15009=False y 11433=False y este runner no tiene Docker CLI. No fue posible reproducir la pregunta ni leer logs; no se generó correlation ID en esta comprobación. Sin cambios de código, red, SSH, permisos o producción. El paso mínimo sigue siendo que el operador de Mantarraya DEV/Mac, propietario de acceso Docker al contenedor, reproduzca una consulta sintética y comparta líneas de excepción saneadas, con hora UTC o correlation ID. Evidencia: `evidence/DEV-Q023-T072-http-smoke-failure-20261204.md`.

## DEV-006-Q023-T072 — corrección Dapper desarrollada; pendiente despliegue/retest focal

**Fecha/zona:** 2026-12-04 · America/Mexico_City. La excepción recibida del operador (`InvalidOperationException`, 2026-12-04 14:02:09.896 UTC, Request ID `0HNQHR3CJC2DL:00000001`) localizó el fallo en el materializador Dapper de `RagExplorerRow`. El SP devuelve ocho columnas/tipos (`LeftName`, `LeftCode`, `RightName`, `RightCode`, `LeftStatus`, `RightStatus`, `Detail` como texto y `LastSeen` como DateTime); el record posicional requería once argumentos incluyendo tres campos de presentación ausentes.

Development cambió `RagExplorerRow` a un record con constructor público sin parámetros y propiedades asignables, manteniendo el constructor de conveniencia existente. Regresión nueva `Dapper maps the exact Chat_ExploreAccess result shape` utiliza `GetRowParser<RagExplorerRow>()` con un `DataTableReader` de los ocho nombres, tipos y orden del SP. Q023 focal pasa **6/6**, incluyendo esa regresión; salida `evidence/DEV-Q023-T072-Dapper-regression-20261204.txt`, SHA-256 `2E6A530301E29C01910700CCE706F7980499C7E702CCD40F86A435FF4CF012AE`. `dotnet run` completó compilación/API/tests con 0 errores; quedan advertencias preexistentes.

Se preparó r5 `evidence/SPEC006-Q023-20261204-r5.tar.gz`, SHA-256 `9176F6556871AF57658562AB742283EDF017ED57088CBA7A4C6FA61ADF1E3448`. El envío autorizado al runbook/mac (`Enviar`, `192.168.3.182`) no alcanzó el host: SSH `Permission denied`, exit 255. El binario corregido no está desplegado y el retest Faro de la consulta sintética no se ha ejecutado. **T072 permanece FAIL** hasta PASS HTTP/resultado en DEV. Siguiente paso exclusivo: el custodio/operador del contexto que ya tiene acceso aprobado al runbook debe ejecutar r5 desde ese contexto o restablecer el acceso de despliegue existente; después Development repite únicamente la misma consulta. Evidencia: `evidence/DEV-Q023-T072-Dapper-fix-20261204.md`. No se avanzó el smoke completo ni T073.

### Actualización posterior — r5 desplegado y corrección focal confirmada

**2026-12-04 · America/Mexico_City.** El PO entregó la salida del runbook `Enviar`: r5 quedó desplegado en `mantarraya-dev`, Docker construyó imagen `sha256:240361c72b956f1f024b0e08e1e660707d782acd61ed602cfe49d8f442dde192`, y el runbook terminó con “Despliegue DEV validado por Swagger” para release `9176f6556871af57658562ab742283edf017ed57088cba7a4c6fa61adf1e3448` (paquete SHA `9176F6556871AF57658562AB742283EDF017ED57088CBA7A4C6FA61ADF1E3448`).

Development comprobó Swagger HTTP 200 y ejecutó únicamente `Dame los roles de la aplicación SPEC006CHAT68QA_APP_A` contra el API DEV con identidad QA. Login/chat/logout = 200; intención APPLICATION_ROLE; el rol sintético esperado aparece; `X-Faro-Agent-Calls=0`; hash de respuesta `08A42066FE1F1D273357EBE32F50D813D4C115AFD7AB57D4AC68B3A7DE4362AD`; ventana UTC `2026-12-04T14:16:56.4536573+00:00`–`2026-12-04T14:16:56.7464471+00:00`; la respuesta no incluyó Request-Id. Evidencia saneada `evidence/DEV-Q023-T072-focused-retest-20261204.json`; runner `tools/Invoke-Q023-T072FocusedRetest.ps1`.

**Resultado:** `PASS_FOCUSED_T072`; la excepción Dapper ya no se reproduce en esta consulta y la corrección queda confirmada focalmente. El criterio completo T072 de 19 direcciones/11 explicaciones permanece pendiente y no se ejecutó aquí; `READY_FOR_QA=NO`. No se inició T073, smoke completo ni cierre, conforme al alcance de esta asignación.

## DEV-006-Q023-T072 — corrección de filtro de aplicación en direcciones inversas

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Se reprodujo que Q023-06 y Q023-16 pedían aclaración de aplicación por un `Detail` mojibake, pese a que el procedimiento había recibido el filtro de aplicación explícito. Se corrigió `AdditionalApplicationMatches` para no invalidar esos dos resultados de origen ROLE cuando el detalle no es interpretable; el filtro SQL permanece obligatorio. Las relaciones con ámbito legible de otra aplicación conservan su rechazo.

La regresión `InverseRoleAppFilter` cubre las dos direcciones y texto de detalle no decodificable. `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore`: Q022 (3/3 casos de especificación) y Q023 (7/7) PASS, compilación completada. El ejecutable completo reporta pruebas ajenas a Q022/Q023 que fallan por rutas absolutas ausentes en `D:\Proyectos\specs`, `D:\Proyectos\API` y `D:\Proyectos\Database`; no se tocaron. Evidencia completa: `evidence/DEV-Q023-T072-unit-after-fix2-20261204.txt`.

No se atribuye PASS HTTP a este cambio. `fix01` tuvo staging mixto y falló el build; `fix02` fue rechazado por el control remoto debido a rutas de `Properties`, antes de extraer o construir. Su temporal puede seguir en el directorio DEV de cargas y debe retirarse por SHA antes de otro envío. La llave limitada sólo permite `status/pull/stage/deploy`; Development no puede ejecutar limpieza remota por su cuenta. `fix03` usa un staging limpio con 143 entradas y 0 rutas prohibidas, SHA-256 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`; aún no preparado/enviado. El paso operativo exacto y seguro está en `evidence/DEV-Q023-T072-inverse-role-app-filter-20261204.md`.

**Estado Development:** lógica/cobertura local corregidas; integración total T072 permanece BLOCKED en limpieza específica del upload rechazado, despliegue de fix03, retest de los dos casos y matriz API 30/30. No se inicia T073 hasta T072 PASS.
## DEV-006-Q023-T072 — candidato fix03 y matriz de integración PASS

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Development reporta el candidato `SPEC006-Q023-T072-20261204-fix03.tar.gz`, SHA-256 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`, preparado y enviado mediante el runbook a `mantarraya-dev`. Resultado del runbook: build correcto; desplegado únicamente el contenedor DEV; Swagger validado. Imagen candidata/release `mantarraya-dev:rel-8923178e71a80a12e33fe1b5634cd225ddb4d7ac2b275b37d6d293f4a7cec64d`, digest `sha256:4d30c8acff054610b70f21401e647e17c2606ae273af23f6b066a632bea5d1af`.

Los casos Q023-06 y Q023-16 pasan individualmente en API: HTTP200, intención correcta, marker sintético visible, Foundry=0. Después, la matriz API T072 completó 30/30 PASS (19 resultados de datos + 11 explicaciones/límites), `SwaggerStatus=200`, `LoginStatus=200`, `LogoutStatus=200`, `FoundryNonZeroCount=0`. Evidencias: `evidence/DEV-Q023-T072-focused-inverse-retest-20261204.json` y `evidence/DEV-Q023-T072-api-matrix-fix03-20261204.json`.

Verify final ejecutado read-only después de la matriz, con principal esperado y fixture sintético completo: `VERIFY_PASS MarVirtualDb_Dev marvirtual_dev company=1;apps=3;orphan_apps=1;users=4;roles=6;screens=6;company_apps=4;app_users=14;user_roles=6;role_screens=6;devices=1`. Sin Load/Reset/DML. Regresión técnica local Q022 3/3 y Q023 7/7 PASS; el runner agregado tiene fallos no relacionados en tests de otros productos por rutas absolutas ausentes. Focal técnico/evidencias reunidas en `evidence/DEV-Q023-T072-fix03-release-20261204.md`.

**Dictamen:** T072 PASS; preflight y smoke de Development sin bloqueos Q023. Handoff a Coordinator/Tester queda habilitado para QA independiente T073 desde Angular con `localhost:4200` y proxy `/api` al candidato exacto. Development no reporta T073 como propio y no recomienda todavía cierre de SPEC006.
## DEV-006-Q023 T073-FIX04 — correcciones y retest API previo a QA

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Development. **Estado:** `READY_FOR_QA` para retest independiente de Tester; QA previa sigue `FAIL` hasta ese dictamen.

Se atendieron ambos hallazgos de T073 en la fuente oficial `D:\Proyectos\API_dev`:

- Para `SCREEN_ROLE/RIGHT_TO_LEFT`, Mantarraya conserva la consulta sin ámbito si puede ser unívoca. Tras comparar filas estructuradas, cuando detecta más de una identidad de rol y falta aplicación, pregunta cuál aplicación y muestra las candidatas distinguidas por el campo de ámbito. La aplicación explícita mantiene sólo su coincidencia. Así se corrige el caso `SPEC006CHAT68QA_ADMIN` sin volver inválido el caso no ambiguo de gramática Q022.
- La presentación relacional genera la referencia seleccionable con entidad tomada del intent tipado y una identidad opaca temporal basada en campos estructurados de la fila cuando el SP no trae `LeftIdentity`/`RightIdentity`. `CreateReference` emite un GUID por entidad/ámbito para la respuesta. No se analizan textos renderizados, no se exponen IDs de SQL y no se persiste la referencia. Sin cambios SQL, Angular, diseño, permisos o producción.

**Regresiones locales:** `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -- --filter 'SPEC006'` → **57/57 PASS**, incluyendo los 9 tests Q023, la aclaración sólo ante homónimos reales, filtro explícito por aplicación, la matriz gramatical Q022 y referencia ROLE tipada con ID opaco. Salida: `evidence/DEV-Q023-T073-local-regressions-20261204.txt` (SHA-256 `483821F9006F619274E212B8A43060E1469340043EC664534FFCB53E87A76544`). Build Docker `Preparar` completó; conserva advertencias preexistentes de paquetes/análisis.

**Candidato/deploy:** baseline de fuente activa descargada a `D:\Proyectos\API_dev\comparaciones\20261204-Q023-fix04-baseline` (tar SHA-256 `5361C088BAA049347B251E0E78592CA2E70A15C862A6CCE8C3A4F0F2CEB19A17`). Comparación con la fuente Windows: Auth 115 archivos activos y dos diferencias intencionales (`RagMarVirtualController.cs`, `RagMarVirtualSelectablePresentation.cs`); Utilerias 6/6 y AlphaInventory 2/2 idénticos. Staging limpio desde esa referencia, con sólo los dos cambios. Paquete `SPEC006-Q023-T073-20261204-fix04.tar.gz`, SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`; `Preparar` y `Enviar` completados para `mantarraya-dev`, mismo SHA. Tag `mantarraya-dev:rel-90f09ac12ccd76074d67a67d0e3817d8c621207707424e75b59f3ee6bdb0b6da`. El runbook reportó `Despliegue DEV validado por Swagger`; comprobación posterior `Estado` también confirmó Swagger.

**Retest Development T072** contra fix04: API matrix **30/30 PASS** (19 resultados + 11 explicaciones), Swagger/login/logout HTTP 200 y Foundry=0. Evidencia `evidence/DEV-Q023-T072-api-matrix-fix04-20261204.json` (SHA-256 `273B900A04AC0EF65DF3A4FB99E5F54BBD76DAAA8F89E0D63C643E0FE651B6A7`). Runner `tools/Invoke-Q023-T072ApiMatrix.ps1`, invocación:

```powershell
.\handoffs\006-portapapeles-visual-chat\tools\Invoke-Q023-T072ApiMatrix.ps1 -CandidateSha256 90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA -EvidenceTag fix04
```

No se ejecutó Load/Reset/DML. La consulta de homónimos y el click→caja deben repetirse ahora por Tester independiente desde Angular con la nueva candidata; esto no está acreditado por las pruebas locales ni por T072 API. Paquete: SHA indicado arriba; rollback manual conserva la imagen DEV anterior conforme al runbook. No se inició cierre de SPEC006.

## DEV-006-Chat68 fix04 — diagnóstico focal de 13 HTTP 503

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Developer. **Alcance:** únicamente diagnosticar los 13 errores del retest Chat68; no se avanzó T073, smoke completo ni cierre.

En el candidato `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`, el diagnóstico focal reprodujo los 13 HTTP 503 de los casos `11, 16, 17, 18, 20, 21, 22, 25, 26, 36, 37, 38, 65`. Todos devolvieron `ACCESS_DATA_UNAVAILABLE`, sin Request ID en la respuesta y con `X-Faro-Agent-Calls=0`. Login/logout HTTP 200 y Verify read-only del fixture PASS antes/después. Evidencia saneada por caso: `evidence/DEV-Chat68-503-diagnosis-20261204.md` y `evidence/DEV-Chat68-503-diagnostic-r2-20261204.json`.

La excepción se origina en la rama SQL del controlador (`RagMarVirtualController`); la fuente activa descargada de DEV coincide con `API_dev`. El runbook `Estado` confirma Swagger en Mac, pero los forwards Windows `127.0.0.1:11433` y `:15009` no responden. La evidencia HTTP no revela el `SqlErrorNumber`, por lo que la causa concreta de SQL sigue indeterminada. No se modificó código ni se añadió una regresión especulativa. Los 13 casos conservan `FAIL` hasta corregir y cotejar resultados reales.

**Bloqueo / acción:** el operador con Docker CLI en la Mac debe devolver las líneas filtradas de `docker logs --since 2026-12-04T17:58:00Z --timestamps mantarraya-dev 2>&1 | grep -F 'RAG-MarVirtual SQL operation failed.' | tail -n 30`; sólo se necesita la hora y el número SQL ya registrado, sin credenciales. Tras identificarlo, Developer reproduce la consulta sintética, aplica una corrección concreta, añade regresión y retesta los 13 casos. No hubo cambios en DEV en esta asignación.

## DEV-006-Chat68 fix01 — corrección SQL de errores 51602/51605

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Developer. La revisión de `MARVIRTUAL.Chat_ExploreAccess` activo encontró que el allow-list no incluía `ROLE_DESCRIPTION`, `USER_EMAIL` ni `USER_PHONE` (causa de SQL 51602). La validación además requería siempre `ApplicationQuery` para `ROLE_USER`, incluso para todos los roles de un usuario a través de varias aplicaciones; y requería `SubjectQuery` para `APPLICATION_USER/RIGHT_TO_LEFT`, incluso para un listado filtrado por aplicación (causas 51605).

Migración aditiva y guardada aplicada sólo en `MarVirtualDb_Dev` con principal `marvirtual_dev`: `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\011_Q023_Chat68QueryContracts.sql`, SHA-256 `9EB7A3276232E336DBE01FCE6642EB7DE80D5EC10F7D653936CD6633C3365125`. Verificación posterior de la definición: SHA-256 `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`. No se alteraron tablas/datos ni permisos, no se reconstruyó API y no se tocó producción. Rollback manual con guarda post-image: `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\011_Rollback_Q023_Chat68QueryContracts.sql`, SHA-256 `1B5DAE5804F51676B4E553DB7D2362428A442A86F8589FADB480646A6E0D6226`; no ejecutado.

Se agregó la regresión `Chat68SqlExplorerContracts`; `dotnet run --project Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -- --filter SPEC006` terminó **58/58 PASS**. Retest de Development desde Angular DEV, API runtime fix04 (SHA `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`) y SP migrado: los 13 casos (`11,16,17,18,20,21,22,25,26,36,37,38,65`) ya devuelven HTTP 200 con intent/result estructurados y Foundry=0. Fixture Verify before/after y login/logout PASS. Evidencia `evidence/DEV-Chat68-503-fix01-20261204.md` y JSON de 13 casos SHA-256 `11C117002CCD0C144CB890C3C5E6EDA454B1A6288EEEF7C64DF4F0E85E9817CE`.

**Dictamen Development:** corrección técnica del 503 PASS en DEV. No equivale a cotejo funcional ni a QA independiente: el JSON no retiene cada valor exacto ni el contacto sintético visible, por lo que el `FAIL` original de Tester se conserva hasta retest/cotejo independiente. El handoff requiere que Tester compruebe los 13 resultados frente a expected result/e-R y registre su propio dictamen. T073, smoke completo y cierre no se iniciaron.

## DEV-Chat68 — comparador de solo lectura para casos 18/20/21/22/65

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Development. Candidata fix04 SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`, SP 011 en DEV.

Se preparó `tools/Compare-Chat68FocusedReadOnly.ps1`. El script toma la respuesta visible desde el portapapeles y coteja su set/conteo de etiquetas con `MARVIRTUAL.Chat_ExploreAccess` en `MarVirtualDb_Dev`, utilizando el principal DB DEV y la aserción FARO_ADMIN del procedimiento. Todo el contenido esperado/visible se mantiene en memoria; el único resultado imprimible son caseId, scope, expectedCount, actualCount y exactMatch. No hace llamadas `/chat`, no ejecuta DML/Load/Reset ni muta permisos. Parser de PowerShell 5.1 comprobado: `PARSE_OK`.

No se ejecutó aún el cotejo de datos; se requiere que Tester vuelva a producir las respuestas desde Angular DEV sobre fix04, copie cada respuesta y corra el comando documentado en `evidence/DEV-Chat68-readonly-comparer-20261204.md`. No se infiere `exactMatch` de las corridas previas porque guardaron solo conteos/HMAC y no retienen la respuesta cotejable. Los cinco PARTIAL originales permanecen hasta que Tester publique la salida saneada y su dictamen independiente.

## DEV-006-Chat68 fix05 — resolver relaciones, contexto y selección de homónimos

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Development. **Alcance:** sólo corrección de los 12 casos funcionales asignados (23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63 y 64). Se conservaron sin modificación las decisiones SQL/SP, permisos, datos, Angular, Foundry, login, diseño y producción. No se ejecutó T073 ni el retest de Tester.

**Correcciones:** la consulta bare «Roles» respeta el contexto vigente usuario/aplicación, después de las consultas explícitas de catálogo global; «¿A qué aplicación pertenece esta pantalla?» usa únicamente el sujeto de un contexto válido SCREEN_ROLE/LTR o APPLICATION_SCREEN/RTL; las opciones homónimas se conservan como elementos USER seleccionables con etiquetas diferenciables y texto de inserción del username exacto. Los IDs de selección son opacos y efímeros, generados en la respuesta; no se expone ni inventa `Users.Id`. La aclaración verificó el contenedor correcto `SelectableContent.Items`.

**Regresiones propias:** `Spec006Q023RelationTests.Chat68FailedQueryRegressions` verifica consultas por pantalla y aplicación, ambas direcciones, preguntas con contexto de pantalla y rol+app, filtro explícito de usuario/aplicación, seguimiento «Roles» frente al catálogo global explícito y referencias USER distintas para dos usernames homónimos. La regresión LocalDB ejercita consultas sintéticas, «Todas» sin perder compañía, selección username y continuación de la pregunta pendiente. Ambos comandos no llamaron Foundry en la cobertura Chat68 focal.

**Resultados:** el filtro `dotnet run --no-restore --project Mantarraya.Auth.Api.Tests -- --filter "Chat68 failed queries"` pasa **2/2**. La suite LocalDB (`--spec005-local D:\Proyectos\API_dev`) muestra el caso nuevo `SPEC006 Chat68 directed-query regression cases use the synthetic SQL fixture` en PASS, dentro de 61 PASS y 1 FAIL ajeno: `descripción de rol User se consulta directamente y se filtra por ELFARO` (HTTP 503). La base fue LocalDB temporal; no se conectó ni mutó DEV. La suite `--filter SPEC006` resulta **59 PASS / 1 FAIL** por el test de gramática común Q022 para “Dame roles de usuario QA-Registro-42 en la aplicación QA-APP”; no se tocó el parser central ni se amplió este encargo para corregirlo. Evidencias focales y límites: `evidence/DEV-Chat68-functional-fix05-20261204.md`, `DEV-Chat68-fix05-focal-tests-20261204.txt`, `DEV-Chat68-fix05-localdb-summary-20261204.txt` y `DEV-Chat68-fix05-broad-suite-limits-20261204.txt`.

**Candidato:** staging basado en el snapshot activo fix04, reemplazando únicamente `RagMarVirtualController.cs` y `RagMarVirtualSelectablePresentation.cs`. Paquete `evidence/SPEC006-Chat68-fix05.tar.gz`, SHA-256 `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`. `Preparar` PASS; imagen `mantarraya-dev:rel-eb511ae95da899ed02d53b8d48cb93d33f84554b470e259253158fb6a883dc80`, manifiesto `sha256:b036aaa609e8e638d0fe5bd02f3ec7fd4a462a503e53a7b8a1192ea8a0dd42dd`. El runbook confirmó que la API activa no cambió. **No se ejecutó Enviar**; fix04 sigue siendo el candidato activo. Build conserva advertencias de dependencias/análisis existentes.

**Dictamen Development:** regresiones focales de código PASS; no equivale a QA. Los 12 casos continúan con el dictamen original `FAIL` hasta que Tester ejecute el cotejo independiente desde Angular en el candidato que quede activo. Q023/T072/T073 y Q020/CT no fueron alterados ni avanzados por esta asignación.

| Pendiente | Responsable | Estado / condición | Evidencia / siguiente paso |
|---|---|---|---|
| Activar fix05 en DEV si Coordinator confirma la secuencia de liberación | Coordinator / custodio DEV | Pendiente; `fix04` permanece activo, paquete fix05 ya preparado | Paquete SHA arriba. Usar `Enviar` sólo bajo los gates del flujo SDD; luego verificar versión activa. |
| Retest independiente de casos Chat68 23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63 y 64 | Tester | `FAIL` conservado; requiere que fix05 esté activo y un retest Angular con su evidencia propia | Ejecutar el flujo/cotejo caso por caso; no usar los PASS Development como QA. |
| Fallo LocalDB de descripción de rol para ELFARO | Development | `FAIL` no perteneciente a los 12 casos de esta asignación | Diagnosticar por tarea separada; no se cambió para mantener acotado el alcance. |
| Falla de matriz gramatical común Q022 | Coordinator → Development | `FAIL` fuera de los 12 casos; requiere priorización y fila propia | El error exacto está en `DEV-Chat68-fix05-broad-suite-limits-20261204.txt`. |


## DEV-006-Chat68 fix05 — envío a Mantarraya DEV

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Development. **Resultado:** paquete fix05 verificado por SHA-256 y enviado con el runbook autorizado. La salida de Enviar informó Despliegue DEV validado por Swagger para SHA EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80; la comprobación posterior Estado confirmó Mantarraya DEV: Swagger responde en la Mac. Estado no expone SHA/tag activo, por lo que la identidad del artefacto se acredita con la verificación del paquete y la salida de despliegue. Hubo un primer curl: (52) Empty reply from server; el runbook completó la validación y Swagger respondió en la comprobación posterior. No se ejecutó QA de Tester. Evidencia saneada: evidence/DEV-Chat68-fix05-deploy-20261204.md.

| Pendiente | Responsable | Estado / evidencia | Siguiente paso |
|---|---|---|---|
| Retest independiente Angular de casos 23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63 y 64 | Tester | Pendiente; fix05 desplegado, SHA reportado por Enviar y Swagger confirmado por Estado | Ejecutar y cotejar cada caso contra expected/e-R; mantener dictámenes FAIL hasta evidencia |
| Falla LocalDB de descripción de rol ELFARO y fallo de matriz común Q022 | Coordinator / Development (según priorización SDD) | Pendientes separados, fuera del alcance fix05 | No mezclar con este retest; conservar como filas abiertas en el estado Coordinator |


## DEV-006-Chat68 fix06 — caso 55 homónimos sin roles

Evidencia: evidence/DEV-Chat68-case55-fix06-20261204.md. Corrección técnica y regresión 2/2 PASS. Se despliega a mantarraya-dev el paquete SHA-256 1E3B615CB292AF3B4DD825C793FD6C9859071DFE69A8CCFF6856736F82853B3F; Enviar reportó validación Swagger y Estado confirmó Swagger disponible. El caso 55 conserva FAIL hasta retest independiente Tester desde Angular. Los casos 42/63 siguen BLOCKED; no se avanzaron otros gates ni cierre.


## DEV-006-Chat68 fix07 — caso 55 homónimos sin roles

Evidencia vigente: evidence/DEV-Chat68-case55-fix07-20261204.md. Sustituye al paquete preliminar fix06, no usar fix06 para QA. Regresión homonyms: 5/5 PASS. Paquete fix07 SHA-256 F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C; Preparar, Enviar y Estado terminaron con Swagger disponible en mantarraya-dev. El caso 55 sigue FAIL hasta retest independiente Angular de Tester. Casos 42/63 siguen BLOCKED; ningún otro gate avanzado.

## DEV-006-Chat68 fix08 — corrección del caso 55 sin despliegue

Evidencia: `evidence/DEV-Chat68-case55-fix08-20261204.md`. Causa: el fallback de fix07 consultaba `APPLICATION_USER/RIGHT_TO_LEFT` con filtro de sujeto y aplicación, combinación rechazada por el contrato actual del SP 011. La corrección consulta `APPLICATION_USER/LEFT_TO_RIGHT` con sujeto, sin filtro SQL de aplicación, y recorta las filas a la aplicación explícita antes de construir las dos referencias USER; conserva `ROLE_USER` pendiente. Regresión focal 2/2 PASS y contrato SQL estático 1/1 PASS; compilación de staging 0 errores/64 advertencias preexistentes. Paquete local `evidence/SPEC006-Chat68-case55-fix08-20261204.tar.gz`, SHA-256 `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`, 143 entradas sin rutas prohibidas. `NO_DESPLEGADO`: no se ejecutaron Preparar/Enviar ni QA; fix07 sigue activo. El FAIL de Tester queda sin cambios hasta retest independiente. Casos 42/63 siguen BLOCKED.

## DEV-006 Chat68 caso 55 — fix08 desplegado (2026-12-04)

La candidata fix08 se preparó y envió a `mantarraya-dev` únicamente. SHA del paquete antes de Preparar/Enviar y después: `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`. Tag reportado `mantarraya-dev:rel-4eee0ab7b7828bd90a9e5ae39d045528190f02057e9569d6d20c8b1ef7d04041`; `Enviar` indicó Swagger válido y el `Estado` posterior confirmó que Swagger responde. El primer curl interno reportó `(52) Empty reply`, pero la verificación final del runbook pasó; no hubo rollback reportado. Detalles, hashes de imagen y secuencia en `evidence/DEV-Chat68-case55-fix08-release-20261204.md`.

**Estado funcional:** despliegue técnico confirmado; el FAIL Tester del caso 55 sigue vigente hasta retest Angular independiente. Development no ejecutó QA. Casos 42 y 63 no se modificaron.

## DEV-006 — diagnóstico de acceso a logs del HTTP 503, caso 55 fix08

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Responsable:** Developer. **Estado técnico:** `BLOCKED` para identificar causa raíz; el dictamen funcional de Tester permanece `FAIL`.

**Fuente del fallo:** `evidence/TESTER-Chat68-case55-fix08-summary-20261204.json`: tres intentos Angular/API HTTP 503 entre `2026-12-04T22:26:58.684Z` y `2026-12-04T22:29:01.632Z`; `X-Faro-Agent-Calls=0`, sin respuesta visible ni referencias, correlation ID `NO_DISPONIBLE`.

**Comprobaciones Development:** ejecuté `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Estado`; el runbook detectó la Mac `192.168.3.182`, informó `Mantarraya DEV: Swagger responde en la Mac` y terminó con exit code `0`. La identidad SSH configurada para el runbook está presente. El Docker CLI no está disponible en el entorno Windows actual. La inspección de solo lectura del wrapper confirma que la llave limitada acepta `status`, `pull`, `stage` y `deploy`, sin comando para consultar logs. No intenté SSH fuera del wrapper, ni `docker exec`, ni cambios de permisos/infraestructura.

**Bloqueo concreto:** Swagger/API están accesibles, pero el canal aprobado no habilita la lectura de logs y no hay Docker CLI local. La causa del 503 no puede determinarse sin el registro del contenedor en la ventana UTC. No se infiere una causa ni se propone una corrección especulativa. No se ejecutaron SQL/SP, datos, regresiones, build o despliegue.

**Acción mínima para desbloquear:** el operador que ya dispone de Terminal y Docker en la Mac entrega salida saneada del contenedor en la ventana indicada. El PO informó previamente que puede ejecutar comandos Docker desde Terminal Mac; el runbook sólo identifica el usuario de sistema `snivper`, no una persona física adicional. Comando read-only sugerido y límites en `evidence/DEV-Chat68-case55-fix08-log-access-20261204.md`. Antes de compartir, retirar cualquier token, secreto o dato personal. No se necesita correlation ID ni nueva telemetría de Tester.

**Candidato/despliegue:** sin cambio de candidato; fix08 sigue siendo el candidato reportado activo. No se ejecutaron `Preparar` ni `Enviar`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Entregar log filtrado y saneado del contenedor DEV para la ventana `22:26:50–22:29:10 UTC` | PO (Vladimir) | Pendiente; la lectura de logs no está disponible por el wrapper SSH limitado | Sí: ejecutar en Terminal Mac el comando read-only citado en `evidence/DEV-Chat68-case55-fix08-log-access-20261204.md` y compartir sólo salida saneada. |
| Identificar excepción, causa y corrección focal si procede | Developer | Espera líneas de log; caso55 sigue FAIL | No; continúa al recibir la evidencia. |
| Retest focal caso55 desde Angular | Tester | No habilitado; sin candidato corregido | No; espera la corrección/candidato y handoff de Coordinator. |

Evidencia de la comprobación de acceso: `evidence/DEV-Chat68-case55-fix08-log-access-20261204.md`. No se declara `READY_FOR_QA`.

## DEV-006 caso55 fix09 y T055 — 2026-12-04

Evidencia completa en `evidence/DEV-SPEC006-case55-T055-fix09-20261204.md`. Root cause 51605 confirmada: APPLICATION_USER/LEFT_TO_RIGHT requería filtro de aplicación según SP011, mientras que BuildRoleHomonymLookup lo borraba. La corrección conserva el filtro y recorta coincidencias a la aplicación explícita. Build PASS sin errores; regresiones Q023 9/9, Chat68 focal 2/2, Q020 18/18 PASS. Se preparó y envió fix09 a Mantarraya DEV: paquete SHA-256 A7AD21BF332A7F4D86C8DA180DDBB9F4682E8179629947EC698DEAD8C2FACEE5; Swagger validado por Enviar y Estado. La consulta sintética real desde el proxy API DEV devolvió aclaración con dos referencias USER seleccionables, códigos sintéticos USER01/USER02 y Foundry=0; evidencia evidence/DEV-case55-fix09-repro-20261204.json. T055 repetido sobre el mismo SHA: consulta directa Foundry=0 y fallback con error tipográfico, exactamente una llamada v4, retry ACCEPTED y resultado SQL sintético esperado; evidencia evidence/DEV-Q020-T055-fix09-20261204.json, resultado PASS_SMOKE_ONLY. No se cambia el FAIL de Tester: faltan prueba Angular independiente del clic/no envío y gates globales. No se editó CURRENT_TASK, TEST_REPORT ni QA_COVERAGE; SPEC006 sigue abierto.



## SPEC006 candidata API 391cdad — LocalDB y T055 (2026-12-04)

Evidencia detallada y tabla siguiente paso: `evidence/DEV-SPEC006-final-391cdad-localdb-and-t055-20261204.md`. Se reprodujo y corrigió la prioridad determinista de `ROLE_DESCRIPTION` frente a `APPLICATION_ROLE`; filtro sintético a `ELFARO` presenta `Faro QA`. Regresión focal y LocalDB completa PASS. Build y suites: SPEC006 62/62, SPEC005 35/35, SPEC004 7/7, Q022 5/5, Chat68 2/2 y selección de homónimos email-only 1/1 PASS. Paquete API desplegado: SHA-256 `391CDAD144B7ABA2206047A514A4BF61662241E2012FFC919290E7C511A55AA0`, tag `mantarraya-dev:rel-391cdad144b7aba2206047a514a4bf61662241e2012ffc919290e7c511a55aa0`. Sin embargo, smoke T055 real en proxy Angular/API DEV dio 503 `ACCESS_DATA_UNAVAILABLE` en las tres consultas (Foundry 0,0,1); login/logout 200. T055 queda FAIL. El SQL-error de runtime no es visible por el wrapper SSH permitido (status/pull/stage/deploy); queda pendiente que el operador Mac devuelva el log filtrado indicado en la evidencia. No se marcó PASS ni se inició QA Angular independiente.

## SPEC006 Chat68 caso55 — diagnóstico exacto 51605 en fix08 (2026-12-04)

El análisis del paquete fix08 `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041` confirmó que `BuildRoleHomonymLookup` pasaba `ApplicationQuery = null` en una llamada `APPLICATION_USER/LEFT_TO_RIGHT`; el SP Q023 lanza 51605 cuando falta ese filtro. La corrección `ApplicationQuery = roleIntent.ApplicationQuery` está presente en el snapshot activo posterior a 391cdad. Regresión Development `Chat68 failed queries preserve context, app filters and selectable homonyms`: 1/1 PASS. Detalle saneado y limitaciones: `evidence/DEV-Chat68-case55-fix08-51605-root-cause-20261204.md`. No se atribuye a esta ruta el HTTP 503 de T055, cuyo diagnóstico sigue abierto; el FAIL Tester del caso55 no cambia por prueba de Development.

## SPEC006 fix10 — causa 8144, relaciones Chat68 y smoke T055 (2026-12-04/05 UTC)

Se corrigió en API el envío del octavo parámetro `IncludePresentation` al contrato Q023 de siete parámetros. La presentación de `ROLE_DESCRIPTION` conserva nombres de aplicación con los listados autorizados existentes, sin cambio SQL/SP; LocalDB lo verifica. En Q022 se cubren los marcos seleccionados de Chat68 40/41/48, direcciones, filtros y separación de chip rol-aplicación.

Build: PASS, 0 errores (6 advertencias NU1902/NU1903). Suites: SPEC006 63/63, SPEC005 35/35, SPEC004 7/7, LocalDB 62/62. Candidata API fix10 desplegada sólo a Mantarraya DEV: paquete SHA-256 `CA427CD47F698CDAFF360218EDBAD2834A26FBA910DAC3516525A29D9E2C2E1E`; tag `mantarraya-dev:rel-ca427cd47f698cdaff360218edbad2834a26fba910dac3516525a29d9e2c2e1`; manifest `sha256:673d8998dd881a2503b79dbeeb6f7aae25b5d3ea1d232344416dce7b29f0f0e1`. `Enviar` y `Estado` validaron Swagger.

T055 por API normal tuvo tres respuestas 200: catálogo directo Foundry=0, caso directo vacío Foundry=0, fallback `reintentar` Foundry=1 y retry ACCEPTED con resultado SQL sintético correcto; `PASS_SMOKE_ONLY`. Evidencia `evidence/DEV-Q020-T055-fix10-20261204.json`. La consulta API focal del caso55 devuelve aclaración y dos refs USER email-only con Foundry=0; verificación corregida PASS en `evidence/DEV-case55-fix10-repro-20261205.json`. El primer checker FAIL (`evidence/DEV-case55-fix10-first-checker-20261205.json`) esperaba identificadores USER01/02, contrario a Q-011; se corrigió la expectativa a dos refs email-only sin guardar valores. QA Angular independiente todavía debe comprobar selección/no envío en 55 y las relaciones 40/41/48. No se declara T055 global, READY_TO_CLOSE ni cierre SPEC006. Reversión manual exacta y gates en `evidence/DEV-SPEC006-fix10-8144-T055-20261205.md`.

Git de API_dev: NO_DISPONIBLE; git -C D:\Proyectos\API_dev status --short reportó que no es un repositorio Git. No se inicializó Git ni se creó commit; el artefacto se identifica por SHA-256.

## SPEC006 caso48 — causa concreta y fix11 preparada (2026-12-04/05)

QA independiente en fix10 confirmó selección real del rol y aplicación sin solicitudes automáticas, luego `ROLE_USER` HTTP 200, Foundry 0, cero filas aunque el fixture espera USER04. Causa reproducida: el código del chip de rol termina en `SPEC006CHAT68QA_APP_A`, pero la app seleccionada inserta el nombre `SPEC006CHAT68QA App A`; la separación literal del sufijo no coincidía y API consultaba con el rol compuesto. Regresión inicial FAIL reproduce los filtros incorrectos. Parser central ahora compara identidad normalizada alfanumérica, separa sólo sufijo de aplicación coincidente con filtro explícito, conserva nombre original del filtro. Build PASS 0 errores; SPEC006 63/63, LocalDB 62/62 y Q022 selected chips 1/1 PASS.

Fix11 preparado contra snapshot actual fix10: tar SHA `C83AA57059486EC15FBE2D1FAA7A9B65F8271881CC23659DD52D3BBA0D475679`, tag candidato `mantarraya-dev:rel-c83aa57059486ec15fbe2d1faa7a9b65f8271881cc23659dd52d3bba0d475679`, manifest `sha256:cd561f8daa4c7d5c062860e59a714d49f30d3cb5a1ed199476b934d6804be841`. `Preparar` pasó; no se ejecutó `Enviar` por instrucción de coordinar antes. Caso48 sigue FAIL en fix10. Falta coordinación para enviar exactamente este SHA a DEV; tras desplegar, Development valida la consulta real contra API DEV antes del handoff QA Angular. Evidencia completa en `evidence/DEV-Chat68-case48-fix10-rootcause-fix11-20261205.md`; TEST_REPORT/CURRENT_TASK no se editaron.

### Actualización Developer — fix11 desplegada y reproducción API caso48 (2026-12-05 UTC)

Tras la nota de preparación anterior, el runbook autorizado completó `Enviar` del paquete fix11 a Mantarraya DEV. El SHA-256 del paquete se comprobó de nuevo después del envío y permanece `C83AA57059486EC15FBE2D1FAA7A9B65F8271881CC23659DD52D3BBA0D475679`. El tag runtime reportado por `Preparar/Enviar` es `mantarraya-dev:rel-c83aa57059486ec15fbe2d1faa7a9b65f8271881cc23659dd52d3bba0d475679`, manifest `sha256:cd561f8daa4c7d5c062860e59a714d49f30d3cb5a1ed199476b934d6804be841`. `Enviar` validó Swagger y `Estado` confirmó disponibilidad. No se hizo rollback.

Prueba focal posterior por la ruta normal del proxy Angular/API DEV, con login/logout de QA mantenido en el almacén local y sin guardar credenciales: pregunta de rol sintética SPEC006CHAT68QA_ADMIN filtrada por SPEC006CHAT68QA App A. Salida: login 200; consulta 200; intent `ROLE_USER`; `X-Faro-Agent-Calls=0`; presentación `results`, un grupo/una fila visible con marcador sintético USER04; logout 200. Evidencia saneada: `evidence/DEV-case48-fix11-api-repro-20261205.json`. El conteo `Users` legado de la respuesta es 0 porque esta relación se renderiza en `Presentation.Groups`; la presentación contiene un elemento y se verificó el marcador esperado. El análisis local no halló una referencia USER estructurada para acreditar que el elemento de salida sea seleccionable, así que Development declara sólo `PASS_API_FOCAL` para la regresión de filtro/una fila y no sustituye la prueba Angular de Tester. Caso48 conserva su FAIL histórico de fix10 hasta dictamen independiente sobre fix11; no declarar QA_PASSED ni cierre.

Utilidad reproducible: `tools/Invoke-Case48DevRepro-fix11-20261205.ps1`; realiza una consulta, reporta sólo metadatos/booleanos y hash de respuesta, y no persiste tokens/secretos. Rollback manual al candidato API inmediatamente anterior fix10, únicamente si Coordinator lo solicita: ejecutar `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Enviar -Paquete D:\Proyectos\API_dev\staging\SPEC006-Chat68-fix10-20261204.tar.gz` y después `-Accion Estado`; no se ejecutó.

No se tocaron SQL/SP, fixture/datos, Angular, permisos, Foundry ni producción. `TEST_REPORT.md` y `CURRENT_TASK.md` quedan para Tester y Coordinator. Siguiente paso: handoff de Coordinator a Tester para retest Angular de caso48 sobre API fix11; verificar el resultado esperado y cualquier criterio visual/seleccionable. Caso48 no se promueve por la prueba de Development.

**Addendum de evidencia estructurada (2026-12-05 00:34 UTC):** un traversal corregido detectó 1 referencia estructurada `USER`, con `entityId` y `insertionText` presentes. Los booleanos de auditoría señalan `AdminRoleVisible=true`, `ApplicationAppAVisible=true`, `UserReferenceInsertionEmailOnly=false`; el grupo y su item también son 1/1. El primer extractor de metadatos era poco profundo y no detectó esa referencia anidada. La respuesta presenta un item USER04, pero el insertionText no coincide con el correo QA sintético; valor omitido por privacidad. Así, esta evidencia prueba el retorno de fila tras fix11 y las menciones de rol/aplicación, pero no el criterio de inserción correo-only ni selección en Angular. No realicé otro cambio; caso48 continúa sujeto a QA y al criterio aprobado de selección.

## T056 Q020 — contexto de interpretación y prueba DEV (2026-12-05 UTC)

### Diagnóstico y contenido estático

La causa observable en el contrato de llamada es que Foundry v4 no devolvía una reformulación aceptable para el catálogo sin perder el identificador/filtros de la consulta sintética. Se documentó antes de editar el request el texto de contexto estático y cada ampliación en `evidence/DEV-Q020-T056-static-context-20261205.md` (SHA-256 `38F6A1B1700B5125F442074858BC4BE1BD4FB204B30C4199732AC1AFDE3F73AC`). El texto mantiene la pregunta literal, menciona las seis entidades/relaciones aprobadas, conserva filtros y pide aclaración si hay ambigüedad. No manda filas SQL, IDs, cajas seleccionadas, credenciales ni historial; no se modificó el agente/Azure.

### Candidatas y resultados reales por API

| Candidato | SHA de paquete / runtime | Prueba exacta T056 por API normal | Resultado |
|---|---|---|---|
| fix13 | Paquete `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459`; manifest `sha256:665a83b83112d940572fa0326c98cb2c68eb64ae33498abbc1439bf10c1fca4e` | HTTP200, login/logout 200, Foundry=1, acción `aclarar`, `NOT_REQUESTED`, 0 grupos/ítems | FAIL. Evidencia `evidence/DEV-Q020-T056-fix13-agent-smoke-20261205.json`, SHA `3200A76B7788BE5F3E3AD188E941B43667CD33F4C6ABA90F7D7321D612C2DD10`. |
| fix14 | Paquete `ACFBB2984582BBBA8E24426F4D294B19D302E04B5F4B5D9D3E331846BE59A6A6`; runtime classifier `0C17048AD1C2DDC4950CD8A799AF36BAC4DCCF643F1E335DCDC139DEF7EB1EFA` | HTTP200, Foundry=1, acción `reintentar`, `FILTER_REJECTED`, 0 grupos/ítems | FAIL. Evidencia `evidence/DEV-Q020-T056-fix14-agent-smoke-20261205.json`, SHA `E3EFC10D479FF762581A5DACA03FF505E172795A3F5E82769032B103F9ECA260`. El mensaje saneado del agente preguntó si REVANNCHA era aplicación, sin persistir respuesta cruda. |
| fix15 temporal instrumentada | Paquete `4B21CC51E996A2B658207C8ABB7C67F258D8A0D045CB52F6515A2913CEC85E0A`; manifest `sha256:0fe4b93ac8386ac7202879ad6de6aa60bfe6d73c1c02db0ec12e8ba0f161fed1` | Una ejecución exacta: HTTP200, Foundry=1, acción `reintentar`, `FILTER_REJECTED`, 0 grupos/ítems | FAIL. Diagnóstico en memoria: `userIdentifierPreserved=false`, `applicationFilterPreserved=false`, `otherExplicitIdentifiersPreserved=false`, `rejectionReason=USER_IDENTIFIER_NOT_PRESERVED`. No se registró el valor de correo ni la pregunta/reformulación. Evidencia `evidence/DEV-Q020-T056-fix15-diagnostic-20261205.json`, SHA `887342012ABCAC2F05DE70A340401A4D2597E197DD14D002060DB0B88EC98E40`. La instrumentación transitoria se retiró antes del candidato siguiente. |
| fix16 limpio | Paquete `573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76`; runtime classifier `7CAC107D52669337F99F21D2B4C00CFFC387AEA3BC78149B76ACD8B9762AB3D0` | Pregunta exacta: “Qué roles tiene el usasario [correo sintético] en REVANNCHA?”; HTTP200, Foundry=1, `reintentar`, `FILTER_REJECTED`, 0 grupos/ítems; login/logout 200 | FAIL. La telemetría diagnóstica está ausente del runtime readback. Evidencia `evidence/DEV-Q020-T056-fix16-clean-smoke-20261205.json`, SHA `BF1F3157F280FB8EAF112C05F2BBD4D1B648EA35AC9879D1A8451A0A1BB206C7`. |

`USER_IDENTIFIER_NOT_PRESERVED` es la causa comprobada del rechazo en la candidata instrumentada: la validación de filtros del catálogo evitó consultar SQL. No se cambia ni se deshabilita esta guarda. El smoke limpio posterior siguió rechazado; el texto estático reforzado no consiguió que v4 produjera una propuesta aceptable para el catálogo. No hay evidencia de resultado SQL, así que T056 permanece FAIL y no se habilita QA sobre esta candidata.

### Regresiones, despliegue y reversión

En `D:\Proyectos\API_dev` compilaron 0 errores; suite SPEC006 65/65 PASS, LocalDB SPEC005 62/62 PASS y SPEC004 7/7 PASS en la versión limpia fix16. El intento de suite global falló 16 verificaciones de otras SPEC por rutas/repositorios externos ausentes bajo `D:\Proyectos`; no se contabiliza como PASS ni se atribuye a T056. La instrumentación temporal se ejercitó con la regresión local SPEC006 (filtro no preservado se rechaza y no expone valores); en fix16 el código de instrumentación se retiró y la guarda original sigue intacta.

fix13, fix14, fix15 temporal y fix16 limpio se enviaron solamente a `mantarraya-dev` con el runbook. Para fix16, Preparar/Enviar conservaron el SHA `573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76`; `Enviar` validó Swagger y `Estado` posterior informó Swagger disponible. El pull read-only de la fuente activa verificó que el clasificador runtime coincide con el SHA local y que los encabezados diagnósticos no están presentes. Se observó un `(52) Empty reply` durante el reinicio del contenedor; la verificación final del runbook y el smoke posterior completaron. No hubo rollback.

Reversión manual disponible a fix14 limpio si Coordinator la requiere: `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Enviar -Paquete D:\Proyectos\API_dev\staging\SPEC006-case48-q020-context-fix14b-runbook-20261205.tar.gz`, verificar el SHA esperado `ACFBB2984582BBBA8E24426F4D294B19D302E04B5F4B5D9D3E331846BE59A6A6`, y después ejecutar `-Accion Estado`. No se ejecutó.

No se cambiaron SQL/SP, datos, fixtures, permisos, Angular, diseño, login, Foundry/Azure, infraestructura o producción. Caso48 (follow-up explícito USER04 + App A) y caso42 se mantienen en filas separadas: no se mezclaron con este cambio ni sus dictámenes se modificaron. `TEST_REPORT.md` y `CURRENT_TASK.md` quedan para Tester/Coordinator. T056, T055 completo, QA_PASSED y READY_TO_CLOSE no se declaran PASS.

### Caso42 — consulta canónica read-only en fix16

Coordinator confirmó que la frase canónica es exactamente `¿Qué pantallas tiene HINEBA?` (HINEBA como aplicación). Development la envió por la ruta proxy normal, sin parámetros adicionales ni acceso directo a SQL/SP: HTTP200, intent `APPLICATION_SCREEN`, Foundry=0, grupos=1, ítems=4, login/logout=200. El marcador esperado mínimo `SPEC006CHAT68QA_SCREEN` no aparece; dictamen Development `PARTIAL_EXPECTED_MARKER_ABSENT`, no PASS ni exactMatch. Evidencia saneada `evidence/DEV-Chat68-case42-canonical-fix16-20261205.json`, SHA-256 `731BE05F574F210445921F3467E525AB58115669495238EA0871EADA00EC9C16`. Este resultado reemplaza cualquier inferencia anterior de “API vacía” tomada del intento con la pregunta más amplia `Dame las pantallas de la aplicación HINEBA con sus códigos`, que no era el caso canónico. No se cambió fixture/dato ni se consultó SQL directamente. El conjunto esperado completo sigue pendiente de la fuente read-only autorizada indicada por Coordinator; el API smoke de 4 filas no acredita la salida completa. Tester ya reportó caso42 Angular como PARTIAL con 4 ítems y marcador presente en la evidencia independiente, por lo que las capas no se consolidan ni se sobrescriben: Coordinator/Tester deben reconciliar la diferencia contra la misma candidata.


## SPEC006 fix12 Q-011 / caso48 y caso42 expected (2026-12-05 UTC)

Ver evidencia detallada en `evidence/DEV-Chat68-case48-fix12-q011-email-only-20261205.md`. El root cause de Q-011 era que la proyección ROLE_USER usaba username/display name en la etiqueta de referencia USER; se añadió resolución read-only USER_EMAIL y display/inserción email-only manteniendo EntityType/ID. Build PASS; SPEC006 64/64, SPEC005 35/35, SPEC004 7/7 y regresión Q-011 PASS. fix12 fue desplegada solo a Mantarraya DEV: paquete SHA `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF` antes/después; tag `mantarraya-dev:rel-a6008831bc186c3974e3ac57a00649128fa5f70364b85fa895f4106c59d2e0cf`, manifest listado `sha256:65bff66b551a726e516f18bbe8916319251567becaac308786ace41fe22c6523`; Enviar validó Swagger y Estado confirmó disponibilidad. API smoke normal proxy para caso48: HTTP200, ROLE_USER, Foundry0, grupo/item 1/1, rol/aplicación visibles, una ref USER con entityId e insertionText email-only; PASS_API_FOCAL. QA Angular independiente sigue pendiente y FAIL histórico Tester no cambia. Caso42 T067 Verify y metadata read-only PASS, pero la consulta API APPLICATION_SCREEN devuelve grupos/items vacíos; expected set no acreditado, código marcador ausente, BLOCKED_EXPECTED_API_EMPTY, evidencia saneada `evidence/DEV-Chat68-case42-expected-screens-readonly-20261205.json`. No hubo SQL/SP/DML/fixture ni cambios de datos. Rollback manual fix11 documentado en evidencia; no ejecutado. No se modificaron CURRENT_TASK/TEST_REPORT ni se promovió QA/cierre.

## SPEC006 caso42 — expected-set SQL y cotejo exacto con API fix16 (2026-12-04 · America/Mexico_City; ejecuciones 2026-12-05 UTC)

Se ejecutó el preflight prescrito por `handoffs/WORKFLOW.md` y luego una lectura autenticada read-only de `MARVIRTUAL.Chat_ExploreAccess` en `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal/usuario efectivo `marvirtual_dev`. El operador se autenticó por la cuenta QA ELFARO ya guardada en el almacén local autorizado; sus claims se usaron únicamente en memoria para satisfacer la autorización del SP y no se escribieron. No se usó `sa`, no se ejecutó DML/Load/Reset ni se alteró SP o fixture.

La consulta pidió `APPLICATION_SCREEN`, dirección `LEFT_TO_RIGHT`, filtro explícito de aplicación `HINEBA`, y seleccionó sólo pantallas activas. SHA-256 del texto SQL ejecutado (incluidos parámetros de operador efímeros; el texto/IDs no se persisten): `B6115AF4F2F80E9527769A9D2D682781456D86F9E625BF329BDF20C6D394DDE0`. El catálogo DEV actual devuelve 4 códigos activos: `CatalogoFamilias`, `CatalogoMarca`, `ConsultaCatalogo`, `SPEC006CHAT68QA_SCREEN`; el marcador está presente. `MARVIRTUAL.Chat_ExploreAccess` tiene `modify_date` reportado por SQL `2026-12-04T19:06:20.570` (zona del servidor no inferida) y definición SHA-256 `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`.

En una ejecución nueva de la frase canónica exacta `¿Qué pantallas tiene HINEBA?` sobre la API fix16 (`573F15492BF74161A756441BF43ABCFE2C36138081885339885134A3FDAD3A76`), se compararon en memoria las cuatro etiquetas esperadas leídas del SP contra `presentation.groups.items` y las referencias estructuradas SCREEN (`text`, `DisplayLabel`, `InsertionText`), normalizando únicamente la etiqueta. Resultado: HTTP 200, `APPLICATION_SCREEN`, Foundry=0, grupos=1, ítems=4, `allFourExpectedLabelsPresent=true`, `markerLabelPresent=true`, `extraItems=false`, `ExactMatch=true`; login/logout 200. Evidencia saneada `evidence/DEV-Chat68-case42-reconcile-fix16-v4-20261205.json`, SHA-256 `BFA0A1C91A73528941F19F9E6E3DE5325C43F6F4D1C2C2343FEB94F9DE912FED`. Utilidad reproducible `tools/Compare-Case42ExpectedSet-fix16-ReadOnly.ps1`, SHA-256 `7E80F96BC6A85CCA4DFB9765F33CDD83E7F500945147DA88BDB27086F8C2FFC3`; resultado SQL-only `evidence/DEV-Chat68-case42-expected-set-T067-v2-20261205.json`, SHA-256 `4261EDC94861C4F3A4C8EAB1D051C1BF811F9FD414F052CC4BB0204D8161AE91`.

**Corrección de interpretación de evidencia anterior:** `evidence/DEV-Chat68-case42-canonical-fix16-20261205.json` informaba `ExpectedMarkerVisible=false` porque el primer comprobador buscó el código literal `SPEC006CHAT68QA_SCREEN` en la salida de una pregunta que no solicitaba códigos. Ese booleano no comparaba el `syntheticLabel` ni la etiqueta de la referencia estructurada y fue un falso negativo de comprobación; no demuestra que falte la fila. Se preserva el resultado original, y el cotejo estructurado de esta sección lo supersede. La respuesta Tester fix12 (4 ítems y marcador de etiqueta presente) es congruente en ese criterio, aunque su evidencia no hizo exactMatch. Development acreditó ahora el exactMatch para fix16; el dictamen QA Tester de caso42 permanece PARTIAL hasta retest independiente sobre la candidata vigente y su expected-set completo. No se cambió el candidato, el catálogo ni los dictámenes Tester.

Los intentos iniciales de preparar el comparador combined fallaron antes de obtener resultado por incompatibilidades de `sqlcmd`/PowerShell y por construir el comando antes de materializar en memoria los claims. No generaron escritura en SQL. El intento final ejecutó el preflight y SP con ambas expresiones GUID válidas; query y resultado exitosos están identificados arriba. No se reportan hashes de esos intentos fallidos como evidencia funcional.

## T056 Q020 — estructura Responses y forwarding del mensaje del agente (2026-12-05 UTC)

La revisión del request confirmó que el código anterior concatenaba contexto y pregunta como una sola cadena `input`. Se cambió primero a un mensaje `developer` general separado y la pregunta original literal como mensaje `user` (fix17). La regresión local comprobó la estructura, literalidad de la pregunta, una llamada, `store=false`, `tool_choice=none` y override v4. Resultados locales: Q020 19/19 PASS y SPEC006 65/65 PASS.

Smoke real fix17 por la ruta normal del proxy/API: login/logout 200, chat 200, Foundry=1, acción `reintentar`, `FILTER_REJECTED`, 0 grupos/ítems. T056 sigue **FAIL**: la reformulación no pasó las validaciones de identificador/filtros y no hubo operación SQL. Evidencia saneada `evidence/DEV-Q020-T056-fix17-structured-input-smoke-20261205.json`.

Se ensayó una segunda estructura documentada, fix18: el mismo contexto estático en el campo Responses `instructions`, con la pregunta literal como `input`. Sin ampliar el contexto. Build, Preparar y Swagger pasaron, pero el smoke de la API del agente versionado devolvió HTTP 503 y código seguro `FOUNDRY_REQUEST_REJECTED`; la respuesta de la API no permite atribuir una causa más específica. Evidencia `evidence/DEV-Q020-T056-fix18-response-instructions-code-20261205.json`. Se hizo rollback manual a fix17; paquete SHA `968876A7CB7FEF1C8907950532D9BAB7BEB581FB9D31EB306D9A376D205DAFF7` comprobado sin cambio; `Estado` confirmó Swagger. No se tocó el agente/Azure, guard, SQL/SP, datos, fixtures ni permisos.

La auditoría booleana del retry rechazado en fix17 confirmó `AnswerNonEmpty=true`, `AnswerEqualsGenericFallback=false`. El código de la rama rechazada entrega `agent.MensajeAlUsuario` a `SaveAnswer`; el texto se mantuvo fuera de la evidencia. La respuesta, por tanto, usa el mensaje natural del agente en esa rama; no convierte el caso T056 a PASS porque no entrega resultado SQL esperado.

El detalle, hashes de paquetes, snapshots, evidencias y límite de compatibilidad está en `evidence/DEV-Q020-T056-fix17-18-structured-input-outcome-20261205.md`. T056 conserva **FAIL**. El cambio que falta para intentar cumplir la expectativa es una decisión de alcance del PO: autorizar modificar instrucciones del agente v4 en Foundry, o aceptar la aclaración natural como resultado alternativo cuando el agente no preserva los filtros. No se relajó el guard ni se intentó otro payload no documentado.

## Caso42 — mapeo read-only código → etiqueta visible (2026-12-05 UTC)

Para completar el cotejo independiente de Tester, Development volvió a ejecutar `MARVIRTUAL.Chat_ExploreAccess` en `MarVirtualDb_Dev` por `127.0.0.1,11433`, con el principal `marvirtual_dev` y la aplicación QA ELFARO, usando la dirección `APPLICATION_SCREEN / LEFT_TO_RIGHT` y el filtro explícito HINEBA. El preflight confirmó la base/principal; la definición del SP conserva el SHA `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`. Resultado read-only: 4 pantallas activas, mapeo de códigos a etiquetas:

| ScreenCode | Etiqueta visible (RightName) |
|---|---|
| `CatalogoFamilias` | `Familias` |
| `CatalogoMarca` | `Marcas` |
| `ConsultaCatalogo` | `ConsultaCatalogo` |
| `SPEC006CHAT68QA_SCREEN` | `SPEC006CHAT68QA Screen HINEBA` |

Evidencia saneada: `evidence/DEV-Chat68-case42-screen-code-labels-readonly-20261205.json`, SHA-256 `EF0424FD0B943CE0EC8024E678B86E3CE79BB4D2AA73DDDFF6F37EFEA7AAFF56`. Hash de consulta `BC75020A5EC8954C3D50C74E4575599908FB9BB1DBDED0E608E780350BB50601`; la evidencia contiene solo códigos y etiquetas de catálogo, sin IDs ni PII. Utilidad reproducible `tools/Read-Case42ScreenCodeLabels-ReadOnly.ps1`, SHA-256 `FCC0CF8FD822C0410CDA7B3708B5752DCDD3A816AF8ACDA19E2C8F5F65CBC5EA`; parser PowerShell 5.1 `PARSE_OK`, ejecución `READONLY_PASS`, login/logout 200. Snapshot previo del reporte: `evidence/snapshots/DEV_REPORT-before-case42-screen-labels-20261205.md`, SHA-256 `BDFE7982C7286F28FBF826BC89F37B44231AA4A08555DCA8847FD59DB8EAD0A1`.

Este es expected data para que Tester coteje de forma independiente el resultado visible en Angular sobre la candidata correspondiente. Development no cambia el dictamen ni declara PASS de Tester.

## T056 Q020 — preflight de editabilidad de `faro-control-accesos` v4 (2026-12-05 UTC)

Se verificó la vía oficial de administración de Foundry antes de cualquier cambio. Las versiones guardadas son inmutables; actualizar la definición de un agente existente crea una versión nueva. `PATCH /agents/{name}` sirve para configuración/ruteo del endpoint y no edita las instrucciones persistidas de v4. El caller Mantarraya conserva `x-agent-version-override: 4`; por tanto, no se pueden ajustar esas instrucciones en sitio manteniendo v4 por una operación soportada.

No se ejecutó operación de escritura, no se creó/publicó v5, no se modificó endpoint/routing, API, modelo, deployment, identidad/RBAC, SQL ni producción. Evidencia: `evidence/DEV-Q020-T056-Foundry-v4-immutability-preflight-20261205.md` (solo lectura, con referencias oficiales y snapshot previo). Resultado `BLOCKED_VERSION_IMMUTABLE`.

Para continuar hace falta decisión de alcance del PO que autorice crear/publicar `faro-control-accesos` v5 en Foundry DEV y cambiar el override de Mantarraya de 4 a 5, o aportar un mecanismo oficialmente soportado para editar in situ las instrucciones persistidas de v4. Hasta entonces no hay despliegue ni nuevo smoke, y T056 conserva FAIL.
## Caso48 — seguimiento explícito USER + aplicación, fix correctivo — 2026-12-04 · America/Mexico_City

- **Causa confirmada:** en fix12 la consulta posterior al seleccionar el usuario USER04 y componer “¿Qué roles tiene [correo USER04] en la aplicación App A?” terminaba como APPLICATION_ROLE/LEFT_TO_RIGHT, Foundry=0. El parser ROLE_USER reconocía el patrón, pero TryResolveExplicitUserRoleQuestion no consideraba el correo explícito un identificador USER; al rechazar ese resultado, el parser relacional amplio interpretaba “roles ... en aplicación” como listado de roles de la aplicación y perdía el filtro del usuario.
- **Cambio acotado:** correo explícito cuenta como usuario identificador en TryResolveExplicitUserRoleQuestion; la aplicación se recupera del span original, preservando el filtro escrito/insertado. No se modificó SQL/SP, datos/fixtures, permisos, Foundry, Angular, diseño, login, producción ni infraestructura fuera del runbook DEV. Se conserva Q-011 email-only.
- **Regresión:** Mantarraya.Auth.Api.Tests/Spec006Q023RelationTests.cs, prueba “SPEC006 Q023 selected role chip plus explicit application keeps users-of-role direction”: correo USER + App A → ROLE_USER/RIGHT_TO_LEFT, correo y aplicación explícitos preservados; contexto previo APPLICATION_ROLE no sobrescribe la consulta. También ROLE chip + aplicación → ROLE_USER/LEFT_TO_RIGHT con ambos filtros. Focal 1/1 PASS; suite SPEC006 66/66 PASS.
- **Referencia previa:** Mantarraya-Dev.ps1 -Accion Traer descargó comparaciones/20261204-195054/Mantarraya-Mac-20261204-195054.tar.gz, SHA DF42BDA8FE518982617354BA0E7E9FF3E8764A6055BB7EE4250913F23E6C41E5. Staging nuevo se derivó de la referencia activa y sustituyó sólo el controlador afectado.
- **Candidata:** paquete D:/Proyectos/API_dev/staging/SPEC006-case48-direction-20261204.tar.gz; SHA 7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E, comprobado antes de Preparar, antes de Enviar y después. Tag mantarraya-dev:rel-7c520f14aa64f383f0ac5490c1fa13a9057c439273a2cc75c4cb5c6571cc0c3e. Manifest de Preparar sha256:a225c8153b74103a558f14bc21b3c23c3b11a52050dadf2bc5acdf3d10d3545f; manifest de Enviar sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615; config sha256:855ecff3892aac5df1592d4193dd078f388466fdecb4812ddd6c1c01979e5c64. Preparar/Enviar validados por runbook; una respuesta Empty reply ocurrió durante el reinicio y el health check siguiente pasó. Estado posterior confirmó Swagger; no hubo rollback.
- **Smoke API normal DEV:** herramienta reproducible tools/Invoke-Case48UserRoleSmoke-20261204.ps1; login/logout 200, consulta por proxy Angular localhost:4200/api 200, ROLE_USER, Foundry=0, presentation results, 1 grupo/1 ítem, marcador del rol y App A visibles. Resultado PASS_API_FOCAL. Evidencia saneada evidence/DEV-Chat68-case48-direction-20261204.json, que guarda sólo conteos/booleanos y SHA de respuesta, no consulta cruda, correo, filas ni IDs.
- **QA/rollback:** Tester conserva su FAIL histórico hasta retest independiente en Angular sobre esta SHA; smoke API no acredita el recorrido seleccionar/insertar/no-enviar. No se ejecutó rollback. La versión previa conocida era fix17; si Coordinator ordena reversión, localizar y verificar el tag retenido mantarraya-dev:prev-* correspondiente a este envío frente a esa referencia y seguir Q020_ROLLBACK_MANUAL.md; no elegir una imagen por suposición. Procedimiento no es fallback automático.
- **Handoff/evidencia:** diagnóstico, prueba y pasos están ampliados en evidence/DEV-Chat68-case48-direction-fix-20261204.md.


## T056 Q020 — preparación local del pin v5 y bloqueo de autoría Foundry (2026-12-04)

El pin API 4→5 está preparado localmente contra la fuente activa DEV recién traída. Build PASS; Q020 19/19 y SPEC006 66/66 PASS. La fuente activa usa el mensaje developer estático más la consulta literal del usuario; se retiró de la copia local una modificación experimental no desplegada del formato del request. El delta local modifica sólo x-agent-version-override a 5; no se empacó ni desplegó porque la versión v5 aún no existe.

T056 está BLOCKED_FOUNDRY_V5_CREATION: en el entorno no hay API/portal Foundry ni ejecución docker exec; el runbook remoto admite únicamente Traer/Preparar/Enviar/Estado. No se usó sesión personal de Azure. La identidad de runtime probada en T052 demuestra invocación, no autoría. La documentación Foundry requiere Foundry User en el proyecto para crear/administrar agentes; Foundry Agent Consumer sólo interactúa con endpoints. El operador autorizado existente de Foundry DEV debe crear v5 en el mismo agente/proyecto, manteniendo faro-chat y tools, con instrucciones aprobadas. No se solicita ni se modifica RBAC.

Evidencia, hash de fuente activa, comandos/resultados locales y siguiente paso con responsables: evidence/DEV-Q020-T056-v5-preflight-20261204.md. Snapshot previo: evidence/snapshots/DEV_REPORT-before-T056-v5-preflight-20261204.md SHA-256 '3BB88F924961037E79848B75E5ABDE4F3E068BBFAEEDE996E962123D47D6607D'. No hay candidata API empaquetada, deploy ni smoke v5; T056 conserva FAIL.


## T056 Q020 — paquete pin v5 preparado, sin envío (2026-12-04 · America/Mexico_City; ejecución 2026-12-05 UTC)

Development volvió a traer la fuente activa antes de preparar el paquete y cotejó el mapeo Docker: API 118/118, Utilerias 6/6 y Hineba.AlphaInventory 2/2. La única diferencia de fuente es `FoundryRagChatIntentClassifier.cs`, con `x-agent-version-override` local `5` frente al `4` activo. Traer SHA `1B3C5FF70FDF14B5E2D9A0CDAF3A354F207D5A33840C3B0F8F1D169E410D7E58`.

Empaquetado y `Preparar` completados. Paquete `SPEC006-Q020-v5-pin-20261204-201640.tar.gz`, SHA-256 `407A0939EB8EFA5160A1940A423B0881E59B85402E33E65E2084F4B6C805B026`, 126 archivos; manifest SHA `6E3B55FDE261A8A6C5B1627A9D742597799CC0E87D9F1DDCC3F6766ADCA4E540`. Tag candidato `mantarraya-dev:rel-407a0939eb8efa5160a1940a423b0881e59b85402e33e65e2084f4b6c805b026`; digest OCI list `sha256:882fdc4d28cf0932170de8e6169094397160caacb36225a43b5f68b026bc7aaa`, config `sha256:e07f006403f21895e2f7719609f5add21c5416cfcf4cad85973adacfbc448f60`. El SHA se mantuvo idéntico antes/después de Preparar. El runbook reportó `Imagen preparada, API sin cambios`; no se ejecutó `Enviar` y runtime continúa en v4. Build de Docker terminó sin errores; mantiene advertencias ImageSharp/nulabilidad ya observadas.

T056 queda `BLOCKED` para smoke y QA hasta que un operador existente con `Foundry User` confirme que v5 está creada/publicada y disponible. No hubo acceso Foundry ni cambios a RBAC, v4, `faro-chat`, endpoint, tools, SQL/datos, infraestructura o producción. Evidencia detallada: `evidence/DEV-Q020-T056-v5-prepare-20261204.md` (snapshot previo `evidence/snapshots/DEV_REPORT-before-T056-prepare-20261204.md`, SHA `6DCD3014F76C3953692F534C29CFBBA1C42B14888CC761B996BE1860F5E0A07B`).

## T056 — verificación de estado del runtime, sólo Estado (2026-12-04 · America/Mexico_City)

Se ejecutó una sola acción del runbook, `Mantarraya-Dev.ps1 -Accion Estado`. Terminó con código 0; detectó túnel a `192.168.3.189` y reportó `Mantarraya DEV: Swagger responde en la Mac`. `Estado` no expone SHA, tag ni manifest del runtime, por lo que la salida no confirma identidad exacta de imagen. El último envío documentado sigue siendo fix13/case48 SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`, tag `mantarraya-dev:rel-7c520f14aa64f383f0ac5490c1fa13a9057c439273a2cc75c4cb5c6571cc0c3e`, manifest de Enviar `sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615`; no se ha enviado otro paquete desde ese despliegue. La candidata pin5 fue sólo preparada, con salida `API sin cambios`; no se activó. Por tanto, fix13 es el último estado conocido/documentado, pero digest activo no es verificable con la acción Estado disponible.

No se ejecutaron Traer, Enviar, smoke, Docker, reinicio ni cambios. Evidencia: `evidence/DEV-Q020-T056-runtime-state-20261204.md`; snapshot previo SHA `751352A52D157AA08D66DC7C4B5A9EFEAD7835A3275F385687235BC2B3155E69`.

## Chat68 caso03 / Q-011 — proyección USER email-only (2026-12-05 UTC)

**Estado:** corrección local y verificación técnica PASS; candidato DEV no desplegado. El dictamen QA histórico de caso03 en fix12 permanece FAIL hasta el retest independiente de Tester sobre una candidata confirmada.

**Root cause confirmado en el código:** `Chat` sólo solicitaba el mapa de correos con el flujo anterior asociado a ROLE_USER/LEFT_TO_RIGHT. Para APPLICATION_USER/LEFT_TO_RIGHT la respuesta pasaba por `ProjectAnswer` y `AddSelectableContent` sin mapa; la etiqueta USER predeterminada mostraba nombre/username y eso se convertía en `insertionText`. La referencia estructurada seguía existiendo, pero incumplía Q-011.

**Corrección local acotada:** se generalizó la resolución de correos para las entidades USER presentes en cualquiera de los extremos de la relación. La proyección email-aware muestra correo en lugar de nombre/username y crea la referencia seleccionable USER con `entityId`, `displayLabel` e `insertionText` preservados cuando existe correo válido; si falta correo, muestra “Correo no registrado.” y omite la referencia seleccionable para no filtrar username/nombre. ROLE_USER conserva su comportamiento email-only previo. No se tocaron SQL/SP, datos/fixtures, permisos, Foundry, Angular/diseño/login, secretos, infraestructura ni producción.

**Regresión reproducible:** desde `D:\Proyectos\API_dev`, `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter Q011` → 2/2 PASS (`ROLE_USER` existente y `APPLICATION_USER` caso03). La prueba valida resultado, correo-only, tipo USER, ID no vacío, `displayLabel`/`insertionText`, y la ruta sin email sin referencia ni fuga del username. `dotnet build Mantarraya.sln --no-restore` → build correcto, 0 errores, 6 advertencias preexistentes NU1902/NU1903 de ImageSharp.

**Límites/evidencia:** esta regresión llama la proyección real con filas sintéticas en memoria; no ejecuta SQL ni HTTP/Angular y no acredita el click-no-send del cliente. El candidato activo no cambió y no se desplegó. Un paquete API futuro debe volver a prepararse desde la fuente activa incorporando este delta; el paquete pin5 previamente preparado no contiene ni activa este cambio y no debe reutilizarse como candidato sin reempaquetar y recalcular SHA.

**QA/handoff:** Tester debe retestar caso03 en Angular en el candidato que Coordinator confirme: USER visible sólo como correo, referencia USER seleccionable con identidad estructurada, inserción sólo del correo y selección sin envío. Conservar FAIL histórico hasta ese dictamen. Snapshot anterior del reporte: `evidence/snapshots/DEV_REPORT-before-case03-q011-20261205.md`.

## Reempaquetado pin v5 con Q-011 caso03 — 2026-12-05 UTC

Se reempaquetó la candidata pin5 con la corrección local de caso03/Q-011 a partir de una extracción fresca de la fuente activa DEV. El paquete es SPEC006-case03-q011-pin5-20261205.tar.gz, SHA-256 C03C2094C68675C8C589969E36602DE077D70DAC3F459C116F942DE444144467; 126 archivos. Manifiesto `vidence/SPEC006-case03-q011-pin5-20261205-manifest.json, SHA DAEDD01910FB13AAE3F5811162B19D87933E807BA02C69CD20DFAF644CEE96CA.

Preparar pasó: tag mantarraya-dev:rel-c03c2094c68675c8c589969e36602de077d70dac3f459c116f942de444144467, manifest list sha256:7dbd884de4b4798e2e03fb99ffdc40f57835626ba3e80a9a37f49c999af8d523, config sha256:99ff54db7ae1afcba7a73967166545910ae16f1037fea842cdf34c26bf8d6e66; SHA del tar idéntico antes y después. El runbook informó “Imagen preparada, API sin cambios”. Estado confirmó Swagger y Traer posterior verificó que el runtime continúa con override v4. No se ejecutó Enviar, reinicio ni cambio runtime. La candidata no debe activarse hasta confirmación del operador Foundry DEV autorizado de v5 publicada. Evidencia completa: `vidence/DEV-case03-pin5-reprepare-20261205.md. Snapshot previo: `vidence/snapshots/DEV_REPORT-before-case03-pin5-reprepare-20261205.md, SHA-256 $snapSha.

## Chat68 fix13 — diagnóstico/regresiones locales casos 10, 15, 34, 35, 49, 50, 54 y 56 (2026-12-04)

Se confirmó y corrigió localmente el enrutamiento determinista para ocho FAIL reportados por Tester en la candidata fix13. Las causas concretas fueron: frase de USER→APPLICATION no cubierta (10), typo de regex `roles?` para “rol” singular (15), precedencia de la gramática relacional general sobre los parsers explícitos de rol compuesto/filtro de aplicación (34–35), deíctico “esta aplicación” retenido como parte del filtro tras insertar el chip (49), precedencia del parseo general sobre el seguimiento contextual “este usuario” (50), búsqueda nominal sin la variante “busca a [nombre]” (54), y ausencia de una frase determinista USER→pantallas visibles con aplicación explícita (56). Se preservan los spans de nombres/códigos, el tipo de operación y filtros; el cambio de precedencia de roles está acotado a aplicaciones conocidas para que Q023 central conserve el resto de casos.

Regresión agregada en `Mantarraya.Auth.Api.Tests/RagMarVirtualExplorerTests.cs` (`Chat68TargetedFix13IntentsResolveDeterministically`). Verificaciones: `dotnet run --project Mantarraya.Auth.Api.Tests -- --filter "Chat68 targeted fix13 intents"` PASS 1/1; suite `--filter SPEC006` PASS 68/68; `dotnet build Mantarraya.sln --no-restore` correcto, 0 errores (6 avisos existentes de ImageSharp y otros avisos existentes de nulabilidad/obsolescencia). Evidencia: `evidence/DEV-Chat68-targeted-fix13-diagnosis-20261204.md`.

## Candidata combinada Chat68 + Q-011, pin v5 — Preparar solamente

Se consolidaron los ocho arreglos locales de Chat68 (10, 15, 34, 35, 49, 50, 54 y 56), Q-011/caso03 email-only y el encabezado de versión del agente fijado en 5. El pin permanece sin activar en runtime. Build y pruebas locales: focal 1/1, suite SPEC006 68/68; `dotnet build Mantarraya.sln --no-restore` terminó con 0 errores y avisos preexistentes. El paquete `D:\Proyectos\API_dev\staging\SPEC006-chat68-q011-pin5-fixes-20261204.tar.gz` tiene SHA-256 `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`; manifiesto SHA-256 `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`. `Preparar` informó “Imagen preparada, API sin cambios”; no se ejecutó Enviar, reinicio ni smoke. La candidata no está desplegada y el runtime continúa con v4 hasta que el operador autorizado de Foundry DEV confirme la v5. Evidencia detallada y OCI hashes: `evidence/DEV-Chat68-q011-pin5-combined-prepare-20261204.md`.

Caso51 conserva FAIL sin parche especulativo: falta el fragmento saneado de logs DEV del tramo UTC `2026-12-05 01:46:04–01:46:26`, con tipo/código de excepción, a cargo del operador autorizado de Mantarraya DEV/PO.

## T056 v5 — verificación de candidata y preflight del endpoint — 2026-12-04 21:44 America/Mexico_City

`Estado` del runbook confirmó `Mantarraya DEV: Swagger responde en la Mac`. El nuevo `Traer` de referencia activa produjo SHA `31FFB9D9FBAE727ADD19491014825CD7DC82AF5D5BF6DE9ACBB6D0E2352F93D6`; los 118 archivos API son iguales por texto normalizado al paquete fix13 SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`. Contra esta base, el candidato combinado preparado tiene exactamente tres diferencias previstas: controlador (ocho correcciones locales + Q-011), proyección USER email-only y pin `x-agent-version-override: 5`. Inventarios cotejados: API 118/118, Utilerias 6/6, AlphaInventory 2/2; el resto del contenido coincide. El paquete sigue SHA `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`, manifest SHA `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`; no se modificó desde Preparar. El candidato refleja el código oficial `API_dev` para los tres archivos modificados.

Regresiones repetidas sobre ese código: Chat68 focal 1/1 PASS; SPEC006 68/68 PASS; `dotnet build Mantarraya.sln --no-restore` 0 errores, con avisos preexistentes. La imagen `rel-d6bb8ca5...` está preparada; no se ejecutó `Enviar` ni se cambió el pin activo, que continúa en v4.

El PO confirmó que v5 existe, pero hace falta una llamada real al endpoint para acreditar su respuesta antes de desplegar el pin. El wrapper SSH restringido no permite `docker exec`. Se preparó el runner directo app-only `tools/T056-v5-preflight/T056-v5-preflight-mac.sh`, SHA `177EC952CCC8C9A46F483DA045760C3E75F39E6373A4CB6823800491965E9EF2`. Hace una única petición directa Responses con el header v5 y pregunta sintética; imprime sólo estado, acción, hash y booleanos de conservación, no SQL, tokens ni texto del agente. Bash `-n` y el payload embebido pasaron integridad; la ejecución local Windows produjo `IDENTITY_UNAVAILABLE` antes de HTTP, sin usar sesión personal. El paso manual es copiar el runner a `~/Downloads` de Mac y ejecutar `/bin/sh "$HOME/Downloads/T056-v5-preflight-mac.sh"`; sólo JSON `PASS`, HTTP 200, acción `reintentar`, correo/app preservados permite continuar a `Enviar`. Evidencia completa: `evidence/DEV-Q020-T056-v5-candidate-verify-20261205.md`.

Al recibir PASS, Development continúa con Enviar del paquete exacto a `mantarraya-dev`, luego smoke por API normal (catálogo directo: Foundry 0; T056: una llamada, un retry aceptado en el mismo catálogo, resultado sintético esperado). Ante fallo funcional, rollback manual al paquete fix13 SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`/pin v4. Tester aún no se inicia. Caso51 conserva FAIL hasta recibir logs saneados con excepción/código. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-Q020-T056-v5-candidate-verify-20261205.md`, SHA `99BC02AFCBA006522D131CB00E7DF229FF06F6FE96212D5E0000023BE1B640A8`.

## T056 v5 — corrección del parser del preflight — 2026-12-05 America/Mexico_City

El primer runner usado por PO recibió HTTP 200 con `EnvironmentCredential` en versión solicitada 5, pero clasificó la salida como `INVALID_RESPONSE`. La respuesta incluía un ítem `reasoning`; el runner lo rechazó, mientras que el parser de producción permite `message`/`reasoning` e ignora reasoning. Esto es un desajuste del instrumento, no evidencia de que el agente haya fallado. Hash de la respuesta del primer preflight: `172B2D4079B13DDBE7BC8F3D9BAF74347CBD762A9340DACB0E4999A5F1597903`.

Se actualizó solamente el parser local `tools/T056-v5-preflight/Program.cs` para alinear esa lectura con producción, validar el contrato JSON y conservar chequeos booleanos de correo/app. Publish PASS; parser self-test PASS con reasoning ignorado, herramienta rechazada e identificadores sintéticos preservados; sintaxis Bash PASS y payload embebido coincidente. La ejecución local en Windows dio `IDENTITY_UNAVAILABLE` antes de HTTP, sin llamada al agente.

Runner nuevo: `tools/T056-v5-preflight/T056-v5-preflight-mac-parserfix-20261205.sh`, SHA-256 `9E77E35A74F9A8FBAA6AA2821A6B59A36F0C7D52A2014F14C18883F3D27AA93A`; payload SHA `D75B0BC7CC87A0583AB87FBA25964E468790EFFC1D271D5A739F1A250BA462BA`. Comando Mac: `/bin/sh "$HOME/Downloads/T056-v5-preflight-mac-parserfix-20261205.sh"`. Evidencia e interpretación: `evidence/DEV-Q020-T056-v5-preflight-parserfix-20261205.md`.

Queda pendiente que PO ejecute el runner actualizado en Terminal Mac y devuelva sólo la línea JSON. No Enviar ni activar v5 hasta obtener el resultado correcto; runtime sigue v4. Después del preflight PASS, Development repite SHA y despliega el paquete combinado inmutable según PO-006-Q020-003; smoke directo conocido=Foundry 0 y T056=exactamente una invocación v5, una repetición del catálogo y resultado esperado. Tester sigue sin asignar. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-T056-v5-parserfix-20261205.md`, SHA `C6D4862985E753DDF9A05989E3A2C71DADB9ACAF86B4B413FDEECAE3A9970F8C`.

Caso 51 sigue FAIL: se dispone sólo del HTTP 503 observado por Tester, sin excepción ni código SQL que establezca causa. No se hizo parche especulativo. Requisito concreto: fragmento saneado de logs de `mantarraya-dev` del 2026-12-05 01:46:04–01:46:26 UTC para el request de ese caso, o salida equivalente del operador DEV con tipo y código de excepción. Responsable de acceso/entrega: operador autorizado de Mantarraya DEV/PO. Development atiende la causa en cuanto se identifique.

No se hizo SQL/SP, DML, uso de fixture/datos, Foundry, cambio de permisos/configuración, Angular, empaquetado ni despliegue. La candidata activa no cambió; fix13 conserva los FAIL históricos. El paquete pin5 preparado con la corrección Q-011 del caso03 permanece intacto y no enviado. Estos resultados son locales y no acreditan DEV/Angular; ocho casos requieren smoke API/DEV y QA independiente sobre una candidata final, mientras el caso51 requiere diagnóstico antes de corregir.

## T056 v5 — despliegue, smoke API normal y reversión por FAIL — 2026-12-05

Se verificó el paquete candidato `SPEC006-chat68-q011-pin5-fixes-20261204.tar.gz` en SHA `D6BB8CA5B6FD0D34B5175E9821F446E20BFA983178D1430D50CE00A6FA3FC841`, manifiesto `34625291062B8980B67E7A6792B9FC5315079CDAF58D0FFB213E6604FC770988`, tag `mantarraya-dev:rel-d6bb8ca5b6fd0d34b5175e9821f446e20bfa983178d1430d50ce00a6fa3fc841`, manifest OCI `sha256:868e523ae6b053a6ec831accca92e7a3031a5f208ae692057758b85e9d8fd1ec`, config/image ID `sha256:5a6191da8852860af5401149135866e80b2d8f77892c7811113f8c0650ff63c2`. El SHA del paquete no cambió tras Enviar. Runbook validó Swagger; `Estado` respondió `Mantarraya DEV: Swagger responde en la Mac`. Durante recreación hubo una respuesta transitoria `curl (52) Empty reply from server`, seguida por validación exitosa del runbook y `Estado`.

Smoke contra la API normal en `127.0.0.1:15009` con inicio y cierre de sesión QA HTTP 200 (Angular `localhost:4200` no tenía listener): consulta directa sintética HTTP 200, `COMPANY_APPLICATION`, Foundry=0, un grupo/dos ítems; el comparador no encontró los marcadores esperados APP_A/APP_B (`ExpectedAppsVisible=false`), por lo que FAIL. Consulta T056 HTTP 200, Foundry=1, acción `reintentar`, pero `CatalogRetry=FILTER_REJECTED`, cero grupos/ítems; FAIL. Evidencia saneada en `evidence/DEV-Q020-T056-pin5-api-smoke-20261205.json`, hash SHA-256 registrado junto al artefacto. No se cuenta respuesta HTTP 200 como PASS funcional.

Por el FAIL, se hizo reversión manual inmediatamente a la candidata fix13/pin4, solo en `mantarraya-dev`, con runbook. Artefacto de reversión: `D:\Proyectos\API_dev\staging\SPEC006-case48-q020-context-fix13-20261205.tar.gz`, SHA de archivo `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459`. Este artefacto corresponde al código API fix13 identificado en historial como SHA `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`; son hashes distintos (archivo de paquete frente a huella de la candidata/código). Tag restaurado `mantarraya-dev:rel-0c78631ea01dce769407f426f4e0a85454b6c785ddc21acba0cf61fdbfcd1459`; manifest OCI `sha256:a603b764dea1e76aa5e2687a133421af2a967aa590d3f9a66d044eced8b40a08`; config/image ID `sha256:b4f22335dc1b999eeb1ac83a82236d907bbb1d162d2ea8d8f84286283b433c9e`. Runbook validó Swagger y `Estado` confirmó que responde. El paquete fix13 configura `x-agent-version-override: 4`; no se tocó el endpoint compartido ni las versiones de Foundry.

T056 y smoke de catálogo permanecen FAIL; no se inició Tester. El paso siguiente permitido es diagnóstico técnico read-only del rechazo de filtros y del conjunto de catálogo, basado en evidencia y comparación de contrato, sin cambios a SQL/SP, fixtures/datos, permisos, Foundry, endpoint global o producción. Snapshot previo a este addendum: `evidence/snapshots/DEV_REPORT-before-T056-v5-smoke-rollback-20261205.md`, SHA-256 `8750BA21D09A2C8CE33E9FB7E27556AAC7D7567E1E0700397803A066D9A43573`.

### Aclaración de diagnóstico read-only tras la reversión — 2026-12-05

La comprobación adicional del catálogo sobre fix13/pin4 mostró los dos rótulos sintéticos esperados `SPEC006CHAT68QA App A` y `SPEC006CHAT68QA App B`, con HTTP 200, `COMPANY_APPLICATION`, un grupo, dos ítems y Foundry=0. La evidencia inicial del smoke pin5 marcó `ExpectedAppsVisible=false` porque el checker buscaba códigos internos `_APP_A/_APP_B`, pero el contrato visible del fixture es por display labels `App A/App B`. Por tanto, ese FAIL fue un defecto del assertion y no demuestra un defecto del listado. El cuerpo del smoke v5 no se conservó y no es posible afirmar el conjunto exacto de labels servido por aquella candidata después de haberla revertido; el v5 exact set queda sin cotejo concluyente. Evidencia read-only posterior al rollback (fix13, no pin5): `evidence/DEV-Q020-T056-post-rollback-diagnosis-20261205.json`, SHA-256 `A42735917ECABCA23B1D91806C3826C19D61446F69EC5955BE61BB33307A5DBC`.

La API activa volvió a fix13/pin4. El rechazo T056 de pin5 sí está confirmado por el header `X-Faro-Catalog-Retry=FILTER_REJECTED`, una llamada y cero resultados. La ruta de producción en `RagMarVirtualController.Chat` puede emitir ese valor desde: (a) `HasIncompleteExplicitUserIdentifier`, (b) `PreservesAgentIdentifiers`, o (c) `TryPreserveContextualFilters`. Para el smoke ejecutado se envió `conversationId=null`, así que no hay evidencia de contexto previo; las primeras dos guardas siguen distinguiéndose internamente, pero la API sanea el detalle y el runner no conservó reformulación ni valores para identificar cuál rechazó. El antecedente fix15 registró `USER_IDENTIFIER_NOT_PRESERVED` para el mismo patrón, pero no demuestra que v5 haya fallado por la misma subguarda. No se relaja ni modifica validación. Diagnóstico exacto de la subguarda v5 requiere observabilidad temporal estrictamente booleana/allowlist en el punto de rechazo, o un preflight que pruebe la frase exacta y reporte únicamente los booleanos; el operador que administra ejecución/logs de `mantarraya-dev` puede proporcionar eso dentro del canal autorizado. No se prepara otro candidato ni se despliega hasta identificar la subguarda y acordar una corrección con regresión local.

### T056 — análisis read-only de FILTER_REJECTED y alcance del diagnóstico — 2026-12-05

Se revisó el controlador local de la candidata pin5 y el contrato vigente. La ruta de `FILTER_REJECTED` tiene tres salidas: `HasIncompleteExplicitUserIdentifier`, `PreservesAgentIdentifiers` y `TryPreserveContextualFilters`. El smoke se ejecutó con `conversationId=null`; el controlador sólo carga contexto de conversación cuando recibe un GUID, por lo que la rama contextual no aplica en esta solicitud. El señalamiento observado no distingue las dos guardas restantes. Una ejecución anterior fix15 del mismo patrón reportó `USER_IDENTIFIER_NOT_PRESERVED`; no se transfiere esa causa al smoke v5 sin medición de esa ejecución.

Q-020 permite conservar el header coarse `X-Faro-Catalog-Retry` con estados constantes y Tasks exige preservar el guard, pero no especifica un código de subrazón ni telemetría detallada para los rechazos. Para identificarlo sin datos sensibles, la mínima propuesta temporal es una etiqueta cerrada (por ejemplo `INCOMPLETE_EXPLICIT_USER_IDENTIFIER`, `EXPLICIT_IDENTIFIER_NOT_PRESERVED` o `CONTEXT_FILTER_MISMATCH`) y booleanos de presencia/matching/grounding; nunca registrar la consulta, reformulación, correo, identificadores o hash estable. La rama contextual se espera false en el smoke con `conversationId=null`. Esta instrumentación no modifica el guard, autorización ni consultas; sin embargo, el campo adicional no está expresamente incluido en Tasks. No se preparó ni desplegó candidato: se requiere que Coordinator confirme que la instrumentación temporal cabe en Q-020/T056 o actualice el alcance/documento requerido antes de implementarla.

Smoke diagnóstico mínimo propuesto si Coordinator confirma alcance: ejecutar una sola vez la consulta sintética exacta T056 por API normal con QA, desde candidata temporal pin5, guardar sólo status/count/enum/booleanos, confirmar que el rechazo sigue previo a autorización/SP (cero consultas) y hacer rollback manual inmediato a fix13/pin4. No llamar Tester ni alterar Foundry, SQL, datos, permisos o producción. Caso T056 permanece FAIL.

Evidencia de análisis: `evidence/DEV-Q020-T056-filter-rejection-readonly-analysis-20261205.json`, SHA-256 `B821EA0C9474CD1C252B18CEC4D2F1CEC59C50D3D5A806AEF9EA070C687BF9B0`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-T056-guard-analysis-20261205.md`, SHA-256 `9CB587275F7F5D03F5C9A448727C25499BB928931452C3EDE69D7ACB256531BB`.

## T056 v5 — diagnóstico boolean-only y rollback manual — 2026-12-05

El PO autorizó diagnóstico temporal boolean-only en DEV. Se trajo la fuente activa antes de instrumentar: archivo `T056-active-before-diagnostic-20261205.tar.gz`, SHA `A06CED638B0E7FEE6DB5F936FEEA77CFE7CDF3C7F948792626BFD4F20E5D016F`; comparación de 126/126 archivos contra fix13 sin diferencias. En copia aislada sólo cambiaron controller y `FoundryRagChatIntentClassifier` (pin temporal 4→5). Build Release PASS, 0 errores (64 avisos preexistentes). El candidato diagnóstico temporal tuvo paquete SHA `845525E1745F9A697A6D8F04378AC4E7D99255C97BD74E82E76CA3490AE632A1`; tag `mantarraya-dev:rel-845525e1745f9a697a6d8f04378ac4e7d99255c97bd74e82e76ca3490ae632a1`; manifest OCI `sha256:388562be2efb9ae11a80a6ed138f8655baf58030ad4d62727038dc2d3b9d75cd`; config/image ID `sha256:182cfac35f6fa48adfe072cb658b5820ec71cd25f718e0ab2c8a8b35ca5da310`. El SHA del tar se verificó antes y después de Enviar. Swagger pasó en el runbook y en Estado.

Una ejecución sintética T056 por API normal devolvió HTTP200, Foundry=1, acción `reintentar`, `FILTER_REJECTED`, cero grupos/ítems. Los únicos campos diagnósticos expuestos fueron enum allowlist y booleanos: `INCOMPLETE_EXPLICIT_USER_IDENTIFIER`; correo literal preservado=true; `SubjectQuery` coincide con correo explícito=false; filtro explícito de aplicación coincide=false; intent grounded=false; contexto aplicable=false/filters match=true. Esto demuestra que la guarda `HasIncompleteExplicitUserIdentifier` fue la causa primaria del rechazo. El hecho de que el texto de origen se conserve en la reformulación no equivale a que el intent estructurado haya puesto el correo en `SubjectQuery`. Los booleanos además muestran que la aplicación explícita tampoco se mapeó al filtro de intención. La rama de rechazo corre antes de `AssertFaroAdminAsync`/`ExploreAsync`, así que no se consultó catálogo ni SP; `SaveAnswer` conserva la persistencia normal del turno, que no se modificó. No se guardó pregunta, reformulación, correo, IDs o PII en los headers de diagnóstico, salida o evidencia.

Después del diagnóstico se revirtió manualmente y de inmediato a fix13/pin4 con paquete `SPEC006-case48-q020-context-fix13-20261205.tar.gz`, SHA de archivo `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459` (código/candidata histórica fix13 `7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E`). Tag final `mantarraya-dev:rel-0c78631ea01dce769407f426f4e0a85454b6c785ddc21acba0cf61fdbfcd1459`, manifest OCI `sha256:4496526af6a47952ce0f549e59f5e9f1122756c937a2d72c5b1c4baa219a064c`, config/image ID `sha256:b4f22335dc1b999eeb1ac83a82236d907bbb1d162d2ea8d8f84286283b433c9e`. Enviar y Estado validaron Swagger. Un `Traer` posterior generó SHA `BE7FAE75243C1591BA9C0A40D6BE4137968FEC0634CA2771E34017CC58591584`; sus 126/126 archivos coinciden con fix13 y el pin en source es 4, acreditando retirada de la instrumentación. El smoke determinista postrollback de catálogo fue HTTP200, Foundry=0, grupo 1, dos rótulos sintéticos App A/B esperados; evidencia previa `evidence/DEV-Q020-T056-post-rollback-diagnosis-20261205.json`.

**Handoff técnico:** causa probada; corregir en la fuente derivada de fix13 preservando filtros explícitos de la pregunta original y sin debilitar ninguna guarda. La instrumentación temporal no se incorpora al candidato final. T056 sigue FAIL hasta que el smoke normal v5 pruebe retry aceptado y resultado esperado; QA Angular queda para Tester tras PASS.

Evidencia saneada `evidence/DEV-Q020-T056-v5-diagnostic-rollback-20261205.json`, SHA-256 `D5208FE09299F65A3C3F1E415FCBCE8EBA1B140BF16F35E42F9408CA417897E4`. Snapshot previo `evidence/snapshots/DEV_REPORT-before-T056-v5-diagnostic-result-20261205.md`, SHA-256 `13D06A8C4A217CB09EE7D9BF2A1602FA933E4DEDD97746F8953B4F9FA7E42F12`.

## Addendum DEV-Q020-T056 fix20 — retry ROLE_USER preserva filtros explícitos — 2026-12-05 · UTC

- **Causa:** el smoke v5 anterior devolvía `FILTER_REJECTED` antes del catálogo. El clasificador emitía `ROLE_USER`, pero el parser podía conservar el correo como parte de texto con el typo y no establecer `SubjectQuery`; el filtro explícito de aplicación también podía quedar sin `ApplicationQuery`. Las guardas de preservación/grounding rechazaban correctamente esa propuesta antes de consultar.
- **Corrección:** se agregó un mapeo limitado a `ROLE_USER/RIGHT_TO_LEFT` en la ruta del único retry. Completa `SubjectQuery` con el único correo explícito original sólo si el mismo literal está presente en la reformulación. Completa `ApplicationQuery` con la única aplicación conocida sólo si ese literal también permanece en la reformulación. Si el agente devuelve otro filtro de aplicación, no se sobreescribe. No se relajaron guardas, autorización ni catálogo; no se agregó telemetría al candidato.
- **Regresión LocalDB:** `dotnet run --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec005-local D:\Proyectos\API_dev` — 63 PASS / 0 FAIL sobre fuente derivada del rollback fix13. La prueba nueva crea y elimina sólo dentro de su LocalDB temporal un segundo rol del usuario en HINEBA; la consulta con correo, typo y REVANNCHA acepta exactamente un retry y devuelve el rol de REVANNCHA sin el rol HINEBA. El mismo conjunto de pruebas contra fix13 dio 62 PASS / 1 FAIL, únicamente la regresión nueva; evidencia: `D:\Proyectos\API_dev_candidate\candidate-local.log`, SHA-256 `E6C258A15292080127385FB89152D6D1117E7F2627B8460C9BC2EDAB2EABFB36`.
- **Build:** API Release, 0 errores; 58 advertencias existentes (incluye avisos de paquetes y nulabilidad). Git en `D:\Proyectos\API_dev` continúa `NO_DISPONIBLE`.
- **Candidato DEV:** `SPEC006-T056-fix20-20261205.tar.gz`, SHA-256 `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`; 146 entradas, sin secretos/configuración ni binarios generados. `Preparar` y `Enviar` usaron ese mismo SHA. Tag `mantarraya-dev:rel-7f820d6c8fee39dab55e15484f60dcc0aab8b45cebcf91747df6b899c5dc3a3d`; manifest `sha256:8aa082fbe7906b260145063193a8e8b1ff816e2dc671e26f337a365a5c888b3e`; config `sha256:cf7bc46c6bda84e0065c2edf6678f15a710433c57924220516056028468e8c79`. Despliegue únicamente en `mantarraya-dev`, con pin `x-agent-version-override: 5`; `Estado` confirmó Swagger.
- **Smoke por API normal DEV:** evidencia saneada `evidence/DEV-Q020-T056-fix20-api-smoke-20261205.json`. Login/logout QA 200/200. Catálogo determinista `COMPANY_APPLICATION`: HTTP 200, 2 aplicaciones sintéticas esperadas, Foundry 0 — PASS. T056 `ROLE_USER`: HTTP 200, acción `reintentar`, Foundry 1, retry `ACCEPTED`, 1 grupo/1 resultado con marcadores sintéticos de usuario, rol y REVANNCHA — PASS. Resultado `PASS_SMOKE_ONLY`; no prueba QA Angular independiente ni cambia el dictamen de Tester.
- **Reversión manual:** usar el runbook DEV con `D:\Proyectos\API_dev\staging\SPEC006-case48-q020-context-fix13-20261205.tar.gz` (SHA `0C78631EA01DCE769407F426F4E0A85454B6C785DDC21ACBA0CF61FDBFCD1459`), y comprobar `Estado`/Swagger. No se hizo rollback porque los smokes pasaron.
- **Estado de QA:** no se asignó ni inició Tester, de acuerdo con la pausa vigente del PO. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. Evidencia técnica completa en `evidence/DEV-Q020-T056-fix20-20261205.json`.

### Chat68 caso51 — correlación del HTTP 503 — 2026-12-05 · America/Mexico_City

Se revisaron el retest fix12 y el logging de la API. El retest fija la ventana 01:46:04.144–01:46:26.803 UTC, pero conserva sólo HTTP 503, Foundry=0, sin `requestId`, cuerpo ni `apiError`. Dos consultas de logs DEV no encontraron el marcador SQL esperado. El catch SQL de `RagMarVirtualController.Chat` registra ese marcador y el número SQL; el silencio del filtro, por sí solo, no demuestra que la falla no sea SQL. La configuración suprime el logging informativo de requests ASP.NET y `ErrorLogsRepository` no participa en este flujo. No se confirmó causa ni se aplicó parche.

Única acción de desbloqueo: PO coordina una reproducción sintética de caso51 en Angular DEV mientras captura localmente logs de `mantarraya-dev` sólo durante esa ventana y devuelve exclusivamente la línea de excepción/código saneada, o `SIN_EVENTO_DE_APLICACION` más el status si no hay evento de aplicación. Detalle y límites en `evidence/DEV-Chat68-case51-log-correlation-20261205.md`. Caso51 sigue BLOCKED; caso52 espera DEVICE sintético seleccionable.

## T056/Q-011 — fix21: referencia USER del encabezado ROLE_USER/RIGHT_TO_LEFT — 2026-12-05 · America/Mexico_City

La comparación antes de editar trajo `Mantarraya-Mac-20261205-111429.tar.gz` (SHA-256 `0D7AB2256CB32FC51ED0450EA0184E08EE99C3EAAC3B6EAD2179717A5804C58A`); 124/124 archivos de la API coinciden con la fuente fix20 descargada. La causa confirmada es direccional: `ROLE_USER/RIGHT_TO_LEFT` tiene USER a la izquierda, pero la referencia del encabezado se creaba desde el label visible y no usaba el correo canónico.

**Corrección aislada fix21:** el endpoint resuelve `USER_EMAIL` usando `LeftCode` cuando ROLE_USER va RIGHT_TO_LEFT (conserva el uso previo de `RightCode` en LEFT_TO_RIGHT). El proyector conserva literalmente heading/cuerpo y la etiqueta textual de la respuesta; sólo asigna el correo validado a `DisplayLabel` e `InsertionText` de la referencia USER, conservando `EntityType` y el ID generado desde la identidad estructurada del usuario. Si no hay correo válido, no emite referencia USER; no inserta nombre ni username. No se modificaron filtros/intents, SQL/SP, fixtures/datos, permisos, Foundry, UI, selector, infraestructura o producción.

**Regresión y build:** la prueba nueva cubre dirección inversa, USER/ID, `DisplayLabel`/`InsertionText` correo-only, texto visible idéntico y omisión de referencia cuando no hay correo. Q-011 focal en el source de paquete: 3/3 PASS (`staging/T056-fix21-candidate-q011-tests.log`, SHA `10421F5C97E06E8FA249139EB3CF4676090CDACBCE1D719EC54062EB4A1AA0AD`). La misma regresión falla en fix20 baseline, como se espera (`staging/T056-fix20-baseline-q011-regression.log`, SHA `4ECCE7458D71B8ADB2395B12ED9C4EE3C0F85112C30E7F4DC50083067CF0AEAD`). Build Release del source de paquete: 0 errores, 58 advertencias (`staging/T056-fix21-candidate-build-release.log`, SHA `76886542458DFC7BEDF4FAE96E2269B03CC058E9849AACAF589A897B36E6A948`).

La suite local SPEC006 del source fix20 + fix21 arrojó 67 PASS y 2 FAIL (`staging/T056-fix21-candidate-spec006-tests.log`, SHA `36838E7995098AF36A3CB26E5FDC46DC728831F7D45CA8BE46B0BE630B0A6E91`). Los dos casos son Q022 homónimo USER y Q023 chip USER + aplicación; se reprodujeron por separado en el baseline fix20, sin la corrección Q-011, con las mismas fallas (`staging/T056-fix20-baseline-2041407443.log` y `staging/T056-fix20-baseline-1104120188.log`). No se trataron como regresiones de fix21 ni se cambiaron sus expectativas.

**Candidata:** `staging/SPEC006-T056-fix21-20261205.tar.gz`, SHA-256 `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, 146 entradas, 0 rutas sensibles. `Preparar` terminó PASS con el mismo hash; tag local preparado `mantarraya-dev:rel-2ab13ed45f1995c43a5d4e77b57f2813cebdf40d575729477e68de5371263115`, manifest OCI `sha256:632e50c1bc9691664ee0aa861a3d69bdfde8ad8b54cb677ae4ceb4514fbcf464`, config `sha256:32f2de23f65b95866fe8ba334c7cbf689ea2e1ece067c56f55cdde0123a0b4bd`. `Estado` previo a Preparar confirmó Swagger; Preparar dejó la API activa sin cambios. El runtime permanece fix20/pin5.

No ejecuté `Enviar`: falta el smoke real de la consulta T056 sobre esta candidata. El requisito operativo actual coloca el smoke antes de `Enviar`, pero el flujo disponible sólo permite ejecutar la API candidata en Mantarraya DEV después de `Enviar`; no hay un runtime aislado autorizado ni se creó otro contenedor. Para mantener ese gate, se detuvo la secuencia antes de Enviar. T056 no cambia de estado y Tester no se inició. El preflight read-only T067 vigente de SPEC006 confirma `MarVirtualDb_Dev` / `marvirtual_dev`; no hubo acceso SQL en este cambio. Reversión manual documentada: el paquete fix20 anterior, SHA `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`, mediante runbook y comprobación `Estado`/Swagger.

Evidencia saneada: `evidence/DEV-Q020-T056-fix21-q011-20261205.json`, SHA-256 `FE3F96E6779B3A408B2B661C99B90275340387500407BC800B10215AD08B335F`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-fix21-q011-20261205.md`, SHA-256 `F2603291441FDF2DF7DF848D94A6ABB1F42D41F5C7CF0E700599600056E52257`.

| Pendiente | Responsable | Estado/condición | Siguiente acción / evidencia |
|---|---|---|---|
| Resolver secuencia smoke T056 y Enviar fix21 | Coordinator | BLOQUEADO antes de Enviar por contradicción de orden: smoke real de candidata requerido primero, pero requiere ejecutar esa candidata en DEV. | Confirmar si la autorización existente permite Enviar sólo a `mantarraya-dev`, ejecutar inmediatamente el smoke API T056 y revertir manualmente a fix20/pin5 si falla; alternativa, habilitar un runner de smoke aislado ya autorizado. Candidata SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`; evidencia y regresión arriba. |
| T056 QA Angular focal | Tester | En espera; no iniciar hasta smoke API candidato PASS. | Verificar referencia USER seleccionable correo-only, texto visible sin cambios y click que no envía; dictamen independiente en Angular. |
| Cierre SPEC006 | Coordinator | QA_PASSED=NO; READY_TO_CLOSE=NO; T056 pendiente. | Mantener SPEC abierto y reconciliar casos por candidata única. |

## Addendum T056 fix21 — despliegue y smoke API (2026-12-05, UTC)

- Paquete `D:\Proyectos\API_dev\staging\SPEC006-T056-fix21-20261205.tar.gz`: SHA-256 `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115` (recalculado tras Enviar; coincide).
- Runbook a `mantarraya-dev`: `Enviar` informó despliegue validado por Swagger y registró el mismo SHA. La etiqueta es `mantarraya-dev:rel-2ab13ed45f1995c43a5d4e77b57f2813cebdf40d575729477e68de5371263115`. Imagen: manifest `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`; config `sha256:32f2de23f65b95866fe8ba334c7cbf689ea2e1ece067c56f55cdde0123a0b4bd`; manifest list `sha256:815d5096951923ed3c59b753bdd1fe4278f5b6cee03dd33e3910e9e90feef849`.
- Runbook `Estado`: Swagger responde en Mac `192.168.3.182`.
- Smoke API normal completado a las `2026-12-05T17:34:49Z`–`17:34:55Z`: login/logout 200; consulta determinista `COMPANY_APPLICATION`, HTTP 200, 2 items/marcadores esperados, Foundry=0; T056 HTTP 200 `ROLE_USER`, Foundry=1, acción `reintentar`, retry `ACCEPTED`, 1 grupo/1 resultado con marcadores sintéticos de rol, usuario y REVANNCHA. Resultado `PASS_SMOKE_ONLY`.
- Evidencia: `evidence/DEV-Q020-T056-fix21-api-smoke-20261205.json`. No es QA independiente ni acredita el flujo de click en Angular. Tester debe verificar luego correo-only en la ficha/caja y que seleccionar no envía.
- Rollback manual a fix20/pin5 disponible: paquete SHA `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`; no se ejecutó porque smoke API pasó.

## T056 fix21 — matriz residual de ramas Foundry y controles — 2026-12-05 · America/Mexico_City

Candidata evaluada, sin redeploy/cambio de código: paquete fix21 SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, tag `mantarraya-dev:rel-2ab13ed45f1995c43a5d4e77b57f2813cebdf40d575729477e68de5371263115`.

| Criterio residual | Resultado | Evidencia y límite |
|---|---|---|
| Foundry real: aclaración | PASS integrado API | HTTP 200, Foundry=1, acción `aclarar`, respuesta de agente válida/no genérica, cero grupos/ítems. El controlador retorna antes de catálogo/datos al no ser `reintentar`. |
| Foundry real: fuera de alcance | PASS integrado API | HTTP 200, Foundry=1, acción `fuera_de_alcance`, respuesta de agente válida/no genérica, cero grupos/ítems. Retorno antes de catálogo/datos. |
| Foundry real: catalog NO_MATCH (reformulación no resuelve operación) | BLOCKED | El prompt sintético probado obtuvo acción `aclarar`; `CatalogRetry=NOT_REQUESTED`. No se simula ni se considera integración. Requisito: un prompt sintético de dominio para el que el agente v5 devuelva `reintentar` y la reformulación no se resuelva, de manera natural. |
| Foundry real: reintento aceptado con filtro sintético inexistente, cero filas | FAIL para presentación natural de no-match | HTTP 200, Foundry=1, `reintentar`, `ACCEPTED`, 0 ítems; la respuesta visible fue el mensaje genérico. El contrato requiere el texto válido del agente tras cero coincidencias. Inspección de fix21 confirma que la ruta usa `intent.NoMatchText`, pero ninguna ruta asigna allí `agent.MensajeAlUsuario`; no se registró el texto crudo de Foundry. No hubo datos en el resultado. |
| Error, timeout y JSON inválido (dobles) | PASS a nivel classifier/harness | `RagMarVirtualFoundryTests`: 17/17 PASS, incluye formas JSON inválidas, acciones/contrato inválidos, una llamada, 403/503 e identidad. `Spec004FaultInjectionTests`: 5/5 PASS, incluye JSON inválido, 429/5xx, timeout con una sola petición y error SQL aislado. No equivale a prueba de extremo a extremo del body HTTP/render de Angular; en el controller hay mapeos controlados a 502/503/504. |
| Principal sintético no autorizado antes de datos/SP | PARTIAL / BLOCKED | Política de acceso: 2/2 PASS con principals no Faro/no admin sintéticos. No hay en el harness fix21 un pipeline HTTP con repo/SP spy que demuestre cero invocaciones antes de datos. Requisito: test server aislado con autenticación in-memory y repositorio/contador SP falso; no crear cuentas ni tocar permisos/DB compartida. |

Logs de regresiones (test doubles/harness, separados de las llamadas reales):
- `D:\Proyectos\API_dev\staging\T056-fix21-residual-foundry-contract-20261205.log`, SHA `71F293D94CFC43F32E51966BF0B7795BB6CFCB1CD302D8316730C45DFF275D6D`.
- `D:\Proyectos\API_dev\staging\T056-fix21-residual-fault-harness-20261205.log`, SHA `5DB5C6529616DEAE41E12FE4642D3EDD25E734CE7EB82A4BA00A82ADEA5BD5C5`.
- `D:\Proyectos\API_dev\staging\T056-fix21-residual-auth-policy-20261205.log`, SHA `A8D226FAD7A41826FD74572F3505D5E918C0AC4B314445C011757EF073ECF725`.

Evidencia integrada saneada: `evidence/DEV-Q020-T056-fix21-foundry-branches-20261205.json` (aclaración/fuera de alcance y prompt NO_MATCH no producido); `evidence/DEV-Q020-T056-fix21-no-match-20261205.json` (reintento aceptado/cero filas/generico visible). Matriz consolidada: `evidence/DEV-Q020-T056-fix21-residual-matrix-20261205.json`. No se desplegó ni modificó producto. T056 global queda PARTIAL; Tester debe cotejar ramas reales en Angular.

## Addendum T056 fix22 — smoke no-match fallido y reversión (2026-12-05, UTC)

**Root cause/cambio evaluado:** en la ruta autorizada de Foundry `reintentar` → catálogo aceptado → cero filas, el controller no propagaba `RagChatAgentResponse.MensajeAlUsuario` a `RagChatIntent.NoMatchText`. fix22 implementó esa propagación únicamente después de aceptar el retry y pasar las guardas; el texto natural se usa solo con cero filas y el validador existente de contenido seguro. No se añadió llamada al agente, consulta ni retry adicional.

**Evidencia local:** Release build PASS (0 errores; 64 avisos), SHA del log `59E93D8444987FA29762D69AD3F42FD7D014E07E5F7BA3226DF0D212DDE14182`; Q020 focal 19/19 PASS, SHA `08FBAB2C1EF570253693BEF72FEAE7C4B6BB7D215234A143513A18EE10A21D46`; fault harness 5/5 PASS, SHA `5DB5C6529616DEAE41E12FE4642D3EDD25E734CE7EB82A4BA00A82ADEA5BD5C5`; política de autorización sintética 2/2 PASS, SHA `A8D226FAD7A41826FD74572F3505D5E918C0AC4B314445C011757EF073ECF725`. Los unit/fault tests no sustituyen el smoke API integrado.

**Candidata:** paquete `D:\Proyectos\API_dev\staging\SPEC006-T056-fix22-20261205.tar.gz`, SHA-256 `9DA46B5649F84F532E9C0FF78EDE21D95C01AD9DBE381F336E36C8D017075EAE`; Preparar pasó con ese SHA. Tag temporal `mantarraya-dev:rel-9da46b5649f84f532e9c0ff78ede21d95c01ad9dbe381f336e36c8d017075eae`.

**Smoke API normal:** login/logout 200. La consulta directa COMPANY_APPLICATION obtuvo 200, dos resultados sintéticos esperados y Foundry=0 (PASS). La segunda consulta sintética diseñada para fallback devolvió 200, `COMPANY_APPLICATION`, cero resultados, Foundry=0, sin acción de agente/retry, y mensaje genérico (FAIL). Por tanto, esta consulta no alcanzó el branch `reintentar` y no demuestra la corrección de `NoMatchText`; fix22 no supera el gate de smoke. El resultado íntegro saneado está en `evidence/DEV-Q020-T056-fix22-api-smoke-20261205.json`, SHA `286D654DDFF669536C68D8E3D44CE48D4CF33FB186ACFAC3632F9E8B1AD77B2C`. El runner salió del proceso con código 1; el comando envolvente terminó con 0 al ejecutar después la enumeración de evidencia. La señal funcional es `Result=FAIL` en el JSON.

**Reversión ejecutada:** el paquete fix21 fue verificado antes del envío: SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`. El runbook `Enviar` revalidó Swagger para tag `mantarraya-dev:rel-2ab13ed45f1995c43a5d4e77b57f2813cebdf40d575729477e68de5371263115`; `Estado` confirmó `Swagger responde en la Mac` (DEV por túnel `192.168.3.182`). Manifest `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`; config `sha256:32f2de23f65b95866fe8ba334c7cbf689ea2e1ece067c56f55cdde0123a0b4bd`; manifest list `sha256:24b083f6cc2e0924bd26c170e69cd398c833bae0c288ee0427e8502fa3eefc35`. No se tocó SQL/SP, datos, permisos, Foundry ni producción.

**Guard end-to-end de operador no autorizado:** BLOCKED. El proyecto de pruebas no tiene TestServer/WebApplicationFactory ni un pipeline HTTP equivalente con autenticación sintética y spy/contador de repositorio/SP. La política en aislamiento pasó 2/2, pero no demuestra que una petición no autorizada se deniegue antes de repositorio/SP. Requisito mínimo: harness de TestServer dentro del test project, con autenticación in-memory y repositorio/SP falso con contador; sin crear cuentas, cambiar permisos ni conectar a la DB. No se añadió un framework nuevo en esta tarea.

Estado de este cambio: **no promovido; smoke integrado fallido/no llegó al branch de fallback**. fix21/pin5 vuelve a estar activo. T056 permanece PARTIAL y Tester no recibe handoff para fix22. Se requiere un smoke posterior con una pregunta sintética que realmente produzca acción `reintentar`, retry `ACCEPTED` y cero filas para acreditar el nuevo comportamiento; además sigue pendiente la prueba HTTP aislada del guard no autorizado.

Snapshot previo al addendum: `evidence/snapshots/DEV_REPORT-before-fix22-no-match-20261205.md`, SHA-256 `D992F71534256D84270CA1B8D7149CF15F6A68EC7F948DC5A82B1C588E69C15B`.


## Addendum T056 fix22 — trigger canónico, segunda reproducción y rollback (2026-12-05, UTC)

La evidencia anterior de `evidence/DEV-Q020-T056-fix22-api-smoke-20261205.json` usó una consulta que se resolvió directamente como COMPANY_APPLICATION/Foundry=0; no era el trigger Q020 y no permitía evaluar el cambio. Se conserva como `evidence/DEV-Q020-T056-fix22-misrouted-smoke-20261205.json` (SHA `CEFBBACA39A4C920866D7C91BA33A72B9DB8AABE42F7870A3128C8A73E1FBD85`).

Se verificó el paquete fix22 SHA `9DA46B5649F84F532E9C0FF78EDE21D95C01AD9DBE381F336E36C8D017075EAE` y el runtime fix21/pin5 mediante `Estado` (Swagger responde, sin intervención externa entre el rollback previamente completado y esta lectura). Antes de desplegar fix22, se envió a la API normal únicamente el trigger sintético aprobado: `Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?`. En fix21 se observó HTTP 200, Foundry=1, acción `reintentar`, retry `ACCEPTED`, intent ROLE_USER, cero grupos/ítems y mensaje genérico; el gate exacto para probar el branch quedó confirmado. Evidencia booleana: `evidence/DEV-Q020-T056-exact-trigger-fix21-20261205.json`, SHA `1506E1FDB1A74915BDD99C34A8D5287386A17D581BF1C94C01E71356ADD414DC`.

Se desplegó fix22 a `mantarraya-dev` con el mismo SHA verificado antes/después. Tag `mantarraya-dev:rel-9da46b5649f84f532e9c0ff78ede21d95c01ad9dbe381f336e36c8d017075eae`; manifest `sha256:897a3e0a764b67e9fa921bcd9e28976fe5bd248df9759e893f4378a3d350c3bc`; config `sha256:58d18ca8c4c7cd71d80e1ddec1ad78cd3fe98e7cd03b79d3db3eb6d756f66096`; manifest list `sha256:fa5fa100446e094b733e933d768107ff84ba6565309eaea5ca8dc86c342977e4`. Runbook y Swagger validaron el despliegue. En la misma candidata, la consulta directa COMPANY_APPLICATION pasó (HTTP 200, dos marcadores, Foundry=0); el trigger exacto pasó el gate de enrutamiento (HTTP 200, Foundry=1, `reintentar`, `ACCEPTED`, ROLE_USER, cero elementos), pero `GenericMessage=true` y `SafeNaturalMessage=false`. Por tanto la propagación de NoMatchText **no funciona en el runtime**, aunque la regresión local pasa. Smoke integral FAIL. Evidencia saneada: `evidence/DEV-Q020-T056-fix22-exact-trigger-smoke-20261205.json`, SHA `B442ABCFEFF5FCE9078F100DF18E64202E1E8063A9EE80D2BD3669AE4C5BA037`.

Por el FAIL se revirtió manualmente a fix21. Paquete verificado antes/después con SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`; `Enviar` validó Swagger y `Estado` confirmó respuesta. Runtime al final de esta tarea: fix21/pin5, tag `mantarraya-dev:rel-2ab13ed45f1995c43a5d4e77b57f2813cebdf40d575729477e68de5371263115`, manifest `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`, config `sha256:32f2de23f65b95866fe8ba334c7cbf689ea2e1ece067c56f55cdde0123a0b4bd`, manifest list `sha256:fd594cdce1cb25161099041500652631eb768ef5ab8af1426b9ae45716cd9d21d`.

No se cambiaron SQL/SP, datos/fixtures, permisos, recursos Foundry, UI ni producción. El guard end-to-end no autorizado permanece BLOCKED por falta de TestServer aislado con autenticación in-memory y spy de repositorio/SP; no se crearon cuentas ni se tocaron permisos. No entregar a Tester todavía: fix22 no supera el smoke. Próximo paso de Development: diagnosticar por qué la asignación segura no llega a la respuesta final bajo el branch real, conservar la guarda de contenido, añadir regresión al resolver la causa y repetir únicamente el trigger canónico en DEV antes de QA.

Snapshot previo a este addendum: `evidence/snapshots/DEV_REPORT-before-exact-trigger-rerun-20261205.md`, SHA `7C374674596A0978F55856F853E594B64616F1EE4641A8FFFB885173E31D04C5`.

## Addendum fix22 — diagnóstico del mensaje genérico y regresión de controller (2026-12-05, UTC)

**Flujo confirmado en código:** después del retry aceptado, AttachAgentNoMatchText copia MensajeAlUsuario a RagChatIntent.NoMatchText. WithRequestedDetails usa un with que conserva esa propiedad. Con cero filas, BuildNoMatchAnswer selecciona el texto solo si IsSafeNoMatch pasa; de lo contrario crea el mensaje genérico. SaveAnswer copia exactamente la cadena elegida a RagChatResponse.Answer y al encabezado de Presentation; no hay una transformación posterior que reemplace el texto antes de serializar el JSON. Por lo tanto, el genérico observado nace en la selección de BuildNoMatchAnswer, no en el serializador HTTP.

**Límite del diagnóstico de runtime:** la evidencia de la llamada real solo conserva booleanos; no contiene el texto del agente ni la razón de la guarda. Con ella no se distingue si Foundry devolvió ya el texto genérico, o si IsSafeNoMatch rechazó un mensaje diferente por una de sus condiciones (forma No…?, longitud, URL/números o correo no presente en la pregunta). No afirmo un submotivo sin esa observación. Para distinguirlos se requiere una ejecución DEV con diagnóstico efímero que emita únicamente `messagePresent`, `equalsFallback`, `passesSafetyGuard` y `fallbackSelected` (booleanos), en el punto de entrada/salida de la guarda; sin prompt, mensaje, correo, IDs ni PII. Esta tarea no desplegó instrumentación. Requisito para Coordinator: handoff explícito de una prueba diagnóstica temporal DEV, con rollback inmediato a fix21; sin ese paso no se puede determinar el contenido/guard exacto del mensaje real.

**Regresión local de extremo de controller:** agregué un seam IRagMarVirtualRepository (implementación real sin cambio de lógica; DI conserva RagMarVirtualRepository) y un test que invoca la acción Chat con classifier/repository fakes. Cubre dos escenarios controlados sin mostrar ni persistir el texto en salida: (a) mensaje natural seguro → Foundry=1, retry ACCEPTED, resultado de catálogo cero y JSON camelCase serializado contiene el mensaje en `answer` y `presentation.heading`; (b) texto genérico/no permitido → se conserva el fallback controlado. Ambos validan un resultado HTTP 200 modelado como OkObjectResult, un solo ClassifyAsync y la respuesta JSON serializada. No es TestServer ni integración con Foundry/SQL real; no se atribuye como smoke DEV. Los tests muestran que, cuando IsSafeNoMatch acepta un mensaje natural, ni el controller ni la serialización lo reemplazan.

Archivos locales de fix22:
- D:\Proyectos\API_dev\staging\T056-fix22-source-20261205\MarVirtualPlatform\API\Mantarraya.Auth.Api\Data\IRagMarVirtualRepository.cs (SHA C9DFDEE020651C0EC3FDB3830921BF5B54DB6F7AAC38B0EFB7B21619266F7F1D).
- ...\Data\RagMarVirtualRepository.cs (SHA 99B6492AFCE0C448016AAB5E6E5D262EBC2E272AB2C53FF99FFE19DACB87C57D), ...\Controllers\Rag\RagMarVirtualController.cs (SHA 635DE3D68D9C82A44BC22F29A75EDBEDDCFF14AA9AFCFF3C409E50C34656B02C), ...\Program.cs (SHA 523CA7F0B4250CC0CF6CF0A77145F4546B2E89F3CFD5493D4312DD6717BAA520); ...\Mantarraya.Auth.Api.Tests\RagMarVirtualNoMatchControllerTests.cs (SHA EA68983729B42267129482F0AF0CC354871E5356BAFA97EDA0A74860DAF43074), tests Program.cs (SHA 9199300714164C2211E147A1FCB9489A208DF80716FB33EEA9CE85F1C3B5D1B7). No package/deployment was prepared from these testability additions.

Validación local: Q020 21/21 PASS (17 classifier/controller contracts + 2 helper + 2 controller/JSON) en D:\Proyectos\API_dev\staging\T056-fix22-controller-q020-tests-20261205.log, SHA 4F55F032F8E4C6B175CEE113842E7721D42376742B14BC04EDA391E06A3446D8; Release build 0 errores (64 avisos) en D:\Proyectos\API_dev\staging\T056-fix22-controller-release-build-20261205.log, SHA `01A542AF99649D60F64C636918A15ECCEE7FDCD9A6FF91C058C663806B85E4DD`.

Fix21/pin5 continúa activo en DEV; no se cambió runtime después del rollback ni se desplegó código de este addendum. T056 sigue PARTIAL. Bloqueo independiente de autorización HTTP sigue BLOCKED: falta TestServer con auth in-memory y repo/SP spy/contador; no se agregó un nuevo framework ni se cambiaron cuentas/permisos. QA Tester no se habilita para fix22 hasta que exista smoke real PASS.

Snapshot previo: `evidence/snapshots/DEV_REPORT-before-no-match-controller-regression-20261205.md`, SHA 'A7FB2FE3ADFB9044D6DD1EBA74A1C05ED9432CB7BA80BF81155715103F706935'.

## Addendum T056 fix23 — formato seguro de mensaje natural (2026-12-05, UTC)

**Causa confirmada:** el diagnóstico efímero en DEV identificó `FORMAT_CONSTRAINT` dentro de `IsSafeNoMatch`. La expresión de forma anterior requería que la respuesta comenzara con “No” y terminara con “?”, así que descartaba el mensaje válido devuelto por el agente aunque pasara las demás restricciones. Diagnóstico saneado en `evidence/DEV-Q020-T056-boolean-enum-20261205.json` (SHA-256 `C492BCDE0EE2BA300CDBF7E3CB1F5C490AA81B97DB5C425A7F58ACBDEC63F080`); paquete diagnóstico efímero SHA `EA5A199DFA6B2212A92A85C656E5321FA13C1BD78D5EC308E1E7CADC869F5EA1`. Se revirtió inmediatamente a fix21/pin5, SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`; `Estado` confirmó Swagger.

**Corrección focal:** se quitó únicamente la exigencia de esa forma de frase. Permanecen los límites de 300 caracteres, una línea y sin caracteres de control, rechazo de URL/HTML, números independientes y validación de que los correos que aparezcan en el mensaje estén presentes en la consulta. No se añadió una excepción específica para la frase ni se relajó el resto de guardas.

**Regresiones/build:** Q020 focal 26/26 PASS (incluye aceptación de texto natural sintético, serialización de la respuesta y rechazos de longitud, multiline/control, URL, número independiente, correo no autorizado y fallback genérico); Release build: 0 errores, 12 avisos. Log de pruebas `D:\Proyectos\API_dev\staging\T056-fix22-format-q020-tests-final2-20261205.log`, SHA `83057D65B09D61C4912FB471351929DC764991038EB44F75878EEE519093F8C5`; log build `D:\Proyectos\API_dev\staging\T056-fix22-format-release-build-final-20261205.log`, SHA `2891A17E4796FAF963D1D0D8A8CA6CCFB3E07961CD34BB7522944443F5D3BA9A`.

**Candidata y DEV:** paquete `D:\Proyectos\API_dev\staging\SPEC006-T056-fix23-no-match-format-20261205.tar.gz`, SHA-256 `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, igual antes de Preparar, Enviar y después. Runbook Preparar PASS; tag activo `mantarraya-dev:rel-97b4afdf457dd2708b24a515c5749a3a467fadcfc626ab41052f798a53481813`; manifest list `sha256:06c2ba1fb94f373c29c4c5e7892507926a81572df2131edda8e6f9e0ec9c173d`, image manifest `sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872`, config `sha256:e50fc6399b4e5cd20ca6b57ba9ec0dd14f4d26a2d90b1392a3188654b87cee6a`. `Estado` posterior confirmó Swagger.

**Smoke API normal DEV:** `evidence/DEV-Q020-T056-fix23-api-smoke-20261205.json`, SHA-256 `B02863930A1091BB453B8C22E981A23E5DE7C9E8BA411F3267663D5FADA88B06`. Directa COMPANY_APPLICATION: HTTP 200, 2 ítems sintéticos, Foundry=0 (PASS). Trigger canónico `Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?`: HTTP 200, Foundry=1, `reintentar`, retry `ACCEPTED`, ROLE_USER, cero grupos/ítems, mensaje natural seguro visible/no genérico (PASS). Login/logout de QA: 200/200. Resultado `PASS_SMOKE_ONLY`; no es QA Angular independiente.

**Reversión manual:** si se requiere, usar el runbook Mantarraya DEV `Enviar` con el paquete fix21 previamente verificado SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, luego `Estado` y Swagger. T056 global queda PARTIAL: QA Angular independiente pendiente y el guard end-to-end para operador no autorizado sigue BLOCKED por falta de TestServer aislado con autenticación in-memory y spy/contador de repositorio/SP. No se tocaron SQL/SP, datos/fixtures, permisos, recursos Foundry, UI ni producción.
## Addendum T056 — autorización HTTP antes del repositorio (2026-12-05, UTC)

Se comprobó que el proyecto ya tenía un patrón de harness HTTP con Kestrel de loopback y autenticación sintética para otras pruebas, pero no tenía TestServer/WebApplicationFactory disponible ni una prueba de la ruta Faro con contador de repositorio. Para evitar añadir dependencias de test o cambiar el runtime, agregué una prueba aislada al proyecto de pruebas del snapshot fuente de T056 que usa Kestrel en `127.0.0.1` con puerto efímero, `AuthenticationHandler` en memoria y la policy `RagMarVirtualAccessPolicy` real. `IRagMarVirtualRepository` se sustituye por un spy que cuenta cualquier llamada; el classifier también falla si se invoca.

**Resultado:** principal autenticado sintético de ELFARO con rol OPERATOR (sin FARO_ADMIN) hizo POST a `/api/RAG-MarVirtual/chat`; la respuesta fue 403 Forbidden, contador repositorio/SP=0 y classifier no invocado. No se conectó a SQL, no se usaron cuentas/credenciales reales y no se cambiaron permisos. Esta prueba HTTP acredita la denegación antes del repositorio; el test previo de `Allows()` 2/2 era solo prueba de predicate y no sustituye este resultado.

Build Release del proyecto de pruebas: 0 errores (10 avisos preexistentes/de dependencias). Ejecución focal: 1/1 PASS. Comando: `dotnet run --project <snapshot>\MarVirtualPlatform\API\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -c Release --no-build -- --filter "SPEC006 HTTP denies synthetic non-admin before repository/SP"`. Log test `D:\Proyectos\API_dev\staging\T056-authz-http-test-20261205.log`, SHA-256 `28449BEDAEC71E659F9C22BF2B52DAE7C5D463E125B7EF70DAE8DD098AEFE797`; log build `D:\Proyectos\API_dev\staging\T056-authz-http-release-build-20261205.log`, SHA-256 `6A4EAB03A7D3993CE2A9F5ADC6CFF9E4BD9C236B15BB6A439CDD404D3FA0A8C2`. Test source `RagMarVirtualHttpAuthorizationTests.cs`, SHA-256 `B94B76FCFE7FB1D96FCA0686EA1DAD05AF3B87DDD157E6DE4C7B5D9BE81C1842`; runner `Program.cs`, SHA-256 `56CB3FD025E23C8F8DCD94B14DD41CECB1FD7698F9FADBEADDCC6371F7995988`.

Evidencia saneada `evidence/DEV-Q020-T056-http-authz-inmemory-20261205.json`, SHA-256 `4F810ADB7E041F0C31CA76321EDA227BC72565FAF06C28F27058A194E9672CE1`. Este cambio es de pruebas y no altera el paquete/runtime fix23, cuyo SHA desplegado permanece `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`. QA Angular de T056 sigue pendiente por Tester; esta prueba separada no cambia su dictamen.
## Addendum T056 fix23 — subset de fallos Foundry/Q020 (2026-12-05, UTC)

Se contrastó el código fuente del paquete fix23 descomprimiendo el tar exacto `SPEC006-T056-fix23-no-match-format-20261205.tar.gz` (SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`) en una carpeta nueva. `RagMarVirtualController.cs` coincide byte a byte con el snapshot usado para las regresiones (SHA `2472DE6711F16C2BAA1559381F3FBC55650EEDD6869F2342D5A0360F4AFE341F`). No cambié fuentes de API, paquete ni runtime. El controller ya publica `X-Faro-Agent-Action` al aceptar la respuesta del agente; no hice cambios para el caso QA 067/068 que no capturó ese header.

Ejecuté el filtro `Q020` sobre esa fuente: **33/33 PASS**. Incluye limitación 429, rechazo 403, fallo HTTP 503, error de transporte `HttpRequestException` (mapeado a `FOUNDRY_UNAVAILABLE`), timeout real de la deadline de 1 s cancelando el handler, JSON/contrato malformado y pruebas del controller para errores controlados 503/504/502. Las pruebas de classifier verifican una sola petición/no retry; los casos de respuesta malformada verifican `JsonException` y un solo intento. Las pruebas de fallo del controller comprueban exactamente una invocación del classifier, ningún Explore (sin consulta de datos) ni SaveConversationTurn, y respuesta `RagChatApiError` segura; las aserciones se hicieron sobre el contador, no el texto.

Evidencia: `evidence/DEV-Q020-T056-fault-regressions-20261205.json`, SHA `FFD499ADBFB21B9391B952D7CAC4AC219EFCF7B42E1F3C48EAF379AB45FB5074`. Log Q020 completo `D:\Proyectos\API_dev\staging\T056-q020-fault-tests-all-final-20261205.log`, SHA `E7E5D9D02E48D958716EDCF098CB16F59F10BC7694FB8F0728B0E78BCC04EEFE`; lista de nombres y resultados en el JSON. Build Release posterior: 0 errores, 6 avisos; log `D:\Proyectos\API_dev\staging\T056-q020-fault-release-build-final-20261205.log`, SHA `785C69A519DC46FD627D843C8558DC45EF3409FC666BB9DD641986ADCCF08355`.

El handler que simula fallos/timeout/contratos es una FaultHarness determinista para las ramas de error y no se reporta como integración real con Foundry. La integración v5 continúa acreditada solo por el smoke de runtime fix23 documentado antes. No se desplegó ni alteró el runtime.
## Addendum T056 TEST-006-073 — aclaración pide filtro equivocado (2026-12-05, UTC)

Diagnóstico solo de lectura sobre la evidencia booleana de Tester `evidence/TESTER-Q020-T056-fix23-clarification-prior-query-action-angular-20261205.json` (SHA `AE5F68BD1BD400CD38B9A52BEECC05F9AFFB27A3D53A45A3F30A5EC7B347F594`) y la fuente byte-a-byte atribuida a fix23. La única solicitud observada obtuvo `aclarar`, Foundry=1, retry `NOT_REQUESTED`, cero filas; la evidencia registra `messageAsksApplicationFilter=true`, `messageRequestsMissingUserFilter=false`, `clarificationRequired=false`, sin persistir prompt/texto/correo/IDs. La prueba de QA especificó la aplicación y omitió el identificador de usuario.

La fuente de API pasa `question` directamente a `ClassifyAsync`; el builder la envía como mensaje `user` sin reescribir su texto. El contexto estático menciona las relaciones con roles/usuarios y pide aclarar sólo el dato faltante, pero no formula explícitamente que `ROLE_USER` requiere identificador USER y que, con aplicación ya especificada, se pregunte sólo por el usuario. Cuando Foundry devuelve `aclarar`, el controller entrega `MensajeAlUsuario` directamente a la respuesta; no aparece un parser API que cambie la aplicación por usuario ni un filtro dinámico del API que borre el valor explícito.

**Conclusión:** la app explícita no se pierde en el request ni se sustituye en el controller. El desajuste observado es la orientación/interpretación de la rama de aclaración del agente: el mensaje pide el filtro ya presente en vez del faltante. La causa de producto más concreta en la fuente del candidato es contexto de desarrollador insuficientemente específico para la dirección `ROLE_USER`. La evidencia Angular no registró la versión por petición y no se examinó el texto guardado de instrucciones de v5; por tanto no atribuyo la diferencia entre instrucción almacenada y comportamiento del modelo. No hice cambios a API, prompt, Foundry, recursos ni runtime.

Cambio mínimo propuesto, sujeto al alcance/aprobación de Coordinator: agregar una instrucción neutral `ROLE_USER` que declare obligatorio el identificador USER y ordene, cuando la aplicación esté explícita pero falte el usuario, solicitar sólo el usuario; nunca volver a preguntar por la aplicación presente. No inferir filtros del historial. Evidencia de análisis booleana `evidence/DEV-Q020-T056-clarification-context-analysis-20261205.json`, SHA `85056DB47D8C02A4E5B3AEE6164510E679E393E4661A17C39D4BD5ACA692A186`. No se alteró `TEST_REPORT.md` ni se cambió el dictamen PARTIAL.

## Addendum T056 — aclaración sin catálogo y corrección del checker — 2026-12-05 · UTC

Se verificó el controlador de la fuente correspondiente a fix23 (SHA `2472DE6711F16C2BAA1559381F3FBC55650EEDD6869F2342D5A0360F4AFE341F`). La regresión `ClarificationSkipsDataCatalogProcedures` pasó en el harness local: una respuesta `aclarar` se entrega en el DTO/serialización sin alteración, con una invocación de classifier; `Explore=0`, `ListEntities=0`, `SaveContext=0` y un turno de conversación persistido. No se abrió conexión SQL. Es evidencia de contrato controlada, no integración real con Foundry ni SQL. El log de prueba tiene SHA `4F55F032F8E4C6B175CEE113842E7721D42376742B14BC04EDA391E06A3446D8`; el archivo de prueba `RagMarVirtualNoMatchControllerTests.cs` tiene SHA `1AEB3D7A6B9531533D7A6FC5983BCD7D54EFCB1CB97896B119D7ECDA10CA63B4`.

También pasó la regresión del branch de cero filas: una llamada al classifier, retry `ACCEPTED`, cero ítems y respuesta natural segura serializada; el texto genérico se conserva para el mensaje sintético inseguro. Log SHA `83057D65B09D61C4912FB471351929DC764991038EB44F75878EEE519093F8C5`.

**Corrección del dictamen del checker de C1686:** el smoke API normal exacto sobre fix23 registró respuesta presente de longitud 53, `answerEqualsFallback=false`, `headingEqualsAnswer=true` y `passesExactControllerGuard=true` (evidencia `evidence/DEV-Q020-T056-fix23-message-shape-20261205.json`, SHA `19FB545EC72D5537684214BBF5894A093CEF872F3209220A8367CE6C9447B7CB`). Por tanto, el resultado natural estaba visible; el checker anterior lo marcó falsamente como FAIL porque aplicó un requisito de forma de frase que no pertenece a la guarda `IsSafeNoMatch`. El JSON histórico C1686 conserva el dictamen emitido en ese momento (SHA `9BD8A88404F74BB6518479FD08C0620B4DF86FC9CAE7C961CB482D50692E9B27`); este addendum corrige su interpretación sin sobrescribirlo. Fix23 sigue activo; no se modificaron producto, paquete ni runtime.

Evidencia saneada del test de aclaración: `evidence/DEV-Q020-T056-clarify-no-catalog-sp-20261205.json`, SHA-256 `8F89783DFA59E88F75797F8006A7BFC2E3D150A78CB7D08340498670B67D03D0`. El harness y los logs están bajo `D:\Proyectos\API_dev\staging\T056-fix22-source-20261205\MarVirtualPlatform\API\Mantarraya.Auth.Api.Tests` y `D:\Proyectos\API_dev\staging`; su ruta y hashes constan en el JSON. Los resultados del harness no elevan T056 global a PASS ni sustituyen la reconciliación de QA independiente y otros gates.


### Corrección de interpretación de TEST-006-073

La sección de diagnóstico anterior describía un posible defecto de orientación para una consulta que supuestamente especificaba aplicación y omitía usuario. La revisión de la consulta ejecutada confirmó que no especificaba ninguno de los dos filtros; por ello, pedir aplicación es una aclaración válida y no se demostró defecto del agente o del API. No se modificó el prompt ni el producto por este hallazgo. La prueba controlada descrita arriba acredita `aclarar → Explore/ListEntities=0`, conservando el guardado normal del turno. Según la última adjudicación comunicada por Coordinator, TEST-006-073 quedó PASS focal; el registro Tester anterior permanece como evidencia histórica de la ejecución previa. Esto no convierte T056 global en PASS ni cierra SPEC006.

### Chat68 caso48 — catálogo global de usuarios email-only

**Root cause confirmado en API:** la ruta general de `ListEntities(USER)` llegaba a `ProjectAnswerWithUserEmailMap`, pero su rama `CatalogEntityType/ListEntityOnly` reconstruía las etiquetas y referencias con `AddSelectableContent` sin pasar el mapa `USER_EMAIL`. Por eso el catálogo exponía el alias/nombre de USER como texto de selección; Angular sólo copia el campo `insertionText` recibido y no puede resolver el correo ausente. La ruta ROLE_USER no era la causa de esta discrepancia. El caso requiere que la relación de catálogo resuelva el correo autorizado, y que la proyección global mantenga correo únicamente en tarjeta, `DisplayLabel` e `InsertionText`, preservando `EntityType=USER` y el identificador estructurado.

En `D:\Proyectos\API_dev` se conectó el lookup `USER_EMAIL` para `ListEntities(USER)`, se pasó el mapa a la rama global de proyección seleccionable y se impidió crear referencia USER cuando el correo válido no existe. No hay fallback a username/nombre. La regresión sintética `GlobalUserCatalogUsesEmailOnlyReferences` coteja texto visible, `DisplayLabel`, `InsertionText`, tipo USER, `EntityId` no vacío y ausencia de referencia cuando falta correo. Evidencia `evidence/DEV-Chat68-case48-global-user-email-projection-20261205.json`, SHA-256 `15A47FB541813117C4F93D62EC0765CF97EFCD783E84074255E56220908A1709`.

Verificación local: build Release del test project PASS (0 errores; 62 advertencias); filtro de regresiones `SPEC006` PASS 70/70; prueba focal PASS. SHA-256 de controller `D4FD20A7E77FC5222A5FA43DDC865FA015FE6A1A5501E0A85E4F459940613C8D`, proyección `1020B6F3AD2ED87E46330D40503465D1EA233DA30BBC178EEDFE4E2F678F6AD8`, selectables `E79CB21084E47A10371B309566374F17FA306D4ADC452B6497CF4E58DCA1178C`, regresión `0D857143815FA4C7F810FFDD637E0ABA60DAF7BEA48B7BA9B407FCBD7BAB0BCF`.

**Candidata/DEV:** sin paquete y sin despliegue. Fix23 permanece activo; no se ejecutó smoke API DEV. `API_dev` carece de Git verificable y ya divergía del snapshot fix23 en cinco archivos antes de este cambio; esos cambios preexistentes no se incluyeron ni adjudicaron a caso48. Antes de `Preparar/Enviar`, Coordinator debe fijar la candidata fuente que incorpore sólo el delta aprobado sobre fix23 o revisar expresamente la integración de `API_dev`; después Development podrá ejecutar la consulta desde la ruta API normal y comprobar la referencia email-only. Tester conserva FAIL hasta su retest independiente Angular.

### Chat68 caso48 — fix24 preparado desde snapshot fix23 — 2026-12-05

Coordinator indicó conservar el snapshot `staging/T056-fix23-active-source-20261205` intacto y trabajar sobre copia nueva. Se aplicó un único cambio de runtime en `staging/Chat68-case48-fix24-from-fix23-20261205`: la rama `ListEntities(USER)` ahora consulta el SP autorizado `USER_EMAIL` por cada nombre de cuenta y reescribe únicamente la tarjeta/referencia de catálogo a correo. Si falta un correo válido, la tarjeta informa que no está registrado y la referencia no es seleccionable; no hay fallback a nombre o alias. `EntityType=USER` y el `EntityId` opaco existente se conservan para correos válidos. No se alteró el código de Angular, SQL/SP, fixture, datos ni permisos.

La matriz por SHA de los árboles de runtime (excluidos `bin/obj`) encontró **un solo archivo distinto** respecto al snapshot fix23: `MarVirtualPlatform/API/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`. SHA fix23 `2472DE6711F16C2BAA1559381F3FBC55650EEDD6869F2342D5A0360F4AFE341F`; SHA candidato `3E5185032AA067D133912AFA5B9E4E752E15482926965976933D4813DCFEB6D4`; el controlador extraído del paquete tiene el mismo SHA candidato. El test se mantuvo fuera del paquete.

Sobre la fuente candidata exacta, la regresión aislada sintética `Case48ProjectionSmoke` pasó: display visible, `DisplayLabel` e `InsertionText` coinciden con el correo; `EntityType=USER`; `EntityId` no vacío; no hay referencia si falta correo; el alias está ausente en la serialización. Su proyecto de smoke referencia directamente el `Mantarraya.Auth.Api.csproj` de la copia candidata. Build Release de esa API: PASS, 0 errores y 6 advertencias. El test/source está enlazado a ese mismo archivo candidata SHA; no se usó la API_dev divergente.

El paquete empaquetado con `Mantarraya-Dev.ps1 -Accion Empacar` es `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case48-fix24-20261205.tar.gz`, SHA-256 `34A36C7FB082FCDD60257AD8334BBCAA66445CEDC8A236A8984DE4F9C0C855B2`. `Preparar` terminó correctamente con Docker publish; tag `mantarraya-dev:rel-34a36c7fb082fcdd60257ad8334bbcaa66445cedc8a236a8984de4f9c0c855b2`, manifest list SHA `872E670B61A2DCD14D20D67716046D385CB10D5473DE0A5AF4423057582C878D`, image manifest SHA `8A3503B1362039F938F90499593EAD3B6D081FFFA36568BD91DCE0BFE463C8F7`, config SHA `C34C893AAC24DBA4054020A70DCCDD7FEB231F560A06E3A27582D00981F164CF9`. El paquete mantuvo igual SHA antes y después de `Preparar`. `Estado` confirmó Swagger disponible; no se ejecutó `Enviar` y la API activa no fue modificada. Evidencia saneada: `evidence/DEV-Chat68-case48-fix24-package-20261205.json`.

**Smoke pendiente antes de habilitar QA:** después de activar el paquete en Mantarraya DEV, Development debe consultar el catálogo general sintético de usuarios por la ruta API normal, comprobar respuesta de tarjeta y referencia con correo-only y verificar tipo/id estructurados; debe confirmar que la selección no despacha consulta automática, y que el seguimiento ROLE_USER explícito USER04 + AppA devuelve el expected sintético Admin/AppA. No se hizo ese smoke en esta etapa porque `Preparar` deja la API en runtime sin cambios y el encargo prohíbe `Enviar` todavía. Caso48 conserva el FAIL de Tester hasta el retest Angular independiente.

### Chat68 caso48 — smoke fix24 fallido y rollback — 2026-12-05

**Corrección de estado del addendum anterior:** por instrucción del Coordinator, se revalidó SHA del paquete fix24 (`34A36C7FB082FCDD60257AD8334BBCAA66445CEDC8A236A8984DE4F9C0C855B2`) y se ejecutó `Enviar` sólo a `mantarraya-dev`. El runbook reportó imagen `mantarraya-dev:rel-34a36c7fb082fcdd60257ad8334bbcaa66445cedc8a236a8984de4f9c0c855b2`, manifiesto OCI `3C5D192591A4C6A3C7C80DD53B920887AA7F2F74F2E4EE3AA105B3768759DD3F` e image manifest `8A3503B1362039F938F90499593EAD3B6D081FFFA36568BD91DCE0BFE463C8F7`. `Estado` reportó Swagger disponible.

Smoke por la ruta API normal a través del proxy Angular con la cuenta QA de ELFARO (login y logout HTTP 200; no se guardaron credenciales): la consulta de catálogo general devolvió HTTP 200, `APPLICATION_USER`, Foundry=0 y 60 referencias USER; todas las referencias observadas fueron email-only. Sin embargo, no se encontró la referencia sintética USER04 esperada. La consulta de roles con USER04 y App A devolvió HTTP 200, `APPLICATION_ROLE`, Foundry=0, un grupo/ítem y marcadores Admin/App A, cuando el expected requería `ROLE_USER`. Por el intent incorrecto y la ausencia de la referencia esperada, **el smoke es FAIL**, aunque los marcadores de rol/aplicación aparezcan. El smoke API no ejecutó la interacción Angular de selección; `selectionNoSend` queda sin verificar aquí.

Según el rollback instruido, se restauró el paquete fix23 SHA `97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813`, tag `mantarraya-dev:rel-97b4afdf457dd2708b24a515c5749a3a467fadcfc626ab41052f798a53481813`; el runbook validó Swagger y `Estado` volvió a confirmar disponibilidad. No se repitieron consultas después del rollback. Fix24 no queda habilitada para Tester; caso48 conserva FAIL. Evidencia saneada `evidence/DEV-Chat68-case48-fix24-smoke-rollback-20261205.json`, SHA del artefacto `55B4E4A6A0621FA1C6732C7F8537F2709E1D204A70C97D1179F5C0B27865E1AE`, SHA-256 del resumen saneado `F040652158BA196E22A787B253ECF9E2069421D5F33345307BDC40C804568C5C`.

Siguiente diagnóstico permitido: localizar por qué la consulta explícita de USER04 + App A se resuelve como `APPLICATION_ROLE` antes de un nuevo candidato. No cambiar preguntas de prueba, SQL, datos, fixtures, Foundry o UI para ocultar el FAIL. Después de una causa confirmada y regresión, deberá prepararse otro fix derivado del snapshot activo y verificarse en DEV; Tester hará la interacción de selección/no-envío.


### Caso 48 — contraste read-only run03 vs fix24 rollback (2026-12-05, America/Mexico_City)

**Resultado:** diagnóstico documental solamente; no se cambió código, no se ejecutaron consultas a datos, no se creó paquete/candidata ni se desplegó. Caso48 permanece FAIL.

En la ejecución independiente de Tester sobre fix23 (`TESTER-Chat68-case48-USER04-AppA-fix23-run03-20261205.json`, SHA-256 `EAD04ADB1A3697DFD2CC54C68F52E9BC924FB4FF9F70F6BBFF675309E88A140F`), `setup_USER04_search` usó una búsqueda por nombre y obtuvo `APPLICATION_USER`, seis ítems, Foundry=0. La referencia USER tenía tipo e ID opaco, pero su etiqueta/inserción era el alias sintético compuesto, no correo. La interacción insertó ese alias más App A; la petición posterior fue `ROLE_USER`, Foundry=0, cero ítems. La evidencia registra `expectedUser04Identity=false`, `followupDraftHasSelectedEmail=false` y `roleAndApplicationFiltersExact=false`.

El smoke del paquete fix24 (`DEV-Chat68-case48-fix24-smoke-rollback-20261205.json`, SHA-256 `55B4E4A6A0621FA1C6732C7F8537F2709E1D204A70C97D1179F5C0B27865E1AE`) probó otra operación: el listado global USER (`ListEntityOnly`). Obtuvo 60 referencias email-only y no encontró la referencia esperada USER04. Su segunda consulta se clasificó `APPLICATION_ROLE`, no `ROLE_USER`; por tanto no acredita el resultado de seguimiento del caso. Fix24 fue revertida a fix23 y no queda candidata activa.

El diff del controller fix23→fix24 confirma que el único cambio de runtime se limita a `CatalogEntityType && ListEntityOnly`: resuelve `USER_EMAIL` y sanea las referencias del listado global. La búsqueda por nombre usada en run03 (relación `APPLICATION_USER`, no `ListEntityOnly`) queda fuera de ese cambio. Así se explica por qué fix24 no cubrió esa interacción. Con la evidencia disponible no se puede atribuir la ausencia de USER04 del listado global a una regresión de código o al catálogo/fixture; tampoco se puede confirmar por qué el alias insertado terminó en cero filas, pues run03 no conserva los filtros efectivos y el sujeto insertado no era el correo.

**Alcance pendiente de decisión:** Q-011/FR-029 y FR-032 especifican la referencia USER del encabezado `ROLE_USER/RIGHT_TO_LEFT`; Q-005/FR-025 sólo normalizan ficha/inserción cuando la etiqueta ya tiene formato correo más nombre parentético. La expectativa de convertir una referencia USER generada por búsqueda `APPLICATION_USER` de alias/nombre a correo no está expresada en esos límites. Cualquier ampliación de email-only a esa ruta requiere decisión de Coordinator/PO y actualización de expected antes de implementar. Si se aprueba, el cambio mínimo sería proyectar el correo autorizado en esa referencia conservando `EntityType=USER` e identidad estructurada y retestar con el correo insertado más App A.

### Chat68 caso49 — preflight live SQL solo lectura — 2026-12-05

Se ejecutó preflight autenticado independiente a `MarVirtualDb_Dev` como `marvirtual_dev` mediante `sqlcmd.exe` y la entrada autorizada `.secrets/Credenciales.env`/`DB development`; `SQLCMDPASSWORD` fue efímero y retirado. El túnel `127.0.0.1:11433` respondió. Salida efectiva: `DB_NAME=MarVirtualDb_Dev`, `USER_NAME=marvirtual_dev`, `ORIGINAL_LOGIN=marvirtual_dev`, exit code 0.

La inspección read-only del SP live confirmó `APPLICATION_USER`, ambas direcciones LTR/RTL, filtros `Application.Code=@a` y `Application.Name=@a`, proyección reversa y firma exacta de siete parámetros. Conteo agregado de App A reservada: una app coincidente, dos memberships, dos elegibles (app y membership activas; usuario activo, desbloqueado y no eliminado). No se expusieron filas/identidades ni se ejecutó DML, Load, Reset, Verify, cambio de SP o fixture. Evidencia saneada: `evidence/DEV-Chat68-case49-sql-readonly-20261205.md`.

El baseline y el contrato live son consistentes con expected y con `APPLICATION_USER/RIGHT_TO_LEFT` usando el nombre visible del chip. No explican el cero observado por Tester en fix23. La causa queda acotada a parámetros efectivos/normalización entre resolver, repository y SP en la llamada real; es el siguiente diagnóstico requerido. No se hizo parche ni se promovió el dictamen: caso49 sigue FAIL. Snapshot de DEV_REPORT previo: `evidence/snapshots/DEV_REPORT-before-case49-sql-readonly-'+$stamp+'.md`.

### Chat68 caso48 — email-only para búsqueda USER por nombre/alias, fix25 aislado (2026-12-05, America/Mexico_City)

**Alcance autorizado:** el PO autorizó ampliar email-only a búsquedas USER. Se trabajó en una copia nueva de `D:/Proyectos/API_dev/staging/T056-fix23-active-source-20261205`, ubicada en `D:/Proyectos/API_dev/staging/Chat68-case48-fix25-search-emailonly-20261205`. No se modificó el checkout compartido, el candidato activo ni DEV; no se preparó ni envió paquete.

**Causa/cambio:** el branch de resultados ya resolvía `USER_EMAIL` para `ROLE_USER`, mientras que una búsqueda por nombre/alias que produce `APPLICATION_USER/RIGHT_TO_LEFT` pasaba directamente a `ProjectAnswer`, sin resolver el correo del USER fuente. Se amplió el selector de esa consulta explícita por sujeto para llamar al mismo lookup autorizado `USER_EMAIL` sobre el lado izquierdo. El proyector mantiene igual el encabezado/texto de la respuesta y `EntityType=USER`/`EntityId`; sólo la metadata seleccionable (`DisplayLabel`/`InsertionText`) usa el correo. Si el lookup no devuelve un correo válido, no se emite referencia USER con alias o nombre. El listado global (`ListEntityOnly`) conserva su ruta separada. El diff runtime respecto del snapshot fix23 se limita a `RagMarVirtualController.cs`: base SHA `2472DE6711F16C2BAA1559381F3FBC55650EEDD6869F2342D5A0360F4AFE341F`; copia fix25 SHA `34B555ADD19582E6672574887911732BD9459BECAE096B141F5282905550220B`.

**Regresión/build:** la regresión sintética ejecuta el helper de control para `APPLICATION_USER/RIGHT_TO_LEFT`, llama `FindEmailByUserNameAsync` contra un repositorio USER_EMAIL falso, proyecta/serializa el resultado y comprueba texto original conservado, referencia USER e ID opaco, display/inserción email-only y ausencia de referencia de alias si falta correo. No conecta con SQL/Foundry/DEV. Test source `API/Mantarraya.Auth.Api.Tests/Spec006SelectablePresentationTests.cs`, SHA `B6A80F55F87AFD4841C85566CFEBDFCDD3ABF4132E3BB820B1A0CCF2F28A24C8`.

- Build Release del test project: PASS, 0 errores y 12 advertencias. Log `D:/Proyectos/API_dev/staging/Chat68-case48-fix25-search-emailonly-20261205/build-release.log`, SHA `BACC75E6BEC4E7CB15C849EE35A3B4AC46398639DC9E0E65B3888DC98FC5A64C`.
- Regresión focal USER search: PASS 1/1. Log `D:/Proyectos/API_dev/staging/Chat68-case48-fix25-search-emailonly-20261205/test-user-search.log`, SHA `D7591902DE820F0C1D74C2FF634955DEF91E79F443F86644C0EA12704181C376`.
- Q-011 focal: PASS 3/3. Log `D:/Proyectos/API_dev/staging/Chat68-case48-fix25-search-emailonly-20261205/test-q011.log`, SHA `AEFE5EDCD65914B777B277AF9FC2AFEBD6921F61792A9B508BAE99B8CD747ED2`.
- SPEC006 completo sobre este snapshot/test corpus: PARTIAL, 70 PASS / 3 FAIL. Los nombres de los casos fallidos y salida íntegra están en `D:/Proyectos/API_dev/staging/Chat68-case48-fix25-search-emailonly-20261205/test-spec006-full.log`, SHA `F87A85C56CBA240079D3112EFDE60CB11A22B50F3DFD087F15D37EA51FB94AD4`. Incluye el test de catálogo global email-only que espera el delta fix24 no presente en base fix23, además de dos pruebas de parser/chip no correspondientes a esta modificación; no se reporta la suite global como PASS.

Evidencia saneada `evidence/DEV-Chat68-case48-fix25-search-emailonly-20261205.json`, SHA `4A0929C2685D7D4F9EC588E0C56D38C7BE5A18B73B780640011E6C137BD1EF04`. No contiene datos personales ni se capturó salida de sistema real. **Caso48 conserva FAIL** hasta integrar con los resultados Tester pendientes y atender el posible fix de caso49; este snapshot no está listo para despliegue/QA ni se desplegó.

### Chat68 caso49 — causa confirmada en reproducción local fix23 — 2026-12-05

Caso49 se reprodujo en una copia temporal del test project que referencia el API source snapshot fix23 y una LocalDB aleatoria con fixture sintética. La frase de listado con “en esta aplicación SPEC005PQA Aplicación A” resolvió a `APPLICATION_USER/RIGHT_TO_LEFT`, pero `ApplicationQuery` recibió `esta aplicacion spec005pqa aplicacion a`; el SP devolvió 0. Con el filtro literal exacto del nombre App A, el mismo repositorio/SP devolvió 2 filas y la proyección generó 2 elementos. El escenario equivalente usando código de aplicación pasó. La ejecución no tocó SQL DEV ni fuentes/fixtures del repo; el suite completo informó un fallo ajeno T005-29, por lo que no se cuenta como PASS global.

**Root cause:** la regex `TryResolveEnabledApplicationUsersQuestion` normaliza la oración completa antes de capturar el nombre, y su prefijo opcional no contempla “esta” en “en esta aplicación”. El grupo absorbe las palabras de intención junto con el nombre de la app; además la captura ya perdió capitalización/acentos. `CanonicalizeApplicationQuery` conserva ese literal no reconocido, y Dapper lo enlaza sin cambios. El SP compara por igualdad el filtro con código o nombre, sin coincidencia. El resultado vacío ocurre antes de Dapper row mapping/presentation; ambos mapean/proyectan correctamente al usar el nombre exacto.

No se modificó código, test compartido, SQL/SP, datos/fixtures persistentes ni se desplegó. El dictamen Tester caso49 sigue FAIL hasta corrección/regresión autorizada y retest Angular. Detalle y evidencia saneada: `evidence/DEV-Chat68-case49-fix23-local-repro-20261205.md`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-case49-root-cause-'+$stamp+'.md`.

### Chat68 casos 48/49 — fix26 integrado, desplegado solo a DEV y smoke API focal (2026-12-05, America/Mexico_City)

Se integró en una copia aislada de fix25 la corrección confirmada para capturar `esta aplicación` sin alterar el literal de nombre/código, conservando el cambio Q-011 email-only del caso48. Build Release API: 0 errores y 58 advertencias existentes. Comparación SPEC006: baseline fix25 68 PASS/3 FAIL; fix26 69 PASS/3 FAIL, con exactamente los mismos tres fallos preexistentes y mismos mensajes; el nuevo PASS corresponde a la regresión focal añadida. LocalDB sintética aislada confirmó dos memberships con `esta aplicación {App A}`, nombre exacto y código exacto; no hubo cambios SQL/SP/fixture compartidos.

Paquete `D:/Proyectos/API_dev/staging/SPEC006-Chat68-case48-49-fix26-20261205.tar.gz`, SHA-256 `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`. En DEV quedó la tag `mantarraya-dev:rel-fd0df04e70f0f53b63a27c6cec599f0a89d487e8a4eb7d99b1a9d2d02d7dbd2a`; `Preparar`/`Enviar`/`Estado` validaron Swagger. Manifest OCI de Preparar: índice `sha256:aa99ee6d7ee63fffc889bd8931760b5f8efe84ac45dcbd5da7d4002276dec550`, config `sha256:0f38a85a4044c0f9cd73be98871fc7d509235b8caa01711cd0b14648b5355adc`, manifest plataforma `sha256:109149dc0b2920f1bfbbb9a01c2de7b999626b5dc9aacbe5ac1684e2abc89642`. El SHA del paquete se mantuvo idéntico antes/después; no se revirtió.

Smoke Development por API normal usando proxy Angular `localhost:4200`: login/logout HTTP200. Caso48 `ROLE_USER`, Foundry0, 1 grupo/resultado, una referencia USER y Q-011 email-only verdadero; caso49 `APPLICATION_USER`, Foundry0, 2 resultados/membresías y dos referencias que coinciden exactamente con USER01/USER04 sintéticos. Ambos `PASS_API_FOCAL`; evidencia saneada `evidence/DEV-Chat68-case48-49-fix26-api-smoke-20261205.json` SHA `69B3361C5550406EC1B04A19A8821E3D551A3E370EDA2A39A5902D7D2196D454`, runner `tools/Invoke-Chat68Case48-49ApiSmoke-fix26.ps1` SHA `51231E3B1B867602AA805E7A339DB58BC9CF45790FBF9CA899A164BBAFC8C183`. Primera ejecución con vectores de correo incorrectos quedó preservada y excluida del dictamen en `evidence/DEV-Chat68-case48-49-fix26-api-smoke-attempt01-invalid-vector-20261205.json` SHA `8C21F4F6F53F8E9590852D706F9694478AD7984FEFD413EE8BE22FF173A7ED44`.

Desarrollo entrega a Coordinator el handoff para retest independiente Angular Tester sobre fix26. No se modificó `CURRENT_TASK.md` ni `TEST_REPORT.md`; los fallos/dictámenes Tester históricos conservan su candidata y no se elevan a QA PASS. SPEC006 permanece abierto.

Detalle operativo y evidencia: `evidence/DEV-Chat68-case48-49-fix26-api-smoke-20261205.md`.


### Chat68 casos 48/49 — fix27 integrado y activo en DEV (2026-12-05, America/Mexico_City)

Se integró Q-011 en `APPLICATION_USER` preservando la respuesta original y proyectando correo validado únicamente en referencias USER seleccionables; identidad tipada y filtros se conservan, y una identidad sin email no produce referencia de respaldo. Regresiones sintéticas separadas para casos 48/49: PASS. Build Release: 0 errores; SPEC006 72/72 PASS y SPEC005 35/35 PASS. Se conservó la fuente oficial `D:/Proyectos/API_dev` y los cambios locales de T056. Git: `NO_DISPONIBLE` (Git no reconoce el checkout), sin bloqueo para el cambio.

El primer paquete fue rechazado antes de `Preparar` por perfiles Web Deploy con espacios fuera del allowlist; no modificó DEV. El paquete limpio final `D:/Proyectos/API_dev/staging/SPEC006-case48-49-fix27-clean-20261205.tar.gz`, SHA-256 `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`, pasó `Preparar` y `Enviar` a Mantarraya DEV. Tag `mantarraya-dev:rel-b2d985ec5958decef68a2e2709146f5424ba83eb515fed58ab12da3084191d6d`; manifest list `sha256:57f029dec4acd16a9704e83e7e94d7309bab9c34aaed6b9aa1719b454d433675`, manifest de imagen `sha256:2ebdf8b77c4f2f47a1fa16056d953bb549de990c4febb67443ab416f3e07f334`. El runbook informó Swagger validado y `Estado` independiente confirmó Swagger responde. Un curl inicial durante reinicio recibió `Empty reply`; no se repitió el deploy y el posterior Estado fue saludable.

Smoke por API normal a través de proxy Angular `localhost:4200`: login/logout 200; caso48 `ROLE_USER`, 1 grupo/resultado, Foundry=0 y referencia email-only; caso49 `APPLICATION_USER`, 2 resultados, ambas referencias USER email-only y Foundry=0. Ambos `PASS_API_FOCAL`, con resultado saneado en `evidence/DEV-Chat68-case48-49-fix27-api-smoke-20261205.json` (SHA-256 `01DC0418351AF6FC58B85DA9AD7A14261CC8C78714799E0C2316A4B228AE7517`); runner `tools/Invoke-Chat68Case48-49ApiSmoke-fix27.ps1` (SHA-256 `BEBF08333076F6D7AED5B3CB0667B3FEAE2A402B4B1F0D7761C0C42CE95D334B`). Informe técnico detallado: `evidence/DEV-Chat68-case48-49-fix27-20261205.md`.

Rollback manual queda documentado hacia fix26, paquete SHA `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`; no se ejecutó. Handoff a Coordinator para retest independiente Angular de 48/49. La API focal no prueba selección/no-envío ni cierra T056/T072/T073 ni la reconciliación Chat68. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

### Diagnóstico Development — discrepancia QA caso49 en fix27 (2026-12-05, America/Mexico_City)

No se demostró un fallo del filtro/API; TEST-006-079 no permite determinar la correspondencia de USER01 con una referencia email-only. Su script detecta USER01 buscando `SPEC006CHAT68QA_USER01` en etiqueta/inserción, incompatible con Q-011 que requiere correo-only. Para USER04 el matcher sí admite el correo o username. Por ello el booleano `user01Expected=false` y la ausencia de selección USER01 pueden ser falsos negativos del instrumento, y la evidencia saneada no conserva dato transitorio para verificarlo.

`fixtureAppA=false` se calcula buscando el literal App A dentro de la respuesta JSON; un listado APPLICATION_USER puede devolver sólo usuarios y no repetir el filtro. `appAFilterPreserved=true` sólo prueba el texto del draft, no el parámetro SQL. Así, estos marcadores no acreditan ni descartan el filtro efectivo. El runner construyó la misma consulta explícita que el smoke API al insertar el chip App A. El resolver implementa `APPLICATION_USER/RIGHT_TO_LEFT` con `ApplicationQuery` capturado literalmente; los tests de resolver y la fixture documentada esperan USER01 y USER04 para App A. Sin el conjunto email↔EntityId en memoria no hay causa funcional de backend demostrada.

Recomendación a Tester: suplemento de caso49 desde Angular, sin SQL/reset ni cambios de datos, verificando en memoria que las dos referencias USER son exactamente los emails sintéticos esperados de USER01/USER04, asociando clicks a IDs opacos y comprobando no-envío por cada selección. Persistir sólo booleanos/conteos; conservar TEST-006-079 como FAIL hasta ese cotejo. El detalle está en `evidence/DEV-case49-fix27-diagnostic-20261205.md`. No se modificó API ni se preparó candidato nuevo.

### T072 — preflight SQL y smoke API matrix en fix27 (read-only, 2026-12-05 America/Mexico_City)

Revalidé el preflight por túnel a `127.0.0.1,11433`: base/principal `MarVirtualDb_Dev`/`marvirtual_dev` (también `ORIGINAL_LOGIN=marvirtual_dev`). El SP live `MARVIRTUAL.Chat_ExploreAccess` tiene `modify_date=2026-12-04 19:06:20.570`, definición SHA-256 `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` y firma de siete parámetros compatible (dos GUID, dos varchar(32), tres nvarchar(200)). Sólo metadatos; sin DML/lectura de filas personales.

Matriz API T072 sobre fix27 SHA `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`: 30 consultas reales (19 direcciones + 11 límites), 30 HTTP200, intents esperados, Foundry=0, 27 PASS/3 FAIL. Fallan Q023-07, 11 y 19 porque el texto `answer` contiene email de usuario en vez del marcador/nombre esperado; relación/items sintéticos sí se observaron. Causa read-only confirmada: `RagMarVirtualPresentation.ProjectItems` retorna `userEmailByName` como texto de item en líneas 158–160; Q-011 exige preservar respuesta original y limitar correo-only a ficha/inserción. No se realizó corrección ni despliegue; T072 queda FAIL 27/30 hasta corregir y revalidar. Evidencia `evidence/DEV-Q023-T072-fix27-readonly-20261205.md`; matriz saneada `evidence/DEV-Q023-T072-api-matrix-fix27-rerun20261205-20261204.json` SHA `63DFEF6E53BDFC0E0356C9F89E4669BFB448CB7A17F9D564C634829AC9AC1E65`. API `Estado` posterior confirma Swagger responde. Referencia de rollback manual a fix26 queda documentada en la evidencia; no se ejecutó.

### Q023/T072 fix28 Q-011 — DEV PASS, QA Angular pendiente (2026-12-05, America/Mexico_City)

Corregí la proyección visible de USER para Q023-07/11/19: conserva el texto original en la respuesta; las fichas/atajos seleccionables siguen usando únicamente el correo validado, con `EntityType=USER` e identidad estructurada. Build Release: 0 errores; runner: SPEC006 73/73 PASS y SPEC005 35/35 PASS. La regresión verifica las tres consultas y Q-011. El runner agregado tuvo 16 fallos ajenos por rutas de SPEC/repositorios externos no montados; no falló ningún caso SPEC006/005.

La candidata `D:/Proyectos/API_dev/staging/SPEC006-T072-fix28-q011-20261205.tar.gz`, SHA-256 `ECB64EC90C8B89895F098B15534CC081D74E5A31F3C4BBCFF335158511796946`, pasó Preparar y Enviar en Mantarraya DEV. Tag `mantarraya-dev:rel-ecb64ec90c8b89895f098b15534cc081d74e5a31f3c4bbcff335158511796946`; manifest de plataforma `sha256:bb7784adbd260a82e5db33c7696025eaaf2e788f621e815e8412dafcf579810a`. El runbook validó Swagger y Estado confirmó que Swagger responde.

Smoke focal API normal: Q023-07/11/19 3/3 HTTP200, intención esperada, Foundry=0; la respuesta conserva el marcador/nombre, no incluye el correo y las referencias USER siguen email-only con ID/tipo íntegros. La matriz API T072 completa quedó 30/30 PASS, 0 FAIL, Foundry=0. Evidencias saneadas y hashes, prueba focal fallida inicial de runner (aserción de conteo demasiado restrictiva), rollback manual a fix26 y límites constan en `evidence/DEV-Q023-T072-fix28-q011-20261205.md`. El retest Angular independiente de Tester aún es requisito de QA; no se cierra SPEC006 ni se eleva QA global.

### Chat68 caso49 — fix29 en DEV (2026-12-05, America/Mexico_City)

Implementé la dirección APPLICATION_USER/LEFT_TO_RIGHT para consultas con aplicación explícita y proyecté la entidad USER desde el lado derecho. La regresión sintética valida que App A devuelve exactamente USER01 y USER04, mantiene el filtro literal y referencias USER con ID/tipo estructurado; la ficha e inserción usan correo-only, y sin correo no hay fallback a alias/nombre. En Angular el texto de respuesta original vuelve a permanecer visible junto con las referencias seleccionables; no cambié estilos/diseño. La selección no emite una consulta automática en la regresión de página.

Validación local: API Release build 0 errores (6 advertencias de dependencias conocidas); SPEC006 73/73, SPEC005 35/35, SPEC004 fault harness 7/7; Angular access-admin 17/17 y build de producción exitoso (advertencias de budget: bundle inicial +9.50 KB y SCSS +1.35 KB). El paquete D:\Proyectos\API_dev\staging\SPEC006-case49-fix29-clean2-20261205.tar.gz SHA-256 64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7 pasó Preparar y Enviar; el SHA se verificó antes/después. Tag mantarraya-dev:rel-64ebc61874cae53812886443cde352176c87e31d4dd65eb3b505d5cb5f253fc7; OCI manifest list sha256:7c886b239a74e4833aa574f875243d71dbdc7b785ccc5d77efb6d580a9584622; config sha256:3ce291f31a8802ed20d3a1823e07fc7bd14f67e79e0dde68c48d0df984c34154. El runbook confirmó despliegue validado y Estado confirmó Swagger disponible.

No ejecuté el smoke funcional autenticado por API normal: aquí no hay sesión QA autorizada ni mecanismo aprobado para obtener su token. No usé la sesión personal. Por tanto, el smoke de DEV y el cotejo USER01+USER04 aún no están acreditados; caso49 conserva el dictamen Tester hasta QA independiente en Angular DEV. Evidencia saneada: evidence/DEV-Chat68-case49-fix29-20261205.json, SHA-256 4209FBFD793CF90104436804393F944FF928184B0750E45218524C287F6CB081.

### T073 fix29 — baseline SQL/fixture y catálogos read-only (2026-12-05, America/Mexico_City)

`Invoke-Spec006DevFixture.ps1 -Action Verify` devolvió `VERIFY_PASS` en `MarVirtualDb_Dev` con principal efectivo `marvirtual_dev`. El resumen confirma compañía fixture 1; aplicaciones con prefijo 3 (incluida huérfana 1); usuarios sintéticos 4; roles fixture 6; pantallas fixture 6; vínculos compañía-aplicación A/B 4; habilitaciones usuario-aplicación 14; asignaciones usuario-rol 6; vínculos rol-pantalla 6; dispositivos 1. Agregados de solo lectura por marcador confirmaron las cardinalidades de Q023-01..19, incluidos los dos sentidos y los grupos company/app de pantallas y roles. Sin filas personales, correos, IDs o teléfonos; no hubo Load/Reset/DML ni cambios SQL/SP.

La misma lectura confirmó caso39: 5 compañías generales activas; caso45: una pantalla con título exacto `Accesos a sistemas` en ELFARO y un rol asociado, FARO_ADMIN; caso22: cuatro roles definidos en TURNNO (la tabla `security.Roles` no tiene columna Code; se reportan los nombres disponibles); caso50: USER04 sintético habilitado en 6 aplicaciones; caso56: Carlos sintético con 1 pantalla efectiva en REVANNCHA. Nombres/códigos de compañías y nombres de roles aparecen en la evidencia no personal; las asociaciones de usuarios sólo se reportan como conteos. Detalle y tabla por consulta en `evidence/DEV-T073-fix29-fixture-baseline-20261205.md`, SHA-256 `63FBB50DF1F7BA8E6C446F21DED044535A1A0D2BD47DBA838AC8CEE247F46EB4`.

Este resultado acredita baseline de datos únicamente. No verifica capa Angular ni paquete/imágen activos y no sustituye el dictamen de Tester para T073.

### Caso48 / Q-011 — diagnóstico del instrumento QA en fix29 (2026-12-05, America/Mexico_City)

La revisión read-only de TEST-006-084 no demostró un defecto de producto. El recorrido de API ROLE_USER conserva los filtros y la respuesta esperada; la primera selección USER del artefacto tenía tipo, ID opaco, inserción email-only y cero envío. El campo `expectedEntityId` estaba ausente, por lo que no se cotejó asociación exacta de IDs. En el paso siguiente el runner localizó el control por texto del correo aunque el rótulo visible era legacy, así que no seleccionó la referencia y los campos posteriores no acreditan fallo funcional.

Para cerrar el cotejo, Tester debe conservar en memoria el EntityId de la referencia USER recibida, localizar el control por metadatos/ARIA estructurados, verificar el mismo ID en la caja, la ficha y la inserción email-only, y confirmar ausencia de nueva solicitud. Debe persistir sólo booleanos/conteos. Evidencia de coordinación usada para este diagnóstico: `evidence/COORD-case48-fix29-probe-diagnosis-20261205.md`, SHA-256 `748AE72D3E806C00DE9D570F321D2DD6FC7915894B11E0445E5CA9354B955B61`. No hubo cambios de código ni nuevo smoke.
### Diagnóstico Development — Chat68 22/39/50 y expected 56, fix29 (2026-12-05, America/Mexico_City)

La fuente del controlador dentro del paquete fix29 coincidía byte a byte con el snapshot traído de la Mac (SHA-256 `021E88EC4317DA2396704E8FBF9F7B3E594F9EE548374C038686239E1AA271D6`). El listado general de compañías pasa por `CatalogEntityType=COMPANY` y `ListEntityOnly=true`, que llama `Chat_ListEntities(COMPANY)`; no usa `COMPANY_APPLICATION/Chat_ExploreAccess`. La presentación usa `LeftName` como etiqueta y conserva `LeftCode` sólo si la consulta solicita códigos; la referencia estructurada contiene tipo, ID opaco, DisplayLabel e InsertionText, sin `EntityCode`. Tester observó 5 compañías y Foundry=0, pero su evidencia no conserva pares code/label para atribuir el `exactPairSet=false`. Coordinator confirmó que el expected es cardinalidad y etiquetas visibles, sin exigir codes. No hay corrección confirmada para caso39; se mantiene FAIL pendiente del cotejo exacto de labels.

Caso22 tuvo dos ejecuciones distintas. El primer runner sustituyó la frase canónica de la matriz y no sirve para diagnóstico del producto. Tester luego retesteó la frase canónica `¿Qué roles tiene TURNNO?`: expected 4, observed 4, `exactRoleSet=false`, Foundry=0. Evidencia saneada `TESTER-Chat68-cases22-39-45-50-56-fix29-20261205.json`, SHA-256 `10A6A548A6315F6328BEB6CE969EE1417B59D0BB71F3E0D72A027C0083CCD6DC`. No se atribuye causa hasta cotejar nombre y label estructurados; no se aplica parche por hipótesis.

Caso50: la selección USER se insertó en el borrador, pero el resolver no reconocía la forma explícita de aplicaciones habilitadas por el email; el contexto server-side sólo cubría la variante deíctica `este usuario`. La corrección local de este defecto se documenta a continuación. Caso56: expected sintético confirmado por lectura autorizada: código `SPEC006CHAT68QA_SCREEN`, label `SPEC006CHAT68QA Screen REVANNCHA`. El título no equivale al code; permanece sujeto al cotejo Tester.
### Implementación Development — caso50/fix30, candidata preparada (2026-12-05, America/Mexico_City)

Se reconoce determinísticamente el marco «¿En qué aplicaciones está habilitado <usuario>?». El correo explícito se conserva literalmente como `SubjectQuery` en `APPLICATION_USER/RIGHT_TO_LEFT`; no se añade filtro de aplicación ni se consulta estado de selección visual. Se mantiene la variante deíctica sólo con contexto USER vigente. Una regresión comprueba el email original, relación/dirección, ausencia de filtro oculto, precedencia frente a contexto no relacionado y rechazo del deíctico sin contexto.

Release build y pruebas locales: 1/1 focal caso50, SPEC006 74/74, SPEC005 35/35 y SPEC004 7/7 PASS; compilación 0 errores y 6 advertencias existentes. Se preparó desde el snapshot activo traído un paquete con un solo archivo de runtime modificado, SHA-256 `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`; `Preparar` PASS. Tag `mantarraya-dev:rel-6ea7b2b1d289818b4550a6e6d3834da6d7ac0fd177f3fd119c9bafbd4913e778`, manifest `sha256:bd5dac4040a539b63fe291ea88a180f8ffffdf388c5b9c41b4b34ac68783e067`. Estado confirma Swagger responde; `Enviar` no se ejecutó para mantener inmutable el runtime fix29 mientras Tester coteja 22/39/56/T056. No se ejecutó smoke real del candidato: requeriría activar la imagen durante el retest vigente o una instancia paralela no autorizada. Evidencia Development completa: `evidence/DEV-Chat68-case50-fix30-20261205.md`, SHA-256 `D0359A7F226041809BF13B6F3A641D21A2B2675C163918CEA3B7B9E4D465E3F8`. Estado caso50: regresiones locales PASS; candidata preparada; smoke API DEV y QA Angular pendientes. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Caso50/fix30 — preflight de despliegue bloqueado por canal de operación — 2026-12-06

El paquete `SPEC006-case50-fix30-20261205.tar.gz` se verificó con SHA-256 `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`, igual al esperado. `CURRENT_TASK.md` registra fix29 (`64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`) como runtime vigente. Los puertos locales 15009 y 4200 responden; Swagger en `http://127.0.0.1:15009/swagger/index.html` devuelve HTTP 200.

No pude ejecutar `Enviar`/`Estado`: el runbook `Mantarraya-Dev.ps1` no está disponible bajo `D:\Proyectos`, y el acceso SSH no interactivo a `snivper@192.168.3.182` devuelve `Permission denied (publickey,password,keyboard-interactive)`. No ejecuté comandos Docker directos ni alteré DEV. No corrí el smoke. El bloqueo concreto es acceso al runbook autorizado desde el operador que tenga canal SSH aprobado o que se publique/habilite el runbook en este entorno. Al desbloquearlo: verificar el SHA otra vez, enviar sólo a `mantarraya-dev`, confirmar Estado y correr consulta sintética de USER04; expected 6 aplicaciones, filtro USER04 preservado y Foundry=0. Evidencia saneada: `evidence/DEV-Chat68-case50-fix30-deploy-preflight-20261206.json`, SHA-256 `888984CC1F359CF0EA939A06AACB25D5B036035AE84920C7868A4AE9625E84F2`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-case50-preflight-format-20261205-184645.md`, SHA-256 `8C50FCC62739C07A67F819C112F7FE2DC804C97C6F44C5C00A64AF19D902CEFA`.
### Caso50/fix30 — despliegue y smoke API focal — 2026-12-06

Tras corregir el bloqueo operativo con el runbook autorizado `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1`, se verificó el paquete antes de Preparar y Enviar: SHA-256 `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`, sin cambios. `Preparar` y `Enviar` PASS exclusivamente para `mantarraya-dev`; el runbook confirmó Swagger y `Estado` volvió a confirmar disponibilidad. Tag `mantarraya-dev:rel-6ea7b2b1d289818b4550a6e6d3834da6d7ac0fd177f3fd119c9bafbd4913e778`, manifest list `sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c`, config `sha256:9ce4aadb7d7d49ca4dc24be0ea108c6329c979530460b106c471d768260c09dd`.

El primer intento con un identificador sintético que no correspondía a USER04 se conserva como intento no canónico (`run02`); tras ese FAIL se revirtió correctamente a fix29. El PO confirmó que el email del sujeto USER04 debía tomarse de la evidencia vigente de caso48. Con esa identidad sintética corregida, se reactivó fix30 una sola vez para la repetición autorizada. Smoke por proxy Angular→API DEV: login 200, consulta 200, `intent=APPLICATION_USER`, Foundry=0, un grupo/seis elementos; logout 200. El conteo esperado de seis se cumple. El DTO de ítems no expuso propiedades `type`/`entityType`, por lo que el comprobador inicial marcó falsamente `allItemsAreApplications=false`; se conserva ese resultado original sin sobrescribirlo. El enrutamiento `APPLICATION_USER` y mapeo literal del sujeto están cubiertos por la regresión focal local. Resultado: `PASS_API_FOCAL` para ruta/conteo/Foundry, con cotejo de tipo por fila limitado por el DTO; falta QA Angular independiente de Tester. No se afirma QA global ni cierre.

Evidencia de respuesta saneada: `evidence/DEV-Chat68-case50-fix30-api-smoke-20261206-run03.json`, SHA-256 `8BD483DD773C3212DB13C65FA22DA122BD18E60EB8E6B03D33FD432B818AE17C`. Adjudicación del comprobador: `evidence/DEV-Chat68-case50-fix30-api-smoke-adjudication-20261206.json`, SHA-256 `89A30A7449E2A014DCBCDA46DBA66D3680501A19CCD4F3675053D5C90CE9CC86`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-case50-fix30-smoke-result-20261205-185317.md`, SHA-256 `BAB631067576938E51713F83FDADFD0A383E29881F31D9DC940DB9ABE4F4CCE8`.
### T056 fix30 — smoke de integración por API normal — 2026-12-06

Candidata activa Mantarraya DEV fix30: paquete SHA-256 `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`, manifest list `sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c`. La fuente empaquetada de `FoundryRagChatIntentClassifier` fija `x-agent-version-override: 5` (SHA de archivo registrado en evidencia). Runbook `Estado` confirma Swagger.

Smoke autenticado por proxy Angular→API DEV: login/logout HTTP 200. La consulta directa `Dame las aplicaciones de SPEC006CHAT68QA_COMPANY` resolvió `COMPANY_APPLICATION`, mostró los marcadores de App A/B, dos ítems y `X-Faro-Agent-Calls=0`. La consulta T056 exacta aprobada con el typo `usasario`, el sujeto sintético Carlos y filtro REVANNCHA respondió HTTP 200; hubo exactamente una llamada a Foundry, `X-Faro-Agent-Action=reintentar`, `X-Faro-Catalog-Retry=ACCEPTED`, `intent=ROLE_USER`, un grupo/un ítem del resultado autorizado, marcador del sujeto sintético y REVANNCHA visibles, sin marcador de otra aplicación. Esto acredita que el retry llegó al catálogo y produjo una fila real; no se guardaron pregunta, respuesta cruda, correo, IDs ni PII.

Resultado: `PASS_API_SMOKE` para las ramas directa y T056 sobre fix30; T056 global sigue pendiente de QA independiente Angular y de los criterios residuales que Tester debe cotejar. No se cambió SQL/SP, datos, permisos, Foundry, UI ni producción.

Evidencia saneada: `evidence/DEV-Q020-T056-fix30-api-smoke-20261206.json`, SHA-256 `A1BDCCFB73C7BC17610BCF27E225B5846CF1461747F3DD946DA704C4AF88EF6C`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-T056-fix30-smoke-20261205-185756.md`, SHA-256 `D6A84ECA798864312EB5B2255A22EADCDD7630C81B8F82200B20E909158B4F12`.
### T056 fix30 — auditoría read-only de SP/logs y vector no-match — 2026-12-06

Tester ejecutó aclaración y fuera de alcance por Angular durante la ventana UTC `2026-12-06T01:10:21.996Z–01:10:54.498Z` sobre fix30. En ambos resultados: HTTP 200, una llamada a Foundry, la acción esperada, cero grupos y cero ítems; el artefacto `TEST-006-093` registra `spCount=NOT_OBSERVED` para ambas ramas. Busqué logs existentes locales y evidencia de contenedor: no hay salida de logs disponible; el runbook accesible sólo ofrece `Instalar`, `Estado`, `Traer`, `Preparar`, `Enviar` y `Empacar`, sin acción de logs. No se usó SSH/Docker ad hoc ni se añadió telemetría. Por tanto **SP=0 no está confirmado por medición runtime**.

La inspección estática del controlador fix30, SHA `7E6DE4C2555823E65C8C7926934E2BD6FF9A2E48C0B876453B149D918E099B80`, muestra que tras recibir acciones no-retry `aclarar`/`fuera_de_alcance`, `Chat` retorna `SaveAnswer` antes de `ExploreAsync`/`ListEntitiesAsync`; esa ruta de código predice cero consultas de catálogo/datos, pero no sustituye los logs solicitados. `SaveAnswer` conserva el turno de conversación. Se mantiene `spCount=NOT_OBSERVED`.

El vector `qa.t056.absent@example.test` aparece en evidencia histórica fix21/fix23, pero el artefacto vigente `TEST-006-093` define no-match como BLOCKED porque no existe un prompt sintético aprobado y reproducible para `reintentar` seguido de intención no catalogable. Conforme a esa condición no lo ejecuté. No cambié API, Foundry, guards, SQL/SP ni datos.

| Rama | Evidencia runtime | Lectura de fuente | Dictamen Development |
|---|---|---|---|
| Aclarar | HTTP200; Foundry=1; grupos/ítems=0; `spCount=NOT_OBSERVED` | Early return antes de Explore/ListEntities | Bloqueo de logs: SP=0 no medido |
| Fuera de alcance | HTTP200; Foundry=1; grupos/ítems=0; `spCount=NOT_OBSERVED` | Early return antes de Explore/ListEntities | Bloqueo de logs: SP=0 no medido |
| No-match tras retry | No ejecutado en fix30 | — | BLOCKED: falta trigger sintético aprobado vigente |

Evidencia saneada: `evidence/DEV-Q020-T056-fix30-residual-audit-20261206.json`, SHA-256 `69B4D66471C3EDC0E8E3E15364D21B93E5995F87662001C1CCDEDF5926120CBB`. Snapshots de entrada: aclaración `73B32231941DBC0D396178C35F822B7943921C3BBC99A00C38D227A758BEDE6E`, fuera de alcance `297503B1F117AA54A68E5431CF315BC175CB063982EC5540259C7733267A9031`, adjudicación `70D6BCC6B48640D33A28C1055AE1A06A510EEF705C9D4DCBC6E07AD3EB2068E4`. Snapshot previo al addendum: `evidence/snapshots/DEV_REPORT-before-T056-residual-audit-20261205-191738.md`, SHA-256 `3D0177E29EEB0DC175A4A3F6536344105D199FA93189696C0FF6D11663F05D5B`.
### Corrección de adjudicación residual T056 fix30 — vector no-match aprobado — 2026-12-06

La auditoría read-only anterior interpretó que el vector no-match no estaba aprobado. Esa interpretación queda supersedida: la evidencia T056 fix23 `evidence/DEV-Q020-T056-fix23-api-smoke-20261205.json` (SHA-256 `B02863930A1091BB453B8C22E981A23E5DE7C9E8BA411F3267663D5FADA88B06`) documenta el vector sintético de usuario inexistente y el resultado esperado `reintentar` → retry aceptado → cero ítems/mensaje no-match natural. No se repitió desde Development: Coordinator informó que Tester ya está ejecutando el retest Angular del mismo vector sobre fix30; la evidencia final de Tester queda pendiente.

Para aclaración y fuera de alcance, se conservan los resultados de TEST-006-093: `spCount=NOT_OBSERVED` en ambas ramas. Los logs runtime de Mantarraya DEV no están disponibles en los artefactos locales y el runbook no tiene acción de lectura de logs. La inspección de la fuente fix30, SHA `7E6DE4C2555823E65C8C7926934E2BD6FF9A2E48C0B876453B149D918E099B80`, muestra retorno de `SaveAnswer` antes de `ExploreAsync`/`ListEntitiesAsync` en respuestas no-retry; esto es sólo evidencia de flujo de código y no confirma el contador SP de runtime. No se cambia producto ni se genera telemetría.

| Criterio | Estado Development | Evidencia |
|---|---|---|
| SP=0 runtime, aclarar/fuera de alcance | NOT_OBSERVED | Ventanas UTC preservadas en `evidence/DEV-Q020-T056-fix30-residual-audit-20261206.json`; requeriría logs DEV accesibles/saneados |
| Vector no-match | APROBADO; Development no repite | Vector/expected fijados en evidence fix23; Tester ejecuta Angular fix30 |
| Resultado Angular fix30 no-match | PENDING_TESTER | `evidence/TESTER-Q020-T056-fix30-branches-adjudication-20261206.json`, SHA `70D6BCC6B48640D33A28C1055AE1A06A510EEF705C9D4DCBC6E07AD3EB2068E4` (artefacto adjudicación previa; resultado de retest pendiente) |

Evidencia corregida: `evidence/DEV-Q020-T056-fix30-residual-audit-correction-20261206.json`, SHA-256 `1161A2F684F2799BA007A27BED0DC3413C0EE4298E685099162CBA4F3D12D6A6`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-T056-residual-audit-correction-20261205-191829.md`, SHA-256 `CA2F0C58A7D3430796AF46815BA4EB050A3BFF49E40C196AC1270D5AF0996FB6`.
### Chat68 TEST-006-096 — casos 09/10, fix34 — 2026-12-06

**Expected y alcance.** La adjudicación vigente de Tester (`evidence/TESTER-fix32-T073-Chat68-adjudication-20261206.json`, SHA-256 `94BF37FE07479C65F06C553BDD7CD81767965567A1815B84C7732137C21F38B3`) conserva los casos 09/10 como FAIL: las formulaciones equivalentes de membresías del usuario sintético homónimo debían aclarar la identidad con dos referencias USER seleccionables. El expected se alinea con las identidades sintéticas ya definidas en `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql` (SHA-256 `ABBC3F1E6F76F64FC8A61A14A078B7DCFB5F9C4D607414A54F215840E445D35E`). No se cambió expected ni fixture.

**Causa y cambio.** En fix32, ambas consultas resolvían `APPLICATION_USER/RIGHT_TO_LEFT`. El alias sintético parcial hacía que `ValidateExplicitOrigin` conservara las filas de las dos cuentas pero solicitara aclaración antes de la proyección; esa rama sólo construía referencias seleccionables para `ROLE_USER`. Al probar fix33, también se confirmó que el lookup auxiliar `USER_EMAIL` reutilizaba el alias ambiguo en vez de consultar por cada username resuelto. La corrección fix34 genera referencias en esa salida temprana sólo si `FindHomonyms` acredita múltiples identidades USER; después resuelve cada correo por el username de esa fila. Se conservan los IDs opacos y el correo como único valor de ficha/inserción. No cambia dirección, filtros, SQL/SP, fixture, permisos, Foundry ni UI.

**Preflight de fuente y gates técnicos.** Antes del cambio se ejecutó el runbook autorizado `Mantarraya-Dev.ps1 -Accion Traer` para DEV `192.168.3.182`; el paquete fuente se validó y extrajo fuera de `API_dev`. El hash del controlador traído coincide con el origen local pre-cambio (`EFCB5A9F8EAC703D14A04853B7850DFE7509FCFD8AC190CE53099DAAC9663DF9`). Build Release: PASS, cero errores; advertencias existentes de paquetes obsoletos y nulabilidad. Regresión focal: 1/1 PASS. Suite `SPEC006`: 75/75 PASS. El source runtime del paquete final contiene únicamente un archivo modificado respecto de la copia traída: `RagMarVirtualController.cs`; las pruebas permanecen fuera del paquete.

**Candidata y smoke.** `fix34`, paquete SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`, tag `mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8`. `Preparar`, `Enviar` y `Estado` del runbook terminaron; Swagger respondió HTTP 200. El `Traer` posterior devolvió source tar SHA `A9A1DB80C8AA9F94CAA89B0FE47776B540F793ED8A0041B9B51DDF43F503FD84`, cuyos archivos coinciden con la candidata (cero diferencias). Rollback manual disponible: paquete fix32 SHA `1C58E93BEE651172B5985D5FF734B6EBF2CAA0CC9473A0C012486F6951505F89`.

El smoke por la API normal de DEV reutilizó la entrada autorizada `Usuario ADMIN portal FARO (QA)` sin imprimir ni conservar credenciales. Para los casos 09 y 10: HTTP 200, aclaración visible, `X-Faro-Agent-Calls=0`, dos referencias USER, IDs distintos, conjunto de correos sintéticos expected exacto y labels/inserciones email-only. Ambos dictámenes Development son `PASS_API`; no son QA independiente. Un smoke de fix33, SHA `19EBAC2CA3083291F6162AF8AF7787B091CA7FABECD7731DE7557C1D2CAEB182`, falló con cero refs; se conservó en evidencia y fue supersedido por fix34.

Evidencia saneada final: `evidence/DEV-Chat68-cases09-10-fix34-api-20261206.json`, SHA-256 `FB62C5D49EAEA940ED3B6E52697AA4344AFE20CF63A61A2FD5F8AD0432ECE4BE`. Evidencia de candidato intermedio fallido: `evidence/DEV-Chat68-cases09-10-fix33-api-smoke-20261206.json`, SHA-256 `C9488821AA1CA58035149052B8367B39ECFAE8019EC5AA6B32B1ADBCF6E68BB3`. Snapshot previo del reporte: `evidence/snapshots/DEV_REPORT-before-Chat68-case09-10-fix34-20261206.md`, SHA-256 `E85CAC70A412F4B917262FDB035E18448D6061E2DF9EFFB43982146E72D7D753`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Retest focal independiente Chat68 casos 09/10 en Angular DEV sobre fix34 | Coordinator | Listo; smoke Development PASS_API, QA Tester aún no ejecutado. | No. Coordinator asigna Tester y conserva FAIL históricos hasta su dictamen. |
| Retomar tareas Chat68/T056 ajenas a 09/10 | Coordinator | Pendientes según CURRENT_TASK; no se modificaron aquí. | No. |

### Development — Chat68 27/39/57 — fix35 — 2026-12-06 · America/Mexico_City

#### Causa y cambios

- **Casos 27/39:** el parser ya marcaba `CatalogEntityType=COMPANY` y el controller consultaba el catálogo autorizado con `ListEntitiesAsync(COMPANY)`. El campo transportado `intent` se construía desde el metadato heredado `RelationCode=COMPANY_APPLICATION`, lo que confundía la operación efectiva con una relación. En fix35 la respuesta del catálogo general informa `COMPANY`; el contexto/metadato relacional para seguimientos filtrados permanece intacto. El contrato no incorpora códigos de origen: se cotejan referencias tipadas COMPANY, IDs opacos y cinco nombres visibles aprobados.
- **Caso 57:** la API ya entrega referencias USER con `DisplayLabel` e `InsertionText` email-only. Angular reutilizaba el texto legacy del grupo para el botón USER y mostraba la etiqueta con nombre/alias, aunque la referencia y la inserción fueran correo. La burbuja ahora muestra `message.content` completo; sus accesos seleccionables se representan aparte usando referencias estructuradas, con texto email-only para USER. Referencias de otras entidades conservan el texto original de su fragmento. No se tocaron CSS, layout, SQL/SP, datos, permisos, login, Foundry ni producción.

#### Validación técnica

- API Release compiló con 0 errores (64 advertencias existentes). La copia de fuente desplegada se comparó con `Traer` previo al cambio; el único archivo de runtime diferente es `RagMarVirtualController.cs`. Build Release adicional desde esa misma copia pasó con 0 errores.
- Regresiones API: caso 27/39 focal 1/1 PASS; `--spec006-catalog` 14/14 PASS; `SPEC005` 35/35 PASS; `SPEC004 FaultHarness` 5/5 PASS. La corrida sin filtro no es PASS global: 16 pruebas fallaron porque buscan archivos SDD bajo `D:\Proyectos\specs\...`, fuera del workspace disponible; se conservan los resultados focales por separado.
- Angular: `access-admin-page.spec.ts` 18/18 PASS y `npm run build` PASS. La compilación conserva dos advertencias de presupuesto: bundle inicial 509.50 kB frente a 500 kB y SCSS de la página 5.35 kB frente a 4 kB; no se cambió ningún estilo.
- Durante el primer intento aparecieron `fatal error: pageAlloc: out of memory` (esbuild) y `Fatal error. Releasing the double mapped memory failed` (.NET). En nuevos intentos, sin cambiar configuración del host ni tocar procesos de desarrollo existentes, Angular y los runners focales completaron. No se toma el intento inicial como resultado de prueba.

#### Candidata y smoke DEV

- Candidata fix35: paquete `D:\Proyectos\API_dev\staging\SPEC006-Chat68-case27-39-57-fix35-20261206.tar.gz`, SHA-256 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; tag `mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814c17a32d332`; manifiesto OCI de `Enviar` `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`.
- `Preparar`, `Enviar` y `Estado` completaron en Mantarraya DEV; Swagger responde HTTP 200. El `Traer` posterior tiene SHA `573322CB5556AAFD896E658BDF3D0883C77AD6E9E4206AC2FB637109728ACCDE`; su fuente coincide archivo por archivo con la candidata en los tres árboles requeridos (0 diferencias). Rollback manual disponible: paquete fix34 `D:\Proyectos\API_dev\staging\SPEC006-Chat68-case09-10-fix34-20261206.tar.gz`, SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`.
- Smoke por API normal DEV: casos 27 y 39 HTTP 200, intent `COMPANY`, cinco referencias COMPANY con el conjunto visible esperado, Foundry=0; caso 57 HTTP 200, intent `APPLICATION_USER`, dos usuarios sintéticos esperados, referencias USER email-only, Foundry=0. Login/logout HTTP 200. El smoke no es QA Angular independiente. El primer intento de caso 57 usó `SPEC005PQA_APP_A`; se excluyó por no coincidir con el vector sintético aprobado `SPEC006CHAT68QA_APP_A`. La repetición con el vector correcto pasó.
- Evidencia principal: `evidence/DEV-Chat68-fix35-verification-20261206.json`, SHA-256 `10A4D6C147F2898C2B7DB09921C4F76D7275F05BEE086F487F813D8F9ABEB6E0`. Smoke API corregido: `evidence/DEV-Chat68-cases27-39-57-fix35-api-rerun2-20261206.json`, SHA-256 `9BD84431D88F9D341DF43A5E09D7B9F202CE3EC83BAD06FC3723AAE11575F2B1`. El primer intento excluido se conserva en `evidence/DEV-Chat68-cases27-39-57-fix35-api-20261206.json`.

#### Estado y siguiente paso

| Siguiente paso | Responsable | Estado / condición | Evidencia o acción |
|---|---|---|---|
| Retest independiente focal de casos 27/39/57 desde Angular contra fix35 | Coordinator → Tester | Smoke Development PASS_API; QA independiente no ejecutada. Los dictámenes históricos de fix34 no se sustituyen. | Verificar nombres exactos y operación global COMPANY para 27/39; caso57 debe conservar la respuesta completa, mostrar referencias USER email-only, preservar ID y comprobar selección sin envío. |
| Gates restantes y reconciliación global de SPEC006 | Coordinator | Pendientes según CURRENT_TASK; no ejecutados aquí. | Mantener otros casos/gates y `QA_PASSED`/`READY_TO_CLOSE` en su estado vigente. |

### Development — diagnóstico TEST-006-101, caso57 en fix35 — 2026-12-06 · America/Mexico_City

**Resultado del diagnóstico:** no encontré una pérdida del answer en la ruta API→Angular. `AccessAdminChatService.sendMessage` devuelve `RagChatResponse` sin transformar; `AccessAdminPage.sendMessage` copia `response.answer` a `RagChatMessage.content`; en la rama con referencias USER, la plantilla renderiza `message.content` en un párrafo propio y los botones estructurados en otro. `selectableEntityDisplays` proyecta el texto seleccionable USER a correo y conserva `entityType`/`entityId`.

El runner TEST-006-101 compara el answer API con `innerText` de toda la burbuja `.ai-assistant-message`. Esa burbuja incluye además los botones email-only, que deben ser visibles y no forman parte del texto de `answer`; por eso `fullAnswerRenderedUnchanged=false` aunque el párrafo del answer permanece intacto. Esta diferencia es esperada por el contrato. No se confirmó defecto de producto; no cambié el renderer ni desplegué candidato nuevo.

Agregué a la regresión `SPEC006 keeps the full APPLICATION_USER answer visible and renders selectable USER cards as email only` una comparación exacta entre `message.content` y el párrafo del answer y comprobaciones separadas de los selectables. Resultado Angular: 18/18 PASS; `npm run build` PASS con las advertencias de presupuesto ya registradas. Las propiedades de ficha email-only, ID, click sin envío del retest Tester siguen PASS. No repetí las consultas a API ni alteré fix35 mientras Tester ejecuta los casos 21/22/50.

Evidencia saneada: `evidence/DEV-Chat68-case57-fix35-render-diagnosis-20261206.json`, SHA-256 `9BE9539CA71D6E755CC2F529601BC515E53B5C6D9F09A11085B8CB63F5F946C5`. TEST-006-101 original se conserva sin modificar: `evidence/TESTER-Chat68-fix35-cases27-39-57-20261206.json`, SHA-256 `D7DFB48F0C551D971E2C3617C1A0E3282DDDA4B0E2CC7AFA607DA865D10E9389`. No se requiere parche ni nueva candidata API. Para una re-adjudicación focal, Tester debe comparar `answer` con el párrafo que contiene `message.content`, y evaluar los botones en sus checks separados; el dictamen actual permanece FAIL hasta que Coordinator/Tester resuelva esa diferencia de criterio con evidencia.

| Siguiente paso | Responsable | Estado / condición | Acción / evidencia |
|---|---|---|---|
| Reconciliar el comparador de full answer del caso57 y emitir dictamen focal | Coordinator → Tester | La respuesta completa ocupa un párrafo separado; el booleano actual compara toda la burbuja, incluidos los botones email-only. No se confirmó defecto de producto; FAIL se conserva hasta nuevo dictamen independiente. | Comparar API `answer` con el párrafo de `message.content`; mantener checks separados para dos refs email-only, IDs, selección y no-send. Desarrollo no realizó otro smoke/deploy. |
| QA de casos 21/22/50 en fix35 | Tester | En curso bajo la asignación de Coordinator; runtime fix35 preservado. | Terminar su bloque y registrar resultados por caso/SHA. |


### Q023/T072 API normal — fix34 — 2026-12-05 America/Mexico_City

Se ejecutó la matriz autorizada `tools/Invoke-Q023-T072ApiMatrix.ps1` contra la API normal `http://127.0.0.1:15009`, con el fixture sintético existente y sin Load/Reset/Verify/DML ni cambios de SQL/SP o datos. La ejecución cubrió 30 IDs únicos: Q023-01–19 para los 19 sentidos de relación con resultado de datos y Q023-20–30 para las 11 explicaciones/límites. Para cada sentido el runner comparó intención, marca sintética o explicación esperada, HTTP 200 y `X-Faro-Agent-Calls=0`. Resultado: **30/30 PASS; Foundry no llamado en ninguno**. Login/Swagger/logout fueron HTTP 200. Los datos por ID, intención, comprobación expected, Foundry, SHA de answer y resultado están en la matriz saneada.

La candidata es fix34, paquete SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`, imagen/tag `mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8`. `Estado` verificó Swagger HTTP 200; el `Traer` posterior a su despliegue fijó source tar SHA `A9A1DB80C8AA9F94CAA89B0FE47776B540F793ED8A0041B9B51DDF43F503FD84`, con cero diferencias de archivo respecto de la candidata (controlador SHA `540D71419032BEA0826ED0B0ED38BE7A4C5A68A3C533E3A861E2ED0667CCD5F4`). El runbook autorizado no expone el digest OCI activo, por lo que se registra el tag y la verificación de source, sin atribuir un manifest digest. Rollback manual disponible: paquete fix32 SHA-256 `1C58E93BEE651172B5985D5FF734B6EBF2CAA0CC9473A0C012486F6951505F89`.

El build Release, regresión focal y suite SPEC006 ya se acreditaron sobre la misma fuente/candidata en el addendum de casos 09/10 de este reporte; no se duplicaron. Esta ejecución acredita el gate técnico de Development para T072 y deja el bloque **READY_FOR_QA**; no es QA Angular independiente ni cierre de SPEC006. La clasificación por candidato se conserva separada de T072 30/30 sobre fix32.

Evidencia de matriz por ID: `evidence/DEV-Q023-T072-api-matrix-fix34-20261205.json`, SHA-256 `42A8785C042194078C73237F0B54C6D6AC6CD295AA0898F8220D7FAF17FCB715`. Identidad/runtime y source pull: `evidence/DEV-Q023-T072-fix34-runtime-identity-20261205.json`, SHA-256 `29171C4BB7CD88867C9AFBC7F67884387625ED4A7AB57F91CAAE33D32479A456`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-T072-fix34-20261205.md`, SHA-256 `36550C4649AF9190B284A6EA2E8836562A4F6EDD74ABB64B3FE61BC7D4D6CBC0`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Actualizar el estado operativo y decidir el handoff de T072 | Coordinator | T072 técnico Development 30/30 PASS en fix34; QA independiente aún no asignada. Mantener separado del T072 histórico fix32. | No |
| QA Angular u otros gates de SPEC006 | Coordinator | Pendiente según `CURRENT_TASK.md`; esta tarea no inició Tester ni ejecutó otras filas. | No |


### Development — diagnóstico local TEST-006-102, caso50 sobre fix35 — 2026-12-06 · America/Mexico_City

La adjudicación de Tester para fix35 registra HTTP 200, `intent=clarify`, Foundry=1, cero resultados y `user04IdentityPreserved=false`; también deja en falso los cotejos email-only de tarjeta, caja e inserción. El runner calcula `user04IdentityPreserved` como `draft.includes(expectedSyntheticUserEmail)`, así que el borrador final enviado no contenía el correo sintético esperado. La selección por sí sola no envió una petición (`selectionNoChatRequest=true`), que es lo esperado; después la consulta no conservó la identidad USER04 requerida.

Comparé el controlador API actual con el source pull exacto de fix35: ambos tienen SHA-256 `257FFDAE037444456D6080452230A88E4E789E5911D5A51EC632C570A3BFA1AF`. La ruta `TryResolveUserApplicationsQuestion` acepta la formulación `¿En qué aplicaciones está habilitado <identificador>?` y produce `APPLICATION_USER/RIGHT_TO_LEFT`; la regresión `SPEC006 case50 explicit USER email resolves enabled applications and retains user context` prueba el resolver determinista completo y pasó localmente. Comando: `dotnet run --project D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore -- --filter "case50 explicit USER email"` (1/1 PASS; compilación emitió advertencias NU1902/NU1903 existentes de ImageSharp).

No queda probado un defecto de producto API: la evidencia saneada no conserva si se insertó otro alias, si el clic de la caja USER completó la inserción ni si el cuerpo enviado coincidía con el patrón determinista. No accedí a Angular/API DEV ni cambié/deployé mientras Tester ejecuta el retest focal de caso57. Caso50 sigue FAIL hasta una medición focal posterior que registre, solo como booleanos, referencia seleccionada, caja lista, inserción completada, tarjeta/inserción email-only, identidad sintética presente en el borrador final, coincidencia con el patrón determinista y presencia de conversationId. No guardar borrador, correo, respuesta ni IDs. Si la consulta incluye el identificador esperado y aun así no resuelve determinísticamente, Development puede reproducir entonces el defecto real sobre la misma fuente/candidata antes de proponer código.

Evidencia: `evidence/DEV-Chat68-case50-fix35-diagnosis-20261206.json`, SHA-256 `6FBC88E2BC0714275AF84398CB708700C37AF8C88A6F7CAB3F0927152366C615`. No se preparó candidata ni se ejecutó smoke/deploy.


### Development — T072 API completo sobre fix35 — 2026-12-06 · America/Mexico_City

Se completó el gate técnico de Development T072 en la API normal de Mantarraya DEV, sobre la candidata fix35. Antes de probar, `Estado` confirmó Swagger disponible; el paquete traído del runtime DEV se comparó con el snapshot fix35: SHA del pull `CC79B6411B0AEF203CF76E5FC60011038184957EFEFAEB28EDC0F0AE0BE52912`, cero diferencias en los tres árboles de runtime y SHA del controlador `257FFDAE037444456D6080452230A88E4E789E5911D5A51EC632C570A3BFA1AF`. Candidata declarada: paquete SHA-256 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`, manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`.

Para las 19 consultas relacionales se ejecutó un cotejo focal adicional por API normal. Los 19/19 casos tuvieron HTTP 200, intención de relación esperada, Foundry=0, número/tipo esperado de referencias seleccionables y las marcas sintéticas o el conjunto exacto de correos aprobado por la matriz T073 vigente; los dos casos agrupados conservaron sus dos grupos y la aplicación esperada en cada grupo. La comprobación de la salida por tipo, cardinalidad, miembros esperados y grupos acredita el sentido y los filtros de cada operación sin depender de `HTTP 200` por sí solo. Los correos sintéticos se leyeron del fixture aprobado solo en memoria y no se guardaron en evidencia. Para las 11 explicaciones/límites, la matriz API normal original registró 11/11 con intención `clarify`, texto esperado presente, cero referencias/resultados, Foundry=0 y HTTP 200.

Resultado: **T072 Development API 30/30 PASS; READY_FOR_QA**. No se cambió código de producto, SQL/SP, fixture/datos, permisos, Foundry, Angular ni runtime. No es el dictamen independiente T073 ni cierre de SPEC006; Tester aún debe cotejar en Angular sobre la misma candidata.

Evidencia focal saneada de los 19 casos: `evidence/DEV-Q023-T072-api-exactdata-fix35-exactdata-20261206-run2.json`, SHA-256 `F35442E6797556973D674B03B91AA0B8F7614114301779474B511691F14A1E52`. Runner reproducible: `tools/Invoke-Q023-T072ApiExactDataCheck.ps1`, SHA-256 `82D50B2B4258984DE8964741AC296828DD30EEDA0F289D903A29213FDF61FCEC`. Evidencia de los 30 casos, que incluye las 11 explicaciones: `evidence/DEV-Q023-T072-api-matrix-fix35-20261206-20261204.json`, SHA-256 `D2447F3581B9ADBC64524812AAD31E864F32DE14506B8B9AFE650F98509BBF82`. El sufijo 20261204 del nombre de ese artefacto es heredado por el runner; su registro indica ejecución del 2026-12-06.

Una primera ejecución focal fue conservada como `evidence/DEV-Q023-T072-api-exactdata-fix35-exactdata-20261206-run1.json`; no se interpreta como fallo de producto: el extractor inicial contó además los contenedores envolventes de las referencias y duplicó cada entidad. El runner se ajustó para seguir la estructura `selectableContent.items/groups[].items[].entity` del contrato Tester; la repetición run2 produjo el cotejo arriba descrito. No se alteraron respuestas ni datos.

### Aclaración de conteos y evidencia T072 fix35 — 2026-12-06 · America/Mexico_City

La primera evidencia focal run2 preserva `ObservedResultItemCount`, que cuenta ocurrencias en la presentación (`presentation.items` más `groups[].items`) y puede contar la misma fila que se muestra en dos componentes. Ese campo no es cardinalidad de filas y no se usó como criterio de PASS. La cardinalidad funcional se coteja por referencias de entidad seleccionables, como define el oráculo aprobado de Q023/T073: para cada Q023-01..19, `ExpectedEntityReferenceCount` coincide con `ObservedEntityReferenceCount`, tipo de todas las referencias correcto, miembros esperados presentes (correos sintéticos exactos para USER; marcas autorizadas para los demás tipos), grupos requeridos presentes y Foundry=0. Reconciliación derivada de run2: `evidence/DEV-Q023-T072-api-data-reconciliation-fix35-20261206.json`, SHA-256 `B02FF4678D7DD1B51CE30B7D91C22745470E3104822A01856A715C32397082D8`, 19/19 cardinalidades y criterios aprobados PASS, cero llamadas Foundry. `presentationItemOccurrences` queda como telemetría descriptiva, separada del conteo de filas.

Se ejecutó únicamente el chequeo faltante para Q023-20..30 sobre el mismo fix35, sin volver a consultar los 19 casos: 11/11 HTTP 200, intent `clarify`, texto de explicación esperado visible, cero referencias de entidad, cero componentes `items/groups` de datos y Foundry=0. Evidencia saneada `evidence/DEV-Q023-T072-api-exactdata-fix35-t072-explain-20261206.json`, SHA-256 `5DE5B6FC16471FC2CA820495255EF192CA78DE905F110975F4476FE36AC0DD0B`.

Una ejecución intermedia `...t072-complete-20261206.json` no se usa como resultado: el contador PowerShell trataba propiedades JSON nulas como un elemento (`@($null).Count=1`) y producía grupos/componentes ficticios para aclaraciones; no era contenido de la respuesta. La utilidad se corrigió para contar sólo arrays presentes. El chequeo dedicado de 11 aclaraciones posterior dio 11/11 PASS. No hubo cambio de producto/runtime ni consulta SQL adicional.

La integridad del fixture se apoya en el `Verify` read-only autorizado ya registrado tras Q023: `evidence/DEV-Q023-T072-fixture-verify-final-20261204.txt`, SHA-256 `2CCED97FA4B308E9F97E36BB7C7ACE3BE85BBB66232311BC0791AB376E5A44AF`, `VERIFY_PASS` en `MarVirtualDb_Dev` como `marvirtual_dev`, con los conteos sintéticos del manifiesto. Esta ejecución T072 sólo hizo consultas del chat; no ejecutó `Load`, `Reset`, `Verify`, DML ni cambios de SQL/SP/fixture. Así se conserva el resultado de integridad sin mutar/reinicializar el fixture.

`Estado` del runbook confirmó de nuevo Swagger DEV disponible después de las consultas. Candidata activa observada: fix35 paquete SHA-256 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`, manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`; el source pull posterior coincidió sin diferencias. Rollback manual disponible: fix34, paquete SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`, tag `mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8`, siguiendo `Mantarraya-Dev.ps1` con `Estado` posterior; no se ejecutó rollback.

Resultado conciliado de Development T072 para la candidata fix35: 19 relaciones + 11 explicaciones = **30/30 PASS**, Foundry=0. Gate técnico **READY_FOR_QA** para que Coordinator decida el handoff a Tester. T073 y cierre de SPEC006 continúan separados; QA global/cierre no se declaran aquí.

### Development — diagnóstico read-only T073 fix35, Q023-15/17 y 07/11/19 — 2026-12-06 · America/Mexico_City

**Q023-15/17:** no se demostró que Angular pierda la agrupación. La evidencia de Tester informa en ambos casos dos formulaciones, HTTP 200, operación esperada, Foundry=0, dos referencias del tipo esperado con miembros coincidentes y dos grupos. Las únicas señales negativas son `groupsContainAppA/B` calculadas por su interceptor; el código del runner evalúa esas señales sobre `data.presentation.groups` antes de renderizar el DOM. El extractor convierte cada `group.items[]` a `item.entity ?? item` y luego busca propiedades de objeto. El contrato vigente define `RagPresentationGroup.Items` como `IReadOnlyList<string>`, por lo que este extractor descarta el valor de los items string y puede marcar falsamente ausentes etiquetas que sí están en esos valores. El cotejo de Development T072 sobre la misma fix35 confirmó los marcadores esperados al unir `heading` y `items` como strings, con cardinalidad/tipo/grupos correctos y Foundry=0.

El componente Angular normaliza `selectableContent.groups` y la plantilla recorre tanto `group.heading` como `group.items`. Sin embargo, la evidencia T073 guardada no contiene el texto de cada heading/item ni una observación DOM de los casos 15/17; por eso no atribuyo pérdida visual ni promuevo el QA a PASS. No hay defecto de producto confirmado y no se cambia API o Angular. Tester hará el cotejo focal de los flags conforme a la instrucción de Coordinator.

**Q023-07/11/19:** la evidencia existente conserva en ambas formulaciones los intentos correctos, Foundry=0, cardinalidad/tipo, miembros, referencias USER email-only y mensajes de asistente visibles. `originalAnswerMatchesRendered=false` compara `answer` con el `innerText` de toda la burbuja, que también contiene las referencias seleccionables. El HTML separa `message.content` en un párrafo y las referencias en otro; el artefacto actual no conserva el texto del párrafo dedicado. Mantengo PARTIAL: los datos no bastan para acreditar igualdad del párrafo ni autorizan elevar los casos.

No se repitieron consultas, ni se cambió código/producto, SQL/SP, datos/fixture, permisos, Foundry, UI, runtime o producción. Evidencia de diagnóstico saneada: `evidence/DEV-Q023-T073-fix35-render-comparator-diagnosis-20261206.json`, SHA-256 `CE4163485B52FBB7579B127FB08FD74F051FE55542622A48DDEF55886DFF5EFF`. Se usó la evidencia de Tester T073 SHA `B2725A01AB9323A1977D22ED2299BC3A0D8BDC9B4CB6C45F3FC14BC9BD35FD8A`, su adjudicación SHA `C0D1EBE7A85F77C1B81BB72D09CE8127D15C0A26F916764B93CF989EA6798DF4` y la reconciliación T072 fix35 SHA `B02FF4678D7DD1B51CE30B7D91C22745470E3104822A01856A715C32397082D8`. No se preparó ni desplegó candidato; fix35 y T072 de esa candidata permanecen sin cambios.

### Development — Chat68 casos 14 y 47, fix36 — 2026-12-06 · America/Mexico_City

**Caso 14, raíz y corrección.** El resolver determinista ya producía `ROLE_USER/RIGHT_TO_LEFT` para ambas formulaciones, pero la normalización posterior de `Dime los roles de <usuario> en REVANNCHA` volvía a extraer el sujeto con un patrón que solo reconocía `en la aplicación ...` / `en app ...`. Al venir el código de aplicación sin la palabra «aplicación», el sujeto absorbía el sufijo `en REVANNCHA`; por eso la API consultaba un sujeto inválido y el catálogo no encontraba coincidencia. Se amplió el delimitador común para cortar también ante un identificador de aplicación explícito sin prefijo, conservando el correo y filtro originales. La regresión compara F1 y F2: ambas resuelven igual, sin aclaración, con una referencia ROLE y sin Foundry.

**Caso 47.** El mapeo de presentación existente genera la referencia ROLE en `selectableContent.groups[].heading` y la referencia SCREEN en `selectableContent.groups[].items`; la prueba focal confirmó tipos correctos e identidades opacas distintas. El colector de evidencia Tester usado en TEST-006-109 recorría `groups[].items` pero omitía `groups[].heading`, por lo que no contó la referencia ROLE. No se cambió el contrato ni la proyección del producto para este caso. Tester debe repetir el cotejo recogiendo ambos caminos estructurados; el estado de QA independiente permanece pendiente.

**Validación y candidata.** Las pruebas locales focales pasaron (caso14 y proyección SCREEN_ROLE inversa), Q023 11/11, catálogo/selectables 14/14, Chat68 7/7; build Release: 0 errores (avisos NuGet/análisis preexistentes). Candidata API DEV fix36, paquete SHA-256 `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; etiqueta `mantarraya-dev:rel-ad8386eaa2505a8b1bec770e61ccb8cf58602a623ae3fe3abc4d00e1288473de`; digest de manifest del despliegue `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. El runbook `Estado` confirmó Swagger. Smoke por API normal con login QA dedicado devolvió ambas formulaciones HTTP 200, intent `ROLE_USER`, Foundry=0, una referencia ROLE por caso, logout 200; hashes de respuesta y conjunto de referencias iguales. Evidencia saneada `evidence/DEV-Chat68-case14-fix36-api-smoke-run02-20261206.json`, SHA-256 `E18FD022C596844412C64E0F863287FA409184EAB9D29AD8AD01D320238D2655`.

La primera ejecución del verificador escribió `FAIL_API_SMOKE` porque comprobaba `intent=query`, mientras el contrato expone `ROLE_USER`. No representa un fallo del endpoint: ambas respuestas tenían el mismo hash, mismo conjunto tipado de referencia y Foundry=0. Se conserva esa evidencia con su limitación documentada y la segunda ejecución usa el valor de intent correcto.

Paquete fix36 fue preparado y enviado únicamente a Mantarraya DEV con el runbook autorizado; no se tocó SQL/SP, fixtures/datos, permisos, Foundry, Angular, login, producción o infraestructura. No se almacenaron secretos ni texto de respuesta en evidencias. QA funcional independiente sigue pendiente: caso14 requiere retest Angular de Tester; caso47 requiere recotejo Tester incluyendo referencias de encabezado de grupo. Evidencia consolidada: `evidence/DEV-Chat68-case14-47-fix36-regressions-20261206.json`, SHA-256 `FD5E940AF6B182B59D25C7564BF0940F7430EC3BC3398712BD8215232280B63B`.

### Development — T072 API fix36 — 2026-12-06 · America/Mexico_City

Ejecuté T072 exclusivamente contra la candidata activa fix36: paquete SHA-256 `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`, manifest de runtime `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. Swagger, login QA dedicado y logout respondieron HTTP 200. El runbook `Traer` generó `staging/SPEC006-T072-fix36-runtime-pull-20261206.tar.gz`, SHA-256 `CF291207D5B15C55FC8C7109C87E49A1A55BB664685128CC396C64D4514637B7`; comparé los 127 archivos de API, utilerías y dependencia Hineba incluidos en el paquete/runtime, con 0 ausentes, 0 extras y 0 diferencias. El controlador runtime y el código fuente de la candidata tienen SHA-256 `CFA41E2086F5A1F66FBD16EDAEB651C48007CE1C74785F92194EFFB8315F0916`.

Resultado funcional: **19/19 relaciones** Q023-01..19 con intención, dirección esperada, tipo y cardinalidad exactos, miembros aprobados presentes, forma de filtro acreditada por la salida/agrupación y referencias email-only donde aplica; **11/11 límites** Q023-20..30 con explicación esperada, cero referencias, cero grupos/componentes de datos; **Foundry=0 en 30/30**. No usé HTTP 200 como PASS único: el comparator exige los criterios funcionales y exact-set/cardinalidad de la matriz. Evidencia por caso saneada: `evidence/DEV-Q023-T072-api-exactdata-fix36-full-20261206.json`, SHA-256 `7DD504771E32D78A1B288DD73DC57909A1F8159FBC2C27B22F091118B0D16250`; conteo 30 PASS / 0 FAIL, cero correos y UUID en el artefacto. Runner: `tools/Invoke-Q023-T072ApiExactDataCheck-fix36.ps1`, SHA-256 `F65AAAB388A11D5839AF390F933642137E0318DB0BA918E59989EA72112295FE`. El oráculo aprobado consultado por el runner corresponde a `evidence/TESTER-Q023-T073-fullset-Angular-fix34-20261206.json`, SHA-256 incluido en el JSON; se reutiliza sólo como expected aprobado, no se transfiere resultado QA histórico.

No hubo cambios de código/runtime/SQL/SP/datos/fixture/permisos/Foundry ni deploy durante este gate; sólo se ejecutó la matriz por API. T072 Development queda **PASS 30/30 sobre fix36**, listo para handoff del Coordinator a T073 independiente. No se reutilizan T072/T073 de fix35 ni de candidatas anteriores; QA global y cierre de SPEC006 permanecen abiertos y no declarados.

### T056 v5 y Chat68 caso56 — diagnóstico de evidencia, 2026-12-06 · America/Mexico_City

**T056 v5.** La salida del preflight ejecutado por PO reporta HTTP 200, acción `reintentar`, mensaje no genérico, filtros/identificador preservados y `fraseSeguraDeclarativa=false`; la respuesta directa tiene hash `741A407087532461BF7211F6619391210A2ACB84CD940336C8C5634BCA9AFF17`. El utility SHA `A4FAC234785818249FB7C66210D84EA73E6DCD277DB81AF6DB470758222E25DB` define por su cuenta `SafeDeclarative`: texto plano de hasta 300 caracteres, que empiece por «No», en una línea, sin URL ni números aislados y sin correos nuevos. Ese booleano agregado no identifica qué subcondición dio falso y no es por sí mismo un criterio textual de FR-043/FR-044. Como la acción fue `reintentar`, el preflight directo tampoco acredita el resultado del retry ni qué mensaje mostraría el flujo API si no hay filas. No se repitió la llamada al agente ni se modificó API, Foundry o el pin. T056 permanece **PARTIAL**; falta el smoke normal de Mantarraya DEV: determinista con Foundry=0 y vector canónico con una invocación v5, un retry aceptado como máximo, y cotejo del resultado autorizado o del mensaje seguro de no-match, seguido del QA Angular independiente.

**Chat68 caso56.** Sobre fix36, la evidencia Tester saneada registra una referencia SCREEN, un resultado, filtro REVANNCHA, selección sin envío y Foundry=0, pero `oneExpectedRevannchaScreen=false`. El runner atribuye ese booleano a que el texto agregado contenga el código literal `SPEC006CHAT68QA_SCREEN`. El expected read-only aprobado es el título visible `SPEC006CHAT68QA Screen REVANNCHA`; el código con guion bajo y el label son representaciones diferentes. La evidencia no conserva el título devuelto, así que el flag fallido no demuestra una discrepancia del producto y tampoco permite confirmar que el label visible fuera el esperado. El resolver local ya tiene cobertura para USER_VISIBLE_SCREENS, LEFT_TO_RIGHT, sujeto sintético y aplicación REVANNCHA; esa prueba no acredita el contenido de la fila de DEV. No se hizo cambio ni consulta de datos.

La evidencia saneada está en `evidence/DEV-T056-case56-readonly-diagnostic-20261206.json`, SHA-256 `A7DE3DF1960A361F2394BA493784A4331CFE2DA1F7D83ABE66BC76781254DA33`. Para caso56 hace falta cotejo focal semántico por Tester con un booleano de igualdad del título esperado, cardinalidad uno, filtros preservados, Foundry cero y no-envío; no se debe exigir el código interno en el título. No se elevaron dictámenes Tester ni se declara listo el SPEC.


### T056 v5 — normal API smoke sobre fix36, 2026-12-06 · America/Mexico_City

Runbook `Estado` confirmó que Swagger responde. `Traer` obtuvo el runtime sin cambios; su tar SHA-256 `85026C98D40F7185EC279AD37E180AA2D8EE271332677F65628101D4849486F3`. El controller traído coincide con fix36 SHA-256 `CFA41E2086F5A1F66FBD16EDAEB651C48007CE1C74785F92194EFFB8315F0916`; el código fuente configura `x-agent-version-override: 5`. La etiqueta/candidata registrada es `mantarraya-dev:rel-ad8386eaa2505a8b1bec770e61ccb8cf58602a623ae3fe3abc4d00e1288473de`, paquete `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`, manifest `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. El endpoint no devolvió un encabezado de versión efectiva; se acredita el pin configurado en la fuente runtime, no una observación independiente de la versión procesada por Foundry.

Login/logout QA dedicado: HTTP 200. El smoke directo de catálogo fue **PASS**: HTTP 200, `COMPANY_APPLICATION`, dos ítems sintéticos App A/B y Foundry=0. El vector T056 aprobado fue HTTP 200, `ROLE_USER`, Foundry=1, acción `reintentar`, retry `ACCEPTED`, cero ítems; la respuesta API visible fue el mensaje genérico, no el mensaje natural requerido. El criterio T056 de no-match queda **FAIL en esta corrida**.

El controller copia el `MensajeAlUsuario` del agente a `NoMatchText` y después llama a `IsSafeNoMatch`; cuando la guarda retorna false selecciona el fallback genérico. La respuesta observada prueba que el usuario recibió el genérico, pero la salida disponible no distingue si v5 devolvió ese texto o si la guarda rechazó el texto de v5. El reporte directo anterior (mensaje no genérico, `fraseSeguraDeclarativa=false`) corresponde a otra invocación y no identifica una subcondición, por lo que no demuestra la causa exacta de esta corrida. No se editó API, pin, Foundry ni configuración. La suite contractual Q020 local corrió con `--filter Q020`: 19/19 PASS; cubre contratos/error pero no resuelve esta ambigüedad de integración.

Siguiente paso necesario antes de proponer una corrección: obtener una sola evidencia runtime saneada con flags allowlisted justo antes de `IsSafeNoMatch` (`messagePresent`, `equalsFallback`, `passesSafetyGuard`, `fallbackSelected` y enum de subcondición); nunca el texto. La instrumentación requeriría aprobación/puerta DEV independiente y reversión inmediata a fix36. Hasta distinguir proveedor vs guarda no hay raíz demostrada ni candidato de corrección. T056 queda **PARTIAL**; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Evidencia saneada: `evidence/DEV-Q020-T056-fix36-normal-api-smoke-20261206.json`, SHA-256 `4F505D6408901FB7631C21708CB1BC7D78FB3497D20946FF9B016F9E41643E9A`.


### Q022 T063–T066: comparación de fuentes r5 y fix36 — 2026-12-06 · America/Mexico_City

Comparé por SHA el paquete QA r5 y el runtime traído de Mantarraya DEV fix36, sin ejecutar pruebas ni cambiar código/despliegues. Aclaración de identidad de artefacto: `evidence/SPEC006-Q022-20261203-r5.tar.gz` es el paquete candidato QA r5 SHA `47E3BDE243B405EA5C5C2D8BE8DFA80D19073C66C0BEF9A405BA1D9F24FC6CEF`. El archivo de origen activo con nombre parecido, `evidence/SPEC006-Q022-r5-active-source-20261203.tar.gz`, tiene su propio SHA `6ED6628AB06FF3E0805DF4349C12E48B41B989AF907B1F6D7318564CEEDB854B`; su evidencia de procedencia registra 126/126 archivos activos iguales al manifiesto del paquete 47E3. Ambos artefactos contienen los mismos hashes en los archivos RAG comparados.

Entre los 11 archivos del API directamente relevantes al parser, ruta, filtros, presentación y clasificación: **4 iguales** (IRagChatIntentClassifier, RagMarVirtualAccessPolicy, Program.cs y el .csproj) y **7 diferentes**: FoundryRagChatIntentClassifier, RagChatCatalogLanguage, RagMarVirtualRepository, RagMarVirtualSelectablePresentation, RagMarVirtualController, RagMarVirtualPresentation y RagChatContracts. Los SHA por ruta de cada versión están en `evidence/DEV-Q022-r5-vs-fix36-source-and-coverage-20261206.json`. La diferencia del classifier incluye pin v4→v5 y contexto del fallback; el controller resuelve primero por `ResolveDeterministicIntent` y sólo invoca el classifier si esa resolución falta. Por tanto, cambiar pin no altera una ruta Q022 reconocida; una forma aprobada que el parser no reconozca sí caería al agente y violaría Foundry=0.

T066 histórico r5 quedó PASS sobre SHA `47E3…`: 102/102 listados generales (seis catálogos × 17 formas), 221/221 consultas relacionales (13 direcciones × 17 formas), además de 13/13 focales y 19/19 smoke; Foundry no fue invocado. Ese dictamen no se transfiere a fix36 porque los siete archivos de ruta/comportamiento difieren.

Sobre fix36, T072 API acredita 30/30 y Foundry=0: 19 casos de dirección/resultado y 11 límites. Esto da cobertura API de operaciones Q023 y explicaciones en la candidata común, pero no ejecuta las 17 formas Angular de T066. T073 Q023 fix36 intentó 60 formulaciones Angular y observó Foundry=0 en 60, pero el artefacto da 22 PASS y 38 FAIL; además, sus dos formulaciones por caso no equivalen a la matriz de 17 patrones T066. No certifica T066 en fix36 ni permite sumar el PASS histórico r5.

Pendiente para acreditar T066 en una candidata final común: ejecutar en Angular esa matriz completa sobre el SHA exacto, incluidos los seis listados globales, 13 operaciones dirigidas, 17 formas textuales, alias, filtros/contexto/precedencia, ambigüedad/no-match/no soportadas y Foundry=0. Mantener los resultados T072/T073 separados por tarea y SHA.

Evidencia: `evidence/DEV-Q022-r5-vs-fix36-source-and-coverage-20261206.json` (SHA-256 `A7EF30CAF594220D7DB83BD8FF67F189BB2656755BD27FAFF36EC73FF02EFA52`). Sin pruebas ni cambios de producto.



### Chat68 caso58 — fix37 preparada, pendiente de smoke DEV — 2026-12-06 · America/Mexico_City

**Causa confirmada.** El borrador que Faro envía tras las selecciones contiene el correo USER sintético y la aplicación explícita. La resolución determinista no reconocía esa forma antes del parser general, que lo clasificaba como `APPLICATION_ROLE`; por eso se perdía el filtro USER. Añadí un patrón estricto para el borrador `roles <correo> en <aplicación/app>` que resuelve `ROLE_USER/RIGHT_TO_LEFT` y conserva literalmente ambos filtros, con tipos `USER→ROLE`. No modifica el seguimiento bare “Roles” con el contexto aprobado ni inventa usuario cuando falta.

**Validación local:** regresión focal de caso58 PASS 1/1 (draft exacto, filtro/correo preservados, bare contextual preservado y negativo sin usuario no infiere ROLE_USER); Q023 11/11 PASS; SPEC005 35/35 PASS; formas equivalentes case14 1/1 PASS; API Release build PASS, 0 errores. El build conserva seis advertencias existentes de advisories de ImageSharp.

**Procedencia y candidato:** `Traer` descargó el snapshot actual; paquete pull SHA `BA4C03F795892339E2AAB4F5AA64108EC3F00CF3638D4096F51D518EF4C27A91`. El controller base coincidía con API_dev antes del cambio (`CFA41E2086F5A1F66FBD16EDAEB651C48007CE1C74785F92194EFFB8315F0916`). El candidato fix37 cambia solo ese archivo runtime frente al snapshot (Utilerias y Hineba.AlphaInventory idénticos). Tar `SPEC006-Chat68-case58-fix37-20261206.tar.gz`, SHA `39D7420A5E18581E61B6D8DD7E734A7C944F8E59F04E1D2722FBC2BBB60C6B88`; `Preparar` PASS, hash antes/después idéntico, tag `mantarraya-dev:rel-39d7420a5e18581e61b6d8dd7e734a7c944f8e59f04e1d2722fbc2bbb60c6b88`, manifest-list `sha256:b970a1881ad1e5f19d4c188520e0e2c5904499e42f570b9ae331a9d31bc5a04e`. Runtime permanece fix36 y Swagger estaba HTTP 200 antes de Preparar.

**Envío y smoke:** aún no ejecutados. Tester mantiene T066 Angular sobre fix36; no cambié el runtime para preservar su candidata. Tras liberación: Enviar fix37 solo a Mantarraya DEV, confirmar Estado/Swagger y probar desde la API normal el draft de caso58: `ROLE_USER/RIGHT_TO_LEFT`, filtro de usuario y App A, un rol ADMIN esperado y Foundry=0. Si falla, reversión manual a fix36 desde el snapshot `case58-fix36-active-source-20261206` con Empacar/Preparar/Enviar/Estado; no es automática.

**Impacto de gates:** T072/T073 PASS fix36 no se transfieren a fix37 por SHA. El delta sólo afecta el patrón explícito ROLE_USER correo+aplicación: retest focal de esa fila/caso58 tras smoke; no cambia las otras 18 direcciones, 11 límites, presentación o UI. El matcher requiere entidad roles + email + aplicación, por lo que los catálogos globales de T066 no cambian; cualquier celda relacional T066 que use exactamente ese borrador debe retestearse sobre fix37. T056 queda separado y sin cambios: fix36/pin5 continúa con smoke no-match genérico FAIL; no se repitió llamada ni se instaló instrumentación. La medición para distinguir salida v5 de rechazo de guarda requiere la aprobación PO específica ya señalada en `CURRENT_TASK.md`.

Evidencia técnica saneada: `evidence/DEV-Chat68-case58-fix37-development-20261206.json`.

### Chat68 casos 01/02 — auditoría de telemetría existente fix38 · 2026-12-06 · America/Mexico_City

Revisé de forma read-only el JSON de QA y el wrapper autorizado de Mantarraya DEV. TEST-006-123 deja `httpStatusObserved=null` y `foundryCallCountObserved=null` para ambos casos; tampoco contiene hora UTC, request ID ni correlation ID. El wrapper SSH solo admite `status`, `pull`, `stage` y `deploy`; no ofrece lectura de logs. Por ello no hay forma de atribuir retrospectivamente status HTTP o llamadas Foundry a cada consulta sin correlación. No repetí consultas ni cambié runtime, pin o Foundry. Los casos 01/02 conservan PARTIAL.

Evidencia de auditoría: `evidence/DEV-Chat68-cases01-02-telemetry-audit-fix38-20261206.json`, SHA-256 `34B9C12A9FA1C5DE80CF3F5AB706349856174AFCA1EAFBFACA7506EE7984880E`. Para completar la medición, Coordinator/Tester debe autorizar y planear una captura focal que, por cada solicitud, registre en la pestaña Network únicamente status HTTP, `X-Faro-Agent-Calls` y conteo de requests, sin guardar cuerpos, correos ni prompts. No repetir hasta que esa autorización y procedimiento queden asentados.




### Chat68 caso04 — fix39, 2026-12-06 · America/Mexico_City

**Causa confirmada:** TryFollowUp no interpretaba un token de nombre para contexto vigente APPLICATION_USER/RIGHT_TO_LEFT, porque el caso de nombre no-listado queda con ListEntityOnly=false. El controller caía a Foundry y la respuesta fue aclaración genérica. Angular sólo envía question y conversationId; la referencia USER seleccionada no viaja en la petición ni debe usarse como filtro implícito según FR-056. El contexto persistido sí conserva el sujeto y los filtros explícitos; el cambio extiende el seguimiento para combinar el token breve con el sujeto vigente, preservar filtros (incluida una app explícita si existe), ignorar contexto vencido y no modificar identificadores email. No se fija Carlos/Delgado/REVANNCHA en código.

**Validación local:** build PASS (0 errores; advertencias existentes); regresión focal 1/1 PASS; conjunto de seguimientos 7/7 PASS. El source activo de Mac fue traído antes del cambio; baseline del controller A5BC1C3E4DF50F4D17BEE97FFC463F1E81753E462F577454B898D94AEF297F27 coincide con la copia local previa; Utilerias y Hineba.AlphaInventory coincidieron exactamente.

**DEV:** paquete  6D3ACE2049C84678A522B94B78DFE59714C013FAFE251F653B912F741291D5E; Preparar PASS; SHA revalidado antes de Enviar; el runbook reportó despliegue validado y Swagger responde. Tag mantarraya-dev:rel-06d3ace2049c84678a522b94b78dfe59714c013fafe251f653b912f741291d5e; manifest sha256:89eebcf128530109d5c0d4c858b35eab249d52432a85f362536b2ab96680cf5d. No se capturó smoke funcional API autenticado de Development; Tester debe hacer preflight y QA focal independiente en Angular DEV antes de adjudicar el caso.

Evidencia saneada: evidence/DEV-Chat68-case04-fix39-development-20261206.json SHA-256 F1EFE717FAE3BFBC167B7B5130F5BDBD099A2E9D990E8487DDC838374B74BBB4. No hubo cambios SQL/SP, datos, fixture, permisos, UI, Foundry, pin, infraestructura ni producción.


### Chat68 caso04 — fix40 desplegada solo en DEV; retest Tester pendiente — 2026-12-06 · America/Mexico_City

El retest independiente TEST-006-129 sobre fix39 detuvo la ejecución antes del seguimiento: la frase aprobada Busca al usuario de Carlos Delgado en REVANNCHA no devolvió una referencia USER. La investigación de regresión encontró una segunda causa en la preparación: el normalizador determinista no separaba un sufijo n <aplicación> cuando la intención inicial aún no tenía ApplicationQuery, por lo que trataba el filtro como parte del nombre. Fix40 separa el sufijo únicamente cuando el canonicalizador existente reconoce el código de aplicación; no fija nombres/aplicaciones en código.

La corrección de seguimiento de fix39 permanece: un token de nombre en contexto vigente APPLICATION_USER/RIGHT_TO_LEFT refina el sujeto y conserva filtro explícito; no toma el clipboard como filtro y no usa contexto expirado. Se añadieron/actualizaron regresiones focales para la preparación exacta y el follow-up.

Validación: build/test focal dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter 'case04 bare user-name followup' PASS 1/1. La suite de seguimiento 7/7 ya estaba PASS en la verificación anterior; la regresión nueva confirma el parser de preparación. Build sin errores; siguen advertencias conocidas NU1902/NU1903 de SixLabors.ImageSharp.

Candidata: paquete fix40 SHA B7771B63BE77A732677F15A8CC03389CBA1ABC7EB240E12094B265333C2FC7EA; manifest de Preparar sha256:ff6852e4d4ad1aac3ca3327542aa03b2941380c8615eef4f115d280f9b518bc4; controlador SHA 76A2CF224E6115F8EE30C95433FC657C66D17CFB2B8EAC87707151E495FB2B63. Runbook Estado confirma Swagger; Traer descargó la fuente activa de DEV y el controlador activo coincide byte a byte con fix40 (SHA 76A2CF…2B63, paquete de pull SHA BE11ADB6FD6FDD4F7B788C19C9816956DCFB9478C17EC227C831B989C4006C67). Esto confirma código activo del release y disponibilidad de DEV; no se ejecutó smoke funcional de consulta API.

Evidencia saneada: vidence/DEV-Chat68-case04-fix40-development-20261206.json, SHA-256 $hash. Tester queda asignado al retest focal independiente Angular DEV: frase exacta Busca al usuario de Carlos Delgado en REVANNCHA; solo si aparecen USER sintético y filtro, seleccionar sin insertar y enviar Delgado. una vez en la misma conversación. Caso03 PASS permanece intacto. No se cambiaron SQL/SP, datos, fixtures, UI, Foundry, pin, permisos ni producción.

Update de verificación de release: comparé el staging fix40 completo con el source del release activo extraído de Mantarraya DEV: 127/127 archivos idénticos, cero diferencias. El servicio además pasa `Estado` (Swagger responde). Esto identifica el paquete activo sin depender solo del hash del controlador. No equivale a smoke funcional de API; ese no fue ejecutado por Development.

### Chat68 caso04 — fix41 desplegada solo en DEV; QA independiente pendiente — 2026-12-06 · America/Mexico_City

TEST-006-130 en fix40 fue FAIL focal en preparación: el expected USER apareció junto con una opción adicional ajena y no se evidenció REVANNCHA; Tester no seleccionó ni envió el seguimiento. Root cause confirmada en API: AdditionalApplicationMatches rechazaba APPLICATION_USER si SourceEntityType=USER y ApplicationQuery era explícito. La validación luego descartaba todas las filas exactas y generaba aclaración con candidatos crudos. La corrección agrega esa relación a la allowlist de filtros explícitos; conserva la validación por AppName cuando viene informado y confía en el filtro ya aplicado por el procedimiento cuando la fila no trae metadata de aplicación. No se fija apellido/aplicación, y no se cambia SQL/SP.

Regresión focal añadida: preparación Carlos Delgado en REVANNCHA seguida de filas sintéticas del mismo nombre en REVANNCHA y HINEBA; valida que solo permanezca la fila del ámbito explícito y que no haya aclaración. dotnet run ... -- --filter 'case04 bare user-name followup': PASS 1/1. Build Release: 0 errores; mantiene advertencias conocidas de dependencias ImageSharp y nullability.

Fix41 fue preparada y enviada solo a Mantarraya DEV. El paquete SHA E861233FAD6917F7AE5E61053BA3C71A0BF1BB367E25CE2E88D5A448F56940CD; tag mantarraya-dev:rel-e861233fad6917f7ae5e61053ba3c71a0bf1bb367e25ce2e88d5a448f56940cd; manifest post-deploy sha256:a5536cbf7c340081f243ad893295f6823e5c4519aec913db6175a3374b3e4ef3. Runbook Enviar validó Swagger; pull del source activo cotejado archivo por archivo con staging: 127/127 iguales, cero diferencias; pull SHA 9A6FC64E8385B5CB63FA8CC349D45D52F57259CC2C6E8B3E227DEBBC9913FFB7, controlador BFBBB58154E3402A603B788D6EA09C3E00D0B1C6ED47B7BA1657AA1D12CF6A72.

No ejecuté una consulta funcional API adicional para evitar duplicar la preparación del retest E2E. Tester recibió asignación independiente para una conversación Angular nueva: enviar la frase aprobada una vez; solo con USER sintético y REVANNCHA confirmados seleccionar sin insertar y enviar Delgado. una vez. Evidencia previa TEST-006-130 se conserva como FAIL. Caso03 PASS permanece intacto. No cambios a SQL/SP, datos, fixtures, UI, Foundry, pin, permisos o producción.

Evidencia saneada vidence/DEV-Chat68-case04-fix41-development-20261206.json, SHA-256 $sha.

### Chat68 caso04 — fix42 activa en DEV; siguiente QA focal Tester — 2026-12-06 · America/Mexico_City

TEST-006-130 (fix40) y el retest TEST-006-131 (fix41) se mantienen como FAIL focales de preparación; en ambos no se envió Delgado.. En fix41, pese a Foundry=0, se mostró el USER esperado junto a una opción adicional sin filtro visible. Causa concreta adicional: el modelo de fila del procedimiento no trae AppName (es metadata de presentación); para APPLICATION_USER la aplicación viene en RightName/RightCode, pero AdditionalApplicationMatches no los usaba para validar origen USER. El validator entonces aceptaba las filas sin filtrar por aplicación.

Fix42 añade ese fallback acotado a APPLICATION_USER/origen USER y compara el valor derecho con el filtro explícito. La regresión sintética usa dos filas con el mismo nombre y diferentes aplicaciones, sin AppName: solo REVANNCHA permanece, sin aclaración. No se modificó SQL/SP. La prueba focal case04 bare user-name followup pasa 1/1; build Release pasa con 0 errores y advertencias existentes.

Fix42 se preparó y desplegó únicamente en Mantarraya DEV. Paquete SHA 5D5D16C6F65D7FE666CD24409E082EB478A521E3997A4DBAD6DE75CDDDFF4E35; tag mantarraya-dev:rel-5d5d16c6f65d7fe666cd24409e082eb478a521e3997a4dbad6de75cdddff4e35; manifest post-deploy sha256:5ae7c72a5ff7049622d0065fc9e2afd05fe444e6c518eeb49fd629295255fbc9. Runbook Enviar validó Swagger. Traer del release activo cotejado con staging: 127/127 archivos iguales, 0 diferencias; pull tar SHA 7FA10C06F9FFF8CEAA5C3852729E43E966419179739DCF0F39294F0996B286DA, controlador activo E9C14DA2C846908C3182204AA80E2AB5FEC074952D5D292A3A2B41BC330BFE1A.

No se ejecutó smoke funcional API de Development; Tester tiene nueva asignación para la preparación y el seguimiento en una sola conversación Angular DEV. La prueba debe detenerse si no aparece solo el USER sintético con REVANNCHA; si aparece, seleccionar sin insertar y enviar Delgado. una vez, verificando contexto/filtro y conteos de red si disponibles. No repetir consultas ya ejecutadas. Caso03 PASS sigue intacto. No tocar SQL/SP, datos, fixtures, UI, Foundry, pin, permisos ni producción.

Evidencia saneada vidence/DEV-Chat68-case04-fix42-development-20261206.json, SHA-256 $sha.

### Chat68 caso04 — fix43 activa en DEV; retest Tester pendiente — 2026-12-06 · America/Mexico_City

TEST-006-132 en fix42 siguió mostrando el USER sintético esperado junto a otra opción; no evidenció REVANNCHA y el seguimiento no se envió. El análisis del flujo determinista confirmó la causa raíz que faltaba: TryResolveNamedUserQuestion sembraba y NormalizeNamedUserLookup devolvía APPLICATION_USER/RIGHT_TO_LEFT sin SourceEntityType=USER ni OutputEntityType=APPLICATION. ValidateExplicitOrigin se salta si SourceEntityType es nulo, por lo que nunca comprobaba el filtro de aplicación ni reducía la ambigüedad. Fix42 añadió comparación con RightName/RightCode, los campos de aplicación presentes en las filas del procedimiento; fix43 completa la intención estructurada con sus tipos, habilitando la validación existente y ese cotejo. No hay valores fijados para nombre/aplicación y no se toca SQL/SP.

Regresión de caso04 actualizada para exigir que la preparación exacta establezca SourceEntityType=USER, OutputEntityType=APPLICATION, asunto/filtro correctos y para comprobar que entre filas sintéticas del mismo nombre sólo se conserva REVANNCHA sin aclaración. La prueba focal dotnet run ... -- --filter 'case04 bare user-name followup' pasa 1/1. Build Release pasa con 0 errores (advertencias preexistentes de ImageSharp y nullability).

Fix43 se preparó y desplegó solo en Mantarraya DEV. Paquete SHA B65CB3000F9486C6779F6C0C3FA17C3E4AFE8589D6EF82F6C93D44ACC8D9A481; tag mantarraya-dev:rel-b65cb3000f9486c6779f6c0c3fa17c3e4afe8589d6ef82f6c93d44acc8d9a481; manifest post-deploy sha256:29c3ff470cc946c4b6447abd94db6c5b74a41d5b3d415e6e25bb2db8c601b3f1. Enviar validó Swagger. El pull del release activo coteja 127/127 archivos con staging, cero diferencias; tar SHA 4EBAFC8A82039C0C6CBB303132B5E6037DA1A947C99D076074146D2EC3BA92F2, controller SHA A18FCBAE0E46BA6FBD074ED034335BBA6C6F1043761053A86466EA4384C11324.

Development no repitió consulta de producto; Tester recibió retest independiente en Angular. Esperado: USER sintético único y filtro REVANNCHA visibles; selección sin insertar ni enviar; seguimiento Delgado. una vez en la misma conversación, preservando filtro y resultado. No ejecutar si no se satisface la precondición. Caso03 PASS intacto; TEST-006-130/131/132 quedan históricos por SHA. Sin cambios de SQL/SP, datos, fixtures, UI, Foundry, pin, permisos ni producción.

Evidencia saneada vidence/DEV-Chat68-case04-fix43-development-20261206.json, SHA-256 $sha.

### Chat68 caso04 — diagnóstico read-only de TEST-006-133 / fix43 — 2026-12-06 · America/Mexico_City

Revisé la evidencia independiente de Tester y el flujo de API/código y regresiones locales sin ejecutar otra consulta. TEST-006-133 acredita una preparación HTTP 200, `X-Faro-Agent-Calls=0`, dos referencias USER y ausencia de un filtro REVANNCHA visible. No conserva body ni payload/parámetros de la petición; tampoco hubo selección del USER ni envío del seguimiento `Delgado.`. Por tanto, esta evidencia no permite observar la intención normalizada que procesó el runtime, los argumentos enviados al repositorio, la forma de las filas devueltas ni la proyección de referencias.

La regresión local fix43 verifica que la frase aprobada se normaliza con sujeto, `ApplicationQuery=REVANNCHA`, origen USER y salida APPLICATION; valida que, entre filas sintéticas con el mismo nombre y aplicaciones distintas, la validación conserva solo la fila de REVANNCHA. No cubre la ejecución real del repositorio ni un smoke funcional API. Código relacionado inspeccionado: `ResolveDeterministicIntent`, `TryResolveNamedUserQuestion`, `NormalizeNamedUserLookup`, `ValidateExplicitOrigin` y `AdditionalApplicationMatches` en `RagMarVirtualController.cs`.

No confirmé una causa raíz adicional ni preparé un parche. Antes de atribuir el resultado a la validación/proyección hace falta resolver una discrepancia de contrato: Plan §Q-023 define `APPLICATION_USER/LEFT_TO_RIGHT` como aplicación→usuarios con `ApplicationQuery`, y `APPLICATION_USER/RIGHT_TO_LEFT` como usuario→aplicaciones con `SubjectQuery`. El expected operativo de caso04 pide buscar por nombre dentro de una aplicación explícita (sujeto + aplicación), pero no especifica con claridad si esa combinación adicional está autorizada y qué dirección/campos exactos debe enviar la operación. El payload redactado de Tester impide confirmar si fix43 llegó a ejecutar esos parámetros. Se requiere aclaración de Coordinator/PO sobre el oráculo aprobado; no procede cambiar el parser, la validación o el mapeo por hipótesis.

Resultado: diagnóstico limitado por evidencia y contrato; caso04 permanece FAIL focal en la preparación fix43, el seguimiento permanece bloqueado, y el PASS del caso03 no cambia. Sin nueva consulta Angular/API, build, despliegue ni cambios de producto en este diagnóstico. Evidencia saneada `evidence/DEV-Chat68-case04-fix43-readonly-diagnosis-20261206.json`.

## SPEC006 · Chat68 casos16/17 · diagnóstico read-only · 2026-12-06 · America/Mexico_City

Se revisaron los tres resultados manuales del PO y el resolver sin consultar Mantarraya API, SQL/SP ni filas. `TryResolveRoleDescriptionQuestion` clasifica «Dame la descripción del ROL User» como `ROLE_DESCRIPTION/LEFT_TO_RIGHT`, conserva `SubjectQuery=User` y deja `ApplicationQuery` nulo. Las variantes con `EL FARO` y `ELFARO` conservan User y canonicalizan solo el filtro explícito a `ApplicationQuery=ELFARO`. El reconocimiento normaliza acentos.

La regresión local existente `RoleDescriptionQueryIsResolvedAndPresented` pasó 1/1 e incluye las variantes sin filtro y ambas formas de aplicación. La fixture sintética aprobada inserta únicamente `SPEC006CHAT68QA_ADMIN` por aplicación; no define el rol User. No se reproduce defecto del parser. El resultado manual sin filas es consistente con la ausencia del rol/expected aprobado. Se conserva como observación manual FAIL; no se sustituye por Admin ni se declara PASS Tester.

No hubo cambio de código, fixture o datos; tampoco build adicional, paquete ni despliegue. Limitación: sin una fila ROLE User sintética aprobada no se puede validar el resultado funcional esperado. El siguiente requisito es que PO apruebe ese expected en alcance/fixture separado autorizado, o que Coordinator registre 16/17 como no verificables/excluidos bajo alcance congelado. Evidencia saneada completa: `evidence/DEV-Chat68-cases16-17-readonly-diagnosis-20261206.json`, SHA-256 `0E639CA62A28BF4DF3EA4EA88495DC0D50D0092D031FE3F14CFCC3500123DA78`.

## SPEC006 · Chat68 casos16/17 · nueva evidencia manual y harness aislado · 2026-12-07 · America/Mexico_City

El PO informó que la consulta sin aplicación «Dame la descripción del ROL User» devuelve `User · TPRefacciones` con la descripción «Rol para uso del público de la aplicación». Las consultas con los filtros explícitos «en EL FARO» y «en ELFARO» devolvieron cero registros activos. Registro las tres observaciones como evidencia manual; no equivalen a QA independiente.

Contrasté ese resultado con la preparación del harness local efímero `FaroSpec005_<GUID>` en `(localdb)\MSSQLLocalDB`. El harness contiene dos filas sintéticas `User` con descripciones distintas: una para ELFARO y otra para `SPEC005PQA_ROLE_OTHER`. En este entorno aislado, el test de resolver/proyección sin aplicación pasa 1/1 mostrando los dos grupos, y la integración con filtro ELFARO devuelve una agrupación con la descripción ELFARO esperada y Foundry=0. La suite local completa tuvo un fallo no relacionado con estos casos, en una búsqueda de usuario por nombre con segundo nombre; no se atribuye ese fallo a los casos16/17.

Esto confirma que el filtro explícito puede resolverse con filas sintéticas en el harness local; no explica por sí solo la respuesta de la instancia compartida, que no acredita contener los dos roles sintéticos autorizados. La forma integrada del harness incluye «en la aplicación EL FARO»; no se ejecutaron ahí las dos formas exactas «en EL FARO» y «en ELFARO», ni se probó la UI Angular. No hay candidata runtime ni SHA de paquete para estos casos.

No hice cambios de código, SQL/SP, datos/fixtures compartidos ni despliegue. No declaré PASS de Tester ni cambié los dictámenes previos. Para el handoff independiente hace falta un entorno API/UI aislado y conectado a las mismas dos filas sintéticas, o que Tester ejecute el harness de LocalDB de manera independiente para validar el contrato API; el segundo camino no acredita Angular. Evidencia saneada `evidence/DEV-Chat68-cases16-17-PO-manual-outcome-20261207.json`.

## SPEC006 · Chat68 casos16–17 · diagnóstico de prueba Angular y regresiones aisladas · 2026-12-07 · America/Mexico_City

Revisé la ejecución independiente Tester `TEST-006-139` desde @browser. En el runtime compartido, caso16 mostró solo `User · TPRefacciones`; ambas formulaciones de caso17 mostraron cero resultados. Tester no pudo confirmar candidato/SHA, status HTTP, `X-Faro-Agent-Calls` ni que los roles sintéticos aprobados estuvieran en ese runtime. No tomo esas observaciones como defecto confirmado: no se ejecutaron contra el dataset sintético esperado.

Auditoría del código de `TryResolveRoleDescriptionQuestion`: las consultas exactas conservan el nombre `User`; las alternativas `en EL FARO` y `en ELFARO` se convierten a `ROLE_DESCRIPTION/LEFT_TO_RIGHT` con `ApplicationQuery=ELFARO`. La ruta integrada LocalDB ya tenía una prueba con filtro `en la aplicación EL FARO`. Amplié únicamente el harness local efímero para cubrir el caso16 sin filtro (dos roles sintéticos y descripciones distintas) y ambos wording exactos de caso17. Las dos regresiones pasaron; cada consulta determinista tuvo Foundry=0. La suite completa terminó con un fallo ajeno: una búsqueda de usuario por nombre con segundo nombre pidió aclaración. Las advertencias NU1902/NU1903 de ImageSharp y avisos preexistentes de obsolescencia/nulabilidad se conservaron aparte.

Conclusión: el comportamiento del parser/filtro pasa con los datos sintéticos autorizados en el harness aislado. El chat Angular no está conectado a ese harness: apunta a un runtime compartido cuya identidad de paquete y filas sintéticas no fueron acreditadas. No hay causa de código confirmada para parchear. No cambié código productivo, SQL/SP, datos compartidos ni fixture compartido; no empaqueté ni desplegué. D:\Proyectos\API_dev no tiene Git verificable (`NO_DISPONIBLE`).

Regresión/harness actualizado: `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs`; SHA-256 se registra en la evidencia adjunta. Evidencia del diagnóstico `evidence/DEV-Chat68-cases16-17-browser-diagnosis-20261207.json`. Para terminar Angular QA se requiere un runtime HTTP aislado conectado a las filas sintéticas y candidato identificado; después Tester puede retestar únicamente 16/17.

## SPEC006 · Chat68 casos16–17 · verificación de aislamiento antes de preparar datos · 2026-12-07 · America/Mexico_City

Retomé el encargo de preparación y verifiqué el entorno disponible antes de escribir. La única base aislada identificada es el harness `Spec005LocalChatTests`: crea `FaroSpec005_<GUID>` en `(localdb)\MSSQLLocalDB` por ejecución y, en `finally`, elimina solo esa base temporal con `ALTER DATABASE ... SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE ...`. Esos controles prueban aislamiento de la base temporal.

El harness no provee un runtime HTTP: construye `RagMarVirtualRepository` y `RagMarVirtualController` directamente en proceso con `StubClassifier`; no levanta Kestrel/TestServer ni un endpoint que Angular pueda usar. Además, el harness crea `ELFARO` y `SPEC005PQA_ROLE_OTHER` dentro de la base de cada corrida; ninguna es una app preexistente del ambiente DEV aislado que exige el handoff. Sus descripciones de rol son: ELFARO `Rol para uso del público de la aplicación`; otra app `Descripción sintética de otra aplicación`. Expected previo: caso16 debe distinguir ambos roles o pedir app; caso17, ambas grafías deben devolver solo la descripción de ELFARO.

La base efímera es aislada, pero no existe aquí el runtime HTTP/API Angular necesario y la app alternativa preexistente no está disponible. Por ello me detuve antes de escribir nuevas entidades/roles. No hubo cambios de datos, apps, permisos, código de producto, fixture compartido ni despliegue.

Bloqueo concreto para habilitar a Tester: provisionar un runtime API HTTP DEV aislado conectado a una base aislada que tenga ELFARO y otra app ya existente; entregar URL/target al proxy de Angular, SHA/manifest de la API activa y procedimiento de limpieza. No conectar Tester al endpoint compartido ni añadir filas allí. Evidencia saneada `evidence/DEV-Chat68-cases16-17-isolation-readonly-20261207.json`.

## SPEC006 · Chat68 caso18 · adjudicación offline T066 · 2026-12-07 · America/Mexico_City

La frase aprobada «Tráeme todos los usuarios de HINEBA» está definida por `specs/006-portapapeles-visual-chat/tests/test-plan.md#CT-006-31`: expected `APPLICATION_USER/LEFT_TO_RIGHT`, `ApplicationQuery=HINEBA`, salida USER y cardinalidad/conjunto sintético exactos. CT-006-43 también exige conservar los filtros explícitos. Sin embargo, el raw T066 disponible no corresponde a esa instancia exacta: `TESTER-Q022-fix36-rel-application-user-ltr-20261206.json` (SHA-256 `7882C3AFBFCB2220CB7F589072DE5A90E9DDAF4A01EDBADB5C1474B4EA3AF983`) contiene 17 prompts de relación APPLICATION_USER/LTR con el ancla sintética App A, no HINEBA. Sus flags acreditan intent esperado, HTTP200, Foundry0 y requestQuestionMatches; reporta count=2, marcador esperado no visible y marcadores de alcance AppA/AppB ausentes. El raw T066 global `TESTER-Q022-fix36-full-20261206.json` (SHA-256 `0FF00164484ACDF96EAAEF3F1823D9153B6B861BC913E245473AF3F450735EA5`) tiene nueve consultas USER sin filtro: HTTP200, intent esperado, Foundry0, count=60 y marcador sintético ausente. No acredita HINEBA. El runner relacionado usa ancla App A (SHA-256 `E3613350B301177114F4C843CD0F9EA863940AC9722D04FCB72E2E54E418A2E3`). El SHA-256 UTF-8 de la frase exacta (`543B4312CC5994A0D2F8A156BBE1736D47C1F962082B4339C7B8B090414BF643`) no aparece en ninguno de esos artefactos. Además, `candidateIndependentlyVerified=false`.

Por tanto, CT-006-31 establece la formulación y el oráculo, pero el raw T066 no acredita que esa frase haya sido enviada ni el filtro HINEBA ni el exact-set esperado. El caso18 no pasa. Se requiere evidencia exact-prompt con `ApplicationQuery=HINEBA` y expected sintético exacto; no inferirlo de count/status ni de la tanda App A. La adjudicación fue offline: no se consultó API/Angular/runtime, SQL/SP/base o filas; no se copiaron usuarios/resultados reales y no se cambió código, fixture o criterio. JSON saneado: `evidence/DEV-Chat68-case18-T066-offline-adjudication-20261207.json`, SHA-256 `B3E6347775F115103D604D79CDFCF407AD185E59A77C8FF699262285B3D87441`.

## SPEC006 · T075 · Chat68 casos16/17 · preflight de aislamiento detenido antes de escrituras · 2026-12-07 · America/Mexico_City

Releí el mandato de Development y `PO-006-CHAT68-016-017-002`. No rehice el diagnóstico del parser ni la comprobación del harness previo. Antes de cualquier escritura, inspeccioné únicamente metadatos de la instancia local `(localdb)\MSSQLLocalDB` y existencia de aplicaciones de catálogo en la base aislada ya disponible `FaroSpec005_880cb5429f3c4c6c9ef94b9fe14e8d8c`: estado ONLINE, cero sesiones activas, `ELFARO` presente y ninguna aplicación alternativa presente. El endpoint HTTP dedicado no está configurado en esa base. Los listeners observados 4200 y 15009 corresponden a las superficies actuales compartidas/no aisladas y no se usaron.

**Puerta no satisfecha; no escribí nada.** La autorización permite crear los dos roles sintéticos pero prohíbe crear aplicaciones y tocar datos compartidos. El único destino LocalDB aislado disponible no tiene una segunda aplicación preexistente; el harness previo creaba sus aplicaciones efímeramente, lo que no equivale a cumplir este requisito. Tampoco hay instancia HTTP Mantarraya conectada exclusivamente a esta base ni destino Angular QA aislado asociado. No apunté la UI al API DEV compartido ni abrí solicitudes.

**Acción necesaria de PO (Vladimir):** identificar/proveer una base DEV aislada que ya contenga `ELFARO` y una aplicación alternativa, y el canal/target aprobado para una instancia HTTP temporal Mantarraya conectada solo a esa base, junto con URL Angular de QA y procedimiento de apagado/limpieza. Sin crear aplicaciones, cambiar permisos, compartir credenciales en chat ni usar el API DEV compartido. Con esas condiciones Development podrá fijar previamente las dos descripciones distintas, crear solo los dos roles `User` autorizados y devolver SHA/URLs/evidencia antes del handoff Tester.

Evidencia saneada de gate: `evidence/DEV-T075-cases16-17-isolation-gate-20261207.json`, SHA-256 `6B777FBB7F9D892E5D335B738ADE94C6AD90DFF35BB505DEF70967B020B321D0`; incluye hash de autorización y de la evidencia de aislamiento leída. Resultado `BLOCKED_BEFORE_WRITE`: cero roles y aplicaciones creados; sin cambios de API, Angular, permisos, datos compartidos o producción. No QA ni PASS.

## SPEC006 · T075 · verificación read-only de DEV y propuesta de expected para casos16/17 · 2026-12-07 · America/Mexico_City

**Superficies y candidata observadas.** Angular responde en `http://localhost:4200/login` (HTTP 200). El proceso `ng serve` usa `MarVirtualWeb/proxy.mantarraya-dev.json`, con target `http://127.0.0.1:15009`. El API DEV responde por esa dirección; Swagger/Estado del runbook responde y POST anónimo directo a `/api/RAG-MarVirtual/chat` devuelve 401 esperado. Un POST anónimo inicial por Angular devolvió 404, pero la repetición de misma ruta/body devolvió 401; no se reprodujo y no se modificó configuración. No atribuyo causa al 404 transitorio.

`Traer` de Mantarraya DEV permitió comparar fuente activa contra fix44: 125/125 archivos iguales, cero diferencias; controller SHA-256 `14A63F0AAA0A54E0AE5D4B2B7B570D7ACF985CAFA63FC7E27AD3570A7704E8CD`. Candidata observada: paquete SHA-256 `8F2D79E2CB4DCA3AA8A658467F65C12F715E67D42BF7E6694C988AB4DE16499D`, tag `mantarraya-dev:rel-8f2d79e2cb4dca3aa8a658467f65c12f715e67d42bf7e6694c988ab4de16499d`. El pull archive tiene SHA-256 `CCE85A6E85DB08F37971A773E651071B8F10D0C0EB8196246D30CC4558FE8EAD`. El runbook read-only no expuso manifest; queda `NOT_VERIFIED_BY_READONLY_RUNBOOK`.

**Hallazgo de catálogo.** Consulté solo el catálogo API, sin SQL directo ni lectura de filas. `ROLE_DESCRIPTION`, HTTP 200 y Foundry=0: el rol exacto `User` aparece en `TPREFACCIONES` con descripción `Rol para uso del publico de la aplicación`; no aparece en `ELFARO`, `HINEBA`, `HINEBAAPP`, `REVANNCHA` ni `TURNNO`. El JSON adjunto conserva solo conteos/descripciones de catálogo, no cuerpos raw, usuarios, IDs, correos, tokens ni credenciales.

**Propuesta mínima; no ejecutada.** Si el PO aprueba el dato de prueba requerido, añadir una sola fila de rol con aplicación `ELFARO`, nombre exacto `User` y descripción exacta `Rol User sintético para validación SPEC006 en ELFARO` (distinta a la ya existente en TPREFACCIONES). Caso16 sin aplicación debe pedir aclaración de aplicación o distinguir los resultados por aplicación/descripción, sin elegir arbitrariamente. Caso17, con `EL FARO` y `ELFARO`, debe devolver únicamente esa descripción bajo filtro ELFARO, preservarlo y mantener Foundry=0. Reversión: retirar solo la fila recién creada identificada por ApplicationId + nombre y descripción exactos, únicamente si no tiene referencias UserRoles/RoleScreens; si hay colisión o referencias, detenerse y no borrar/modificar.

**Gate concreto antes de cualquier escritura/confirmación de DB.** API/Angular están encaminados a DEV, pero no se verificó de forma independiente la conexión API→base efectiva. El preflight SDD requiere confirmar `DB_NAME()`=`MarVirtualDb_Dev` y `USER_NAME()` con el login `marvirtual_dev` hacia `127.0.0.1,11433`. En este entorno no hay módulo/cmdlet SecretManagement (`Get-Secret` ausente) ni `SQLCMDPASSWORD`; no se ejecutó SQL. El listener del túnel por sí solo no demuestra destino ni identidad. Acción para PO: habilitar el lector autorizado ya aprobado de la credencial del preflight o devolver desde su canal seguro el resultado saneado de ese preflight (solo DB_NAME/USER_NAME y status), sin compartir contraseña/token en chat. Hasta entonces no escribir y no afirmar que el endpoint usa la DB esperada.

Evidencia saneada: `evidence/DEV-T075-existing-DEV-role-user-readonly-20261207.json`, SHA-256 `3D74AB19221C2B23D0C6525C6E02091AC9E297CD31E4251C82EBDBBC2C3D5CB7`. Sin escrituras: roles/apps creados=0, permisos cambiados=0, SQL ejecutado=0, configuración cambiada=false y despliegue=false.


## SPEC006 · T075 · intento read-only de configuración efectiva del contenedor · 2026-12-07 · America/Mexico_City

Intenté acreditar el host/base/principal efectivos desde el contenedor Mantarraya DEV, sin imprimir ni solicitar variables sensibles. El CLI `docker` no está instalado/disponible en esta sesión Windows (`Get-Command docker` no encuentra el ejecutable). Inspeccioné el wrapper autorizado `C:\Users\vlady\Mantarraya-Dev-Acceso\mantarraya-dev-ssh.sh`: la llave solo permite `status`, `pull`, `stage` y `deploy`; no ofrece `inspect`/`exec` ni lectura de entorno del contenedor. El comando `pull` empaqueta código y excluye `.env*` y `appsettings*.json`, así que no expone configuración efectiva.

Resultado: host, base y principal efectivos del runtime **no verificados**. La configuración fuente puede describir el destino esperado, pero no prueba qué variables recibió el contenedor; Swagger y respuestas de catálogo tampoco bastan. Sigue faltando el preflight SQL autenticado de solo lectura exigido por WORKFLOW: `DB_NAME()`=`MarVirtualDb_Dev` y `USER_NAME()` bajo `marvirtual_dev` hacia `127.0.0.1,11433`. No se ejecutó SQL ni se accedió a secretos. Acción mínima: usar el canal de secretos autorizado para ejecutar ese preflight y devolver solo host lógico/DB/principal/status, o pedir al operador DEV ejecutar el comando de preflight aprobado y compartir esos campos saneados. No ampliar wrapper/permisos ni imprimir conexión.

JSON actualizado: `evidence/DEV-T075-existing-DEV-role-user-readonly-20261207.json`, SHA-256 `799DBFD10B0052F81EFCA252C3B05E89E0C5CC73DE77670F9B0054C57A2B9F61`. Este intento no cambia la propuesta de dato sintético ni autoriza escrituras.


## SPEC006 · T075 · auditoría de ruta autorizada para añadir solo `ELFARO/User` · 2026-12-07 · America/Mexico_City

El último catálogo API read-only ya registrado (JSON SHA-256 `799DBFD10B0052F81EFCA252C3B05E89E0C5CC73DE77670F9B0054C57A2B9F61`) indica que el rol exacto `User` falta en ELFARO. Tomé como vigente la orden nueva del PO para añadir, si falta, únicamente `ELFARO` / `User` / `Rol User sintético para validación SPEC006 en ELFARO`, sin asignaciones ni cambios de permisos. No repetí preflight ni consulta API.

**No encontré una ruta autorizada segura de escritura de una sola fila.** El fixture aprobado `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql` (SHA-256 `ABBC3F1E6F76F64FC8A61A14A078B7DCFB5F9C4D607414A54F215840E445D35E`) opera un manifiesto más amplio: aplicaciones/usuarios sintéticos, membresías, seis roles ADMIN, UserRoles, RoleScreens y registro de dispositivo, y sus conteos/Reset abarcan esas entidades. Ejecutarlo solo para crear este rol podría tocar datos fuera de la orden. No lo ejecuté ni lo modifiqué. La API revisada no ofrece endpoint normal de creación de roles; el flujo Auth/register crea cuenta y asigna rol, que también excede la autorización.

Resultado `BLOCKED_BEFORE_WRITE`: SQL/fixture ejecutados=0, roles creados=0, asignaciones=0, permisos cambiados=0, configuración/despliegue sin cambios. Para continuar se requiere que Coordinator/PO autorice una operación idempotente y transaccional estrictamente role-only dentro del canal aprobado, o identifique un endpoint existente que cree el rol sin asignarlo. La propuesta/expected/reversión del rol están en la sección T075 previa; no se ejecutará DML directo ni se invocará el fixture amplio.

Evidencia saneada de auditoría: `evidence/DEV-T075-role-only-write-route-audit-20261207.json`, SHA-256 `2DB075662680C806C23F4C61CBABA47E4CF962E95536785C536C32DC10EA19EE`.

## SPEC006 · Chat68 caso18 · lista APPLICATION_USER termina sin aclaración si la aplicación está filtrada · 2026-12-07 · America/Mexico_City

**Causa confirmada.** `RagMarVirtualPresentation.ProjectAnswerWithUserEmailMap`, rama `ListEntityOnly`, construía la sugerencia genérica «¿De cuál quieres consultar usuarios?» para todo `APPLICATION_USER/LEFT_TO_RIGHT`, aunque `ApplicationQuery` ya estuviera identificado y el catálogo hubiera devuelto el listado. `PresentationText` anexaba esa sugerencia al mensaje final. No era necesario cambiar el parser ni los resultados del listado.

**Cambio mínimo:** la proyección omite esa sugerencia solo para `APPLICATION_USER/LEFT_TO_RIGHT` con `ApplicationQuery` no vacío. Si falta aplicación, mantiene la aclaración. Las otras relaciones y sus sugerencias no cambian. Regresión sintética positiva comprueba que un listado con HINEBA conserva título/ítems y termina sin la pregunta; regresión negativa comprueba que sin ApplicationQuery se conserva la aclaración. No se guardaron filas/correos reales ni se repitió la consulta amplia de DEV.

**Validación local sintética:** prueba focal `PASS 1/1`; filtro SPEC006 `PASS 81/81`; filtro SPEC005 `PASS 34/34`; build API `PASS`, 0 errores, 6 advertencias existentes NU1902/NU1903 de ImageSharp. Sin consulta al runtime compartido, SQL/SP o Foundry durante la validación local inicial. La preparación/despliegue se documenta en la sección posterior de este reporte; el smoke normal y el QA independiente continúan pendientes.

Código fuente `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualPresentation.cs` SHA-256 `11CC955C6A6DE41FC9D0F969C3BB3E0DD21F8C803FAC72D50EE1332C01F6525C`; regresión `Mantarraya.Auth.Api.Tests/RagMarVirtualExplorerTests.cs` SHA-256 `BAC461EB1823BEE81D2D2CF6FE6F9045E6E85F93E1BC79EC17E62E58EFE39DF7`. El archivo fuente antes de editar coincidía byte a byte con el activo descargado de DEV (fix44); la identidad activa previa sigue fix44, no es candidata del cambio. Diff saneado `evidence/DEV-Chat68-case18-followup-fix-diff-20261207.patch` SHA-256 `92B8D836CAB9F1101FA706CC9226102A1911FE089F05A5212E60EC10CF9A3DBE`. Evidencia JSON `evidence/DEV-Chat68-case18-final-followup-20261207.json` SHA-256 `52A9821CCC5375A3D7B4647E2DF1306A33FFA0E5FEA180C88EB92F34FC6A1463`.


## SPEC006 · Chat68 caso18 · despliegue DEV y bloqueo del smoke API · 2026-12-07 · America/Mexico_City

La corrección local del caso18 quedó desplegada solo en `mantarraya-dev`. La candidata preparada/enviada es `evidence/SPEC006-case18-fix-candidate-v3.tar.gz`, SHA-256 `AFCB3ADD37B6AED3EA911743B37B9F20CF820585A2DBB3BFEFB076F5CD47FE89`, tag `mantarraya-dev:rel-afcb3add37b6aed3ea911743b37b9f20cf820585a2dbb3bfefb076f5cd47fe89`, manifest `sha256:f826cff618d8e133097cb6e706fc1a7f5d30ea54e387e62690dd350f3e4f2cc4`. El runbook `Estado` confirma Swagger disponible. `Traer` posterior al despliegue produjo el archivo `evidence/DEV-Chat68-case18-active-pull-20261207.tar.gz` SHA-256 `2EA452FF5B7DE5CACF7A294D432E1865976FD2B43FAB790DA99F47367D205BE7`; los 126 archivos descargados coinciden exactamente con el staging enviado (0 cambios, adiciones o faltantes). No se modificó el working tree de `API_dev` durante la comprobación.

El smoke normal API aún no se ejecutó: antes de enviar una consulta autenticada comprobé que el contexto no tiene variables de autenticación QA y que el módulo `Microsoft.PowerShell.SecretManagement` no está disponible. No se envió POST anónimo como sustituto; consultas ejecutadas=0, incluida la consulta amplia. Swagger/Estado acredita disponibilidad, no el comportamiento funcional. La acción necesaria es habilitar en el contexto de Developer el lector autorizado del vault QA existente sin mostrar el valor secreto, o hacer que un operador autorizado ejecute el smoke y devuelva solo flags saneados: HTTP, intent/dirección/filtro, presencia de la pregunta final y llamadas Foundry. La positiva debe usar exclusivamente datos sintéticos existentes de App A; la negativa comprueba que sin aplicación se conserva la aclaración. No guardar cuerpos ni PII.

La prueba focal sintética local, las suites SPEC006 81/81, SPEC005 34/34 y build previa permanecen acreditadas en los registros anteriores. Diff fuente SHA-256 `92B8D836CAB9F1101FA706CC9226102A1911FE089F05A5212E60EC10CF9A3DBE`; JSON de estado/desbloqueo `evidence/DEV-Chat68-case18-fix-active-and-smoke-gate-20261207.json` SHA-256 `CC9F7E002AA945AF4CD620DEC3155F15F2FCE98487599CEBEA2A68BFF5D5F506`. No hubo cambio de SQL/SP, datos/fixture, Foundry, permisos, UI o producción. El paquete provisional con perfiles de publish no fue enviado; permanece local porque la eliminación intentada fue rechazada antes de ejecutarse y no se probará otra ruta de borrado. Se empacó y envió únicamente el staging limpio v3 sin esos perfiles.

| Siguiente paso | Responsable | Estado | Evidencia |
|---|---|---|---|
| Ejecutar smoke funcional normal de caso18 | Developer | BLOCKED antes de solicitud por ausencia del lector de credencial QA autorizado en este contexto | JSON citado arriba; habilitar el lector existente sin revelar secretos o devolver salida saneada del operador autorizado. Después, no declarar QA: handoff independiente a Tester queda sujeto al smoke PASS. |


## SPEC006 · Chat68 caso24 · fix24 desplegada en DEV, smoke bloqueado por auth · 2026-12-07 · America/Mexico_City

**Causa y cambio.** Las dos frases resuelven como `SCREEN_ROLE/LEFT_TO_RIGHT` con `ApplicationQuery=HINEBA`; el resolver enviaba el token de pantalla original con tilde al parámetro `SubjectQuery`, pero el catálogo identifica el código `ConsultaCatalogo`. Se agregó plegado genérico de diacríticos solo para tokens identificadores de pantalla; no se toca filtro de aplicación ni nombres multi-palabra. No se cambian roles/permisos, SQL/SP, datos/fixture, Foundry, UI o producción.

**Regresión y build.** Las variantes exactas con/sin tilde retienen HINEBA y arrojan en memoria, contra filas sintéticas, el conjunto exacto `{HINADMIN,HINVENTAS}`; la fila de otra aplicación se excluye. Resolver determinista y validación en memoria, Foundry=0. Focal `PASS 1/1`, SPEC006 `82/82`, SPEC005 `34/34`, SPEC004 `7/7`; build `0 errores` (se conservan avisos conocidos NU1902/NU1903 y warnings preexistentes de nulabilidad/obsolescencia).

**Candidata y activación.** La fix18 vigente fue descargada y comparada antes de preparar: staging base 126/126 coincidía con el pull. El nuevo staging añade exactamente dos archivos al runtime sobre esa base (cero rutas prohibidas), conservando el fix18 activo. Paquete `evidence/SPEC006-case24-fix24-candidate.tar.gz`, SHA-256 `439295A52AEF7341DB11058A615449FF92AEF75A001CD6C422E86385137F4524`; tag `mantarraya-dev:rel-439295a52aef7341db11058a615449ff92aef75a001cd6c422e86385137f4524`. `Preparar` PASS sin cambiar API activa; manifest list preparado `sha256:0c0a8c3086098daf8bd953893086f29e9bed1e4c223fb37565fd807b92e75354`. `Enviar` al único destino autorizado `mantarraya-dev` reportó `Despliegue DEV validado por Swagger`; tag activo conserva el mismo paquete y manifest list observado después `sha256:2d4b86755cb56b04f8746e4d836eb71a5bf79b04e2c988fc7844fb8c69714eb2`. `Estado` Swagger PASS. El runbook conserva la imagen previa; no se activó rollback. Las guardas locales de captura de PowerShell detectaron `LASTEXITCODE` nulo tras el mensaje de éxito de Preparar y no capturaron el stream Host del mensaje de éxito de Enviar; ambos mensajes efectivos fueron observados y `Estado`/`Traer` posteriores confirmaron el resultado, sin repetir el envío. `Traer` posterior SHA-256 `FB50B3819760D731DD36C85621D4FBD4FA94391B3332AC6D138638B450F3FF3D`; 126/126 archivos activos coinciden con staging, cero diferencias. No hay Git en `D:\Proyectos\API_dev` (`NO_DISPONIBLE`).

**Smoke/QA.** Smoke API autenticado del caso24 no se ha ejecutado. El contexto Developer carece del lector QA autenticado aprobado y no tiene instalado `Microsoft.PowerShell.SecretManagement`. Requests caso24=0; no se envió POST anónimo, no se hizo consulta amplia ni se usó perfil personal. Tester queda en espera. Acción requerida: habilitar el lector autorizado del vault QA en el contexto Developer sin revelar el secreto; luego correr smoke focal de ambas formulaciones y solo con PASS habilitar Tester.

Hashes de fuentes: `RagChatCatalogLanguage.cs` ADAB655F879FBA72F226F558E674761E4F2EE0EA7BDB16C1E16A9A54594D6B92; `RagMarVirtualController.cs` 5526693753F76A39F6B4FD8DCD8BF3D04C624EBFAE2E9CA18E0DFCB82E62B58C; `Spec006Q023RelationTests.cs` 02A9E05163166B86238D56EB76913E7E03D8DD7663A4D86BB098A9614492E847; `RagMarVirtualExplorerTests.cs` 2DF56B9999A3190062CB994AE89EF8F0E943C2112D6F292B2F1918AC75032990. Diff summary `evidence/DEV-Chat68-case24-diff-summary-20261207.md`, SHA-256 `AD9756B8CF7E9FC98E322B9E24D2510962190F24226D6C44CCE67EF4CAAD4F52`. JSON saneado `evidence/DEV-Chat68-case24-accent-equivalence-20261207.json`, SHA-256 C3C09AD6CC146D9DEE63856E26E0BE7E3C8A91D8448711C736E3ADEC0669A804.

| Siguiente paso | Responsable | Estado | Evidencia |
|---|---|---|---|
| Smoke API autenticado de las dos formulaciones | Developer | BLOCKED_AUTH; candidata activa y fuente verificadas, 0 consultas | Habilitar lector vault QA autorizado sin revelar credencial. Devolver únicamente HTTP, intent/dirección, filtro HINEBA, set sintético, y Foundry=0. Después handoff QA Tester. |


## SPEC006 · Chat68 caso32 · normalización del detalle DEVICE · 2026-12-07 · America/Mexico_City

**Causa confirmada por inspección del flujo.** La proyección `ProjectItems` agregaba `RagExplorerRow.Detail` de DEVICE directamente al texto visible. En la muestra sintética con la forma observada `VersiÃ³n`, el reparador de texto completo no funcionaba porque el detalle incluye puntuación Latin-1 válida (`·`) que no constituye UTF-8 por sí sola; el decoder estricto rechazaba el campo completo. La serialización JSON conserva el texto que recibe y no era la capa causante.

**Corrección focal.** `NormalizeDeviceDetailEncoding` convierte secuencias UTF-8 mal interpretadas como Latin-1 únicamente cuando aparecen en el campo `Detail` de elementos `Dispositivo`. Reconoce pares `Ã`/`Â` y el byte siguiente, reemplaza solo pares que decodifican como UTF-8 válido y repite hasta tres capas si persiste la firma de mojibake. Esto conserva el texto circundante, deja `Versión` UTF-8 correcto igual y es idempotente. No modifica nombres, códigos, referencias estructuradas, otras entidades ni el texto restante del `answer`.

**Regresión sintética y validación local.** La prueba construye `RagExplorerRow`/`RagChatResponse` sintéticos y verifica detalle con `VersiÃ³n` → `Versión`, sufijo/prefijo preservados, UTF-8 válido sin cambios, segunda normalización idempotente y round-trip JSON del `Answer`. Resultado: focal `PASS 1/1`; SPEC006 `PASS 83/83`; SPEC005 `PASS 34/34`; SPEC004 `PASS 7/7`; build API `PASS`, cero errores y seis advertencias NU1902/NU1903 de ImageSharp. La corrida amplia combinada del harness tuvo 16 fallos de rutas de artefactos faltantes en pruebas ajenas (entre ellos `D:\Proyectos\specs\027-catalogo-multiempresa\sql\001_catalog_application_scope.sql` y `D:\Proyectos\specs\008-baja-logica-producto\sql\030_catalog_active_search_filter.sql`); las tres suites focales anteriores pasaron. No se consultó `DeviceRegistrations`, no se repitió consulta global ni se usaron datos reales.

**Runtime y gates al cerrar la validación local.** En ese momento no se había preparado ni desplegado el paquete; la candidata activa en DEV era la fix24 del caso24 (`439295A52AEF7341DB11058A615449FF92AEF75A001CD6C422E86385137F4524`; manifest activo observado en el reporte previo `sha256:2d4b86755cb56b04f8746e4d836eb71a5bf79b04e2c988fc7844fb8c69714eb2`). No se ejecutó smoke del caso32 porque el contexto no cuenta con lector autorizado del vault QA; no se envió POST anónimo ni se usó perfil personal. El estado del despliegue autorizado posterior queda registrado en la actualización al final. El caso32 aún no tiene dictamen QA.

Fuente `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualPresentation.cs` SHA-256 `59E5624BE071D9AF9364C18409B8D7C1CB29649DC12DDBFCCD1F06B47DF045B3`; regresión `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Spec006SelectablePresentationTests.cs` SHA-256 `8603BDDDE312AA84BAC829DF1929AEABFE4E417293682DF3DD8B245FEDC28131`. Evidencia JSON `evidence/DEV-Chat68-case32-device-detail-encoding-20261207.json` SHA-256 `7B7FEFDEEEA215C60B3FAAC8E9D19C680977E2FA43CC0F4D7395372F95B3C9C1`. API_dev no expone un repositorio Git verificable (`NO_DISPONIBLE`).

**Comandos reproducibles.** `dotnet run --project Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -- --filter "device presentation repairs mojibake version text"` → PASS 1/1; el mismo proyecto con `--no-build -- --filter SPEC006` → PASS 83/83, `--filter SPEC005` → PASS 34/34 y `--filter SPEC004` → PASS 7/7; `dotnet build Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj --no-restore` → PASS, 0 errores y 6 advertencias de ImageSharp. La corrida combinada sin filtro registró 16 fallas por dependencias de artefactos SPEC ausentes en `D:\Proyectos\specs\027...` y `D:\Proyectos\specs\008...`; no falló ninguno de los filtros focales anteriores. El diff modificó únicamente estos dos archivos fuente; el reporte y el JSON agregan la evidencia de Development.

**Gate para paquete/QA al terminar la validación local.** `READY_FOR_QA=NO`. No se hizo preflight de autenticación ni smoke API caso32 porque este contexto Developer no puede leer la credencial QA autorizada: no hay lector de vault QA habilitado y `Microsoft.PowerShell.SecretManagement` no está instalado. La acción requerida es que el operador/administrador autorizado habilite en este contexto el lector existente sin revelar el secreto, o que ejecute el smoke normal autenticado y devuelva flags saneados (HTTP, `USER_DEVICE`, lista sintética, presencia del texto corregido y llamadas a Foundry). En ese punto la candidata activa todavía era fix24; el estado de despliegue posterior se registra enseguida.

### Actualización posterior: candidata autorizada desplegada en Mantarraya DEV

El PO autorizó y ejecutó `Preparar`/`Enviar` para la corrección del caso32. Paquete SHA-256 `A46CFC1D2B9AD5134EC55120278AB77381743BB9EC5623613E2EAD25018CCB80`; manifest list de la salida de `Preparar`: `d453b92928062b98f0492f43f5169b2a043aa2947c76278e25d4d67c79020a8`. `Enviar` creó el mismo tag y reportó Swagger validado; `Estado` posterior confirmó que Swagger responde. `Traer` descargó el archivo activo y `RagMarVirtualPresentation.cs` coincide con la fuente corregida, SHA-256 `59E5624BE071D9AF9364C18409B8D7C1CB29649DC12DDBFCCD1F06B47DF045B3`. Durante el reinicio se observó `curl: (52) Empty reply`; la verificación posterior de `Estado`/Swagger y `Traer` tuvo éxito. No se vuelve a afirmar fix24 como runtime activo.

Este despliegue acredita identidad de la fuente y disponibilidad de Swagger, pero no acredita comportamiento funcional: no se ejecutó smoke autenticado de caso32 ni se declara PASS de QA. `READY_FOR_QA=NO` hasta que se habilite el lector autorizado del vault QA en el contexto Developer, sin revelar el secreto, o el operador autorizado devuelva flags saneados de una consulta sintética normal (HTTP, intent, contenido corregido, respuesta JSON/render y llamadas a Foundry). Tester debe hacer luego su validación independiente.


## SPEC006 · Chat68 caso52 · aclaración de límite DEVICE→USER · 2026-12-07 · America/Mexico_City

**Hallazgo y causa.** El PO reportó que «¿A qué usuario corresponde este registro de dispositivo?» recibe una pregunta sobre plataforma o versión, en lugar del límite aprobado Q023-24. La gramática determinista ya interceptaba variantes sin demostrativo, pero su regex no admitía `este`; por eso el texto caía al resolver heredado. No ejecuté la consulta, SQL ni Foundry. Comparé el parser local con el parser contenido en el pull de la candidata A46: coincidían antes del cambio (SHA base `ADAB655F879FBA72F226F558E674761E4F2EE0EA7BDB16C1E16A9A54594D6B92`).

**Corrección y regresión.** La intercepción ahora acepta `el/la/este/esta/ese/esa` antes de `registro de dispositivo` y devuelve el mensaje local Q023-24: «Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo. Puedo mostrarte los registros de un usuario específico.» Agregué la frase exacta del PO a `LimitsAndClarifications`; el test verifica `ParseRelation` y `ResolveDeterministicIntent`, para impedir que un resolver anterior vuelva a pedir plataforma/versión.

**Validación local.** Focal `PASS 1/1`; suite SPEC006 `PASS 83/83`; SPEC005 `PASS 34/34`; build API `PASS`, 0 errores y 6 advertencias (NU1902/NU1903 de ImageSharp). La respuesta resultante es determinista/local; las pruebas no llaman SQL ni Foundry. Evidencia JSON `evidence/DEV-Chat68-case52-device-limit-20261207.json` SHA-256 `2949E00544116BC2EF416DE5BAFDE9E1A51055DD9180FEC7308777119C2E8E6B`. Fuente parser SHA-256 `46380BE86135C63159BF52917B9AE1444CB9756A91A2A60D2801E6F151397D04`; regresión `Spec006Q023RelationTests.cs` SHA-256 `BB692AB1E40314C54AE4BBAFDCEE0C6905E75F46CC5E957ACE963ED57738C4DD`.

**Destino y límites.** La corrección permanece local; no se empaquetó ni desplegó y no hay smoke DEV autenticado ni QA Tester. La referencia DEVICE seleccionable sigue sin confirmarse; caso52 no tiene PASS y los casos52/60 no se reabren ni ejecutan sin esa precondición. `READY_FOR_QA=NO`.
## SPEC006 · Chat68 caso52 · fix de límite DEVICE→USER desplegado en DEV · 2026-12-07 · America/Mexico_City

**Candidata y preparación.** Partí del snapshot activo de Mantarraya DEV descargado antes del cambio (tar SHA-256 `A413800C30BE6160A0287E89831F982948C518C668541312DF1F77089BB23D49`). Comparé `Mantarraya.Auth.Api`, `Utilerias` y `Hineba.AlphaInventory`; el staging se derivó de ese snapshot y cambió únicamente `RagChatCatalogLanguage.cs` (126 archivos comparados, una diferencia intencional). Paquete `D:/Proyectos/API_dev/artifacts/SPEC006-case52-device-limit-20261207-112252.tar.gz`, SHA-256 `A2A72474DBAED7EEF801743CC047B1845E578598A43D3D93C89467D464096995`. `Preparar` compiló la imagen y registró el tag `mantarraya-dev:rel-a2a72474dbaed7eef801743cc047b1845e578598a43d3d93c89467d464096995`.

**Envío y verificación.** Antes de `Enviar` se recalculó y confirmó el mismo SHA del paquete. El runbook reportó despliegue y Swagger validado; `Estado` posterior confirmó que Swagger responde. Durante el reinicio hubo `curl: (52) Empty reply from server`; la verificación posterior pasó y no se activó rollback. Descargué el source activo después del envío: 126/126 archivos del paquete coinciden, con cero diferencias; el parser activo tiene SHA-256 `46380BE86135C63159BF52917B9AE1444CB9756A91A2A60D2801E6F151397D04`.

**Límites QA.** El despliegue y la identidad del código están verificados; no se ejecutó smoke funcional autenticado ni QA independiente. Tampoco se consultaron SQL o Foundry. Tester debe validar la respuesta local Q023-24 en Angular conforme al preflight; la referencia DEVICE sintética seleccionable sigue sin confirmarse. `READY_FOR_QA=NO`; el caso52 no se marca PASS.

Evidencia saneada `evidence/DEV-Chat68-case52-device-limit-deploy-20261207.json`, SHA-256 `DCA7C8022CA49287CC8A38B6A136D4164906749F2151902C335C9CA4D5709C74`. Snapshot previo: `evidence/snapshots/DEV_REPORT-before-case52-deploy-20261207.md`.
## SPEC006 · Chat68 caso62 · seguimiento de APPLICATION_SCREEN · 2026-12-07 · America/Mexico_City

**Reproducción y causa.** En una conversación de Faro DEV, el primer turno ¿Qué pantallas tiene la aplicación? pidió la aplicación. El seguimiento HINEBA. provocó otra aclaración de relación en vez de completar la consulta. El snapshot de API activo descargado antes del cambio coincide con el código de D:\Proyectos\API_dev (RagMarVirtualController.cs SHA-256 5526693753F76A39F6B4FD8D8BF3D04C624EBFAE2E9CA18E0DFCB82E62B58C; snapshot tar SHA-256 B71647C8136DC8E7C4FED7272CEC071D77EBD5F66137186B9E1B8278FFFB5BA4). La causa fue que el parser guardaba APPLICATION_SCREEN/LEFT_TO_RIGHT como aclaración, pero dejaba ListEntityOnly=false; TryFollowUp por diseño solo interpreta el token de aplicación cuando el contexto indica que espera ese filtro.

**Cambio y regresión.** La aclaración ahora activa ese estado únicamente para APPLICATION_SCREEN/LEFT_TO_RIGHT con aplicación fuente faltante. La regresión comprueba los dos turnos: primera pregunta conserva relación/estado pendiente y HINEBA. resuelve a APPLICATION_SCREEN/LEFT_TO_RIGHT, filtro HINEBA, sin una aclaración adicional. Fuente RagChatCatalogLanguage.cs SHA-256 $(System.Collections.Specialized.OrderedDictionary.fuenteSha); regresión RagMarVirtualExplorerTests.cs SHA-256 $(System.Collections.Specialized.OrderedDictionary.regresionSha).

**Verificación y límites.** dotnet run --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore -- --filter case62 → PASS 1/1. La compilación emitió advertencias preexistentes de paquetes ImageSharp y nullable; no se observó error de compilación. No ejecuté SQL ni Foundry. El cambio permanece local, sin paquete ni despliegue; la reproducción visual fue antes de la corrección. Falta smoke autenticado de la candidata desplegada y retest independiente de Tester en una sola conversación: primero «¿Qué pantallas tiene la aplicación?» y luego «HINEBA.», esperando únicamente el listado filtrado de pantallas de HINEBA, sin segunda aclaración. QA y caso62 siguen abiertos.

Evidencia focal: vidence/DEV-Chat68-case62-followup-fix-local-20261207.json, SHA-256 $eh.


## SPEC006 · Chat68 caso62 · despliegue fix focal y smoke visual Development · 2026-12-07 · America/Mexico_City

**Candidata y preflight.** Paquete derivado del snapshot recién traído de Mac (tar predeploy SHA-256 E3B6E730474DC2F30C939E71B3A739AED5A1E9361B4D9E8E291B4523B774697A). Utilerias y Hineba.AlphaInventory coincidieron 6/6 y 2/2 archivos respectivamente; en el componente API la única diferencia fuente intencional fue Services/RagChatCatalogLanguage.cs. Staging validado: D:/Proyectos/API_dev/staging/SPEC006-case62-20261207-114903. dotnet build -c Release --no-restore: 0 errores; 58 advertencias de compilación y advisories preexistentes. Regresión dotnet run --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -c Release --no-restore -- --filter case62: PASS 1/1.

**Preparación/envío.** Paquete D:/Proyectos/API_dev/artifacts/SPEC006-case62-20261207-114903.tar.gz, SHA-256 $actual. Preparar creó mantarraya-dev:rel-036f50bfa0d0598dbd4eb7e8b5b4d59f1bf77227661d2f052951b69063a4ec6d, manifest de preparación sha256:b91844eab32a87088713a39eacc3ff936e387078cae7e02c90904e5fb09d8e91. El SHA se recalculó inmediatamente antes de Enviar y coincidió. El runbook envió a Mantarraya DEV y reportó Swagger validado; durante reinicio observó curl: (52) Empty reply, que dejó código shell no cero. No se hizo rollback porque la verificación del runbook, Estado posterior y pull postdeploy fueron correctos. Estado: Swagger responde. El pull postdeploy tar SHA-256 1AF1B71B32F2F97C9CBDDE2B46C8DB90F1E20D4230FAFB0CA8173CBFD03BE841; los 118/118 archivos de Mantarraya.Auth.Api coinciden con staging, y el parser activo coincide con la fuente SHA-256 8B4F1CDE3582B72921EE713A7F028770488A2845F6FB5B10CE9F7131BE85232F. Manifest de la salida Enviar: sha256:88433f039afa86ed36607bad1deec3e1bf87eb96403bfaef5087ceddb68c90e4.

**Smoke visual Development.** En Faro Angular DEV, en una conversación y en orden: ¿Qué pantallas tiene la aplicación? → «¿Qué aplicación quieres consultar?»; luego HINEBA. → Pantallas por aplicación, HINEBA, ConsultaCatalogo, Familias, Marcas, SPEC006CHAT68QA Screen HINEBA. No apareció otra aclaración. Observación visual Development, no dictamen independiente de Tester; HTTP/Foundry no se midieron en este smoke. No se ejecutó SQL.

**Handoff QA.** La regresión local y el smoke visual no sustituyen al retest independiente. Tester debe repetir únicamente esos dos turnos en una conversación y dictaminar caso62 contra el paquete SHA $actual, verificando listado exclusivo de HINEBA y ausencia de nueva aclaración. No se reabre caso03 ni se amplía la matriz.

Evidencia de deploy/smoke Development: vidence/DEV-Chat68-case62-deploy-smoke-20261207.json, SHA-256 $eh.

## SPEC006 · diagnóstico estático de búsqueda de usuario por nombre · 2026-12-07 · America/Mexico_City

**Resultado.** La causa reproducible en la gramática fuente es que la búsqueda determinista de USER por nombre (`TryResolveNamedUserQuestion` → `NormalizeNamedUserLookup`) solo extrae sujetos para verbos `busca/buscar`, `encuentra/encuéntrame` y `localiza`. No procesa «trae/tráeme/traime el usuario de <nombre>». `traime` figura en `ListingVerbs`, pero ese parser relacional exige dos entidades; con una sola entidad USER no construye una relación APPLICATION_USER filtrada por el nombre. Las grafías `ussuario/ususario` tampoco son aliases; solo constan `usuario/cuenta`.

Al no producirse una intención determinista para esas formas, el flujo puede caer en el clasificador o en una respuesta de otro runtime. La frase visible «Consulta interpretada para validación en el catálogo» no aparece en los fuentes API/Angular inspeccionados, por lo que no atribuyo ese mensaje a una capa concreta. Las transcripciones no incluyen status/headers ni SHA de runtime; no puedo vincularlas a un paquete desplegado. La captura SQL aportada no acredita el flujo HTTP, el filtro, la desambiguación ni la pertenencia a aplicaciones; no copié las filas ni sus datos identificables.

**Fuentes.** `RagMarVirtualController.cs` SHA-256 `5526693753F76A39F6B4FD8DCD8BF3D04C624EBFAE2E9CA18E0DFCB82E62B58C` (búsqueda, líneas 831–842 y normalizador 867–880). `RagChatCatalogLanguage.cs` SHA-256 `8B4F1CDE3582B72921EE713A7F028770488A2845F6FB5B10CE9F7131BE85232F` (verbos/aliases 21–31 y parser relacional 67–79, 141–145). Evidencia saneada: `evidence/DEV-Chat68-user-name-lookup-diagnostic-20261207.json`, SHA-256 `77DA47E0F9B51FC4D4D9B2291487CB83251B708A4FE4CAB50B602EAF52F4C457`.

**Límites.** Solo inspección estática. No cambié código/configuración, no ejecuté tests/build ni envié consultas HTTP/SQL/Foundry. El paquete activo no queda identificado por los transcript.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Fijar el comportamiento esperado | Coordinator | Pendiente antes de una corrección | Determinar si se soportan las formas «tráeme/traime el usuario de <nombre>» y si se toleran los errores `ussuario/ususario`; definir respuesta ante homónimos. |
| Implementar y probar solo gramática aprobada | Developer | No iniciado; diagnóstico únicamente | Tras registrar el criterio como tarea autorizada, agregar regresiones sintéticas para lookup exacto, nombre parcial/ambiguo y filtros; no consultar usuarios reales. |
| Retest independiente | Tester | Bloqueado hasta candidata DEV correlacionada | Ejecutar solo los casos aprobados sobre paquete identificado, con evidencia por SHA, contenido y métricas permitidas. |

