# SPEC006 Chat68 casos 48/49 — fix26 candidato y smoke API DEV

**Fecha:** 2026-12-05 · America/Mexico_City  
**Responsable:** Development  
**Alcance:** integración de la proyección email-only fix25 (Q-011, caso48) con la corrección confirmada del filtro `esta aplicación` para caso49. Sin cambio a SQL/SP, datos/fixtures, permisos, Angular, Foundry o producción.

## Candidata y validaciones

- Paquete integrado: `D:\Proyectos\API_dev\staging\SPEC006-Chat68-case48-49-fix26-20261205.tar.gz`
- SHA-256 del paquete: `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`.
- Candidata/tag en DEV: `mantarraya-dev:rel-fd0df04e70f0f53b63a27c6cec599f0a89d487e8a4eb7d99b1a9d2d02d7dbd2a`.
- Manifest OCI reportado por `Preparar`: índice `sha256:aa99ee6d7ee63fffc889bd8931760b5f8efe84ac45dcbd5da7d4002276dec550`; config `sha256:0f38a85a4044c0f9cd73be98871fc7d509235b8caa01711cd0b14648b5355adc`; manifest plataforma `sha256:109149dc0b2920f1bfbbb9a01c2de7b999626b5dc9aacbe5ac1684e2abc89642`.
- En runbook oficial DEV, `Preparar`, `Enviar` y `Estado` reportaron Swagger disponible; el SHA del paquete se verificó sin cambio antes y después. No se ejecutó rollback.
- Build Release de API: 0 errores; 58 advertencias existentes.
- Suite SPEC006 comparativa: baseline fix25 68 PASS/3 FAIL; fix26 69 PASS/3 FAIL. Son los mismos tres fallos preexistentes, con los mismos mensajes; el incremento de PASS es la regresión añadida para el alias `esta aplicación`. No se contaron como resueltos ni como regresiones.
- Regresión focal nueva: cubre `esta aplicación`, `la aplicación`, filtro por nombre exacto y código exacto de App A; resultados esperados dos memberships para las formulaciones con filtro correcto. Build/test de la regresión y suites se documentaron en logs de staging citados por Development durante la preparación.
- LocalDB sintética aislada: los escenarios de dirección `APPLICATION_USER/RIGHT_TO_LEFT` con nombre y código exactos produjeron el conjunto esperado de dos memberships; `esta aplicación {App A}` corrigió el filtro capturado y el resultado. No se tocó la base compartida ni los fixtures persistentes. Una falla ajena T005-29 permaneció en la suite amplia y no se atribuyó a este cambio.

## Smoke contra la API normal de DEV

Runner reproducible: `tools/Invoke-Chat68Case48-49ApiSmoke-fix26.ps1`; SHA-256 `51231E3B1B867602AA805E7A339DB58BC9CF45790FBF9CA899A164BBAFC8C183`. Se ejecutó mediante la ruta del proxy Angular `localhost:4200` contra la API DEV, con login/logout QA 200. El runner no persiste credenciales, tokens, consulta cruda ni valores de referencia; conserva sólo conteos, booleanos y hashes de respuesta.

- **Caso48:** HTTP 200, `ROLE_USER`, Foundry=0, presentación `results`, 1 grupo/1 resultado, 1 referencia USER; identidad sintética esperada presente, `DisplayLabel` e `InsertionText` son solo el correo (`emailOnly=true`). Smoke API focal PASS.
- **Caso49:** HTTP 200, `APPLICATION_USER`, Foundry=0, presentación `results`, 1 grupo/2 resultados, 2 referencias USER; comprobación booleana confirma exactamente los identificadores sintéticos USER01 y USER04 de App A. Smoke API focal PASS. Q-011 email-only se evaluó en el caso48 explícito de búsqueda/seguimiento; el expected de caso49 coteja membresías e identidades exactas.
- Logout: HTTP 200. Resultado del runner: `PASS_API_FOCAL`.

Evidencia saneada: `evidence/DEV-Chat68-case48-49-fix26-api-smoke-20261205.json`, SHA-256 `51231E3B1B867602AA805E7A339DB58BC9CF45790FBF9CA899A164BBAFC8C183`. El primer intento de checker con vectores incorrectos quedó preservado y excluido del dictamen en `evidence/DEV-Chat68-case48-49-fix26-api-smoke-attempt01-invalid-vector-20261205.json`, SHA-256 `8C21F4F6F53F8E9590852D706F9694478AD7984FEFD413EE8BE22FF173A7ED44`.

## Estado de QA

Este smoke es de Development, no QA independiente. Los dictámenes previos Tester continúan asociados a sus candidatas históricas hasta el retest Angular de fix26. No se declara QA global ni cierre de SPEC006. Próximo paso permitido: Coordinator hace handoff a Tester para cotejo independiente Angular de casos48/49 sobre el SHA fix26; Tester conserva o actualiza sus dictámenes según su evidencia. `CURRENT_TASK.md` y `TEST_REPORT.md` no fueron editados por Development.


