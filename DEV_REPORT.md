 

## Reconciliación dirigida para cierre — Development — 2026-12-02

Sin Analyze ni ejecución de la suite completa. Se cotejaron las evidencias de
run4, el retest visual de T028 y el requisito de reproducibilidad de T038.

| Caso | Resultado Development | Evidencia / límite |
|---|---|---|
| T038 / T005-32 y T005-33 | PARTIAL | El runner construye el candidato, abre Chrome en perfil temporal, elige puerto libre, sirve respuestas sintéticas y guarda reportes/capturas por caso. SHA de artefactos en `evidence/angular-browser-tester-20261202-run4/report.json`; Tester repitió y obtuvo PASS en ambos casos. Se intentó validar instalación desde una copia de fuente sin `node_modules` (`.scratch/spec005-clean-checkout-54d4625480ba432c904841a0bcdf6d57`); `npm ci --no-audit --no-fund` terminó `ENOTFOUND registry.npmjs.org`. Queda sin demostrar una instalación reproducible desde checkout limpio. La falla inicial del puerto 4305 queda en `evidence/angular-browser-tester-20261202-run1/failure.json`. |
| T028 / T005-22 y T005-31 | PASS en cotejo del criterio aprobado | Development run8: `evidence/t028-development-20261202-run8/report.json` y capturas. Tester independiente run2 confirma el mismo resultado. El falso negativo previo venía de la consulta con peso implícito 400 y del aislamiento de red aplicado en las corridas iniciales. La prueba corregida comprueba Instrument Sans 500/12 px y Wix Madefor Display 600/15 px; bloquea solo `accounts.google.com` y evidencia recursos Google Fonts. Ambas familias cargan. No faltan familias en `styles.scss`, y no se cambió CSS, familia ni diseño. |
| T034 / SC-013 | PARTIAL | El Plan exige Angular→Mantarraya DEV para las doce direcciones y seguimientos. TestBed 4/4 y LocalDB validan capas separadas; no demuestran ese E2E. No hay identidad QA y datos reiniciables accesibles para la repetición de Tester. |
| T043 | BLOCKED | Suite sintética/API cubre el contrato de Email/Phone, pero no hay fixture de contacto sintético reiniciable ni cuenta QA independiente para el candidato DEV. |
| Preflight SQL | BLOCKED, prerequisito de fixture T043 | Confirmado SSMS cerrado y `sqlcmd.exe` presente. `Test-NetConnection 127.0.0.1 -Port 11433` devolvió `False`; además, `Get-Secret` no está disponible en este entorno. No se ejecutó autenticación SQL ni consulta. No es criterio SC autónomo; se necesita para validar identidad/permisos y para preparar el fixture si se usa SQL como seed/reset. |

No se modificó API/SQL ni el selector de SPEC 006. T034/T043 siguen siendo
criterios obligatorios pendientes; Development no recomienda READY_TO_CLOSE.
 

## SPEC010 T028 — resultado del ajuste de visibilidad del chat

PO autorizó limitar `.ai-main-card` al espacio restante, mantener el composer visible y dar scroll propio al chat, con ajuste responsive para el panel apilado. Development aplicó solo esas reglas de layout en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss` (SHA-256 `C892ABBCC6744584D1C732DE6755DDEC3807ABCBBFA5EF2873ABFF71B7EFA5C2`). El panel de captura móvil quedó acotado a 112 px con cuerpo desplazable; el chat usa el alto restante. Sin API/SQL/producto visual adicional.

Retest focal con A-CHAT/`runLocalQaCase`, Chromium `159.0.8154.6`, preflight SQL fresco PASS y limpieza individual exacta por flujo:

| Viewport | Open / Unicode observado | Chat | Composer / página | Limpieza |
|---|---|---|---|---|
| 1440×900 | Open PENDING; prompt `¿En qué aplicación?` correcto; valores `á`/`ñ` no capturados | 425/425 px, sin overflow; scroll largo NOT_RUN | visible, top 849/bottom 887; `scrollY=0` | Cancel 200/CANCELLED, operación correlacionada; Screen/conversación/mensajes 0/0/0 |
| 390×844 | Open PENDING; prompt `¿En qué aplicación?` correcto; valores `á`/`ñ` no capturados | scrollTop 71, scrollHeight 186, clientHeight 115; prompt visible/al fondo; turnos largos NOT_RUN | visible, top 793/bottom 831; `scrollY=0` | Cancel 200/CANCELLED, operación correlacionada; Screen/conversación/mensajes 0/0/0 |

Los dos intentos fijos expiraron a los 25 s esperando una respuesta en el tramo del selector/selección; el script no conserva cuál espera concreta falló y no se afirma selección de Aplicación. No hubo Capture/Confirm, ni Pantalla creada. Autoscroll móvil queda PASS focal solo para el mensaje inicial con overflow; el desktop no generó overflow y el caso largo no se ejercitó. Unicode con `á`/`ñ`, código/ruta/título, respuestas largas y screenshots de esos estados siguen NOT_RUN. Screenshots solo de Open inicial: desktop SHA `73269C232A7DDD482266536B52F61BBE15C64F575114BEC4D1E0659E54590BEF`; móvil SHA `9B14E214E626AF3A55ED3E61659A8CB618BD50CB6C15B019F28FA3AF4743D106`.

Resultados separados: desktop SHA `891DA3F619175EB7F4C492658B874074E5A0ECDAB519DF4BE8222ECAA11E51AB`; móvil SHA `C64E0CBD7A74F553FF603A2CBAF1F6881C06E50AB0794BAEFFB356978A1DD503`; script de escenario SHA `66FFA40EB025B11B4C4EC7C723C53B979B2F059E389C167978DCA5BA3E89D9376F`. T028 AC-010-10/11 permanecen PARTIAL; no se declara PASS integral.

Comandos y salidas: `node --check handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211/run-t028-attempt-05.mjs` exit 0; `node handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs` PASS antes de cada secuencia y en cada postcheck; `node .../run-t028-attempt-05.mjs desktop` exit 0, PARTIAL; misma orden con `mobile` exit 0, PARTIAL. No se ejecutó build, despliegue, smoke ni QA L3.

## T028 — diagnóstico estático del timeout del selector

Revisión local de `run-t028-attempt-05.mjs`, resultados desktop/móvil y código Angular; sin navegador, API, SQL ni cambios de producto. El error persistido (`page.waitForResponse: Timeout 25000ms exceeded`) **no identifica cuál espera venció**. El script tiene dos candidatos después de `OPEN_PENDING`: la espera inline de búsqueda `/application-selector/v1/search` antes de llenar/enviar la consulta (línea 168) y la espera de `/screen-registration/v1/capture` después de hacer clic en la Aplicación candidata (líneas 180–182). Ambas usan 25 s. El resultado solo conserva `phases=[OPEN_PENDING,CANCELLED]`; no guarda el paso previo a cada espera ni resumen de request/response. Por ello no se puede determinar si el timeout ocurrió en búsqueda o en selección/captura.

El código cliente muestra que, en `APPLICATION`, `sendMessage` delega a `searchScreenApplications` (`access-admin-page.ts:264`); esa función llama `searchApplications` (`:514–535`) y maneja errores de transporte con alerta local. Si ya hay una candidata, `selectScreenApplication` invoca captura `APPLICATION` (`:539–552`). Esto hace ambas rutas técnicamente posibles, pero no permite atribuir la falla a ninguna ruta ni al API/rendimiento del servidor. No hay registro de request, respuesta HTTP, error de consola o servidor que discrimine.

Evidencia revisada: escenario SHA-256 `66FFA40EB025B11B4C4EC7C723C53B979B2F059E389C167978DCA5BA3E89D9376F`; resultados desktop `891DA3F619175EB7F4C492658B874074E5A0ECDAB519DF4BE8222ECAA11E51AB` y móvil `C64E0CBD7A74F553FF603A2CBAF1F6881C06E50AB0794BAEFFB356978A1DD503`. Conclusión: causa específica **indeterminada**. Para distinguir búsqueda de selección haría falta que un retest posteriormente autorizado registrara el stage antes de cada await y el estado/código saneado de la respuesta; no se ejecutó ni solicita ahora dicho retest.
