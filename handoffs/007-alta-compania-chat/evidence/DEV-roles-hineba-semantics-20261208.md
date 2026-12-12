# Diagnóstico de semántica de roles de HINEBA — solo lectura

2026-12-08, America/Mexico_City. Responsable: Developer frontend. Se inspeccionaron exclusivamente archivos locales; no se ejecutaron API, SQL, navegador, SECRET, compilación ni pruebas. No se modificó producto ni SDD. Rutas de API relativas a la raíz de MarVirtualPlatform: `../API_dev/`.

## Resultado

La paridad de «busca los roles de HINEBA» y «lista los roles de HINEBA» acredita el alias, pero no acredita el catálogo de roles de la aplicación HINEBA. Ambas literales se resuelven antes como **SCREEN_ROLE**, con `SubjectQuery=HINEBA` y sin `ApplicationQuery`. El Tester raíz observó exactamente ese resultado en `TEST-alias-retest-0693-20261208.md`; esta revisión no repitió su ejecución ni la atribuye a Developer.

SPEC006 distingue expresamente ambas consultas:

| Contrato | Fuente y condición aprobadas | Referencia |
|---|---|---|
| Roles definidos por aplicación | `Roles.ApplicationId` + `Applications`, sin depender de `UserRoles`; incluye roles sin usuarios | `specs/006-portapapeles-visual-chat/spec.md:137` FR-031; `:219` FR-061; `q023-relation-matrix.md:22` Q023-05 |
| Roles vinculados a pantalla | `RoleScreens` + `Roles` + `Screens` de la misma aplicación; pantalla exacta y aplicación si hay homónimos | `specs/006-portapapeles-visual-chat/q023-relation-matrix.md:26` Q023-09 |

El contrato no obliga a escribir siempre la palabra «aplicación»: FR-031 contempla «¿Qué roles tiene <aplicación>?». Tampoco acredita por sí solo qué entidad debe ganar para la literal ambigua «roles de HINEBA» cuando hay pantallas coincidentes.

## Causa en la fuente actual

1. `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs:355` aplica `TryResolveScreenRolesQuestion` antes de `ParseRelation` (`:374`) y del catálogo de aplicación (`:375`). El regex de `:1558` admite «roles de X» sin exigir «pantalla»; por ello HINEBA queda como pantalla. La modificación del alias solo agregó «busca» a la misma gramática; esta precedencia ya existía en la canónica y se conserva en `DEV-busca-alias-20261208/runtime.diff`.
2. `../API_dev/DataBase/RAG-MarVirtual/011_Q023_Chat68QueryContracts.sql:56` busca SCREEN_ROLE con `LIKE '%HINEBA%'` en código/título de pantalla y devuelve el código de aplicación en `Detail`. Es lectura de la definición local, no comprobación de la instancia SQL.
3. La validación posterior `ValidateExplicitOrigin` (`RagMarVirtualController.cs:578`) compara valores exactos, pero `OriginValues`, caso SCREEN (`:631`), incluye también `row.Detail`. Así, el valor de aplicación HINEBA puede validar un origen pantalla que solo coincidió parcialmente. No es necesario inferir igualdad exacta del título para explicar la respuesta observada.
4. El fixture006 prepara precisamente título `SPEC006CHAT68QA Screen <AppCode>` (`tests/fixtures/Chat68.SharedDev.sql:160`), rol sintético por aplicación (`:151`) y vínculo RoleScreens dentro de ella (`:199`). Para HINEBA produce los objetos sintéticos que observó Tester. Este fixture demuestra una relación de pantalla; no transforma esa relación en un catálogo APPLICATION_ROLE.

## Consulta explícita disponible y acción recomendada

Por inspección de fuente, **«lista los roles de la aplicación HINEBA»** evita el parser de pantalla y usa `APPLICATION_ROLE/LEFT_TO_RIGHT`, con aplicación HINEBA (`RagChatCatalogLanguage.cs:323`). **«¿Qué roles tiene HINEBA?»** dispone además del catálogo legacy `ROLE_DESCRIPTION` con filtro de aplicación (`RagMarVirtualController.cs:1491`); el SQL de ambos catálogos vincula `Roles.ApplicationId` y no `UserRoles`. No se ejecutaron estas alternativas en esta revisión: su resultado WEB sigue sin acreditarse aquí.

Registrar la semántica de la literal bare como decisión funcional pendiente separada de QUERY003/004 y de AC21. Si el PO confirma que HINEBA debe interpretarse como aplicación en esa literal, el ajuste mínimo es reutilizar el catálogo de aplicación existente antes del fallback de pantalla, conservando las formas explícitas de pantalla y su aclaración de homónimos. La validación de origen SCREEN que toma `Detail` como identidad merece una corrección focal separada para respetar la pantalla exacta ya exigida por Q023-09. Ninguno requiere crear permisos, escritores o SQL nuevo; no se propone ejecutar cambios bajo esta tarea de diagnóstico.

## Versiones inspeccionadas

| Fuente | SHA-256 |
|---|---|
| `RagMarVirtualController.cs` | `295CCD0E43434877D0E50BE6406800074D2E07E1A55BDCDC9D92687109AE93B6` |
| `RagChatCatalogLanguage.cs` | `A99ED5679A2FC9133D977573B20C56F06A86BFD8DA6B8CB4B7A731650FF84134` |
| `011_Q023_Chat68QueryContracts.sql` | `9EB7A3276232E336DBE01FCE6642EB7DE80D5EC10F7D653936CD6633C3365125` |
| `Chat68.SharedDev.sql` | `ABBC3F1E6F76F64FC8A61A14A078B7DCFB5F9C4D607414A54F215840E445D35E` |
| SPEC006 `spec.md` | `179E37B64D3434A4F1E01081688497D3F42C856C5BD001AE3E6633BAE78E141E` |
| `q023-relation-matrix.md` | `7DCE52F42E60BCF6E14084288CDE4883C2917480F0E2DB0EAA8BEEBBD6D48E92` |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Fijar la intención de la literal «roles de HINEBA» | PO | Semántica de aplicación no acreditada por la paridad SCREEN_ROLE | Confirmar aplicación como origen y política frente a pantalla homónima |
| Conciliar el pendiente con la entrega vigente | Coordinator | Diagnóstico completado; alias y QA previos conservan sus límites | Registrar semántica separada, sin convertir el filtro heurístico R4 en filtro efectivo |
| Corrección focal, si se despacha | Developer | Sin cambio de producto en esta revisión | Reutilizar catálogo existente y revisar identidad exacta de pantalla; validar únicamente el delta autorizado |
