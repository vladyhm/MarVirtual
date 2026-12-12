# Reporte Development — SPEC 006

- **SPEC / bloque / ejecución:** 006 / B-006-001 (preparación) y avance de implementación autorizado / DEV-006-003.
- **Nivel / autor / última actualización-zona:** L3 · Development · 2026-12-02T17:17:00-06:00 · America/Mexico_City.
- **Autorización:** `PO-006-DEV-001`; desarrollo local `MarVirtualWeb/`, referencia local oficial `D:\Proyectos\API_dev` y verificaciones DEV declaradas. Excluidos T026 `Enviar`, producción, SQL, `.env.dev`/Azure, commit y push.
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
