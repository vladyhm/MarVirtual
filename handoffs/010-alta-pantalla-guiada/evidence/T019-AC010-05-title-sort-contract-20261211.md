# T019 / AC-010-05 — contrato Title y SortOrder

Fecha: 2026-12-11 · America/Mexico_City

Se revisó la cobertura ya existente, sin editar fuentes ni añadir pruebas.

- Title120: aceptado por `HasValidShape()` (`capture-title-limit-120`).
- Title121: rechazado por el controller con HTTP400, `FIELD_TOO_LONG`, `field=title` y el mensaje «El título no puede exceder 120 caracteres.» (`title-over-limit-*`).
- SortOrder entero `0`: aceptado por `HasValidShape()` (`capture-sort-integer`).
- SortOrder `first`: rechazado por `HasValidShape()` (`capture-sort-invalid`).
- SortOrder `no-es-entero`: rechazado por el controller con HTTP400, `FIELD_INVALID`, `field=sortOrder` y el mensaje «El orden debe ser un número entero.» (`sort-order-invalid-*`).
- Attempt-16 observó Title120 y SortOrder42 aceptados por Capture HTTP200 en UI y avance a REVIEW.

Verificación ejecutada:

`dotnet run --no-restore --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec010-screen-registration-contract D:/Proyectos/API_dev`

Salida: exit 0; 79 PASS, 0 FAIL. Es cobertura local de modelo/controller/source, sin SQL ni llamadas API. No demuestra el comportamiento server-side de estos valores en un runtime DEV identificado. La prueba produjo seis advertencias NU1902/NU1903 de ImageSharp; no se modificaron dependencias. Un primer intento bloqueado por la SecurityException de acceso al registro de telemetry no alcanzó la suite; el segundo, con aprobación de elevación acotada y telemetry opt-out, terminó PASS.

SHA-256 de `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec010ScreenRegistrationContractTests.cs`: `DC2685E18E155562736504F21154F19B13D5C0AD22F937A876EAD2D3D36928E7`.

SHA-256 de `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ScreenRegistrationContracts.cs`: `C82B4B38D9764955EC38FF89063B7CBD68C591CF782C1CD4CD1377C5A90042CB`.
