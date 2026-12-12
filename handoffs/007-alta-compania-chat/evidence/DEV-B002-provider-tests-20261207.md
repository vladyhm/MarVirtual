# Developer — T005/T008/T023 sobre proveedor real aislado

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Nivel:** L3. **Asignación:** Coordinator en Tribu07, ampliada desde fixture para tomar propiedad de pruebas proveedor. Backend conservó SQL/repository/DTO/controller; este ejecutor cambió solamente el proyecto de pruebas y coordinó los defectos encontrados. **Resultado:** proveedor SQL y contrato HTTP comprobados en LocalDB/loopback propios; no es QA independiente de Tester ni migración DEV.

## Fuentes y entorno

- Se conservó `../API_dev/Mantarraya.Auth.Api.Tests/Spec007CompanyRegistrationTests.cs` como scaffold y registro de las sondas históricas. No se reemplazó su preparación por una máquina de estados fake.
- Se añadió `../API_dev/Mantarraya.Auth.Api.Tests/Spec007FinalProviderTests.cs` y entradas opt-in en su `Program.cs`. Snapshot previo de Program: `DEV-provider-draft-tests/Program-before-spec007.cs.snapshot`.
- Cada ejecución SQL usa una base nueva exacta `FaroSpec007_<GUID>`, instancia fija `(localdb)\MSSQLLocalDB`, autenticación integrada y `Pooling=False`. Antes de crear/retirar bases verifica `IsLocalDB=1`; antes del DROP verifica nombre exacto y propiedad extendida de la ejecución. Sin `ROLLBACK IMMEDIATE`, secretos, producción o conexiones a DEV compartida.
- SQL observado: LocalDB **17.0.1155.3**. SDK .NET observado **11.0.100**, proyecto target **net8.0**. Las compilaciones finalizaron sin errores; conservaron advertencias anteriores de nulabilidad y obsolescencia del proyecto compartido.

El bootstrap reproduce los tipos usados de Users/Applications/ApplicationUsers/Roles/UserRoles con registros sintéticos exclusivamente locales. Ejecuta sin alterar su cuerpo las fuentes oficiales `Chat_AssertFaroAdmin`, `Chat_SaveConversationTurn` y su actualización de presentación de SPEC005. Del archivo de tablas chat se omite únicamente el batch protector de destino DEV para poder crear sus tablas en LocalDB propia; no se modifica la fuente. El proveedor **real T006** se ejecuta completo, con su propio guard de destino y transacción. No se copia el fixture ni una sesión del PO.

La suite HTTP inicia Kestrel en `127.0.0.1` con puerto efímero, configuración en memoria apuntando a esa base propia y sin logging de solicitudes/cuerpos. Usa el controlador/repository verdaderos y configura la policy normal `RagMarVirtualAccessPolicy`. El único doble es autenticación sintética confinada al ejecutor: permite probar principal ausente, principal autenticado sin CHAT y principal rechazado por SQL; no se incorpora al producto ni emite tokens, ni sustituye el login real de A-CHAT/A-SIN-CHAT. El clasificador tiene un doble que **lanza si es invocado** por estas acciones tipadas; la autoridad de registro no se simula.

## Resultados SQL y fixture real

Migración probada: `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, SHA-256 **`F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`**. Se conserva copia exacta en `DEV-provider-draft-tests/001_CompanyRegistration-F9062769E9A1.sql`.

`DEV-provider-draft-tests/provider-F9062769-run6.json`: **21/21 PASS**, exit0. `provider-F9062769-run9-final-focal.json` añadió P023 con PASS sin repetir los 21 casos no afectados.

| ID | Comprobación real | Resultado |
|---|---|---|
| P001 | Migración final ejecutada y compilada | PASS |
| P002 | Segundo pase de la misma migración idempotente | PASS |
| P003 | Identidad sintética sin rol autorizante rechazada por el SP oficial, cero operaciones | PASS |
| P004 | BEGIN repetido conserva vista, conversación y operación | PASS |
| P005 | Faltantes/longitud UTF-16, dato válido conservado y fronteras con par sustituto | PASS |
| P006 | Code/Name CI_AS/trim, incluidos inactivos, y distinción de acentos | PASS |
| P007 | Revisión anterior denegada; rechazo idempotente sin compañía | PASS |
| P008 | OPEN_VIEW/replay y vista reemplazada no aceptable | PASS |
| P009 | COMMITTED durable, replay sin duplicar, rechazo tardío no afirma cancelación y cero asignaciones | PASS |
| P010 | TTL y permiso revocado antes de confirmar | PASS |
| P011 | Trigger AFTER INSERT propio provoca fallo precommit; se revierten compañía y resultado, permanece READY | PASS |
| P012 | Dos conexiones independientes y barrera confirman la misma operación: una compañía | PASS |
| P013 | Poda real de historial a tres conversaciones conserva recuperación durable COMMITTED | PASS |
| P014 | Ejecutor acredita commit y suprime la respuesta; reintento recupera una sola fila | PASS |
| P015 | Dos operaciones diferentes compiten por Code o por Name: un commit y error del campo correcto | PASS |
| P016 | Fixture T009/T025 ejecuta Load/Verify/Reset contra T006 real | PASS |
| P017 | Metadata final de claves/SP y siete SET corregidos antes del RPC en la misma conexión | PASS |
| P018/P019 | Duplicados canónicos anteriores bloquean migración sin columnas, objetos ni datos parciales | PASS |
| P020 | Columna calculada incompatible rechazada sin DDL parcial | PASS |
| P021 | Versión incompatible rechazada con rollback de cambios ya iniciados | PASS |
| P023 | Carrera CONFIRM/REJECT en dos conexiones produce un único terminal y conteo de compañía coherente | PASS |

`Observations` de run6 contiene los valores **observados** de `COLUMNPROPERTY` IsDeterministic/IsPrecise/IsIndexable=1 y `is_persisted=true` para ambas claves reales, más ANSI_NULLS/QUOTED_IDENTIFIER capturados del SP final. Conserva las siete propiedades de sesión antes de inicializar un llamador incompatible, inmediatamente antes del RPC y después del guardado. No son las sondas T005 anteriores. Los cuatro ensayos de rechazo de migración usan otras bases GUID propias y verifican huella de contenido antes/después y ausencia de objetos/columnas adicionales.

P014 suprime la respuesta **en el ejecutor después de recibir y acreditar el commit**, sin flags de fallo en código productivo. No se declara simulación de pérdida de red HTTP ni prueba de navegador por ese caso.

## Contrato HTTP real y retests focalizados

`DEV-provider-draft-tests/provider-F9062769-run9-final-focal.json`: P022 PASS y **15/15 respuestas HTTP** con estado esperado; además comprueba UTC en la expiración pública. El registro guarda únicamente status y códigos de error saneados, nunca cuerpo de autenticación, cookies o tokens.

| Solicitud | Respuesta comprobada |
|---|---|
| H001: no autenticado | 401 |
| H002: autenticado sin CHAT | 403 por policy normal |
| H003: claim autorizante pero no permiso efectivo en SQL | 403 CHAT_ACCESS_DENIED |
| H004: campos extra Code/IsActive en confirm | 400 INVALID_REQUEST |
| H005: revisión anterior | 409 SUMMARY_STALE |
| H006/H006S/H006R: confirm vencido, status y reject vencido | 409 VIEW_EXPIRED, 200 EXPIRED/fecha UTC, 409 VIEW_EXPIRED |
| H007/H008: aceptar y reintentar | 200 COMMITTED; exactamente una compañía y cero asignaciones |
| H009: rechazar tras commit | 409 ALREADY_COMMITTED |
| H010/H011: colisión de código/nombre al confirmar | 409 CODE_EXISTS/NAME_EXISTS con snapshot y el otro campo conservado |
| H012: falla historial después del commit | 200 COMMITTED real, una fila; el error de historial no convierte el guardado en fallo |
| H013: falla SQL después del INSERT y antes de commit | 503 PERSISTENCE_UNAVAILABLE, cero compañía y READY recuperable |

Host detenido y disposables cerrados al finalizar; todas sus conexiones usan la base propia y no existe modo de activarlo dentro de la API productiva. La prueba HTTP no usa Google, credenciales QA reales ni @Browser y se identifica como verificación Developer aislada.

## Fallos conservados y correcciones verificadas

Todos los informes previos se conservaron bajo `DEV-provider-draft-tests/`:

- run1/ACC1D66B: SQL10609, índice filtrado sobre IsPending calculada. Backend cambió el filtro al estado pendiente.
- run2/79BB537B: SQL208, consulta estática de tabla de versión ausente. Backend difirió su consulta de modo seguro.
- run3/66F5E89F: UPDATE sobrescribía parámetros Code/Name con el snapshot anterior. Backend preservó los valores de entrada; fallaban los consumidores de READY.
- run4/6E661496: dos fallos de expectativa del ejecutor. Se corrigió OPEN_VIEW para enviar solo conversationId/nonce, sin IDs adicionales que el contrato no acepta; la expiración se valida por estado y cero escritura, admitiendo el rechazo SQL documentado. No se cambió el producto para aceptar payloads fuera de contrato.
- run7 HTTP: REJECT postcommit devolvía503 por SQL51708 sin mapear; NAME_EXISTS miraba el campo equivocado. Backend corrigió ambos. run8 hizo retest **solo HTTP** (14/14 PASS).
- run9 focal: verifica los cambios posteriores UTC/503 y añade fallo de guardado y carrera Aceptar/Rechazar; no repite las 21 pruebas SQL que no cambiaron.

`DEV-provider-draft-tests/cleanup-verification.json` comprueba independientemente **17 bases exactas del trabajo, cero existentes**. Se preservan manifiestos y snapshots sintéticos; no se borran evidencias de FAIL. La limpieza del fixture representativo previo tiene su propia verificación de nueve bases adicionales.

## Reproducción desde la raíz

Entradas disponibles; usar siempre una ruta nueva de evidencia porque el ejecutor no sobrescribe:

```powershell
dotnet run --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec007-provider-local-sql ../API_dev handoffs/007-alta-compania-chat/evidence/<nuevo-reporte>.json
```

El modo `--spec007-provider-http-local` ejecuta instalación SQL y P022 HTTP sin repetir las pruebas SQL completas. `--spec007-provider-final-local` ejecuta instalación SQL, P022 y P023. El cuarto argumento opcional permite fijar un snapshot de la migración por path; las ejecuciones descritas usaron el snapshot de la SHA registrada.

## Huellas y límites de entrega

| Fuente/artefacto | SHA-256 |
|---|---|
| Spec007FinalProviderTests.cs | `204FEA23E6554250747BF2D12BB99530DC24E477ACE6B92B5BCE279DAB8F7348` |
| Program.cs del testproject | `A2687DA1972F951156EF515533ECD6CF74A4B24D7E2305CD12E1015983509B5D` |
| SQL T006 probado | `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA` |
| API assembly del último focal | `229DACC0CAE33B400E00A5A27AF624A6317A7BC73F72C478088819D62DC40AC8` |

Esta evidencia verifica T005/T023 y la parte aislada de T008. No acredita los 21 consumidores FK completos, preflight real DEV, imagen desplegada, identidad QA real, retest de Google, render Angular ni los 24 AC independientes. No se modificaron permiso, roles o código de producto por este ejecutor; las correcciones productivas fueron realizadas y reportadas por el Developer backend. Sin commit/push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar gate SQL y proveedor preparado | Coordinator | SQL21/21 + P023 y HTTP15/15 aislados PASS; destino DEV no ejecutado aquí | Enlazar huella, metadata real y límites con T004/T006/T008/T023; no convertir el resultado en QA independiente |
| Preparar candidata de API | Developer | SQL y controlador corregidos, pruebas propias recuperables | Usar las fuentes probadas al empaquetar; si cambian, retest solo de la superficie afectada |
| Validar recorrido integrado | Tester | Pendiente de candidata/gates/fixture en DEV y navegador de este chat | Ejecutar con las identidades existentes y registrar su propio resultado por AC |
