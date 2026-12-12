# SPEC007 — candidata UI r6 y correlación pública

Fecha: 2026-12-07 23:26 America/Mexico_City. Responsable: Developer frontend.

## Resultado entregado

Se prepara la candidata r6 para observación independiente de Tester en el mismo @Browser del chat. No se abrió navegador desde este agente ni se declara PASS de fuente, apariencia, integración o alta real.

- Harness: `MarVirtualWeb/src/test-harness/spec007/main.ts` muestra la observación en `#spec007-font-status`, tanto en Faro sintético como en la ruta del marcado PreClinic original. Espera `document.fonts.ready`, carga `400/500/600 14px Inter` para «Compañía NORTE» y publica cantidades, `check`, familia, peso, estado y rangos de las caras obtenidas. `ready` exige caras realmente cargadas para cada solicitud; el nombre CSS por sí solo no satisface la comprobación.
- Componente real: `MarVirtualWeb/src/app/features/access-admin/components/company-registration-summary/company-registration-summary.component.ts` añade cinco atributos del snapshot público al host `app-company-registration-summary`: `data-company-conversation-id`, `data-company-view-id`, `data-company-operation-id`, `data-company-revision`, `data-company-state`. No cambia handlers, contrato, estilos, composer ni capacidades. No incorpora CompanyId, actor, nonce, sesión o secretos.
- `Stage-ASinChat-Clipboard.ps1` queda como wrapper del lector canónico `Stage-AChat-Clipboard.ps1 -Identity A-SIN-CHAT`. El lector anterior se conserva exactamente en `Stage-ASinChat-Clipboard-reader-v001.ps1`. No se ejecutó clipboard ni se leyó SECRET para esta preparación.

## Acceso para Tester

Servidor estático loopback vivo: `http://127.0.0.1:4218/__spec007/runner`.

1. Faro sintético: `http://127.0.0.1:4218/administracion-accesos?scenario=ready&candidate=r6`.
2. Plantilla original directa: `http://127.0.0.1:4218/preclinic-original?candidate=r6`.
3. Leer `#spec007-font-status` y cotejar `status`, `readyResolved`, `totalLoadedFaces`, `loadedInterFacesInSet` y cada `probes[].facesLoaded/check/faces` antes de capturas. Mantener resultados diferenciados por ruta y viewport.
4. Los contadores de negocio permanecen en `#spec007-counters`. La preparación solo hizo GET estático; no ejecutó consultas ni operaciones del negocio.
5. Para correlación del fixture, tomar los cinco atributos exclusivamente del resumen del Faro real después de BEGIN; los GUID del harness son sintéticos y no se usan en el verificador SQL.

La plantilla sigue siendo `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html`, referenciada mediante `templateUrl` directo. Botones: `btn btn-outline-success` para Aceptar y `btn btn-outline-primary` para Rechazar. Los estilos generados de r6 son idénticos a r5; no se tocó CSS ni el fix del glifo original Tabler.

## Validación técnica realizada

- Prueba focal del binding: 1 archivo, **2/2 PASS**, salida 0. Comprueba valores exactos, actualización por revisión y conjunto de solo cinco atributos públicos.
- Build normal development: salida 0, `.angular/spec007-development-r6-final/browser`.
- Build normal production: salida 0, `.angular/spec007-release-r6-final/browser`.
- Build harness SPEC007: salida 0. Ambas rutas estáticas responden HTTP 200. No se repitió la suite completa de 56 casos ni las suites .NET por estos cambios de observabilidad.
- Parser del wrapper: 0 errores. Su ejecución funcional queda a cargo del canal autorizado del runbook; no se alteró el lector canónico.
- La compilación de producción conserva Google y excluye el proveedor sintético, contadores, observación de fuente y login DEV. El manifiesto registra comprobaciones por marcador y SHA de los archivos generados.

Advertencias conservadas: import original Inter anidado en `@scope` ignorado, bundle inicial 545.79 kB frente al warning 500 kB, estilos existentes login 6.12 kB y administración 5.54 kB frente al warning 4 kB. No se modificaron budgets ni el origen global de fuentes. La carga efectiva de Inter sigue pendiente de observación de Tester.

## Evidencia y preservación

- `DEV-ui/T014-flow-20261207-r6-final/build-manifest.json`: fuentes y todos los activos estáticos del harness.
- `DEV-ui/T014-flow-20261207-r6-final/release-manifest.json`: hashes normal DEV/producción, pruebas focales, exclusiones, CSP exacta y fuentes.
- `DEV-ui/T014-flow-20261207-r6-final/build.log` y `server.json`: build y proceso local.
- La carpeta preliminar `DEV-ui/T014-flow-20261207-r6/` permanece intacta y su servidor se detuvo antes de servir la candidata final. La evidencia r4/r5 y la captura de Tester permanecen intactas. El servidor anterior r5 se detuvo tras acreditar disponibilidad de r6.
- Git: `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; workspace con cambios previos y simultáneos de otros responsables. Sin commit ni push.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Cotejar Inter y botones originales | Tester en hilo principal | r6 preparada, sin dictamen visual de Developer | Leer observación DOM, cotejar original/Faro en ambos tamaños y registrar resultado propio |
| Correlacionar fixture con operación real | Tester / Developer fixture | Cinco atributos públicos compilados en producto; GUID sintéticos excluidos | Obtener IDs del resumen real, usar verificador exacto autorizado |
| Completar flujo QA positivo y negativo | Tester | Depende de candidata API y fixture autorizados por Coordinator | Continuar casos disponibles sin usar resultados del harness como PASS de API |
| Retirar relación temporal negativa | Developer, por orden de Coordinator | Fixture permanece activa hasta terminar todo QA | Ejecutar Reset exacto autorizado al recibir la orden y verificar basal cero |
