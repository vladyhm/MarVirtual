# Acceso QA — ELFARO DEV

## Medio vigente: ejecutor QA DEV por SPEC

**Aclaración vigente PO-027 (SPEC007):** el host local autorizado para el intento A-CHAT es `http://localhost:4200/login`. Se realiza en el mismo Windows donde Faro DEV escucha ese localhost, usando contexto Chromium/Playwright limpio y el lector aprobado de SECRET. No requiere SSH ni otro host. El rechazo SSH anterior pertenece únicamente al intento de ejecutar T041 como servicio remoto y no bloquea el login local 4200. No leer credenciales ni tocar la sesión activa antes de que Tester ejecute su intento único asignado.

T041 en `http://127.0.0.1:4218` es candidata aislada distinta; su SHA y manifest no describen ni autorizan `localhost:4200` y no se heredan a otras SPEC. El comando común debe validar el host/candidata de cada SPEC; la extensión a 4200 se completa después de que Developer reciba el instrumento de Tester.

Desde PO-007-DEV-024/A, la primera opción para QA DEV es el ejecutor común versionado `tools/faro-qa-runner/`. El ejecutor persiste para futuras tribus Faro; cada SPEC nueva requiere una suite con autorización, candidata, destino, datos y fixture propios. El runner no hereda permisos de escritura ni autorización funcional entre SPECs.

**Estado anterior de T042/T044 (conservado como histórico):** el preflight remoto de T041 solo alcanzaba `http://127.0.0.1:4218`; SSH a `192.168.3.182` respondió `Permission denied (publickey,password,keyboard-interactive)`. La sonda no consultó `localhost:4200` y no es requisito para el intento A-CHAT autorizado por PO-027. Ese preflight tampoco era autenticación, autorización ni PASS QA.

### Plan histórico de desbloqueo remoto (no aplica al login local 4200)

1. **Custodio DEV/infra (persona o equipo responsable de la red y del host privado; el repositorio no identifica su nombre):** habilitar desde el proceso/worker limpio de Tester una ruta **privada y autenticada** hacia la candidata Angular QA y el API DEV que usa. La evidencia actual demuestra que el host `192.168.3.182` es alcanzable pero rechaza la autenticación SSH no interactiva; `127.0.0.1:4218` solo existe en el equipo de Developer. El custodio debe provisionar una identidad de servicio para el worker Tester mediante el canal privado aprobado, publicar la URL DEV-QA realmente alcanzable y aplicar el allowlist mínimo necesario. Habilitar para ese mismo proceso la lectura del almacén aprobado **solo por alias** A-CHAT/A-MFRIOS en memoria. No abrir un puerto a Internet, usar un perfil personal, habilitar un endpoint puente de secretos ni enviar credenciales al chat. **Acción del PO solo si falta dueño:** asignar un custodio DEV/infra nominal; no requiere que Vladimir inicie sesión ni comparta secretos.
2. **Tester, desde su proceso propio:** comprobar ruta/API y candidata exactas, SHA/manifest, versiones fijadas y modo aislado; ejecutar `npm test` y `--mode preflight`; acreditar que el lector resuelve un solo alias sin volcar valores, que los reporteros/salidas están saneados y que el fixture se conserva sin escrituras de negocio. La relación A-MFRIOS existente tiene propiedad no atribuible: usarla solo si el custodio confirma que la cuenta es la fixture sintética autorizada y que el test no la altera; no hacer Apply/Reset por alias ni retirar PO-021. `IN_QA` abre únicamente cuando esas comprobaciones pasan; el acuse no es PASS funcional.
3. **Tester, solo con el gate abierto:** con contextos limpios separados, ejecutar el comando `run` para A-CHAT y A-MFRIOS en las tres rondas previstas. Registrar por separado login, autorización efectiva, historial protegido, pantalla/guard, denegación `403` de historial y confirmación para A-MFRIOS, ausencia de writes de negocio y salida/logout. Comprobar timeout por etapa y recuperación sin reenvío automático. Después terminar AC06/T034 y el retest focal D-005/T036 desde Angular; no repetir los 22 PASS existentes.
4. **Tester → Coordinator:** guardar resultados saneados, versión/candidato y evidencia por ronda en `TEST_REPORT.md`/`QA_COVERAGE.md`; Coordinator enlaza el acuse/resultado en `CURRENT_TASK.md`, mantiene los estados reales, continúa lo independiente y presenta recomendación al PO solo cuando los gates restantes estén resueltos. Hasta entonces T044 queda `BLOCKED` y AC06/D-005 siguen `PARTIAL`.

**Umbral objetivo de avance:** ruta privada verificada desde Tester + suite/candidata y versiones exactas + lector por alias saneado + fixture/reset conciliado + `PREFLIGHT_READY` propio de Tester. Ese umbral habilita `IN_QA`, no permite marcar funcionalidad PASS; el PASS por escenario requiere cumplir todas las expectativas de autenticación/autorización y no escritura descritas en la suite. La revisión de consultas independientes sin login encargada a Tester es una acción separada: puede concluir o quedar bloqueada sin esperar este canal, pero no sustituye T036 funcional.

### Comandos de T042 para la candidata aislada T041 (PowerShell)

Estos comandos describen la candidata aislada T041-20261208 en `4218`; no los uses para atribuir esa candidata a `4200`. Para la extensión del runner a `localhost:4200`, conserva los requisitos de versión/suite/salida y valida URL/artefacto efectivos desde el proceso Tester, pero no exijas SSH a un host distinto cuando la autorización especifica ejecución local. El lector usa solo el alias solicitado de `.secrets/Credenciales.env`, en memoria; no pasar user/password por argumentos. No copiar secretos a salida, logs, evidencia, HAR, video o trazas.

```powershell
npm ci --prefix tools/faro-qa-runner
npm run --prefix tools/faro-qa-runner test
npm run --prefix tools/faro-qa-runner qa -- --mode preflight --spec 007 --candidate T041-20261208 --output dev-preflight-<id-unico>
```

Solo después del preflight y acuse independiente de Tester, ejecutar el escenario expresamente asignado y autorizado. Ejemplo de forma (no ejecutar mientras el destino no esté accesible desde Tester):

```powershell
npm run --prefix tools/faro-qa-runner qa -- --mode run --spec 007 --candidate T041-20261208 --alias A-CHAT --output qa-chat-<id-unico>
```

Forma del comando negativo para T044, no ejecutar hasta que T045 y el acuse de conectividad/fixture de Tester estén listos:

```powershell
npm run --prefix tools/faro-qa-runner qa -- --mode run --spec 007 --candidate T041-20261208 --alias A-MFRIOS --output qa-mfrios-<id-unico>
```

Los únicos argumentos aceptados son `--mode`, `--spec`, `--candidate`, `--alias` y `--output`; nunca incluir credenciales. Cada salida se crea con nombre nuevo bajo `handoffs/<SPEC>/evidence/qa-runner/<id>/result.json` y no sobrescribe resultados previos. En el ciclo negativo Web vigente PO-026 se usa A-MFRIOS; A-SIN-CHAT conserva su fixture PO-021 sin modificaciones.

### Interpretación y limpieza

- Código de salida `0`: preflight listo, o expectativa estricta del alias observada, con autenticación y acceso/autorización en campos separados. No equivale por sí solo a QA global.
- Código `3`: error saneado del runner/configuración; revisar `stage` y `code` del resultado, sin repetir login si fue ambiguo.
- Código `5`: intento completado pero la expectativa no se acreditó; distinguir rechazo de autenticación, acceso no verificado y autorización.
- Cada ejecución usa contexto de navegador aislado, no reutiliza almacenamiento del PO, bloquea rutas/métodos no autorizados y cierra el contexto. El caso A-CHAT intenta el cierre normal de sesión solo después de verificar historial; registrar por separado si el endpoint de logout/contexto no concluye. No limpiar ni retirar PO-021 antes de terminar sus casos; su Reset exacto requiere el despacho y guardas propios del fixture, después de QA.
- El runner dispone de expectativas unitarias estrictas para A-CHAT, A-SIN-CHAT y A-MFRIOS. El negativo exige autenticación 2xx, pantalla Angular denegada tras una respuesta `my-screens` vacía, historial 403, `POST /api/RAG-MarVirtual/company-registration/v1/confirm` 403 y logout 2xx; `401`, ausencia de endpoint/respuesta o solo un redirect no son PASS.
- PO-007-DEV-025 permite seleccionar A-MFRIOS en memoria por coincidencia exacta/única de `userName=mfrios@gmail.com`; ausencia/duplicidad falla cerrado. PO-026 lo usa como identidad SIN-CHAT para el negativo Web y permite solo una relación temporal a ELFARO sin roles. T045 reporta una relación activa sin manifest de propiedad (`APPLY_OUTCOME_UNKNOWN`); no ejecutar login hasta conciliar propiedad, fixture/reset y canal privado del proceso Tester. No cambiar ni resetear PO-021/A-SIN-CHAT.
- Google normal y fidelidad visual se acreditan por separado. El candidato T041 es aislado y no aplicado al puerto protegido 4200.

## Método histórico de IAB y portapapeles

La secuencia de `@Browser` y marcador sintético documentada más abajo es **histórica** para el ejecutor común. No es una precondición del runner ni debe detener T044 mientras el proceso independiente tenga el medio QA aprobado. Úsese solo para una comprobación IAB que tenga una autorización y asignación propias, y respetando las restricciones de entrada de la plataforma.

---

**Histórico vigente al 2026-12-07:** el procedimiento anterior de IAB se conserva para auditoría, no como la vía primaria de nuevas ejecuciones QA.

**Registro histórico original:** 2026-12-07, America/Mexico_City. **Responsables de aquella vía:** Developer preparó el medio IAB; Tester ejecutó sus comprobaciones desde este chat. Coordinator registró los resultados. El alcance de datos y pruebas sigue siendo el aprobado para cada SPEC.

## Regla rápida para Tester y verificación de reingreso

**Tribu 07: comprobación de capacidad antes del login.** Ejecuta `$faro-tester` en el turno principal del mismo chat, con `@Browser` inicializado por Tester. No reutilices IDs de Coordinator. Para validar el traspaso, abre directamente una pestaña de comprobación en el IAB para la URL DEV aprobada y verifica solo la ruta visible y el texto/estado del botón; no leas campos, no uses SECRET ni toques pestañas o sesiones existentes. Si obtienes `Browser is not available: iab` desde esa apertura directa, registra el error exacto una vez y detén el caso hasta que cambie la capacidad. El preflight por sí solo no autoriza el retest ni acredita login, permisos o PASS. En el retest ya autorizado, reutiliza únicamente una sesión QA propia previamente acreditada cuando corresponda al caso.

- Si A-CHAT ya tiene sesión activa en el @Browser de este mismo chat, confirma el alias y el acceso al historial protegido. Reutiliza la sesión para los casos autorizados; no repitas el login por cada caso. Una sesión iniciada por el PO permite continuar los casos que la admitan, pero no cuenta como prueba de ingreso autónomo.
- Si Faro muestra /login, usa únicamente la secuencia de este documento. Confirma el control de la pestaña y el foco nativo con el marcador sintético antes de utilizar SECRET. No uses la cuenta personal del PO, otro navegador, otro lector ni un puente nuevo.
- Si falla el enlace o control de la pestaña, intenta recuperar el control una sola vez con una pestaña nueva dentro del mismo @Browser, sin cerrar la sesión activa ni insistir si el control está pausado. Si persiste, registra el paso, el error observado y el responsable; continúa los casos independientes. No repitas envíos de credenciales ni pidas al PO que inicie sesión.

**SPEC 007: verificación final pendiente.** No cerrar ni alterar la sesión en uso para esta verificación. Cuando terminen el desarrollo y las pruebas funcionales del SPEC 007, Tester inicia A-CHAT desde una sesión nueva en el mismo @Browser, sin intervención del PO. Registra por separado autenticación y acceso al historial protegido del chat en TEST_REPORT.md, sin secretos. Coordinator marca el reingreso como verificado solo con esa evidencia. Un fallo de consulta posterior o el caso negativo A-SIN-CHAT se registran por separado.

## Medio, identidad y autorización

- Windows de desarrollo: raíz `D:/Proyectos/MarVirtualPlatform`.
- Navegador: exclusivamente el integrado de este chat, `@Browser`/IAB. No abrir Chrome personal ni otro chat para conseguir acceso.
- Login real: `http://localhost:4200/login`, formulario DEV de ELFARO. Consume el `POST /api/Auth/login` existente mediante el proxy habitual a `http://127.0.0.1:15009`. Conserva la sesión y los permisos que valida el servidor.
- Identidades existentes autorizadas para QA completo (PO-007-DEV-011/012): **A-CHAT**, sección exacta `# Usuario ADMIN portal FARO (QA)`, y **A-SIN-CHAT**, sección exacta `# Usuario SIN ACCEOS portal FARO (QA)`, en `.secrets/Credenciales.env`. El helper selecciona solo una mediante `-Identity`, cuyo valor por defecto es A-CHAT. Campos `userName`, `password`, `applicationCode`; exige `ELFARO` y aborta ante discrepancia. No usar otra identidad por conjetura.
- PO-007-DEV-017/018/019 autorizan este acceso DEV y los efectos estándar de sesión. La instrucción expresa de rellenar el formulario permite a los agentes introducir la credencial sin intervención de Vladimir. No se requiere volver a pedir aprobación rutinaria dentro de ese alcance.
- **A-SIN-CHAT requiere su propio login y comprobación de denegación.** Tener el alias disponible no acredita autenticación ni permiso efectivo. La primera prueba de acceso real se hizo solo con A-CHAT; otro alias distinto de estos dos queda fuera del lector.

La lectura directa de la sección con el helper es el mecanismo autorizado: no hace falta instalar `Get-Secret` ni crear un puente HTTP. Los valores no se imprimen, no se pasan como argumentos de herramientas/CLI y no se guardan en código, evidencia, logs o capturas. El formulario DEV no forma parte del build Release; producción conserva Google.

## Recurso reutilizable ya disponible

[Stage-AChat-Clipboard.ps1](007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1) lee la sección en memoria y deposita **un campo por acción** en el portapapeles nativo Windows. Marca exclusión de historial y nube mediante `ExcludeClipboardContentFromMonitorProcessing`, `CanIncludeInClipboardHistory=0` y `CanUploadToCloudClipboard=0`.

SHA-256 actual del helper: `26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62`. Esta versión agrega el selector acotado de las dos identidades y conserva A-CHAT por defecto; pasó smoke sintético y Clear para ambos alias, sin leer SECRET. El primer login real se probó con la versión anterior `7FC0DBCD2FECC311B492A4A2F0AEFD5DD2A3D253099FF549439C375E99DE4DB1`, conservada en `007-alta-compania-chat/snapshots/Stage-AChat-Clipboard-v001.ps1`.

Verificar la huella antes de reutilizarla; un cambio exige revisar la nueva versión. El helper termina después de cargar el campo: **no tiene expiración automática**. Ejecutar `Clear` inmediatamente después de cada pegado y también al abortar.

Desde la raíz, los únicos argumentos son acciones no secretas:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action SyntheticSelfTest
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Probe
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Username
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Password
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Action Clear
```

Son acciones separadas, **no una secuencia para ejecutar seguida**: entre Username y Password debe ocurrir el pegado y Clear correspondientes. `SyntheticSelfTest` y `Probe` no leen SECRET. No abrir ni volcar el archivo completo para localizar campos.

Para la comprobación negativa repetir la misma secuencia desde otra sesión
vacía con `-Identity A-SIN-CHAT` en cada comando, por ejemplo:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Stage-AChat-Clipboard.ps1 -Identity A-SIN-CHAT -Action Username
```

Verificar por separado que autentica y que el servidor deniega CHAT/alta. Si el
login falla antes de emitir sesión, registrar ese punto exacto; no añadirle
roles/aplicaciones ni atribuir a un rechazo de alta una autenticación fallida.

**Excepción de preparación SPEC007, PO-007-DEV-021:** el login normal de
A-SIN-CHAT no resolvía la cuenta por ausencia de membresía ELFARO. El PO
autorizó una sola relación temporal `ApplicationUsers`, sin roles, pantallas
ni CHAT. Developer la aplicó y verificó login200/listadoCHAT403; aún falta
ejecución WEB propia de Tester. No generalizar esta excepción a otras cuentas
o SPEC. Manifiesto y comandos exactos en
[fixture negativo aplicado](007-alta-compania-chat/evidence/DEV-negative-account-setup-applied-20261207.md).
Mantener la fila hasta terminar sus casos, después Developer ejecuta el Reset
del manifiesto y verifica membresía0. El helper canónico con
`-Identity A-SIN-CHAT` sigue siendo el lector; `Stage-ASinChat-Clipboard.ps1`
solo delega a él. No copiar un segundo parser ni credenciales.

## Secuencia obligatoria en CUA y el IAB

1. Confirmar mediante el inventario CUA que el IAB pertenece a este chat y enlazar su pestaña por URL/ID observado. Enlazar también la ventana nativa **Codex** que contiene ese IAB. No reutilizar IDs ni coordenadas de una ejecución anterior.
2. Empezar en `/login` con campos vacíos y sesión nueva. Para repetir una sesión de prueba propia, usar el cierre normal de Faro (`Abrir menú de perfil` → `Log Out`) y comprobar el retorno a `/login`. No transferir una sesión autenticada, token o almacenamiento desde Developer u otro navegador.
3. Con el formulario vacío, observar la ventana nativa y hacer **clic nativo sobre el input visible** `#login-user`. Ejecutar `Probe` y pegar con `codexWindow.pressKey('Control+V')`. Confirmar el marcador sintético `SPEC007-CLIPBOARD-PROBE` en ese input. Limpiarlo con selección total y borrado; ejecutar `Clear`. Esta prueba se usa al preparar o recuperar un runtime/foco, no como repetición innecesaria de toda la suite.
4. Confirmar de nuevo el foco nativo en el campo usuario **antes** de cargar el secreto. Ejecutar `Username`, pegar una sola vez mediante la ventana nativa y ejecutar `Clear` inmediatamente. Confirmar solo presencia booleana del campo; no devolver su valor.
5. Pasar al campo `#login-password` con clic nativo observado o Tab nativo desde el usuario. Confirmar únicamente el ID del elemento enfocado y que `type=password`. Ejecutar `Password`, pegar una vez y ejecutar `Clear` inmediatamente. No activar «Mostrar contraseña». No tomar capturas con campos reales cargados.
6. Confirmar únicamente que ambos campos están poblados y `Iniciar sesión` está habilitado. Pulsar ese botón del formulario normal. Esperar la resolución de la solicitud antes de repetir; no reenviar porque la primera lectura del estado aún muestre `/login`.
7. Comprobar la redirección a `/administracion-accesos`, encabezados «Administración de accesos» y «Asistente para acceso a los sistemas». Registrar por separado el acceso al CHAT: la carga real del historial usa el endpoint protegido `conversations/list`, que verifica sesión y permiso del servidor. Una pantalla visible por sí sola no acredita autorización.
8. Continuar los casos disponibles de la SPEC y registrar resultado por caso. Al terminar, cerrar normalmente la sesión propia si corresponde y ejecutar `Clear`. Si se interrumpe el control del navegador, detener las acciones UI; al recuperar el control, limpiar antes de retomar.

**El foco nativo es imprescindible.** Un `.click()` sobre un locator DOM de la pestaña no garantiza que el foco Windows salga del compositor de Codex. En la prueba sintética se observó ese desajuste y se corrigió antes de cargar credenciales. Reconfirmar el destino después de scroll, cambio de ventana o intervención manual. Si el marcador aparece fuera del formulario, eliminarlo sin enviarlo, limpiar el portapapeles y repetir la prueba sintética; no cargar secretos hasta corregirlo.

**No usar `tab.pressKey('Control+V')` para este procedimiento.** Esa API opera con el portapapeles virtual del IAB, que no comparte el contenido del host y produjo `Browser Use virtual clipboard has no data to paste`. Tampoco usar `playwright.evaluate(fetch(...))`: el evaluador es de lectura DOM y el intento anterior produjo `TypeError: fetch is not a function`. La vía comprobada es el pegado nativo en la ventana Codex que contiene el mismo IAB.

## Dictamen, evidencia y tratamiento de fallos

Guardar alias, fecha/zona, versión/huella de candidata disponible, helper usado, acciones, redirección, permiso efectivo y resultado por caso. Guardar estados HTTP solo si se observaron realmente; no deducir un `200` de una pantalla. No guardar cuerpos de login, tokens, correo completo ni imágenes del formulario cargado. La salida del helper es saneada.

| Punto de fallo | Responsable | Acción concreta |
|---|---|---|
| IAB ausente en un subagente | Coordinator | Ejecutar el rol Tester en el runtime de este mismo chat que sí controla IAB; no volver a enviar la prueba al runtime que ya falló. Registrar productor real de la evidencia. |
| `Page.enable` timeout en pestaña existente | Tester | Consultar la documentación de troubleshooting de la API disponible y recuperar una sola pestaña nueva en el mismo IAB si el control sigue permitido. No usar Chrome, CDP ni perfiles ajenos; no inferir que Google falló. |
| Error de parada dentro de `State.errors` de inventario Native apps | Tester | La documentación CUA declara que los errores de inventario son por superficie y el otro inventario sigue utilizable. No concluir que IAB esté desconectado: probar una lectura documentada IAB, sin reactivar ni eludir la parada nativa. Registrar separadamente cada resultado. |
| Llamada nativa directa rechazada por physical Escape | Tester | Detener entrada nativa y respetar la instrucción de parada de ese turno. Registrar paso/error y continuar trabajo no CUA independiente; no pedir credenciales ni repetir login. No transferir el secreto al clipboard virtual ni crear otro puente. |
| IAB viejo no responde por Playwright/CDP antes de dispatch | Tester | Usar la alternativa documentada `cua.getTab` y AX de esa pestaña antes de descartarla. En SPEC007 esa vinculación recuperó AX y su lector Playwright; no fue necesario otro navegador ni otro login. |
| Marcador no llega al input o aparece en el compositor | Developer | Corregir la secuencia de foco nativo; borrar el marcador sin enviar, ejecutar Clear y comprobar de nuevo antes de leer credenciales. |
| Sección/archivo/campos no disponibles, o aplicación distinta | Developer | Conservar el error saneado del helper y verificar acceso de lectura al archivo exacto desde PowerShell en esta PC. No pedir credenciales por chat. |
| El proceso realmente recibe acceso denegado al archivo | Coordinator | Registrar la ACL o capacidad exacta que falta. Solo si está fuera del alcance del equipo, pedir al PO que canalice lectura del archivo exacto para la cuenta Windows que ejecuta Codex/PowerShell; no acceso indiscriminado al almacén. |
| Login rechazado o sin redirección | Developer | Diagnosticar formulario/login normal con evidencia saneada, sin cambiar usuario, policy o roles para pasar la prueba. |
| Login funciona pero el servidor deniega historial/CHAT | Developer | Revisar autorización efectiva y reportar el rechazo; no añadir permisos ni tratarlo como fallo de Google o del portapapeles. |
| Historial carga y la consulta responde «El asistente no está disponible en este momento» | Developer | Registrar disponibilidad del proveedor como incidencia distinta del login; obtener código saneado en el entorno autorizado. Continuar los casos UI independientes. |

## Evidencia de uso real

Actualización 2026-12-08, America/Mexico_City: el IAB conserva refresh en sessionStorage por pestaña. Una pestaña nueva puede abrir `/login` aunque la original siga autenticada; esto no demuestra expiración ni fallo de Google. No copiar almacenamiento ni tokens para recuperarla. Ante timeout de enlace, consultar troubleshooting y volver a enlazar la pestaña original por ID observado. En SPEC007 ese enlace recuperó su sesión A-CHAT ya acreditada y permitió consultas/altas reales, sin otro login. Una pestaña temporal usada para comprobar el enlace se cerró. Mantener separados: control DOM del IAB, entrada nativa Windows, autenticación y permiso efectivo.

La autorización del PO para reanudar entrada nativa ya existe (PO-007-DEV-022). Una pausa técnica no se resuelve solicitando otra vez contraseñas o permisos de Faro. Probar primero el control del IAB y respetar cualquier parada de entrada nativa que siga vigente; el lector no debe transferir valores al portapapeles virtual como alternativa.

El 2026-12-07, Tester en este mismo chat cargó A-CHAT con el helper y pegado nativo, inició sesión sin intervención de Vladimir y obtuvo el historial protegido. Véanse [TEST_REPORT, TEST-007-IAB-001](007-alta-compania-chat/TEST_REPORT.md) y [registro saneado](007-alta-compania-chat/evidence/TEST-IAB-AChat-20261207.json). Developer confirmó el control de autorización de historial en [DEV_REPORT, DEV-007-016](007-alta-compania-chat/DEV_REPORT.md).

El cierre normal devolvió `/login`. La segunda repetición quedó interrumpida por el control del navegador; no se declara ejecutada. La consulta al asistente mostró un error de disponibilidad posterior al acceso, pendiente de diagnóstico. Ninguno de esos pendientes invalida el primer login comprobado ni autoriza marcar PASS los casos funcionales no ejecutados.
