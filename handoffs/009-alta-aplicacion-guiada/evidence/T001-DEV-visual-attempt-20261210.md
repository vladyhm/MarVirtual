# T001 Development — intento visual de Application

**Estado:** `PARTIAL/BLOCKED` para evidencia visual. La conversación sintética se abrió y canceló; el panel guiado no llegó a mostrarse y no hubo captura de Nombre ni screenshots.  
**Fecha/zona:** 2026-12-10 · America/Mexico_City.  
**Alcance:** una sesión A-CHAT autenticada, UI protegida `/administracion-accesos`, un `open` Application, sin Confirm/Guardar; cleanup autorizado por Cancel. Sin smoke, QA Tester, despliegue, commit ni push.

## Preparación y ejecución

- Preflight oficial: `node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' preflight` → `FORM_HTTP=200 FORM_VISIBLE=true`.
- El runner autenticó A-CHAT con HTTP 200. La primera lectura de ruta reportó `PROTECTED_ROUTE_NOT_REACHED`; se esperó `app-access-admin-page` dentro de la sesión antes de iniciar. Después, `/administracion-accesos` estuvo disponible, sin conversación seleccionada, flujo guiado inactivo y campo de pregunta vacío.
- Los tres receipts T001 anteriores registran dos `open` HTTP 503 sin `conversationId` y un intento que no llegó a negocio. El `creationRequestId` elegido fue nuevo y distinto de los IDs de esos receipts; se registró en el receipt propio antes del único envío. El fixture previo se consideró limpio conforme a esos resultados y al T033 recién cancelado; no se hizo lectura SQL.
- Harness real reutilizado y adaptado: `T001-DEV-application-20261210.mjs`; la UI pulsó «Dar de alta una aplicación». Se permitió solo el set adicional POST open/view/capture/cancel. No se usó mock ni se invocó capture manualmente.
- `/guided-conversation/v1/open`: HTTP 200, `APPLICATION_REGISTRATION`, estado `OPEN`, ID presente; el request usó el `creationRequestId` del receipt. `/application-registration/v1/view`: HTTP 200. Después de View, el locator del panel guiado no llegó a estado visible dentro del límite de 20 s (`locator.waitFor: Timeout 20000ms exceeded`). No se observó `/application-registration/v1/capture`; no se alcanzó el estado Nombre aceptado/Código pendiente. No hubo PNG ni computed styles.
- Se canceló inmediatamente el ID devuelto mediante el servicio ApplicationRegistrationApiService, sin reintento: `/guided-conversation/v1/cancel` HTTP 200, `CANCELLED_AND_DELETED`. La conversación temporal quedó borrada según el contrato. Como el panel nunca se activó, no fue posible verificar restauración UI ni el botón visual «Cancelar»; el contexto cliente quedó sin verificación al cerrarse la sesión del runner.
- Se detuvo T001 tras ese único intento; no se repitieron apertura ni Guardar. Resultado no equivale a integración visual PASS. La evidencia pendiente exacta sigue siendo el estado de captura activo, las capturas reales 1440×900 y 390×844, estilos computados y comparación con las referencias SPEC008.

## Evidencia y hashes

- Receipt saneado con IDs de idempotencia, ruta/status, precondiciones, request summary y cleanup: `T001-DEV-application-20261210/attempt-receipt.json`. No contiene token, credenciales ni cuerpo crudo de respuestas.
- Comando: `node 'D:\Proyectos\MarVirtualPlatform\handoffs\009-alta-aplicacion-guiada\evidence\T001-DEV-application-20261210.mjs'`.
- SHA-256 `T001-DEV-application-20261210.mjs`: `47BA583EE679722FA4C571CB6B5230B8C3F97FD1730DE54D3E8BD4E0ECFA58CF`.
- SHA-256 `attempt-receipt.json`: `366214E8177454463CA76FAD12616B7279A6809DC3F371B72F1460104DA8BDCA`.
- SHA-256 fuente observada: `access-admin-page.ts` `5FA651F27320437DC5E160FBDAA4AEAFEE963F39E4F3F0DB946144AA27BF6D4B`; `application-registration-api.service.ts` `EE0146FCEAE5B10E6B66F2A67258B1C0124D9EEEAC4F96F64DBA3427087F517F`; `application-registration-flow.ts` `746295D814537D691541C356E50AFA8FD18BC312E17C12A52958AC4038FCA114`; `local-executor.mjs` `CAC8E9412986A650AEBE301174034A4DAE77CC52AB7269B88D33FDD4604C0C3E`.
- Screenshots/computed styles: no generados porque la condición del panel no se cumplió.
