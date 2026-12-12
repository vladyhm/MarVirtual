# T023/T024 — cobertura local de autorización y Code duplicado (2026-12-11)

## Auditoría de implementación/evidencia

- La policy fuente exige usuario autenticado, no `GUEST`, una sola claim `applicationId` válida igual al contexto `ELFARO`, una sola claim `applicationCode=ELFARO` y rol `FARO_ADMIN`. El controller Screen está atribuido a esa policy y deriva `sub`/contexto de sesión de claims; no acepta actor en el body.
- El draft `ScreenRegistration_Capture` acepta `APPLICATION` solo si el GUID existe y está activo; `ScreenRegistration_Confirm` vuelve a comprobar que la aplicación esté activa. Esto aún es SQL draft: no demuestra objeto instalado ni guard runtime efectivo.
- El draft de Confirm usa transacción `SERIALIZABLE` y bloqueos al comprobar Code por `ApplicationId`; al duplicado lanza 51809. El controller convierte 51809 en HTTP 409 `CODE_ALREADY_EXISTS` y consulta la misma operación para incluir un snapshot recuperable. El controller/repository fuente y la suite contractual comprueban rutas, policy adjunta y presencia de mapeos, pero no ejecutan claims, controller ni SQL; la suite 51/51 previa no se repitió.

## Verificación focal añadida

El flow Angular carecía de prueba para el caso conocido de `Confirm` 409 `CODE_ALREADY_EXISTS` con snapshot. Se añadió un test focal a `screen-registration-flow.spec.ts`: verifica que el cliente aplique el snapshot de conflicto, conserve ApplicationId/Code/Route/Title/SortOrder y REVIEW, muestre la instrucción de corrección, y no marque estado incierto. Solo se ejecutó `npm test -- --watch=false --include 'src/app/features/access-admin/services/screen-registration-flow.spec.ts'`: 1 archivo, 7/7 pruebas PASS, build completo. Dos warnings `@import` preexistentes en `company-registration-preclinic.scss:16,1220`.

El test usa un HTTP error simulado y no prueba la policy real, el acceso o rechazo de actores, el alcance de aplicación, la constraint/serialización SQL, el error 51809 del SP desplegado ni que el servidor preserve la operación. T023/T024 permanecen con integración runtime pendiente; no hubo HTTP/login/SQL/deploy.

## SHA-256

- `screen-registration-flow.spec.ts`: `E715C55E0CA4184B79CE39122D07513AF873BD3A7739CB13819AACBAAA33540E`
- `screen-registration-flow.ts`: `A8FBF2163C3F88495FE26A29E0A70AD2A15870B83378FF9DDEAAE87C67A4E582`
- `RagMarVirtualAccessPolicy.cs`: `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B`
- `RagMarVirtualScreenRegistrationController.cs`: `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D`
- `ScreenRegistrationRepository.cs`: `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6`
- `Spec010ScreenRegistrationContractTests.cs` staging: `74E5A874D9EB34DB8DA0C5A19AF062702C231E9DA7D8BE9520F2C73A6ACFA449`
- `0003-screen-registration-procedures-draft.sql`: `8D11AEEB1EAF43FE1FF9A552D73FB6BACF8A0835B6ACF1ACBC6B78BD4DD41C35`
- `screen-registration-v1.md`: `2A8B0E81B3E181C928504C53288624283E34624C2B8CD881C60A889D9B63C4EE`
