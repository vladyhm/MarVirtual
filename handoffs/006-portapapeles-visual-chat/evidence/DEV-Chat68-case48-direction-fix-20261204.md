# Development — Chat68 caso 48, precedencia USER→ROLE — 2026-12-04 · America/Mexico_City

**Estado Development:** corrección focal implementada, SPEC006 técnico PASS; candidato desplegado en Mantarraya DEV y smoke API focal PASS. El FAIL previo de Tester se conserva hasta su retest independiente en Angular.

## Evidencia diagnóstica y causa

- Tester fijó el seguimiento explícito como: “¿Qué roles tiene [correo de USER04] en la aplicación SPEC006CHAT68QA App A?” Expected: ROLE_USER, dirección usuario→roles, filtros de usuario y aplicación explícitos, un resultado sintético. Observación en fix12: APPLICATION_ROLE, LEFT_TO_RIGHT, con pérdida del sujeto de correo; Foundry=0. Fuente: TEST_REPORT.md, evidencia evidence/TESTER-Chat68-case48-fix12-q011-followup-20261205.json (candidata Tester fix12 SHA A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF).
- La reproducción automatizada del resolver en la fuente activa devolvió igualmente APPLICATION_ROLE/LEFT_TO_RIGHT para el seguimiento con correo y aplicación explícita. Causa: TryResolveUserRoleListingQuestion reconocía el correo y la aplicación como consulta ROLE_USER de dirección RIGHT_TO_LEFT, pero TryResolveExplicitUserRoleQuestion consideraba explícito al usuario sólo si aparecía entre paréntesis o como nombre; el correo insertado por el chip no calificaba. El parser relacional amplio tomaba “roles … en aplicación” como listado APPLICATION_ROLE y descartaba el correo.
- Corrección mínima: el correo explícito también califica el filtro de usuario. Al promover esa intención se recupera el nombre de aplicación desde el span original para no cambiar su presentación/capitalización. No se modificó SQL/SP, datos/fixtures, permisos, Foundry, Angular, diseño, login, producción ni infraestructura fuera del runbook DEV.

## Regresión técnica

- Añadida prueba SPEC006 Q023 selected role chip plus explicit application keeps users-of-role direction en Mantarraya.Auth.Api.Tests/Spec006Q023RelationTests.cs.
- La regresión verifica: USER email + aplicación explícita → ROLE_USER/RIGHT_TO_LEFT, subject conserva el correo, filtro conserva SPEC006CHAT68QA App A; un contexto anterior de catálogo APPLICATION_ROLE no cambia la consulta explícita. También comprueba la forma de consulta por usuarios de un chip de rol + aplicación → ROLE_USER/LEFT_TO_RIGHT, con rol y aplicación filtrados.
- dotnet run --no-restore --project Mantarraya.Auth.Api.Tests -- --filter "selected role chip": PASS, 1/1.
- dotnet run --no-restore --project Mantarraya.Auth.Api.Tests -- --filter SPEC006: PASS, 66/66. Incluye regresiones Q-011 email-only, relación Q023, dirección de catálogos, filtros y referencias seleccionables. El build Release del Preparar DEV también compiló el paquete; reportó advertencias ya existentes de ImageSharp y nulabilidad, sin errores.

## Comparación, candidata y despliegue

- Antes de editar se ejecutó Mantarraya-Dev.ps1 -Accion Traer. Tar de fuente activa: D:\Proyectos\API_dev\comparaciones\20261204-195054\Mantarraya-Mac-20261204-195054.tar.gz, SHA-256 DF42BDA8FE518982617354BA0E7E9FF3E8764A6055BB7EE4250913F23E6C41E5. El staging de esta candidata se derivó de esa referencia activa, conservando el layout autorizado y sustituyendo únicamente RagMarVirtualController.cs.
- Paquete: D:\Proyectos\API_dev\staging\SPEC006-case48-direction-20261204.tar.gz; SHA-256 verificado antes de Preparar, antes de Enviar y después de Enviar: 7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E.
- Preparar: PASS; tag mantarraya-dev:rel-7c520f14aa64f383f0ac5490c1fa13a9057c439273a2cc75c4cb5c6571cc0c3e; manifest list sha256:a225c8153b74103a558f14bc21b3c23c3b11a52050dadf2bc5acdf3d10d3545f.
- Enviar: el runbook recreó e inició mantarraya-dev, reportó “Despliegue DEV validado por Swagger” para el mismo tag. Un curl inicial durante el reinicio obtuvo Empty reply; la verificación/reintento del runbook pasó y no hubo rollback. Manifest list exportado por Enviar: sha256:8edd51c2b9d988f43c78922642cbfa4a689ab03cdd11919fc49ae5b5eb9bb615; config digest sha256:855ecff3892aac5df1592d4193dd078f388466fdecb4812ddd6c1c01979e5c64.
- Mantarraya-Dev.ps1 -Accion Estado: PASS, Swagger respondió en la Mac después del despliegue.

## Smoke normal de API DEV

- Comando reproducible, usando login QA local sin imprimir credenciales/tokens: & 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\tools\Invoke-Case48UserRoleSmoke-20261204.ps1' -CandidateSha256 '7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E'.
- Ruta: Angular proxy http://localhost:4200/api → API Mantarraya DEV normal. Login y logout HTTP 200; consulta HTTP 200; intent ROLE_USER; Foundry=0; presentación results; 1 grupo/1 elemento; marcador sintético de rol esperado visible=true; aplicación App A visible=true. No se persistieron pregunta, correo, filas o IDs.
- Resultado PASS_API_FOCAL; respuesta saneada y SHA de respuesta en evidence/DEV-Chat68-case48-direction-20261204.json. Esto verifica la llamada API normal y resultado de catálogo; no sustituye el QA independiente Angular de Tester ni acredita el clic/no-envío de la selección.

## Reversión manual

No se ejecutó rollback. El runtime previo conocido por la tabla del Coordinator era fix17 (mantarraya-dev:rel-968876a7cb7fef1c8907950532d9bab7beb581fb9d31eb306d9a376d205daf7). Si Coordinator ordena reversión, en la Mac se verifica el tag previo retenido mantarraya-dev:prev-* correspondiente a este despliegue contra esa referencia, se restaura manualmente siguiendo Q020_ROLLBACK_MANUAL.md y se valida Swagger y smoke. No seleccionar un tag por suposición; no es fallback automático.

## Handoff

Developer entrega a Coordinator la causa, regresión, SHA, tag/manifest, smoke y procedimiento manual arriba. Mantener FAIL Tester hasta QA Angular independiente de caso48 sobre SHA 7C520F14AA64F383F0AC5490C1FA13A9057C439273A2CC75C4CB5C6571CC0C3E; no declarar QA global ni READY_TO_CLOSE.
