# QUERY007 — etiqueta ROLE con aplicación implícita acreditada

2026-12-08, America/Mexico_City. Developer frontend. Corrección focal autorizada por Coordinator bajo SPEC006 FR-027/SC-011: selección e inserción `ROL-APLICACION`, conservando ID y texto/lista vigente. Sin llamadas API/SQL/SECRET, navegador, empaquetado ni despliegue. El hallazgo WEB en candidata73CB y la reapertura de AC22 pertenecen a Tester raíz, no a esta ejecución técnica.

## Cambio

Solo se modifica `RoleReferenceLabel` en `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualSelectablePresentation.cs`. Si una referencia ROLE del lado derecho de `SCREEN_ROLE/LEFT_TO_RIGHT` no tiene aplicación en los metadatos habituales ni en la intención, reutiliza `ScreenApplicationScope(row)` para obtener el ámbito acreditado en el contrato de la fila: `Detail=a.Code` del SP vigente, o AppName si está disponible.

La etiqueta de selección/inserción pasa de la presentación completa con estado/descripción a `SPEC006CHAT68QA_ADMIN-HINEBA`. No se toma el ámbito del texto renderizado ni se interpreta HINEBA como pantalla. QUERY005 mantiene Detail fuera de la identidad de pantalla y QUERY006 conserva su agrupación por ámbito.

No cambia el texto del fragmento visible, grupos, mensaje original, ID opaco asignado, clave de identidad, persistencia de historia, autoría, contexto, otros tipos/relaciones ni la autorización. Los metadatos explícitos siguen su precedencia previa. La propuesta AppCode `D4F7A16…` permanece sin implementar.

## Pruebas reales locales

| Verificación | Resultado |
|---|---|
| Dos pruebas nuevas sobre fuente anterior | 2 FAIL esperados por etiqueta incorrecta |
| SPEC007 con el delta | 17/17 PASS, incluidos QUERY005/006 y dos casos nuevos |
| Regresión SPEC006 | 91/91 PASS, incluidas relaciones USER y selección ROLE explícita |
| Build Release aislado | 0 errores; 68 advertencias existentes |

Las pruebas nuevas proyectan una fila sintética de ocho columnas con AppName/identidades adicionales nulos y sin ApplicationQuery. Comprueban el label/insertion `ROL-APLICACION`, texto/lista iguales a la forma explícita, texto visible del fragmento preservado y reapertura JSON de historia con el mismo ID/etiqueta. Una prueba adicional utiliza la etapa de enriquecimiento con un ID opaco sintético preasignado y demuestra que se reutiliza sin crear otra identidad.

La primera compilación de las pruebas detectó un nombre de propiedad incorrecto (`Title` en lugar de `Heading`); se corrigió únicamente la prueba antes de ejecutar el rojo. Ambos logs se conservaron. Para el test fuente de Swagger se preparó la copia idéntica de Program.cs requerida por el layout aislado, con recibo de hash; no se modificó Program. No hay comprobación WEB de esta candidata por Developer.

## Entrega congelada

| Fuente | SHA-256 |
|---|---|
| Partial anterior, snapshot | `EE3FFFB6B957DAD4ED1F39E6661C68E159F0E0C06029A363C6B11C0EBB6E477B` |
| `RagMarVirtualSelectablePresentation.cs` nuevo | `172E729C1A96C1CB3186B5A42D9D8489D9EE41F6060FE793D22E7B6EE13E4A97` |
| Controller intacto, snapshot conservado | `3A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0C` |
| `RagMarVirtualPresentation.cs` intacto | `701A5EAA5F6D942F39D281095837084628D31F9702164D0C28F12207F4B17192` |
| `Spec007RoleScopeLabelTests.cs` | `AFC2FC3FA0C78B03EDEF61CC5467FBAFA834113DFE4E52C9E9D92E2288AE320B` |
| `Spec006SelectablePresentationTests.cs` | `0F05C7D6B200A8F19DB7064F6A28BF74DD433B6395CF90C76B78E522849989CA` |
| `DEV-query007-20261208/manifest.json` | `A274E3E6BAA7EFF369C9B45CF85F63B2715196177A5B9449D453ABC0F2E17772` |

El manifiesto registra snapshots, logs, fuente del recurso de prueba y `runtime.diff` (tres líneas añadidas). No se modificaron SP, auth, SDK, BD, R4, Angular, SDD006 cerrado ni reportes de Tester. No commit ni push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar y preparar candidata QUERY007 | Coordinator / Developer backend | Fuente congelada, pruebas completas | Cotejar contra Traer73CB fresco y preparar el partial autorizado |
| Retest AC22 de selección ROLE e historia | Tester raíz | Pendiente de candidata identificada | Verificar `ROL-APLICACION`, inserción, ID/tipo conservados y mensaje original sin cambio desde este IAB |
| Mantener propuesta AppCode separada | Coordinator | Sin implementación | Resolver su despacho sin atribuirlo a la corrección de etiqueta |
