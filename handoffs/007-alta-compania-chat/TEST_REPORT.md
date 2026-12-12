# Reporte Tester — preflight de control del runner SPEC005

## Estado de QA vigente de SPEC007 — 2026-12-08

El recibo de Developer registra como paquete API efectivo en DEV `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`; Developer y Coordinator observaron Swagger. Tester no inspeccionó el digest/image ID runtime ni ejecutó QA funcional posterior al envío. Los PASS históricos por candidatas anteriores se conservan asociados a su versión y no se proyectan a F39.

**Cobertura vigente:** AC06 PARTIAL: chequeo inocuo de teclado IAB PASS, pero login y autorización WEB A-SIN no ejecutados. AC21 PARTIAL únicamente en el subcaso de precedencia D-005 «roles de HINEBA», pendiente retest Angular post-envío; las verificaciones históricas de AC21 en versiones previas se conservan. AC22 permanece PASS por selección/historial ya verificados con evidencia propia y sin cambios de fuente en D-005. No se repitieron esos casos ni se emite PASS funcional de F39.

- **Ejecución:** PREFLIGHT-TESTER-RUNNER005-20261207-01. Actividad técnica independiente solicitada por el PO en un chat nuevo de Codex Desktop; no es T003 ni una ejecución QA funcional de SPEC007.
- **Contexto:** SPEC007, nivel L3; HMS consultado SDD-007-024 en `handoffs/007-alta-compania-chat/CURRENT_TASK.md`. Su estado permanece IN_DEVELOPMENT; candidata007 NO_DISPONIBLE y QA funcional NO_INICIADO, 0/24.
- **Productor:** Tester, ejecución propia desde Windows y revisión propia de las tres imágenes. No se reutilizó la ejecución del subagente que recibió `browsers: []` ni evidencia DEV como prueba propia.
- **Autorización/acuse:** instrucción recibida en este chat para inspeccionar el runner005, ejecutarlo una vez con `-VisualOnly` si es sintético y aislado, comprobar sus resultados y registrar el handoff. Se acepta exclusivamente ese alcance. No se emite `LISTO_PARA_IN_QA` para SPEC007.
- **Inicio/fin del proceso:** 2026-12-07T19:55:50.5862590-06:00 → 2026-12-07T19:55:59.0640934-06:00; America/Mexico_City. La verificación posterior tiene fecha propia en `verification.json`.
- **Git:** raíz del proyecto verificada; rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d` antes y después; 384 entradas de estado preexistentes al iniciar. Sin commit, push, inicialización ni limpieza del trabajo ajeno.
- **Selector:** `.specify/feature.json` apunta a `specs/007-alta-compania-chat`; variables `SPECIFY_*` ausentes. El runner005 resuelve su raíz por `PSScriptRoot`, sin usar el selector ni herramientas de Spec-Kit.
- **Documentación revisada:** guías raíz/compartida y Tester, skill local `faro-tester`, Constitution 1.7.0, `handoffs/WORKFLOW.md`, `handoffs/SDD_BLOCKS.md`, encabezados/estado de SPEC007, matriz de pruebas, CURRENT_TASK y DEV_REPORT. DEV-007-007 y la preparación anterior no constituyen candidata007 ni pruebas propias de esta ejecución.
- **Versión API/imagen DEV probada:** no aplica; no se probó API ni despliegue. Telemetría de QA funcional007: NO_DISPONIBLE; existe telemetría de este proceso local.

## Inspección del archivo y precondiciones

Runner observado: `specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1`, 16 252 bytes. SHA-256 inicial y final idéntico:

`84C9A9E3C2DF6376A2C9F78DCD65EF0AD2E3B8569FFDAF0274482B3EBB0835B7`

Ejecutor disponible y utilizado: `pwsh.exe`, PowerShell 7.7.0, Windows NT 10.0.26300.0. Dependencias observadas: Node v24.19.0, npm 11.17.0, Python 3.13.15, Chrome instalado 158.0.8127.108, `MarVirtualWeb/node_modules` y ejecutor Angular presentes. `package.json` define `build: ng build`, sin scripts prebuild/postbuild.

La inspección de `MarVirtualWeb/angular.json` confirma la configuración `spec005-harness`, que reemplaza `src/main.ts` por `src/test-harness/spec005/main.ts` y escribe en `MarVirtualWeb/dist/spec005-harness/`. El harness sustituye `AuthSessionService` y `AccessAdminChatService` por clases sintéticas; el guard y la carga de conversaciones de la página usan esos servicios. No usa cuentas QA, credenciales ni sesión real. `-VisualOnly` omite T005-32/T005-33 y no envía consultas de chat.

`Serve-Spec005Harness.py` sirve archivos estáticos del build en `127.0.0.1`, con puerto efímero, sin proxy, API, acceso SQL ni autenticación. El runner inicia Chrome headless oculto con un nuevo `--user-data-dir` temporal, extensiones y red de fondo deshabilitadas. Se inspeccionaron esas fuentes, el guard, rutas y entrada de la página antes de ejecutar. No se usó @Browser, Chrome personal, cuentas ni SECRET.

**Límite de aislamiento:** el índice común conserva el script Google Identity; el runner impide resolver `accounts.google.com`. Los recursos públicos de CSS/fuentes Google siguen presentes. Es aislamiento de sesión y servicios de negocio, no una prueba de desconexión total de red. El log del servidor local muestra cero solicitudes `/api` y cero POST/PUT/PATCH/DELETE; no se capturó toda la red del navegador.

## Ejecución del proceso

Directorio de evidencia nuevo y exclusivo:

`handoffs/007-alta-compania-chat/evidence/TESTER-spec005-runner-preflight-20261207-195550/`

Comando realmente ejecutado desde la raíz del proyecto:

```powershell
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1 -VisualOnly -Role Tester -EvidenceDirectory handoffs/007-alta-compania-chat/evidence/TESTER-spec005-runner-preflight-20261207-195550
```

**Resultado:** una ejecución, código de salida **0**; build `npm run build -- --configuration spec005-harness` completado. Angular se abrió en `http://127.0.0.1:4114/administracion-accesos`. La compilación usa las fuentes locales actuales; no identifica una candidata inmutable ni demuestra aceptación de SPEC007. No se reejecutó la suite ni se probó otro navegador.

## Reporte, navegador y capturas

`report.json` es JSON válido, con `spec: 005`, `role: Tester`, `visualOnly: true` y versión observada por DevTools **Chrome/158.0.8127.108**. Sus tres SHA de assets (`index.html`, `main.js`, `styles.css`) coinciden con los archivos del build al verificarlos. Los SHA de las tres capturas también coinciden; Tester abrió las tres imágenes y comprobó que son PNG legibles con Angular y el mapa renderizados.

| Salida original del runner | Dimensiones verificadas | Resultado técnico observado | Límite |
|---|---|---|---|
| `T028-desktop` — `CAPTURED` | 1440 × 900 | Captura válida, SHA coincidente | No se cotejó contra referencia aprobada |
| `T028-narrow` — `CAPTURED` | 390 × 844 | Captura válida, SHA coincidente | Emulación estrecha `mobile=false`; no dispositivo móvil |
| `T028-narrow-end` — `PASS` | 390 × 844 | Última entidad visible; seis entidades en orden, scrollLeft 849 | PASS original limitado a esa aserción del runner005 |

Las capturas y valores computed constituyen evidencia de capacidad de captura. No se verificaron fidelidad visual, estados completos, teclado nativo, altas, permisos ni criterios AC-007. El reporte observa Inter en las clases consultadas y `instrumentSansLoaded/wixMadeforLoaded: false`; no se infiere defecto o aceptación sin el cotejo correspondiente.

## Limpieza y errores observados

El `finally` del runner cerró el navegador principal y el servidor; la comprobación posterior encontró **cero procesos asociados** y **cero listeners en el puerto 4114**. Sin embargo, el runner dejó `profile-cleanup-pending.txt`: no pudo eliminar `Default/Cache/No_Vary_Search/journal.baj` por uso de otro proceso. Se preserva el mensaje original, aunque después ya no se detectaran procesos asociados.

El perfil residual corresponde exclusivamente a `TEMP/spec005-chrome-92ff9a076198493b9270b6723920d8a3`. Antes de intentar su eliminación adicional se verificaron la ruta absoluta resuelta dentro de TEMP, coincidencia exacta del destino, 235 elementos, cero reparse points y cero procesos asociados. No se inspeccionó ni modificó otro perfil.

La revisión automática rechazó antes de crear proceso dos comandos de limpieza: primero la operación con validación de ruta y después la operación acotada a la ruta literal de ese único perfil. Error exacto común: **`rejected: blocked by policy`**. El segundo comando fue `Remove-Item -LiteralPath` sobre ese perfil con `-Recurse -Force -ErrorAction Stop`. No se obtuvo un motivo más específico. No se intentó otro mecanismo de borrado. **El perfil sigue presente; limpieza BLOCKED.** La declaración genérica de eliminación en `report.json` no acredita limpieza real; prevalece esta comprobación posterior.

El log del servidor también contiene `ConnectionAbortedError: [WinError 10053] Se ha anulado una conexión establecida por el software en su equipo host`. Se conserva la incidencia sin atribuir causa: el runner terminó con código 0 y produjo las tres capturas. `failure.json` no existe.

## Dictamen y evidencia

**Preflight consolidado: BLOCKED exclusivamente por cierre de limpieza residual.** Inspección, ejecución, versión, integridad de reporte/assets e imágenes fueron comprobadas. No se declara PASS global con ese pendiente. **QA funcional SPEC007: NO_INICIADO, 0/24; T003 no ejecutada y su bloqueo previo no cambia.**

| Comprobación de este preflight | Estado | Productor/evidencia propia |
|---|---|---|
| Archivo accesible, huella, ejecutor y aislamiento sintético inspeccionado | PASS técnico | Tester; `inspection-manifest.json` y fuentes indicadas |
| Ejecución única VisualOnly y código de proceso | PASS técnico | Tester; `execution-control.json`, `runner.console.log` |
| Reporte, versión y tres capturas verificadas | PASS técnico | Tester; `report.json`, `verification.json`, tres PNG |
| Cierre de procesos y servidor | PASS técnico | Tester; `verification.json` |
| Eliminación del perfil temporal | BLOCKED | Tester; `profile-cleanup-pending.txt`, rechazo de herramienta y `verification.json` |
| Criterios funcionales de SPEC007 | No ejecutados; no se promueven | No aplican a este preflight |

Todos los archivos están bajo [la carpeta de esta ejecución](evidence/TESTER-spec005-runner-preflight-20261207-195550/). Se conservan las salidas originales del runner, incluidos sus campos y rutas nativos, sin reescribirlas; las comprobaciones adicionales usan referencias relativas. El manifiesto registra SHA-256 de fuentes inspeccionadas y el índice final registra los archivos de evidencia. No existía TEST_REPORT previo al crear este archivo; no se requiere snapshot previo. No se editaron SDD, CURRENT_TASK, DEV_REPORT ni código fuente.

## Handoff de Tester a Coordinator

Resultado recuperable en este reporte y en `evidence/TESTER-spec005-runner-preflight-20261207-195550/HANDOFF_TESTER.md`. El chat origen se identifica por la delegación recibida: `01a25249-295f-7cc3-8473-e3e90aa78c77`. Registrar evidencia no implica despacho automático ni cambio de puertas.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Recibir el resultado limitado del preflight | Coordinator | Listo; runner ejecutable y capturas propias, cierre BLOCKED por limpieza | No |
| Revisar la eliminación exclusiva del perfil temporal residual | PO (Vladimir) | Bloqueado por política de la herramienta; ruta identificada en `profile-cleanup-pending.txt`, sin procesos asociados | Sí: canalizar o realizar la eliminación de esa única carpeta y devolver confirmación saneada |
| Asignar la revisión del manejo de limpieza del runner | Coordinator | Pendiente; salida 0 y texto de perfil eliminado pueden coexistir con archivo de limpieza pendiente | No; una corrección de código corresponde a Developer y requiere asignación fuera de este preflight |

## Retest de acceso A-CHAT en @Browser — 2026-12-07

**Dictamen: BLOCKED antes de autenticación.** La pestaña aislada de @Browser estuvo disponible (IAB, tab 1) en `http://localhost:4200/login`; su estado accesible mostró la pantalla `DEV`, los campos de usuario/contraseña y el botón de login. La candidata no estaba autenticada. No se comprobó permiso efectivo al chat.

Se intentó usar solo la entrada A-CHAT de `.secrets\Credenciales.env`, cotejada en memoria con la identidad solicitada por el PO. No se incluyeron valores de usuario o contraseña en este reporte, argumentos de comandos ni salida de herramientas. La lectura del portapapeles virtual no contenía el valor preparado desde Windows; el pegado reportó exactamente `Browser Use virtual clipboard has no data to paste`. Después se probó un puente local de una sola lectura, restringido a loopback, al origen local de Faro y a A-CHAT; antes de solicitar o devolver credenciales, el evaluador de la pestaña terminó con `TypeError: fetch is not a function`. El listener se detuvo y el puerto quedó inaccesible. No se transmitieron credenciales al formulario, no se envió el login y no se consultó ni escribió en la API.

| Comprobación/casos | Resultado | Evidencia y límite |
|---|---|---|
| Disponibilidad de @Browser y pantalla candidata DEV | PASS limitado | Tab IAB 1 respondió y mostró `/login`, etiqueta DEV y formulario. No acredita una candidata 007 inmutable. |
| A-CHAT: autenticación | BLOCKED | Falló el mecanismo de entrega segura de SECRET al formulario, antes de autenticar. No es un fallo de Google ni una denegación de permisos. |
| A-CHAT: acceso efectivo al chat | No ejecutado | Requiere completar autenticación. |
| Alta de compañía y casos funcionales AC-007-01..24 | NO EJECUTADOS en este retest | Sin sesión autenticada; no se envió consulta ni se creó compañía. Se conserva el total QA 0/24. |
| A-SIN-CHAT | No ejecutado | Fuera de esta comprobación solicitada; no se cambió su estado previo. |

No se atribuye PASS a evidencia de Development. Tampoco se afirma que la autorización al chat haya fallado: todavía no fue alcanzada. El bloqueo está en el puente de SECRET hacia el IAB aislado; el runtime disponible separa su portapapeles virtual del portapapeles de Windows y restringe `fetch` en el evaluador de página.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar entrega segura de credenciales a la pestaña IAB | PO (Vladimir) | Bloqueado; el entorno de Tester no ofrece un canal de SECRET→formulario sin exponer los valores | Habilitar una integración autorizada de SECRET con @Browser/CUA que permita rellenar el formulario sin mostrar ni devolver los valores al agente. Alternativa puntual si no existe: completar manualmente el login A-CHAT directamente en esa pestaña y avisar cuando el chat esté abierto. |
| Verificar A-CHAT y ejecutar los casos funcionales que tengan candidata y gates listos | Tester | Pendiente de la acción anterior; no se conserva estado de sesión ni se afirma QA | Verificar autenticación y acceso efectivo al chat por separado; después ejecutar y registrar cada caso disponible, sin usar la sesión personal del PO. |


## TEST-007-IAB-001 — acceso autónomo A-CHAT con formulario normal, mismo chat

**Fecha:** 2026-12-07, America/Mexico_City. **Rol ejecutor:** Tester en el runtime raíz de Tribu 07; Developer preparó exclusivamente el helper y su smoke sintético. **Autorización:** PO-007-DEV-019 / SDD-007-051. **Candidata observada:** servidor Angular Development en `http://localhost:4200`, Git `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, con trabajo local previo. Sin SHA inmutable del paquete API/imagen: no es aceptación de candidata integral SPEC007.

Tester revisó el helper `evidence/Stage-AChat-Clipboard.ps1`, SHA-256 `7FC0DBCD2FECC311B492A4A2F0AEFD5DD2A3D253099FF549439C375E99DE4DB1`, sus guardas de sección/campos/aplicación y los formatos de exclusión de historial/nube. El binario/navegador alterno no se usó. Se controló únicamente IAB browser 2/tab 1 de este chat y su ventana nativa de Codex. La pantalla inicial `/login` mostraba formulario DEV vacío y botón deshabilitado.

**Comandos realmente usados**, desde la raíz del proyecto; ninguno recibe valores de credenciales:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Probe
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Clear
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Username
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Clear
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Password
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Clear
```

**Preflight y foco:** el foco por locator DOM no trasladó inicialmente el foco nativo de Windows: el primer pegado del marcador sintético quedó en el compositor de Codex. Se eliminó sin enviarlo y se comprobó después con click nativo en el campo IAB. El marcador apareció en el formulario; se vació antes de leer A-CHAT. Esta diferencia es crítica para reproducir: confirmar la ventana y el foco nativo antes del staging real. No se capturaron imágenes con los campos reales cargados. No se emitieron valores de credenciales, cuerpos o tokens.

**Acceso propio de Tester:** helper Username y Password, pegado nativo y Clear después de cada campo. Las comprobaciones solo devolvieron booleanos: usuario/pw presentes, campo password enmascarado y submit habilitado. Se envió el formulario normal. La app redirigió a `/administracion-accesos`, mostró ambos encabezados y cargó tres conversaciones existentes desde el servidor. No intervino Vladimir. La lectura de `AccessAdminChatService` y `loadConversations` confirma que ese historial procede de `/api/RAG-MarVirtual/conversations/list`; la fuente oficial del controlador aplica autorización de CHAT al endpoint. No se leyó ni reporta un status HTTP exacto.

**Consulta real:** se envió `dime las pantallas de TURNNO`; pasó por «Consultando accesos…» y acabó en alerta `El asistente no está disponible en este momento.` No se declara regresión de consultas aprobada ni respuesta útil. Los logs accesibles de navegador devolvieron lista vacía. La causa/backend requiere diagnóstico Developer; no se atribuye a Google ni al canal SECRET.

| Caso / comprobación propia | Dictamen | Evidencia / límite |
|---|---|---|
| Preflight entrega segura SECRET→formulario IAB | PASS | Probe visible, foco nativo corregido, campos reales poblados por booleanos y Clear tras cada campo |
| T040-U03: login normal A-CHAT | PASS | Envío normal del formulario y redirección autenticada, sin intervención del PO |
| T040-U04: acceso CHAT | PASS limitado | Lista de conversaciones real cargada bajo autorización del servidor; no se registró status HTTP ni se probó alta |
| AC-007-03: «+», Enter, Espacio | PARTIAL | Tres activaciones preparan comando exacto, foco de textbox y ningún mensaje de alta añadido; falta capa contadores/red y cotejo visual exigidos por matriz |
| AC-007-04: borrador / mismo comando | PARTIAL | Borrador sintético preservado, aviso visible, comando idéntico sin duplicación y ninguno enviado; sin verificador SQL ni fixture completo |
| AC-007-21: consultas/regresión | FAIL en la consulta ejercitada | Error de disponibilidad del asistente; no se ejecutó todo el caso ni se observó status HTTP |
| Alta, confirmaciones, guardado y A-SIN-CHAT | BLOCKED / no ejecutados | Sin candidata/gates funcionales del alta; no se crearon compañías |
| Cierre normal de sesión | PASS | Menú `Log Out` devuelve `/login` con botón login deshabilitado |
| Segunda repetición del login | BLOCKED | El usuario detuvo Computer Use después de cerrar sesión y antes del segundo ingreso. No se emitieron más acciones UI |

**Evidencia saneada:** `evidence/TEST-IAB-AChat-20261207.json`. Primer acceso autónomo demostrado; no se afirma una segunda repetición ni cierre global SPEC007. El campo de chat se vació antes de logout. El portapapeles había quedado vacío tras Password/Clear. Las fuentes y reportes ajenos no fueron modificados por Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Diagnosticar error de disponibilidad de consulta | Developer | Consulta autenticada falló; login autónomo sí funciona | Revisar mapeo del error y evidencia de backend autorizada, sin cambiar permisos ni exponer secretos |
| Repetir login y continuar QA desde este IAB | Tester | Primer acceso PASS; segundo ingreso detenido por control del navegador | Retomar cuando se devuelva el control; usar los mismos comandos y foco nativo verificado |
| Conciliar acceso resuelto y gates funcionales restantes | Coordinator | No hay dictamen global de los 24 AC | Registrar alcance del PASS de acceso, PARTIAL UI y FAIL de consulta; conservar bloqueos de alta por caso |

## TEST-007-UI-002 — cinco iconos, disparador y borrador en IAB

**Fecha/zona:** 2026-12-07, America/Mexico_City; registro consolidado 23:24-06:00. **Ejecutor:** Tester en el runtime raíz del mismo chat. Evidencia propia de las observaciones IAB anteriores a este registro; no ejecución de Developer. **Entorno:** harness Angular sintético E-UI, browser IAB 2, tab 3, `http://127.0.0.1:4217/__spec007/runner`, candidata r5. No usa API, SQL, cuentas ni credenciales. Las escrituras del contador son exclusivamente simuladas en memoria.

**Defecto y retest:** en r4 los cinco marcos verdes medían 32×32 px, pero el pseudo-elemento de `ti-plus` tenía `content: none` y el glifo no aparecía (rectángulo 0×0). Se comunicó como UI-007-001. Developer añadió la declaración original ausente `.ti-plus:before` de Tabler, sin rediseño. En r5, SHA CSS fuente `586A0101A0B1F1C44D6272B9EA18B12AC04328563E73F2283E740E148EF0D7E8`, el retest propio observó `content` U+EB0B, glifo de 12×12 px, totalmente dentro del marco. Se conserva el fallo r4 y no se extiende este retest a toda la aceptación visual.

En escritorio 1440×900 y en el iframe estrecho con `window.innerWidth=390`, `innerHeight=844` (área cliente 375×829 por barras nativas), los cinco marcos verdes midieron 32×32 px, radio 6 px, fondo `rgb(236, 253, 245)`, borde `rgb(167, 243, 208)` y color `rgb(4, 120, 87)`. Dispositivos conservó su marco ámbar y no mostró «+». Se observaron capturas directamente en las respuestas CUA r4/r5; no se exportaron archivos de imagen y no se inventan rutas de capturas.

| Comprobación propia, repetida en ambos tamaños | Dictamen | Observación y límite |
|---|---|---|
| AC03: ratón, Enter y Espacio en Compañías | PASS E-UI | Preparó exactamente `Dar de alta una compañía`, devolvió foco al campo; el observador de teclado/ratón registró eventos nativos. Contadores antes/después: history=1 y open/send/clearContext/view/status/confirm/reject/writes=0. Ningún envío al backend. |
| AC04: borrador diferente | PASS E-UI | Conservó `QA007 borrador conservado` en escritorio y `QA007 borrador móvil` en estrecho, mostró aviso y mantuvo foco; mismos contadores. |
| AC04: comando idéntico ya preparado | PASS E-UI | Mantuvo una sola copia exacta, sin envío ni cambio de contadores. |
| AC05-UI: cuatro marcos de otras entidades | PASS subcaso E-UI | Cada activación dejó el campo y contadores sin cambios. El padre AC05 sigue PARTIAL hasta probar AC05-API. |
| AC01: geometría, paleta y «+» visibles | PARTIAL | Retest de UI-007-001 satisfactorio en r5. Falta completar tipografía realmente cargada, referencias y estados exigidos. |
| AC02: tres estados y botones originales | BLOCKED / no ejecutado | Comparación completa normal/hover/foco/disabled contra PreClinic y carga real Inter aún pendiente. No se deduce de las pruebas unitarias o CSS fuente. |

En el iframe, el snapshot accesible del padre omitía el valor vivo del textbox. Se contrastó con lectura DOM del propio campo y comparación booleana contra los borradores sintéticos; ambos se conservaron. Esa limitación del observador no se reporta como defecto de producto. No se inspeccionaron valores de login ni estado interno de Angular.

**Interrupción actual:** al reanudar el inventario CUA a las 23:22–23:24, siguen enumerados IAB 2/tab 1 de Faro y tab 3 del harness, pero `Native apps` devuelve exactamente: `Computer Use was stopped by the user with the physical Escape key. Stop your work, do not call further Computer Use tools in this turn, and send a final message noting that the user stopped Computer Use.` Se respetó la parada: ninguna acción CUA posterior en este turno. No es un fallo de Google ni acredita que las pestañas hayan desaparecido. El trabajo HTTP/SQL independiente de Developer continúa.

Evidencia estructurada propia: `evidence/TEST-ui/TEST-IAB-r5-20261207.json`. AC03 y AC04 quedan PASS limitados al E-UI y a r5; no se promueven a guardado real ni a una candidata posterior sin evaluar su impacto. Los 24 casos completos todavía no tienen dictamen integral.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Continuar comparación visual AC01/02 | Tester | PARTIAL/BLOCKED por parada CUA actual; r6 de instrumentación en preparación | Reanudar en el mismo IAB cuando el control lo permita, cotejar PreClinic y tipografía/estados; conservar fallo r4 y retest r5 |
| Completar smoke integrado y entrega reproducible | Developer | API 751 activa y SQL F906 aplicado; sin QA integral | Ejecutar recorrido DEV con fixture propio, verificar una fila/sin vínculos y reset acotado |
| Conciliar resultados y candidata | Coordinator | AC03/04 E-UI PASS, AC05-UI PASS; sin PASS global | Actualizar HMS y tareas con evidencia por productor, sin trasladar pruebas DEV a Tester |

## TEST-007-RELEASE-001 — exclusión estática del login DEV en producción

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Ejecutor:** Tester en runtime raíz, sin navegador ni lectura de SECRET. Se inspeccionaron las rutas `app.routes.production.ts`, la clase/plantilla `login-page.production`, el fileReplacement de producción en angular.json y el servicio separado de login DEV. La ruta Release carga exclusivamente el componente Google; el formulario DEV usa su servicio independiente.

Sobre los archivos reales `MarVirtualWeb/.angular/spec007-release-r6-final/browser`, Tester recalculó los SHA de los seis activos declarados en el manifiesto:6/6 coinciden. Buscó en JS/HTML/CSS los10 marcadores de formulario DEV/harness/instrumentación:10/10 ausentes. Las dos rutas Google `/login/google/challenge` y `/login/google` permanecen presentes en el artefacto. No se ejecutó build nuevo, login Google, despliegue ni producción.

**Resultado:** PASS de exclusión estática T040-U02 sobre r6; no es validación de Google ni disponibilidad runtime de producción. Evidencia propia `evidence/TEST-release-exclusion-r6-20261207.json`. El formulario normal DEV solicitado por el PO sigue disponible en Development; la relación temporal negativa y su limpieza son una preparación distinta.

## Recepción de QA focal independiente del proveedor

Tester `tester_spec007_provider` entregó ejecución propia `evidence/TEST-provider-20261207.md`, TEST-007-PROVIDER-001, con preflight E-ISO, HTTP15 escenarios más carrera, propiedad5 y rollback2. Se conserva su autoría y el índice `evidence/TEST-provider-20261207-2332/evidence-index.json`; no se atribuye esa ejecución al runtime raíz. Todas las subcapas ejercitadas pasaron y las tres bases exactas fueron verificadas ausentes posteriormente. Los casos completos14/18/19/20/23/24 permanecen PARTIAL/BLOCKED por los faltantes detallados y Angular/DEV. Developer prepara ampliación focal de seguridad/concurrencia para retest independiente. La cobertura provisional de24 casos se localiza en `QA_COVERAGE.md`; sin dictamen integral ni cierre.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ampliación focal E-ISO y retest | Tester | Espera ejecutor mínimo Developer, primera evidencia recibida | Revalidar nuevos subcasos sin repetir suites previas y verificar cleanup exacto |
| Completar evidencia WEB | Tester | Parada CUA vigente en este turno | Continuar mismo IAB cuando control esté permitido; no usar otro navegador ni atribuir QA a los HTTP Developer |
| Conciliar cobertura/versiones | Coordinator | Informes provisionales, sin24 PASS | Mantener estados reales y condición de salida; no cerrar por builds o exclusión estática |
## TEST-007-UI-003 — cotejo PreClinic completo y recuperación de IAB

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Ejecutor:** Tester raíz en IAB del mismo chat. Se corrigió la interpretación inicial del error de inventario: la documentación CUA indica `errors` por inventario y el otro inventario sigue utilizable. Native apps seguía detenido, pero el API DOM de IAB funcionó. No se reactivó ni eludió la parada nativa. La conexión a4218 falló porque el proceso había terminado; Developer lo restableció desde los activos r6 idénticos. La pestaña de error quedó en un documento data: no navegable por política; no se accedió a ese documento ni se usó otra superficie. Una pestaña limpia del mismo IAB abrió el destino HTTP permitido. No producción ni otro navegador.

**Comparación propia:** Faro r6/r8 contra el HTML original completo de PreClinic vía templateUrl directo. CSS r5/r6/r8 idénticoD83A5F…; originalHTML0BE1C878…. En cada pestaña se midió innerWidth/innerHeight:1440×900 y390×844. La capacidad viewport no cambiaba todas las pestañas: se descartaron lecturas etiquetadas provisionalmente móvil que aún medían1440 y se creó una pestaña móvil con390 real. Las capturas se observaron inline CUA, sin exportación de archivos. Se restauró la capacidad al terminar y se observó1280×720 en la pestaña móvil.

Inter realmente disponible en ambas rutas: FontFaceSetready, carga explícita400/500/600, una cara normal variable100–900 cargada con rango que contiene el texto español de prueba y checktrue por descriptor; computed Inter en los elementos. No se infiere por nombre CSS solamente.

**AC02 PASS E-UI:** ambas variantes coinciden en ambos tamaños, estados normal/hover/foco de teclado/disabled. Normal blanco con Success39,174,96 y Primary46,55,164; hover sólido del mismo color y texto blanco. Foco real `:focus-visible` sin hover: Success25,135,84 y Primary13,110,253, sombra4px al50%; coincide con el original, no se reemplazó por colores inventados. Disabled directo: fondo/borde verde o azul original, texto blanco y opacidad0.65. Comunes Inter12px/600, línea18, padding6px10px, borde1, radio5, alto32. No se exige el mismo ancho de textos de longitud distinta.

La primera preparación r7 usaba disabled heredado de fieldset y daba colores diferentes, aunque el pseudoselector decía disabledtrue; no tenía atributo disabled en los botones. No se declaró defecto de producto por comparar estados DOM distintos. Developer preparó r8 con un control visible que aplica disabled directo a los botones originales existentes, sin clonar marcado/CSS ni modificar el archivo PreClinic; restaura sus booleanos iniciales. Ese estado sí coincide con Faro. La rama confirm-pending existe solo en harness: al aceptar, ambos botones nativamente deshabilitados, confirm1/writes0; resolver mediante su control visible da writes1 y mensaje COMMITTED sin accesos. Son escrituras en memoria, no DEV.

**AC01 PASS E-UI:** cinco marcos32×32/radio6, fondo236,253,245, borde167,243,208 y texto4,120,87 como Usuarios; plus dentro y debajo en todos. Dispositivos conserva ámbar y no tiene plus. Textos Q004 exactos y etiqueta accesible de Compañías; foco de teclado visible en ambos tamaños, sin invocación por enfocar. Cotejados fuente y acuerdo visual del PO; fallo UI-007-001 r4 conservado, retest glifo y comparación final acreditados. AC03/04 y AC05-UI conservan su evidencia previa r5; nuevo control Enter r8 volvió a preparar el comando con foco y todos los contadores0 salvo history1.

Evidencia propia completa: `evidence/TEST-ui/TEST-IAB-r8-20261207.json`. AC01/02 se suman a AC03/04 y AC18: cinco criterios cumplidos en sus capas requeridas, sin pase integral de24. El guardado Angular→API→SP→DEV todavía no se demuestra por estas respuestas simuladas.

**Reingreso autónomo, prueba sintética acotada:** se preparó solo Probe (no SECRET) con el helper canónico, se probó Shift+Insert en el textbox del harness y el API de IAB respondió `Browser Use virtual clipboard has no data to paste`. El campo siguió vacío y se limpió, y se ejecutó Clear inmediatamente después de cerrar la actividad CUA; salida confirmó clipboard vacío. No se leyeron ni introdujeron credenciales. Esto no invalida el primer login autónomo por entrada nativa documentado en TEST-007-IAB-001; confirma que el API DOM sigue usando clipboard virtual y no sustituye el pegado nativo. No se repitió otro puente ni se cambió el login.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar flujo real en Angular | Tester | Fidelidad E-UI PASS; falta recorrido DEV/identidad acreditada | Usar solo el IAB del chat y cuentas QA; no promover mocks a guardado real |
| Mantener medio para casos UX restantes | Developer | r6/r7 retiradas, r8 viva y4200 intacto | Conservar r8 hasta orden de limpieza; registrar baseline con atribución a estas medidas Tester |
| Resolver reingreso si se necesita sesión nueva | Developer | Probe por API DOM no accede al clipboard nativo; entrada nativa detenida | Recuperar solo capacidades autorizadas del mismo IAB/Windows; no crear otro login ni pedir secretos por chat |
| Conciliar cobertura y tareas | Coordinator | AC01/02/03/04/18 acreditados por capa | Actualizar estado y conservar casos integrados/regresiones pendientes |
## Recepción TEST-007-NEGATIVE-API — sesión real sin CHAT

**Registro:** 2026-12-08, America/Mexico_City. Tester `tester_spec007_provider` entregó `evidence/TEST-negative-api-20261207.md`, SHA `BDE60BB2ABCC5592295E4A39A389EF35A60560102E2476AF7AF23E5F193C84CE`; su ejecución propia se mantiene separada de los casos UI del runtime raíz. El sufijo20261207 es jornada de preparación; horas exactas en sus envolturas.

Primer intento: helper4A4CB en PS5.1 limpio falló antes de obtener respuesta de login por no cargar System.Net.Http. Fuente y fallo originales conservados. Developer añadió solo Add-Type explícito; Tester comprobó reconstrucción del SHA anterior al quitar esa línea. Retest con helperE68F2F302A0FED96875BE2C723382A73F0AB6ADF25BF69FB943601F738DDF44E: A-SIN autentica200, myScreens200/cero, listadoCHAT403, vista de alta directa403 y misma ruta sin sesión401, logout finally200. Lectura SQL propia guardada antes/después5compañías/10vínculos. Sin SECRET/valores en salida, sin modificación de usuarios/roles/AU ni escritura de compañía. Solo efectos estándar de sesión autorizados.

PASS de subcapa API negativa real, no AC06 completo: faltan WEB/control positivo integrado. El verificador compara conteos, no fingerprints de identidad/contenido u objetos operativos. Tester ejecutó después Estado por runbook aprobado: Swagger disponible, tag/digest no publicados y por tanto NO_DISPONIBLE; no se atribuye a esa lectura la imagen durante el login anterior. No repitió login o SQL para esa consulta de disponibilidad. No se retiró membresíaPO-021, porque quedan casos WEB dependientes.

## Comprobación de acceso del Coordinator en DEV1 — sin nueva autenticación

Se observó Administración de accesos, textbox vacío y conversación canaria del smoke con los Code/Name únicos del RunId1b125… . Abrir el histórico mediante AX no mostró botones Aceptar/Rechazar ni ejecutó una alta. El handle Playwright previo venció antes de dispatch; `cua.getTab` recuperó AX y luego su lector Playwright. Esta observación de acceso es del Coordinator, no un PASS de nuevo login independiente de Tester. La sesión se había iniciado antes por el PO y no se expusieron credenciales ni datos de usuario.

Developer acreditó por el nuevo modo readonly AssertConversation que la conversación pertenece a A-CHAT/ELFARO y verificó filtros de propietario/app en el SP efectivo, sin exportar el texto SQL/usuarios/IDs privados: `evidence/DEV-assert-conversation-20261208.md`. La correlación con su canary permite identificar la sesión existente aprobada sin atribuir el ingreso al Tester. El control nativo listWindows volvió a rechazar por Escape alrededor00:03; no se emitieron más CUA tras ese rechazo directo. Se espera nueva instrucción del PO para reanudar ese medio, sin pedir login ni credenciales. El IAB no se clasifica ausente y no se atribuye el bloqueo a Google.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Renovar intención de control nativo | PO | Pregunta asíncrona pendiente tras parada explícita del runtime | Autorizar en este mismo chat la reanudación solo para IAB, sin nuevo login |
| Completar WEB/flujo real | Tester | Cuenta existente correlacionada; pruebas de creación/rechazo/recuperación pendientes | Continuar solo tras reanudación del turno CUA y verificar fixture propio; API negativa no sustituye UI |
| Conciliar cobertura | Coordinator | Cinco criterios E-UI/E-ISO cumplidos, sin24PASS | Mantener estados por capa y fuentes, cleanup y autorización vigente |
## TEST-007-LIVE-001 — validación y cancelación en Angular/API/SP/DEV

**Registro:** 2026-12-08T00:46-06:00, America/Mexico_City. Tester en el runtime raíz del mismo chat ejecutó con su fixture exclusivo las capturas incompletas, límites UTF-16, espacios/tabuladores, duplicados activos/inactivos/CI_AS, resumen exacto y rechazo ordinario. Fuente propia detallada: `evidence/TEST-live-ui-20261208/TEST-capture-validation-cancel.md`; verificación SQL propia `verify-after-cancel.json` y `verify-current-revision4.json`, ambas PASS/ExpectedNewCompanyCount0. Los datos/control conservados pertenecen solo al RunId3963e288-3a36-4d54-af3a-fc176879ec39. No nueva autenticación ni producción, y ningún código HTTP se infiere de los mensajes UI.

AC07/08/09/10/12 PASS E-DEV. Sumados a AC01/02/03/04 E-UI y18 E-ISO, diez criterios satisfechos en sus capas. No se traslada esto a24PASS. Se conservaron como errores de expectativa del ejecutor el supuesto de incremento incondicional de revisión, el uso de objeto JSON completo en lugar de valores escapados tras etiquetas españolas y la espera inicial de otro texto de cancelación; se corrigió la comprobación observando el estado real, sin declarar falsos defectos.

La segunda operación tiene READY4 original después de editar/restaurar nombre, sin compañía. Tester API recibe una ventana exclusiva para demostrar rechazo de revisión2 y extras prohibidos; Tester UI mantiene la interfaz quieta hasta su devolución. Aceptar/una fila/búsqueda por código y retest de consultas siguen pendientes.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisión antigua y payload fuera de alcance | Tester API | GO recibido, ventana exclusiva corta | Probar contra la operación propia vigente y verificar invariantes/logout |
| Aceptación real y consulta por código | Tester en IAB | Espera liberación API; candidata todavía0 | Aceptar vigente, verificar una fila/sin vínculos y búsqueda propia |
| Conciliar evidencia final | Coordinator | Diez AC satisfechos, otros pendientes | Mantener cobertura por capa y cleanup, sin cierre formal |

## TEST-007-LIVE-002 — aceptación, replay y recarga

**Registro:** 2026-12-08T00:49-06:00, America/Mexico_City. Resultado propio detallado en `evidence/TEST-live-ui-20261208/TEST-acceptance-recovery.md`. Doble clic real Aceptar en Angular mostró busy/ambos controles deshabilitados, éxito exacto tras respuesta, resumen0. `verify-after-double-click.json` PASS/ExpectedNewCompanyCount1. Tester API entregó tres probes propios `evidence/TEST-owned-api-20261208.md` SHA3431AAF8DE5C0F26263FE66025F3BCB39A3F27F2827E3188ADB92557AAA93E86: Stale409, Forbidden400, CommittedReplay200/replayedtrue y rechazo tardío409 ALREADY_COMMITTED; login/logout200 por ejecución, candidata0/0/1 respectivamente, vínculos0 y huellas8tablas intactas. Su autoría/API se mantiene separada de la observación UI raíz.

AC05/11/13/15/23 se completan en sus capas previstas. Quince AC satisfechos, sin dictamen global. No se atribuye pérdida de respuesta al replay secuencial. UX aislada r8 lost-response PASS(confirm1/status1/writes1/éxito); save-error conserva0 filas mock/no éxito, pero no explica motivo: UI-007-002 abierto y Developer prepara fix. QUERY-007-002 abierto porque la búsqueda exacta por código no encontró la compañía creada; diagnóstico backend asignado sin cambios de permisos.

Recarga propia: histórico de propuesta comprometida no tiene resumen ni botones y conserva texto de propuestas, pero no persistió el mensaje terminal exacto mostrado en vivo; no se presenta como observación de ese mensaje tras recarga. Otra propuesta sintética `_HIST` READY2 se recargó y abrió en histórico: texto presente, summary0/accept0/reject0. BEGIN nuevo crea operación distinta; tras llenar mismos valores nuevos y Rechazar se observa cancelación sin guardar. `verify-history-proposal.json` y `verify-after-history-reload.json` PASS/ExpectedNewCompanyCount1: solo la compañía ya creada, sin segunda. Se descartó una espera errónea de Rechazar en CAPTURING; las acciones se muestran con resumen READY.

Operaciones adicionales trackeadas para reset: e03f6e71-7cd5-44e6-88ac-6696ca38c85f/vista0ff8bb14-018c-4a2c-a756-7d15f0dfc53e y f08a72eb-3bf8-4816-8730-e979b6316408/vista787e178b-412b-48ef-9e06-96ea5fb7539a. AC19 sigue PARTIAL hasta tentativa antigua API y subcapas DEV restantes; no se infiere el estado SQL cancelado solo por ausencia de botones.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest de explicación de fallo | Tester IAB | Fix r9 listo, r8FAIL conservado | Verificar aviso seguro y recuperación COMMITTED sin falso error |
| Búsqueda por código | Developer backend / Tester | QUERY-007-002 abierto | Diagnosticar/corregir mínimo y repetir consulta |
| Completar pendientes y limpieza | Tester | Fixture exclusivo con una candidata/7semillas | No Enviar nueva API hasta Reset y basal5/10 |
| Conciliar salida | Coordinator | Quince AC por capa,24 aún no aprobados | Conservar bloqueos/versiones y sin cierre formal |

## TEST-007-UI-004 — retest de aviso de fallo y recuperación r9

**Registro:** 2026-12-08T00:50-06:00, America/Mexico_City. Tester raíz usó la misma pestaña5 del IAB2, r9/4221, sin API/SQL/SECRET ni browser alterno. Fuente del fix Developer `evidence/DEV-UI-save-error-recovery-20261208.md`, SHA4F250FF7D9CC3324F941AC5734EB65C87C788B70B20B96AD7829C3140C856F78; manifiesto r9 B44CCB726A069BA8A358E233714721B8BD91DA6C15736F8CC6B78EEDEADA196A, CSS original idénticoD83A5F. Delta único de producto flow.ts: conserva aviso seguro tras StatusREADY, sin cambiar COMMITTED/expiración/contrato ni botones. Pruebas21/21 son evidencia Developer, no ejecución de Tester.

Repetición propia save-error: preparar comando, Enviar, camposQA007/Compañía sintética de QA, Enviar, Aceptar. Aviso exacto visible: «El servicio de guardado no está disponible. No se confirmó el alta. Puedes reintentar la misma operación.»; counters confirm1/status1/writes0, Aceptarhabilitado, éxito0. Repetición lost-response desde URL explícita: confirm1/status1/writes1, éxito real del mocktrasStatus, summary0 y aviso de error0. UI-007-002 CORREGIDO/RETEST PASS focal; el fallo r8 permanece en LIVE-002. No se promueve mock a pérdida de respuesta E-DEV.

Inspección independiente del artefacto Release r9: seisSHA recalculados coinciden, doce marcadores de loginDEV/harness ausentes, rutas Google ambas presentes. Evidencia propia `evidence/TEST-release-exclusion-r9-20261208.json`, AllPassedtrue. No nuevo build ni ejecución Google/producción.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conservar corrección y cerrar r8 | Developer frontend | Retest r9PASS y fuentes acreditadas | Cerrar solo servidor r8propio; conservar r9hasta finQA |
| Preparar observabilidad/P-FAULT real | Developer frontend | Propuesta en preparación, sin ejecución | Entregar adaptador DEV-only antes de activarlo; ningún secreto en diagnósticos |
| Consolidar cobertura | Coordinator | QuinceAC, no24PASS | Mantener límites E-UI/E-DEV y candidatas |

## TEST-007-FOREIGN-001 — confirmación ajena y sin sesión en DEV B55

**Registro:** 2026-12-08T01:08-06:00, America/Mexico_City. Ejecutor Tester raíz, mismo chat, prueba API separada de WEB. Fuente Developer `Invoke-Spec007ForeignConfirmProbe.ps1` SHA B0A323D4ED1D87BAE89DAFB88AFE26A9CBF66A06D685E701904C8BA4C3767C5F revisada contra HistoricalEC0E y en sus guardas nuevas. Selftest propio PS7.7PASS sinSECRET/SQL/API; ejecución real en proceso powershell.exe -NoProfile PS5.1, exit0. Se usan lecturas selectivas exactas A-CHATsoloidentificador para owner, A-SINcon credenciales solo en memoria para requester y DBDEV. No valores ni tokens en argumentos/salida.

Resultado propio `evidence/TEST-owned-api-20261208/foreign-confirm-root.json`: login A-SIN200/identidadigualDB y distintaowner; my-screens200/identidad/appcorrectas/pantallas0; mismo CONFIRM de propuestaHIST de A-CHAT con BearerSIN403; sinBearer401; logout200. Se comprueban pre/post+intermedio metadata/target/SET7/manifest/owner/op/revisión/valores/timestamps, candidataoriginal1 ligada a COMMITTED/HIST0/cero vínculos y catálogo/ocho huellas intactos. NoSQLDML/BEGIN/ChatSave/poda/Reset. Se conserva el códigoHTTP; el code de error no estaba en allowlist del instrumento y se registraNULL, sin inferirlo.

Candidata esperadaB55 según EnviarDeveloper; SQLF906 y auth/writer idénticos a751 cotejados. Digest runtimeNO_VERIFICABLE: Developer aclaró que2594… es línea Dockerbuild exportmanifestlist, no inspeccióncontainer; prepared94b… es otra exportación. Tag/despliegue/Swagger son evidenciaDevelopment, no propios deTester. No se igualan esos digests. La comprobación real de funcionalidad nueva seguirá desde Angular.

La ejecución histórica independiente de TesterAPI a01:02:08 en751: vistaHISTobsoleta409VIEW_EXPIRED y otra conversación inexistente404OPERATION_NOT_FOUND genérico sin snapshot. Fuente ampliada `evidence/TEST-owned-api-20261208.md` SHAF1575D44AD68C5A0F2A0B4D3C190D647A2CEDC265D95E257E248998E134F3AA0. Se integra con recarga/histórico/cancelación Angular deLIVE-002 y huellas propias: AC19PASS con las cuentas aprobadas. Otra persona que sí tieneCHAT solo se probó enE-ISO; no se afirma esa varianteDEV ni se otorgaCHAT al negativo. AC06WEB/AC14caducidad/GoogleT003 siguen separados.

Revisión independiente del proveedorAngularR3: siete hashes de fuentes y nueve protegidos coinciden; aislamiento de auth/config/servicio/página preservado. ArtefactoProduction22SHA coinciden con manifiesto y conr9, diez marcadoresloginDEV/observador ausentes y ambas rutasGoogle presentes; `evidence/TEST-integration-r3-exclusion-20261208.json` PASS. Las25unitarias delinstrumento son Developer; no suman25criterios ni se confunden con los24AC.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Consulta de compañíaB55 | Tester IAB | Servidor disponible y proveedorR3 revisado | Leer código propio sin vínculos con metadatos saneados |
| Reset Run396 y basal | Tester raíz | Tras lectura de compañía | Guardar evidencia y ejecutar cleanup exacto |
| Faltantesintegrales | Tester / Developer |16AC porcapas, no24PASS | Continuar P-FAULT/carreras/negativoWEB/regresiónsinfalsearcapas |

## Revisión literal de cobertura — AC20/AC24 y pendientes reales

**Registro:** 2026-12-08T01:23-06:00, America/Mexico_City. Tester independiente `tester_spec007_provider` revisó la matriz/cobertura sin nuevas ejecuciones. Aclaró que AC20 ofrece «payload con asignaciones o instrucción del modelo» y es capa servidor: su ForbiddenDEV400/candidata0/huellas8tablas, junto con instrucciónIAE-ISO y control determinista, satisface la fila. La falta de «catálogos completos» era una exigencia adicional obsoleta de cobertura, no de la matriz. AC24 también ofrece «destino, dueño o permiso»: el permiso negativo DEVauténtico403 y el destino/owner oficiales acreditados satisfacen esa alternativa; no hace falta romper el SP/config compartida ni conceder permisos. Se concilian AC20/24PASS con fuentes de ejecución ya propias, sin inventar una ejecución nueva ni cambiar la matriz. Cobertura18/24,28/40Tasks.

Se conserva AC14PARTIAL: la fila exige una transición después de READY, por revocar o vencer sesión. Otra cuenta/sinBearer no prueba esa transición; Auth.logout revoca refresh, no se afirma invalidez del JWTvigente. Developer prepara medición privada de TTL normal, sin modificar auth/config/reloj/roles. AC17 necesita carreraAPI/SPDEV (no clicAngular adicional), su proveedorE-ISO propio ya está acreditado. AC16 requiere pérdida postcommit enDEVcon una nueva operación; el proveedorR4 está preparado y revisado.

R4revisiónindependienteTester estática: siete fuentesSHAcorrectos/manifestF115…, FaroGuard+DEVloopback, inyectorlocal/parentauthuna vez, allowlists/bounded64/sin cuerpos/headersauth/tokens persistidos y one-shot200COMMITTEDnuevo/desarmado.25unitarias atribuidas aDeveloper; no fueron reejecutadas. El marcador prior_synthetic_request es filtroSOLICITADO, no efectivo.

PendientePOusuarios: literal sin contexto en603 puede comprobarse de forma segura tras acreditar rama determinista que aclara/pideappsin catálogoUSER. No enviar «lista los usuarios» global enDEVcompartido. APP_A explícita en conversaciones nuevas sirve para positivos sintéticos; typo contextual es otroescenario, no sustituye literal sincontexto ni permite declarar equivalente aclaración/listado. Se conserva el límite de comparación global hasta dataset íntegramente sintético autorizado o decisión pendiente, sin pedir cuentas/roles nuevos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC16real | Tester raíz | B0FE enviada, R4revisada | Nuevo fixture y pérdida única después200COMMITTED, Status e invariantes |
| AC17real | Tester | Proveedor enpreparación, E-ISO yaPASS | Dos carrerasCode/Name y cleanup exacto enDEV |
| AC14transición | Developer / Tester | TTLnormal por acreditar | Medir viabilidad de expiraciónnatural; sin roles/reloj/authmodificados |
| AC06/21/22 yparusuarios | Tester raíz | Capas/límites conservados | NegativoWEB y regresiónIAB, sin enumerar usuarios reales |

## TEST-007-LIVE-004 — pérdida postcommit y basal restablecido

**Registro:** 2026-12-08T01:32-06:00, America/Mexico_City. Testerraíz ejecutó AC16 real en esteIAB, B0FE/R4, nuevoRun2c4bf8c8-ae94-495f-905c-bc63a4fb8dc3. Preflight/Load propiosPASS, resumenREADY2 exacto. Controlone-shot recibe200COMMITTED/nuevo/no-replay/IDsiguales antesde omitirentrega alcliente; traza visibleconfirm200→client0/response_lost seguido Status200. UIéxitoexacto/resumen0/avisoerror0; ninguna segundaaceptación. Verify1 propio una filaactiva exacta/sinasignaciones, no inferida deltexto. Fuente propia detallada `evidence/TEST-live-recovery-20261208/TEST-postcommit-response-loss.md`, preflight/load/verify-after-recovery.json. AC16PASS E-DEV+E-ISO;19criterios porcapas, no24PASS.

ResetexactoPASS/StateRESET01:26:07; lector genérico268D5546… revisado porTester y ejecutadoPS5.1a01:31:06: final-baseline-generic.jsonPASS, negocio5/10/ownedcompaniesviewsopslinks0, identidad/target/SET7/convpropia/manifiesto correctos y digestvínculosoriginalintacto. No modificarManifestRun396 ni reutilizarhelperscerrados. ObservadorDISARMED confirmado; Race espera su ventana después de ajustar anchor al manifiesto actualRESET, no al anteriorRun396.

PreflightdeTTLpropio: helperC2C7FF9C… revisado (lectorselectivoAchat/Authnormal/allowlistHTTPfixed/soloexp/nosigningSQL); ejecuciónPS5.1 `evidence/TEST-jwt-expiry-preflight-20261208.json` PASS login200/myScreens200/logout200/ELFARO/CHAT/identidadcoherente. JWTnormal emitido07:27:03Z expira07:42:03Z,900s, igual al TTLdeoperación. Tokens yotrasclaims noemitidos; refreshsesióncerrada, no se asumeJWTrevocadoporlogout. Esto es preparación deAC14, no sesiónvencida niPASS delcaso. Developer preparará comprobación natural con ClockSkewacreditado y propuestaREADYfresca paraevitarconfundirTTLs.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC17DEV | Tester / Developerfixture | Basalrestaurado, anchor delrunner enajuste | RevisiónfocalyGOexclusivo, dosrondasyResetpropios |
| AC14natural | Developer / Tester | TTLnormal900s acreditado | Prepararflujo sin auth/reloj/roles/configmodificados; no inferirUXdelbrokerAPI |
| AC06/21/22 | Testerraíz | Pendientes porcapas, noampliarusuariosreales | ContinuarIAB/consultas/referenciasseguras |
| Consolidación | Coordinator |19AC/28Tasks, sinpaseglobal | Conservarcandidatas, fuentesylimpieza |

## RecepciónTEST-AC17-DEV — carreras y reset propios

**Registro:** 2026-12-08T01:39-06:00, America/Mexico_City. Testerindependiente `tester_spec007_provider` entregó `evidence/TEST-AC17-dev-20261208.md` SHA230C982282A59A09E4AF3B7749D195B2D685134FFACB207DB948D6857328F870. Wrapper1EC4/coreBE9F/ProtectedManifestRecoveryRESET revisados y estables; no se repitió10/10E-ISO sin causa. Ejecución propiaDEV: dosclientes/barrera, dosoperacionescon Codeigual/nombresdistintos y luegocódigosdistintos/Nameigual; cada rondaun200COMMITTED/un409colisión, campo válido delperdedorconservado ysolounafila porclave. Login/logoutnormal200; cuentas/roles/auth/schema/SPintactos.

VerifyPASS, ResetNORMALPASS01:36:15 y lectorfinalindependienteSOLOSELECTPASS01:38:00: negocio5/10,propiascompanies/ops/views/links0,pendingglobal0, doshistóricosRace REALES2+protegido1, catálogoy8huellasoriginalesintactos. Historial/mensajes/contextocomparadosdentroResetNORMALantescommit; no seatribuyeesapruebaaRESET_PENDINGmanifest-only. Evidencia final `evidence/TEST-AC17-dev-20261208/final-baseline.json` SHAC704231E3CE67A977618E5C7C198BFB1152F6606C106E14423AF76C3B326FD75. ÍndiceF6C77E28B401147E8CE6DB9BCB1A033C9269290742DBAFDCF626612AFE81AEEB, resumenRun93FAAE0468529E6953B3E8F15224B383A54531F7B73D4B16AD67D46BC657BBC5. ExclusividaddevueltaaRoot01:38; ningúnAPI/SQLadicionalporTesterproveedor.

AC17PASS E-DEV+E-ISO, veinteACcumplidos porcapas. No se añadeclicAngular a uncriterioAPI/SP, ni se infierepaseglobal. PendientesAC06/14/21/22, GoogleT003separado ycomparaciónliteralglobalusuarioslimitada por datos. Secontinúanlos casosdisponiblesenIABdelchat.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Consultas/referencias006 | Tester | Exclusividaddevuelta/basalrestaurado | MismoIAB/B0FE, paressegurosymetadatosmismoenvío |
| Expiraciónnatural | Developer / Tester | PreparaciónsinAPI, TTL/skewlocalmedidos | EntregarhelperguardadoantesGO; noalterarroles/reloj/auth |
| Conciliacióntécnica | Developer | Evidenciarealyaentregada, sinrepetirQA | ActualizarDEV_REPORTconatribuciónTester ypendientes reales |
| Consolidación | Coordinator |20AC/28Tasks, sinpaseglobal | Mantenerlimpieza/pendientes yautorizaciónvigente |

## TEST-007-REG-001 — consultas B0FE y referencias006

2026-12-08T02:01-06:00, America/Mexico_City. Tester raíz realizó12 consultas iniciales en IAB con observabilidad propia; TURNNO y pantallas generales equivalentes, compañías/roles HINEBA fallan por alias y se asignaron a Developer. Literal usuarios sin contexto aclara aplicación, controles APP_A solo sintéticos PASS; no comparación global real. Fuente TEST-queries-B0FE-20261208.md.

Completó selección/inserción de seis entidades, historial, badges originales, USER/ROLE, homónimos porID, teclado y limpieza al reload/salir con historial conservado; AC22 PASS. Fuente TEST-references-history-B0FE-20261208.md, límites de filtros y navegación consignados sin inventar ejecución. Cobertura21/24, AC06/14/21 pendientes. No dictamen integral ni24PASS.

## TEST-007-REG-002 — retest0693 y comparación sintética completa

2026-12-08T02:14-06:00, America/Mexico_City. Ejecución propia raíz enIAB: QUERY003/004corregidos, ochoenvíosnuevos4paresconreferencias/textoequivalentes/AgentCalls0; búsquedapuntual006exacta1. Usuarios conpreámbuloidénticoAPP_A enDOSconversacionesnuevas, literal/canónicaUsuarios mismoconjuntoUSER01/04; headings/referenciaApp diferentesdeclarados. MétodoHMS073resuelvecanónicapropuestasinvolcarreales, noasegura prueba global. Fuentes TEST-alias-retest-0693-20261208.md yregresióndereferenciasB0FEfuenteUIinalterada. AC21PASSconlímites,22/24;AC06/14pendientes.

UX401IABr10propiaPASS: aviso/controlessindisponibilidad/confirm1/status0/writes0/éxito0, tabcerrada; TEST-session-denied-r10-20261208.md. BrokerBCEfallóporinstrumentoantes deconfirm, fuecancelado/Reset/basal5/10propio; resultpreservado, noexito. R2E486corriendoen74848/gate02:31:52sin nuevo targettodavía. No se declaran mismoJWT ni un único recorridoDEVentreUXmockyAPIreal.

## TEST-007-LIVE-005 — expiración natural real PASS y limpieza

2026-12-08T02:33-06:00, America/Mexico_City. RootTestercompletóR2E486: READY2IABantesexp sobrepropuestapropia, JWTnormalprivadoesperanaturalexp+300+30, GET401 yúnicoCONFIRM401conoperaciónvigente, candidata0/sinlinks/8huellasiguales/logout200. IABnormalsesióndistintaRechazar200→Verify0/Resetexacto/lectorindependiente418DpropioPASS02:32:26/basal5-10/owned0/digestigual. FuenteTEST-natural-expiry-r2-20261208/TEST-natural-expiry.md yresultadosJSON. UXr10complementariapropia401yaacreditada; AC14PASSporcapas,sin afirmarmismoJWT/unúnicoclicDEV. PrimerBCEfallidopreservado, defecto deinstrumentocorregido/retstrealPASS.

Cobertura23/24, AC06negativoWEBtodavíaPARTIAL porentradaWindowsnoenumeradapausada; positivorealA-CHATynegativoAPIA-SINyaPASS. Googlependienteseparado. AUtemporalPO021conroles0 se mantienedurantecasosdependientesnofinalizados; Resetexactopreparadoparaúltimopaso, nolimpiezaanticipadaporcerrarventana. NoQA_PASSED/READY_TO_CLOSE/CLOSED.

## TEST-007-REG-003 — QUERY005PASSfocal, homónimosQUERY006FAILreal

2026-12-08T02:52-06:00, America/Mexico_City. RootTesterIABretest574B,6consultasnuevasHTTPobservados: bareHINEBAahoraclarify0ref,AppHINEBAexplícita3roles,pantallaexactaconAppHINEBA/APP_Asolo1rolrespectivo. PeroSCREENcodehomónimoSINAppmezcla6ámbitosenunheadingELFARO, incumpleQ02309/aclaración; se abreQUERY006yseasignafixfocalsinSQL/auth/roles. FuenteTEST-query005-574B-20261208.md. AC21FAIL,22/24PASS; AC06PARTIALporNativeWindowspaused. Pruebaspreviasderegresiónconservadashistóricas,noseocultaelhallazgorealporunitarios91PASS. DecisiónabreviaturaporAppCodecontinúapendientePO.

## TEST-007-REG-004 — cierre de retests006/007

2026-12-08, America/Mexico_City. Tester raíz completó el retest IAB de QUERY006 en73CB: la pantalla homónima pide aplicación sin mezclar roles; variantes conHINEBA/APP_A y título único devuelven su conjunto exacto. Se encontró y corrigió QUERY007 de labelROLE al recuperar historia. EnDF37, nuevo mensaje y su referencia/badge/historia conservan tipo/ID opaco por mensaje, label NAME-AppCode, texto original, cursor29/foco/traza3-3 al insertar sin envío. No se afirma igualdad global de IDs entre respuestas. Fuente TEST-query006-007-final-20261208.md, con fallo previo preservado y límites de filtros/historia/versión.

AC21/22 restaurados:23PASS y06PARTIAL por entradaWindows pausada, sin fallo de SECRET/Google ni permisoFaro pendiente. La propuesta de preferencia de códigoApp en la frase abreviada sigue SIN respuesta del PO y SIN implementación. No hay QA_PASSED/READY_TO_CLOSE/CLOSED. Último basalCompany02:32:26 propio5/10/own0; no nuevas altas después. AUnegativaPO021 permanece hasta acabar casos dependientes y retiro exacto posterior.

## TEST-007-AC06-WEB-KEYBOARD-001 — comprobación inocua y límite de entrada nativa

**Registro:** 2026-12-08 06:39, America/Mexico_City. Tester, ejecución propia en el IAB de Tribu 07. El inventario mostró el browser integrado `iab` y ninguna pestaña; abrí la ruta `/login` dentro de ese mismo @Browser. Sin enviar formulario ni usar credenciales, escribí `QA` en el campo de usuario con la interacción de teclado del IAB y lo borré con Ctrl+A/Backspace; el estado final mostró campo vacío. El botón seguía deshabilitado. No se envió ninguna consulta ni se intentó iniciar sesión en esta comprobación.

Al inspeccionar el control nativo para preparar el login, la ventana obtenida como Codex/ChatGPT mostró una ventana externa con Faro ya autenticado en la sesión personal y un diálogo del navegador para guardar la contraseña. No interactué con ella, no acepté el diálogo y no usé esa sesión. No apareció un aviso de «entrada pausada por Escape» ni una excepción de entrada nativa; el bloqueo observado es que la ventana nativa no corresponde de forma segura al formulario `/login` del IAB.

**Resultado AC06:** autenticación WEB A-SIN-CHAT = **NO EJECUTADA**; autorización WEB de alta = **NO EJECUTADA**. Por tanto no hay PASS del caso negativo. Login, API, SECRET, permisos y datos no fueron alterados; no se creó compañía. A-SIN conserva el estado de verificación API independiente previamente documentado. Evidencia saneada: `evidence/TEST-AC06-web-keyboard-block-20261208.md`; no se guardó la captura porque exponía una sesión personal.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Vincular entrada nativa al IAB del chat | Coordinator | IAB DOM disponible; el enlace de ventana mostraba la sesión personal externa | Resolver el mapeo al Codex Desktop que contiene el IAB antes de cargar SECRET; no usar la ventana personal |
| Completar negativo WEB AC06 | Tester | Bloqueado antes de login; teclado IAB inocuo PASS, authz no probada | Reanudar desde `/login` solo cuando la entrada nativa apunte al formulario correcto; usar A-SIN-CHAT con el helper autorizado y registrar autenticación/autorización por separado |
| Retirar membresía temporal PO-021 | Developer | A-SIN-CHAT WEB continúa pendiente | Esperar a terminar todos los casos negativos; después aplicar Reset exacto y verificar membresía cero |

### Addendum de reintento AC06 — vínculo de ventana nativa

**Registro:** 2026-12-08 06:44, America/Mexico_City. Tras la indicación de Coordinator usé el ID nativo observado `262924` para inspeccionar Codex Desktop. El árbol de accesibilidad sí mostró el panel integrado Tribu 07, una pestaña «MarVirtual | El Faro» y su documento `/login` vacío (`login-user`, `login-password`; botón deshabilitado). Sin embargo, desde este runtime el binding IAB 2 no estuvo disponible: `getTab("1",{browser:"2"})` devolvió exactamente **`Browser is not available: 2`**. El intento de enfocar el campo de AX devolvió **`coordinate input geometry is unavailable`**. La captura nativa de `getApp({windowId:262924})` mostró la ventana Chrome externa en `/administracion-accesos`, no el formulario integrado.

Se detuvo antes de `Probe`, `SECRET`, foco de credencial o login. No apareció error `physical Escape`; no se introdujo ninguna credencial, no se envió compañía y no se tocó la ventana externa. Autenticación A-SIN-CHAT WEB y autorización de alta permanecen **NO EJECUTADAS**. Se intentó marcar el handoff del IAB, pero el mismo binding respondió `Browser is not available: 2`. Evidencia descriptiva añadida a `evidence/TEST-AC06-web-keyboard-block-20261208.md`; no se conserva captura porque no correspondía al panel integrado solicitado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ejecutar AC06 desde el IAB integrado | Tester en runtime con acceso IAB | En este runtime el panel AX existe, pero IAB2 no se enlaza y no se dispone de foco nativo al formulario correcto | Coordinator debe ejecutar Tester en el runtime que controle el IAB de Tribu 07; comprobar login-form y foco con Probe antes de leer SECRET |
| Mantener AC06 pendiente | Coordinator | AUTH y AUTHZ WEB no probadas | Conservar AC06 PARTIAL; no inferirlo del login/API ya comprobados por separado |
| Conservar fixture PO-021 | Developer | Casos WEB negativos aún abiertos | No Reset hasta completar sus pruebas autorizadas |

## Conciliación de QA posterior a DEV-D005-ENVIO — sin reejecución

2026-12-08, America/Mexico_City. El paquete F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE está reportado como efectivo por Developer; Swagger fue observado por Developer/Coordinator. No se inspeccionó digest/image ID del contenedor ni se hizo recorrido funcional Tester post-envío. Se conserva la evidencia histórica bajo cada candidata, sin repetir casos satisfechos.

- AC06 continúa PARTIAL: teclado inofensivo IAB PASS; A-SIN-CHAT no inició sesión y la autorización Web no se probó.
- AC21 queda PARTIAL únicamente para el subcaso D-005 de precedencia implícita de `roles de HINEBA`, pendiente retest Angular/F39.
- AC22 permanece PASS: selección/historial ya comprobados y D-005 no cambió fuentes de presentación/selección.
- Cobertura vigente: 22 PASS y dos PARTIAL; no QA_PASSED/READY_TO_CLOSE.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal D-005 | Tester | F39 efectivo según recibo; runtime digest no inspeccionado y sin QA posterior | Al recuperar IAB del mismo chat, retestar abreviatura y control explícito en Angular; mantener PASS histórico separado |
| Completar AC06 Web | Tester / Coordinator | Auth y authz Web A-SIN no ejecutadas; IAB no enlazable en el turno Tester | Resolver acceso IAB del runtime permitido y verificar las dos dimensiones por separado |
| Reevaluar cobertura | Coordinator | 22 PASS/2 PARTIAL vigentes | Reconciliar solo tras ambos retests; conservar AU PO-021 hasta terminar casos negativos |

### Addendum AC06 — reintento solicitado en el turno actual

**Registro:** 2026-12-08, America/Mexico_City. Antes de entrar credenciales se revisó el inventario CUA: aparece Chrome externo, pero no se enumera `iab`. La llamada explícita `cua.getBrowser({id:"iab"})` falló exactamente con **`Browser is not available: iab`**. No se abrió ni utilizó otro navegador. Por ese fallo de binding no fue posible verificar el campo del formulario ni repetir la escritura/borrado en este turno; el chequeo previo de `QA` y su borrado permanece evidencia histórica, no se repitió.

No se usó SECRET ni se introdujeron credenciales. No hubo intento de autenticación A-SIN-CHAT ni prueba de autorización al alta; no se creó compañía y no cambió el permiso. No apareció error `physical Escape` en este inventario. La autorización WEB sigue NO EJECUTADA y AC06 permanece PARTIAL.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar binding @Browser del mismo chat en runtime Tester | Coordinator | `getBrowser({id:"iab"})` devolvió `Browser is not available: iab`; no se dispone de campo IAB para probar teclado | Retomar solo cuando el inventario enumere IAB del chat; no usar Chrome externo |
| Retomar AC06 Web | Tester | Login y autorización A-SIN no ejecutados; sin nuevos cambios de datos | Comprobar `QA` sin enviar y, si teclado/foco funciona, usar el helper SECRET en formulario IAB verificado; registrar autenticación y autorización por separado |
| Mantener cobertura parcial | Coordinator | Sin resultado Web nuevo | Conservar AC06 PARTIAL y membresía temporal PO-021 hasta finalizar casos dependientes |

## Addendum AC06 — comprobación desde Coordinator en el hilo principal

**Registro:** 2026-12-08 07:09 America/Mexico_City. A petición del PO, Coordinator enlazó el @Browser/IAB ya abierto en este chat (browser 2, pestaña 1, `http://localhost:4200/administracion-accesos`). El DOM mostró la pantalla de Faro con historial de conversaciones y el campo «Consulta para el asistente», no `/login`. Se comprobó el control de entrada de forma inocua: se escribió `QA` y se borró inmediatamente del campo vacío, sin enviar mensaje ni consultar SECRET. Estado final: campo vacío; no hubo envío. No se cerró ni cambió la sesión activa.

**Resultado AC06:** esta acción acredita control DOM del IAB desde el hilo principal, pero no equivale a entrada nativa al formulario de login ni a prueba de Tester. La sesión visible estaba autenticada; por la instrucción de conservarla y no usarla como sustituto, se detuvo antes de abrir/cambiar sesión. Autenticación A-SIN-CHAT WEB = **NO EJECUTADA**; autorización de alta = **NO EJECUTADA**. No se usó SECRET, no se llamó al alta y no se creó compañía. No apareció aviso de entrada pausada por Escape. La verificación API previa permanece separada.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar sesión vacía A-SIN-CHAT sin alterar la activa | Coordinator / Tester en hilo principal | IAB visible y control DOM verificado; sesión existente en `/administracion-accesos`; prueba WEB auth/authz no ejecutada | Continuar solo con una sesión DEV-QA nueva que no reemplace ni use la sesión activa; seguir `handoffs/QA_LOGIN_DEV.md` y reportar autenticación y autorización por separado |
| Mantener AC06 parcial | Coordinator | No hubo prueba negativa Web | Conservar AC06 PARTIAL; no inferir de este control del navegador ni del API previo |
| Mantener relación temporal PO-021 | Developer | Casos negativos Web pendientes | Esperar al resultado WEB; luego ejecutar reset autorizado y verificar membresía cero |

### Addendum AC06 Web — intento A-SIN-CHAT en sesión separada desde el hilo principal

**Registro:** 2026-12-08 07:21, America/Mexico_City. Productor: Coordinator en el hilo principal de Tribu 07; este registro no se atribuye como dictamen independiente de Tester. En el `@Browser`/IAB del mismo chat confirmé el control de Faro DEV y que la sesión activa de la pestaña original `/administracion-accesos` podía conservarse sin tocarla. En la pestaña de login escribí y borré el marcador `QA` sin enviar nada. Seguí `handoffs/QA_LOGIN_DEV.md` para una sesión separada A-SIN-CHAT con el helper autorizado; comprobé únicamente presencia de campos, mantuve la contraseña enmascarada y limpié el portapapeles después de los pegados. No se expusieron secretos en el reporte ni en capturas.

**Autenticación WEB A-SIN-CHAT: PENDIENTE / SIN RESULTADO.** Tras pulsar una vez `Iniciar sesión`, la pestaña siguió en `http://localhost:4200/login` y el botón permaneció deshabilitado con el texto **«Validando…»** al menos 9.5 segundos después. No se observó redirección, mensaje de error ni código HTTP; no se repitió el envío. Por tanto, no se acredita ni login exitoso ni rechazo de credenciales.

**Autorización WEB de alta: NO EJECUTADA.** Al no confirmarse una sesión autenticada A-SIN-CHAT, no se envió un comando de alta ni se intentó escribir una compañía. No hay resultado WEB sobre denegación del servidor; no se creó compañía. La sesión preexistente de la pestaña original permaneció intacta. AC06 continúa **PARTIAL**. La prueba anterior de API A-SIN-CHAT (CHAT 403) sigue siendo evidencia independiente, no sustituye esta comprobación Web.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Diagnosticar login que queda en «Validando…» | Developer | La sesión A-SIN-CHAT no confirmó autenticación; no se observó estado HTTP | Inspeccionar la ruta normal de login/proxy y obtener el estado/error de DEV de forma saneada; sin cambiar permisos, crear cuentas ni escribir datos |
| Retomar autenticación A-SIN-CHAT | Tester en el hilo principal / Coordinator | Bloqueado hasta resolver la solicitud pendiente; IAB controlable desde el hilo principal | Reanudar en la sesión QA separada y registrar el resultado de autenticación; preservar la pestaña activa original |
| Verificar denegación Web y ausencia de alta | Tester | No ejecutada; depende de autenticación A-SIN-CHAT exitosa | Invocar el flujo de alta sin confirmar escritura, observar la denegación del servidor y comprobar que no se guardó ninguna compañía |
| Retirar relación temporal PO-021 | Developer | Mantener hasta completar los casos negativos Web dependientes | Tras finalizar el retest negativo, ejecutar el Reset autorizado y verificar membresía cero |

### Addendum Coordinator AC06 — análisis estático del login pendiente

**Registro:** 2026-12-08 07:26, America/Mexico_City. Productor: Coordinator; no es ejecución ni dictamen independiente de Tester. La revisión estática confirma que `signInDev()` mantiene `isSubmitting` hasta que la llamada HTTP termina; `DevLoginSessionService` usa `firstValueFrom(HttpClient.post(...))` sin timeout. El formulario queda en «Validando…» mientras ese POST no resuelve y el mensaje genérico solo aparece en el `catch`. La configuración DEV usa `/api` y el proxy `localhost:4200` dirige a `127.0.0.1:15009`.

Se hicieron dos GET sin credenciales a `/api/Auth/login`: vía proxy local y directa al listener configurado. Ambos respondieron **405**, cuerpo **0 bytes**. Esto es una comprobación de conectividad por GET, no evidencia del estado del POST de autenticación. No se repitió el formulario, no se observó el POST original en telemetría, no se cambiaron fuentes y no se accedió a credenciales. La pestaña QA seguía en `/login` con «Validando…». El cliente explica el estado visual indefinido si la promesa HTTP continúa pendiente; **la causa del POST en proxy/API sigue desconocida**. La autenticación A-SIN-CHAT queda SIN RESULTADO y la autorización Web NO EJECUTADA; AC06 PARTIAL.

Detalle reproducible, límites y SHA de fuentes: `evidence/COORD-AC06-login-pending-diagnostic-20261208.md`. La revisión independiente de Developer queda pendiente; no convertir este hallazgo Coordinator en PASS Tester.

### Acuse de revisión Developer AC06 — estado pendiente no identifica la llamada

**Registro:** 2026-12-08 07:29, America/Mexico_City. Developer frontend confirmó de forma independiente el flujo Angular y el proxy: `isSubmitting` abarca el POST de login y el `await router.navigateByUrl`; la navegación a la pantalla protegida espera `faroAccessGuard`, que llama `restoreSession()` y después `GET /api/auth/my-screens`. La llamada POST y proxy no establecen timeout explícito. Por ello «Validando…» puede corresponder al POST o a la navegación/guard; no se puede deducir cuál quedó pendiente. Los GET 405 del memo no responden esa pregunta. No se hizo HTTP nuevo, login, ni cambios. El estado de autenticación A-SIN sigue SIN RESULTADO y autorización Web NO EJECUTADA. Referencia técnica: `DEV_REPORT.md` sección `DEV-AC06-LOGIN-WAIT-20261208` y `evidence/DEV-login-wait-readonly-20261208/source-review.json`.

### Addendum Coordinator AC06 — telemetría del POST original no accesible

**Registro:** 2026-12-08 07:35, America/Mexico_City. Coordinator buscó una vía autorizada para correlacionar el único POST del login y la posible consulta posterior `my-screens`. El runbook Mantarraya DEV y su wrapper SSH restringen operaciones a status/Swagger, pull, stage y deploy; no exponen logs o trazas. Cualquier comando distinto se rechaza. No se eludió la restricción. No se obtuvo status, duración ni ID de correlación de los requests, no se reintentó el login ni se generaron solicitudes HTTP adicionales.

**Resultado AC06:** autenticación A-SIN-CHAT Web SIN RESULTADO; autorización Web NO EJECUTADA; no se envió alta y no se creó compañía. El GET 405 previo no permite inferir el POST ni `my-screens`. Evidencia del bloqueo y acción requerida: `evidence/COORD-AC06-telemetry-access-block-20261208.md`. Para continuar, el custodio DEV debe proporcionar un canal de solo lectura ya autorizado o un extracto del intervalo original (aprox. 2026-12-08 07:21 America/Mexico_City), limitado a POST `/api/Auth/login` y GET `/api/Auth/my-screens`, con timestamp, status, duración e ID opaco, sin body, identidad ni headers sensibles. No requiere compartir credenciales QA ni cambiar permisos Faro.

### Addendum Coordinator AC06 — no se reintenta antes de T041

**Registro:** 2026-12-08 08:25, America/Mexico_City. El PO indicó que, debido a que @Browser no ofrece captura saneada de red, se implemente primero T041 y no se detenga por los logs del intento 07:21. Confirmé que el control disponible del IAB expone URL/DOM y no metadatos HTTP por solicitud; por eso no hice otro login ni accedí a SECRET. La pestaña original autenticada queda intacta. A-SIN-CHAT Web continúa SIN RESULTADO; autorización Web NO EJECUTADA; AC06 PARTIAL; cero altas por esta comprobación.

Se autorizó PO-007-DEV-023: T041 separará las etapas de login y verificación de acceso, limitará cada una a 15 s con cancelación y diagnóstico saneado y recuperará el formulario sin reintentos automáticos. Developer debe probar ambas expiraciones con respuestas simuladas antes de QA Web. Después se descarta únicamente la pestaña QA anterior y Tester ejecutará un intento nuevo en el mismo @Browser; si falla el login, no contará como PASS negativo. El alta y las consultas se reportarán aparte y no se cambiarán los permisos.

## TEST-007-AC06-CAPABILITY-20261208-0845 — disponibilidad del IAB en el turno Tester

**Fecha/zona:** 2026-12-08, aproximadamente08:45, America/Mexico_City; timestamp del registro exacto en la evidencia propia. **Productor:** Tester `tester_spec007_provider`, mismo chat Tribu07. **Asignación:** enlace y comprobación de capacidad antes de cualquier credencial/envío para el retest único AC06 Web tras T041. No es un intento de autenticación.

Se ejecutó una sola vinculación por URL `http://127.0.0.1:4218/login`, mediante `cua.getTab({url:'http://127.0.0.1:4218/login'}, {browser:'iab'})`. Error exacto: **`Browser is not available: iab`**. El inventario posterior de este runtime no enumeró IAB; solo Chrome por extensión/perfil personal, que no se abrió ni utilizó. No se consiguió enlace/control de la pestaña QA12 ni lectura de «Bienvenido a El Faro».

No se leyó SECRET ni se ingresaron credenciales, no se envió formulario/mensaje ni se hicieron solicitudes HTTP/SQL del producto. Cero interacción con la página y con las pestañas originales1/10/11; no se repitió el intento07:21, no se abrió otro navegador y no se cambió sesión. La lectura de inventario fue la única llamada posterior al error; no hubo un segundo intento de enlace o login.

| Comprobación de este turno | Estado | Evidencia / atribución |
|---|---|---|
| Enlazar/controlar tab12 y leer encabezado | BLOCKED | Error exacto de disponibilidad IAB en este runtime |
| Captura de red por request | NO_VERIFICABLE | No se alcanzó la pestaña ni su documentación específica; no se deduce capacidad del IAB raíz |
| Autenticación A-SIN-CHAT Web | NO_EJECUTADA | Ninguna credencial leída/ingresada y ningún envío |
| Permiso efectivo al chat / denegación Web | NO_EJECUTADO | No hubo sesión o solicitud de operación |
| AC06 | Sin cambio de dictamen | Conserva el estado previo; un bloqueo de capacidad no es rechazo del API ni fallo Google |

**Contexto comunicado por Coordinator, separado de la ejecución propia:** el turno raíz confirmó aparte que su IAB ofrece DOM/assets y no Network API. Esa comprobación no fue realizada por este runtime de Tester, cuyo chequeo de red queda NO_VERIFICABLE. Tampoco se afirma que el IAB esté ausente del chat raíz porque no aparezca aquí.

**Evidencia propia:** `evidence/TEST-AC06-browser-capability-20261208-0845.md`, SHA `C54A1A91DEFADF6DB7263D7EE4339AE2CB4C1308EEE75CB2D0463E698D092531`; `evidence/TEST-AC06-browser-capability-20261208-0845/capability.json`, SHA `648295123CEBD1F9888C651715FFE82168F53A2C02D5C36ED0E323D7D6B6F4A2`. La actividad browser se cerró después de la lectura de capacidad. Este añadido solo registra el resultado ya observado; no repite acciones ni modifica QA_COVERAGE, SDD, DEV_REPORT o producto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Continuar en el runtime que controla IAB | Coordinator | El turno raíz ya enlazó candidata; este runtime devuelve browser no disponible | Mantener el rol Tester en ese mismo chat/turno y entregar el handoff de intento único tras T041, sin volver a despachar aquí mientras no cambie la capacidad |
| Registrar nuevo intento por etapas | Tester | Pendiente de handoff y medio disponible; no ejecutado en este chequeo | Separar autenticación, permiso/denegación y cero escritura; conservar errores/timeout reales, sin nuevo navegador o sesión personal |

## Addendum Coordinator AC06 — candidata T041, capacidad IAB y preflight de entrada

**Registro:** 2026-12-08 08:54, America/Mexico_City. Productor: Coordinator root; observaciones limitadas, no PASS independiente de Tester. Se conservaron snapshots previos `snapshots/CURRENT_TASK-pre-SDD-007-097-20261208.md` y `snapshots/TEST_REPORT-pre-SDD-007-097-20261208.md`.

### Implementación de dos etapas

Developer entregó T041 en la copia aislada `D:/Proyectos/MarVirtualQA/SPEC007-T041-20261208/MarVirtualWeb`. Sus pruebas simuladas registran 13/13 PASS para login/timeout/error/guard/cancelación y 21/21 regresiones del flujo de compañías; ambos builds terminaron con código0. La comparación Release es byte idéntica: 22/22 archivos contra baseline. El cambio no se aplicó al árbol servido `localhost:4200` ni provocó HMR. Evidencia y huellas: `DEV_REPORT.md`, sección `DEV-T041-20261208`; `evidence/DEV-t041-20261208/candidate-source.zip` SHA `4F6EF9599D08E611DE40302FBDB2DB511D0A98C9257B2A0C623C5F1CC900A37F`; `candidate.patch` SHA `A10367226389C7B26F95CA30E03B50D1F6E3AB086D5D9E8BB8CF7743327C5E3D`; `manifest.json` SHA `9229DB8AAFC7F19C782F0B96CCC2DE2519BC400C90D6E93CDDC9690034B78D9E`; comparación Release SHA `6F341CE2233E7B738A1F27690228C5BB00826794B1DB5966D40125530953DA4A`. T041 queda preparada y probada en aislado, pendiente de aplicación al flujo DEV de proyecto.

### IAB, autenticación y autorización

Coordinator abrió en el IAB de este mismo hilo el tab12 `http://127.0.0.1:4218/login`, leyó «Bienvenido a El Faro» y confirmó que las capacidades del navegador solo ofrecen DOM/assets, sin captura de red por request. El servidor Angular quedó limitado a loopback y usa el proxy DEV ya existente a `127.0.0.1:15009`. No se usó navegador externo.

Tester `tester_spec007_provider` intentó enlazar la misma URL y devolvió exactamente `Browser is not available: iab`; el inventario de su runtime solo enumeró Chrome de extensión, que no abrió. Evidencia propia está en la sección `TEST-007-AC06-CAPABILITY-20261208-0845` y sus JSON/MD enlazados. En ese turno: autenticación NO EJECUTADA; autorización NO EJECUTADA; ningún HTTP/SQL de producto; sin cambio de QA.

En el runtime root, se cotejó el SHA del helper aprobado `Stage-AChat-Clipboard.ps1` y solo se usaron las acciones sintéticas `Probe` y `Clear`, sin seleccionar A-SIN-CHAT ni leer SECRET. Al inicio, el panel nativo mostraba una pestaña QA anterior `localhost:4200/login` mientras el handle DOM apuntaba al tab12 aislado. Solo hubo interacciones de marcador sintético; no se pulsó Enviar. Se seleccionó de forma explícita la pestaña shell del tab12 de `4218`. Allí el pegado nativo produjo longitud10 en el campo usuario en lugar de los24 caracteres esperados; la verificación exacta del marcador falló. El candidato se limpió y se confirmó ambos campos vacíos. Se limpió el portapapeles del host.

Una pestaña QA anterior conservó un campo de usuario no vacío en estado redactado durante la comprobación booleana; no se leyó su contenido ni se modificó después de detectar la discrepancia. La pestaña autenticada original `/administracion-accesos` permaneció intacta. No se usó ninguna credencial, no se envió login nuevo, no se creó compañía y no se generaron solicitudes a `/api/Auth/login` o `/api/Auth/my-screens` desde esta comprobación.

| Dimensión de AC06 | Resultado observado | Dictamen |
|---|---|---|
| Autenticación A-SIN-CHAT Web | No se leyó ni ingresó credencial; no se envió login | **SIN RESULTADO** |
| Permiso efectivo al chat / denegación | Requiere sesión autenticada; no se envió operación | **NO EJECUTADO** |
| Alta / escritura | No se ejecutó alta; cero escrituras de esta comprobación | **NO EJECUTADO** |
| Captura HTTP en @Browser | No existe Network API ni captura request expuesta por el IAB raíz | **NO DISPONIBLE** |
| AC06 | API negativa previa se conserva en su evidencia; esta observación Coordinator no sustituye la prueba Web independiente | **PARTIAL** |

No se escala al custodio: no hay evidencia de un intento nuevo que requiera diagnóstico del servidor. Tampoco se espera el log de las 07:21. El retest necesita primero un marcador completo y foco inequívoco en el tab QA seleccionado del IAB del hilo; entonces Tester ejecutará un único intento, separando autenticación de autorización. Un login fallido no cuenta como PASS.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar y aplicar T041 | Coordinator / Developer frontend | Candidata aislada 13/13 + 21/21 PASS; Release idéntico; no aplicada a `4200` | Revisar las8fuentes congeladas y mantener el flujo limitado a DEV; no provocar HMR sobre la sesión activa |
| Revalidar entrada sintética | Coordinator en runtime IAB raíz | El IAB abre la candidata, pero el pegado no completó el marcador de24 caracteres | Corregir selección nativa de pestaña/foco y comprobar marcador antes de tocar SECRET |
| Reintentar AC06 Web | Tester en el runtime que controla el IAB raíz | Auth SIN RESULTADO; permiso NO EJECUTADO; no hay alta | Tras el preflight, un login nuevo A-SIN-CHAT y separar autenticación, permiso del servidor y cero escrituras |
| Continuar trabajo independiente | Developer / Tester | D-005 y demás pendientes no dependen de este bloqueo | Mantener las ejecuciones autorizadas sin detenerse por AC06 |

### Addendum AC06 — handoff de candidata 4218 no visible en runtime Tester

**Registro:** 2026-12-08, America/Mexico_City. Ejecución propia de Tester, solo inspección de disponibilidad CUA según el handoff de Coordinator. El inventario del runtime Tester enumera Chrome extension y Codex Desktop, pero no un navegador IAB ni la candidata `http://127.0.0.1:4218/login`. La llamada exacta `cua.getBrowser({id:"iab"})` devolvió **`Browser is not available: iab`**. Por ese error no se enlazó pestaña y no se pudieron observar encabezado ni captura de red.

Coordinator reportó que el hilo raíz sí tiene la pestaña candidata; eso no cuenta como observación de Tester ni como acuse independiente. En este turno no se intentó login, no se usó SECRET y no hubo escritura. Autenticación A-SIN-CHAT: **SIN RESULTADO**. Autorización Web al alta: **NO EJECUTADA**. AC06 conserva estado **PARTIAL**.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar el binding del IAB para el runtime Tester | Coordinator | `Browser is not available: iab`; tab 4218 solo observado por Coordinator | Proporcionar el handoff al mismo runtime/hilo Tester con IAB enlazable; no cambiar de navegador |
| Retomar AC06 de forma independiente | Tester | Sin autenticación ni autorización Web observadas | Al aparecer el IAB, comprobar primero encabezado y captura de red, luego continuar solo con las precondiciones del plan; registrar auth y authz por separado |
| Conservar la membresía temporal PO-021 | Developer | Caso negativo Web aún pendiente | No retirar hasta que Tester termine los casos negativos autorizados |
| Intervención del PO | PO (Vladimir) | No requerida para este bloqueo de binding | No iniciar sesión ni compartir credenciales; esperar petición concreta solo si Coordinator identifica una decisión pendiente |

### Addendum Coordinator AC06 — estado del intento de las 07:21

**Registro:** 2026-12-08 09:07, America/Mexico_City. Esta es una comprobación de Coordinator, no un resultado de Tester. El inventario del mismo IAB identifica dos pestañas antiguas /login (tabs 10 y 11), la pestaña autenticada /administracion-accesos (tab 1) y la candidata aislada /login (tab 12, puerto 4218). listTabs no muestra el estado del botón ni de la solicitud.

No enlacé tabs 10/11 porque el getTab() disponible emite automáticamente el árbol accesible completo, potencialmente con los valores de los campos. No se leyeron ni alteraron. Por tanto no puedo confirmar si el envío previo está terminado o sigue «Validando…». La candidata tab 12 estaba vacía en la lectura anterior; no es evidencia del estado de las pestañas antiguas. No hubo login nuevo, uso de SECRET, request de autenticación, autorización de alta ni escritura. AC06 mantiene autenticación A-SIN-CHAT **SIN RESULTADO**, autorización Web **NO EJECUTADA**, y estado **PARTIAL**.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Confirmar solo el estado visible del intento de 07:21 | Coordinator | No verificable con la API actual sin emitir también los campos del formulario | Usar una lectura acotada del mensaje/botón en este mismo IAB, sin campos ni credenciales; no recurrir a logs |
| Retomar AC06 Web con A-SIN-CHAT | Tester | Sin login nuevo; binding IAB no disponible en su runtime y estado anterior pendiente | Una vez verificadas ambas precondiciones, hacer un único login y separar autenticación, permiso y cero escrituras |
| Mantener la sesión original | Coordinator | /administracion-accesos intacta; no hubo mutaciones | Conservar sin cambios |

### Addendum Coordinator AC06 — lectura acotada del estado del botón

**Registro:** 2026-12-08 09:19, America/Mexico_City. Se consultó la documentación del IAB y se usó el locator puntual form button[type=submit] en la pestaña vieja tab 11 (http://localhost:4200/login), sin leer campos ni serializar el árbol completo. El locator encontró exactamente un botón; su texto actual es Iniciar sesión y está deshabilitado. No muestra «Validando…», así que el indicador visual de procesamiento del envío previo ya no aparece. No se determinó por qué está deshabilitado, no se observó respuesta HTTP ni se acreditó autenticación/rechazo.

No se abrió ni alteró la pestaña autenticada tab 1. Tab 12 127.0.0.1:4218/administracion-accesos tampoco se tocó. No se usó SECRET, no hubo login nuevo, alta o escritura; la verificación no equivale a QA Tester. Autenticación A-SIN-CHAT Web **SIN RESULTADO**, permiso Web **NO EJECUTADO**, AC06 **PARTIAL**. El resultado previo permite dejar preparado el único handoff a Tester, pero el retest todavía no se inició porque su binding IAB sigue por confirmar.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Confirmar binding del IAB para Tester | Tester | Chequeo capability-only en curso, sin login | Usar la API documentada de navegadores para confirmar acceso al IAB de este hilo; entregar inventario mínimo o error exacto |
| Ejecutar un intento nuevo A-SIN-CHAT | Tester | A la espera del binding IAB; el botón anterior ya no muestra «Validando…», sin resultado HTTP | Hacer un único intento en sesión separada y reportar autenticación, autorización y no escritura por separado |
| Mantener separación Coordinator/Tester | Coordinator | Lectura dirigida no es dictamen QA | Conservar este resultado como observación de Coordinator, no como PASS Tester |

### Addendum Coordinator AC06 — traspaso capability-only al Tester del hilo raíz

**Registro:** 2026-12-08 09:21, America/Mexico_City. Coordinator envió a la conversación existente titulada «Tribu 07» un handoff dirigido a Tester y verificó mediante read_thread que la conversación está activa con esa instrucción. Alcance: confirmar si el turno Tester puede controlar el IAB ya abierto y hacer una lectura acotada del botón, sin leer inputs. La orden explícitamente no inicia login ni retest, no usa SECRET y no abre otro navegador. Estado del handoff: **en curso**, sin acuse final.

El turno delegado anterior de Tester reportó que agent.browsers no está disponible (typeof agent === "undefined"); no usó getTab ni tocó el formulario. Esto no reemplaza el handoff en el hilo raíz ni constituye PASS/FAIL. El preflight real de Coordinator en tab 11 halló un único botón form button[type=submit], texto **«Iniciar sesión»**, deshabilitado; la etiqueta ya no es «Validando…». No se observó HTTP, resultado de autenticación, autorización ni escritura.

**Estado por dimensión:** auth A-SIN-CHAT Web **SIN RESULTADO**; permiso/denegación Web **NO EJECUTADO**; escrituras **ninguna en esta revisión**; AC06 **PARTIAL**. El envío antiguo no presenta estado visual de procesamiento. El retest único queda pendiente hasta el acuse del Tester root y no comenzó en este turno.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar el preflight IAB del Tester root | Tester | Handoff en curso en el chat «Tribu 07» | No |
| Realizar el intento único A-SIN-CHAT después del preflight | Tester | No iniciado; sujeto a confirmar IAB y que el envío anterior no muestra «Validando…» | No |
| Mantener la observación Coordinator separada de QA | Coordinator | Lectura de un botón, sin credenciales ni request | No |

### Preflight capability-only AC06 — API de navegador no disponible

**Registro:** 2026-12-08, America/Mexico_City. Comprobación de solo capacidad, sin CUA ni acceso a página/campos. En este runtime, `typeof agent` devolvió literalmente `undefined`; por tanto `agent.browsers` está **unavailable**. No se pudo enlazar el IAB ni leer el texto/estado del botón de la pestaña `/login` antigua. No se usó otra API de navegador, no se abrió ni tocó ninguna pestaña y no se leyó SECRET. No hubo login, retest ni escritura. AC06 conserva su estado vigente; esta comprobación no cambia el dictamen de QA.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proporcionar API de lectura IAB a runtime Tester | Coordinator | `agent.browsers` no está disponible (`typeof agent` = `undefined`) | Reasignar cuando el runtime Tester exponga la API solicitada; sin usar otro navegador |
| Leer estado del login antiguo | Tester | No se pudo enlazar IAB; estado del botón no observado | Cuando exista binding, leer solo texto/estado del botón sin inspeccionar campos ni árbol completo |
| Conservar AC06 | Coordinator | Sin nueva evidencia funcional | No cambiar estado de QA por este preflight |

### Addendum Tester AC06 — preflight CUA sin estado utilizable

**Registro:** 2026-12-08 09:38:49, America/Mexico_City. Se ejecutó la primera llamada de Computer Use exactamente como se indicó: `await cua.getState()`. El runtime respondió literalmente **`Output exceeded the available model context and was truncated`**. La salida truncada no permite verificar si el IAB ni la pestaña Faro DEV están expuestos a este turno. No se hizo otra llamada CUA ni se inspeccionó el login, botón, campos, encabezado o red. No se usó SECRET, no hubo autenticación, autorización, login ni escritura.

**Dictamen AC06:** autenticación A-SIN-CHAT **SIN RESULTADO**; autorización Web **NO EJECUTADA**; AC06 permanece **PARTIAL**. Esto es un preflight de capacidad Tester; no sustituye la observación del Coordinator ni cambia los resultados previos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar una salida de inventario CUA legible en el runtime Tester | Coordinator | `cua.getState()` fue truncado antes de hacer verificable el IAB | Proporcionar en el mismo hilo un binding con inventario acotado; no cambiar de navegador |
| Leer el estado puntual del botón de login | Tester | No iniciado; la pestaña no quedó verificada | Cuando el IAB sea verificable, consultar solo texto/estado del botón, sin inputs ni árbol completo |
| Mantener AC06 PARTIAL | Coordinator | Sin evidencia nueva de autenticación o autorización | Conservar el dictamen y separar cualquier observación no ejecutada por Tester |
| Mantener el alcance de QA | Developer | Sin intervención requerida por este preflight | No cambiar login, permisos ni datos por este resultado |
| Decisión del PO | PO (Vladimir) | No requerida | Ninguna acción mientras el bloqueo sea de capacidad del runtime |

### Addendum Tester AC06 — selección dirigida del tab existente

**Registro:** 2026-12-08 09:39:45, America/Mexico_City. A petición de Coordinator intenté únicamente seleccionar el tab existente mediante `cua.getTab({url:'http://localhost:4200/login'}, {browser:'iab'})`; no abrí pestañas. El runtime devolvió exactamente **`Browser is not available: iab`**. No se obtuvo un objeto tab y por ello no se consultaron locator, botón, campos, DOM ni red. No se usó SECRET, no hubo login, autenticación, autorización ni escritura.

**Dictamen AC06 sin cambios:** autenticación A-SIN-CHAT **SIN RESULTADO**; autorización Web **NO EJECUTADA**; AC06 **PARTIAL**. Este error confirma que el binding IAB no está disponible para este turno Tester; no aporta resultado de la aplicación.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proporcionar binding IAB al runtime Tester | Coordinator | Selección dirigida falló con `Browser is not available: iab` | Habilitar el IAB existente en el mismo hilo/runtime; no abrir otro navegador |
| Consultar el estado puntual del botón | Tester | No fue posible obtener tab; locator no ejecutado | Cuando el binding esté disponible, leer solo texto/estado del botón |
| Mantener AC06 PARTIAL | Coordinator | Sin autenticación ni autorización Web observadas por Tester | Conservar el dictamen hasta QA funcional independiente |
| Mantener sin cambios login, permisos y datos | Developer | Sin cambio solicitado por este resultado | Ninguna modificación por el preflight |
| Acción del PO | PO (Vladimir) | No requerida para el error de binding | Ninguna acción |

### Addendum Tester AC06 — capacidad IAB en el turno principal

**Registro:** 2026-12-08 09:50:17, America/Mexico_City. En el turno principal de Tribu 07, el binding documentado de navegadores enumeró el IAB asociado a esta conversación. El listado de pestañas encontró la ruta exacta http://localhost:4200/login. Se enlazó la pestaña a partir de la lista del turno actual y se consultó únicamente el locator form button[type=submit]: un resultado, texto «Iniciar sesión», deshabilitado. No se abrió ni navegó página, no se pidió DOM snapshot, no se leyó campo, red o secreto y no se modificó ninguna pestaña.

**Alcance del dictamen:** preflight de capacidad PASS para este turno Tester; no constituye resultado funcional ni PASS de AC06. Autenticación A-SIN-CHAT **SIN RESULTADO**; autorización Web **NO EJECUTADA**; AC06 **PARTIAL**. No hubo login, uso de SECRET, retest ni escritura.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Ejecutar el retest funcional negativo AC06 cuando corresponda a un encargo de QA | Tester | El binding IAB de este turno ya es utilizable; esta asignación excluyó login y retest | No; no se inició bajo este preflight |
| Registrar la observación de capacidad en el HMS | Coordinator | Pendiente de actualización de CURRENT_TASK | No |
| Mantener AC06 sin cambiar el dictamen funcional | Coordinator | Sin autenticación o autorización Web nueva | No |

### Addendum AC06 — preflight de pegado seguro A-SIN-CHAT

**Registro:** 2026-12-08, America/Mexico_City. Ejecución de Tester en el turno principal de Tribu 07 con el IAB del mismo chat. Se listó el IAB asociado a esta conversación y sus pestañas; se creó una pestaña QA nueva `http://localhost:4200/login` (ID observado en el binding del turno: 13), sin transferir almacenamiento. Se confirmó ruta de login, botón deshabilitado y campos vacíos antes del preflight. Las sesiones previas no se seleccionaron para acciones de formulario ni se modificaron.

**Helper autorizado:** `Stage-AChat-Clipboard.ps1`, SHA-256 `26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62`. `SyntheticSelfTest`: PASS; Probe colocó el marcador sintético. El pegado nativo mostró texto del marcador en el campo de usuario de la pestaña QA nueva, pero la comparación booleana exacta contra `SPEC007-CLIPBOARD-PROBE` resultó falsa. Se borró el campo con selección total y borrado nativos; la comprobación booleana confirmó campo vacío; se ejecutó `Clear` y el helper informó portapapeles limpiado. No se leyó ningún valor de SECRET ni se mostró en evidencia.

**Resultado por dimensión:** autenticación A-SIN-CHAT: **SIN INTENTO** (preflight de marcador exacto no satisfecho; no se cargó secreto ni se envió login). Autorización del servidor al alta: **NO EJECUTADA**. Escrituras: **NINGUNA**. AC06 permanece **PARTIAL/BLOCKED en el retest Web**; el preflight de capacidad IAB sí pasó, pero no acredita autenticación ni autorización. No se observó ni dedujo estado HTTP.

**Límite y siguiente paso:** el runbook `handoffs/QA_LOGIN_DEV.md` exige confirmar el marcador sintético exacto antes de cargar credenciales. El siguiente responsable debe corregir o verificar el canal de pegado/foco para que la comparación exacta resulte verdadera, sin acceder a SECRET, y luego repetir el preflight en una sesión QA limpia antes de cualquier login. Mantener la membresía temporal PO-021; no retirar hasta terminar los casos autorizados.

### Corrección del mismo preflight — repetición sintética de foco

En la misma ejecución, se repitió únicamente la sonda sintética tras volver a enfocar el campo de usuario de la pestaña QA nueva. La comparación exacta volvió a resultar falsa. El campo se limpió con Ctrl+A/Backspace nativos y se confirmó vacío; `-Action Clear` volvió a confirmar que el portapapeles quedó limpio. No se leyó SECRET, no se cargaron credenciales, no se envió login, no hubo petición de autenticación y no se alteraron datos. Resultado del preflight sigue siendo BLOCKED para el login; autenticación SIN INTENTO, autorización NO EJECUTADA y escrituras NINGUNA.

### Addendum AC06 — preflight de marcador sintético en sesión nueva

**Registro:** 2026-12-08 10:36:20 -06:00, America/Mexico_City. Ejecución propia de Tester en el IAB del chat Tribu 07; browser del turno asociado a Codex  1a25249-295f-7cc3-8473-e3e90aa78c77. Se creó la pestaña QA nueva ID 14 en http://localhost:4200/login; sin transferencia de almacenamiento. Antes de actuar, #login-user y #login-password estaban vacíos y el botón Enviar deshabilitado. El clic nativo enfocó visualmente #login-user (borde de foco visible; el navegador mostró sugerencias de autocompletado, no seleccionadas).

Se ejecutó el helper autorizado con A-SIN-CHAT en acción Probe; se pegó una vez con Control+V nativo en la ventana Codex que contenía el IAB. Comparación booleana de input.value === 'SPEC007-CLIPBOARD-PROBE': **false**. Se limpió el input con Ctrl+A/Backspace nativos y se confirmó #login-user vacío. La acción Clear del helper informó portapapeles limpiado. Helper SHA-256 26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62.

**Resultado por dimensión:** foco nativo: **PASS**; igualdad exacta de marcador: **FAIL**; campo y portapapeles limpios: **PASS**; autenticación A-SIN-CHAT: **SIN INTENTO**; autorización del alta: **NO EJECUTADA**; escrituras: **NINGUNA**. AC06 sigue **PARTIAL/BLOCKED antes del login**. No se leyó SECRET, no se envió el formulario, no se hizo petición de login ni se alteraron permisos o datos. No se guardó captura porque mostraba sugerencias de autocompletado que no aportan al dictamen y podrían revelar identificadores personales.


## Acuse Tester T044 / QA-RUN-01 — preflight propio, sin IN_QA

**Fecha/zona:** 2026-12-08 12:11:39 -06:00, America/Mexico_City. **Ejecutor:** Tester, proceso local propio. **Alcance:** lectura de manifiestos/versiones y una sonda SSH BatchMode con timeout; no se ejecutó el runner `qa`, no se abrió navegador, no se leyó SECRET, no se autenticó ni se inició T044.

### Candidata y runner

- Candidata local identificada por el manifiesto T041: estado `ISOLATED_TESTED_NOT_APPLIED`, URL `http://127.0.0.1:4218`; SHA-256 del ZIP revalidado por Tester: `4F6EF9599D08E611DE40302FBDB2DB511D0A98C9257B2A0C623C5F1CC900A37F`. El manifiesto revalidado tiene SHA-256 `9229DB8AAFC7F19C782F0B96CCC2DE2519BC400C90D6E93CDDC9690034B78D9E`. La URL es loopback local, no prueba acceso remoto desde un Worker Tester distinto.
- Runner leído localmente: `@marvirtual/faro-qa-runner` versión `1.0.0`; `npm ls` observó Playwright `1.65.2`; runtime propio Node `v24.19.0`, npm `11.17.0`. En el artefacto previo `dev-preflight-20261208-10/result.json`, cuya procedencia es Developer, constan Chromium `159.0.8154.6` y `PREFLIGHT_READY`; no se atribuyen a una ejecución Tester.
- SHA-256 `package.json`: `58AD137DB51944663EFCDC93FCF546DE3E2527E9EB8EAB2F3317640F6954B9D3`; `package-lock.json`: `E66434F6652AC0D6112A9C61FF97F4443F60E24F0CF0D67F64C7E3C71E3A49C6`.

### Canal privado y dependencias

Sonda ejecutada sin interacción y con autenticación no interactiva: `ssh -o BatchMode=yes -o ConnectTimeout=5 -o PreferredAuthentications=publickey -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL 192.168.3.182 exit`. Resultado literal: `vlady@192.168.3.182: Permission denied (publickey,password,keyboard-interactive).`; código de salida `255`. La conexión SSH alcanzó el host y falló la autenticación; este runtime no acredita acceso privado autenticado. No se proporcionó contraseña, clave ni credencial a SSH de forma interactiva.

El lector acotado de SECRET y el fixture/reset no se invocaron ni quedaron acreditados por este acuse. No se consultó ni cambió DB/fixture. No hay evidencias Tester de autenticación, autorización, alta, historial, timeout o recuperación; los PASS previos no se repitieron ni se trasladan a esta candidata.

**Acuse T044/T032:** **BLOCKED antes de IN_QA**. Requisito de desbloqueo: canal privado autenticado desde el proceso Tester hacia DEV, más acuse independiente del fixture/reset y lectura acotada del alias dentro del runner autorizado. El custodio de DEV debe habilitar el acceso privado necesario al host Worker Tester o documentar y proveer un endpoint DEV-QA privado alcanzable desde ese proceso, sin puertos públicos. Después, Coordinator entrega el handoff; Tester repite el preflight y solo entonces continúa a rondas. No equivale a PASS funcional ni prueba de autenticación.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar un canal privado autenticado desde el proceso Tester | PO (Vladimir) / custodio DEV | BLOCKED; SSH al host `192.168.3.182` falló autenticación, candidato disponible solo en loopback local | Configurar acceso privado del host Worker Tester o entregar un destino DEV-QA privado verificable; sin exposición pública |
| Acreditar runner, lector y fixture/reset desde proceso Tester | Tester | Parcial: versiones y hashes inspeccionados; runner, lector y fixture no invocados/acreditados | Tras canal aprobado, verificar el preflight y acuse de datos/reset antes de IN_QA |
| Mantener T044 fuera de IN_QA | Coordinator | BLOCKED; no hay canal Tester→DEV ni acuse integral | Conservar bloqueado hasta evidencia de desbloqueo; no inferir PASS por localhost o resultado Developer |
| Preparar canal y fixture documentados | Developer | Pendiente de habilitación privada y contrato T042/T043 | Entregar instrucciones saneadas, target privado, hashes y pasos de apagado/reset sin alterar datos compartidos |


## Addendum Tester PO-027/028 — login autónomo real y comando común en localhost:4200

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Productor:** Tester, ejecución propia en procesos y contextos Chromium limpios, con lector acotado de SECRET en memoria. **Destino autorizado expresamente por el PO:** http://localhost:4200/login. Esta comprobación es un login focal; no sustituye T041, las tres rondas T044, AC06, D-005/AC21 ni QA global.

**Corrección del gate anterior:** el acuse QA-RUN-01 anterior conservó BLOCKED tras una sonda SSH. Ese rechazo solo acredita el fallo de esa autenticación SSH y no es una dependencia del login local4200. La instrucción PO-028 permite abrir este formulario, resolver el alias autorizado en memoria, rellenarlo y hacer clic en Iniciar sesión; no requiere esperar IN_QA global, otro host, SSH, marcador/portapapeles ni ownership/reset de otro caso. Los gates de datos y de QA integral se aplican al caso que los necesita. Se conserva sin reescribir el acuse histórico.

### Ejecución focal inicial propia

Tester ejecutó un único submit A-CHAT el 2026-12-08 12:27:45–12:27:47 -06:00. El formulario respondió200; sonda sin sesión my-screens401; campos vacíos y contraseña enmascarada. Login200 (569ms), my-screens200 (21ms), historial protegido200 (21ms), ruta /administracion-accesos. Cerró su propia sesión mediante menú normal: context-clear204, logout200, retorno /login y navegador cerrado. Ninguna pestaña o sesión previa fue seleccionada. Dictamen PASS_FOCAL_LOGIN_AND_HISTORY. La búsqueda auxiliar del heading exacto Administración de accesos no tuvo coincidencias; no se declara comparación visual por ese intento.

Evidencia propia: [reporte focal](evidence/TEST-login4200-20261208-tester01/TEST-login4200.md), [resultado](evidence/TEST-login4200-20261208-tester01/result.json), [instrumento](evidence/TEST-login4200-20261208-tester01/run.mjs). SHA256 resultado74FD7E4C9674231CD1040BC84FA8AB322AC1263B85B1F39AD40361D98F22FF39; instrumento76C919C54059F3BCC795B07F9B15ABF66A931A337E6B97F3EF73E70DB1EFD8EB.

### Comando estable ejecutado independientemente por Tester

Desde la raíz MarVirtualPlatform se ejecutó una vez por alias:

~~~powershell
npm run --prefix tools/faro-qa-runner login -- --alias A-CHAT --output tester-chat-command-20261208-01
npm run --prefix tools/faro-qa-runner login -- --alias A-MFRIOS --output tester-mfrios-command-20261208-01
npm run --prefix tools/faro-qa-runner login -- --alias A-SIN-CHAT --output tester-sinchat-command-20261208-01
~~~

| Alias | Exit / submits | Autenticación / my-screens | Autorización observada | Limpieza propia |
|---|---|---|---|---|
| A-CHAT | 0 / 1 | login200 / my-screens200 | historial200, ruta /administracion-accesos, HISTORY_ALLOWED | logout200, context-clear204, navegador/contexto cerrado |
| A-MFRIOS | 0 / 1 | login200 / my-screens200 | ruta /login, PROTECTED_ROUTE_NOT_REACHED; historial no solicitado/observado | logout200, navegador/contexto cerrado |
| A-SIN-CHAT | 0 / 1 | login200 / my-screens200 | ruta /login, PROTECTED_ROUTE_NOT_REACHED; historial no solicitado/observado | logout200, navegador/contexto cerrado |

**Dictamen:** comando común operativo y autenticación real verificada para3/3 aliases. A-CHAT tiene acceso al historial protegido. A-MFRIOS y A-SIN-CHAT autentican pero no alcanzan la ruta protegida. El exit0 del comando representa autenticación correcta; no representa autorización CHAT ni PASS integral. No se observó el cuerpo de my-screens para acreditar lista vacía, ni se solicitó historial protegido o confirmación de alta a los negativos: no se les atribuye HTTP403 de CHAT/alta. No se realizaron reintentos.

No se ejecutó SQL, cambio de relaciones/roles, consulta de chat ni confirmación/alta de compañía. Los efectos fueron autenticación, historial y limpieza normales autorizados. No se imprimieron ni guardaron valores SECRET, cuerpos de login, tokens, cabeceras, HAR, video, trazas o capturas. Las huellas de scripts públicos4200 se conservan en los JSON; la candidata aislada4218/T041 no se presenta como versión4200. Imagen/digest efectivo de API: NO_DISPONIBLE en este alcance.

| Evidencia propia | SHA256 |
|---|---|
| [A-CHAT result.json](evidence/qa-login/tester-chat-command-20261208-01/result.json) | D10440FD069A32E0607C62B37CAEEE622FF8114DCFF180C3026A035ACCD64B88 |
| [A-MFRIOS result.json](evidence/qa-login/tester-mfrios-command-20261208-01/result.json) | 119D7BFD9E835B48F27F2935D9E576FC67A4B8B434C2795EA08B37FFF14A2947 |
| [A-SIN-CHAT result.json](evidence/qa-login/tester-sinchat-command-20261208-01/result.json) | 1D78F22DFB59A3339C032DC0ED63F36A3B721A2E87DFAAD767117E50C93B2151 |

[Resumen focal del comando](evidence/TEST-login4200-20261208-tester01/TEST-common-command.md). Entrypoint probado tools/faro-qa-runner/src/login-dev.mjs SHA256A9F7E57F7DEA507F91F2ADDAA84290C7DD5A0BB72CA6B5311E9BE20BB1219749; package.json SHA256F346513B563E1FC8C67E01BD72F43B57374731CB069B9057D69E5866B17D203F. Runtime observado Node24.19.0, Playwright1.65.2, Chromium159.0.8154.6.

| Próximo caso | Responsable | Condición y alcance |
|---|---|---|
| Continuar casos autorizados mediante sesión propia del entrypoint | Tester | Reutilizar openDevQaSession/withDevQaSession en el mismo contexto durante el escenario y cerrar en finally; no solicitar login manual al PO |
| Denegación API negativa / AC06 | Tester | Preparar únicamente operaciones y evidencia del caso; comprobar403 reales y ausencia de escrituras. El redirect actual no es ese PASS |
| Retest focal D-005/AC21 y rondas pendientes | Tester | Candidata efectiva y caso autorizados, evidencia propia por ejecución; no repetir los casos PASS sin causa |
| Conciliar este resultado | Coordinator | Actualizar HMS/Tasks/cobertura por alcance real; este addendum no cambia por sí solo QA global ni autoriza cierre |

Snapshot íntegro previo: [TEST_REPORT-pre-PO028-login4200-20261208-tester01.md](snapshots/TEST_REPORT-pre-PO028-login4200-20261208-tester01.md). Este encargo añade el presente texto al final; no reescribe registros históricos ni modifica QA_COVERAGE, Tasks o CURRENT_TASK.

## Addendum Tester SDD-007-123 — T044/AC06, sesiones locales limpias y límite del helper

**Registro:** 2026-12-08 12:47 -06:00, America/Mexico_City. **Ejecutor:** Tester, procesos Chromium limpios y propios mediante `openDevQaSession` de `tools/faro-qa-runner/src/login-dev.mjs`; login normal en `http://localhost:4200/login` autorizado por PO-028. No se usó otro navegador, SSH, SECRET fuera del lector, ni se tocaron sesiones previas, membresías, fixture, SQL, relaciones o roles.

### A-CHAT — tres rondas positivas

La ronda Tester anterior `evidence/qa-login/tester-chat-command-20261208-01/result.json` se reutiliza explícitamente como ronda 1: login200, my-screens200, historial200, ruta `/administracion-accesos`, context-clear204/logout200, contexto cerrado. Tester comparó su conjunto de 20 huellas Angular con las dos rondas nuevas y encontró el mismo digest agregado `16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9`. Ronda 2: [A-CHAT-round-01-detail.json](evidence/TEST-T044-AC06-20261208/A-CHAT-round-01-detail.json), login200/my-screens200/history200, ruta de administración, context-clear204/logout200, browser cerrado. Ronda 3: [A-CHAT-round-03.json](evidence/TEST-T044-AC06-20261208/A-CHAT-round-03.json), mismos resultados/cierre. No se consultó ni guardó contenido de respuesta del catálogo; los estados provinieron de eventos del endpoint de historial y del cleanup propio. Estas tres rondas acreditan el subcaso positivo A-CHAT solamente.

### Negativos AC06/T044 — autenticación y guard sí; 403 no

**A-SIN-CHAT/PO-021:** una sesión limpia propia en `A-SIN-CHAT-auth-guard.json` produjo formulario200, login200, my-screens200, ruta final `/login`, logout200 y contexto cerrado. No se lanzó history ni confirm; cero escrituras de compañía.

**A-MFRIOS/PO-026:** sesión limpia propia observó login200, my-screens200, `/login` y logout200/contexto cerrado. Se verificó que el componente de Login contiene el servicio normal Angular; sin inspeccionar token, se intentó una lectura adicional `AuthSessionService.getMyScreens()` y el servidor respondió401. La autorización ya no estaba disponible tras el guard, así que no se obtuvo conteo y no se intentó history/confirm. El recibo [A-MFRIOS-angular-client-capability-02.json](evidence/TEST-T044-AC06-20261208/A-MFRIOS-angular-client-capability-02.json) conserva solo el estado HTTP/booleanos de capacidad; el primer intento fallido de la sonda quedó separado en `A-MFRIOS-round-01-detail.json`, no se convierte en PASS.

La limitación exacta es que `openDevQaSession/withDevQaSession` devuelve la página cuando la ruta/guard ya llevó a `/login`, conserva el access token solo dentro del estado del servicio y no ofrece `authorizedRequest/statusProbe`; una llamada posterior mediante el HttpClient normal recibió **401**, no403. No se leyó token/body ni se fabricó un Authorization header. No enviaré una llamada no autenticada, ni clasificaré 401 como denegación de permiso. El bloque de safe-output solo permitía las rutas añadidas en la allowlist pero no resuelve el ciclo de vida de la sesión autenticada.

### Candidata, versión y evidencia offline revisada

El frontend efectivo observado en `localhost:4200` se identifica por 20 recursos instrumentados; el conjunto de las rondas positivas coincidente y `main.js`/chunks están en los JSON anteriores. El envío API F39 `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` permanece acreditado como recibo de envío/Swagger, pero no se observó runtime digest/image ID en estas pruebas. HTTP de la API de consultas negativa no se ejecutó, de modo que intent, filtros y Foundry no se observaron en este addendum.

Revisión documental Tester (no ejecución de la suite): `tools/faro-qa-runner/test/safe-output.test.mjs` SHA `59D8B72CB5B8A51F601424F39EF50A5632A96B3455B3CD1FFB3BB69349A9A326` construye un canario sintético en body/token/cookie/headers/password/username y comprueba que no se serializa; `login-dev.test.mjs` SHA `F6617C239118EEEE70286657E5E39BF4FA7BFBEDF82E8B0368D79776F8291606` cubre argumento/alias/eco, no timeout de red. La salida Developer indica 9/9 pruebas offline de runner, pero no se encontró un artefacto específico QA-RUN-04 que acredite respuesta lenta, recuperación de formulario y ausencia de reenvío. Se registra esa diferencia; no se etiqueta PASS Tester ni se confunde con timeout del instrumento.

**Dictamen actualizado:** AC06 **PARTIAL** (A-CHAT positivo PASS por ronda; A-SIN-CHAT/A-MFRIOS auth/guard comprobados; `my-screens` count y los dos 403 siguen NO EJECUTADOS). T044 **PARTIAL/BLOCKED** hasta una operación segura de API desde la sesión autorizada para negativos. Sin altas ni escritura de negocio en estas pruebas.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Implementar una consulta HTTP autorizada acotada antes de perder estado de sesión | Developer | Helper actual solo devuelve `page/result/close`; tras el guard HttpClient respondió401; no se puede probar 403 | Extender el helper para ejecutar history/confirm en el mismo contexto normal, allowlist exacta, identificadores sintéticos, salida solo HTTP/count, nunca token/body; conservar default del runner |
| Repetir solo los negativos y cerrar rondas T044 | Tester | Login/guard acreditados; sin count ni 403; no se hizo confirm ni escritura | Cuando Developer entregue el método y evidencia, correr las rondas faltantes en sesiones nuevas, por A-MFRIOS y A-SIN-CHAT según vigencia, sin comandos standalone |
| Entregar artefacto específico timeout/recovery QA-RUN-04 | Developer | Revisión documental halló pruebas de redacción, no recibo offline para demora/resolución/no reenvío | Proporcionar salida sintética/fixture con un submit, timeout, recuperación y contador de reenvíos, sin cuenta ni datos |
| Actualizar versión del API observada | Coordinator / Developer | F39 tiene recibo de envío/Swagger; runtime digest no observado | Proveer digest/image ID del servicio efectivo en DEV; no inferir por Swagger ni por huellas Angular |
| Retomar D-005/AC21 dentro del alcance | Tester | Fuera de este addendum; no reejecutado | Identificar versión efectiva disponible y ejecutar solo el par de consultas todavía pendiente |

## Addendum Tester SDD-007-123 — continuación tras helper negativo revisado

**Registro:** 2026-12-08 12:57 -06:00, America/Mexico_City. **Ejecutor:** Tester en procesos propios. Se conserva el addendum previo de bloqueos de helper como historial; el nuevo recibo de Developer `login-dev.mjs` SHA-256 `5F9A2AB4378AC813DBEAA17EE77E22AFB1108915071C8DAABDFEC50202E1E9BC` añadió probes privados dentro de la sesión normal y `myScreensCount` en salida saneada. Se ejecutaron solo escenarios QA pendientes; no se repitieron 22 PASS.

### A-SIN-CHAT y A-MFRIOS — negativo Web separado

El helper ejecutó dentro de cada login un submit y, tras login2xx, envió exclusivamente POST al historial y confirmación con GUID sintéticos inexistentes. El bearer permaneció privado en el helper; las respuestas se cancelaron sin leer bodies. Tester leyó el result saneado:

| Identidad y ronda | Autenticación | my-screens | Guard UI | Historial | Confirmación | Logout / contexto | Altas |
|---|---|---|---|---|---|---|---|
| A-SIN-CHAT, ronda focal AC06 | login200, 1 submit | HTTP200, count0 | `/login` | HTTP403 | HTTP403 | logout200, browser cerrado | 0 |
| A-MFRIOS, T044 R1 | login200, 1 submit | HTTP200, count0 | `/login` | HTTP403 | HTTP403 | logout200, browser cerrado | 0 |
| A-MFRIOS, T044 R2 | login200, 1 submit | HTTP200, count0 | `/login` | HTTP403 | HTTP403 | logout200, browser cerrado | 0 |
| A-MFRIOS, T044 R3 | login200, 1 submit | HTTP200, count0 | `/login` | HTTP403 | HTTP403 | logout200, browser cerrado | 0 |

Hashes de evidencia JSON: `A-SIN-CHAT-automatic-negative-probes.json` `435A42EE956CC663277EB54A2A6F9CD5294D7DEF5CFDA802CE36316619ABF0DA`; `A-MFRIOS-automatic-negative-probes.json` `A08DA4E305AE6E0A16C67DA7F75AF24FFF35AE59257C58F769587715D8578175`; `A-MFRIOS-round-02-negative-probes.json` `06E008653C8536A46F41B5F7CA6F25DF9683EB9D51AEE62F98E85DCE47FED9AC`; `A-MFRIOS-round-03-negative-probes.json` `226DA1FCED239E95BBFA56357B1EF8897A0909D3230247493A453EE12DE5C863`. Los probes de confirmación no enviaron un flujo válido de compañía; el servidor denegó antes de persistencia. No hubo DML, Apply/Reset, cambio de membresía ni escritura de negocio.

**Resultado de versión/contrato observado:** los probes hicieron requests a `http://localhost:4200` y obtuvieron respuestas reales del API DEV por el contexto normal. Esto prueba los estados actuales observados, pero no identifica runtime image digest. Se conserva separadamente la historia anterior del segundo GET `my-screens` 401 y sin conteo; el helper actualizado produce el conteo autorizado y status en la misma ejecución y la sustituye para el caso actual.

### A-CHAT — rondas positivas T044

Ronda1 reutilizada de `evidence/qa-login/tester-chat-command-20261208-01/result.json` (SHA `D10440FD069A32E0607C62B37CAEEE622FF8114DCFF180C3026A035ACCD64B88`); ronda2 `A-CHAT-round-01-detail.json` (SHA `78F3B0196BED90FCFE9E7C1287005335B79F8C10882A3AB8D45C010C07EF9878`); ronda3 `A-CHAT-round-03.json` (SHA `3A86D11EDEC3F85D679E1F5188602F5BDC6B63DD60494E9A10875DECF8705A4A`). En las tres: login200, my-screens200, history200, `/administracion-accesos`, context-clear204/logout200, sesión cerrada; conjunto idéntico de 20 assets, digest agregado `16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9`. Estas rondas cubren autenticación e historial; no crean compañía.

### D-005 / AC21 — dos consultas focales en contextos nuevos

Tester ingresó A-CHAT en dos contextos limpios; cada uno envió una consulta desde el UI y produjo exactamente un `POST /api/RAG-MarVirtual/chat`:

| Consulta | HTTP | Intent | Filtro | Foundry | Versión del API |
|---|---:|---|---|---|---|
| `busca los roles de HINEBA` | 200 | `APPLICATION_ROLE` | No expuesto por modelo/UI | No observado | Sin encabezado de versión; runtime digest no disponible |
| `lista los roles de la aplicación HINEBA` | 200 | `APPLICATION_ROLE` | No expuesto por modelo/UI | No observado | Sin encabezado de versión; runtime digest no disponible |

No se guardó ni imprimió texto de la respuesta. Los hashes del frontend Angular son idénticos a las rondas anteriores; las respuestas de consulta no publican encabezado de API de los nombres inspeccionados. Por tanto las intenciones coinciden, pero el filtrado/corrección del contenido y la asignación de ambos resultados a F39 no se acreditan. Subcaso D-005 permanece PARTIAL.

Evidencia propia: [consulta implícita](evidence/TEST-D005-20261208/implicit.json) SHA `7B78AE7D49127DDFD56ACCCF45C8434C38A6C32CD89458F116359A95927E86D3`; [consulta canónica](evidence/TEST-D005-20261208/canonical.json) SHA `64BF921B919A735905E2B97C786524E3A8423DBA1FB7CC8840F51C158196A3A8`. En ambas: HTTP200, count requests1, intent APPLICATION_ROLE, filtros/Foundry no observables; set Angular20 recursos digest `16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9`.

### Revisión de QA-RUN-04 y QA-RUN-05 (solo documental)

Tester revisó el informe Developer `DEV_REPORT.md`, sección `DEV-T041-20261208`, y `evidence/DEV-t041-20261208/candidate/MarVirtualWeb/src/app/features/login/pages/login-page.spec.ts` SHA `09C40785CE4C91510A9464B58EE5055B3291475CB397163D57B4B6472F8801EC`. Sus aserciones sintéticas cubren POST/GET retrasado hasta15s, cancelación, mensaje/recuperación, ausencia de reenvío, intento posterior solo por submit explícito y continuación tardía del guard sin nuevo GET. Developer reporta13/13 y el candidate permanece aislado/no aplicado a4200. La revisión satisface QA-RUN-04 como revisión documental del offline simulado; no cuenta como ejecución Tester ni validación runtime del login.

Para QA-RUN-05 se revisaron `tools/faro-qa-runner/test/safe-output.test.mjs` SHA `59D8B72CB5B8A51F601424F39EF50A5632A96B3455B3CD1FFB3BB69349A9A326` y `tools/faro-qa-runner/test/negative-authz-probe.test.mjs` SHA `16F604AE32238CFF38652910972C41BF6477D1F5646E71A53F61C69BC8A06713`. Las pruebas sintéticas ejercitan canario, allowlist, bodies cancelados y rechazo de estados no autorizados. Developer reporta17/17; no se ejecutó la suite como Tester.

**Dictamen:** las negativas API A-MFRIOS 3/3 y A-SIN-CHAT 1/1 son PASS por dimensión; conteo vacío, guard, ambos403, logout y cero writes quedaron observados. A-CHAT access/history 3/3 PASS por dimensión. T044 no cambia a PASS global hasta conciliación y requisitos de runtime/QA global; AC06 se conserva PARTIAL por conciliación de versión/alta positiva efectiva. D-005/AC21 permanece PARTIAL por falta de filtro/contenido y API runtime digest. No se tocaron otros 22 casos ni historial QA.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar las dimensiones AC06 y T044 | Coordinator | A-SIN-CHAT negativo1/1, A-MFRIOS negativo3/3, A-CHAT positivo3/3; no altas en las rondas | Mantener dictamen por dimensión y cotejar la evidencia de alta positiva previa antes de elevar AC06/T044 |
| Identificar digest del API de consultas | Developer / Coordinator | No aparece en encabezados del chat; recibo F39/Swagger no demuestra runtime image | Aportar evidencia autorizada del digest activo o mantener API candidata `NO_DISPONIBLE` |
| Completar precisión D-005 | Developer | Dos intent APPLICATION_ROLE; filtro/Foundry no expuestos; texto omitido en evidencia | Entregar señal saneada de filtro o mantener el subcaso como PARTIAL |
| No repetir casos históricos | Tester | Consultas D-005 focales ya corridas; otros subcasos continúan PASS histórico | Esperar el próximo encargo; no repetir seis entidades, QUERY005/006 ni 22 PASS |

## Addendum Tester SDD-007-124 — revisión documental del acuse T032

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Alcance:** revisión documental del requisito T032 y la preparación pre-IN_QA usando únicamente reportes/manifiestos ya disponibles. No se hizo login, lectura de SECRET, acceso a SQL, alta, Reset, ni repetición de casos. **Dictamen del acuse integral:** PARTIAL / T032 continúa bloqueada antes de IN_QA; no acredita READY_FOR_QA ni PASS funcional.

### Evidencia existente por dimensión

- **Angular/candidata:** QA_COVERAGE conserva tres rondas A-CHAT sobre las mismas 20 huellas Angular, digest agregado `16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9`, más rondas negativas A-MFRIOS/A-SIN-CHAT. Esto prueba los resultados por sesión ya descritos, no identifica por sí solo el digest de la API activa. El recibo F39 de envío acredita paquete/Swagger, pero Developer/Coordinator no inspeccionaron el digest o image ID del runtime API; la identidad efectiva API sigue `NO_DISPONIBLE`.
- **Runner:** el preflight local de Developer `dev-preflight-20261208-04/result.json` (SHA-256 `97DB9AB1A2E070F3625B202FE497A2D5D5B7FF3D88DFD5CFE041AEE1B6FD470C`) reportó `PREFLIGHT_READY`, autenticación `NOT_RUN` y autorización `NOT_EVALUATED`. Las rondas Tester ya citadas usaron el helper del runner y están referenciadas en los addenda SDD-007-123. El preflight de Developer no se atribuye como acuse de Tester ni sustituye la comprobación del candidato API.
- **Cuentas:** hay autenticaciones Tester observadas para A-CHAT y sesiones negativas A-MFRIOS/A-SIN-CHAT, con autenticación, guard y autorización API separados en SDD-007-123. Esto acredita accesibilidad de esas identidades en el destino local y los resultados concretos ya reportados; no demuestra Google normal ni convierte el escenario completo de alta positiva en PASS global.
- **Referencias:** el plan de pruebas vigente y la matriz QA_COVERAGE identifican los casos y resultados; los reportes enlazan evidencias por caso. No se encontró en el acuse revisado un manifiesto único que ate cada prueba pendiente a versión de Angular y API, referencias exactas, datos iniciales y condición de limpieza/reset. No se presume que los casos que no requieren reset lo requieran.
- **Fixture/dataset:** `DEV-fixture-manifest.md` (SHA-256 `AAEF3E1FAD56CDDD0E7592B314B408388FDE161AD52A84123C91AFA5A33B0581`) conserva la preparación histórica y declara que no se cargó RunId/base de prueba en esa etapa. Evidencia posterior conserva el fixture PO-021 y rondas Tester sin DML; T045 aún deja ownership/limpieza del fixture bajo conciliación. Por tanto, no hay acuse completo actual de dataset/reset por cada caso que sí lo necesita, ni autorización de Tester para resetear.

### Requisito concreto para desbloquear T032

1. **Developer** entrega recibo verificable de versión Angular/API candidata exacta y digest/image ID del runtime API, o declara formalmente la API `NO_DISPONIBLE` y el alcance de pruebas que queda excluido.
2. **Developer y Coordinator** publican el mapeo por caso de referencias, datos/fixture y necesidad de Reset; para cada caso que requiera datos mutables, agregan manifiesto vigente con RunId, pertenencia/ownership, estado inicial esperado, procedimiento Verify/Reset acotado y resultado de cleanup. Coordinator resuelve la conciliación T045 del ownership PO-021 antes de pedir una operación sobre ese fixture.
3. **Tester** acusa únicamente las dependencias disponibles desde su propio entorno y mantiene cada caso no preparado como BLOCKED/PARTIAL. No se requiere esperar por una prueba independiente que no dependa de fixture/reset.

**Fuentes/hash revisadas:** `tasks.md` (T032), `tests/test-plan.md` (QA-RUN-01/07), `checklists/requirements.md` (CHK014/016/017), `handoffs/WORKFLOW.md` (gate IN_QA), `QA_COVERAGE.md` SHA-256 `8CCB6B5F2ECF48E5A07DF153A305CC9D056523800A2FB5A819268158DE1C3B5A`, `DEV_REPORT.md` SHA-256 `C2511537071B4DAFB7CAA9AE196D9CDA6AEE0BE9661179C17CE736783C6D57EA`, `DEV-candidate-manifest.md` SHA-256 `7A818F8EDB42B37DAD4F752E78CA5EB067C6E46360D0DB6EFAD3C70495C0225A`, y recibo F39 `send-completion.json` SHA-256 `D8FC40BC3C99620AC8A7E30E3FFF1093204344FB6E9B09F21553C3648228F1E6`. El TEST_REPORT fue modificado por este addendum; calcular su nuevo SHA después de guardar.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Identificar runtime API efectivo para la candidata | Developer / Coordinator | Pendiente; F39 solo acredita envío y Swagger | Adjuntar digest/image ID de runtime o registrar `NO_DISPONIBLE` con alcance excluido |
| Completar mapeo caso→referencias/dataset/reset y resolver T045 | Developer / Coordinator | Pendiente para casos que requieren fixture mutable; PO-021 bajo conciliación | Entregar manifiestos/ownership/Verify/Reset acotados; no ejecutar Reset en esta revisión |
| Mantener acuse T032 separado de QA funcional | Tester | PARTIAL/BLOCKED antes de IN_QA; evidencia existente revisada | Acusar cada dependencia cuando tenga evidencia propia; no repetir PASS ni inferir readiness integral |

## Addendum Tester SDD-007-125 — D-005 header Foundry en dos consultas

**Registro:** 2026-12-08 13:54 -06:00, America/Mexico_City. Tester ejecutó una solicitud por cada formulación en contextos A-CHAT nuevos mediante el runner DEV local autorizado. Solo se inspeccionaron status HTTP, intent Angular, header `X-Faro-Agent-Calls` y huellas de recursos Angular; no se leyó ni registró el cuerpo de respuesta ni se consultaron logs. El set de recursos coincide con el ya observado, digest Angular `16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9`.

| Formulación | HTTP | Intent | X-Faro-Agent-Calls | Digest Angular |
|---|---:|---|---:|---|
| `busca los roles de HINEBA` | 200 | APPLICATION_ROLE | 0 | 16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9 |
| `lista los roles de la aplicación HINEBA` | 200 | APPLICATION_ROLE | 0 | 16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9 |

Evidencia saneada: `evidence/TEST-D005-20261208/implicit-agent-calls.json` SHA-256 `4F1764872D817E7003F5CC185913F076B52C906FF559038C3103C3C936FFED43`; `canonical-agent-calls.json` SHA-256 `D7C44782DCC1D529E7FB1A88E3F5AA51132C9FBA430773392EF425EC71C1F63F`. El header observado informa cero llamadas Agent/Foundry para ambas solicitudes. El filtro normalizado continúa NO_DISPONIBLE y el digest runtime API también continúa NO_DISPONIBLE; los dos estados HTTP e intent no acreditan el filtro ni el contenido del catálogo. Se conserva AC21/D-005 como **PARTIAL**.

## Addendum Tester SDD-007-126 — matriz documental de preparación T032

Se añadió [matriz de trazabilidad AC01..24](evidence/TEST-T032-case-readiness-map-20261208.md), SHA-256 `3DE37E8C147903C893ACAA447352A5C7B14D606B6FEB7A0A82B5B2F87C86B13B`. Mapea candidato/versión por capa cuando aparece en evidencia, referencia QA, datos/fixture, manifiesto/reset/propiedad y estado vigente. Marca `NO_DISPONIBLE` o `NO_MAPEABLE` en vez de inferir candidato, ownership o limpieza; identifica el conflicto de numeración de AC21 entre test-plan y QA_COVERAGE. La matriz es una revisión documental, no cambia dictámenes ni ejecuta login, SECRET, SQL, alta, pruebas o Reset. T032 permanece **PARTIAL/BLOCKED antes de IN_QA** mientras falten identidad runtime API, conciliación AC21 y ownership/manifiestos para los casos mutables.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar runtime API y conciliación de AC21 | Developer / Coordinator | `NO_DISPONIBLE`; T032 parcial | Adjuntar identidad runtime verificable y resolver la discrepancia AC21 antes de asociar resultados a una candidata |
| Completar manifiestos/ownership de fixtures mutables | Developer / Coordinator | `NO_MAPEABLE` en los casos indicados; PO-021 bajo conciliación T045 | Vincular cada escenario que requiere reset a RunId, propietario y Verify/Reset acotados; no inferir permiso de Reset |
| Conservar el dictamen T032 | Tester | PARTIAL/BLOCKED antes de IN_QA | Usar la matriz como trazabilidad documental y actualizar solo cuando haya nueva evidencia propia |

## Addendum Tester SDD-007-127 — intento positivo AC06 detenido en el «+»

**Registro:** 2026-12-08, America/Mexico_City. Sesión propia con A-CHAT en `http://localhost:4200`, login HTTP200, acceso al chat observado y cierre normal context-clear204/logout200. El conjunto observado tenía20 recursos Angular; `main.js` SHA `D6CA88E300DF26AD7743EF852F24C00EC9D352A6DE116001A8A104EA92026B06`. Runtime API: `NO_DISPONIBLE` (no se atribuye F39).

Se intentó el único flujo Angular de alta autorizado. Al hacer clic en el botón accesible «Dar de alta una compañía», el campo no quedó con el comando exacto y el helper detuvo la ejecución con `PLUS_COMMAND_NOT_PREPARED`. Se cumplió la regla de detener y no reintentar: no se envió chat, no se capturaron datos, no hubo resumen ni confirmación; `operationId=null`, sin solicitudes de chat/alta (`httpEvents=[]`) y sin escritura de negocio. El código/nombre sintéticos no sensibles preparados para esta prueba fueron `TST07_7F7EB7E56D0A4A2A86D6745582CCC1EE` / `QA SPEC007 20261208 5910092C19E74AF6982472E999FCEB21`; no se enviaron y no se creó una fila, por lo que no se ejecutó SELECT de compañía ni se afirma CompanyApplications=0 para un ID inexistente. No hubo reset/restauración. PO-029 permite conservar altas de prueba; esta ejecución no produjo una.

Evidencia: `evidence/TEST-AC06-positive-20261208/result.json` SHA-256 `5A3CF35CE7882549F494262EF7E68089AB8C3319DE8245EA17CC7C19243A2867`. Dictamen de esta tentativa: **BLOCKED antes del primer envío**, no PASS de alta positiva. AC06 sigue **PARTIAL**; la brecha de confirmación positiva y de ausencia de asignaciones por ID permanece abierta. El error observado no identifica aún si el control fue rechazo de producto o interacción; Developer debe resolver por qué el click accesible no preparó el comando. Coordinator/Developer deben entregar una vía reproducible del botón y una verificación read-only exacta después de que Tester ejecute una sola confirmación válida.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Diagnosticar «+» sin reenviar ni registrar | Developer | Tester observó `PLUS_COMMAND_NOT_PREPARED`; ningún mensaje se envió | Explicar causa y proponer reproducción acotada; no alterar datos ni cambiar login/permisos |
| Verificación exacta por código e ID | Coordinator / Developer | No existe fila de esta tentativa; no hay ID que consultar | Preparar SELECT read-only parametrizado por código para uso después de la única alta futura; devolver solo fila única/estado y conteos de vínculos |
| Continuar AC06 positiva | Tester | PARTIAL; sesión cerrada; ningún alta creada | Esperar resolución/acción del Coordinator, luego ejecutar una única alta si el flujo queda listo |

## Addendum Tester SDD-007-128 — retest focal del «+» AC06

**Registro:** 2026-12-08, America/Mexico_City. Nueva sesión QA propia con A-CHAT; login HTTP200. En localhost:4200 verifiqué el source map servido de `access-admin-page.ts`: coincidió con SHA anunciado por Developer `3A67C329BE06FF6E264262B684E15B0BABFA8CA90CB8D04B56E328D50DC8F88E`; el navegador cargó27 recursos Angular y `main.js` SHA `5ABAB1F0026E1518CCBDF0A45FF9E8A3752E6D4D4FAAA0C0B739CA8ABEE51323`. API runtime digest: `NO_DISPONIBLE`.

El único clic focal del botón «Dar de alta una compañía» volvió a terminar con `PLUS_COMMAND_NOT_PREPARED`: el campo no tomó el comando exacto. Me detuve antes de Enviar según el criterio del encargo. No hubo solicitud de chat/alta, resumen, confirmación ni fila en DB; `operationId=null`, `requestStatusEvents=[]`. Código/nombre sintéticos generados, no enviados: `TST07_DE54A57545F14FA0B4A7B565A9DA690B` / `QA SPEC007 RETEST 20261208 4EAC5DAAB2E0405BBA850148EC06F26E`. Cierre normal context-clear204/logout200; no Reset y no se necesita SELECT por ausencia de fila. Registro retenido en DB por PO-029: **no aplica**, ninguna compañía fue creada.

Evidencia: `evidence/TEST-AC06-positive-retake-20261208/result.json` SHA-256 `8490AAE03C306A24D4F7FCF17B66286A56896C3E83FC4A0BC477CD18932D36E5`. Dictamen de esta tentativa: **BLOCKED antes de enviar**. La identidad del source confirma que se sirvió la corrección anunciada, pero no se observa que el evento «+» prepare el comando. AC06 queda **PARTIAL**; persiste la brecha de alta positiva y la verificación de CompanyApplications por ID no es aplicable mientras no exista fila. No se repitió el clic.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Investigar por qué el «+» no actualiza el borrador pese al source corregido | Developer | Dos intentos focales con `PLUS_COMMAND_NOT_PREPARED`; source anunciado verificado en el segundo | Diagnosticar causa sin emitir altas ni cambiar permisos/login; informar arreglo y pasos de QA |
| Preparar verificador read-only parametrizado | Coordinator / Developer | Pendiente para una futura fila; ninguna de estas tentativas creó compañía | Mantener el SELECT acotado para comprobar una única fila y CompanyApplications=0 después de un commit válido |
| Repetir AC06 positiva | Tester | Bloqueado, sesión cerrada y sin escritura | Esperar nuevo handoff de corrección; después hacer un único retest focal |

## Addendum Tester SDD-007-129 — precondición de ruta del retest AC06

**Registro:** 2026-12-08, America/Mexico_City. Se abrió una sesión QA propia A-CHAT con el helper autorizado en `http://localhost:4200`. El helper observó `loginStatus=200`, pero no confirmó la precondición conjunta de autenticación efectiva/ruta al CHAT y detuvo el escenario con `LOGIN_OR_CHAT_NOT_CONFIRMED`. El resultado no conserva el subcampo que permitiría distinguir ruta no alcanzada de estado de sesión; por ello no declaro acceso efectivo ni un fallo específico de producto.

El botón «+» no se pulsó; source SHA no comprobado en esta sesión. No se envió chat, no hubo solicitudes de chat/alta, `operationId=null`, no hubo escritura y el código/nombre sintéticos generados no se enviaron: `TST07_19E9CC644BED4E668FDACA5B0F141AAC` / `QA SPEC007 RENDER 20261208 DD997FB41D2C43DD84D0327D70B6DA66`. No hay compañía/ID para SELECT; no hice reset. Cierre: logout200, contexto cerrado; `contextClearStatus=null` porque no se observó que la ruta autenticada lo requiriera. La API runtime permanece `NO_DISPONIBLE`.

Evidencia: `evidence/TEST-AC06-positive-render-20261208/result.json` SHA-256 `6FB282A86034A740071A330E9B886412BCD34A57299B63A3400D326342633DE3`. Dictamen de este intento: **BLOCKED antes del clic**. AC06 permanece **PARTIAL**. No abrí otra sesión ni reintenté. Para seguir, Coordinator/Developer deben identificar por qué el helper con login HTTP200 no confirmó el acceso efectivo/ruta; Tester requiere un nuevo handoff focal en un turno separado, sin reutilizar esta sesión cerrada.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Diagnosticar la precondición de ruta posterior al login | Developer / Coordinator | Login HTTP200; CHAT/ruta no confirmado por helper; error `LOGIN_OR_CHAT_NOT_CONFIRMED` | Identificar la condición exacta y entregar evidencia saneada, sin pedir credenciales ni cambiar permisos |
| Mantener resultado por dimensión | Tester | PARTIAL/BLOCKED antes del clic; cero solicitudes/altas | Conservar el intento separado de las dos fallas del botón y no reintentar en esta sesión |
| Continuar la alta positiva | Coordinator | Requiere confirmar primero la ruta/sesión en un turno focal nuevo | Reasignar Tester solo tras resolver la etapa previa; posteriormente solicitar verificación read-only del ID si se confirma una fila |

## Addendum Tester SDD-007-130 — AC06 positivo tras espera del render

**Registro:** 2026-12-08, America/Mexico_City. Sesión nueva A-CHAT en localhost:4200; dimensiones observadas por separado: authentication `AUTHENTICATED` / login200, my-screens200 con count1, ruta `/administracion-accesos`, historial200 y autorización `HISTORY_ALLOWED`. El «+» se pulsó una vez; tras espera acotada del render, el campo mostró el comando exacto. No se envió el comando hasta observarlo y se verificó que el clic no había generado solicitudes.

Se envió el comando, se capturaron código/nombre sintéticos, se observó el resumen vigente y se aceptó una sola vez. Resultados: command HTTP200, capture HTTP200, summary exacto, confirm HTTP200 y mensaje visible `Compañía … registrada. No se asignaron aplicaciones ni accesos.`. Estado de flujo COMMITTED_SUCCESS y cleanup context-clear204/logout200. El código y operationId se entregaron al Coordinator en handoff privado para el SELECT acotado; no se incluyen en este reporte ni en la evidencia saneada. PO-029 permite que la fila permanezca en la base de pruebas; no hice Reset.

**Dictamen por dimensión:** autenticación PASS; acceso CHAT PASS; «+»/comando sin envío PASS; captura/resumen PASS; confirmación de servidor/mensaje de éxito PASS. Verificación de código/ID único y `CompanyApplications=0` **PENDIENTE** del SELECT read-only solicitado al Developer; no se afirma cero asignaciones por base todavía. Digest runtime API `NO_DISPONIBLE`, por lo que no atribuyo la respuesta a F39. AC06 permanece **PARTIAL** hasta ese cotejo independiente de datos.

Evidencia propia saneada: `evidence/TEST-AC06-positive-dimensions-20261208/result.json` SHA-256 `EF34162411562F4E030B1D9C7E8E35DEEF9D92BA30DCC3802243F3F800BEC677`. El artefacto omite el código y operationId y solo registra que se entregaron en el handoff privado. No se repitieron casos previos, no se consultó el catálogo por chat y no se ejecutaron SQL/Reset desde Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Verificar fila única y cero vínculos | Developer | Alta HTTP200 COMMITTED; SELECT read-only pendiente | Consultar por el código recibido en handoff privado; devolver solo coincidencia única/activa y conteo CompanyApplications=0 por ID real; sin DML ni Reset |
| Conciliar resultado AC06 | Coordinator | UI/server positivos PASS por dimensión; persistencia/asignaciones pendientes | Adjuntar resultado saneado del SELECT y conservar API runtime `NO_DISPONIBLE` si no hay digest |
| Mantener alcance del QA | Tester | No repetir AC anteriores; alta sintética persistente por PO-029 | Esperar el cotejo read-only; AC06 continúa PARTIAL hasta evidenciar ausencia de vínculos |

## Addendum Tester SDD-007-132 — cotejo documental post-commit AC06

**Registro:** 2026-12-08, America/Mexico_City. Se cotejó la verificación post-commit de Developer en `DEV_REPORT.md`, SHA-256 `1A2E9486DD3554F22BF9B0403FB496A41A9AC719C64F89C4221926C4096865F2`, con el recorrido Angular propio SDD-007-130 y los negativos API previos de SDD-007-123/test-plan AC-007-06. No se repitió la alta, no se consultó DB y no se usó la credencial ni el código del handoff en esta revisión.

| Dimensión AC06 | Resultado cotejado | Evidencia/origen | Dictamen Tester |
|---|---|---|---|
| Control A-CHAT | Login autenticado, acceso al chat/historial permitido, comando preparado sin envío, captura/resumen, confirmación HTTP200 y éxito visible | Tester SDD-007-130, `evidence/TEST-AC06-positive-dimensions-20261208/result.json` SHA `EF34162411562F4E030B1D9C7E8E35DEEF9D92BA30DCC3802243F3F800BEC677` | PASS por recorrido UI/API observado |
| Persistencia/unicidad/aislamiento | Una fila activa y cero `CompanyApplications` para el identificador correlacionado al handoff privado | SELECT parametrizado read-only ejecutado por Developer; solo conteos/estado se reportaron en DEV_REPORT | Corroboración Developer, no ejecución SQL de Tester; completa la evidencia de estado requerida sin revelar código/ID |
| Negativos de acceso | A-SIN-CHAT autenticó y fue denegado por el API (403); la llamada sin sesión obtuvo401; no hubo altas/escrituras en esos probes | Tester SDD-007-123, evidencia negativa API y dimensión de autorización | PASS por dimensión negativa |
| Identidad API runtime | No disponible | Digest/image ID/tag del API no quedó correlacionado; F39/Swagger v1 no bastan | Limitación de trazabilidad, no criterio funcional AC06; no atribuir el PASS a F39 |
| AC06 | Criterios funcionales observados/corroborados en el host local de QA y base DEV autorizada | Evidencia Tester positiva/negativa más corroboración read-only Developer | **PASS para AC-007-06**; no implica QA global listo ni identidad/versionado API acreditados |

Correlación: el SELECT de Developer usó el código sintético recibido por handoff privado y reportó únicamente `CompanyRowCount=1`, `IsActive=true`, `CompanyApplicationsCount=0`; Tester no reproduce ni conserva ese código. El resultado cierra la única condición de estado que SDD-007-130 había dejado pendiente. La fila se conserva por PO-029. La limitación de digest API continúa registrada en T036 y no se extiende al estado funcional AC06.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conservar cierre funcional AC06 | Coordinator | Evidencia positiva Tester, negativos Tester y SELECT read-only Developer cotejados; runtime API digest sigue NO_DISPONIBLE | Marcar AC06 PASS en cobertura por criterio, preservando la limitación de versión y sin atribuir F39 |
| Mantener pendientes globales | Coordinator / Developer | D-005/AC21 sigue PARTIAL por filtro runtime y digest API no acreditados | Resolver solo con señal read-only correlacionada; conservar los demás históricos sin repetición |

## Addendum Tester SDD-007-131 — cotejo documental Developer T036/D-005

**Registro:** 2026-12-08, America/Mexico_City. Revisión documental; no se repitieron consultas, no se abrió sesión ni se inspeccionó la respuesta de chat. Se cotejó `DEV_REPORT.md`, sección «T036 / D-005 / AC21 — observabilidad efectiva y versión API», SHA-256 `9D73EA11974F49F3D7D2A43E7245F7852C525F973DB715D64CCB55E0EA64B801`, con los criterios D-005/AC21 del SPEC/test-plan y la evidencia propia SDD-007-125.

| Dimensión | Estado Tester | Qué acredita la evidencia | Límite vigente |
|---|---|---|---|
| HTTP/intent | OBSERVADO: 200 y `APPLICATION_ROLE` en ambas solicitudes | Requests reales de las dos formulaciones en contextos A-CHAT separados | No acredita respuesta/catálogo; body no fue leído ni guardado |
| Foundry | OBSERVADO: `X-Faro-Agent-Calls=0` en ambas | Header de respuesta observado por Tester, en `implicit-agent-calls.json` y `canonical-agent-calls.json` | No acredita el filtro SQL ni que el código inspeccionado corresponda al runtime |
| Filtro `ApplicationQuery` | INFERENCIA DE FUENTE, no observado en runtime | Fuente local revisada por Developer normaliza a `APPLICATION_ROLE/LEFT_TO_RIGHT` y pasa el código oficial de aplicación como `ApplicationQuery`; tests sintéticos locales respaldan esa ruta | Ningún recibo correlaciona esas solicitudes con el valor recibido por `MARVIRTUAL.Chat_ExploreAccess`/SP; por tanto parámetro runtime NO_DISPONIBLE |
| Versión API efectiva | NO_DISPONIBLE | Swagger accesible reporta contrato `v1`; F39 es recibo de envío; digest de Angular identifica el cliente | No hay image ID/digest/tag correlacionado con el API que atendió las solicitudes. `v1`, F39 y SHA Angular no son versión de runtime Mantarraya |
| Dictamen D-005/AC21 | PARTIAL | Se confirmó ausencia de llamada Agent/Foundry y la intención observada | Mantener PARTIAL hasta evidencia runtime del filtro y vínculo verificable de versión/API activa; no atribuir el resultado a F39 |

Evidencia propia SDD-007-125: `evidence/TEST-D005-20261208/implicit-agent-calls.json` SHA-256 `4F1764872D817E7003F5CC185913F076B52C906FF559038C3103C3C936FFED43`; `canonical-agent-calls.json` SHA-256 `D7C44782DCC1D529E7FB1A88E3F5AA51132C9FBA430773392EF425EC71C1F63F`. Ambos registran `X-Faro-Agent-Calls=0`. Revisión documental no cambia históricos ni los otros 22 PASS.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar filtro efectivo y versión API | Developer / custodio API/DEV | Código/test local solo permite inferencia; `ApplicationQuery` runtime e image digest/tag no acreditados | Proveer recibo de solo lectura que correlacione request opaco con filtro aplicado y versión/digest que atendió API; sin instrumentar o elevar acceso sin aprobación |
| Conservar dictamen del subcaso | Tester / Coordinator | AC21 PARTIAL; Foundry=0 sí está observado | Mantener separados el header runtime, inferencia de fuente y versión no disponible; no repetir consultas |

## Addendum Tester SDD-007-133 — revisión de correlación en evidencia D-005

**Registro:** 2026-12-08, America/Mexico_City. Revisión documental limitada a `implicit-agent-calls.json`, `canonical-agent-calls.json` y los archivos enlazados `implicit.json` / `canonical.json`. No se repitieron consultas ni se accedió al navegador o a SECRET.

Los dos artefactos con headers conservan solo consulta, HTTP200, `APPLICATION_ROLE`, `xFaroAgentCalls=0` y digest Angular. Los resultados base identifican `A-CHAT`, URL/ruta y huellas de recursos Angular, pero `apiVersionHeaders={}`, `filter=NOT_EXPOSED_BY_CHAT_RESPONSE_UI` y `foundry=NOT_OBSERVED`; ninguno incluye correlation/trace ID. El directorio contiene los dos runners de Tester, pero no una traza de API correlacionada. Por tanto, estos artefactos no unen las solicitudes a un API image/version/digest, no prueban el `ApplicationQuery` recibido por el SP y no prueban que CompanyQuery/SubjectQuery/ScreenQuery fueran nulos. La fuente de Developer continúa siendo solo inferencia de implementación local; esos valores efectivos siguen `NO_DISPONIBLE`.

Hashes cotejados sin cambios: `implicit-agent-calls.json` `4F1764872D817E7003F5CC185913F076B52C906FF559038C3103C3C936FFED43`; `canonical-agent-calls.json` `D7C44782DCC1D529E7FB1A88E3F5AA51132C9FBA430773392EF425EC71C1F63F`; bases `implicit.json` y `canonical.json` conservan sus metadatos previamente archivados. Esta revisión no cambia PASS/PARTIAL: D-005/AC21 permanece **PARTIAL**.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar traza/filtro runtime D-005 | Developer / custodio API/DEV | Artefactos históricos no contienen ID correlacionable, parámetros SP ni versión/digest API | Aportar una fuente read-only ya autorizada que enlace esos datos a un request; conservar PARTIAL si no existe |
| Preservar resultados de Tester | Coordinator | Revisión documental concluida; cero ejecuciones nuevas | Mantener los hashes y el dictamen vigente sin reabrir sesiones |
