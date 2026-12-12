# QUERY005 — identidad exacta de pantalla

2026-12-08, America/Mexico_City. Developer frontend. Corrección focal autorizada por Coordinator bajo Q023-09. Fuentes oficiales de API en `../API_dev/`; sin despliegue, API/SQL/SECRET ni navegador.

## Cambio entregado

Se retiró únicamente `row.Detail` de `OriginValues` para origen SCREEN en `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`. La identidad sigue siendo código o título exacto de pantalla. `Detail` conserva su uso de presentación/ámbito donde correspondía; no se modificaron otros orígenes, labels, contexto, autorización, persistencia ni SP.

Antes, el título parcial `SPEC006CHAT68QA Screen HINEBA` podía pasar como pantalla «HINEBA» porque el campo `Detail` contenía el código de aplicación HINEBA. Ahora la validación solicita aclaración, también si la aplicación se indicó por separado. El controlador existente termina ese caso con respuesta `clarify`, sin proyectar las relaciones como un resultado ni ejecutar una consulta alternativa más amplia. La prueba focal demuestra la decisión pura de aclaración; el resultado WEB de la nueva candidata debe acreditarlo Tester.

La propuesta de resolver «roles de X» mediante el catálogo de aplicación exacto es independiente y sigue sin implementar: `DEV-roles-application-resolution-proposal-20261208.md`.

## Pruebas técnicas reales

| Verificación | Resultado |
|---|---|
| Tres pruebas nuevas contra la fuente anterior | 1 FAIL esperado (Detail indebidamente aceptado), 2 PASS |
| Pruebas nuevas con el cambio | 3 PASS, incluidas dentro de SPEC007 |
| SPEC007 por filtro existente | 13/13 PASS |
| Regresión SPEC006 por filtro existente | 91/91 PASS |
| Build Release aislado | 0 errores; 68 advertencias existentes |

Las pruebas positivas preservan código/título exactos y homónimos de pantalla: sin aplicación aclara, con aplicación devuelve solo su pantalla/roles. Datos sintéticos en memoria, sin invocar SQL. Las suites no acreditan ejecución WEB de esta corrección.

Se conservaron dos incidencias del instrumento: el primer build de una carpeta de artefactos nueva con `--no-restore` no encontró `project.assets.json`; el build normal con restauración pasó. La primera ejecución SPEC006 falló solo porque su prueba fuente de Swagger buscaba `Program.cs` dentro del árbol aislado de binarios. Se copió el mismo archivo fuente como recurso de esa prueba, con hash idéntico registrado; no se editó ni recompiló Program para el ajuste. La repetición de SPEC006 pasó completa. Logs originales y repetición permanecen en `DEV-query005-20261208/`.

## Versiones y entrega

| Archivo | SHA-256 |
|---|---|
| Controller anterior, snapshot conservado | `295CCD0E43434877D0E50BE6406800074D2E07E1A55BDCDC9D92687109AE93B6` |
| Controller corregido | `26935CA21CA9C70FC2FA45097CB21642C2D7DD7F683EF31D52DD66F200694635` |
| `Spec007ScreenIdentityTests.cs` | `9BF913BDA3692C39D9AE3CA8D7F07F5029827817F4E2001B77D4846EC92011E8` |
| Registro `Spec006SelectablePresentationTests.cs` | `91E31CDF9EE4898D0CA9A0AE60EA59FF5361C10967BEEAEBFC0514C0FA0FD3D7` |
| Manifiesto `DEV-query005-20261208/manifest.json` | `52BD7E51A5EF1A828D616969BA07D6A8F57EA8F161C93DFFC8CA42C40B29214E` |

`runtime.diff` acredita una sola línea runtime retirada. `RagChatCatalogLanguage.cs` permanece `A99ED567…` y `Program.cs` `8CB92193…`, ambos incluidos en el manifiesto. Repositorio Web: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; Git API `NO_DISPONIBLE`. No commit, push, paquete, Enviar, despliegue ni cambio de SDD/reportes ajenos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar QUERY005 y propuesta separada de aplicación | Coordinator | Delta técnico probado, sin despliegue | Revisar la línea retirada y despachar la refinación de aplicación si procede |
| Preparar candidata identificada | Developer backend | Depende del acuse de congelación y alcance final | Comparar fuente actual contra referencia fresca y conservar cambios ajenos |
| Retest de pantalla exacta y roles de aplicación | Tester raíz | Pendiente de candidata con los deltas revisados | Ejecutar consultas acotadas desde el mismo IAB y distinguir catálogo aplicación de relación pantalla |
