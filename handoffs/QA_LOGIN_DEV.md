# Login QA — Faro DEV

Procedimiento vigente por instrucción expresa del PO del 2026-12-08 (PO-007-DEV-028). Se aplica en esta y en futuras tribus Faro.

## Secuencia autorizada

1. Abrir el navegador QA en **http://localhost:4200/login**.
2. Leer usuario y contraseña de la cuenta QA en SECRET (`.secrets/Credenciales.env`) mediante el lector existente y rellenar los campos. Los valores permanecen en memoria y en el formulario.
3. Pulsar **Iniciar sesión** y esperar el resultado de ese envío.

Se permite la entrada directa con `locator.fill()` u otra automatización soportada del formulario. Usar contexto/perfil QA propio; el host local de trabajo está expresamente autorizado. Una sesión QA propia ya autenticada puede continuar los casos autorizados en la misma página, sin volver a iniciar sesión por cada caso ni pedir intervención del PO.

## Preflight del entorno de ejecución

**Diagnóstico corregido y comprobado el 2026-12-09:** desde el ejecutor oficial con permisos locales de Codex el formulario respondió `FORM_HTTP=200 FORM_VISIBLE=true` y el login devolvió `AUTHENTICATED login=200 HISTORY_ALLOWED`. El aislamiento de red explica los intentos anteriores sin respuesta; no se necesita custodio externo ni un enlace con Chrome extension para esta vía.

Antes de leer SECRET, el runner abre la URL y comprueba HTTP y formulario. Desde Codex, si el sandbox restringe la red, usar el mecanismo oficial `exec_command` con `sandbox_permissions="require_escalated"`, justificación acotada a QA localhost y comando exacto. Respetar el resultado de aprobación; una denegación se reporta como tal, sin evadirla. No volver a pedir al PO que ejecute comandos ni confirmar puerto/mapeo. Si aun con permisos aprobados falla la conexión, registrar el error saneado y bloquear solo los casos dependientes.

El ejecutor usa su propio Chromium empaquetado (`PLAYWRIGHT_BROWSERS_PATH=0`) y contexto QA limpio. No usa la extensión, no importa sesiones ni abre un servicio para recibir comandos fuera del control de permisos de Codex.

## Dónde probar Faro Web en DEV

- **Aplicación Angular y flujo UI:** `http://localhost:4200` (login: `/login`; administración: `/administracion-accesos`). Usar esta URL desde el runner local QA; no una copia de `dist/` ni una URL de Chrome Guest. Registrar navegador y viewport que exige cada caso.
- **API que consume Angular:** llamadas `/api/...` por el proxy local de Angular hacia `http://127.0.0.1:15009`, reenviado por el túnel DEV vigente a `127.0.0.1:15008` en la Mac mini. Ejecutar el recorrido desde la pantalla Angular para validar integración; usar Swagger GET para comprobar contratos/rutas publicadas, no como PASS funcional.
- **SQL DEV:** solo para criterios que requieren persistencia, por `127.0.0.1,11433`, túnel al SQL Server DEV `127.0.0.1:1433` de la Mac mini. No conectar desde Angular.
- **Versión/candidata:** `localhost` es el DEV vigente. Atribuir un resultado a una candidata exacta solo cuando su entrega lo acredite. Si el caso no exige candidata inmutable, registrar URL, hora, rutas y alcance observados.

Antes de iniciar, la fila de matriz debe decir URL/servicio, capa (Angular/API/SQL), entorno y versión, viewport/estado cuando aplique, cuenta/rol, fixture y reset, resultado esperado, evidencia y ejecutores. No escribir solo «probar en DEV» o «usar Chrome».

## Ejecutor local para Tribu y futuras SPEC

Los roles invocan directamente estas acciones desde `exec_command`, con permisos locales aprobados si el sandbox bloquea la red:

```powershell
node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' preflight
node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' login --alias A-CHAT
```

Solo acepta acciones y alias enumerados; no acepta contraseñas, URLs alternativas ni comandos arbitrarios. Las reglas reutilizables de aprobación se acotan al ejecutor/acción cuando Codex las admita. La autorización de QA del PO no sustituye los permisos efectivos de la herramienta.

Para continuar pruebas en una sola sesión, los escenarios autorizados importan `runLocalQaCase` desde `tools/faro-qa-runner/src/local-executor.mjs` y pasan opciones `{alias, allowedEndpoints}` y una función `async (page, result) => { ... }`. La función recibe la página ya autenticada; el cierre propio ocurre en `finally`. El script de cada escenario se ejecuta con su permiso oficial y alcance aprobado. El CLI `login` es una comprobación que cierra su sesión; no reutilizar su token ni afirmar que deja una pestaña abierta para otras pruebas.

## Comando común

Desde cualquier carpeta de PowerShell, usa la ruta absoluta del paquete (así `--prefix` no depende del directorio actual):

```powershell
npm run --prefix 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner' login -- --alias A-CHAT
```

No agregues `\` después de `A-CHAT`; PowerShell lo enviaría como parte del argumento. Si la carpeta del proyecto cambia, sustituye la ruta absoluta por la ubicación real de `tools/faro-qa-runner`.

El alias puede ser A-CHAT, A-SIN-CHAT o A-MFRIOS según el caso autorizado. Los argumentos no contienen usuario ni contraseña. Cuando el runner comparte el entorno que alcanza localhost:4200, el módulo común abre el formulario real y utiliza el lector en memoria; el código de automatización y su función de sesión permiten continuar escenarios en el mismo contexto. El CLI comprueba el ingreso y limpia solo su sesión al terminar. El comando no elimina una separación de red entre el proceso Playwright y el navegador o servicio local.

Para la consulta status-only de F3 autorizada específicamente por PO-008-022, ejecutar **una sola vez** desde el entorno que sí alcanza el login:

```powershell
npm run --prefix 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner' f3-status
```

Este comando abre una sesión A-CHAT nueva, hace exactamente una consulta a `/api/RAG-MarVirtual/conversations/open` para la F3 autorizada, cancela el cuerpo sin leerlo y escribe únicamente `F3_HTTP=200`, `F3_HTTP=404` o `F3_HTTP=NOT_OBSERVED`. El token queda en memoria y se limpia al cerrar la sesión. No repetirlo: la autorización es de una sola consulta.

Desde Tribu se invoca también como `node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' f3-status`, con permiso oficial local acotado. Antes de llamar F3 crea de forma exclusiva `008-alta-compania-guiada/evidence/qa-local/PO-008-022-F3.json`; si ya existe, no repite la consulta. Un recibo CLAIMED o NOT_OBSERVED exige conciliación, nunca borrarlo para reintentar. Este caso pertenece solo a SPEC008 y no es una preparación de futuros SPEC.

El código común está en [login-dev.mjs](../tools/faro-qa-runner/src/login-dev.mjs). `openDevQaSession` y `withDevQaSession` permiten continuar los casos en la misma página y cerrar solo su sesión al terminar. El CLI devuelve `0` si observó autenticación 2xx, `5` si fue rechazada/no acreditada y `3` ante error saneado de ejecución. El permiso CHAT se informa aparte; código 0 no acredita QA global. La salida se guarda sin sobrescribir en el handoff de la SPEC activa bajo `evidence/qa-login/`.

Una instalación nueva necesita las dependencias de Playwright/Chromium del paquete. Esa preparación es una tarea técnica; una instalación ya disponible se reutiliza. El comando de login no depende del selector de candidata T041/4218.

## Qué se quitó del login rutinario

No se exige otro host, acceso SSH, provisión de un worker remoto, IAB exclusivo, portapapeles, sonda de marcador, foco nativo de Codex, manifiesto/ZIP de T041, reset de datos de negocio ni un gate de QA integral para poder abrir el formulario y autenticarse. No se solicita una aprobación nueva por cada intento autorizado.

El login es una comprobación de preparación y puede ejecutarse antes de IN_QA. Los requisitos de candidata exacta, datos reiniciables y referencias se verifican para las pruebas funcionales que los necesitan; no son un bloqueo del acceso rutinario. La propiedad de un fixture limita su modificación o Reset, sin impedir el login normal de una cuenta QA autorizada.

## Resultado y continuación

- Registrar por separado autenticación y permiso efectivo. A-CHAT debe autenticar y acceder al historial protegido. A-SIN-CHAT/A-MFRIOS pueden autenticar correctamente y recibir denegación de CHAT.
- Un envío por intento, esperando su resolución. Si falla, registrar la etapa y el error observado sin valores sensibles; corregir esa causa antes de reenviar un intento ambiguo.
- Un error de red en preflight es un bloqueo de entorno, no un error de usuario/contraseña. Reanudar solo cuando el runner pueda ver el formulario y devuelva respuesta HTTP.
- Continuar las pruebas asignadas desde la misma sesión QA; cerrar únicamente la sesión propia al terminar.
- Secretos solo en memoria y en sus campos: no imprimirlos, pasarlos por argumentos ni guardarlos en chat, código, reportes, capturas, HAR o trazas. Usar la cuenta QA, sin reutilizar la sesión personal del PO.
- El login no modifica roles ni permisos, no autoriza escrituras de negocio ni producción y no convierte otros casos en PASS. Google, fidelidad visual, altas y reset mantienen sus resultados y preparación particulares.

## Evidencia real de acceso

Tester ejecutó la secuencia en localhost:4200 sin intervención del PO y con un solo submit: login **200**, my-screens **200**, historial protegido **200**, ruta `/administracion-accesos`. Cierre propio: context-clear **204**, logout **200**, retorno a `/login` y contexto cerrado.

[Reporte focal](007-alta-compania-chat/evidence/TEST-login4200-20261208-tester01/TEST-login4200.md) y [resultado saneado](007-alta-compania-chat/evidence/TEST-login4200-20261208-tester01/result.json). Acreditan ingreso e historial de A-CHAT, no T041 ni QA global.

## Validación del comando común

Tester ejecutó el comando estable con los tres alias, un solo submit por ejecución, sin intervención del PO:

| Alias | Autenticación | Acceso observado | Limpieza |
|---|---|---|---|
| A-CHAT | login200 / my-screens200 | historial200; `/administracion-accesos` | logout200, contexto cerrado |
| A-MFRIOS | login200 / my-screens200 | permaneció `/login` | logout200, contexto cerrado |
| A-SIN-CHAT | login200 / my-screens200 | permaneció `/login` | logout200, contexto cerrado |

[Reporte propio de Tester del comando](007-alta-compania-chat/evidence/TEST-login4200-20261208-tester01/TEST-common-command.md). Las cuentas negativas autenticaron; estas ejecuciones de acceso no solicitan ni acreditan todavía los HTTP403 de CHAT/alta.

## Historia

Las reglas anteriores de IAB/portapapeles, sonda, SSH y candidata aislada 4218 se conservan en el [snapshot previo](007-alta-compania-chat/snapshots/COORD-login-simple-20261208/handoffs__QA_LOGIN_DEV.md) y los reportes de sus ejecuciones. Son antecedentes, no instrucciones de acceso vigentes. T041/4218 conserva su identidad propia; no se atribuyen sus hashes a localhost:4200.
