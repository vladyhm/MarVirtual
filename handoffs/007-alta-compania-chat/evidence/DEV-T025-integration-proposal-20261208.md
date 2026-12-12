# SPEC007 — propuesta de proveedor Angular E-DEV / P-FAULT

Fecha: 2026-12-08, America/Mexico_City. Responsable: Developer frontend. Estado: propuesta para revisión de Coordinator; **sin implementación ni llamadas DEV/SQL**.

## Opción recomendada y viabilidad

Añadir una ruta explícita DEV `http://localhost:4200/spec007-integration`, protegida por el mismo `faroAccessGuard`, que envuelva el `AccessAdminPage` real con un panel de pruebas. No cambia bootstrap, puerto, proxy, login, API o proceso 4200. La ruta normal `/administracion-accesos` conserva su cadena HTTP sin observador.

El scope de la ruta proporciona una instancia local de `AccessAdminChatService` y `provideHttpClient(withInterceptors([integrationInterceptor]), withRequestsMadeViaParent())`. `AuthSessionService` permanece en el inyector raíz; no se vuelve a proveer. Así, las llamadas del servicio local pasan por el observador y después por la cadena padre, incluido el `authTokenInterceptor` normal y el backend/proxy existentes. No se duplica el interceptor de autorización ni se crea un backend HTTP aparte.

Viabilidad acreditada por lectura de Angular instalado: `node_modules/@angular/common/types/http.d.ts:2399–2423` describe la delegación al padre después de los interceptores locales. `_module-chunk.mjs:2112` configura `HttpBackend` con el `HttpHandler` padre `skipSelf`. La raíz actual ya contiene `provideHttpClient(withInterceptors([authTokenInterceptor]))`. No combinar el scope con `withFetch` ni `withXhr`. La implementación deberá demostrar esta cadena mediante pruebas de inyectores/HttpTestingController antes del handoff.

La ruta se añade únicamente a `src/app/app.routes.ts`; `app.routes.production.ts` permanece intacto y ya sustituye al archivo anterior en Production. Un guard adicional del proveedor falla cerrado si `environment.production` es true o el host no es `localhost`/`127.0.0.1`. El módulo de preparación solo se importa mediante `loadChildren` desde la ruta DEV. No requiere cambiar `angular.json`.

## Archivos concretos

| Archivo relativo a `MarVirtualWeb/` | Cambio propuesto |
|---|---|
| `src/app/app.routes.ts` | Una ruta lazy `spec007-integration`, mismo guard de Faro y módulo de preparación; rutas normales intactas |
| `src/test-harness/spec007-integration/integration.routes.ts` | Scope local de HttpClient, servicio real y probe; guard DEV/loopback |
| `src/test-harness/spec007-integration/integration-page.ts` | Wrapper standalone de `AccessAdminPage` real y panel visible; sin CSS ni handlers de producto nuevos |
| `src/test-harness/spec007-integration/integration-probe.ts` | Estado en memoria, sanitización por allowlist, contador de secuencia y armado one-shot |
| `src/test-harness/spec007-integration/integration.interceptor.ts` | Observación selectiva del mismo HttpResponse y pérdida controlada de una respuesta válida |
| `src/test-harness/spec007-integration/integration-probe.spec.ts` | Pruebas de sanitización y estado del control |
| `src/test-harness/spec007-integration/integration.interceptor.spec.ts` | Pruebas de one-shot, identidad y paso normal de status/errores |
| `src/test-harness/spec007-integration/integration-scope.spec.ts` | Prueba significativa de la cadena padre/auth, servicio real local y ausencia de observación en el scope normal |

No tocar: `app.config.ts`, `main.ts`, producción, auth, `AccessAdminPage`, `AccessAdminChatService`, modelos de negocio, API_dev, SQL, proxy, SECRET ni fixtures. Los nombres finales de archivos podrán agruparse sin ampliar el alcance.

## Observabilidad saneada

El interceptor admite solo POST a rutas concretas de RAG-MarVirtual (`chat` y acciones v1). No observa `/Auth`, login, refresh, logout u otros destinos. Solo accede al header de respuesta `X-Faro-Agent-Calls`; nunca enumera/copia headers de petición o respuesta. Contador ausente/inválido se representa como `null`/NO_DISPONIBLE, nunca como cero inferido.

Cada registro, acotado a un máximo de 64 en memoria, publica únicamente: secuencia local, método/ruta enumerada, HTTP, intención de una allowlist, filtro sintético solicitado, coincidencia con pregunta pública prevista y AgentCalls del **mismo** HttpResponse. Para el fallo añade booleanos de armado/consumo/COMMITTED recibido/pérdida aplicada y status cliente simulado. El panel puede mostrar estos escalares saneados en un `output`; sin consola, persistencia, telemetría o exportación automática.

No conservar/renderizar el cuerpo recibido, `answer`, usuarios, candidatos, presentaciones, filas, Code/Name, correo, actor, credenciales, tokens, cookies o mensaje raw de error. No adjuntar objetos request/response/error al estado. Los GUID del flujo necesarios para cotejar confirmación se comparan transitoriamente en memoria; el verificador sigue obteniéndolos del resumen público ya autorizado, no de un dump de red.

**Filtros solicitados y efectivos se distinguen:** `RagChatResponse` no incluye metadatos públicos de filtros efectivos. Se mostrará `effectiveFilters: NO_DISPONIBLE`. Los solicitados solo se derivan de coincidencia exacta con las dos frases predeclaradas del fixture F006:

- «Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A».
- «Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A».

La proyección del observador devuelve el valor constante público APP_A y `questionMatchesExpected=true`; no copia texto arbitrario del usuario. Una pregunta no reconocida no expone sus valores. No añade filtros a las llamadas. La colección real que Faro renderiza y el oráculo/verificador independiente completan la prueba; el observador no afirma filtros efectivos inexistentes en el contrato.

Fuentes: controlador real `Controllers/Rag/RagMarVirtualController.cs:35–36` fija `X-Faro-Agent-Calls=0`; `Services/FoundryRagChatIntentClassifier.cs:87–90` lo cambia a 1 para esa llamada al clasificador. El DTO `Models/RagMarVirtual/RagChatContracts.cs` publica `Intent`, sin contador ni filtros efectivos. No se toma el texto de la IA como evidencia de ese contador.

## Pérdida controlada de una respuesta

Estado inicial desarmado, sin query flag, localStorage ni armado automático. Un botón visible permite armar **la siguiente confirmación** y otro desarmar; salir de la ruta destruye el estado. La reserva se consume al identificar ese POST para que peticiones concurrentes no hereden el mismo armado.

1. El interceptor ejecuta `next(request)` exactamente una vez, sin clonar/modificar body, suscribir manualmente, reintentar, confirmar o iniciar otra operación.
2. Solo puede omitir la entrega al consumidor tras recibir la respuesta real HTTP 200, versión 1, estado COMMITTED, capacidades falsas y `replayed=false`, con conversación/vista/operación correspondientes al request de confirmación propio. Compara exclusivamente esos escalares; no retiene el snapshot completo.
3. Registra la recepción real y el consumo del one-shot con booleanos. Entrega al flujo un `HttpErrorResponse` sintético status 0 con marcador fijo y sin cuerpo/headers originales. La respuesta de confirmación real ya recibida acredita el punto posterior al commit; la persistencia de una sola fila se comprueba con el fixture autorizado.
4. El flujo de producto ejecuta su recuperación normal `/status`. Esa ruta siempre pasa sin alteración; el instrumento no llama a HTTP ni provoca nuevas escrituras por su cuenta. Un segundo confirm o request posterior tampoco se pierde con el armado consumido.
5. Respuesta no COMMITTED, replay, error real, identidad que no coincide o ruta distinta: no simular commit ni pérdida. Registrar que no se aplicó y entregar respuesta/error original sin alterar.

El panel de pruebas no muestra éxito funcional en lugar de Faro. La UI normal solo debe mostrarlo al recuperar Status COMMITTED. Ni el instrumento ni la IA autorizan una operación.

## Verificación prevista antes de habilitar QA

- Pruebas de scope: una petición del servicio local atraviesa el interceptor QA y el auth padre una vez; el servicio raíz normal no aparece en la traza. Se usan canarios sintéticos en pruebas, sin SECRET ni red real.
- Pruebas de sanitización con secretos/filas canario dentro de request/error/response: ninguno aparece en la proyección. Header faltante no produce AgentCalls 0. Preguntas no incluidas no publican sus valores.
- Pruebas de one-shot: COMMITTED propio nuevo se omite una vez; status conserva su respuesta; no COMMITTED, replay/error/identidad ajena no se omiten. Recuento de requests exacto y ausencia de reintentos adicionales del instrumento.
- Prueba integrada técnica con el flujo: un confirm real simulado al backend de tests seguido de pérdida y Status COMMITTED, un confirm/un status, sin segundo BEGIN/confirm ni aviso de error al recuperar.
- Build DEV y Production; manifiesto/hash y exclusión del módulo, ruta, panel y marcadores de pérdida del artefacto Production. No repetir la suite completa sin cambios/fallos que lo justifiquen.

La edición de rutas puede producir recarga HMR en el navegador aunque el PID 4200 no se reinicie. Coordinator debe elegir un checkpoint sin aceptación pendiente antes de vincular la nueva ruta. La sesión normal persiste con su almacenamiento habitual; abrir el wrapper inicializa la misma página y seleccionar una conversación puede abrir una vista nueva e invalidar la anterior según el contrato. No reutilizar pendientes del recorrido anterior sin ese control.

Después del GO, Tester raíz usa exclusivamente el mismo IAB y la sesión A-CHAT ya acreditada, navega a la ruta y ejecuta el caso bajo su exclusividad de fixture. Developer solo entrega código/pruebas/build y procedimiento; no hace llamadas DEV/SQL ni crea compañías para preparar el proveedor. Deshabilitarlo al terminar significa desarmar/salir de la ruta y verificar artefacto Production excluido; no cambia login o permisos.

## Estado y seguimiento

R8 fue cerrada por la sesión exacta 12984 después de conservar activos/manifiestos. Listener 4220 ausente. R9 permanece en 4221/PID 2136 y el servidor normal 4200/PID 18948 no se tocó. El retest r9 PASS fue informado por Tester raíz; se referenciará su evidencia propia al publicarse, sin atribuirlo a ejecución Developer.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar proveedor de ruta DEV | Coordinator | Propuesta concreta, sin implementación | Confirmar el scope y el checkpoint de HMR antes de vincular la ruta |
| Implementar y probar proveedor | Developer frontend | Espera revisión breve pedida por Coordinator | Crear archivos acotados, tests sin red y builds/exclusión Production |
| Ejecutar AC16 y observación F006 | Tester raíz | Depende del proveedor probado, fixture acreditado y GO | Usar mismo IAB, datos sintéticos y verificación exacta antes/después |
| Mantener r9 disponible | Developer frontend | Listener 4221 activo | Conservar proceso hasta orden de limpieza |
