# Preparación ForeignConfirm sobre propuesta HIST propia

Fecha: 2026-12-08, America/Mexico_City; hora del recibo en `DEV-foreign-confirm-prep-20261208/receipt.json`. Developer `developer_spec007_fixture`. Solo preparación: sin lectura SECRET, SQL o API DEV en este turno.

Fuente nueva `specs/007-alta-compania-chat/tests/Invoke-Spec007ForeignConfirmProbe.ps1`, SHA `B0A323D4ED1D87BAE89DAFB88AFE26A9CBF66A06D685E701904C8BA4C3767C5F`. Conserva sin cambios HistoricalConfirm SHA `EC0E6ACA760B12F12D2F993B702AEE96ADB61E9A34F83717CF95BCDEB5F9E903`.

Parser: cero errores. SyntheticSelfTest PASS en PowerShell 5.1.26100.9818 (tool chunk `0ab756`), sin SECRET/SQL/API. Incluye selección del encabezado exacto SIN ACCEOS, estados/revisión históricos, comparación de snapshots/timestamps, respuestas 403/401 y ruta de salida acotada.

El propietario sigue siendo A-CHAT del manifiesto: el lector consume solo su userName, resuelve su ID en memoria y comprueba CHAT/actor/app. El solicitante se obtiene exclusivamente de `# Usuario SIN ACCEOS portal FARO (QA)`, con esa ortografía, y sus tres campos autorizados. Se exige identidad distinta del propietario. No se crean usuarios ni se modifican roles o permisos.

Antes de enviar requiere manifiesto LOADED del Run3963e288, HIST op `e03f6e71-7cd5-44e6-88ac-6696ca38c85f`, view `0ff8bb14-018c-4a2c-a756-7d15f0dfc53e`, revisión 2 y vista anterior no vigente con valores HIST exactos. La candidata original sigue siendo una sola compañía, ligada al ID real acreditado por Verify1 y operación COMMITTED propia; HIST permanece ausente. Mantiene guardas de destino/principal/SET7/metadata, ocho huellas de acceso, catálogo, asignaciones, manifiesto y operación sin cambios.

Secuencia preparada para Tester:

1. Login normal A-SIN-CHAT: HTTP200, token/refresh en memoria y userId/applicationCode coincidentes con la identidad resuelta mediante SQL. No se publica la respuesta.
2. GET `/api/Auth/my-screens`: HTTP200, IDs coincidentes y array screens vacío. Ruta/forma acreditadas por AuthController.
3. CONFIRM con Bearer A-SIN-CHAT y los mismos IDs/revisión de HIST: HTTP403. Se comprueban inmediatamente las invariantes.
4. Mismo CONFIRM sin Bearer ni cookies: HTTP401. Se vuelven a comprobar invariantes.
5. Logout normal en finally para la sesión obtenida. No cambia la sesión del navegador ni crea conversaciones.

La prueba cubre solicitante autenticado sin acceso CHAT y ausencia de sesión. No afirma haber probado otro actor con CHAT ni concede permisos para construirlo. Cuerpos, tokens, mails/username y GUID privados nunca aparecen en la salida, argumentos o logs.

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007ForeignConfirmProbe.ps1 -Mode ForeignConfirm -ConversationId <PROPIA_DEL_MANIFIESTO> -ViewId 0ff8bb14-018c-4a2c-a756-7d15f0dfc53e -OperationId e03f6e71-7cd5-44e6-88ac-6696ca38c85f -Revision 2 -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/api-foreign-confirm.json
```

Solo tras revisión y GO exclusivo de Coordinator, con UI quieta. No se ejecutó este comando en DEV durante la preparación.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar fuente | Tester | Helper/SHA/selftest entregados | Revisar identidad solicitante, my-screens y no mutación |
| Ejecutar 403/401 | Tester | Requiere GO exclusivo de Coordinator | Registrar resultado propio y logout |
| Preparar carrera AC17 | Developer | GO de implementación, solo aislado hasta ejecución autorizada | Mantener separado del manifiesto vivo y sin cambios de autorización |
