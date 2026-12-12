# T019 / AC-010-05 — corrección del error para Code vacío

Fecha: 2026-12-12 · UTC. Cambio focal al proveedor API de SPEC010.

## Cambio

`RagMarVirtualScreenRegistrationController.Capture` detecta `Field == "CODE"` con valor nulo, vacío o whitespace antes de la validación general y devuelve HTTP 400 con `{ code: "FIELD_REQUIRED", field: "code", message: "El código es obligatorio." }`. Otros errores de forma continúan usando `INVALID_REQUEST`; no se incluyen datos del valor en la respuesta. No se tocaron SP, esquema, runner ni producción.

Se agregaron pruebas al harness contractual `Spec010ScreenRegistrationContractTests`: vacío y whitespace comprueban status 400, code, campo y mensaje; Code de longitud inválida conserva `INVALID_REQUEST`.

## Fuente, compilación y pruebas

Antes del cambio se obtuvo una referencia Mac nueva en carpeta separada. Tar SHA-256 `F38BD7BC213F88B7757123ADB913F6F76F48F5C2D33A892C3C04F95D5A5361E3`. Frente a la referencia SPEC010 T032, el API Mac actual tiene los cuatro archivos nuevos de Screen Registration y una modificación en `Program.cs`; `Utilerias` y `Hineba.AlphaInventory` tienen 0 diferencias. El controlador local antes de editar coincidía con la referencia Mac actual.

`dotnet run --project D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec010-screen-registration-contract D:/Proyectos/API_dev` terminó con 60 PASS y 0 FAIL. La compilación del test harness y API finalizó correctamente; los warnings existentes de ImageSharp 3.1.12 y nulabilidad permanecen. Build Release de API en staging: 0 errores, 64 advertencias. Build Release de Hineba.AlphaInventory: 0 advertencias, 0 errores. El primer intento `--no-restore` del staging falló solo por ausencia de `obj/project.assets.json`; se repitió con restauración normal y ambos builds terminaron correctamente.

## Candidato y gate de publicación

Se creó staging nuevo desde la extracción Mac y se superpuso únicamente el controlador SPEC010 modificado. `Empacar` validó el mapa y generó candidato local: `D:/Proyectos/API_dev/comparaciones/SPEC010-T019-code-empty-20261212-0210/SPEC010-T019-code-empty-candidate.tar.gz`, SHA-256 `910B7244D0BBDC17B6A889441A2DB4B45A28B22B1493F5AF6702D3A894EFCA8A`.

No se ejecutaron `Preparar` ni `Enviar`. T032 autorizó/publicó el paquete exacto SHA `A849A2CDCECB7FEEA01C2DB0EDF8799D93887B543FFBE4673BA5359637D251F3`, y `CURRENT_TASK.md` dice no republicar; esa autorización no cubre el nuevo SHA. El paquete nuevo queda congelado para revisión. Gate concreto para continuar: aprobación de publicación DEV de SHA `910B7244D0BBDC17B6A889441A2DB4B45A28B22B1493F5AF6702D3A894EFCA8A`; después verificar el mismo SHA y usar el runbook `Preparar`→`Enviar`, sin producción.

## Hashes de fuentes

- Referencia Mac `RagMarVirtualScreenRegistrationController.cs`: `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D`.
- Controlador corregido: `8B9216ECFB9EA1CA3099CD79B22108797CEA2748ABAC307CA8BFAB6785FFE350`.
- Pruebas `Spec010ScreenRegistrationContractTests.cs`: `E780DB7BB3446E35DA7ED714F098A8C550841DC691995ED499B81C766FF60943`.
- Candidato tar: `910B7244D0BBDC17B6A889441A2DB4B45A28B22B1493F5AF6702D3A894EFCA8A`.

