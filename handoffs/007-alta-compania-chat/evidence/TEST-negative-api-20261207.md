# Reporte Tester — control negativo API DEV SPEC007

**Ejecución:** TEST-007-NEGATIVE-API-001, L3, 2026-12-07T23:43-06:00, America/Mexico_City. **Productor:** Tester `tester_spec007_provider`, mismo chat. **Asignación:** Coordinator autorizó explícitamente esta comprobación NO WEB de AC06 y denegación directa, con helper concreto y membresía temporal PO-021 vigente. No es prueba de Google ni recorrido IAB. No se usa sesión de Developer/PO ni se retira la membresía temporal.

**Entorno/candidata del handoff:** Faro proxy `http://localhost:4200/api`, API tar751 (`751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294`), SQLF906. El helper no observa el SHA de imagen remota; la atribución a ese paquete procede del handoff Developer/Coordinator, no de una comprobación remota adicional de Tester.

## Preflight propio, antes de la prueba

`TEST-negative-api-20261207/preflight.json` registra verificación propia main/HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, selector007, shell local `/login` HTTP200, recurso y salida nueva; no interpreta la shell200 como autenticación. Se revisó el helper `specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1`, SHA `4A4CB47CC12822C07A93ABA3C07569E686493E1083AEABAD60A0E42295F3080F`.

La fuente consume únicamente las claves necesarias de las secciones exactas A-SIN-CHAT y `#DB development` en memoria. Usa login normal ELFARO por proxy fijo; no crea usuarios/roles ni cambia autorización. El lector SQL inicializa SET7 y comprueba en la conexión `MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev` antes de consultas SELECT. OutputPath está acotado a evidence007, no admite sobrescritura y escribe de forma atómica. Logout normal se intenta en finally si el login produjo refresh token. No se pasaron secretos por argumentos ni se devolvieron valores/tokens/correos. El SQL autenticado propio se acredita por la guarda efectivamente superada dentro del helper, antes de intentar login, no por la inspección estática.

**Límites del instrumento:** solo compara conteos `GeneralCompanies`/`CompanyApplications`; no fingerprints de filas, pertenencia, contenido ni operaciones/vistas. No se afirmarán esos invariantes por identidad. Su exit0 no implica PASS: Tester comprueba también `Passed` y `FailureType`.

## Primera ejecución propia y bloqueo de preparación

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1 -Producer Tester -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-negative-api-20261207/result.json
```

**Resultado:** BLOCKED antes de obtener respuesta al login; `Passed=false`, `FailureType=RuntimeException`, LoginStatus/MyScreens/list/view/logout sin valor, `LogoutAttempted=false`. El script produjo salida y devolvió0; el control externo de Tester terminó1 al detectar Passed=false. No se atribuye una respuesta HTTP al login que no se observó.

| Comprobación de la primera ejecución | Estado | Evidencia propia |
|---|---|---|
| Lector SQL autenticado y guardas de destino/principal | PASS preparación | `result.json`: lectura antes/después completa, solo permitida tras la guarda del helper |
| Conteos de negocio antes/después | PASS limitado | GeneralCompanies5/CompanyApplications10 en ambas lecturas; no demuestra contenido/identidad |
| Aplicación de la entrada A-SIN-CHAT | PASS preparación | `ApplicationCodeMatched=true`, sin publicar su usuario o contraseña |
| Autenticación A-SIN-CHAT | BLOCKED | LoginStatus=null, fallo del instrumento antes de observar respuesta |
| Autorización CHAT y denegación directa/ausencia de sesión | No ejecutadas en este intento | MyScreens/list/view sin estado; no se declaran403/401 por inferencia |
| Cierre de sesión | No aplicó en este intento | No se acreditó sesión emitida ni hubo refresh token para finally logout |

**Diagnóstico sintético independiente:** un proceso nuevo `powershell.exe -NoProfile`, versión5.1.26100.9818, devolvió `HttpClientTypeAvailable=false` y `HttpRequestMessageTypeAvailable=false`. La fuente solo carga System.Data y usa `[Net.Http.HttpClient]` sin carga explícita de System.Net.Http. Esto explica una dependencia no preparada en el proceso limpio; se informó a Coordinator y Developer para corregir el helper y probar su carga en ese mismo ejecutor. `framework-probe.json` contiene únicamente versión/booleanos. No se cambió shell ni se sustituyó la autenticación para evadir el fallo.

No es fallo de Google, del permiso CHAT o un rechazo confirmado del API. La primera salida se conserva íntegra en `TEST-negative-api-20261207/result.json`, con `console.log`, `execution.json` y preflight. No se editó implementación, SQL, SECRET, AU, DEV_REPORT, SDD ni TEST_REPORT consolidado. Coordinator registrará el defecto de preparación y su cierre tras retest.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Corregir preparación del helper | Developer | Asignado; falta carga explícita del framework en PS5.1 limpio | Snapshot, carga System.Net.Http y smoke sintético `powershell.exe -NoProfile`; entregar SHA nuevo sin cambiar producto |
| Repetir control negativo propio | Tester | Pendiente de entrega corregida | Revisar diferencia/SHA y ejecutar a salida nueva; conservar fallo inicial y separar login de autorización |
| Conciliar cobertura AC06 y pendiente WEB | Coordinator | Control API aún BLOCKED, lectura propia SQL PASS limitada | Mantener resultados reales y no promover este intento a QA WEB ni Google |

## Retest TEST-007-NEGATIVE-API-002 — acceso negativo comprobado

**Fecha/zona:** 2026-12-07T23:45:41-06:00, America/Mexico_City. **Productor:** Tester, sesión nueva propia; sin navegador ni sesión heredada. La primera versión de este reporte se conserva en `TEST-negative-api-20261207/TEST-negative-api-v001.md`.

Developer entregó la corrección del instrumento, SHA `E68F2F302A0FED96875BE2C723382A73F0AB6ADF25BF69FB943601F738DDF44E`, y su smoke sintético en PowerShell5.1 limpio. Tester verificó por sí mismo el nuevo SHA y que eliminar solo la línea `Add-Type -AssemblyName System.Net.Http` reconstruye exactamente el SHA anterior4A4CB; no hay otros cambios de fuente. La comparación intermedia de Tester esperaba CRLF, mientras el archivo usa LF, y abortó antes de ejecutar el helper. Se ajustó únicamente ese verificador para el salto real y se obtuvo la igualdad exacta. No hubo otro intento de login en esa comprobación de fuente.

Nuevo preflight propio en `preflight-retest2.json`, sin cambiar el ejecutor ni la autenticación. Se mantuvo `powershell.exe -NoProfile` y se usó salida nueva:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NegativeAccountPostSetup.ps1 -Producer Tester -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-negative-api-20261207/result-retest2.json
```

**Resultado propio: PASS del control negativo API DEV.** Exit0, `Passed=true`, `FailureType=null`. La autenticación y la autorización se verificaron por separado:

| Comprobación propia en el retest | Estado observado | Dictamen y límite |
|---|---|---|
| Login normal A-SIN-CHAT, aplicación ELFARO | HTTP200 | PASS autenticación API; credenciales consumidas desde la sección autorizada en memoria, sin intervención del PO |
| Pantallas efectivas de esa sesión | HTTP200, screens0 | PASS de la consulta de pantallas; no confundir con rechazo de autenticación |
| Acceso a lista del chat | HTTP403 | PASS negativo de autorización CHAT |
| Intento directo `company-registration/v1/view`, sin pasar por botón Angular | HTTP403 | PASS negativo de entrada al flujo; no se inició alta ni se creó compañía por este recorrido |
| Mismo endpoint sin sesión | HTTP401 | PASS de sesión requerida |
| SQL autenticado antes/después | GeneralCompanies5/5 y CompanyApplications10/10 | PASS de conteos intactos; no prueba adicional de identidad/contenido, otras tablas o vistas/operaciones |
| Logout de la sesión propia en finally | HTTP200, LogoutAttempted=true | PASS del cierre normal de su refresh; no declara revocación global de otros tokens ni sesiones |
| Datos sensibles en salida/evidencia | Sin tokens/usuario/contraseña en el JSON y log saneados | Fuente inspeccionada, salida observada y postcheck sin patrón JWT, correo o header Bearer; no capturas ni argumentos con valores |

La guarda SQL ejecutada confirmó la base y el principal efectivos antes de los SELECT. No hubo DML directo ni cambio de cuentas, roles, autorización, credenciales, fixture de compañías o relación temporal A-SIN→ELFARO. Solo se produjeron los efectos normales de sesión autorizados del login/logout. La relación PO-021 permanece para los casos WEB pendientes y **no se ejecutó Reset**.

**Cobertura:** queda comprobada de forma independiente la subcapa API negativa DEV de AC06 con una identidad autenticada sinCHAT, y la sesión ausente. AC06 integral conserva **PARTIAL** por su recorrido Angular/control positivo y demás capas de la matriz aún pendientes. Este resultado no valida Google, el navegador IAB, el login desde una UI nueva ni el guardado de compañía por A-CHAT. El defecto de preparación del helper queda resuelto en este retest; el fallo inicial se conserva sin transformarlo en un error de producto.

**Evidencia propia:** `result-retest2.json`, `console-retest2.log`, `execution-retest2.json`, `preflight-retest2.json`, `postcheck.json` e índice de hashes bajo `TEST-negative-api-20261207/`. El helper mantuvo su SHA corregido durante la ejecución. No se editaron otros reportes, implementación o SDD por Tester.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar negativo API y cierre del defecto del helper | Coordinator | Retest propio PASS; primer bloqueo conservado | Enlazar evidencia/versiones y mantener AC06 integral PARTIAL |
| Completar QA WEB y caso positivo | Tester | Fuera de esta asignación; pendiente de control IAB/handoff | Entrar desde el navegador del mismo chat, probar A-CHAT y A-SIN con sus permisos efectivos y registrar recorrido real |
| Retirar relación temporal A-SIN | Developer | No ejecutado; quedan casos WEB dependientes | Solo al terminar y recibir aviso Coordinator, Reset exacto del manifiesto y verificación de ausencia |

## Comprobación propia posterior de disponibilidad y versión observable

Coordinator asignó una lectura adicional por la única vía autorizada `C:/Users/vlady/Mantarraya-Dev-Acceso/Mantarraya-Dev.ps1 -Accion Estado`, sin repetir login/SQL. Tester revisó antes `LEEME-CODEX.md`, el script y la rama `status` de `mantarraya-dev-ssh.sh`: verifica pertenencia al Compose DEV y Swagger; no imprime variables de entorno, secretos ni configuración privada. No se ejecutaron Instalar/Preparar/Enviar/Traer ni comandos SSH alternativos.

La ejecución propia terminó0 y mostró `Mantarraya DEV: Swagger responde en la Mac`. `runtime-estado.json` guarda hora de inicio/fin con zona y hashes de script/runbook/wrapper; `runtime-estado.console.log` conserva su salida saneada. La vía Estado **no publica tag ni digest de imagen**, por lo que ambos se registran **NO_DISPONIBLE**. No se exploró otro mecanismo ni se presenta el tar esperado751 como una imagen medida por Tester. Esta lectura posterior tampoco acredita qué imagen estaba sirviendo durante el login previo. El PASS del control negativo se conserva con esa limitación de trazabilidad de versión.

El reporte anterior queda conservado en `TEST-negative-api-20261207/TEST-negative-api-v002.md`. Ninguna acción adicional de autenticación, SQL, escritura o navegador se realizó en esta comprobación.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar dictamen y versión observable | Coordinator | Negativo API PASS; Estado confirma disponibilidad, imagen NO_DISPONIBLE por esa vía | Registrar alcance y límite de versión sin inferir el tag/digest |
| Completar QA WEB pendiente | Tester | Control IAB y handoff requeridos; no sustituido por API | Ejecutar recorrido desde Angular del mismo chat cuando esté disponible |
| Finalizar fixture de acceso negativo | Developer | Relación temporal aún necesaria para WEB | Mantenerla hasta aviso y después retirar solo su fila con verificación exacta |
