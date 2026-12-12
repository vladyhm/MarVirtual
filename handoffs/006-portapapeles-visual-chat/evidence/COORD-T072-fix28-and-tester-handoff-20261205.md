# Coordinación — T072 fix28 y handoff QA

**Fecha/zona:** 2026-12-05 · America/Mexico_City. SPEC006 permanece abierto; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

Development desplegó fix28 únicamente en Mantarraya DEV. Paquete SHA-256 `ECB64EC90C8B89895F098B15534CC081D74E5A31F3C4BBCFF335158511796946`; tag `mantarraya-dev:rel-ecb64ec90c8b89895f098b15534cc081d74e5a31f3c4bbcff335158511796946`; manifest plataforma `sha256:bb7784adbd260a82e5db33c7696025eaaf2e788f621e815e8412dafcf579810a` y manifest-list `sha256:64330678e856360cf4ec000e99c948e12491881ec5be80fde5d5b49da30bea9a`. Preparar/Enviar/Estado saludables.

El T072 de Development/API obtuvo 30/30 PASS en 19 direcciones y 11 explicaciones; Foundry=0. Q023-07/11/19 preservan answer original y mantienen correo únicamente en referencias USER seleccionables, con tipo/identidad estructurados. SQL preflight read-only en DEV PASS y no hubo cambios SQL/SP. Build Release sin errores; regresiones locales SPEC006 73/73 y SPEC005 35/35. El runner monorepo registra 16 fallos de dependencias/rutas ajenas no montadas; no son fallos SPEC006/005. Rollback manual a fix26 queda documentado, no ejecutado.

Evidencia Developer: `DEV-Q023-T072-fix28-q011-20261205.md`; matriz `DEV-Q023-T072-api-matrix-fix28-q011-20261204.json` SHA `EA2FA7F428FFD9DB24F1FBEB4502092E3F5B9EB073A187CC0815E6A021A60990`; focal Q-011 `DEV-Q023-T072-focused-q011-fix28-q011-r2-20261205.json` SHA `153429C0B7CCCF42C20F13C9C60D2BC4BB595E01E4D90E0F162FA970E3C6CC79`. Estos son resultados de Development, no QA independiente.

Se habilita ahora a Tester para dos frentes independientes en Angular DEV sobre el mismo paquete fix28: (1) T073, 30 relaciones/direcciones × dos formulaciones, cotejo por expected, dirección y filtros, Foundry=0; (2) retest focal de Chat68 ejecutable con expected aprobado, priorizando caso03 (FAIL Q-011 en fix27), 48/49 y Q023-07/11/19. Conservar TEST-006-079..082 como evidencia histórica fix27; no mezclar SHAs ni alterar sus dictámenes. No ejecutar casos bloqueados 39/45/50/56/51/52/22; no SQL, DML, fixtures, Load o Reset.

Los bloqueos de caso51 (PO debe capturar en vivo el error saneado durante reproducción) y caso52 (requiere referencia DEVICE seleccionable de 51) permanecen separados. Los oráculos 39/45/50/56/22 son responsabilidad Coordinator. T056 permanece PARTIAL hasta reconciliación contra una candidata común. No se declara T072 QA PASS hasta el dictamen independiente de Tester; T073 aún no se ejecuta. Ninguna condición de cierre global se cumple.

## Seguimiento del handoff Tester
Tester confirmó inicio en Tribu 06. Primero ejecuta preflight Angular propio y revisa runner/oráculo T073; luego emitirá resultado por bloque. Aún no hay dictamen independiente fix28, por lo que T072 QA y T073 permanecen pendientes.
