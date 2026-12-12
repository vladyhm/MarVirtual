# T001-STATIC — diagnóstico del gate Angular tras open/view

**Resultado:** causa exacta `NO DETERMINABLE` con la evidencia retenida; no se demostró un defecto local Angular. No se cambió código ni se ejecutaron endpoints, SQL, navegador o pruebas.

## Hechos disponibles

- `T001-DEV-application-20261210/attempt-receipt.json` registra una sola apertura HTTP 200 (`APPLICATION_REGISTRATION`, `OPEN`), `/application-registration/v1/view` HTTP 200 y cancelación HTTP 200 `CANCELLED_AND_DELETED`. No registra `/capture`.
- El script dejó `receipt.state = OPEN_SUCCEEDED` antes de esperar el panel y la pregunta; el `catch` guardó solo `errorStage=OPEN_SUCCEEDED` y `locator.waitFor: Timeout 20000ms exceeded`. No etiqueta cuál de los dos locators agotó el tiempo, ni guarda el body de `/view`, el valor de `isCurrent`, el `viewId`, la notice del flujo o un DOM screenshot en el fallo. El status 200 no alcanza para distinguir una respuesta utilizable de una no vigente/no parseable.

## Transición comprobada por código

1. `ApplicationRegistrationFlow.open(conversationId)` reinicia su estado, genera su propio nonce y llama `openView`; después pasa la respuesta por `applicationRegistrationSnapshot`. Si el request falla, el flujo queda sin snapshot; si la respuesta no cumple el modelo, `apply` devuelve null.
2. `AccessAdminPage.startApplicationRegistration()` muestra el panel únicamente después de comprobar que el snapshot tiene `viewId` y `isCurrent === true`; cualquier otro resultado establece un error y retorna antes de `applicationRegistrationActive.set(true)`. Esto explica el mecanismo por el que un HTTP 200 puede coexistir con un panel que no aparece.
3. El parser exige `version=1`, conversationId y viewId GUID, propiedades de estado/operación/revisión, booleanos `canConfirm/isCurrent/replayed`, mensaje y arreglo de errores. El controller local construye el snapshot con versión 1 y copia `row.IsCurrent`; la rama SQL estática de `OPEN_VIEW` crea una vista con `IsCurrent=1` si no encuentra una vigente.

## Dictamen y límite

El código presenta un gate de vista explícito y compatible con que el panel no se active si `viewId` falta, la respuesta no valida o `isCurrent` es falso. Sin embargo, el receipt no conserva los valores necesarios para afirmar cuál condición ocurrió. La rama estática de fuente crea una vista vigente para una solicitud nueva, por lo que tampoco demuestra una falla determinista de esa rama. La excepción observada pudo ser el locator del panel (gate no superado) o el locator de la pregunta (panel no localizado con el selector/texto esperado); el harness no diferenció ambas posibilidades.

No se aplicó corrección especulativa ni se reabrió el flujo. El impedimento exacto para cerrar el diagnóstico es la falta del snapshot de respuesta `/view` y de un checkpoint DOM por etapa. Haría falta autorización independiente para un nuevo intento runtime con captura allowlisted del estado del snapshot; esta tarea prohibió volver a abrir/cancelar o invocar browser/endpoints. Las rutas y estilos visuales quedan sin evidencia, T001 continúa `PARTIAL/BLOCKED`.

## Fuentes revisadas y SHA-256

- `access-admin-page.ts` `5FA651F27320437DC5E160FBDAA4AEAFEE963F39E4F3F0DB946144AA27BF6D4B`.
- `application-registration-flow.ts` `746295D814537D691541C356E50AFA8FD18BC312E17C12A52958AC4038FCA114`.
- `application-registration.models.ts` `5CE6E8D0879A8EED3406FCCD7D3014AA17C868D413F24CF82988EA979EE3F141`.
- `T001-DEV-application-20261210.mjs` `47BA583EE679722FA4C571CB6B5230B8C3F97FD1730DE54D3E8BD4E0ECFA58CF`.
- `attempt-receipt.json` `366214E8177454463CA76FAD12616B7279A6809DC3F371B72F1460104DA8BDCA`.
