# SPEC007 — preparación r8 de estados disabled comparables

Fecha: 2026-12-07, America/Mexico_City. Responsable: Developer frontend.

## Motivo y lectura de fuente

Tester informó una diferencia entre Faro con atributo `disabled` directo y la referencia r7 con herencia de fieldset. No se declara defecto del producto a partir de ese instrumento. La lectura del módulo original `Plantilla/angular/src/assets/scss/components/_buttons.scss` no encontró un selector `[disabled]` para Outline: usa `&:disabled` en líneas 121–129, además de hover/active/.disabled, y la regla general de línea 63 incluye `fieldset:disabled .btn`. Bootstrap original también enumera los tres casos en líneas 112–120. La causa de la diferencia de cascada observada queda a su cotejo independiente.

## Preparación entregada

Único archivo de implementación cambiado: `MarVirtualWeb/src/test-harness/spec007/main.ts`. Sin cambios en lógica, contratos o estilos del producto.

1. El checkbox `#spec007-original-disabled` captura el estado inicial individual de cada botón del componente original y aplica su propiedad nativa `disabled=true` directamente. Al desmarcar restaura ese estado inicial, conservando los toggles ya deshabilitados de la plantilla. El fieldset externo ya no aplica disabled. La plantilla original continúa por `templateUrl` directo; no se clona markup, botón o CSS.
2. El escenario sintético `confirm-pending` prepara un resumen READY al enviar el comando exacto. Al pulsar Aceptar, el proveedor mock mantiene su promesa pendiente hasta pulsar el control visible superior `#spec007-release-confirmation`. La señal pública `#spec007-pending-state` indica `pending`/`idle`. Esto permite observar ambos botones reales del componente en su estado busy ya implementado, sin flag nuevo del producto ni API real. Mientras espera, no incrementa `writes`; al resolver, continúa la respuesta sintética habitual.

## Uso por Tester

- Original: `http://127.0.0.1:4220/preclinic-original?candidate=r8`. Seleccionar y deseleccionar el checkbox externo; cotejar botones Outline Success/Primary existentes.
- Faro pendiente: `http://127.0.0.1:4220/administracion-accesos?scenario=confirm-pending&candidate=r8`. Abrir conversación, preparar y enviar «Dar de alta una compañía», esperar resumen READY y pulsar Aceptar. Observar estado busy en ambos botones antes de resolver desde el control superior. Todos los datos y contadores son sintéticos.
- Listener confirmado `127.0.0.1:4220`, PID 9208, sesión 12984. Ambas rutas HTTP 200.
- r6/r7 permanecen vivas en 4218/4219; no se sobrescribe su evidencia. El código fuente r7 se preservó antes del cambio en `DEV-ui/T014-flow-20261207-r7/main-harness-r7-source.ts`.

## Validación técnica y huellas

Build exclusivo harness, salida 0. No se repitieron builds Production/Development ni la suite 56. No se abrió navegador ni se leyó SECRET o ejecutó negocio. La conformidad funcional/visual de la preparación queda pendiente de Tester.

| Archivo | SHA-256 |
|---|---|
| `DEV-ui/T014-flow-20261207-r8/build-manifest.json` | `FD1005A2D23C44BB7225CBC09C6E1F229C62CCAA67C71B355AFA5701393D8993` |
| `main.js` generado | `989252F9A14291973DCFC74F427FDCC7B256DFA42A0C4B525A30BDD01B0428F6` |
| `styles.css` generado, idéntico a r5/r6/r7 | `D83A5F1C5EC1E0E8017FCAEBE39E75D5B435A613634C6A8DF7B93AB257D6AF58` |
| Fuente harness r8 | `F27389D518B00DAEB5A0C1802FA7D7DB58334DFB14941A3FD32F7DA0819CDD5D` |
| Plantilla original, sin cambios | `0BE1C878C2F41DC2FDEA4F9A0911DFF75177ED92345BE04D37A83C740EC4E506` |

CSP idéntica a r6/r7: `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Cotejar disabled directo original | Tester en hilo principal | r8 preparada | Comparar ambos botones y verificar restauración inicial al desmarcar |
| Cotejar ambos botones de Faro busy | Tester en hilo principal | Promesa mock controlada desde UI | Observar antes de resolver y registrar contadores/evidencia |
| Mantener candidatas disponibles | Developer frontend | Tres listeners activos | Conservar turno hasta orden de limpieza |
| Cerrar servidores estáticos | Coordinator → Developer frontend | Pendiente de concluir cotejo | Ordenar cierre y conservar activos/manifiestos |
