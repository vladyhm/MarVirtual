# Developer — rollback conservador y propiedad HTTP, T010/T008/T019

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Asignación:** Coordinator en Tribu07. **Resultado:** P025 y P026 PASS, proceso exit0. Solo LocalDB propia y host HTTP loopback de pruebas; sin SQL DEV, SECRET, navegador, despliegue, producción o paquetes.

## Fuentes exactas

- Migración aplicada: `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`.
- Rollback ejecutado: `../API_dev/DataBase/RAG-MarVirtual/SPEC007/002_CompanyRegistrationRollback.sql`, SHA **`6D1F631C5DB6DAB1375237EA1AEF499B0482968F5B58AE669C5B007C047DBDB7`**. Se avisó a backend de esa huella antes de ejecutarlo y se conservó snapshot en `DEV-provider-draft-tests/002_CompanyRegistrationRollback-6D1F631C5DB6.sql`.
- Se añadió exclusivamente `../API_dev/Mantarraya.Auth.Api.Tests/Spec007RollbackOwnershipTests.cs`, un parcial del ejecutor existente, y la entrada `--spec007-provider-ownership-rollback-local` en Program. El modo instala T006 y ejecuta solo P025/P026; no repite las 21 pruebas SQL, la gramática chat o las acciones HTTP completas previas.

## P025 — dos comprobaciones reales del rollback

Se creó una segunda base GUID propia con marcador de ejecución y el bootstrap real previamente descrito, se aplicó T006 y se añadió una compañía sintética de control. «Vacío» se refiere a operaciones/vistas vacías: se conserva deliberadamente una compañía para detectar un rollback destructivo.

1. **Sin operaciones:** el rollback retiró SP, tablas operativas, versión, dos índices y dos columnas calculadas de SPEC007. Permanecieron las cinco columnas originales de GeneralCompanies, sus tres defaults, UQ original Code, el contenido/Id de la compañía de control y los objetos de chat. Se comparó huella de todas las filas antes/después.
2. Se reinstaló T006 en esa misma base propia, se ejecutó el SP real hasta COMMITTED y se intentó el mismo rollback. Resultado **SQL51801**, cero transacciones abiertas después del error, compañía y resultado durable preservados, ledger de versión intacto y huella de filas sin cambio. No se borró una operación para forzar la reversión.

No se afirma rollback autorizado o ejecutado en DEV. El ensayo comprueba el archivo actual en LocalDB; cualquier rollback real conserva su autorización, destino y gate.

## P026 — propiedad con otro actor que sí tiene CHAT

Se sembró **solo dentro de LocalDB** otro operador sintético activo, con membresía ELFARO y rol autorizante vigente. El host de prueba usa el controlador y repository reales y configura la policy normal del producto. El handler de autenticación sintética está exclusivamente en el testproject; no crea una cuenta de SECRET ni cambia permisos de una cuenta real.

| Solicitud HTTP | Resultado real |
|---|---|
| O001 OTHER-CHAT consulta su propia operación | 200; acredita control positivo de policy y assertion SQL, evitando confundir propiedad con falta de permiso CHAT |
| O002 OTHER-CHAT intenta abrir vista de conversación ajena | 404 OPERATION_NOT_FOUND |
| O003 OTHER-CHAT solicita STATUS de vista/operación ajenas | 404 OPERATION_NOT_FOUND |
| O004 OTHER-CHAT intenta CONFIRM de propuesta ajena | 404 OPERATION_NOT_FOUND |
| O005 propietario legítimo intenta usar nonce de conversación A para abrir conversación C propia | 404 OPERATION_NOT_FOUND |

Los cuatro rechazos no devolvieron snapshot de la propuesta. Al terminar, STATUS bajo el propietario original conservó Code, Name, revisión y estado READY; la vista seguía vigente y había cero compañías con el código reservado. El caso del nonce usa **dos conversaciones del mismo operador autorizado**, por lo que no puede explicarse por un fallo de autorización del actor.

Estas son comprobaciones **HTTP wire** en loopback y SQL reales con claims/filas de autenticación sintéticos. No sustituyen el QA de Tester desde Angular ni la validación de A-CHAT/A-SIN-CHAT reales.

## Evidencia y reproducción

Informe completo: `DEV-provider-draft-tests/provider-F9062769-run12-ownership-rollback.json`, SHA **`C275B18709CF354F3227DAAB2DC4E252B155652B0DE839606FA64EEC5B48CB68`**. Contiene tres resultados PASS: instalación SQL P001, P025 y P026; las dos comprobaciones de rollback y cinco respuestas de propiedad se detallan en `Observations`.

La base principal y la auxiliar se retiraron solo tras comprobar nombres exactos, LocalDB y sus marcadores. `DEV-provider-draft-tests/cleanup-run12-verification.json` confirma independientemente que **ambas bases exactas ya no existen**. El host se detiene/dispose en `finally`.

Ejecutor reproducible desde la raíz, con una ruta nueva de informe:

```powershell
dotnet run --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec007-provider-ownership-rollback-local ../API_dev handoffs/007-alta-compania-chat/evidence/<reporte-nuevo>.json
```

El cuarto argumento opcional fija el snapshot de T006. La ejecución descrita utilizó la copia de la SHA registrada. No se ejecutan otros modos implícitamente.

| Fuente actual | SHA-256 |
|---|---|
| Spec007RollbackOwnershipTests.cs | `BB878415A22E6453F10FB8A8C718CB2C93F5F75D6C0F81B6F0BFF2021DCBB346` |
| Spec007FinalProviderTests.cs | `0F8C6695FAEA5DE8DE53EC2559711D7A95E12BD0861C55FA3E670CB5B8AB72CF` |
| Program.cs de pruebas | `5CD5E7CEF039D97F756C7CF4B81AD1179EB0BABCA77F275CA435E31B1EAD1C46` |

Las entregas anteriores y sus reportes de FAIL/retest se conservaron sin reescribir. No hubo cambios de producto por este ejecutor ni ejecución en un ambiente compartido.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Integrar pruebas de rollback y propiedad | Coordinator | P025/P026 PASS con evidencia propia Developer | Enlazar archivos/huellas y mantener separados los gates de DEV y QA independiente |
| Congelar candidata | Developer | Fuentes actuales comprobadas; sin pruebas pendientes de este encargo | Usar los mismos archivos para el paquete y retestar solo cambios posteriores afectados |
| Comprobar recorrido Angular | Tester | Pendiente de candidata y entorno integrado | Ejecutar en el navegador de este chat con sus cuentas autorizadas; no trasladar PASS del testhost al QA |
