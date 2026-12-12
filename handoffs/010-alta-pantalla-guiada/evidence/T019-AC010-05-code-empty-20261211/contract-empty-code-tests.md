# T019 / AC-010-05 — contrato local para CODE vacío

Fecha: 2026-12-11 (America/Mexico_City). Acuse e inicio de la tarea se reportaron al Coordinator antes de la edición y ejecución. La escritura en `D:/Proyectos/API_dev` fue autorizada mediante `require_escalated`, que terminó correctamente; cambio limitado al archivo de contrato de pruebas.

## Diff exacto

En `Mantarraya.Auth.Api.Tests/Spec010ScreenRegistrationContractTests.cs`, después de la aserción de longitud límite CODE 80 (línea 30), se agregaron:

```diff
+        Check("capture-code-empty-rejected", !Capture("CODE", "").HasValidShape());
+        Check("capture-code-whitespace-rejected", !Capture("CODE", "   ").HasValidShape());
```

SHA-256 del archivo: `039E7D1E239E90C587E91D739357A338EB9E05E7D52D697D58D6CB5E83FD16D8`.

## Ejecución

Comando focal establecido:

```text
dotnet run --no-restore --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec010-screen-registration-contract D:/Proyectos/API_dev
```

Resultado: exit 0; `SPEC010 screen registration contract: 51 passed, 0 failed (model/source only; no SQL/API calls).` Los dos asserts verifican que `HasValidShape()` rechaza CODE vacío y solo espacios antes de llegar al repositorio. No hubo HTTP, SQL, login, fixture, Open/Capture/Confirm/Cancel, runner, despliegue o llamada runtime.

El test emitió cuatro warnings: tres usos obsoletos en `EmployeeBiometricStatusTests.cs` y un warning de nulabilidad en `MultiApplicationAuthTests.cs`. Son los mismos cuatro warnings preexistentes documentados por la suite focal previa en `DEV_REPORT.md`; no los introduce este cambio.

SHA-256 del assembly local de tests: `BC70DA55F4C5A80A00E1518D3FE30377821A8B53EFE70FEE996375D26A8461DA`.

Limitación: es prueba de contrato/modelo local, no prueba validación HTTP ni runtime del API.