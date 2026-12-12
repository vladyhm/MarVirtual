# SPEC007 — aviso de error tras recuperar un resumen READY

Fecha: 2026-12-08, America/Mexico_City. Responsable: Developer frontend.

## Causa y delta

Tester raíz observó en r8 que una aceptación fallida con 503 `PERSISTENCE_UNAVAILABLE`, seguida de Status READY, restauraba los botones y mantenía cero escrituras, pero solo mostraba el mensaje normal del resumen. La causa se confirmó en `CompanyRegistrationFlow.confirm`: el catch establecía un aviso de fallo y `apply(Status)` lo sustituía por `state.message`.

Se cambió exclusivamente `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` y su prueba técnica. Al reconciliar un READY válido y no vencido se conserva el aviso del fallo. `PERSISTENCE_UNAVAILABLE` se traduce mediante código conocido a: «El servicio de guardado no está disponible. No se confirmó el alta. Puedes reintentar la misma operación.» No se copia el mensaje raw del backend ni se afirma rollback. Los fallos de red conservan el aviso de resultado no confirmado. COMMITTED/CANCELLED, expiración y errores de correlación conservan su tratamiento autoritativo.

Se mantiene la misma identidad de aceptación para reintentar. La recuperación Status no crea compañías ni hace un segundo confirm automáticamente. No se modificaron contratos, controladores, estilos, composer, login, permisos, API ni SQL.

## Prueba técnica

Comando: `npm test -- --watch=false --include=src/app/features/access-admin/services/company-registration-flow.spec.ts`. Resultado observado: 1 archivo, **21/21 PASS**, salida 0.

Tres regresiones nuevas cubren 503→READY con motivo seguro y reintento de identidad exacta, red→READY con aviso conservado y READY ya vencido con aviso de expiración. El caso existente de respuesta perdida→COMMITTED añade la aserción de ausencia del aviso de error. El resto del archivo verifica autorización denegada, revisión, idempotencia, captura, cancelación y salida de vista. No se repitió la suite completa de 56 casos.

## Candidata independiente r9

- Error de guardado: `http://127.0.0.1:4221/administracion-accesos?scenario=save-error&candidate=r9`.
- Respuesta perdida: `http://127.0.0.1:4221/administracion-accesos?scenario=lost-response&candidate=r9`.
- Bind confirmado: `127.0.0.1:4221`, PID 2136, sesión 23038. Ambas rutas HTTP 200.
- R8 original permanece viva en 4220/PID 9208 para conservar el recorrido de Tester. No se sustituyen sus activos ni su evidencia.
- Comparación de `sourceHashes` de los manifiestos r8→r9: únicamente cambia `company-registration-flow.ts`. El archivo de pruebas se registra por separado; harness, estilos, marcado y dependencias originales permanecen iguales.

## Huellas y Release

| Elemento | SHA-256 |
|---|---|
| Flow anterior preservado en `DEV-ui/T014-flow-20261207-r8/company-registration-flow-before-error-fix.ts` | `5CE8C196ACF58779A44E6B5AD6841713CA69EDBD6978BBCC32CA56D437E0CCFA` |
| Flow corregido | `D90D5FD24E7932ABD0A1C4EF61FA3A60ABE03D11F98A1F51D5235CDC8A12DC46` |
| Pruebas focales | `5D63F1FA66F780A33BF5FBFE701EA22ADFAECC3425583F0F59FB779F4FCCFE88` |
| `DEV-ui/T014-flow-20261208-r9/build-manifest.json` | `B44CCB726A069BA8A358E233714721B8BD91DA6C15736F8CC6B78EEDEADA196A` |
| `main.js` harness | `651C89C599ED5E7B5A86FE10EFBE566E729F02F9B57203413CDD590887E03827` |
| `styles.css` harness, idéntico desde r5 | `D83A5F1C5EC1E0E8017FCAEBE39E75D5B435A613634C6A8DF7B93AB257D6AF58` |

Build Production `.angular/spec007-release-r9/browser`: salida 0. Build harness r9: salida 0. `DEV-ui/T014-flow-20261208-r9/release-manifest.json` registra los hashes del Release y la ausencia de los 12 marcadores de mocks, diagnósticos, contadores, controles de preparación y login DEV. El login Google permanece en el bundle. El texto seguro nuevo está presente con escapes de minificación para sus acentos; el primer probe literal Unicode se preserva en `release-manifest-literal-probe.json` para explicar ese detalle del instrumento.

Advertencias conservadas: import original Inter anidado en scope ignorado, inicial 545.79 kB frente al warning 500 kB y estilos existentes login 6.12 kB/administración 5.54 kB frente al warning 4 kB. Sin cambios de budgets ni CSS. El chunk lazy de administración crece de 90.76 kB a 91.02 kB por el aviso y su conservación.

Git revalidado: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; sin commit/push. Developer no abrió navegador ni realizó llamadas DEV, SQL o login. El cierre del defecto depende del retest independiente de Tester y su evidencia propia.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retestar error de guardado | Tester en hilo principal | r9 preparada, 21 pruebas técnicas PASS | Repetir 503→READY y comprobar motivo visible/cero éxito/cero escrituras |
| Retestar respuesta perdida | Tester en hilo principal | Regresión técnica PASS | Confirmar recuperación COMMITTED sin aviso de error ni segunda escritura |
| Mantener candidatas | Developer frontend | r8 y r9 vivas | Conservar procesos hasta orden de limpieza |
| Conciliar defecto y candidata | Coordinator | Pendiente de evidencia independiente | Vincular resultado de Tester y liberar gates pertinentes |
