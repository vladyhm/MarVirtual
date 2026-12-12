# Development — Q-011 email-only / fix12 y caso42 read-only

**Fecha:** 2026-12-05 UTC · **Destino:** Mantarraya DEV · **Estado:** candidato fix12 activo; QA independiente pendiente.

## Fix12 / caso48 ROLE_USER

### Causa y corrección

La proyección `ROLE_USER` presentaba el nombre/código de usuario (username y display name) como etiqueta y texto de inserción. La rama de aclaración por homónimos ya consultaba `USER_EMAIL`; la proyección normal de resultado no lo hacía. Se añadió una resolución de correo de solo lectura reutilizando el catálogo `USER_EMAIL` por cada usuario devuelto por `ROLE_USER`, sin cambiar SQL/SP ni datos. La etiqueta/inserción de referencia `USER` queda solo con correo; se conserva `EntityType=USER`, el ID opaco de la respuesta y el comportamiento de selección. Si no hay correo válido, la presentación es controlada y no emite referencia USER seleccionable con username/nombre.

### Regresión técnica

- Build Release: PASS, 0 errores (advertencias de paquetes ImageSharp existentes y nullable).
- SPEC006: 64/64 PASS.
- SPEC005: 35/35 PASS.
- SPEC004: 7/7 PASS.
- Regresión Q-011: proyección sintética ROLE_USER presenta rol/aplicación, una referencia USER con identidad estructurada y display/inserción email-only; caso sin correo no produce referencia USER: PASS.
- Fuente de implementación empaquetada desde staging fix12. El paquete excluye pruebas y secretos.

### Candidata y despliegue

- Paquete: `D:\Proyectos\API_dev\staging\SPEC006-case48-fix12-20261205.tar.gz`.
- SHA-256 verificado antes y después de `Enviar`: `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`.
- Tag runtime: `mantarraya-dev:rel-a6008831bc186c3974e3ac57a00649128fa5f70364b85fa895f4106c59d2e0cf`.
- Manifest OCI listado por el build del runbook: `sha256:65bff66b551a726e516f18bbe8916319251567becaac308786ace41fe22c6523`.
- Runbook DEV limitado: `Preparar` PASS previo; `Enviar` completó recreación/inicio del servicio y reportó “Despliegue DEV validado por Swagger”; `Estado` informó Swagger responde. Un `curl` durante la transición reportó `Empty reply from server`, seguido por validación Swagger exitosa; no se hizo rollback.
- Smoke real posterior por `http://localhost:4200/api/RAG-MarVirtual/chat`, con login/logout QA: HTTP 200, `ROLE_USER`, `X-Faro-Agent-Calls=0`, un grupo/un elemento, rol Admin y aplicación App A visibles, una referencia USER con `entityId`/`insertionText`, inserción email-only=true. Resultado `PASS_API_FOCAL`; no prueba el clic/no-envío de Angular. Evidencia saneada en `evidence/DEV-case48-fix12-api-repro-20261205.json`, SHA-256 `1497510B705E1A281C51A5D40091E97D61521A302ED5440FB068C56FF059F68F`.
- QA Tester debe retestar independientemente caso48 desde Angular; el FAIL previo no se cambia por este smoke.

### Reversión manual

No se ejecutó reversión. Si Coordinator indica rollback, usar el paquete previo fix11 `D:\Proyectos\API_dev\staging\SPEC006-case48-fix11-20261205.tar.gz`, confirmar SHA `C83AA57059486EC15FBE2D1FAA7A9B65F8271881CC23659DD52D3BBA0D475679`, ejecutar `Mantarraya-Dev.ps1 -Accion Enviar -Paquete <paquete-fix11>` y luego `-Accion Estado`; verificar Swagger y API. No es respaldo automático.

## Caso42 — lectura autenticada del expected set

- T067 `Verify`: `VERIFY_PASS` en `MarVirtualDb_Dev` con usuario `marvirtual_dev`; no se ejecutó Load/Reset/DML.
- Metadatos read-only del SP actual: `MARVIRTUAL.Chat_ExploreAccess`, `modify_date=2026-12-04T19:06:20.570` (hora de servidor), definición SHA-256 `EC383435B402ACB08C1865CE34A52C7CE22359D39BD3D77294F5ED145BD50916`.
- La consulta autenticada vía proxy Angular/API usó “Dame las pantallas de la aplicación HINEBA con sus códigos”: login 200, chat 200, intent `APPLICATION_SCREEN`, Foundry=0, logout 200. Sin embargo, `presentation.groups` y sus items vinieron vacíos. Expected set extraído: conteo 0, códigos vacíos; no se acreditó `SPEC006CHAT68QA_SCREEN`. Resultado `BLOCKED_EXPECTED_API_EMPTY`, no PASS ni expected inventado.
- Evidencia JSON solo con conteos/códigos y metadata: `evidence/DEV-Chat68-case42-expected-screens-readonly-20261205.json`, SHA-256 `4970BB221DC249C8D0F28B370ABAF5E8D42886ECC27D92E6982BAE5FA40B2BA7`.
- Siguiente acción del Coordinator: resolver por qué el endpoint devuelve conjunto vacío para la consulta autorizada y definir el expected completo contra lectura vigente. Development no cambió SP, fixtures ni datos y no asigna PASS al caso42.

No se modificaron SQL/SP, fixtures, permisos, Azure/Foundry, Angular/diseño/login, infraestructura fuera del runbook DEV, ni producción. No se editó `TEST_REPORT.md` ni `CURRENT_TASK.md`.
