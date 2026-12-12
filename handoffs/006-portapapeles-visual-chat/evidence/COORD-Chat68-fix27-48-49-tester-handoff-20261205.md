# Coordinator — handoff QA Chat68 casos48/49 sobre fix27

**Fecha/zona:** 2026-12-05 · America/Mexico_City. Development completó una candidata conjunta a partir de la fuente oficial, conservando los cambios locales de T056. Arregló Q-011 para opciones USER en APPLICATION_USER (correo validado solo en proyección seleccionable; EntityType/EntityId y respuesta original preservados) y la relación USER04 + App A para caso48.

- Candidata activa DEV: fix27 paquete SHA `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; tag `mantarraya-dev:rel-b2d985ec5958decef68a2e2709146f5424ba83eb515fed58ab12da3084191d6d`; manifest `sha256:2ebdf8b77c4f2f47a1fa16056d953bb549de990c4febb67443ab416f3e07f334`.
- Gates Developer reportados: regresiones 48/49 PASS, build sin errores, SPEC006 72/72, SPEC005 35/35. DEV_REPORT SHA `A9ABB88ABF77FD763929368BB845A72156D5E48F201273A4295D17DD85412543`.
- Smoke API normal: caso48 un Admin/App A; caso49 dos usuarios App A; ambas HTTP200, Foundry=0, refs USER email-only. JSON SHA `01DC0418351AF6FC58B85DA9AD7A14261CC8C78714799E0C2316A4B228AE7517`; runner SHA `BEBF08333076F6D7AED5B3CB0667B3FEAE2A402B4B1F0D7761C0C42CE95D334B`. Esta evidencia no sustituye QA de Angular.

Tester queda asignado a retest independiente focal de ambos casos en Angular DEV sobre fix27, incluyendo IDs/tipos preservados, caja email-only, click sin autoenvío y cotejo exacto del contenido. No ejecutar fix26 de nuevo ni otras filas. El PASS/FAIL solo cambia con dictamen Tester. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; no se declara SPEC listo.