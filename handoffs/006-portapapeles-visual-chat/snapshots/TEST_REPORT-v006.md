# Reporte Tester independiente — SPEC 006

- **SPEC / bloque / ejecución QA:** SPEC 006 · preprueba sintética de arranque solicitada por PO · TEST-006-001 / retest TEST-006-002.
- **Nivel:** L3.
- **Autor / última ejecución / zona:** Tester · 2026-12-02T16:55:45-06:00 · America/Mexico_City.
- **Autorización / HMS:** `PO-006-DEV-001`; asignación preliminar `COORD-006-004` en `EXECUTIONS.md`; alcance limitado al runner Angular sintético, antes de la puerta formal.
- **DEV_REPORT / criterios revisados:** `DEV_REPORT.md`; matriz `specs/006-portapapeles-visual-chat/tests/test-plan.md`; runner `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs`; fixture `MarVirtualWeb/src/test-harness/spec006/main.ts`.
- **Estado Git:** raíz `D:/Proyectos/MarVirtualPlatform`; rama `main`; HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol con cambios previos. Para `D:\Proyectos\API_dev`, Git `NO_DISPONIBLE` según DEV_REPORT.
- **Candidato de integración/API:** `NO_VERIFICABLE`; no hubo paquete/imagen/API DEV ni prueba HTTP.

## Preprueba de arranque — separada de la puerta IN_QA

- **Entorno/dispositivo:** proceso aislado local del Tester; Microsoft Edge headless, perfil temporal nuevo. No se usó el navegador ni una sesión del PO.
- **Servidor:** Angular `spec006-harness` en loopback; datos sintéticos; dominios `fonts.googleapis.com` y `fonts.gstatic.com` bloqueados.
- **Fixture/reset:** `SyntheticAccessAdminChatService` y `SyntheticAuthSessionService`; nuevas instancias de servidor/navegador/perfil al ejecutar el comando. No representa usuarios/roles ni acceso de API real.
- **Referencias:** Figma y fuentes revisadas en SDD/DEV_REPORT; sin cotejo visual/computed en esta ejecución.
- **Comando ejecutado desde `MarVirtualWeb/`:**

```powershell
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-angular-smoke.json'
node scripts/spec006-clipboard-smoke.mjs
```

- **Primer intento:** `FAIL`, exit code 1. Las nueve aserciones funcionales alcanzaron PASS (cajas vacías, lista→selección→caja, reemplazo, seis tipos, homónimos, inserción conservando borrador sin enviar, salida, recarga y logout); al borrar el perfil, Edge aún bloqueaba `es-ES-3-0.bdic` y Node terminó con `EBUSY`. Evidencia cruda `evidence/TESTER-angular-smoke.json` se conserva junto con este resultado.
- **Hallazgo/corrección:** Development recibió el defecto, esperó el cierre del árbol Edge/Angular antes de borrar el perfil y movió la escritura del JSON después de la limpieza. No hubo cambios del Tester al código.
- **Retest independiente 1:** `PASS`, exit code 0, 9/9 assertions y limpieza completa; evidencia `evidence/TESTER-angular-smoke-retest.json`. No se reutilizó el JSON de Development.
- **Retest independiente 2:** tras agregar la comprobación explícita de logout y reentrada, `PASS`, exit code 0, 9/9 assertions y limpieza completa; verifica que las seis cajas están vacías tras abrir de nuevo el chat. Evidencia más reciente `evidence/TESTER-angular-smoke-retest-02.json`.
- **Acuse CT-006-26 / IN_QA:** `BLOCKED`. No se verificó candidato inmutable con build/SHA/URL, acceso real a rol/canal, manifiesto/fixture integral ni referencias visuales. Esta preprueba anterior a READY_FOR_QA no equivale al acuse contractual.

## Resultados propios y límites

| Comprobación | Resultado | Evidencia / productor | Límite |
|---|---|---|---|
| Arranque Angular aislado y render inicial | PASS | Ejecución Tester; `evidence/TESTER-angular-smoke.json` | Workspace local, no candidato inmutable. |
| Lista→selección→caja; reemplazo; seis cajas; homónimos | PASS | Retest independiente; `evidence/TESTER-angular-smoke-retest.json` | Datos sintéticos del harness, sin backend/autorización real. |
| Inserción en borrador conservado sin enviar | PASS | Valor final y contador de mensajes comprobados en Edge en el retest | Sólo cursor final; no rango, límite ni fallback de cursor ausente. |
| Limpieza al salir, recargar y cerrar sesión | PASS | Retest más reciente: navegación fuera/dentro, reload y logout seguido de nueva entrada | No prueba historial de API ni storage/request con inspección de red completa. |
| Terminación y retiro de perfil temporal | PASS en ambos retests; FAIL en primer intento | Tres ejecuciones propias; primera `EBUSY`, dos retests exit code 0 | El arreglo fue realizado por Development y comprobado independientemente después. |
| Comparación visual/computed | BLOCKED | No ejecutada | Falta comparar referencia autorizada/fuentes originales, móvil/escritorio y computed. |
| API/DEV e integración real | BLOCKED | No ejecutada | Forward HTTP/API no verificado; falta candidato, cuenta/canal y datos del proveedor. |

Las comprobaciones sintéticas del recorrido pedido pasan en el retest Tester más reciente; no es cobertura completa CT-006-01..25 ni preflight contractual CT-006-26. El comando de arranque fue ejecutado por Tester por su cuenta, pero no se declara `READY_FOR_QA` ni `IN_QA`: faltan candidato inmutable/build/SHA/URL, comparación visual/computed, fixtures formales e integración autenticada API/DEV. Evidencia inicial y fallo `EBUSY` permanecen conservados.

## Retest TEST-006-006 — normalización de correo en la caja Usuarios

**Fecha/zona:** 2026-12-02T18:03-06:00 · America/Mexico_City. **Rol:** Tester.

- **Comando** (desde `MarVirtualWeb/`): `node scripts/spec006-clipboard-smoke.mjs`.
- **Entorno:** Edge headless con perfil temporal aislado, arnés Angular sintético, sin Google Fonts ni servicios externos. Código de salida 0.
- **Resultado:** 10/10 checks PASS. Se confirmó selección `USER` con label de correo y nombre entre paréntesis; la caja e inserción conservan sólo el correo; el mensaje original mantiene su label; insertar conserva el borrador y no envía. El smoke actualizado también recorre seis cajas, reemplazo, homónimos y limpieza al salir, recargar y cerrar sesión.
- **Evidencia:** `evidence/TESTER-angular-smoke-user-email-box-retest.json`.
- **Límite:** este retest del runner no ejecuta la matriz completa de CT-006-03/13, no compara computed/capturas y no constituye el acuse contractual CT-006-26 sobre un candidato inmutable con fixtures/reset formales. Se conserva `READY_FOR_QA=NO`, `IN_QA=NO`.
- **Aclaración de entorno:** al momento de este retest, Development ya había desplegado el paquete de API a Mantarraya DEV y comprobado Swagger (DEV_REPORT DEV-006-015). Tester no ejecutó integración autenticada contra esa API ni validó un candidato Angular desplegado.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar candidato/manifest/cuenta/fixture y preflight contractual para QA L3 | Coordinator / Development / proveedor autorizado | Recorrido sintético ejecutado por Tester y retest del caso logout/reentrada PASS; CT-006-26 formal y CT-006-27 siguen BLOCKED; no IN_QA | Ninguna para resolver recursos ya autorizados; requerir nueva autorización si se amplía destino/cuenta/SQL/`Enviar`. |

## Retest independiente posterior a PO-006-VIS-003 — TEST-006-003

**Fecha/zona:** 2026-12-02 · America/Mexico_City. La ejecución se hizo sobre el workspace vigente después del cambio de familia a Inter. Primer intento bajo sandbox compiló Angular, pero agotó 90 s esperando HTTP local; `Invoke-WebRequest` confirmó que los sockets estaban restringidos. No se alcanzó el flujo ni se generó evidencia de aplicación en ese intento. Se autorizó y ejecutó de nuevo con loopback local habilitado.

- **Comando:** `node scripts/spec006-clipboard-smoke.mjs` desde `MarVirtualWeb/`, con `SPEC006_EVIDENCE_PATH` apuntando al JSON separado.
- **Entorno:** servidor Angular `spec006-harness`, Edge headless/perfil temporal, datos sintéticos; `fonts.googleapis.com` y `fonts.gstatic.com` bloqueados.
- **Resultado:** PASS, exit code 0, 9 checks. Evidencia: `evidence/TESTER-angular-smoke-fonts-retest.json`.
- **Recorrido confirmado:** seis cajas vacías/encabezados, lista→selección→caja, lista retenida, reemplazo de aplicación, seis tipos, etiquetas/IDs homónimos, inserción en borrador conservado sin envío, limpieza al salir/reentrar, recarga y logout.
- **Límite:** smoke funcional; no mide fuente computada/render ni coteja Figma, y no prueba cursor medio/inicio, límites, requests/metadata real, API autenticada ni candidato inmutable. No convierte CT-006-23/24 o CT-006-26 formal a PASS; `READY_FOR_QA=NO`, `IN_QA=NO`.

La preprueba confirma que el arnés inicia y que el flujo sintético vigente pasa sin Google Fonts. El bloqueo de red del primer intento pertenece al sandbox; el intento final sí utilizó el loopback local requerido.

## Retest final de tipografía — TEST-006-005

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Tras fijar literalmente `font-family: 'Inter', sans-serif` según la plantilla, Tester inició de manera independiente el workspace vigente con el mismo comando y sin Google Fonts.

- **Entorno/comando:** Edge headless y perfil aislado; `node scripts/spec006-clipboard-smoke.mjs` desde `MarVirtualWeb/`, loopback local habilitado y dominios Google Fonts bloqueados.
- **Resultado:** PASS, exit code 0, 9/9 checks. Evidencia `evidence/TESTER-angular-smoke-fonts-retest-02.json`, runAt `2026-12-02T23:24:41.843Z`.
- **Límite:** confirma arranque y flujo sintético en el workspace actual. No lee computed font/render ni compara Figma; CT-006-23/24 y CT-006-26 formal siguen pendientes. No hay `READY_FOR_QA`/`IN_QA`.

## Preflight T029 y recorrido completo del candidato — TEST-006-007

**Fecha/zona:** 2026-12-02T18:31-06:00 · America/Mexico_City. Asignación Coordinator vigente en el mismo chat. Tester ejecutó el candidato sin reutilizar sesión/perfil del PO y con datos sintéticos, Google Fonts bloqueado, Edge `158.0.4370.45` y servidor temporal sólo en loopback.

- **Candidato/versión:** `spec006-angular-20261202-182207`, URL `http://127.0.0.1:4306/administracion-accesos`, SHA-256 del manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`; assets revalidados por CandidatePath.
- **Preflight command:** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-182207\candidate.json'`.
- **Resultado propio Preflight:** PASS, exit 0, 3/3. Evidencia `evidence/retest-Preflight-20261202-183014/Preflight-evidence.json` y `summary.json`.
- **Recorrido completo del candidato:** el mismo comando con `-Mode All` terminó PASS, exit 0, 17/17. Casos incluyen seis cajas vacías, admin/no-admin sintéticos, historial actual/legacy, lista→selección→caja, lista visible, reemplazo, seis entidades, homónimos, inserción en caret sin enviar con el borrador conservado, email USER, limpieza al salir/recargar/logout y reset. Evidencia `evidence/retest-All-20261202-183050/All-evidence.json`, `cases.csv`, capturas desktop/móvil y `visuals/computed-styles.json`.
- **Inspección visual propia del elemento cambiado:** viewport capturado en 1440×900 y 390×844; clase nativa `badge bg-secondary`, blanco sobre `rgb(0, 211, 199)`, 10.5 px/700, radio 4.8 px. CSS declara `Inter, Arial, Helvetica, sans-serif`; CDP reporta renderer real Arial. No se acredita Inter renderizado en el entorno aislado ni una comparación visual tipográfica equivalente a la referencia; T002/CT visual permanece PARTIAL.
- **Dictamen:** CT-006-26 PASS como preparación/acuse de arranque: hash, comando, URL, roles/reset sintéticos y flujo inicial quedaron comprobados independientemente; no es PASS de los otros 26 CT. El smoke completo PASS demuestra el recorrido sintético en candidato exacto. CT-006-27 autenticado/API sigue BLOCKED por falta de cuenta/canal/fixture QA acreditado; no se usa Swagger como sustituto.

Esto permite iniciar QA independiente con lo disponible. Los casos funcionales/visuales restantes mantienen sus estados específicos y dependencias. No equivale a cierre de SPEC.
