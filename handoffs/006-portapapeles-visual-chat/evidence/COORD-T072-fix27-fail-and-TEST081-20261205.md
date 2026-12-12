# Coordinator — T072 fix27 y TEST-006-081 — 2026-12-05

## T072 — resultado Development en fix27

Se registra T072 como **FAIL 27/30**, no PASS. La candidata API es fix27, paquete SHA-256 `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`, manifest `sha256:2ebdf8b77c4f2f47a1fa16056d953bb549de990c4febb67443ab416f3e07f334`. El preflight autenticado read-only confirmó `MarVirtualDb_Dev`/`marvirtual_dev`; `MARVIRTUAL.Chat_ExploreAccess` tiene definición SHA-256 `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916` y siete parámetros. No se modificó SQL/SP ni se ejecutó DML.

Las 30 consultas API devolvieron HTTP200, intents esperados y Foundry=0. Fallan Q023-07 (`APPLICATION_USER`), Q023-11 (`ROLE_USER`) y Q023-19 (`USER_VISIBLE_SCREENS`): el texto `answer` sustituye el marcador esperado por email. La causa concreta está en `RagMarVirtualPresentation.ProjectItems` (líneas reportadas 158–160), que aplica `userEmailByName` al texto del item. Q-011 requiere preservar el mensaje original y limitar el email-only a ficha/inserción seleccionable.

Development recibió la corrección focal de esos tres casos, con regresión, build, nueva candidata sólo DEV, smoke de los tres y repetición de T072 30/30. No se cambia SQL/SP, datos, fixture, permisos ni otros casos; el resto de los 27 resultados se conserva.

Evidencia Development: `evidence/DEV-Q023-T072-fix27-readonly-20261205.md`, SHA-256 `21DBF620DA621501932ACB4D5E71AE4FAC2367F6EC0699C284E0AA52AD424FE6`; matriz `evidence/DEV-Q023-T072-api-matrix-fix27-rerun20261205-20261204.json`, SHA-256 `63DFEF6E53BDFC0E0356C9F89E4669BFB448CB7A17F9D564C634829AC9AC1E65`. DEV_REPORT actualizado por Development.

## TEST-006-081 — retest Tester en fix27

Se incorpora el dictamen por caso ligado al mismo paquete fix27. PASS focal: casos 11–15, 36–38, 40–44, 46–47, 55 (Q-011) y 63–64. El caso42 también pasó `APPLICATION_SCREEN` con set exacto de cuatro pantallas. El caso03 queda **PARTIAL**: llegó la referencia USER y el click no envió, pero el probe no encontró el control para verificar ficha/inserción email-only; no se califica como defecto del producto sin cotejo suficiente.

Bloqueados/no ejecutados: 39 (oráculo catálogo compañías), 45 (relación fixture pantalla→roles), 50 (usuario/membresías), 56 (usuario/pantallas deduplicadas), 51 (excepción/log y causa DEV) y 52 (referencia DEVICE seleccionable generada por 51); caso22 no tiene expected/precondiciones aprobados. T073 quedó preparado pero no ejecutado.

Evidencia Tester: adjudicación integral `evidence/TESTER-Chat68-fix27-approved-block-adjudication-20261205.json`, SHA-256 `11917A98ABB0111A9520E8EC6FE5318572E34EA856FFCB122CC6DAB51205B3D8`; ejecución `evidence/TESTER-Chat68-fix27-approved-regressions-20261205.json`, SHA-256 `EAECACA73F677E96EB05CB242305803ADD0E6F3CD7421F591692DF2581D5ECB1`. `TEST_REPORT.md` SHA-256 reportado `C6AD338600FF1194AFF290F0A9A8DCBF93C643762E2365C5A20C0258E90323EE`; `QA_COVERAGE.md` SHA-256 reportado `8BDB5152C730C3D49E2A9BE0EADBB89B35E58E6165D8284C4F29CF31F1C94548`.

## Estado de gates

T073 espera T072 PASS completo en fix27 y la DB/SP vigente. TEST-006-081 es focal y no acredita QA global ni los casos bloqueados. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 permanece abierto. Fix27 sigue activa hasta que una candidata corregida pase los gates y su eventual despliegue.
