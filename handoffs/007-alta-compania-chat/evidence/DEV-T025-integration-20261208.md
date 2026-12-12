# SPEC007 — proveedor Angular DEV de observabilidad y pérdida única

Fecha: 2026-12-08, America/Mexico_City. Responsable: Developer frontend. Propuesta revisada: `DEV-T025-integration-proposal-20261208.md`, SHA `EA7654EB91BF60227362E3D9F61C7B399D18E44487902449CB8B0B4C154CDB10`; GO de Coordinator recibido en el mismo chat antes de implementar.

## Entrega técnica

Se incorpora la ruta lazy DEV `/spec007-integration` al archivo de rutas normal, con el **mismo `faroAccessGuard`**. El wrapper contiene el `AccessAdminPage` real, un panel de pruebas y proveedores de scope: `AccessAdminChatService` real local, `IntegrationProbe` y HttpClient con el interceptor QA seguido de `withRequestsMadeViaParent()`. Entrega final **R4 congelada**; cambios adicionales requieren necesidad material o despacho de Coordinator.

La solicitud atraviesa después el HttpHandler raíz, incluido el `authTokenInterceptor` normal una vez. AuthSessionService, login, configuración raíz, servicio HTTP de producto, flujo, componente, estilos, proxy, API y SQL permanecen intactos. La ruta normal conserva el servicio raíz sin observador. Una guarda adicional niega el instrumento si producción o si el host no es localhost/127.0.0.1. El wrapper reinicia/desarma la preparación al entrar y al salir; respuestas tardías no recuperan el armado anterior.

Cambios: `MarVirtualWeb/src/app/app.routes.ts` y seis archivos nuevos bajo `MarVirtualWeb/src/test-harness/spec007-integration/` (rutas, página/panel, probe, interceptor y dos archivos de pruebas). `app.routes.production.ts` no importa ni define la ruta de preparación. No se cambiaron bootstrap, angular.json, servidor, permisos, identidades ni login.

## Datos observables y límites

Solo se observan POST a una allowlist exacta de rutas RAG del propio origen, sin query/fragment. Auth y destinos ajenos quedan fuera. La proyección publica método/ruta enumerada, secuencia local, HTTP real/cliente, intención permitida y `X-Faro-Agent-Calls` de **esa misma respuesta**. Header ausente o inválido se publica como null, no como cero inferido. No se conserva ningún objeto request/response/error.

El panel no copia headers de autorización, tokens, cookies, credenciales, answer, usuarios, candidatos, filas, nombres de compañía o mensajes raw de error. Para correlación one-shot compara transitoriamente IDs/revisión públicos; para contexto solicitado mantiene internamente GUIDs de conversación acotados, sin publicarlos. La traza y los mapas se limitan a 64 entradas y residen solo en memoria. No hay consola, telemetría, persistencia o exportación automática del instrumento.

Los filtros publicados son **SOLICITADOS**. Siempre se indica `effectiveFilters: NO_DISPONIBLE`, porque el contrato HTTP no publica filtros efectivos. Las preguntas se cotejan contra patrones públicos cerrados; no se copian preguntas arbitrarias ni se altera el request.

Patrones de preparación admitidos:

- Literales del PO «busca las compañias», «busca las pantallas», «busca los roles de HINEBA» y canónicas como «Muéstrame las compañías», «Muéstrame las pantallas» y «Muéstrame los roles de HINEBA».
- Pantallas de HINEBA/TURNNO, incluidas «dime las pantallas de TURNNO», «traime las pantallas de TURNNO» y sus formulaciones explícitas.
- Búsqueda de compañía exclusivamente con código reservado `S007_<32 dígitos hexadecimales>_(NEW|HIST)`, anclado de principio a fin y delimitado; no se aceptan códigos arbitrarios ni prefijos parecidos. La metadata pública se construye con ese patrón; la pregunta real no se modifica.
- Las consultas explícitas F006 de APP_A «Dame/Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A». El typo literal «busca los ususarios» y su canónica contextual solo proyectan APP_A tras una respuesta APPLICATION_USER de una consulta sintética previa en la misma conversación. La etiqueta `prior_synthetic_request` conserva que es contexto solicitado, no certificación del filtro efectivo. Cambio de consulta, error, limpieza de contexto o salida de ruta eliminan esa referencia.

La instrumentación no certifica resultado de negocio por interpretar una pregunta: el intent/header HTTP real y las comprobaciones de Tester/fixture siguen siendo necesarios.

## Procedimiento para Tester raíz, mismo IAB

1. Mantener el origen de la pestaña DEV acreditada y sustituir solo el path por `/spec007-integration` (por ejemplo `http://localhost:4200/spec007-integration`). No cambia sesión, login o permisos. El guard normal puede verificar/restaurar esa sesión; el instrumento no observa Auth. Developer no abrió la ruta ni usó la cuenta para prepararla.
2. Comprobar `#spec007-integration-controls`, `#spec007-integration-fault-state=DISARMED` y la traza saneada `#spec007-integration-trace`. Los resultados de consultas y el flujo se operan en la página Faro real situada debajo.
3. Para consultas, enviar las frases públicas bajo el fixture/oráculo acreditado. Leer cada fila de la traza para ese POST, su HTTP, intent, AgentCalls, filtro solicitado y origen de ese filtro. Comparar el resultado completo en la UI/oráculo separado; no interpretar null como Foundry0 ni NO_DISPONIBLE como filtro efectivo confirmado.
4. Para AC16, usar exclusivamente una operación sintética **nueva**, con fixture/verificación previa autorizados por Coordinator. Esperar su resumen READY vigente; la instrumentación no crea ni carga fixture, no busca datos ni abre otra operación.
5. Pulsar `#spec007-arm-loss`. Debe pasar a ARMED. Pulsar Aceptar normal una sola vez. La reserva se consume con ese POST de confirmación; el interceptor ejecuta `next(request)` una vez, sin clonar body, reintentar o emitir otra solicitud.
6. Solo tras HTTP200, COMMITTED propio, revisión/IDs correspondientes, capacidades falsas y `replayed=false`, el instrumento registra esa recepción y entrega al consumidor un error cliente0 fijo sin body/headers. El registro queda `serverHttpStatus=200`, `clientHttpStatus=0`, `phase=response_lost`, `fault.committed200Observed=true`, `fault.dropped=true`; el control pasa a DROPPED.
7. El flujo normal ejecuta Status sin modificación. Comprobar una fila Status200, éxito de Faro solo tras ese resultado y la invariancia exacta del fixture: una compañía y cero asignaciones. El instrumento no llama a HttpClient, no hace escrituras, no altera la API y no genera un segundo confirm/BEGIN por sí mismo.
8. Si la respuesta es error real, no COMMITTED, replay o identidad/revisión distintas, la respuesta original pasa íntegra y el estado es NOT_APPLIED. No presentar ese recorrido como pérdida postcommit demostrada. `#spec007-disarm-loss` permite cancelar incluso una reserva en vuelo sin deshacer una operación del servidor.
9. Al terminar, desarmar y volver a `/administracion-accesos`; el estado del instrumento se reinicia al salir. `#spec007-clear-trace` solo vacía la proyección y no limpia contexto/datos de Faro. La limpieza de datos pertenece al fixture autorizado, fuera de este proveedor.

## Verificación realizada por Developer

- `npm test -- --watch=false --include=src/test-harness/spec007-integration/*.spec.ts`: **25/25 unitarias**, 2 archivos, salida 0. Se usan HttpTestingController y canarios sintéticos; no red real. Este número no equivale a los 24 casos de aceptación de la matriz.
- Prueban cadena child→padre/auth una vez, body sin mutación, servicio real local, raíz/Auth no observados, sanitización, header faltante, códigos públicos exactos/negativos, contexto sintético propio, límites, desarmado/salida, COMMITTED/no-replay/identidad, reserva concurrente única, paso de Status/503 y recuperación mediante el flujo real con un confirm/un status.
- Una regresión adicional se reprodujo primero con fallo real de la prueba (10 PASS/1 FAIL): limpiar la traza mientras clearContext estaba en vuelo conservaba metadata contextual anterior. Se corrigió invalidando la metadata solicitada y respuestas previas al enviar clearContext, sin depender de la fila visible o de su respuesta tardía. La suite final pasó 25/25. Esto modifica únicamente el instrumento, no el contexto del servidor ni su request.
- R4 coteja la allowlist con las relaciones oficiales del resolver, incluyendo APPLICATION_ROLE y SCREEN_ROLE; una aserción focal acredita que la respuesta APPLICATION_ROLE del literal de roles se publica sin copiar su answer. Este delta solo modifica la allowlist y la prueba; no altera request, guard, interceptor o lógica del proveedor.
- Build DEV r4 y Production r4: salida 0; suite final 25/25 PASS. El artefacto DEV contiene la ruta/panel. Los **22 activos Production son byte a byte idénticos al Release r9 anterior**; no incorpora ruta, módulo, panel, marcadores de pérdida ni login DEV. Google permanece. No se repitió la suite completa de 56 ni pruebas .NET.
- Fuentes protegidas coinciden con sus SHA previos: main, app.config, angular.json, auth interceptor, environment DEV, servicio de chat, flow corregido r9, componente resumen y SCSS original importado.
- Listener normal 4200 mantiene PID18948; no se reinició. R9 estática fue detenida por orden de Coordinator mediante la sesión exacta23038; listener4221 ausente y activos/manifiestos intactos. R8/4220 también fue retirada con su sesión exacta. El cambio de rutas puede producir la recarga HMR prevista; Coordinator había acreditado checkpoint sin aceptación pendiente.
- Developer no abrió navegador ni realizó llamadas a API DEV, SQL, login o SECRET. El proveedor queda preparado técnicamente; el recorrido E-DEV y dictamen independiente corresponden a Tester raíz.

Advertencias de build conservadas: import original Inter anidado en scope ignorado, bundle inicial Production 545.79 kB frente al warning500 kB y estilos existentes login6.12 kB/admin5.54 kB frente al warning4 kB. Sin ampliar budgets ni modificar CSS.

## Evidencia y seguimiento

Manifiesto estable vigente: `DEV-T025-integration-20261208/manifest-r4.json`, SHA `F1150714F2BD66AA3753A6EA5B6D78B4C92E79DEEFB182E86C44F048BA93D55C`. Contiene hashes de las siete fuentes cambiadas/nuevas, comprobación de fuentes protegidas, inventarios completos DEV/Production, pruebas, exclusión y listeners. Conserva el enlace al manifiesto R3 SHA `6DD720FAAFF639A278C261CF204890F68B006AE2EF98A736FBD530B0A52D503A`, al manifiesto inicial SHA `423885322D32B90B5687B96DC6A834BBF103A8BFB3C64B367DADE5AE664505CD` y a `report-v001.md`/`report-v002-r3.md` como historial de preparación. Git `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; sin commit/push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar proveedor estable | Coordinator | 25 unitarias PASS, builds y exclusión acreditados | Confirmar manifiesto/fuentes y liberar recorrido de Tester |
| Ejecutar observabilidad y AC16 E-DEV | Tester raíz | Mismo IAB, sesión normal y fixture bajo su exclusividad | Verificar query/header del propio request y pérdida postcommit con invariantes |
| Resolver hallazgos acotados | Developer frontend | Disponible; sin QA funcional atribuido | Corregir únicamente defectos reproducidos dentro del scope autorizado |
| Conservar congelación R4 | Developer frontend | R9 cerrada; solo 4200 normal sigue activo | No editar ni iterar sin necesidad material o despacho; mantener evidencia |
