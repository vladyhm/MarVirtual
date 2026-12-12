# Matriz de pruebas — SPEC 005 Explorador de accesos (L3)

**Estado del SPEC:** `CLOSED` por excepción PO, `PO-005-CLOSE-001`; no equivale a `QA_PASSED`.
**Estado:** retest independiente actualizado el 2026-12-02. T005-22/31 visual
PASS por Tester; T005-32/33 y T038 PASS en copia limpia; T034 PARTIAL, T043
BLOCKED. Véase
`handoffs/005-explorador-accesos/TEST_REPORT.md` y la evidencia enlazada abajo.
Las secciones de ejecuciones previas conservan su valor histórico; la
«Reconciliación dirigida de cierre» posterior es la fuente de estado vigente.

| ID / criterio | Capa mínima | Entorno / versión | Cuenta / rol | Datos o equipo | Preparación y reinicio | Resultado esperado | Evidencia / responsable |
|---|---|---|---|---|---|---|---|
| T005-01 Compañías→Aplicaciones y regreso | Integración SP + E2E chat | SQL DEV y candidato Mac; SHA por fijar | Faro admin QA autorizado | Dos compañías consultables por el mismo operador; app exclusiva y compartida; vínculos activos/inactivos sintéticos | Seed/reset controlado por Development; iniciar sesión con permiso chat; consultar cada compañía; limpiar sólo fixtures | La API autoriza ambas solicitudes; ambas direcciones respetan `CompanyApplications`, excluyen vínculos inactivos y «Todas» no sale del alcance del permiso. El operador puede consultar las dos compañías | Respuestas cotejadas con SP y comprobación de autorización API; Development y Tester |
| T005-02 Aplicaciones→Pantallas / Pantalla→Aplicaciones | Integración SP + E2E | DEV/candidato fijado antes QA | Faro admin QA | Dos apps con pantallas activas e inactivas sintéticas | Mismo seed/reset T005-01 | Pertenencia coincide en ambos sentidos; pantallas inactivas se excluyen; no se inventa estado de actividad para entidades sin columna | Resultados SP y chat; Development/Tester |
| T005-03 Pantallas→Roles / Rol→Pantallas | Integración SP + E2E | DEV/candidato fijado | Faro admin QA | Pantalla ligada a dos roles y otra sin vínculo | Seed/reset de relaciones; no modificar catálogo real | Relaciones bidireccionales exactas, sin crear concesiones | Comparación SQL/chat; Development/Tester |
| T005-04 Roles→Usuarios / Usuario→Roles | Integración SP + E2E | DEV/candidato fijado | Faro admin QA | Usuario sintético con varios roles en dos apps | Seed/reset; elegir explícitamente app al restringir | Roles agrupados por aplicación; la selección limita resultados | Transcripción sintética y filas esperadas; Development/Tester |
| T005-05 Aplicaciones→Usuarios / Usuario→Aplicaciones | Integración SP + E2E | DEV/candidato fijado | Faro admin QA | Usuarios/cuentas activas e inactivas y membresías `ApplicationUsers` activas/inactivas, con/sin roles | Seed/reset sintético; consultar por ambas direcciones | Excluir usuarios/cuentas y membresías inactivos usando sus columnas; la respuesta conserva separado el estado de cuenta y el de membresía para filas retornadas. No se infiere `IsActive` para Roles/UserRoles | JSON/respuesta sanitizados cotejados con estado fixture; Development/Tester |
| T005-06 Usuarios→Dispositivos / Dispositivo→Usuario | Integración SP + E2E y revisión de payload | DEV/candidato fijado | Faro admin QA | Registros sintéticos; no usar token real | Seed/reset; payload inspeccionado; nunca usar SP FCM | Sólo registros activos: `IsActive`, `AppVersion` y `LastSeen` como última alta/actualización del registro de notificaciones (hora local SQL); excluye inactivos, token e InstallationId, no afirma sesión activa | Aserción de campos/ausencia de secretos y respuesta; Development/Tester |
| T005-07 Continuación Compañías→Apps | E2E Angular | Mac DEV vía `http://localhost:4200`; build/SHA fijado | Faro admin QA | Fixture T005-01 | Reiniciar conversación sintética; preguntar compañías, elegir una | Responde catálogo autorizado y continúa con apps de compañía seleccionada | Captura/transcripción y cotejo SP; Tester |
| T005-08 Buscar usuario→Roles | E2E Angular | Mismo candidato T005-07 | Faro admin QA | Usuario sintético único con roles multiaplicación | Reset chat/fixture; buscar sujeto y luego decir Roles | Conserva sujeto, agrupa por app y no solicita una ruta fija | Transcripción; Tester |
| T005-09 Homónimos / búsqueda por nombre de usuario | Contrato API + E2E Angular | Candidato DEV fijado | Faro admin QA | Dos usuarios activos distintos cuyos correos contienen `vladyhm`: `vladyhm (vladyhm@gmail.com)` y `testdeusuario (vladyhm@hotmail.com)` | Reset chat/fixture; preguntar «Busca al usuario vladyhm»; inspeccionar intención y respuesta antes de elegir | Conserva `vladyhm` como filtro; muestra sólo las dos cuentas coincidentes con «Encontré varias cuentas que coinciden. Indica el nombre de usuario:» y sus nombres de usuario; nunca lista las 66 cuentas ni mezcla/expone sus accesos antes de elegir | Transcripción exacta, intención normalizada y prueba de alcance del resultado; Development/Tester |
| T005-10 Nombres literales del catálogo | E2E Angular | Candidato fijado | Faro admin QA | Aplicaciones activas del catálogo DEV | Seed/reset; preguntar por el nombre que aparece en catálogo | Usa nombres/códigos tal como están; no infiere alias Web/App; aclara sólo si la búsqueda produce más de una coincidencia | Transcripción y catálogo; Tester |
| T005-11 Cambio de compañía/app limpia selección | E2E Angular | Candidato fijado | Faro admin QA | Fixture con sujetos incompatibles entre apps/compañías | Nueva conversación, cambiar selección durante recorrido | Elimina contexto incompatible y vuelve a resolver alcance | Transcripción; Tester |
| T005-12 Permiso de chat permite filtrar dos compañías | Integración API/SP + E2E Angular | SQL DEV/candidato fijado | Faro admin QA con permiso vigente de chat | Dos compañías sintéticas, una app exclusiva por compañía y una compartida | Seed/reset T005-01; sesión autorizada; preguntar por cada compañía en la misma conversación; reiniciar fixture | API autoriza ambas solicitudes antes del SP; el filtro de compañía no limita la identidad del operador; SP devuelve sólo apps activas habilitadas para cada compañía | Requests/respuestas y llamadas API/SP cotejadas; Development/Tester |
| T005-13 Membresía/roles/pantallas efectivos | Integración SP + E2E | DEV/candidato fijado | Faro admin QA | Miembro sin rol, rol sin pantalla efectiva, pantallas solapadas entre roles | Seed/reset; comparar `Chat_QueryUserAccess` con `Auth_GetUserScreens` | Regla canónica conserva elegibilidad, devuelve cada pantalla una vez y equivale al recorrido Usuario→Apps→Pantallas | Prueba paridad; Development/Tester |
| T005-14 Dispositivo no es sesión / no filtra token | Prueba contrato + seguridad | DEV aislado/candidato fijado | Faro admin QA | Registro con token centinela sintético | Seed/reset; revisar body, logs sanitizados y salida | No token/secret; respuesta lo denomina registro, no sesión | Aserciones automáticas; Development/Tester |
| T005-15 Sin resultados vs no autorizado vs SQL error | Integración API/SQL + E2E | Harness DEV aislado/candidato fijado | Admin QA, usuario sin permiso y sesión vencida | Objeto inexistente; operador sin permiso; fallo SQL controlado | Reiniciar harness y fixture antes de cada subcaso | Estados distintos; Mantarraya rechaza antes de Foundry y del SP que trae datos; error no afirma existencia ni inventa resultados | Status/body, contador de llamadas a Foundry/SP y logs sanitizados; Development/Tester |
| T005-16 Solicitud de escritura / intención inválida | Prueba classifier/API | Tests aislados y candidato fijado | Faro admin QA | Solicitud sintética de asignar acceso y salida Foundry malformada | Reset de fake Foundry; asegurar espías de repos/SP | Rechaza cambios; salida inválida no invoca consulta SQL | Test de contrato y contador de llamadas; Development/Tester |
| T005-17 Falta de autorización / URL directa | Prueba API autenticada | Mac DEV/candidato fijado | No-admin y sesión expirada | Sesiones de prueba segregadas | Preparar sesiones por canal autorizado; reiniciar login entre casos | Endpoint deniega en servidor; Angular guard no es el único control | Status/body sin PII y evidencia UI; Tester |
| T005-18 Foundry 429, timeout, 5xx | Unit/integración con harness aislado | API tests + candidato DEV con stub aislado | Faro admin QA | Respuestas controladas del harness | Restaurar stub a estado normal después de cada caso; no afectar Foundry compartido | Error controlado, sin respuesta inventada; salud normal después del reset | Logs y test result; Development/Tester |
| T005-19 Historial máximo tres y aislamiento por operador/conversación | API/SQL + E2E | DEV/candidato fijado | Dos administradores Faro QA con permiso vigente y alcance equivalente | Historiales sintéticos de 0,1,3,4 conversaciones; contextos distintos por conversación | Seed/reset por operador; abrir/reabrir conversaciones de ambos; consultar listas e historial; eliminar fixture | Conserva hasta tres conversaciones recientes por administrador y el contexto de cada conversación; nunca mezcla operador/conversación | Respuestas sanitizadas, aserción de aislamiento y orden; Development/Tester |
| T005-20 Retiro de diagnóstico independiente | Contrato/classifier + E2E | Candidato exacto fijado | Faro admin QA | Pregunta antigua «¿Qué accesos tiene Ana?» y fixture sintético | Reset conversación; revisar catálogo de intents, UI y llamadas | No existe opción/intent/camino independiente; la respuesta requiere recorrido Usuario→Apps→Pantallas | Inspección y transcripción; Tester |
| T005-21 Regresión de paridad recorrido/directa | Integración SP + E2E | DEV/candidato fijado | Faro admin QA | Usuario sintético con dos roles concediendo una misma pantalla | Seed/reset; comparar la ruta única del explorador y SP canónico | Sólo el recorrido nuevo devuelve la pantalla una vez; no permanece función paralela | Query fixture y conversación; Tester |
| T005-22 Fidelidad visual sin cambio y autoajuste web | Comparación visual y DevTools independiente | Navegador; viewport web de escritorio y viewport web estrecho; candidato fijado | Admin QA sintético; estado limpio | Figma `18:336`, capturas Faro aprobadas y mapa del Plan | Preservar originales; ejecutar y capturar ambos viewports, sin datos reales | Cotejo escritorio con referencia y en viewport estrecho adaptación sin overflow externo, orden y acceso a seis tarjetas; no implica app móvil ni rediseño | **PASS Tester 2026-12-02**; capturas/valores en `evidence/t028-tester-20261202-run2/`; ver TEST_REPORT. Development/Tester |
| T005-23 Revocación durante la conversación | Integración API/SP + E2E Angular | DEV/candidato fijado | Admin Faro QA con permiso inicialmente vigente | Dos compañías y consulta/seguimiento pendiente | Seed/reset; iniciar conversación autorizada, obtener primer resultado, revocar membership/permiso por fixture controlado, enviar siguiente seguimiento; restaurar estado sólo con reset aprobado | Mantarraya revalida el permiso en el siguiente turno y rechaza antes del SP de datos; no devuelve resultado del contexto previo | Status/body y contador de invocaciones SP/Foundry; Development/Tester |
| T005-24 Expiración/cierre de sesión y selección incompatible | Integración de contexto/API + E2E | DEV/candidato fijado; reloj controlable o TTL de prueba aislado | Admin Faro QA | Conversación con usuario, aplicación y compañía sintéticos | Seed/reset contexto; seleccionar usuario; caducar contexto y repetir «Roles»; reiniciar login y repetir tras logout; cambiar compañía/app; limpiar datos | Tras caducidad/logout, «Roles» pide elegir usuario; al cambiar compañía/aplicación descarta selecciones incompatibles. El permiso se vuelve a validar antes de datos | Estado del contexto y requests/response; Development/Tester |
| T005-25 Reemplazo de contexto y fallo sin respuesta antigua | Integración SP/contexto + E2E | DEV/candidato fijado con fixture de error aislado | Admin Faro QA | Usuarios sintéticos Vladimir y Ana; roles distintos; SP que devuelve error controlado en una consulta inválida | Reset; seleccionar Vladimir, luego seleccionar Ana; preguntar «Roles»; repetir con operación inválida sobre la última selección; reiniciar contexto/fixture | La última selección válida sustituye a la anterior; «Roles» trae sólo roles de Ana. Si la operación nueva falla, Mantarraya comunica error del SP y no entrega datos de Vladimir ni de otra selección previa | Transcripción sintética, resultado/error SP y aserción de no respuesta previa; Development/Tester |
| T005-26 Seguimiento determinista sin llamada adicional a Foundry | Prueba de contrato/API con contador o proveedor simulado + E2E | Tests aislados y candidato DEV | Admin Faro QA | Conversación sintética con selección de usuario | Reset contador; preguntar «Busca a Vladimir»; dejar contexto resuelto; capturar contador; escribir «Roles»; comparar contador | El seguimiento usa contexto guardado y genera cero llamadas adicionales a Foundry; API/SP siguen validando autorización | Contador/spy del proveedor, correlación de API/SP y transcripción; Development/Tester |

### Presentación común — FR-021 / SC-013

Entorno base: Angular DEV mediante proxy al candidato de la Mac. Development
fija URL, build, SHA y versión SQL, entrega cuentas Faro admin QA por canal
autorizado y prepara fixtures sintéticos, resultados esperados y reset. Tester
acredita desde su entorno acceso al candidato, login y un reset representativo
antes de la ejecución. Las filas están pendientes de ejecución.

| ID y criterio | Capa | Datos y preparación con reset | Resultado esperado | Responsable y evidencia |
|---|---|---|---|---|
| T005-27 Doce direcciones, consulta directa y seguimiento | Angular E2E | Reusar fixtures T005-01 a T005-06. Por cada relación ejecutar ambos sentidos en consulta directa y en un turno posterior a elegir el origen. Reiniciar conversación y fixture entre recorridos. | Para la misma selección, directa y seguimiento muestran los mismos elementos. Un elemento por línea y cada contexto una vez. Los listados sin grupo se presentan como lista simple. | Development prepara. Tester registra transcripción y cotejo con resultados esperados por dirección. |
| T005-28 Grupos, estados y nombres repetidos | Contrato API y Angular E2E | Fixture con dos grupos, dos identidades con igual nombre visible, atributos comunes y variables, y estados distintos permitidos por el contrato; si SQL solo devuelve activos para la relación, comprobar la separación de estados con fixture controlado de contrato. Reiniciar fixture antes del recorrido y limpiar al terminar. | No se fusionan identidades distintas. Los atributos comunes aparecen una vez por grupo. Los variables y el estado de cada resultado aparecen en su propio nivel. Se mantienen filtros de actividad. | Development prepara y prueba contrato. Tester coteja respuestas, conteos e identidades esperadas sin publicar IDs. |
| T005-29 Detalle, ambigüedad y vacío | Angular E2E y contrato | Preparar un campo técnico permitido, un campo prohibido, dos homónimos y un filtro sin coincidencias. Reset antes de cada caso; repetir consulta con y sin petición explícita de detalle. | El detalle permitido se muestra solo cuando se pide. Los campos prohibidos siguen ausentes. La ambigüedad pide el dato mínimo y el vacío no tiene encabezados de resultados. | Development prepara. Tester conserva texto y respuesta estructurada sanitizados. |
| T005-30 Continuaciones, reapertura y límites de Foundry | Contrato y Angular E2E | Fixture con una continuación válida, otra no disponible y un mensaje histórico sin proyección. Abrir historial y repetir con un turno nuevo. Usar proveedor simulado y reiniciar el contador y las conversaciones. | Las sugerencias mostradas se pueden ejecutar. El mensaje nuevo conserva su formato al reabrir y el histórico conserva su texto. Foundry no recibe filas ni produce elementos de presentación. | Development prepara fixture y captura sanitizada del contrato. Tester prueba la reapertura y coteja el proveedor aislado. |
| T005-31 Componentes aprobados | Cotejo web independiente | Captura aprobada de la burbuja y mapa visual del Plan. Abrir el mismo estado con respuestas estructuradas en escritorio y viewport web estrecho. Reiniciar conversación para reproducir. | Se conservan burbuja, botones, componentes, colores y tipografía aprobados. La presentación se adapta al tamaño de la ventana. | **PASS Tester 2026-12-02**; misma evidencia T005-22, colores/tipografía computados y capturas persistidas en `evidence/t028-tester-20261202-run2/`. |
| T005-32 Descripción directa del rol `User` | Angular en navegador aislado; mock API controlado | Build candidato Angular con hash registrado por el harness. El runner elige un puerto loopback libre y crea perfil temporal limpio de Chromium/Chrome; sin Google, API DEV, Foundry ni SQL real. Fixture sintética: consulta «Dame la descripción del ROL User» y respuesta estructurada con rol `User`, descripción `Descripción sintética del rol público`, aplicación `SPEC005PQA_APP_A`; no hay cuenta sintética con UserName `User`. Preparar/reiniciar con el comando T038; borrar perfil temporal al finalizar. | La burbuja muestra la descripción del rol. No clasifica `User` como usuario, no muestra coincidencias de cuentas y conserva el componente/estilos aprobados. | T038: Development prepara y smoke; T039: Tester abre en navegador limpio y registra respuesta/captura sanitizada en TEST_REPORT. Resultado más reciente PASS en `evidence/angular-browser-tester-20261202-clean1/report.json`. |
| T005-33 Descripción de rol filtrada por `EL FARO` | Angular en navegador aislado; mock API controlado | Mismo build/hash y perfil temporal de T005-32, con respuesta sintética controlada: la búsqueda general devuelve `User` en `ELFARO` y `OTRA_APP_QA`; la búsqueda «Dame la descripción del ROL User en EL FARO» devuelve sólo `ELFARO` y su descripción. Reset de mock y conversación antes de cada variante; nunca conectarse a DB/servicios reales. | La consulta general conserva cada aplicación y descripción de rol; al especificar `EL FARO`, se presenta sólo la descripción del rol de `ELFARO`, sin resultados ni cuentas de otra aplicación. | T038: Development implementa fixture y contadores; T039: Tester repite ambas consultas y evidencia que el filtro `ELFARO` se conserva. Resultado más reciente PASS Tester, reporte `evidence/angular-browser-tester-20261202-clean1/report.json`. |
| T005-34 Email/teléfono de un usuario determinado | API/SP aislados en LocalDB y Angular en la suite con respuesta controlada; sólo después, smoke DEV con candidato y migración 008. | Cuenta/rol: operador sintético con `FARO_ADMIN`, sólo dentro del harness. Versión: fuente API candidata identificada por SHA antes de QA. Datos reiniciables: dos cuentas activas homónimas con UserName/Email distintos, una Phone sintética y otra Phone NULL, más una cuenta inactiva. Preparar y resetear con `pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1 -ApiSource D:\Proyectos\API_dev -ReportDirectory <carpeta-nueva>`; ejecutar cada frase en una conversación nueva. Preguntar «Dame el teléfono de <email>» y «Dame el email de <email>»; después buscar por nombre ambiguo, elegir un UserName y repetir; reset entre casos. | Cada consulta directa devuelve el usuario identificado y exclusivamente el campo solicitado. La ambigüedad no revela el detalle pedido antes de elegir. Tras elegir, responde el campo correcto. Phone NULL dice «Teléfono no registrado». La cuenta inactiva queda excluida. Foundry no recibe filas ni campos de contacto. | T040/T041 Development prepara SP y suite; T043 Tester verifica el candidato DEV con cuenta/fixture sintéticos accesibles. Evidencia: resultado y estado por caso, intención normalizada/spy Foundry y respuesta sanitizada; no se guardan contactos reales. |

## Preparación compartida y acuse

Development debe entregar build URL/SHA o digest, despliegue exacto, cuentas
por canal autorizado, fixtures y reset, comandos, smoke del candidato y
evidencia. Tester comprobará desde su entorno URL/versión, acceso y un reset
representativo por dependencia crítica; escribirá acuse en
`handoffs/005-explorador-accesos/CURRENT_TASK.md` antes de `IN_QA`. Ese acuse
confirma preparación, no resultados.

Q-001..Q-005 tienen decisión de alcance del PO. Q-005 quedó corroborada en DEV
por metadata y definición del SP; no se separa la relación de dispositivos. La
comprobación de persistencia/expiración del
contexto en la versión activa de DEV sigue siendo preflight del bloque
conversacional. No hay casos diferidos ni autorizados para eliminar. La falta de
ejecución se registra BLOCKED, no PASS.

## Suite diaria aislada (SC-014)

**Comando:** desde la raíz, con PowerShell 7 y después de ejecutar npm ci en
MarVirtualWeb, ejecutar:

```powershell
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1
```

Se requiere .NET 8, Node según Angular, y LocalDB MSSQLLocalDB disponible en
el usuario de Windows del Tester. ApiSource identifica el checkout candidato
si no está en API_dev junto a MarVirtualPlatform. ReportDirectory acepta una
carpeta nueva para conservar CSV/JSON por caso, versión y logs. No usa secretos.
Se crea y elimina una base por ejecución. Las pruebas Angular usan un DOM
aislado, sin ventana interactiva ni conexión a servicios reales.

| Casos | Capa y preparación | Esperado | Responsables y evidencia |
|---|---|---|---|
| T005-01 a T005-08, T005-26 a T005-30 | Controlador, repositorio y SP con LocalDB. Cargar/resetear SPEC005PQA. Ejecutar ambos sentidos y elegir el extremo en seguimiento. | Respuesta agrupada en doce direcciones; selección persistida; cero llamadas extra en seguimiento determinista; reapertura conserva proyección. | Development entrega scripts. Tester compara cases.csv y log de LocalDB. |
| T005-09, T005-13 a T005-18, T005-21, T005-28/29, T005-34 | LocalDB y regresiones filtradas SPEC004/005. Casos de permiso, homónimos, proyección, códigos, detalle, contacto solicitado y vacío con fixtures. Dobles aislados para Foundry y fallo SQL. | Coincidencias, restricciones, manejo de errores y selección según el contrato; reportar discrepancias por caso. | Development mantiene harnesses. Tester ejecuta y coteja logs, sin datos reales. |
| T005-27/28/29 presentación | TestBed con formulario Angular y respuestas sintéticas, recreando el componente por caso. | SPEC005PQA_APP_A aparece una vez y se ven dos homónimos distinguibles. Estados variables en su línea y vacío sin encabezados de grupos. | Development define datos. Tester revisa angular.json y cases.csv. |
| T005-22/31 fidelidad visual | Comparación en navegador de pruebas, con los estilos aprobados y viewport web ancho/estrecho. Para habilitarla, Development debe aportar ejecución aislada en navegador con evidencia visual y estado sintético. | Colores y tipografía computados coinciden con la referencia aprobada; sin dependencia del Chrome del PO. | Development prepara. Tester registra los valores comparados. TestBed solo acredita estructura y clases. |
| Google real | Integración separada. Operador QA autorizado, sesión aislada y candidato DEV identificable. | Acceso real con Google comprobado de forma independiente cuando se apruebe como criterio. | Tester de integración. Evidencia separada; fuera del comando diario. |

Los IDs que la suite aún no demuestra por completo conservan su estado en la
matriz original. La revisión de cobertura debe señalar el caso aún necesario,
su ejecutor y la preparación requerida para incorporarlo. La suite debe
poder ejecutarse aunque el cotejo visual o Google real sigan pendientes.

T005-32/T005-33 se ejecutaron por Tester con respuestas sintéticas en una
pestaña nueva de navegador IAB, sin sesión del PO ni Google. El entorno no
controla un perfil temporal de Chromium ni persiste una captura por caso; la
limitación queda registrada y T038 sigue parcial. Esto no transforma los tests
TestBed/jsdom en recorrido del API DEV.

## Ejecución independiente más reciente

### Reconciliación dirigida de cierre — 2026-12-02

| Caso | Estado Tester | Evidencia / límite |
|---|---|---|
| T005-22 y T005-31 / T028 | `PASS` | `handoffs/005-explorador-accesos/evidence/t028-tester-20261202-run2/report.json`; desktop, narrow y narrow-end. Instrument Sans y Wix Madefor Display cargaron (`document.fonts.check` a 500/12px y 600/15px = true); Computed coincide con Plan. Página 1425/1425 desktop y 375/375 narrow; diagrama 317/920 con scroll interno; orden y última tarjeta visibles. No se sustituyeron fuentes ni estilos. |
| T005-32 / T005-33 | `PASS` aislado | Corrida cotejada `evidence/angular-browser-tester-20261202-run4/report.json` y capturas `T005-32.png`/`T005-33.png`; repetición independiente desde copia limpia `evidence/angular-browser-tester-20261202-clean1/report.json` con capturas por caso. Respuestas sintéticas, Chrome 158 y perfiles temporales separados; hashes iguales a la compilación Development. |
| T038 | `PASS` | Restore con lockfile y harness ejecutados en copia de fuente sin `node_modules`; Desarrollo y Tester pasan T005-32/33 en perfiles temporales independientes. Reportes `handoffs/005-explorador-accesos/evidence/angular-browser-development-20261202-clean1/report.json` y `.../angular-browser-tester-20261202-clean1/report.json`; se conserva historial de fallos iniciales en `evidence/t038-clean-install-20261202/clean-install-result.json` y fallo de puerto en run1. |
| T034 / T005-27…31 integrado | `PARTIAL` | El criterio SC-013 exige Angular→API DEV para las seis relaciones y seguimientos. Angular TestBed de Tester 4/4 y LocalDB 92 PASS globales acreditan capas separadas, no ese recorrido; las pruebas locales de presentación e historial no reemplazan el E2E del Plan. Pendiente candidato autenticado y fixture reiniciable disponibles al Tester. |
| T043 | `BLOCKED` | Sin contacto sintético reiniciable ni cuenta/token de QA independiente para DEV; no se consultaron contactos reales. |
| Preflight SQL | `BLOCKED`, prerrequisito del E2E T034 y de seed/reset SQL para T043 | SSMS cerrado; `sqlcmd` existe, pero el forward local `127.0.0.1:11433` no responde y no hay lector de secreto autorizado en este entorno. No se intentó autenticación ni se usó `sa`/integrada. |

La falla inicial del puerto ocupado 4305 se conserva en
`evidence/angular-browser-tester-20261202-run1/failure.json`; run4 usa puerto
efímero y pasó sus casos. No se ejecutó Analyze ni la suite completa.

## Registro anterior al retest visual/final — histórico

Los resultados que siguen documentan el corte anterior a la repetición de
T028 y T038. La reconciliación posterior conserva los resultados vigentes.

| Casos/capa | Resultado Tester | Evidencia / alcance |
|---|---|---|
| Suite `Invoke-Spec005Suite.ps1` | 92 PASS: Angular 3, Mantarraya LocalDB 39, regresión SPEC 004 7, Mantarraya SPEC 005 43 | `handoffs/005-explorador-accesos/evidence/suite-20261202-tester-escalated/cases.csv`, `cases.json`, `version.csv` y logs. API contra fuente local + LocalDB sintético; no contra el contenedor DEV. |
| T005-32 y T005-33 | PASS en navegador aislado con mock | `handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202.md`. No prueba llamadas reales a API/Foundry/SQL. |
| T005-27/28/29 presentación | PASS en Angular TestBed/jsdom; endpoints/relaciones cubiertos aparte por LocalDB | Mismos `cases.csv`/`angular.json`; no es cotejo visual ni prueba de reapertura en navegador. |
| T005-30/T005-31 y T005-22/31 visual | PARTIAL/BLOCKED | Falta retest de reapertura de historial en el candidato y evidencia visual persistida/comprobación independiente de colores y tipografía. T028 permanece `PARTIAL`. |
| T005-34 / T043 contacto en Angular DEV | PARTIAL / BLOCKED | El contrato y SP sintéticos pasan en LocalDB; falta ejecutar las frases en Faro contra el candidato DEV con fixtures de contacto de QA reiniciables. |
| Integración Google real | NO EJECUTADA | Separada de la suite diaria; sin inferir PASS desde el mock de autenticación. |

No se promueve `READY_FOR_QA` ni `QA_PASSED`: SQL DEV por `marvirtual_dev`,
prueba visual y flujo Angular real de contacto conservan precondiciones o
evidencia pendiente.

## Cierre formal por excepción PO — 2026-12-02T17:43:20-06:00

Transición autorizada: `IN_DEVELOPMENT` → `CLOSED` por excepción PO
(`PO-005-CLOSE-001`). El PO informó que realizó T034/SC-013 y T043 y ordenó
«ya adelante con el CIERRE». No entregó artefacto de resultados/capturas en el
handoff; por eso se conserva T034 `PARTIAL` y T043 `BLOCKED` en los dictámenes
de Tester. Su declaración queda registrada y no se transforma en `PASS` ni
`QA_PASSED`. El cierre acepta expresamente ese riesgo residual. No se afirma
`READY_TO_CLOSE` ni se eliminan criterios o tareas.

T028 y T038 conservan los resultados `PASS` documentados previamente. El
preflight SQL de conexión conserva `PASS` de la verificación read-only del
2026-12-02. No se repitieron pruebas ni Analyze. El selector permanece en
`specs/006-portapapeles-visual-chat`; producción no se tocó.

Registro append-only: `handoffs/005-explorador-accesos/AUTHORIZATIONS.md`.
