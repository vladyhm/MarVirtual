# T017/T018 — conciliación de implementación local (2026-12-11)

**Resultado:** implementación local sustentada; no se encontró un gap offline concreto que justifique un cambio. Esto no acredita la API desplegada, la ejecución de los procedimientos en DEV ni el PASS de los criterios runtime.

## Criterios comparados

- **T017 / AC-010-04:** Angular usa el endpoint dedicado `application-selector/v1/search`; parsea opciones con GUID, nombre y código; muestra cada coincidencia por nombre+código y solo envía el GUID a `capture('APPLICATION', ...)` tras selección explícita. La prueba Angular existente usa dos coincidencias, confirma que no hay auto-selección y que `chat.sendMessage` no se llama. En el proveedor fuente, el endpoint requiere la policy Faro y vuelve a comprobar `RagMarVirtualAccessPolicy.Allows(User)`, valida forma de query y llama el método/repositorio dedicado. El repositorio ejecuta parametrizadamente `MARVIRTUAL.ScreenRegistration_SearchApplications`.
- **T018 / AC-010-05 y AC-010-08:** DTO de captura valida Application GUID, Code no vacío/máximo 80, Route no vacío/máximo 200, Title opcional/máximo 120 y SortOrder entero; rechaza campos/revisión inválidos. El controller deriva actor/contexto de claims y revalida la policy. El draft SQL valida estado/paso y aplicación activa al capturar Application; valida longitudes/contenido en Capture y vuelve a comprobar Application activa y Code único en Confirm. No se modificó ni ejecutó SQL.
- El registro existente reporta contrato API `51/51` PASS (incluidos Code vacío/espacios, prueba modelo/fuente) y Angular local `5/5` PASS para la integración T013. No se repitieron esas suites.

## Pendientes que siguen siendo runtime

AC-010-04 conserva `PARTIAL`: no se acreditó filtro activa/inactiva contra DB ni la ruta desplegada exacta; el caso de ambigüedad tuvo una guarda visual que detuvo parte del escenario. AC-010-05 conserva `PARTIAL`: Code vacío está bloqueado en UI y el valor vacío no se envió al endpoint, por lo que validación server-side de ese subcaso sigue `NOT_RUN`; persistencia/defaults y QA independiente también siguen sin acreditar. AC-010-08 permanece sin ejecución runtime de autorización efectiva/Aplicación inexistente o inactiva. El draft SQL es diseño local, no prueba de que el procedimiento esté instalado o funcional.

No se realizó build, suite, HTTP, login, SQL, fixture ni operación de negocio durante esta conciliación; no hubo cambio de código.

## Huellas de los artefactos revisados

SHA-256:

- `RagMarVirtualApplicationSelectorController.cs` (API fuente): `2FB7AEBD595753628599B94CE9CC6BAA781DFAA4F0ADF2B3BE255686ADFFA8F1`
- `ScreenRegistrationContracts.cs` (API fuente): `C82B4B38D9764955EC38FF89063B7CBD68C591CF782C1CD4CD1377C5A90042CB`
- `ScreenRegistrationRepository.cs` (API fuente): `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6`
- `RagMarVirtualScreenRegistrationController.cs` (API fuente): `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D`
- `application-selector-v1.md`: `DF21BFAA3CBF4404AF317F5901599A3B16DC19192B0E340BB9A4267914712D4D`
- `screen-registration-v1.md`: `2A8B0E81B3E181C928504C53288624283E34624C2B8CD881C60A889D9B63C4EE`
- `0003-screen-registration-procedures-draft.sql`: `8D11AEEB1EAF43FE1FF9A552D73FB6BACF8A0835B6ACF1ACBC6B78BD4DD41C35`
- `access-admin-page.ts`: `8D7F7A76B3E2093A0EACB392705380A2AC6569BC167CA2DB962DC047BA0934ED`
- `screen-registration-api.service.ts`: `B82C24D024571B5E44CDD812A9448F1EB348A86F56D888BEA9E6B236EB3300A8`
- `screen-registration-page.spec.ts`: `23DD1FF21DD4078126D2E460BFCD42FE774CA1A38850FB14534FAEF4CF198712`
- `Spec010ScreenRegistrationContractTests.cs` staging: `C40607476D0251F0CA5996EBCF4755AEE532D3C8118191B2CA303CCE4C11E7E8`

Las cuatro rutas API están fuera del workspace MarVirtualPlatform, en `D:\Proyectos\API_dev`; se leyeron para esta comparación local. Los hashes identifican archivos fuente, no una imagen desplegada.
