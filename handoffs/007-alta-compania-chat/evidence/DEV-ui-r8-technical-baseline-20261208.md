# SPEC007 — baseline técnico UI r8

Fecha: 2026-12-08, America/Mexico_City. Responsable de este registro: Developer frontend.

## Candidata técnica

Se mantiene r8 estática en `http://127.0.0.1:4220`, PID 9208, sesión 12984, bind loopback. Los servidores r6/r7 fueron retirados con sus sesiones exactas por orden de Coordinator; 4200 permanece intacto. Evidencia de retiro: `DEV-ui/T014-flow-20261207-r8/retired-r6-r7-20261207.json`.

| Elemento | SHA-256 |
|---|---|
| Harness r8 `MarVirtualWeb/src/test-harness/spec007/main.ts` | `F27389D518B00DAEB5A0C1802FA7D7DB58334DFB14941A3FD32F7DA0819CDD5D` |
| `DEV-ui/T014-flow-20261207-r8/build-manifest.json` | `FD1005A2D23C44BB7225CBC09C6E1F229C62CCAA67C71B355AFA5701393D8993` |
| `main.js` generado | `989252F9A14291973DCFC74F427FDCC7B256DFA42A0C4B525A30BDD01B0428F6` |
| `styles.css` generado, idéntico a r5/r6/r7 | `D83A5F1C5EC1E0E8017FCAEBE39E75D5B435A613634C6A8DF7B93AB257D6AF58` |
| Plantilla PreClinic original | `0BE1C878C2F41DC2FDEA4F9A0911DFF75177ED92345BE04D37A83C740EC4E506` |

La referencia original sigue usando directamente `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html`. Los estados nativos directos del wrapper y la promesa mock controlada desde UI pertenecen exclusivamente a `spec007-harness`. No se cambió lógica/estilo de producto para el cotejo r7/r8.

Los builds normales DEV/producción y las dos pruebas focales de metadatos públicos corresponden a la entrega r6, registrada en `DEV-ui/T014-flow-20261207-r6-final/release-manifest.json`. R7/r8 solo repitieron su build de harness. No se declara ejecución adicional de esos checks.

## Mediciones independientes de Tester

Fuente leída, producida por **Tester runtime raíz en el mismo IAB del chat**: `TEST-ui/TEST-IAB-r8-20261207.json`, SHA observado `15F81EB2AFDCED240E6F2449E032CF9153A054F62F1A106E61F038536263CC0D`.

Este registro referencia sus mediciones y resultados; Developer no abrió navegador ni ejecutó esas comprobaciones. El reporte de Tester acredita Inter efectivamente cargada, comparación de estados normal/hover/foco/disabled en 1440×900 y 390×844, cinco marcos verdes con el glifo dentro/debajo y Dispositivos excluido. También diferencia la promesa mock busy, sin escritura SQL, de una prueba de persistencia real. El disabled heredado de r7 se documenta como brecha del instrumento y se resuelve con estado directo en r8; no se registra como defecto de producto.

El dictamen E-UI se conserva en la fuente de Tester. Este baseline no convierte el harness en PASS de API, SQL, autorización o QA integral. Los casos UX adicionales y el cierre de la candidata permanecen bajo Coordinator/Tester.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar dos casos UX adicionales | Tester en hilo principal | r8 viva y cotejo E-UI documentado | Ejecutar casos pendientes y registrar evidencia propia |
| Mantener r8 disponible | Developer frontend | PID 9208/sesión 12984 activo | Conservar turno hasta orden de limpieza |
| Conciliar entrega y gates | Coordinator | Baseline técnico y mediciones separados | Mantener integración/QA real según evidencia correspondiente |
| Cerrar servidor r8 | Coordinator → Developer frontend | Pendiente del fin de observaciones | Ordenar cierre exacto sin tocar 4200 ni borrar evidencia |
