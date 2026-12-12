# TEST_REPORT — SPEC 005 / regresión de descripción de roles

**Estado actual:** `CLOSED_POR_EXCEPCIÓN_PO` (no equivale a `QA_PASSED`) · **Nivel:** L3 · **Fecha:**
2026-12-02 · America/Mexico_City.

> Última actualización: T028 y T038 PASS por Tester independiente; T034 sigue
> PARTIAL y T043 BLOCKED. El SPEC no está listo para `QA_PASSED`.

## Versiones y entorno

| Elemento | Identificación | Estado |
|---|---|---|
| API DEV | Imagen más reciente identificada en DEV_REPORT: `mantarraya-dev:rel-df8694da823b72c40564d984871bc0ffdf7763a36d24d01d2076c59b78cfe026`; paquete SHA-256 `DF8694DA823B72C40564D984871BC0FFDF7763A36D24D01D2076C59B78CFE026`. | DEV_REPORT registra Swagger 200 y HTTP 401 sin bearer. Esta suite no invocó el contenedor DEV. |
| Candidato Angular aislado | `spec005-harness`, copia de fuente limpia; URL de la corrida Tester `http://127.0.0.1:51316/administracion-accesos`; SHA-256 `index.html` `F9040A98B5F5F76DA0286930F9210F47F82F37E3B149842479E82BE5AEF142B8`, `main.js` `ABBFE2A4BA1BEFC49F6FEADC7E51B6B6FF72043592E663BFD02F34CBDB22084C`, `styles.css` `C5F62BFA26EE6117CE4A4E58CAF80254A1635491B8A7F5F37AF722C5C93667CB`. | T038 PASS: restore desde lockfile, runner loopback, perfil temporal y capturas por caso. Reporte `evidence/angular-browser-tester-20261202-clean1/report.json`. |
| Navegador | Chrome 158.0.8127.38, perfil temporal nuevo por ejecución; sin Google ni Chrome/sesión personal. | T005-32/33 repetidos por Tester con reportes y capturas persistidas. |
| Datos/respuestas | Mock sintético de identidad/chat del build de prueba; reset por pestaña nueva/recarga. | Aislado: sin llamadas a Faro DEV, Foundry o SQL real. |

## Comando disponible hoy

La suite existente se puede repetir desde la raíz del repositorio:

```powershell
$report = Join-Path $env:TEMP ("Faro-SPEC005-Tester-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1 -ApiSource D:\Proyectos\API_dev -ReportDirectory $report
```

Requiere PowerShell 7, .NET 8, Node/npm, dependencias Angular instaladas y
LocalDB MSSQLLocalDB. Angular corre mediante Vitest/TestBed/jsdom; por ello este
comando **no** cumple la apertura en navegador limpio ni ejecuta las nuevas
consultas de descripción. Development registró anteriormente tres aserciones
Angular sintéticas en `evidence/suite-20261202-selection/angular.json`; ese
resultado no es QA y no se vuelve a etiquetar como ejecución de Tester.

Para repetir T038 desde fuente limpia, instalar dependencias con el lockfile y
ejecutar el runner. El runner construye el harness, asigna un puerto efímero,
abre un perfil temporal y persiste reporte y captura por caso:

```powershell
Push-Location MarVirtualWeb
npm ci --no-audit --no-fund
Pop-Location
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1 -Role Tester -EvidenceDirectory 'handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202-clean1'
```

Los párrafos y resultados anteriores que mencionan el launcher/puerto fijo 4305
son históricos; no reemplazan el comando y los resultados `clean1` documentados
en la reconciliación de cierre al final de este reporte.

## Resultados independientes de Tester

| Caso | Resultado | Evidencia / estado |
|---|---|---|
| T005-32 «Dame la descripción del ROL User» | `PASS` | Build aislado mostró `SPEC005PQA_APP_A` y la descripción sintética del rol; no listó cuentas. Evidencia por transcripción en `evidence/angular-browser-tester-20261202.md`. |
| T005-33 «Dame la descripción del ROL User en EL FARO» | `PASS` | Mostró sólo `ELFARO` y la descripción sintética; no presentó otra app. Misma evidencia. |

## Evidencia Development separada

| Capa | Resultado Development | Referencia |
|---|---|---|
| Resolver de intención | `PASS` automatizado: las dos consultas se reconocen como búsqueda de descripción de rol; `EL FARO` se canoniza a `ELFARO`. | `DEV_REPORT.md`, sección «Descripción de roles en consultas directas y relaciones». |
| SP / LocalDB sintético | `PASS` automatizado: consulta con filtro `ELFARO`, descripción sintética y cero llamadas a Foundry. | `DEV_REPORT.md`, mismo bloque; runner LocalDB de SPEC 005. |
| Angular TestBed/jsdom | `PASS` de Development para 3 casos anteriores de presentación (homónimos, estados y vacío); no incluye descripción del rol. | `evidence/suite-20261202-selection/angular.json`. |
| Angular en navegador aislado | `PASS` en T005-32/33; `PARTIAL` para visual y perfil temporal | Transcripción de Tester; T038 conserva pendiente de capturas por caso y perfil desechable. |

## Integración real con Google

Separada de esta regresión sintética. No ejecutada ni inferida a partir de los
resultados del resolver, SP, TestBed o navegador mock. Mantiene su responsable y
evidencia según la matriz general de SPEC 005.

## Acuse de Tester

**Acuse registrado** en `CURRENT_TASK.md`: build `spec005-harness`, URL,
comando/reset y hashes enlazados a la matriz. Se confirma que los dos casos se
pudieron ejecutar desde una pestaña IAB separada del Chrome personal; la versión
exacta del navegador no está disponible y no se afirma que el launcher controle
un perfil temporal de Chromium.

## Retest independiente de Tester — 2026-12-02

### Suite autónoma T036

Tester ejecutó desde una carpeta de salida propia y sin iniciar Google:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$report = 'D:\Proyectos\MarVirtualPlatform\handoffs\005-explorador-accesos\evidence\suite-20261202-tester-escalated'
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Invoke-Spec005Suite.ps1 -ApiSource D:\Proyectos\API_dev -ReportDirectory $report
```

| Capa | Resultado | Límite |
|---|---|---|
| Angular TestBed/jsdom | **3 PASS** | Composición sintética: grupo único con dos homónimos, estado variable junto a resultados y estado vacío sin encabezado. No sustituye navegador ni cotejo visual. |
| Mantarraya + LocalDB sintético | **39 PASS** | Fixture SPEC005PQA/LocalDB temporal; cubre seis relaciones en ambos sentidos y parte de contexto, errores, presentación y contacto. Corre contra la fuente de API_dev, no contra SQL DEV. |
| Regresión Mantarraya SPEC 004 | **7 PASS** | Dobles aislados para permisos, respuesta inválida, 429, timeout, 5xx y SQL; no provocó fallos del servicio compartido. |
| Mantarraya SPEC 005 | **43 PASS** | Filtros del resolver/SP y regresiones de SPEC 005; salida caso por caso en `cases.csv`/`cases.json`. |
| Total de la repetición | **92 PASS** | `evidence/suite-20261202-tester-escalated/`; logs y huellas en el mismo directorio. El runner necesitó elevación de proceso para compilar API_dev en esa carpeta; no ejecutó migraciones ni cambió DEV. |

Fuente/versión: repositorio `MarVirtualPlatform`, rama `main`, HEAD
`469a8b19274cc729180b4f3e11f6936b812d645d`, árbol local modificado. `API_dev`
no dispone de Git verificable; `version.csv` registra SHA-256 de scripts,
fuentes, controlador, SP y modelos usados. Los resultados se consideran
pruebas de fuente candidata con LocalDB, no prueba del contenedor Mac.

### Preflight y resultado de T034/T043

| Caso/criterio | Estado | Motivo verificable |
|---|---|---|
| T005-27/28/29, representación en Angular | `PASS` en el nivel TestBed/jsdom indicado por la suite; relación/SP cubierta en LocalDB | Ver `cases.csv` y `angular.json`. No se reporta E2E de cada consulta en Angular DEV. |
| T005-30 reapertura/historial en Angular | `PARTIAL` | Las aserciones API/locales pasan; no se repitió abrir y reabrir historial en Faro DEV. |
| T005-31/T005-22 visual | `BLOCKED` como comparación Tester completa; T028 sigue `PARTIAL` | No hay capturas persistidas del candidato en escritorio/viewport estrecho ni comprobación propia de `Computed → color`, `::placeholder` y tipografía contra referencia. |
| T034 (T005-27 a T005-31 en candidato exacto) | `PARTIAL` | Se ejecutaron las capas locales posibles, pero no el candidato del contenedor DEV con autenticación/fixture QA ni la comparación visual requerida. La puerta no se considera satisfecha. |
| T043 (Email/Phone desde Angular DEV) | `BLOCKED` | El contrato/SP sintético pasa en LocalDB, pero no existe en este handoff una identidad QA independiente y fixture de contacto DEV reiniciable para el recorrido Angular; no se usaron datos reales ni la sesión del PO. |
| Preflight SQL directo `marvirtual_dev` | `BLOCKED` | No se pudo leer una credencial desde el almacén autorizado. No se ejecutó `sqlcmd`; no se usó `sa`, autenticación integrada ni SSMS como sustituto. El pase LocalDB es independiente. |
| Google real | `NO EJECUTADA` | Es una integración separada y no fue simulada ni marcada PASS por este retest. |

T034/T043 quedan asignados a los responsables en `CURRENT_TASK.md`; las
pruebas locales independientes se completaron sin esperar esos bloqueos. No se
promueve `READY_FOR_QA` ni `QA_PASSED` mientras falte el preflight y la evidencia
obligatoria del candidato, contacto y comparación visual.

| Siguiente paso | Responsable | Acción |
|---|---|---|
| Completar T038 | Development | Añadir perfil de navegador de prueba desechable y capturas por caso, sin cambiar login ni abrir accesos. |
| Resolver T034/T043 | Development y custodio autorizado de acceso DEV | Entregar fixtures reiniciables y acceso QA sintético/canal autorizado; confirmar preflight SQL con SSMS cerrado y `marvirtual_dev`. |
| Retest visual T028 | Tester, después de recibir capturas/candidato | Comparar contra Figma aprobado, registrar valores computados y conservar `PARTIAL` hasta completar evidencia. |
| Puerta de QA | Coordinator | Mantener SPEC 005 en `IN_DEVELOPMENT`; no convertir los resultados parciales en PASS general ni cerrar el SPEC. |

## Ejecución independiente consolidada T038, T028, T034 y T043 — 2026-12-02

Tester trabajó en pestaña de navegador aislado con build sintético; no usó el Chrome personal, la sesión Google ni datos reales. El build `spec005-harness` se generó el 2026-12-02 a las 15:58:11 local; SHA-256 en `DEV_REPORT.md`. Comando y URL local en la sección T038 precedente y en `CURRENT_TASK.md`.

| Caso | Dictamen Tester | Evidencia propia y límites |
|---|---|---|
| T005-32 / T039: «Dame la descripción del ROL User» | `PASS` funcional aislado | Mostró `SPEC005PQA_APP_A` y descripción sintética del rol, sin coincidencias de cuentas. |
| T005-33 / T039: «Dame la descripción del ROL User en EL FARO» | `PASS` funcional aislado | Conservó solo `ELFARO` y la descripción sintética del rol. |
| T038: preparación completa del navegador | `PARTIAL` | La ruta protegida abre con identidad sintética; no se probó un perfil Chromium administrado por el launcher y no hay capturas persistidas por caso. |
| T028: layout y estilos | `PARTIAL` | Comparé 1440×900 y 390×844. Tarjetas alineadas y diagrama estrecho con scroll interno, sin overflow horizontal de la página. Colores observados: título `#1a1b22`, contexto `#1e40af`, detalle `#4b5563`. Instrument Sans y Wix Madefor Display no estaban disponibles (`document.fonts.check=false`); faltan capturas persistidas. Tipografía/fidelidad visual incompleta. |
| T034: Angular integrado con API DEV | `PARTIAL` | Además del navegador sintético ejecuté suite: SPEC005 43 PASS, SPEC004 7 PASS y Angular TestBed/jsdom 3 PASS. No se recorrieron todos los casos T005-27…31 contra el candidato integrado Angular/API DEV. |
| T043: Email y Phone desde Angular DEV | `BLOCKED` | Contrato sintético cubierto por la suite; falta fixture de contacto sintético reiniciable en DEV y cuenta QA independiente. No consulté información real ni reutilicé la identidad del PO. |
| SQL preflight directo | `BLOCKED` | Puertos del túnel escuchan en la IP actual `192.168.3.188`; no había lector de secreto autorizado para `marvirtual_dev`. No se ejecutó `sqlcmd`; LocalDB no sustituye este control. |

Logs de suite por filtro: `evidence/suite-20261202-tester-final-r4/`. Resumen por caso e intentos: `evidence/retest-20261202-t038-t028-t043-t034.md`. Swagger de `RAG-MarVirtual` respondió, pero no sustituye QA autenticado. T028 y T034 permanecen `PARTIAL`, T043 y SQL `BLOCKED`; no habilita `READY_FOR_QA` ni cierre normal.

## Repetición de Tester en perfil temporal — T038/T028/T034 — 2026-12-02

Tester ejecutó esta repetición desde cero en el build aislado. No utilizó la
sesión, Chrome, cuenta Google ni datos reales del PO y no llamó a los servicios
DEV. El navegador fue Chrome 158.0.8127.38, en perfil temporal nuevo eliminado
al finalizar. Build `npm run build -- --configuration spec005-harness`;
runner:

```powershell
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1 -Role Tester -EvidenceDirectory 'handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202-run4'
```

La URL de esta ejecución fue `http://127.0.0.1:34314/administracion-accesos`;
el runner escoge puertos libres, automatiza cada caso, guarda hashes, reporte y
capturas, y elimina perfil/procesos al terminar. La versión de los artefactos
se identifica por los SHA-256 de `report.json`: `index.html`
`F9040A98B5F5F76DA0286930F9210F47F82F37E3B149842479E82BE5AEF142B8`, `main.js`
`B1C4B112C67BD48526AAD016C8EC4E89B4A865FCCA75572DED1C92710A866EC4` y
`styles.css`
`C5F62BFA26EE6117CE4A4E58CAF80254A1635491B8A7F5F37AF722C5C93667CB`.
El reporte caso por caso está en
`handoffs/005-explorador-accesos/evidence/angular-browser-tester-20261202-run4/report.json`.

| Caso | Resultado independiente Tester | Evidencia |
|---|---|---|
| T005-33 — «Dame la descripción del ROL User en EL FARO» | **PASS** presentación sintética: mostró contexto `ELFARO` y la descripción de ese rol, sin coincidencias de usuarios ni otra aplicación | `evidence/angular-browser-tester-20261202-run4/T005-33.png`; SHA-256 `3DBF2AAE1F13B14F8B6AA2B48A16D1E2D60828E0CA014B690816076A776400F2`. |
| T005-32 — «Dame la descripción del ROL User» | **PASS** presentación sintética: mostró `SPEC005PQA_APP_A` y descripción del rol | `evidence/angular-browser-tester-20261202-run4/T005-32.png`; SHA-256 `67313627F74CBCA4B1AFCC12024EE1F0F4611475523D1408A7240AA0BFD1C49A`. |
| T028 escritorio 1440×900 | Captura/medición ejecutada; comparación completa **PARTIAL** | `T028-desktop.png`, SHA-256 `6D56A6BDDC6EF45FE42EC1E1BAA1509A840AF17EFBE3A3EBC6368389482C5AAC`. Página: scrollWidth/clientWidth 1425/1425. Valores efectivos y fuentes cargadas se detallan abajo. |
| T028 viewport estrecho 390×844 | Captura/medición ejecutada; comparación completa **PARTIAL** | `T028-narrow.png`, SHA-256 `C6F9BD64064ADE9744F6EEDFF30C4F0734EF35B84E0450C139AD0164193B2BB9`. Página: 375/375; diagrama 317/920 con scroll interno. |
| T034 Angular TestBed | **4/4 PASS** en la repetición Tester | `evidence/angular-browser-tester-20261202-run2/angular-unit-tester.log`; suite Vitest, 1 archivo. Incluye presentación estructurada e historial abierto, pero no recorre todos los casos contra API DEV. |

Computed en el navegador, mismas reglas de la referencia consultada: título de
sección `rgb(75,85,99)`, Instrument Sans 12 px/500/16 px; etiqueta de relación
`rgb(30,64,175)`, Instrument Sans 12/500/16; título de entidad
`rgb(26,27,34)`, Wix Madefor Display 15/600/22; detalle `rgb(75,85,99)`,
Instrument Sans 12/500/16. Las familias Instrument Sans y Wix Madefor Display
reportaron `document.fonts.check=false` en ambas capturas. El layout y los
colores observados quedaron registrados; la tipografía efectiva no se confirmó,
por lo que T028 **sigue PARTIAL**. No se reemplazó ni alteró la referencia
aprobada.

La primera corrida de Tester quedó como **FAIL del runner, cero casos** porque
el puerto fijo 4305 estaba ocupado; evidencia
`evidence/angular-browser-tester-20261202-run1/failure.json`. El runner no
terminó el servidor desconocido. Tras elegir puerto dinámicamente, Tester
repitió el proceso desde cero y obtuvo los resultados anteriores. El perfil
temporal fue limpiado; el conteo final de directorios `spec005-chrome-*` en
`%TEMP%` fue cero.

Estos resultados no son pruebas del resolver/SP de Mantarraya ni integración
real. T034 sigue **PARTIAL** por los recorridos faltantes en el candidato
integrado; T043 sigue **BLOCKED** por falta de cuenta QA sintética y contacto
reiniciable en DEV. El preflight SQL con `marvirtual_dev` sigue **BLOCKED**:
esta sesión no tiene acceso de lectura al secreto autorizado y no se ejecutó
`sqlcmd`. No se usaron `sa`, autenticación integrada, secretos en argumentos ni
la sesión del PO. Google real permanece separado y no fue probado. No se cambia
el estado general de SPEC 005 ni se promueve `READY_FOR_QA`.

## Retest independiente dirigido para cierre — Tester — 2026-12-02

No se ejecutó Analyze ni la suite completa. Tester cotejó `run4/report.json`
y sus capturas, y repitió únicamente el cotejo visual afectado de T028 con
`-VisualOnly`, perfil nuevo y Chrome 158.0.8127.38.

| Caso | Resultado independiente | Evidencia |
|---|---|---|
| T005-32 | `PASS` | Consulta sin aplicación mostró `SPEC005PQA_APP_A` y descripción del rol, no coincidencias de usuarios. `evidence/angular-browser-tester-20261202-run4/T005-32.png`; SHA-256 `67313627F74CBCA4B1AFCC12024EE1F0F4611475523D1408A7240AA0BFD1C49A`. |
| T005-33 | `PASS` | «Dame la descripción del ROL User en EL FARO» presentó solo `ELFARO` y su descripción. `evidence/angular-browser-tester-20261202-run4/T005-33.png`; SHA-256 `3DBF2AAE1F13B14F8B6AA2B48A16D1E2D60828E0CA014B690816076A776400F2`. |
| T028 / T005-22 y T005-31 | `PASS` | `evidence/t028-tester-20261202-run2/report.json`; capturas desktop/narrow/narrow-end. Instrument Sans 500/12 px y Wix Madefor Display 600/15 px cargaron; valores Computed coinciden con Plan. Desktop: página 1425/1425, diagrama 1251/1251. Narrow: página 375/375, diagrama 317/920 con scroll interno; orden y última tarjeta visibles. La medición anterior dio `false` porque el perfil aislado no completó las solicitudes externas a Google Fonts; no faltaban las familias en el código ni se sustituyeron. El retest permitió cargar `fonts.googleapis.com` y `fonts.gstatic.com`, y comprobó los pesos exactos del Plan. |
| T038 reproducibilidad limpia | `PASS` | En copia limpia, `npm ci --no-audit --no-fund` restauró 311 paquetes y compiló el harness. Tester independiente repitió T005-32/33 con Chrome temporal. Reporte `evidence/angular-browser-tester-20261202-clean1/report.json`; Development `.../angular-browser-development-20261202-clean1/report.json`; SHA `main.js` `ABBFE2A4BA1BEFC49F6FEADC7E51B6B6FF72043592E663BFD02F34CBDB22084C`. Intentos anteriores online/offline preservados en `evidence/t038-clean-install-20261202/clean-install-result.json`; fallo de puerto en run1. |
| T034 / SC-013 | `PARTIAL` | TestBed 4/4; no se ejecutó Angular→Mantarraya DEV para seis relaciones y seguimientos. Development entrega candidato/fixture; el custodio habilita identidad QA sintética por canal autorizado; Tester ejecuta E2E después del preflight SQL. |
| T043 | `BLOCKED` | Sin contacto sintético reiniciable ni identidad QA independiente en DEV; no se consultaron datos reales. Development/custodio prepara fixture y canal; Tester verifica email, teléfono y ambigüedad. |
| Preflight SQL | `BLOCKED`, requerido por T034 y para preparar T043 | SSMS cerrado; `sqlcmd` instalado; forward `127.0.0.1:11433` no respondió y el almacén autorizado de secretos no está disponible. No se intentó login. Custodio restablece el forward y lector secreto; Development ejecuta SQL-auth con SSMS cerrado. |

T028 y T038 quedan PASS. T034 sigue PARTIAL y T043 BLOCKED. No se cumplen
todavía todos los criterios obligatorios; Tester no recomienda
`READY_TO_CLOSE`.

## Ejecución adicional API/SP y preflight — Tester — 2026-12-02

Comando ejecutado:

```powershell
dotnet run --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'
```

El proceso compiló el candidato fuente disponible y creó/limpió una base
LocalDB temporal con fixtures sintéticos. Resultado observado: **39 PASS, cero
fallos**. Se verificaron seis relaciones en ambas direcciones; doce
seguimientos sin nueva llamada al clasificador; homónimos, selección, permisos,
contexto, expiración, historial, dispositivos, y T005-34 con teléfono/email
sintéticos. La prueba de contactos no hizo una búsqueda de persona por teléfono;
T043 no queda completa por esa cobertura parcial.

El resultado pertenece a API/SP en proceso con clasificador controlado. No es
el recorrido independiente Angular→Mantarraya HTTP solicitado por T034/SC-013
y no demuestra presentación/historial en un navegador conectado. Por esa razón
T034 permanece `PARTIAL` y T043 `BLOCKED` para sus casos Angular integrados.
La lista de resultados, el comando y límites están en
`evidence/sql-preflight-20261202.md`.

Con SSMS cerrado y credencial existente leída sin mostrar contraseña, se
confirmó por túnel SQL DEV la base `MarVirtualDb_Dev`, login `marvirtual_dev` y
usuario efectivo `marvirtual_dev`; exit 0. El preflight de conexión queda
`PASS`, pero no se aplicó migración ni se verificaron permisos de migración.
Evidencia: `evidence/sql-preflight-20261202.md`.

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
