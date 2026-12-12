# SPEC007 — preparación r7 de referencia deshabilitada

Fecha: 2026-12-07 23:34 America/Mexico_City. Responsable: Developer frontend.

## Recurso comprobado y cambio

La plantilla `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html` contiene Outline Primary y Success en líneas 53/55, pero los únicos `disabled` explícitos son los botones toggle de líneas 228/231. No existe un ejemplo Outline Success/Primary deshabilitado equivalente que pudiera utilizarse directamente.

Se añade únicamente preparación de harness en `MarVirtualWeb/src/test-harness/spec007/main.ts`: un wrapper externo del componente original. El checkbox visible `#spec007-original-disabled` se sitúa fuera de `#spec007-original-fieldset`; su selección cambia la propiedad nativa `disabled` de ese fieldset. `#spec007-original-state` publica `enabled`/`disabled`. El componente original permanece dentro del fieldset, con su `templateUrl` directo intacto. No se copian botones, marcado original ni reglas CSS; no se cambia código de producción.

La observación funcional y visual del estado heredado corresponde a Tester. Esta entrega acredita preparación compilada y disponibilidad HTTP, sin declarar conformidad visual.

## Candidata y disponibilidad

- Referencia: `http://127.0.0.1:4219/preclinic-original?candidate=r7`.
- Faro sintético: `http://127.0.0.1:4219/administracion-accesos?scenario=ready&candidate=r7`.
- Runner: `http://127.0.0.1:4219/__spec007/runner`.
- Bind observado `127.0.0.1:4219`, PID 13604, sesión 20917. Ambas rutas respondieron HTTP 200.
- Se conserva r6 simultánea: `127.0.0.1:4218`, PID 1676, sesión 79964; la ruta original respondió HTTP 200 después de iniciar r7.
- Se mantiene el turno del agente y ambos servidores hasta orden de limpieza de Coordinator.

## Evidencia técnica

Build exclusivo `spec007-harness`, salida 0. No se repiten Production, Development, la suite de 56 casos ni pruebas de API. No se abre navegador, usa SECRET o ejecuta operaciones de negocio desde Developer.

| Archivo | SHA-256 |
|---|---|
| `DEV-ui/T014-flow-20261207-r7/build-manifest.json` | `9F31DCF503BFA5CDFF353ED642A11E57A614149CDAD544D851E3E967EF8CB7FB` |
| `main.js` generado | `C290113AFBB18C88A8007C7FB61102C7E62FBA448B86D465F024AC1177753A5E` |
| `styles.css` generado | `D83A5F1C5EC1E0E8017FCAEBE39E75D5B435A613634C6A8DF7B93AB257D6AF58` |
| Fuente harness | `7BC5A878A239D2B9F6510CD2DADE161A791E7D5311A723F2773E13FB07C82708` |
| Plantilla original, sin cambios | `0BE1C878C2F41DC2FDEA4F9A0911DFF75177ED92345BE04D37A83C740EC4E506` |

`styles.css` sigue idéntico a r6/r5. Fuente r6 conservada antes del cambio en `DEV-ui/T014-flow-20261207-r6-final/main-harness-r6-source.ts`, SHA `BB4209918F3278CAFA5A85DCC204FDF8597076D6CE33BACA43E40DA3767F82E9`.

CSP idéntica a r6: `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Cotejar estado disabled original | Tester en hilo principal | r7 preparada | Activar checkbox externo; observar herencia nativa en Outline Success/Primary y comparar con Faro |
| Mantener r6 y r7 disponibles | Developer frontend | Ambos listeners activos | Conservar turno hasta acuse de limpieza |
| Cerrar servidores estáticos | Coordinator → Developer frontend | Pendiente de terminar cotejo | Ordenar terminación y conservar activos/evidencia |
