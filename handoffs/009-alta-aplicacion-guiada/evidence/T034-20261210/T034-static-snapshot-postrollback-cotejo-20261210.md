# T034 — cotejo local de snapshot, rollback y hashes post-rollback

**Fecha:** 2026-12-10 (America/Mexico_City). **Alcance:** inspección local, sin consulta SQL/API, ejecución, escritura SQL ni cambios de implementación. T034 conserva `BLOCKED_ROLLBACK_HASH_MISMATCH`; AC-009-29 permanece `NOT_RUN`.

## Archivos inspeccionados y hashes completos

| Artefacto | SHA-256 | Qué representa |
|---|---|---|
| `T034-baseline-DEV-readonly-azul.json` | `B3C1A76A54231E49DF2A6191CF0E4DE7E7316369E856E3709107951C96EFD696` | Hash del archivo JSON completo, no de un procedimiento individual. |
| `T034-rollback-verified.sql` | `1FD4F25E819039DF45C0F6905692585630D39B18FC99DF8559D18A5FCCCE990F` | Archivo de rollback local verificado. |
| `T034-migration-failure-and-rollback-20261210.md` | `BD9DB15340F2D0626C719604FF438D5E6F0049910CE08754D66D2FAEAE85F959` | Registro de hashes live completos previos y post-rollback. |
| `T034-postrollback-mismatch-static-20261210.md` | `A9DC740EE56CFD730DE3741224AE0185EC782ECDA16B0C914B0B12166327A2C9` | Registro de hashes de body de la lectura exitosa anterior, análisis y READ-07. |
| `T034-active-procedures-readonly.sql` | `9F245BBF6CA6FCB2B778D6E5E61DBBAC69B71665D7A0CB7EA1BD225EB33C8F29` | Query T023 read-only usado en READ-07; READ-07 no produjo proyección. |
| `capture-rollback-baseline.mjs` | `F30F60B0D4CE04D482B37FC9168735F6D34830760335623D3C514F2FBA6CD246` | Wrapper saneado empleado en READ-07. |

## Snapshot y rollback, por procedimiento

`B3C1…D696` identifica el JSON entero. Los campos `sha256Utf16LE` y `bytes` viven dentro de cada módulo y corresponden a la definición completa de ese procedimiento. Recalculé cada hash en memoria sobre los caracteres decodificados como UTF-16LE sin BOM: el resultado coincide con el campo JSON y `bytes` equivale a dos bytes por carácter UTF-16.

Los textos de definición guardados en el JSON usan LF, no CRLF, y tienen LF final. Los bloques locales de `T034-rollback-verified.sql` también usan LF y LF final. En cada caso, el body bruto desde después de la declaración coincide byte por byte entre snapshot y rollback. Al normalizar solo la declaración `CREATE` frente a `CREATE OR ALTER`, la definición local completa coincide. Los hashes de bloque rollback siguientes incluyen la declaración `CREATE OR ALTER`; los de body excluyen esa primera línea y conservan el LF final.

| Procedimiento | Snapshot completo `sha256Utf16LE` | Snapshot body UTF-16LE | Bloque rollback completo con `CREATE OR ALTER` UTF-16LE | Rollback body UTF-16LE |
|---|---|---|---|---|
| `MARVIRTUAL.Chat_ApplicationRegistration` | `518F60C0D2DA20E0487B00FF2B0666D0A8734897A3CB0664A7A37F84010CB82A` | `885DD097C4ABAB19D44A70B0DCBD7E320165B74085747309F7781B85906AA27C` | `F07B068A02D4723356424C14E1A8B9AC7D376AC99EB8E48811AD6C650C357320` | `885DD097C4ABAB19D44A70B0DCBD7E320165B74085747309F7781B85906AA27C` |
| `MARVIRTUAL.Chat_CompanyRegistration` | `8B892576331D0ACD255FDCE26EEFEBEC035CCF9B4E7EAD0BB94B00596B0C4F04` | `E05A2EF4686E17F152D31ECD40D37C2ABBEBC296986F0C38C62DED27FE1F625F` | `AAE9F283739EAC25C95C8A9ED3521260DEFE0DD95D3A64219AB31042F19E4546` | `E05A2EF4686E17F152D31ECD40D37C2ABBEBC296986F0C38C62DED27FE1F625F` |
| `MARVIRTUAL.Chat_GuidedConversationLifecycle` | `D4C0D3153871C2A1891813294464A78FC57C8EBC46A85CEC86322AD12B3BC7F6` | `292E2C9B418F7E5E27BC68574492F36978ECDE7D964A42AF80076612BC747E4E` | `1366427DBDAB584F5EFD940FE98AD9D7A3525289B6C4892F3495AADD1EE22B7A` | `292E2C9B418F7E5E27BC68574492F36978ECDE7D964A42AF80076612BC747E4E` |

## Hashes live post-rollback históricos

Los siguientes valores constan en `T034-migration-failure-and-rollback-20261210.md` y `T034-postrollback-mismatch-static-20261210.md`; son de una lectura read-only anterior que sí devolvió hashes. No son resultados de READ-07.

| Procedimiento | Hash live completo post-rollback (UTF-16LE según registro) | Hash live del body post-rollback | Hash snapshot body | Igualdad de bytes reportada |
|---|---|---|---|---|
| Application | `26D2AED583D1856C7C3569C64A0FF146EAB0C14B28DACEF7E361A1CBAAD8DC45` | `BD73E76E49163ED606B4B46318A9299A029D2006C434AE55645FD9D7747E079C` | `885DD097C4ABAB19D44A70B0DCBD7E320165B74085747309F7781B85906AA27C` | Mismatch |
| Company | `55E33BF53BA46C67B041E0EEB3D0694F30AAFCA9C4F4BD005CB9477A97926B7E` | `19A2885D28AB67C8FE55702034D19108F78D2125F67759A10949617886C27922` | `E05A2EF4686E17F152D31ECD40D37C2ABBEBC296986F0C38C62DED27FE1F625F` | Mismatch |
| Lifecycle | `00E34D876DD8591902BEE982D244FD28EF829344D767831A89753DE1E8705E9B` | `311DE0C1DAAC068D196D4CB3B6E17CC70784703130CF008EDB1C39772D5D2894` | `292E2C9B418F7E5E27BC68574492F36978ECDE7D964A42AF80076612BC747E4E` | Mismatch |

La lectura histórica se documenta como SHA-256 sobre los bytes UTF-16LE de `OBJECT_DEFINITION` desde el segundo renglón, sin normalización CRLF/LF. Recalcular el body snapshot local reemplazando LF por CRLF tampoco produce ninguno de los tres hashes live body registrados. Por tanto la evidencia demuestra un **mismatch de bytes** en aquella lectura exitosa. Sin recuperar los bodies live no permite distinguir diferencias semánticas de otras diferencias de bytes (espacios, terminación o formato); no se presenta como diff del código fuente.

## Separación explícita de T034-READ-07

READ-07 está registrado en este archivo y en `DEV_REPORT.md`: preflight PASS; SQLCMD exit 1; código, errno, syscall y `Msg` ausentes; no devolvió definición, hash ni diff, y no escribió datos. No existe un recibo raw separado de esa ejecución en el directorio T034. El fallo de READ-07 **no compara procedimientos ni prueba discrepancia de contenido**. Tampoco sustituye ni invalida los hashes históricos anteriores, que proceden de otra lectura exitosa.

## Única recomendación pendiente de autorización

Si el PO vuelve a autorizar lectura, una única extracción read-only por el patrón T023 para exactamente estos tres `OBJECT_DEFINITION`, reensamblada en memoria con bytes UTF-16LE preservados y diff/hashes únicamente en el reporte. Riesgo: transportar/procesar código de procedimientos y volver a encontrar el mismo error SQLCMD; no hay DML ni DDL. Verificaría igualdad byte a byte, terminaciones LF/CRLF y diferencias de contenido de forma concluyente. **Pendiente de autorización; no se ejecutó en esta revisión.**
