# Preparación Tester T056 — Q-020 / CT-006-57

**Fecha/zona:** 2026-12-03 · America/Mexico_City  
**Estado:** ejecución parcial completada; QA Q-020/CT-57 completo sigue pendiente por T055 y por las ramas de Foundry.  
**Responsable:** Tester independiente.

## Insumos revisados

- La especificación vigente requiere probar desde Angular → proxy Mantarraya DEV → agente real, con un fixture sintético reiniciable. El header DEV `X-Faro-Agent-Calls=0|1` cuenta únicamente solicitudes HTTP reales al agente; no prueba llamadas a SP ni la versión interna servida. T052 fijó la solicitud en v4, pero no probó la rama de reformulación ni el recorrido desde Angular.
- El almacén local `.secrets/Credenciales.env` está disponible y contiene la entrada autorizada `# Usuario ADMIN portal FARO (QA)`; no se consultaron ni copiaron sus valores a evidencia. Se reutilizará esa cuenta QA para `ELFARO` en un perfil temporal aislado de Edge.
- Fixture existente: `specs/006-portapapeles-visual-chat/tests/Invoke-Spec006DevFixture.ps1`. Acciones `Verify` y `Reset` limitadas al fixture `SPEC006CHAT68QA` de `MarVirtualDb_Dev`; la conexión usa la entrada local `DB development`, sin mostrarla en salida. `Load` no forma parte de este runner.
- El runner histórico `TESTER-ChatQA-reset-smoke.mjs` es precedente de autenticación/proxy/fixture, pero no acredita la nueva semántica Q-020. El runner preparado para esta solicitud es `evidence/TESTER-Q020-DEV-20261203.mjs`; su sintaxis pasó `node --check`. No se hizo login, no se ejecutó Reset/Verify y no se enviaron preguntas.

## Comando para investigación directa limitada

Coordinator autorizó una comprobación parcial contra r3, cuyo SHA reportó activo, aunque T055 sigue sin PASS. Este modo ejecuta únicamente los casos deterministas y no invoca el agente:

```powershell
$env:SPEC006_T056_MODE='DIRECT_ONLY_INVESTIGATION'; $env:SPEC006_CANDIDATE='6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1'; $env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q020-T056-direct-<fecha-hora>.json'; node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Q020-DEV-20261203.mjs'; $LASTEXITCODE
```

La corrida completa requiere handoff T055 PASS, `SPEC006_T055_READY=YES` y el SHA de ese paquete; no forma parte de esta autorización limitada.

Preflight conocido del ambiente, comunicado por Coordinator: Angular `http://localhost:4200/login`, Swagger en `http://127.0.0.1:15009/swagger/index.html`; el túnel/SQL proxy debe seguir accesible. El runner también exige ruta Swagger RAG `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json`, la entrada QA local y Edge instalado. Si falta alguno, falla antes de elevar el resultado; no considerar eso PASS funcional.

El runner valida el gating de T055 y rechaza un candidato que no sea SHA-256 de 64 caracteres. `candidate` es la declaración recibida del Coordinator; el runner no puede derivar la imagen activa de Docker ni verificar que el tráfico esté enrutado a ese digest. Eso debe constar en T055.

## Cobertura preparada

Antes de cada consulta se hace `Reset` seguido por `Verify`; al terminar también. El probe de navegador lee solo el status, intención/clase de presentación, marcadores sintéticos y `X-Faro-Agent-Calls`, y guarda SHA-256 de respuesta en lugar de texto. El navegador se ejecuta headless, aislado; se intenta logout y se elimina el perfil temporal.

| Escenario | Pregunta sintética | Esperado |
|---|---|---|
| Catálogo determinista | `Dame las aplicaciones de SPEC006CHAT68QA_COMPANY` | HTTP 200, lista fixture Apps A/B, llamadas agente `0` |
| Determinista válido sin filas | `Qué roles tiene qa.chat68.carlos@example.test en HINEBA` | HTTP 200, `ROLE_USER`, cero registros, llamadas agente `0`; fixture asigna Carlos a REVANNCHA, no HINEBA |
| Reformulación real | `Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?` | HTTP 200, intención `ROLE_USER`, marcadores sintéticos de usuario/rol/aplicación, llamada agente `1` |
| Regresión determinista | `Qué roles tiene qa.chat68.carlos@example.test en REVANNCHA` | HTTP 200, mismos marcadores, llamada agente `0` |
| Aclaración | `¿Qué roles tiene?` | Si la v4 responde como aclaración desde Angular: mensaje visible, una llamada. Si no produce esa rama, `NOT_EXERCISED`, no se simula |
| Fuera de alcance | `¿Cuál es la capital de Francia?` | Si la v4 produce respuesta de mensaje fuera del alcance: una llamada y no presentar datos de acceso. Si no lo hace, `NOT_EXERCISED`, no se simula |

Las ramas de error/JSON inválido y operador autenticado pero sin autorización deben sustentarse con evidencia de pruebas API/backend de T054. El browser-runner no manipula el agente ni la identidad para forzar dichas ramas. Un usuario anónimo que reciba 401 no sustituye la prueba con principal autenticado no autorizado. Cualquier rama real que la v4 inmutable no produzca queda `BLOCKED/NOT_EXERCISED`.

## Lectura del resultado y límites

- `PASS`: respuestas y marcadores requeridos coinciden, encabezado 0/1 coincide, fixture reiniciado/verificado, login/logout ejecutados y perfil borrado.
- `PARTIAL_REQUIRES_REVIEW`: escenario opcional no producido o algún límite no resuelto; no es cobertura completa.
- `BLOCKED_OR_FAILED`, falta del encabezado o valor distinto de 0/1: no aprobar CT-57.
- El header no cuenta SP. El JSON no valida versión del agente servida. La versión solicitada exacta y el JSON de T052, los assertions del payload/version de T054 y la atribución del digest de T055 se reportan separadamente.

## Bloqueo vigente

**Actualización Coordinator:** T055 r1 falló smoke por HTTP 500 debido a constructor DI ambiguo. r2 devolvió 504 tras 30 s y no expuso headers bajo un gate de entorno. Development prepara r3 con timeout de 60 s y contador por solicitud. Coordinator reportó r3 SHA `6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1`, manifest `ea73e0d9552aabb91b610d44bb004bc8ef29a5f0f0391fd9286b0533dfa8cfca`; su smoke determinista pasó, pero la solicitud al agente agotó 60 s antes de Responses. T055/QA siguen sin PASS.

Coordinator autorizó ejecutar sólo catálogo positivo, válido sin filas y regresión determinista por Angular contra r3; deben reportar header `0`. El runner exige `SPEC006_T056_MODE=DIRECT_ONLY_INVESTIGATION` y el SHA r3 exacto, filtra todas las preguntas con agente y representa el resultado como `PASS_LIMITED_DIRECT_ONLY` (código de salida 2 si los tres casos pasan). Eso no aprueba T056 ni CT-57. No probar ni invocar Foundry en esta corrida.

### Ejecución Tester independiente — 2026-12-03 18:05 America/Mexico_City

- Primer intento en sandbox: bloqueado en Verify antes de login por la política de sockets locales; evidencia `TESTER-Q020-T056-direct-20261203.json`, `BLOCKED_OR_FAILED`, sin casos ejecutados. No se usó para inferir un fallo del producto.
- Reintento de los mismos tres casos con permiso de red local aprobado, runner `TESTER-Q020-DEV-20261203.mjs`, candidato declarado por Coordinator r3 SHA `6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1`. Evidencia `TESTER-Q020-T056-direct-20261203-retry.json`, estado `PASS_LIMITED_DIRECT_ONLY` (exit code 2): catálogo positivo `COMPANY_APPLICATION`, Apps A/B sintéticas, header 0; Carlos/REVANNCHA roles sintéticos, `ROLE_USER`, header 0; Carlos/HINEBA consulta válida vacía, mensaje vacío esperado, header 0.
- En ambas corridas el fixture fue verificado/restablecido antes de cada pregunta y al final. En la corrida válida: login QA HTTP 200, Swagger HTTP 200 y ruta chat presente, logout HTTP 200, Edge aislado limpiado y no persistieron credenciales/tokens.
- El dictamen es sólo para los tres flujos deterministas directos del proxy contra el candidato que Coordinator informó activo. El propio artefacto no atestigua el digest atendiendo tráfico; `storedProcedureCallsObserved=false` y `agentVersionVerifiedAtRuntime=false`. No se ejecutó ninguna pregunta que invoque Foundry.
