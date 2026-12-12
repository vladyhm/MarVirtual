# T022 — diagnóstico estático del retorno tras Cancel en REVIEW

Fecha: 2026-12-11 · America/Mexico_City. Revisión local sin editar código, navegador, requests, SQL ni pruebas.

## Hechos y flujo de código

- El recibo `result.json` registra Cancel HTTP 200, cuerpo con `status=CANCELLED` y OperationId coincidente. La captura posterior muestra todavía «Capturando pantallas» y Cancel; el mensaje previo no está visible (`markerAfter=0`). El postcheck SQL quedó `NOT_RUN` por `POSTCHECK_FAILED`; no se afirma el cleanup persistido.
- `AccessAdminPage.cancelScreenRegistration()` solo llega a `finishScreenRegistration(false, ...)` para un resultado terminal. Sale temprano si `pageActive` es falso, si el resultado es null o si es `BLOCKED` (`MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts:653-665`).
- El camino de cierre restaura `registrationReturnMessages` y conversaciones, fija `screenRegistrationActive=false`, limpia el contexto del panel y resetea el flujo (`access-admin-page.ts:667-693`, `1155-1165`). El template muestra la tarjeta y botón mientras `screenRegistrationActive()` siga true (`access-admin-page.html:191-198`).
- `ScreenRegistrationFlow.cancel()` convierte una excepción de servicio en `BLOCKED` y conserva abierto el contexto (`screen-registration-flow.ts:128-143`). El servicio convierte cualquier respuesta de `/cancel` en `ScreenRegistrationSnapshot`; el parser exige versión, GUIDs, revisión, estado/paso, campos nullable, `canConfirm` y `message` (`screen-registration-api.service.ts:52-73`; `screen-registration.models.ts:35-52`).

## Conclusión

Está comprobado el desacuerdo entre el resultado HTTP observado y la vista que permaneció activa. El resultado externo `200/CANCELLED` por sí solo no demuestra que Angular aceptara el snapshot contractual ni que el handler recibiera `CANCELLED`. Un rechazo de parseo/transporte que produzca `BLOCKED` es una explicación compatible con el código, pero no está probado: el recibo no conservó cuerpo completo saneado, código de parseo, enum de retorno ni `pageActive`. La imagen de la ventana abierta vuelve poco probable una navegación/destrucción de página, pero no identifica la rama exacta. No se atribuye a una imagen API o bundle Angular específico.

## Cambio mínimo propuesto

No aplicar un cambio funcional a ciegas: el handler ya cierra y restaura cuando recibe estado terminal. Para identificar la rama, una futura prueba autorizada debería registrar solo campos allowlisted en el límite existente: `cancelHttpStatus`, `cancelResponseParsed`, `cancelResultEnum`, `pageActive`, `screenRegistrationActive` inmediatamente después del handler y estado del transcript. No registrar cuerpos, credenciales ni GUID completos. Si el parser rechaza el 200, alinear el DTO/respuesta contractual; si el handler recibe `CANCELLED` pero no cierra, corregir únicamente la transición que omite `finishScreenRegistration`. La lectura SQL fallida permanece sin repetir.

Artefactos base: `result.json` SHA-256 `437F99C93283289505A2A28624CAF0A5511AA3AAF4ADF5202A41C597443AA53C`; captura posterior `after-cancel-chat-1440x900.png` SHA-256 `101723E808D87A644CE762AD39FB7E187A0781968BA67B009B9046F56B0483BC`.
