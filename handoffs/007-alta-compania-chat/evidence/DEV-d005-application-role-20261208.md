# D-005 / T036 — roles por código exacto de aplicación

2026-12-08, America/Mexico_City. Responsable: Developer frontend. Despacho de Coordinator tras decisión del PO D-005; propuesta aceptada `DEV-roles-application-resolution-proposal-20261208.md` (D4F7A16…). Estado de esta entrega: **implementación técnica congelada para revisión; sin Enviar ni QA funcional nueva**.

## Comportamiento entregado

La pregunta implícita «busca los roles de HINEBA» ya puede refinarse desde la intención preliminar de pantalla a `APPLICATION_ROLE/LEFT_TO_RIGHT` cuando HINEBA sea código exacto de una aplicación del catálogo oficial y no exista pantalla con ese código/título exacto. No se hardcodean aplicaciones ni se usa un nombre/descripción como sustituto del código.

La refinación privada se ejecuta después de resolver/normalizar la pregunta y antes del guard de aclaración/consulta. Usa exclusivamente la literal original «[verbo admitido] roles de X», sin ampliar sus filtros mediante texto IA. Lee APPLICATION con `RagMarVirtualRepository.ListEntitiesAsync(userId, appId, APPLICATION, ct)`; únicamente si existe un código exacto lee SCREEN con el mismo mecanismo. Son los procedimientos y la autorización existentes, con operador/aplicación de sesión sin cambios.

- Comparación de código completo con `OrdinalIgnoreCase`; distingue acentos y conserva puntuación interna. Solo retira el espacio exterior y la puntuación sintáctica final que ya admite el marco.
- Si hay aplicación exacta sin pantalla exacta, usa `APPLICATION_ROLE` existente con `ApplicationQuery` igual al código oficial y sin `SubjectQuery`/`ScreenQuery`. El SP vigente obtiene roles por `Roles.ApplicationId`, incluidos los no asignados a usuarios; no se modificó ese SP ni se hizo una consulta real para demostrar sus datos aquí.
- Si aplicación y pantalla coinciden exactamente, devuelve `NONE/NeedsClarification` con la elección aplicación/pantalla, sin origen, entidad ni filtros seleccionados. El guard existente de aclaración precede a Explore; no mezcla ni ejecuta la relación ambigua.
- Si no hay aplicación con código exacto, devuelve intacta la intención de pantalla. Nombres de aplicación, subcadenas o acentos distintos no sustituyen un código exacto.
- Formas explícitas de aplicación/pantalla, pantalla con aplicación, ConsultaCatalogo y relaciones de usuario conservan su resolver. Altas/captura no entran en este marco. Códigos de aplicación duplicados aclaran sin escoger la primera fila; errores/cancelación del catálogo se propagan sin fallback de pantalla ni llamadas IA nuevas.

No cambian autenticación/autorización, ruta, DTO, repositorio, catálogo SQL, SP, esquema, permisos, SPEC006 cerrada, Angular/R4, selección de referencias, historia ni las correcciones QUERY005/006/007. La intención se refina en el controller existente, sin API o servicio paralelo.

## Base y pruebas propias

Developer backend ejecutó Traer antes del cambio: `../API_dev/comparaciones/20261208-064242-spec007-d005-before-change/referencia-mac`, tar SHA `DF077C8E1131306000800C5C095A705581ABFB236CD6AE691C5C9CF60A151733`. Informó 125/125 fuentes idénticas (Auth117/Utilerias6/AlphaInventory2), sin faltantes/extra; Controller3A484E y Selectable172E coincidentes. Es su comprobación de transporte/cotejo, no una ejecución atribuida a este Developer.

| Prueba técnica local | Resultado |
|---|---|
| Etapa roja TDD, hook local con refinador temporal sin efecto | 5 FAIL esperados, 1 PASS de marcos excluidos |
| Seis casos focales D-005, implementación final | 6/6 PASS |
| Suite filtrada SPEC007 | 23/23 PASS |
| Regresión filtrada SPEC006 | 91/91 PASS |
| Build Release aislado | 0 errores; 68 advertencias existentes |

El rojo no se presenta como prueba contra API activa ni como el archivo anterior sin modificaciones: se conservaron el baseline3A484E y la etapa local `RagMarVirtualController.cs.red-noop` que agregó el hook sin refinar. Ambas etapas solo se compilaron localmente. Los fallos/retests anteriores de Tester permanecen en sus evidencias sin sobrescritura.

Los seis casos nuevos usan exclusivamente catálogos sintéticos y el seam privado con callback de lectura. Cubren código ficticio no conocido por el parser, alias busca/lista, código/título de pantalla exactos frente a título parcial/Detail, case-insensitive con acentos distintos, puntuación interna, nombre de aplicación no aceptado como código, fallback ConsultaCatálogo, marcos explícitos/usuario/captura, código duplicado, errores en ambas lecturas y cancelación. Verifican tipos de catálogo leídos, una vez y en orden; no invocan SQL, API ni explorador reales.

Comandos reproducibles desde `../API_dev/`: `dotnet build Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -c Release --artifacts-path .scratch/spec007-d005-green-20261208`; ejecutar su DLL de tests con `--filter D005`, `--filter SPEC007` y `--filter SPEC006`. Para la prueba fuente existente de Swagger se preparó una copia idéntica de Program.cs bajo el árbol aislado de binarios; el recibo de hash está preservado. No se editó ni relajó aquella prueba.

## Candidata técnica congelada

| Fuente/artefacto | SHA-256 |
|---|---|
| Controller anterior, snapshot conservado | `3A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0C` |
| Controller D-005 | `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7` |
| Nuevo `Spec007D005ApplicationRoleTests.cs` | `82CE328FC27BBDC5B992FF3E63EB5BDCD40A9BC72F73C3ECBE752F3ACC444B81` |
| Registro `Spec006SelectablePresentationTests.cs` | `1E6157BDE1CD7F9FBC4AAC8492A6412E3C503885B3543B5A780F09C73C28BDAB` |
| DLL API local Release | `0FA8D923BD6F0F5D710F1252CE0944C60724E63A273D49CBE12CE0F7DDE8E7E0` |
| DLL de pruebas Release | `0F617D4783D827E52AA129DEA5A0615A1051BB224157EFCDD6F39E0AC92DA064` |
| `DEV-d005-20261208/manifest.json` | `F5D08DD3114A016BD28FDEF300DD5829C5165956E8F65BA3A73E574179C95EB0` |

Manifiesto: fuentes completas, builds, snapshots, rojo/verde, logs y `runtime.diff`. Único archivo runtime modificado: Controller (54 líneas añadidas). Selectable172E729…, Presentation701A5E…, DTO F94E8E…, Repository225AC2…, CatalogA99ED… y Program8CB921… permanecen iguales. Git Web: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; Git API `NO_DISPONIBLE`. Sin commit/push.

Developer backend recibió el freeze para cotejar referencia fresca y preparar **paquete inactivo**. El SHA del paquete y su imagen preparada pertenecen a su recibo posterior; no se inventan desde el hash de la DLL. Coordinator debe revisar ese paquete exacto y emitir GO antes de Enviar. Esta entrega no anuncia READY_FOR_QA ni acredita ejecución en DEV.

## Handoff para retest independiente posterior al GO

Tester raíz utilizará el IAB de este chat y la URL/observador DEV existentes, sin login nuevo por este Developer. En conversaciones independientes, comparar la literal original y su forma explícita «lista los roles de la aplicación HINEBA»: misma relación APPLICATION_ROLE, aplicación correcta y conjunto completo de roles del dataset aprobado; cero selección implícita de pantalla. Conservar preguntas explícitas por pantalla y homónimos, selección/etiqueta/inserción/historia de referencias y consultas normales. La colisión App/Screen queda acreditada aquí solo con datos sintéticos en memoria: no se creó una aplicación/pantalla en DEV para fabricarla.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Cotejar y preparar candidata D-005 | Developer backend | Freeze7064C8D8 recibido; sin Enviar | Conservar 124 fuentes runtime ajenas y preparar paquete exacto inactivo con SHA |
| Revisar y emitir GO del paquete | Coordinator | Después del recibo de preparación y revisión de este delta | Revisar fuentes, pruebas y SHA exacto antes de permitir activación DEV |
| Retest T036 independiente | Tester raíz | Solo tras GO y candidata activa identificada | Verificar literal/application roles y regresiones focales en el IAB de este chat |
| Conciliar cobertura final | Coordinator | Implementación técnica entregada; QA nuevo pendiente | Registrar resultado propio de Tester sin sustituirlo por las suites locales |
