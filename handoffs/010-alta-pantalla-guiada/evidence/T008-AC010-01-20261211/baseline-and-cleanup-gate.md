# SPEC010 T008 / AC-010-01 — baseline y gate previo a Confirm

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Responsable/HMS:** Developer · `IN_PROGRESS / PRE_CONFIRM_GATE`  
**Alcance:** preflight SQL fresco, una lectura de candidata/baseline y revisión local del cleanup exacto. No se abrió la UI, no se llamó API y no se ejecutó Confirm ni escritura de negocio.

## Preflight

Vía SQL rutinaria aprobada por el túnel existente, principal `marvirtual_dev`, base `MarVirtualDb_Dev`. Resultado comunicado del preflight estándar: `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`. No se expuso secreto.

## Candidata y baseline read-only

La consulta eligió la Aplicación activa HINEBA, dentro del alcance de la cuenta autorizada. Su identificador se conserva en la sesión de trabajo y se omite aquí salvo formato saneado (`1F617ABD-…-000D3AFBE155`). La Aplicación no fue modificada.

La lectura inicial generó un `CreationRequestId` sentinel que **no** es el de la corrida de UI: el cliente crea el requestId real con `crypto.randomUUID()` al iniciar Open. Ese sentinel no se usará para correlacionar ni afirmar baseline de la operación. `Code` (`QA010_<GUID>`) y `Route` (`/__qa/spec010/<GUID>`) sí son los valores propios reservados para la corrida y se consultaron sin colisiones. Tras Open, antes de Confirm, se consultará de nuevo el baseline con el `CreationRequestId` y demás IDs reales observados en el request/response y se exigirá una sola operación `PENDING` exacta, cero Screen por Code/Route propios y cero RoleScreens. Si esa correlación no es inequívoca, se cancelará el flujo por UI y no se confirmará.

El resultado read-only de la consulta inicial fue:

- Screen con la pareja de `ApplicationId` y `Code` propios, o con `Route` propia: `0` filas.
- Operación con el `CreationRequestId` propio: `0` filas.
- RoleScreens asociado a cualquier Screen que coincida con el código propio: `0` filas.
- Permiso efectivo del principal para borrar exactamente una operación y una Screen: `HAS_PERMS_BY_NAME` devolvió `1` para ambos objetos.
- Las únicas FK que referencian `security.Screens` son `MARVIRTUAL.ScreenRegistrationOperations.ResultScreenId` y `security.RoleScreens.ScreenId`.

El nuevo identificador `ScreenId` aún no existe. El flujo Confirm del procedimiento T006 inserta la Screen y la asocia a la operación por `ResultScreenId`; no crea asignaciones RoleScreens. La combinación de código/ruta GUID no tenía colisiones y la revisión de relaciones muestra que la operación y RoleScreens son las dos referencias que deben protegerse al borrar.

## Cleanup exacto propuesto, solo después de Confirm y de verificar la respuesta

El cleanup no se ha ejecutado. Si Confirm devuelve resultado inequívoco, el ejecutor conservará únicamente los identificadores propios: `CreationRequestId`, `OperationId`, `ConversationId`, `ViewId`, `ResultScreenId`, además de la Application, Code y Route elegidos. Antes del cleanup verificará que exista exactamente una fila `COMMITTED` cuya operación/request/conversación/vista/Screen coincidan con esos valores y que la Screen coincida exactamente en `Id`, `ApplicationId`, `Code` y `Route`. Cualquier falta, duplicado o divergencia detiene el cleanup.

Script transaccional propuesto (parámetros reemplazados en memoria por los identificadores efectivamente devueltos; no ejecutado):

```sql
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRY
    BEGIN TRANSACTION;

    -- Declarar @OperationId, @CreationRequestId, @ConversationId, @ViewId,
    -- @ApplicationId, @ScreenId, @Code y @Route con los valores propios.
    IF (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations
        WHERE OperationId=@OperationId AND CreationRequestId=@CreationRequestId
          AND ConversationId=@ConversationId AND ViewId=@ViewId
          AND TargetApplicationId=@ApplicationId AND ResultScreenId=@ScreenId
          AND Code=@Code AND Route=@Route AND Status='COMMITTED') <> 1
        THROW 51910, 'Cleanup guard: operation correlation mismatch.', 1;

    IF (SELECT COUNT_BIG(*) FROM security.Screens
        WHERE Id=@ScreenId AND ApplicationId=@ApplicationId
          AND Code=@Code AND Route=@Route) <> 1
        THROW 51911, 'Cleanup guard: screen correlation mismatch.', 1;

    IF EXISTS (SELECT 1 FROM security.RoleScreens WHERE ScreenId=@ScreenId)
        THROW 51912, 'Cleanup guard: screen has RoleScreens reference.', 1;

    DELETE FROM MARVIRTUAL.ScreenRegistrationOperations
    WHERE OperationId=@OperationId AND CreationRequestId=@CreationRequestId
      AND ConversationId=@ConversationId AND ViewId=@ViewId
      AND TargetApplicationId=@ApplicationId AND ResultScreenId=@ScreenId
      AND Code=@Code AND Route=@Route AND Status='COMMITTED';
    IF @@ROWCOUNT <> 1 THROW 51913, 'Cleanup guard: expected one operation.', 1;

    DELETE FROM security.Screens
    WHERE Id=@ScreenId AND ApplicationId=@ApplicationId
      AND Code=@Code AND Route=@Route
      AND NOT EXISTS (SELECT 1 FROM security.RoleScreens WHERE ScreenId=@ScreenId);
    IF @@ROWCOUNT <> 1 THROW 51914, 'Cleanup guard: expected one screen.', 1;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

-- Separately verify exact absence: operation by OperationId/CreationRequestId = 0,
-- Screen by Id/ApplicationId/Code/Route = 0, RoleScreens by ScreenId = 0.
```

El orden `operación → Screen` satisface la FK `ResultScreenId`; la guarda impide borrar una Screen con relación de acceso. Se espera una fila afectada en cada DELETE y cero filas para los tres predicados propios tras el commit. Este cleanup es solo para la operación/Screen sintéticas de esta corrida, no para limpiar por prefijo ni tocar datos preexistentes. Los permisos observados y el análisis de FK hacen viable el plan; el resultado solo puede confirmarse al ejecutar las guardas sobre los IDs realmente devueltos.

## Artefactos y límite actual

- `baseline.sql` SHA-256: `01291729C79C78C887F704FA61653CABCFEA7C73225E6553D7D83DB57F9F3CC8`.
- `baseline.mjs` SHA-256: `D9229720CFE43324D288832319340377E76F7D561E7C18FE7A7FA174E48696BD`.
- Consulta terminada: `sqlcmd` exit `0`; identidad del preflight ya confirmada. Esta consulta no contiene DDL, DML ni llamadas a SP.

**Revisión de Coordinator:** el cleanup exacto se revisó y autorizó para el fixture propio. Confirm quedaba condicionado al baseline dinámico con IDs reales y sus guards; ese gate no pudo ejecutarse porque runLocalQaCase no navegó al formulario.

## Intentos de E2E y bloqueo de UI

Se intentó `runLocalQaCase` por la vía autorizada. El primer intento terminó antes del callback con `QA_CASE_SETUP_FAILED`; su resultado se conservó en `setup-failure-01.json`. Coordinator permitió una repetición única cambiando solo el registro del resultado saneado. La segunda también terminó antes del callback: etapa `open-form`, `NAVIGATION_FAILED`, `loginStatus=null`, autenticación `NOT_VERIFIED` y `browserClosed=true`; resultado en `result.json`. Por ello no hubo login, Open, selector, Capture, Confirm, requests de negocio, ni SQL posterior. No se generaron ni quedaron operaciones de negocio. No se harán más intentos en este despacho.

El baseline de Screen/RoleScreens/candidato y los permisos de cleanup sigue siendo solo el gate read-only; el baseline del CreationRequestId sentinel no es el correlador de runtime. Sin Open no hay IDs runtime ni gate dinámico PENDING y no procede Confirm. AC-010-01 queda `BLOCKED_UI_NAVIGATION`; el próximo paso requiere que la UI localhost sea navegable por el ejecutor aprobado, sin repetir dentro de este despacho. Las dos fallas y el estado de bloqueo no son PASS.

## Diagnóstico local acotado de navegación

Inspección estática: `DEV_LOGIN_URL` del runner apunta a `http://localhost:4200/login`; Angular Development usa `/api`, y `package.json` define `npm start` como `ng serve`. El runner convierte cualquier error de `page.goto` que no sea timeout en el genérico `NAVIGATION_FAILED`, así que el código no discrimina conexión rechazada, fallo DNS u otras causas. Sin navegador/HTTP/SQL, la inspección local de listeners no encontró proceso escuchando en el puerto 4200 y `Get-Process node` no mostró proceso Node. Esto es consistente con que el servidor Angular no estaba activo en este entorno, pero no prueba la causa exacta del error de Playwright. No se inició proceso, navegador ni nueva petición.

## Reanudación con UI disponible y límite de correlación

Después se inició el servidor existente con `npm start --prefix ...\MarVirtualWeb`; `ng serve` compiló Development y reportó `http://localhost:4200/`. GET anónimo de `/login` y `/administracion-accesos` devolvió 200. En el mismo método `runLocalQaCase`, A-CHAT autenticó (login 200, historial permitido) y el click UI de alta disparó `/screen-registration/v1/open`, que devolvió HTTP 200.

El escenario detuvo el callback con `OPEN_NOT_VERIFIABLE_200`: un comparador local case-sensitive no reconoció la ruta porque el prefijo contiene `RAG-MarVirtual`; no guardó el request ni parseó el body de respuesta. Por tanto, no se conservaron `CreationRequestId`, `OperationId`, `ConversationId` ni `ViewId`. No hubo búsqueda/selección de Aplicación, Capture, Review, Confirm ni inserción Screen. `runLocalQaCase` cerró Chromium e hizo el cleanup rutinario de sesión/contexto; ese cleanup no elimina la operación durable Open. El resultado se limita a A-CHAT login/historial y HTTP 200 de Open.

No se ejecutó query SQL para encontrar la operación, ya que sin IDs sería una búsqueda no correlacionada y el gate exige no ampliar el alcance. No se reintentará Open. El estado de la operación creada queda `UNKNOWN / POSSIBLY_PENDING`, no limpiado y no aprobatorio; no se ejecutará otra operación de negocio hasta resolverlo por una vía exacta autorizada. El servidor Angular queda activo para continuidad.

**Corrección de estado:** el renglón anterior `BLOCKED_UI_NAVIGATION` describía las dos fallas de setup anteriores al reinicio y queda supersedido por esta reanudación. El estado vigente es `BLOCKED_UNCORRELATED_OPEN`: se confirmó Open 200, pero faltan los IDs para verificar STATUS/cancelación y cleanup exactos.
