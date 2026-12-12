# T019 / AC-010-05 — Code81 y STATUS (attempt-04)

Fecha: 2026-12-11 · America/Mexico_City

## Resultado

- Preflight SQL oficial: PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0).
- Baseline: PASS; HINEBA activa única y sin coincidencias previas para el fixture sintético; permisos exactos de cleanup disponibles.
- Sesión: A-CHAT autenticada, `HISTORY_ALLOWED`, ruta `/administracion-accesos`; identidad de imagen no observada.
- Open, búsqueda y selección: HTTP 200; operación correlacionada. No se invocó `/chat`.
- Captura de Code de 81 caracteres: HTTP 400 `FIELD_TOO_LONG`, `field=code`, mensaje «El código no puede exceder 80 caracteres.»; conserva el paso CODE y la Aplicación seleccionada. El campo se puede corregir a 80 caracteres.
- STATUS tras el error: HTTP 200; respuesta parseada por Angular como PENDING, `revision=2`, `currentStep=CODE`, `canConfirm=false`, `targetApplicationId` presente y sin Code capturado. Esto verifica el cambio de proyección del SP y la conservación del estado.
- Se intentó Cancel una sola vez; el endpoint respondió HTTP 400 y no hubo respuesta terminal correlacionada. Postcheck SQL no ejecutado. El estado de cleanup queda sin verificar y no se reintentó Cancel.
- No hubo Confirm/Guardar, alta persistida ni request `/chat`.

## Correlación y límites

El recibo conserva los prefijos/sufijos saneados de CreationRequestId, OperationId, ConversationId y ViewId. El helper aislado escribió los correladores completos a `tmpdir()` durante la ejecución; ese directorio temporal del proceso no es visible desde esta consola después de terminar. No se hizo búsqueda amplia ni consulta de recuperación. Por ello no se afirma que la operación temporal haya quedado cancelada ni que su historial se haya limpiado.

El intento confirma el rechazo accionable de Code81 y el STATUS completo en el runtime DEV observado; no atribuye esos resultados a un digest de imagen específico. Los manifests de Preparar y Enviar para el paquete de esta validación difieren y Estado únicamente confirmó Swagger disponible.

## Artefactos

- Helper: `run-code81-status-diagnostic.mjs`, SHA-256 `6AB3D65666A7B6A4C401C18A7BA5BC78F7A1049533838313FD1D1593A349E978`.
- Recibo saneado: `result.json`, SHA-256 `834237CEFB2F2FBB7F75C977E5669F38FF60FF7118F645F645F978CA10ECFAB7`.
- Paquete publicado por el runbook: SHA-256 `7AF8B41186C73703A4E6AEE49254C0AEDFF8032E8B08F825527C36760F29B9EF`.
- Preparar manifest list: `sha256:213578a7eca52065761f5bca7c9a3028feaa824b825d8eae4b616882eebb50b9`.
- Enviar manifest list: `sha256:6e4df44dcd69d907161363d51ba7c7a29f687aeb43df9085d0f0d557fb2016c5`.
- `Estado`: exit de consulta no recuperable en el wrapper; salida observada «Mantarraya DEV: Swagger responde en la Mac».

### Recuperación exacta posterior — attempt-04

El preflight SQL fresco pasó. La lectura limitada a los cuatro fragmentos simultáneos y los filtros HINEBA/ventana no alcanzó a producir resultado: el helper dejó `read=NOT_RUN`, conteo/estado ausentes y `outcome=READ_OR_RECOVERY_FAILED`. El helper no preservó el error técnico interno, así que no se atribuye causa. No se envió Cancel ni se ejecutó postcheck en esta recuperación; el Cancel previo HTTP400 permanece como único intento. El estado/cleanup sigue sin verificar y no se amplió la búsqueda.

Helper de recuperación `recover-exact.mjs`, SHA-256 `F90A6E1A1E4374F5ECCDF9EF3C2736C0A416E26D35DA5417DB99DF21ED96FE34`; `node --check` PASS. La salida saneada del intento de recuperación no se conservó como archivo; consola: preflight PASS, read NOT_RUN, candidates NONE, Cancel NOT_RUN, postcheck NOT_RUN, `READ_OR_RECOVERY_FAILED`.

Corrección de recuperación attempt-04 tras revisión del Coordinator: el primer intento acotado de lectura no llegó a completarse porque una CTE se referenciaba en dos sentencias SQL; en SQL Server su alcance termina al finalizar la primera sentencia. Se duplicó la misma CTE para cada SELECT, sin alterar filtros, cuatro fragmentos ni ventana. `node --check` PASS. Único reintento: preflight PASS; exactamente una fila candidata PENDING, ResultScreenId ausente. Cancel por `ScreenRegistrationApiService.cancel` con A-CHAT: request observada, respuesta CANCELLED, OperationId coincidente y ResultScreenId null. Postcheck exacto `POSTCHECK|1|1|0|0|0|0`: una operación CANCELLED, cero Screen por ResultScreenId, cero RoleScreens, cero conversación/mensajes. Cleanup verificado PASS; no se abrió otro flujo. Recibo saneado `attempt-04/recovery-result.json`.
