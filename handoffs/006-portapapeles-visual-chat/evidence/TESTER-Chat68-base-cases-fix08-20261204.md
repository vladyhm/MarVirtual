# Tester — preflight y casos base independientes, fix08

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Git:** `D:/Proyectos/MarVirtualPlatform`, rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol ya contenía cambios previos y no fue modificado por esta ejecución fuera de TEST_REPORT/QA_COVERAGE/evidence. **API candidata:** fix08, SHA-256 del paquete verificado por el runner `4EEE0AB7B7828BD90A9E5AE39D045528190F02057E9569D6D20C8B1EF7D04041`. **SQL/SP:** SP011 en DEV se toma del SHA reportado en handoff `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`; Tester no leyó SQL en esta ejecución. **Angular:** `localhost:4200` respondió y el proxy configurado apunta a `127.0.0.1:15009`; no hay build/manifest Angular fijado, por lo que la candidata cliente no queda identificada por SHA. **Ejecución:** Edge headless perfil temporal; login/logout de cuenta QA ELFARO HTTP 200; perfil eliminado; no se usó navegador personal/Google. Sin SQL directo, fixture Verify, DML, Load o Reset.

## Preflight

| Comprobación | Resultado |
|---|---|
| `http://localhost:4200/login` | HTTP 200; puerto 4200 accesible |
| `http://127.0.0.1:15009/swagger/index.html` | HTTP 200; puerto 15009 accesible |
| SQL tunnel 11433 | TCP accesible; Tester no abrió conexión ni consultó SQL |
| API paquete fix08 | SHA esperado y observado coinciden en runner |
| Angular candidata | Sin SHA/manifest observados; servicio activo desde localhost, exact build no verificable |
| Git/HEAD | `main`, `469a8b19274cc729180b4f3e11f6936b812d645d` |

## Dictámenes

| Caso/CT | Expected | Observado en Angular/fix08 | Dictamen Tester |
|---|---|---|---|
| CT smoke de portapapeles — 21 checks | Cajas y encabezados vacíos; seis tipos; selección/reemplazo/homónimos; inserción al cursor sin enviar; historial, limpieza al salir/reload/logout | Harness Angular sintético aislado, no Mantarraya, no Google ni perfil del navegador; `PASS 21 SPEC006 startup checks`; el servidor temporal se detuvo al finalizar. Evidencia JSON conserva los checks. | PASS sólo para el smoke sintético; los CT formales permanecen PARTIAL/BLOCKED según cobertura y no se promueven globalmente. |
| 42 | Pantallas activas de HINEBA; incluye marcador fixture `SPEC006CHAT68QA_SCREEN`; el conjunto completo debe igualar el catálogo activo autorizado | HTTP 200, `APPLICATION_SCREEN/results`, 4 items, 1 grupo, marker fixture presente, Foundry=0; login/logout200. Runner conservó sólo HMAC y metadatos, no valores comparables; fixture Verify omitido. | PARTIAL; no exactMatch del conjunto completo. |
| 57 | Usuarios habilitados en `SPEC006CHAT68QA_APP_A`; sólo las membresías sintéticas del fixture | HTTP 200, `APPLICATION_USER/results`, 2 items/2 referencias, todas marcadas como referencias del fixture, Foundry=0; login/logout200. Evidencia no conserva identidad exacta de cada etiqueta (HMAC) y no hizo Verify. | PARTIAL; no exactMatch identificable por usuario. |
| 40 | Aplicaciones de la compañía sintética seleccionada, `COMPANY_APPLICATION` | El setup `COMPANY_APPLICATION` devolvió 2 items/1 app fixture y permitió seleccionar/inserir compañía sin request. La consulta siguiente respondió HTTP 200 `APPLICATION_USER/message`, 0 items, Foundry=1. | FAIL funcional: intent/dirección incorrectos, no lista aplicaciones y ruta catalogable llamó Foundry. |
| 41 | Compañías de la aplicación sintética seleccionada, `COMPANY_APPLICATION`, Foundry=0 | Setup de app sintética y selección/inserción sin request; consulta devuelve `COMPANY_APPLICATION/results`, 2 items, 3 referencias y Foundry=1. | FAIL Q022: dirección responde, pero Foundry debía ser 0. Valores exactos no persistidos. |
| 43 | Aplicación de pantalla sintética seleccionada, `APPLICATION_SCREEN` | HTTP 200, intent correcto/results, 1 item, 2 referencias, marker fixture presente, Foundry=0; selección/inserción sin request. HMAC impide cotejo exacto de etiquetas. | PARTIAL. |
| 44 | Roles de pantalla sintética seleccionada, `SCREEN_ROLE` | HTTP 200, intent correcto/results, 1 item, 2 referencias, marker fixture presente, Foundry=0; selección/inserción sin request. HMAC impide cotejo exacto. | PARTIAL. |
| 46 | Pantallas del rol en aplicación seleccionada, `SCREEN_ROLE` | HTTP 200, intent correcto/results, 1 item, 2 refs, marker fixture presente, Foundry=0; selección/inserción sin request. HMAC impide cotejo exacto de los dos filtros/etiquetas. | PARTIAL. |
| 48 | Usuarios del rol en aplicación seleccionada, `ROLE_USER` conforme a fixture/matriz | HTTP 200, `APPLICATION_USER/results` (intent difiere de expected), 2 items, 3 refs, marker fixture presente, Foundry=0; UI setup seleccionó aplicación y rol sin enviar. | FAIL funcional: intent/dirección no coincide con expected. |

Los casos55 y63 se excluyeron como ordenado. Los demás casos independientes sin expected sintético verificable (incluidos catálogos globales que podrían devolver cuentas/datos reales) no se ejecutaron: **requisito:** baseline de expected sintético exacto y acotado; **responsable:** Coordinator/Development (fixtures autorizados) y Tester al recibirlos; **acción:** proporcionar un fixture ya presente/verificado y expected por valores que se pueda cotejar sin lectura directa de SQL ni exposición personal. No se ejecutó T073 ni reconciliación global/T056.

## Comandos y evidencias

Consulta de casos ejecutada mediante el runner propio existente, con `SPEC006_RERUN_CASES` acotado por caso y evidencia nueva; el runner obtiene la cuenta QA del archivo local autorizado sólo en memoria, nunca imprime ni serializa credenciales/tokens:

```powershell
$env:SPEC006_RERUN_CASES='42'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case42-fix08-20261204.json'
node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case55-fix08-20261204.mjs'
$env:SPEC006_RERUN_CASES='57'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case57-fix08-20261204.json'
node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case55-fix08-20261204.mjs'
Remove-Item Env:\SPEC006_RERUN_CASES,Env:\SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue
```

```powershell
$env:SPEC006_RERUN_CASES='40,41,43,44,46,48'
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-base-relations-fix08-20261204.json'
node 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-case55-fix08-20261204.mjs'
Remove-Item Env:\SPEC006_RERUN_CASES,Env:\SPEC006_EVIDENCE_PATH -ErrorAction SilentlyContinue
```

El primer comando se separó por archivo de salida en la ejecución real. La salida terminal `CASE55_FAIL` es una etiqueta fija del runner focal de caso55 y **no indica que se haya vuelto a ejecutar caso55** en estas corridas; cada ID ejecutado quedó en `caseResults`. Runner omite explícitamente SQL/Verify/Load/Reset/DML.

Smoke sintético:

```powershell
node 'D:\Proyectos\MarVirtualPlatform\MarVirtualWeb\scripts\spec006-clipboard-smoke.mjs'
```

Resultado `PASS 21 SPEC006 startup checks`; evidencia fuente temporal copiada a `TESTER-Chat68-clipboard-smoke-20261204.json`, SHA-256 `73FB74EEEC6BDDEA5FC8621C9929C29BA86F5263E9F9042EEF8A176AF3BE1191`.

Evidencia por consulta: `TESTER-Chat68-case42-fix08-20261204.json` SHA-256 `BAD0010ACFB5A7ED17349CA307620DDEB971BB761CC09B74C99CBF35DFDC2528`; `TESTER-Chat68-case57-fix08-20261204.json` SHA-256 `980B055DDC1A72CFE82CE9A77E3081940E381F8E564686755EA2D74D8BA2C8FD`; relaciones `TESTER-Chat68-base-relations-fix08-20261204.json` SHA-256 `691C3503BAC9BF47882547E2BF83916B182C11231AED3E2BFCCAC8E81565BF84`. Evidencias conservan HTTP, intents, conteos, Foundry y HMAC/etiquetas sintéticas; no datos personales ni credenciales.

**Resultado de esta asignación:** 3 FAIL funcionales (40, 41 y 48), 5 PARTIAL (42, 43, 44, 46 y 57), smoke aislado 21/21 PASS. No equivale a QA global ni T056. Los casos55/63 permanecen pendientes de sus dependencias y dictámenes existentes.
