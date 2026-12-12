# QUERY006 — pantallas homónimas y ámbito de aplicación

2026-12-08, America/Mexico_City. Developer frontend. Despacho focal de Coordinator bajo el contrato existente Q023-09. Sin llamadas a DEV/API/SQL, SECRET, navegador, empaquetado ni despliegue. La ejecución WEB que detectó el defecto corresponde a Tester raíz sobre candidata574B; esta entrega acredita solo implementación y pruebas técnicas locales.

## Causa y corrección

`MARVIRTUAL.Chat_ExploreAccess`, rama `SCREEN_ROLE` en `../API_dev/DataBase/RAG-MarVirtual/011_Q023_Chat68QueryContracts.sql:56`, devuelve ocho columnas: título/código de pantalla, rol, estados, **código de aplicación en Detail** y fecha. No devuelve `LeftIdentity` ni `AppName`.

La agrupación anterior de `ValidateExplicitOrigin` usaba `LeftIdentity ?? LeftCode ?? LeftName`: pantallas del mismo código en seis aplicaciones se reducían a una identidad. Las pruebas anteriores no descubrían esa forma real porque suministraban identidades distintas. Se conserva su evidencia histórica; no se presenta aquel PASS como cobertura del shape SQL crudo.

El cambio de `RagMarVirtualController.cs` incorpora el ámbito de aplicación a la clave de origen **solo para SCREEN_ROLE/LEFT_TO_RIGHT con origen SCREEN**. Usa AppName cuando está disponible y, en la forma cruda acreditada por el contrato SQL, Detail como ámbito. La clave distingue identidades/ámbitos sin depender de separadores presentes en sus valores. Varias filas de roles de una misma pantalla/aplicación siguen siendo una sola identidad.

Cuando el origen exacto aparece en distintas aplicaciones y no se indicó aplicación, el controlador pide «¿En qué aplicación quieres consultar los roles…?». Las etiquetas de candidatos incorporan ese mismo ámbito público si faltaba. El flujo existente de aclaración termina antes de proyectar los roles como respuesta; no introduce consulta alternativa ni mezcla conjuntos.

**Detail sigue excluido de código/título de pantalla** (QUERY005 conservado). Tampoco se usa para identificar una aplicación como pantalla. Los demás orígenes, dirección inversa, filtros, contexto, autorización, SP y contratos no cambian. La propuesta de precedencia AppCode `D4F7A16…` sigue sin implementar.

## Pruebas ejecutadas

| Verificación local | Resultado |
|---|---|
| Dos pruebas nuevas contra Controller26935 anterior | 1 FAIL esperado de homónimos crudos; 1 PASS de ámbito |
| SPEC007 después del cambio | 15/15 PASS, incluidas las dos pruebas nuevas y QUERY005 |
| Regresión SPEC006 | 91/91 PASS |
| Build Release aislado | 0 errores, 68 advertencias existentes |

Las filas sintéticas nuevas utilizan literalmente el constructor de ocho columnas, sin `LeftIdentity`/`AppName`. Verifican código y título homónimos entre aplicaciones, filtro por cada aplicación, dos roles completos de la misma pantalla sin falsa ambigüedad y título exacto único sin mezclar otra aplicación. Se ejecutaron en memoria, sin SQL. Se preparó de antemano la copia idéntica de Program.cs requerida como recurso fuente por la prueba existente de Swagger bajo artefactos aislados; el recibo de hash y logs están preservados.

Esto no acredita por sí mismo el retest WEB del controlador nuevo. Tester debe verificar la literal reportada y las variantes con aplicación en una candidata identificada.

## Fuentes congeladas y evidencia

| Archivo | SHA-256 |
|---|---|
| Controller anterior, snapshot conservado | `26935CA21CA9C70FC2FA45097CB21642C2D7DD7F683EF31D52DD66F200694635` |
| Controller corregido | `3A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0C` |
| `Spec007ScreenIdentityTests.cs` | `F4D2EC2F68581467913D16324D1A12E89C5604396C20E6B277614AA93834A5E0` |
| Registro `Spec006SelectablePresentationTests.cs` | `C4C7411D1ECD0926E94C0A828D0F27B13E8E2633B7F8438A85594C4F99DCEA07` |
| `DEV-query006-20261208/manifest.json` | `E93CA711ABFAFD0585C67F9214FF9AD57B19A6514C0E296D0E54A7FAACD3A1E0` |

El manifiesto contiene hashes de snapshots, logs rojo/verde, recurso de prueba y `runtime.diff`. `RagChatCatalogLanguage.cs` conserva `A99ED567…`; Program.cs conserva `8CB92193…`. No se editó SDD, SPEC006 cerrada, R4, MarVirtualWeb ni reportes de Tester. No commit ni push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar y preparar candidata QUERY006 | Coordinator / Developer backend | Fuentes congeladas y pruebas técnicas completas | Cotejar contra Traer fresco574B y preparar el delta autorizado |
| Retest de homónimos | Tester raíz | Pendiente de candidata desplegada por el responsable autorizado | Literal sin app debe aclarar sin roles mezclados; variantes HINEBA/APP_A deben conservar su conjunto exacto |
| Resolución AppCode implícito | Coordinator | Propuesta separada, no implementada | Resolver su despacho sin atribuir a QUERY006 un catálogo APPLICATION_ROLE |
