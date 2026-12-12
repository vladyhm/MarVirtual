# T027 — retest móvil tras corrección de composición

Fecha: 2026-12-11 · America/Mexico_City

## Cambio verificado

La observación inicial mostró que en móvil la columna del panel quedaba forzada a 112 px mientras el workspace recortaba el contenido; el timeline/resumen excedía ese alto y la tarjeta del chat se montaba sobre el panel. En la vista guiada móvil, el workspace ahora permite desplazamiento vertical, el panel usa altura natural y el chat ocupa una tarjeta separada con altura propia. Los selectores nuevos se limitan a `max-width:560px` y `.guided-registration-active`; desktop y chat normal conservan sus reglas.

Build: `npm run build` PASS. Hubo advertencias preexistentes de `@import` en `company-registration-preclinic.scss` y de presupuesto de bundles/styles.

## Retest

Preflight SQL y baseline exacto PASS. Una operación propia llegó a REVIEW; búsqueda, selección, captures y omisiones respondieron HTTP 200. No se pulsó Guardar/Confirm. Cancel único respondió HTTP 200/CANCELLED, con `OperationId` coincidente y `ResultScreenId=null`; postcheck exacto `POSTCHECK|1|0|0|0|0|0` PASS.

En 390×844, el panel y el resumen son legibles y ya no quedan cubiertos por la tarjeta del chat. La geometría observada confirma una columna secuencial: panel termina en y=861.67 y chat inicia en y=861.67; el chat queda debajo del panel y se alcanza desplazando el workspace (`overflow-y:auto`, `scrollHeight=1511`, `clientHeight=692`). La captura de este retest enseña el panel/resumen; la alerta/composer se encuentran en el bloque del chat desplazable, no simultáneamente dentro del viewport. Resultado: **PASS focal de no solapamiento y acceso por scroll**, no conformidad visual global.

El runner reportó `login.status=200`, pero `authorization=PROTECTED_ROUTE_NOT_REACHED` y `routePath=/login`; por ello no se afirma autenticación/autorización de A-CHAT. Las rutas funcionales del caso respondieron 200, pero esta limitación queda registrada. La identidad de imagen runtime sigue `NOT_OBSERVED`.

## Evidencia

- Captura: `review-mobile-390x844.png`, SHA-256 `D13036888F245B7EFAE4D474426A822DCF980E005985EA431505CC19BB0E004C`.
- Resultado y geometría computada: `result.json`, SHA-256 `70C2B19BDFB712E6F56345F62FC65B2E846A5D3C306924FA12A6866FF1CB1017`.
- Helper: `../run-t027-mobile-review-fix.mjs`, SHA-256 `0A692A48AA38123DDB9EE1EE43544047A3BBA874837960BD735C2E4C922041F0`.
- Template Angular: `access-admin-page.html`, SHA-256 `0C9F2860EF6A2E3AD9C15E8CC5EF429F0CE24EB55497E1EA73480F5031092F23`.
- Estilos Angular: `access-admin-page.scss`, SHA-256 `5C86E3E68901446C29BE36573E1B1F66EB7C16E9F70F5F05364CFECAEBB8A5F2`.

No hubo cambios de API/SP/runner ni despliegue. El intento del comando local `npm run start` terminó antes de iniciar otro servidor con `Port 4200 is already in use`; se reutilizó el servicio existente, sin cambiar puerto ni detener procesos.
