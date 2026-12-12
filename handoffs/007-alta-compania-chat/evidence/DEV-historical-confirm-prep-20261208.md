# Preparación AC19: confirmación histórica y otra conversación

Fecha: 2026-12-08, America/Mexico_City. Hora exacta del handoff en `DEV-historical-confirm-prep-20261208/receipt.json`. Responsable: Developer `developer_spec007_fixture`. Preparación sin ejecución SQL/API/Browser en DEV.

## Entrega

Helper nuevo separado: `specs/007-alta-compania-chat/tests/Invoke-Spec007HistoricalConfirmProbe.ps1`, SHA-256 `EC0E6ACA760B12F12D2F993B702AEE96ADB61E9A34F83717CF95BCDEB5F9E903`. Deriva del helper ya probado; `Invoke-Spec007OwnedActionProbe.ps1` conserva intacto su SHA `2E84BAF37DE3A0B085B47D4784F21DC5F3FB5FBDED32407FA067F4FB987A4A09`.

Parser sin errores y SyntheticSelfTest PASS en PowerShell 5.1.26100.9818 (resultado previo, tool chunk `d964da`), sin SECRET/SQL/API. El selftest comprueba estados históricos admitidos, rechazo de vista vigente/COMMITTED/revisión distinta, timestamps sin cambios, códigos 409/404, forma genérica del error y rechazo de propiedades de respuesta que filtren datos. Fuente/copia recuperable y recibo en la carpeta de este handoff.

## Fuente del expected

SQL real `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, candidata F906:

- OPEN_VIEW marca las vistas anteriores IsCurrent=0 y convierte sus operaciones pendientes en EXPIRED. Por eso EXPIRED es un estado esperado después de recargar/abrir historial; no se inventa CANCELLED.
- CONFIRM devuelve primero el resultado durable si COMMITTED. Para una operación sin commit, comprueba IsCurrent=0 y lanza 51706 antes de validar State=READY/revisión/TTL: la vista histórica se rechaza como VIEW_EXPIRED.
- La resolución de vista filtra simultáneamente ViewId, ConversationId, actor y aplicación. Otra ConversationId con los mismos IDs no resuelve y lanza 51704 antes de revisar vigencia.

El controlador `RagMarVirtualCompanyRegistration.cs` mapea 51706 a 409 VIEW_EXPIRED y 51704 a 404 OPERATION_NOT_FOUND. El contrato `specs/007-alta-compania-chat/contracts/company-registration-v1.md` acredita esos estados y el error genérico que no revela existencia ajena.

## Guardas del helper

Exige la vista original `0ff8bb14-018c-4a2c-a756-7d15f0dfc53e`, operación `e03f6e71-7cd5-44e6-88ac-6696ca38c85f`, revisión 2, actor/conversación propios y tracking en el manifiesto fijo del RunId `3963e288-3a36-4d54-af3a-fc176879ec39`. No admite otra operación por argumentos.

La vista debe estar no vigente y la operación no COMMITTED, con State READY/CAPTURING/CANCELLED/EXPIRED, Code exactamente `S007_3963e2883a364d54af3afc176879ec39_HIST` y Name sintético esperado terminado en `History`; sin CompanyId ni resultado durable. Debe haber cero compañías HIST. La candidata original NEW debe seguir existiendo una sola vez, con Candidate.Id acreditado por Verify1, vinculada a una operación COMMITTED propia incluida en el manifiesto y sin CompanyApplications.

Conserva lector selectivo A-CHAT/DB autorizado, destino/principal/SET7, guardas de metadata, login normal en memoria y logout en finally. No emite cuerpos/tokens/username/GUID privados. Verifica huellas de las ocho tablas de acceso declaradas por el helper anterior y del catálogo; excluye efectos operativos normales de sesión. Comprueba también State, Revision, datos, IsCurrent y timestamps de la operación.

Secuencia preparada:

1. CONFIRM con la propuesta histórica: exige 409 VIEW_EXPIRED.
2. Verifica inmediatamente operación, candidata, HIST y huellas sin cambios.
3. Genera un GUID de conversación de control y comprueba por COUNT que no existe. Envía los mismos ViewId/OperationId/revisión con ese GUID: exige 404 OPERATION_NOT_FOUND y únicamente el copy genérico acreditado, sin snapshot ni campos adicionales.
4. Comprueba que ese GUID continúa inexistente, todas las invariantes finales y logout.

**No crea conversaciones, no llama BEGIN ni Chat_SaveConversationTurn y no provoca poda de historial.** El error esperado debe ser la denegación real del servidor; una diferencia se registra FAIL, sin reparación ni cleanup implícito.

## Uso tras revisión y GO exclusivo

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007HistoricalConfirmProbe.ps1 -Mode HistoricalConfirm -ConversationId <CONVERSACION_PROPIA> -ViewId 0ff8bb14-018c-4a2c-a756-7d15f0dfc53e -OperationId e03f6e71-7cd5-44e6-88ac-6696ca38c85f -Revision 2 -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/api-historical-confirm.json
```

La ejecución pertenece a Tester, después de su revisión y del GO de Coordinator, sin clicks UI ni operaciones paralelas. Este documento no afirma que los probes se hayan ejecutado o pasado en DEV.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar helper y aceptar exclusividad | Tester | Fuente/SHA/selftest entregados | Revisar y esperar GO de Coordinator |
| Ejecutar AC19 focal | Tester | Solo tras GO exclusivo | Registrar 409 histórico/404 otra conversación e invariantes |
| Conservar resultado y Reset007 | Coordinator / ejecutor asignado | Tras prueba y lectura de compañía pendientes | Mantener evidencia y limpiar únicamente por manifiesto propio |
