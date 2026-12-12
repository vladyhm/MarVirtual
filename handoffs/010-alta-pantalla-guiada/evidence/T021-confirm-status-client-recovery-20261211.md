# T021 — recuperación del cliente tras respuesta perdida de Confirm

**Resultado:** PASS focal de cliente local; idempotencia del servidor sigue sin cobertura runtime.

## Revisión de cobertura existente

El contrato exige que Confirm sea idempotente por operación/propietario y que STATUS resuelva una respuesta incierta sin inferir `CANCELLED`. El draft SQL contiene el camino de Confirm que devuelve el mismo `ResultScreenId` si la operación ya está `COMMITTED`, y STATUS lee la operación autenticada. El provider fuente pasa el mismo `OperationId` al SP; el controller mapea pérdida/transporte en Confirm a `OPERATION_UNKNOWN`. La suite contractual fuente existente verifica rutas/modelos y presencia de mapeos, pero se declara expresamente modelo/fuente solamente: no prueba replay ni ejecución transaccional. La suite 51/51 ya registrada no se repitió.

El spec Angular tenía pérdida de Confirm seguida de STATUS `PENDING`; no tenía la recuperación a `COMMITTED` ni una aserción de que Confirm no se envía de nuevo mientras el estado es incierto. Se agregó un test focal al flow existente. Simula Confirm rechazado por transporte, hace un segundo intento local de `confirm()` mientras `uncertain` (debe quedar bloqueado), resuelve STATUS `COMMITTED` con `ResultScreenId`, y verifica que se actualiza el snapshot terminal y no aumenta el conteo de Confirm.

Comando único: `npm test -- --watch=false --include 'src/app/features/access-admin/services/screen-registration-flow.spec.ts'`. Vitest: 1 archivo, 6/6 pruebas PASS; build completado. Dos advertencias `@import` preexistentes en `company-registration-preclinic.scss` líneas 16 y 1220. Sin API/HTTP/login/SQL/browser/deploy.

Este resultado acredita la lógica del flow Angular con mocks. No prueba que el SP/API haga replay sin duplicar, que STATUS lea el tombstone/resultado real, ni la identidad de la imagen publicada. T021/runtime permanece pendiente.

## SHA-256

- `screen-registration-flow.spec.ts`: `F27C404FBB84FB64B30DA8E61BA15AD70FE9220656F2569A84C94496CBC03B46`
- `screen-registration-flow.ts`: `A8FBF2163C3F88495FE26A29E0A70AD2A15870B83378FF9DDEAAE87C67A4E582`
- `screen-registration-api.service.ts`: `B82C24D024571B5E44CDD812A9448F1EB348A86F56D888BEA9E6B236EB3300A8`
- `RagMarVirtualScreenRegistrationController.cs`: `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D`
- `ScreenRegistrationRepository.cs`: `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6`
- `Spec010ScreenRegistrationContractTests.cs` staging: `74E5A874D9EB34DB8DA0C5A19AF062702C231E9DA7D8BE9520F2C73A6ACFA449`
- `0003-screen-registration-procedures-draft.sql`: `8D11AEEB1EAF43FE1FF9A552D73FB6BACF8A0835B6ACF1ACBC6B78BD4DD41C35`
- `screen-registration-v1.md`: `2A8B0E81B3E181C928504C53288624283E34624C2B8CD881C60A889D9B63C4EE`
