# Evidencia Tester — Chat68 y cotejo visual

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Ejecución:** TEST-006-017 · Edge 158.0.4370.45 · viewport 1440×900 y 390×844 · perfil temporal aislado · solicitudes Google Fonts bloqueadas.

## Evidencia por capa

| Capa | Comando/entrada | Resultado | Alcance |
|---|---|---|---|
| A — API sintética LocalDB | `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` | 41 PASS, 0 FAIL, exit 0 | Fixture LocalDB sintético recreado por corrida y eliminado al terminar; no SQL DEV ni cuentas reales. Log `TESTER-Chat68-LocalDB-20261203.txt`. |
| A — resolvers/presentación API | Mismo proyecto con `-- --filter SPEC006` | 23 PASS, exit 0 | Cubre seis listados genéricos (intención), filtros, homónimos, referencias, proyección y compatibilidad; no prueba consultas reales C. Log `TESTER-Chat68-SPEC006-20261203.txt`. |
| B — Angular sintético, arranque | `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-224130\candidate.json'` | 3/3 PASS, exit 0 | Manifest `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; harness reiniciable; evidencia `retest-Preflight-20261202-233804/`. |
| B — Angular sintético, All | Mismo runner y `-Mode All` | 22/22 PASS, exit 0 | Seis cajas, lista→selección→caja, reemplazo, homónimos, inserción con borrador conservado sin envío, limpieza al salir/recargar/logout. Evidencia `retest-All-20261202-233222/`. No envía las 68 preguntas a la API. |
| C — Angular→Mantarraya→SQL DEV | Sondeos TCP loopback 4200, 15009 y 11433 desde este entorno | BLOCKED: los tres puertos cerrados | Sin consultas, autenticación ni escritura. Falta canal de identidad QA y fixture sintético autorizado/reset. |

Los comandos exactos, estados y limitaciones conservan las evidencias JSON/CSV y logs del mismo candidato. Las pruebas sintéticas no elevan ninguna de las 68 preguntas a PASS global: se mantiene 0 PASS, 44 PARTIAL y 24 BLOCKED; C sigue 68 BLOCKED.

## Cotejo visual del Badge

**Fuentes:** [Figma aprobado, nodo 1:40](https://www.figma.com/design/e78LnPVn8lwFAq4PdMtpiZ/MarVirtual?node-id=1-40) y su instancia `25:1096`; decisión vigente Q-003 ordena usar la variante nativa de PreClinic `badge bg-secondary`, sin forzar la instancia Figma. Fuente local de plantilla: `Plantilla/angular/src/assets/scss/components/_badge.scss` y `_variables.scss`.

| Propiedad | Esperado por plantilla/Q-003 | Observado en Angular candidato |
|---|---|---|
| Clase/color/fondo | `.badge bg-secondary`; `#00D3C7` | `badge bg-secondary`; `rgb(0, 211, 199)` — coincide |
| Texto/tamaño/peso/línea | Blanco; `0.75em` (10.5 px en el contexto), 700, línea nativa 1 | Blanco; 10.5 px, 700, 10.5 px — coincide |
| Radio/alineación | `.3rem` (4.8 px), vertical-align middle | 4.8 px; evidencia CSS de alineación no recogida en JSON — pendiente de inspección computed |
| Padding | `0.25rem 0.45rem` = 4 px × 7.2 px | `3.675px 6.825px` — **difiere** |
| Familia efectiva | Inter de la plantilla | CSS declara Inter; CDP lista Arial como fuente renderizada porque Google Fonts está bloqueado; no hay archivo Inter local en los assets revisados — no se certifica apariencia tipográfica |

**Dictamen CT-006-23:** FAIL por padding del Badge distinto a la hoja de estilos nativa aprobada. La familia tipográfica permanece PARTIAL por falta de Inter local verificable sin Google. No se editó código ni se descargó fuente. Reproducción: abrir `visuals/badge-context.png`; revisar `visuals/computed-styles.json` del retest y comparar con el SCSS citado. Capturas escritorio/móvil en la misma carpeta.

## Preflight de integración DEV y bloqueo

Sondeos de sólo conexión TCP desde el ambiente Tester: `127.0.0.1:4200=CLOSED`, `127.0.0.1:15009=CLOSED`, `127.0.0.1:11433=CLOSED`. No se usó sesión de navegador del PO, cuenta personal, SQL, token ni secreto. El runner Angular aislado usa `127.0.0.1:4306`, independiente de DEV.

- **Responsable del bloqueo de conectividad/cuenta/fixture:** administrador o proveedor del entorno QA; requisito mínimo: forward vigente del API DEV en `15009`, identidad de prueba por canal autorizado y fixture sólo sintético, reiniciable y con permisos de lectura. La ruta `4200` debe servir el candidato Angular y su proxy `/api` debe apuntar a `15009`.
- **Responsable de identificar candidato:** Development; tras la autorización exacta de SHA r6, ejecutar Preparar/Enviar conforme al runbook, registrar imagen activa y endpoint verificado. La autorización exacta sigue pendiente; T037 permanece activo.
- **Requisito SQL:** no se pide ni ejecuta cambio SQL. Si el smoke contractual requiere verificación de conectividad SQL DEV, Development debe acreditar el túnel/puerto `11433` con SSMS cerrado y principal autorizado, sin revelar credenciales; si la consulta puede validarse con fixture del proveedor en la propia API, no abrir acceso SQL a Tester.
- **Fuente Inter:** responsable Development/administrador UI debe localizar un archivo aprobado y licenciado disponible offline. Si no existe, sólo el PO puede decidir entre proveer ese recurso o aceptar otra fuente; Tester no la reemplaza unilateralmente.

**Gate:** `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No se cierra SPEC006.
## Retest Tester CT-006-23 — TEST-006-018

Se repitieron Preflight 3/3 y All 22/22 PASS con Edge 158.0.4370.45 sobre el candidato spec006-angular-20261202-234318, manifest SHA-256 DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A, con perfil aislado y Google Fonts bloqueado. Evidencia Tester: retest-Preflight-20261202-234507/ y retest-All-20261202-234527/.

Computed Tester independiente: badge bg-secondary; color rgb(0,211,199), texto blanco; fuente declarada Inter; tamaño 10.5 px, peso 700, line-height 10.5 px; radio 4.8 px; padding 4px 7.2px; vertical-align middle; alto 18.5 px. Valores de color, padding, alineación y geometría verificados contra Q-003 / _badge.scss. Se confirma corrección local del hallazgo DEF-006-009.

Inter no se renderiza en este perfil: Google bloqueado y CDP lista Arial como fuente del texto. No hay archivo Inter local revisado en los assets de la plantilla. Así, el subcriterio tipográfico queda PARTIAL. Tampoco se ejecutó cotejo computado de todos los estados de foco/teclado que pertenecen al bloque visual. CT-006-23 permanece PARTIAL; el FAIL inicial de TEST-006-017 permanece registrado sin borrado. Sin integración DEV, identidad/fixture QA ni sesión personal.
