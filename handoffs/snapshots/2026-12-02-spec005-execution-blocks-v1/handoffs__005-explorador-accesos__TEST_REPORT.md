# TEST_REPORT — SPEC 005 / regresión de descripción de roles

**Estado actual:** `RETEST_PARCIAL` · **Nivel:** L3 · **Fecha:**
2026-12-02 · America/Mexico_City.

> Última actualización: Tester ejecutó la suite y T005-32/T005-33 de forma
> independiente. Se conservan aquí los resultados parciales; el SPEC no está
> listo para `QA_PASSED`.

## Versiones y entorno

| Elemento | Identificación | Estado |
|---|---|---|
| API DEV | Imagen más reciente identificada en DEV_REPORT: `mantarraya-dev:rel-df8694da823b72c40564d984871bc0ffdf7763a36d24d01d2076c59b78cfe026`; paquete SHA-256 `DF8694DA823B72C40564D984871BC0FFDF7763A36D24D01D2076C59B78CFE026`. | DEV_REPORT registra Swagger 200 y HTTP 401 sin bearer. Esta suite no invocó el contenedor DEV. |
| Candidato Angular aislado | `spec005-harness`, URL `http://127.0.0.1:4305/administracion-accesos`; hashes en `evidence/angular-browser-tester-20261202.md`. | Build y servicio loopback reproducibles. T038 sigue parcial: no administra un perfil desechable ni captura imágenes por caso. |
| Navegador | Dos pestañas nuevas en navegador IAB de Codex (Chromium), sin Google ni Chrome personal. Versión exacta no expuesta. | T005-32/33 repetidos por Tester; se conserva transcripción accesible, no captura. |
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

Para repetir el build de navegador, ejecutar el launcher de T038:

```powershell
pwsh -NoProfile -File specs/005-explorador-accesos/tests/Start-Spec005AngularHarness.ps1 -Accion Iniciar
```

Después abrir `http://127.0.0.1:4305/administracion-accesos` en una pestaña de
prueba nueva, consultar las frases T005-32/33 y usar recarga/pestaña nueva para
resetear. El launcher aún no crea un perfil Chromium temporal ni captura cada
caso automáticamente; por eso T038 permanece parcial aunque T039 ya repitió los
dos casos funcionales.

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
