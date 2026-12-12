# Reporte Development — SPEC 006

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
