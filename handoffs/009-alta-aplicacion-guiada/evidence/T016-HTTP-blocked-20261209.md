# T016-HTTP — bloqueo antes de crear fixture

**Estado:** `BLOCKED / NOT_RUN` para HTTP/Application y estado cliente. SQL/SP T016 permanece `PASS` según `T016-DEV-application-expiry-20261209.md`.

## Resultado

- Revisé rutas/contrato: el controller mapea Capture con `State=EXPIRED` y Confirm con `State=EXPIRED` a HTTP `409 FLOW_EXPIRED`; el estado cliente puede recuperar el `snapshot` del body en `ApplicationRegistrationFlow.capture/confirm`.
- Para no repetir `POST /guided-conversation/v1/open` de T033, el setup contemplado era una fixture Application sintética con hora inyectada vía SQL/SP, luego `application-registration/view`, Capture y Confirm. Cancel/reset habría sido SQL/SP sobre esa fixture exacta.
- Antes del setup, un chequeo sin endpoints de negocio con el runner oficial A-CHAT devolvió `T016_ANGULAR_SERVICE_READY=unavailable`, exit `3`; el helper capturó la excepción sin exponer etapa/código. No se puede distinguir si falló autenticación/ruta o si el componente/servicio Angular no estuvo accesible.
- No se creó fixture ni se ejecutó `/view`, `/capture`, `/confirm`, `/guided-conversation/open` o `/cancel`. Por tanto no hay status HTTP, estado cliente ni cleanup de fixture que reportar; tampoco se afirma un fallo de la API. La tarea se detuvo antes de la puerta de setup, conforme a la instrucción.

## Evidencia

- Chequeo focal: `T016-http-angular-capability-20261209.mjs`, SHA-256 `7722882AA19DDF0696CB9A31774EE989A01877611F5BD1B1C0D247539BC83057`.
- Salida saneada del único intento corregido: `T016_ANGULAR_SERVICE_READY=unavailable`, exit code `3`.
- No hay fixture/receipt de negocio porque no se hizo setup. No se registran credenciales, tokens, GUIDs ni contenido personal.

## Habilitador

Una vía QA focal observable que permita, en la sesión A-CHAT existente, recuperar los booleans de capacidad Angular y luego ejecutar solo View/Capture/Confirm permitidos sin abrir otra conversación. No modificar runner ni repetir probes automáticamente. Una vez habilitada, el setup/reset SQL tendría que usarse solo para el fixture sintético de este caso.

Sin SQL/API de negocio, fixture, Guardar UI, Open/Cancel de T033, carrera T025, smoke, QA Tester, despliegue, commit o push.
