# Coordinación — handoff QA de casos48/49 en fix26 — 2026-12-05

Development reporta fix26 activa en Mantarraya DEV. Paquete SHA-256 `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`; tag `mantarraya-dev:rel-fd0df04e70f0f53b63a27c6cec599f0a89d487e8a4eb7d99b1a9d2d02d7dbd2a`; manifest plataforma `sha256:109149dc0b2920f1bfbbb9a01c2de7b999626b5dc9aacbe5ac1684e2abc89642`. `Preparar/Enviar/Estado` reportaron Swagger disponible. API smoke JSON `DEV-Chat68-case48-49-fix26-api-smoke-20261205.json`, SHA `69B3361C5550406EC1B04A19A8821E3D551A3E370EDA2A39A5902D7D2196D454`; nota Development SHA `DBB59C53DCA517251460EA888153998B907F9B1182D5F483C4F769AA49EFFB21`.

## Handoff Tester

Tester retesta desde Angular DEV los casos48 y 49 únicamente sobre este SHA, con preflight propio de paquete/tag y ruta proxy. Caso48: seleccionar USER04; verificar referencia, ficha e inserción email-only, tipo/ID preservados y que el clic no envíe; insertar USER04 con App A y consultar `ROLE_USER`. Expected: un Admin sintético en App A, Foundry=0.

Caso49: pedir usuarios habilitados en esta aplicación App A. Expected: `APPLICATION_USER/RIGHT_TO_LEFT`, USER01+USER04 exactos (dos memberships), Foundry=0, filtro de App A preservado, referencias USER email-only según Q-011/PO-006-Q011-001, tipo/ID preservados y clic sin autoenvío.

**Discrepancia explícita:** el smoke API de Development encontró ambos memberships en caso49 pero registró `emailOnly=false` para ambas referencias y `q011EmailOnlyApplies=false`. Q-011 aprobado extiende la proyección email-only a referencias USER seleccionables de resultados `APPLICATION_USER`; Tester debe verificarla y conservar FAIL si ficha/inserción no son sólo correo. No se rebaja este criterio por coincidir la membresía.

Los FAIL Tester fix23 se preservan como históricos; sólo el dictamen independiente de fix26 puede supersederlos caso por caso. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; T056/T072/T073 y reconciliación global no se elevan por este handoff.
