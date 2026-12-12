# DEV-B002 — Proveedor SQL/API de Alta de Compañías

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Nivel:** L3. **Estado:** implementación local verificada; no aplicada a DEV y sin paquete publicado. **Rama:** `API_dev` no tiene Git verificable (`NO_DISPONIBLE`).

## Alcance ejecutado

Se implementó el proveedor de registro de compañía en el API oficial `D:/Proyectos/API_dev`, con pruebas LocalDB aisladas. La migración no se aplicó a `MarVirtualDb_Dev`; no se ejecutó alta de compañía en DEV, no se cambiaron roles/permisos, no se hizo deploy, commit o push.

### Migración y SP

`DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, SHA-256 `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`:

- Claves canónicas PERSISTED e índices únicos globales Code/Name CI_AS con recorte U+0020; rechaza colisiones antes de alterar esquema, bajo applock y transacción.
- Tablas de vista/operación, estados, revisiones, errores allowlist y vencimiento de 15 minutos; resultado COMMITTED durable e idempotente. No hay DML a `CompanyApplications`.
- El SP `MARVIRTUAL.Chat_CompanyRegistration` revalida `Chat_AssertFaroAdmin`, propiedad, nonce, vista, operación y revisión; confirma compañía/resultado de forma atómica.
- Preflight de versión/objetos existentes y script transaccional, sin reparar datos o cambiar columnas originales.

**Evidencia SQL real aislada:** `provider-F9062769-run6.json`, modo LocalDB; 21/21 pruebas PASS y base `FaroSpec007_*` eliminada. Incluye compilación e idempotencia, duplicados canónicos/inactivos y preflight, SET capturados, autoridad, límite UTF-16, idempotencia/replay, vistas/revisiones, rollback previo a commit, concurrencia, pruning e historial postcommit. La prueba usa registros de autorización sintéticos y los cuerpos oficiales de `Chat_AssertFaroAdmin`/`Chat_SaveConversationTurn` extraídos de fuente; no es QA de cuentas reales, navegador ni DEV.

`DataBase/RAG-MarVirtual/SPEC007/002_CompanyRegistrationRollback.sql`, SHA-256 `6D1F631C5DB6DAB1375237EA1AEF499B0482968F5B58AE669C5B007C047DBDB7`, conserva operaciones/vistas, aborta si ya hay resultado u operación y nunca elimina compañías/relaciones. P025 lo probó en LocalDB vacía y con resultado COMMITTED; el script no se aplicó a DEV. Evidencia `evidence/DEV-provider-draft-tests/provider-F9062769-run12-ownership-rollback.json` SHA `C275B18709CF354F3227DAAB2DC4E252B155652B0DE839606FA64EEC5B48CB68`; handoff `evidence/DEV-B002-rollback-ownership-tests-20261207.md` SHA `A326A150A95BF3870CCCA23E9154CCA1336858C5A28CE13D85CC06D1A5A0F9F5`.

### API y compatibilidad

Archivos de implementación:

| Archivo | SHA-256 |
|---|---|
| `Mantarraya.Auth.Api/Models/RagMarVirtual/CompanyRegistrationContracts.cs` | `F6ED875DC9BEB1C59FA85B5AFE16A86710BE1ED2F9057B134C82C9BB296542ED` |
| `Mantarraya.Auth.Api/Models/RagMarVirtual/RagChatContracts.cs` | `F94E8EF080B41A760E38A50EF0A89C099FB66F2B7A8D7E3533F725B42E6F25FF` |
| `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs` | `5AC7A0A9328AE8AC8ABE8E412A725053F6D41688B0F25F7B47EDD99A0ABC3439` |
| `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs` | `F90AAB9DC641393653E8711086CCE5730121B45FC138749D31B5D60109FD4742` |
| `Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs` | `225AC2EFD360B61E6A83440DD9AFBE02D981D8A4893E9FB135F156DE56BB5B6D` |

El repositorio abre una conexión propia, inicializa los siete SET requeridos en esa conexión y después invoca el SP. El chat intercepta el comando exacto antes de Foundry; la captura permite etiquetas Código/Nombre, segmentos citados con `|`, usa solo recorte U+0020 y devuelve snapshot con errores por campo. Datos ambiguos consultan STATUS y piden aclaración sin UPDATE. Entradas `companyRegistration`/acciones rechazan propiedades desconocidas; raíz desconocida se rechaza solo en la rama de alta para preservar compatibilidad de consultas anteriores. COMMITTED gobierna la respuesta aunque falle la conciliación del historial.

**HTTP real en testhost loopback + LocalDB sintética:**

- `provider-F9062769-run9-final-focal.json`: policy normal, API/repositorio reales y SQL assert; respuestas HTTP de sesión/policy, revocación, extras, revisión, expiración, confirmación/replay, rechazo postcommit, colisiones Code/Name, historial postcommit y carrera confirm/reject verificadas. P022/P023 PASS.
- `provider-F9062769-run10-chat.json`: P024 falla en C017; el DTO no detectaba miembros desconocidos en la raíz. Los casos restantes C001–C016/C018 pasan, incluyendo falta/límite/duplicados, comillas/separadores, versión y routing ordinario.
- `provider-F9062769-run11-chat-fix.json`: retest focal 4/4 PASS después de capturar extras raíz y rechazarlos antes de mutar. Acredita inicio, captura READY, C017 actor/isActive → 400 `INVALID_REQUEST` sin operación/cambio y consulta ordinaria que conserva ruta anterior. La consulta ordinaria usó el spy del clasificador y no ejecutó el SP de alta.

**Builds Release:** `dotnet build Mantarraya.Auth.Api/Mantarraya.Auth.Api.csproj -c Release --no-restore` → PASS, 0 errores y 52 advertencias de nulabilidad existentes. `dotnet build Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -c Release --no-restore` → PASS, 0 errores y 4 advertencias heredadas. Las pruebas focales y matrices son de desarrollo, no dictamen Tester.

El retest final de chat está en `DEV-B002-chat-contract-tests-20261207.md` (SHA-256 `0DC143CFC01B1863419C2A36BBF54569F16E01D0FA2539942F1C25BC79634C3C`): conserva el fallo original C017 de run10 y acredita su corrección en run11 (4/4 focal PASS). P026 verifica autorización/propiedad cruzada sobre HTTP real; ni P025 ni P026 son QA independiente de Tester.

## SQL DEV preflight y compatibilidad de escritores

El lector autorizado de `.secrets/Credenciales.env` se usó solo en memoria para `sqlcmd`; `SQLCMDPASSWORD` estuvo solo en el entorno temporal del proceso y se retiró/restauró. No se incluyeron valores secretos en logs/evidencia.

La conexión de lectura verificó destino/base/principal `127.0.0.1,11433 | MarVirtualDb_Dev | marvirtual_dev`. Metadatos actuales de `security.GeneralCompanies`: Id GUID/default `newsequentialid`, Code `nvarchar(50)` y Name `nvarchar(100)` CI_AS NOT NULL, IsActive bit/default 1, CreatedAt datetime2(7); PK(Id), UQ(Code), 21/21 FK entrantes habilitadas/trusted/NO_ACTION, 0 triggers y CHECK. Duplicados canónicos recortados CI_AS: Code 0 grupos/filas, Name 0. Las claves e índices SPEC007 aún no existen en DEV y `Chat_CompanyRegistration` no está instalado. Permisos observados: ejecución de esquema MARVIRTUAL, ALTER tabla/esquema, CREATE TABLE/PROCEDURE y ejecución de `Chat_AssertFaroAdmin`; no se concedió nada.

| Invocador/fuente de escritura | Uso y evidencia | SET/estado |
|---|---|---|
| API candidato SPEC007: controller → `RagMarVirtualRepository.CompanyRegistrationAsync` → SP T006 | Único DML de producto de esta ruta, un `INSERT security.GeneralCompanies` en SP; SHA del script arriba | Siete SET en la conexión antes del RPC; P022 ejecutó repo real + SP real en LocalDB |
| `Mantarraya.Auth.Api.Tests/Spec007FinalProviderTests.cs` (`F4DE224C0D5430629D450366A7DC31D2DD13BC979DD0A62CB71814A1082ADCA2`), entrada `Program.cs` (`847BBF4A8B82D57496079A320651E38A1B4D8CDF3FC518CC38D13597D44FB184`) | DML de fixture/conflicto/rollback únicamente en LocalDB `FaroSpec007_*`; comandos opt-in `--spec007-provider-*`. Ejecuta cuerpos oficiales de autoridad e historial. No alimenta DEV | Harness inicializa siete SET en misma sesión; resultados/local DB cleanup adjuntos arriba |
| `Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs` (`A052734415724F3509017C634B1F8D75BFC930F033931BC3C06B1FD39928EF80`) | Escritor de fixture bajo runner `--spec005-local`, no ruta de producto SPEC007 | No se invocó en esta entrega |
| `DataBase/RAG-MarVirtual/900_SPEC005_IntegrationHarness.sql` (`52528AAF700B3769E5A888B8F808A2B2035C96E9F1722A37BC582E97F4968471`), `902_SPEC005_PresentationSeed.sql` (`CACD422A7DA5ADD29D4B3CA91DE3F06D1E9D8F16C7F2A310EBCBA660EFFE5A95`), `902_SPEC005_PresentationReset.sql` (`C2FE40A97701A2088862CA7DBCDB7CD485B91E2E2A2F706ED61131E15665E9F7`) | Harness/fixtures históricos con DML directo, no empacados ni invocados por T007; se conservan intactos | No se ejecutaron; no se declara que estén retirados de otros usos futuros |
| `MarVirtualWeb` y runtime API previo | No se encontró DML directo de producto a GeneralCompanies; consulta ordinaria sigue ruta histórica | P024 C018 confirma routing anterior. PO-007-DEV-020 atestigua que no hay otros escritores fuera de rutas/pruebas de este proyecto |

El inventario de compatibilidad se limita a fuentes runtime/fixtures del proyecto y la atestación PO; no infiere ausencia universal de SQL dinámico o escritores externos fuera del proyecto. Al reactivar SPEC005/006, su propio preflight SET sigue requerido. Los errores SQL1934 históricos y sus sondas quedaron preservados; la ruta candidata actual se valida con SET de conexión antes del RPC, no con SET internos solamente.

## Referencia de API activa

Se ejecutó `Mantarraya-Dev.ps1 -Accion Traer`; paquete de referencia fuera de `API_dev`: `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Mac-20261207-223814.tar.gz`, SHA-256 `32158831D4C73D4301E2186A557A2FB885FBA4525271992536C4B63EDA88F93E`; extraído sin sobrescribir a `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Mac-ref-20261207-223814`. Revisión filtrada normalizada por Front: [DEV-candidate-mapping-review-20261207.md](DEV-candidate-mapping-review-20261207.md). La API Mac/Windows tiene seis diferencias de archivos comunes y dos archivos locales nuevos SPEC007; se preserva el código Mac y no se homologan versiones por suposición. Utilerias y Hineba.AlphaInventory se cotejaron sin diferencias comunes.

## Build y paquete candidato inactivo

El manifiesto inicial `DEV-candidate-mapping-review-20261207.json` se conservó intacto (SHA `01E61F58D4064C22D22E001F6EA5F3B2096945A6442DEDF724E1E73989389F09`). Antes de staging, se compararon sus 125 fuentes: únicamente dos archivos Auth habían avanzado tras los últimos fixes HTTP de SPEC007 (`RagChatContracts.cs`, `RagMarVirtualCompanyRegistration.cs`); las otras 123 fuentes conservaron su hash. El manifiesto Developer actualizado `DEV-candidate-mapping-final-20261207.json` ata esos dos cambios, preserva los SHA de referencia Mac y tiene SHA `4FC6D1E03729928DF48626DAC0D9399EBADE2752204B908006794E8F731BD530`.

Staging validado: `D:/Proyectos/API_dev/staging/SPEC007-20261207-B002-final`, 125/125 archivos `.cs/.csproj/.html`, copia exacta contra hashes del manifiesto, 0 extensiones inesperadas. `Empacar` produjo `D:/Proyectos/API_dev/staging/SPEC007-20261207-B002-candidate.tar.gz`, SHA-256 `751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294` (143 entradas incluyendo directorios). `Preparar` construyó la imagen candidata sin cambiar la API activa; tag `mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294`, digest de manifest list `sha256:fb0426b548e0a97c640f4abfc04e7666323bc3d833092132ccac920d3bc8c074`. La compilación reportó advertencias existentes de `SixLabors.ImageSharp` 3.1.12 (moderada/alta) y nullable; no se modificaron dependencias. No se ejecutó `Enviar`, no se aplicó migración SQL y no se activó el tag.

No hubo conexión HTTP a la API DEV compartida fuera de `Preparar` (build de imagen); no se comprobó Swagger/versión activa ni QA funcional.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar matriz T004/T010 y candidato inactivo | Coordinator | Preparación técnica lista; ninguna migración aplicada ni imagen activa cambiada | Revisar el manifiesto final, SHA del paquete, evidencia LocalDB y preflight antes de decidir migración o despliegue |
| QA independiente del candidato integrado | Tester | Pendiente; builds y testhost no son QA visual/funcional | Probar con @Browser según plan cuando el paquete y entorno queden habilitados; conservar dictamen propio |
| QA independiente T003 y matriz de casos | Tester | No cubierto por LocalDB/testhost | Usar su @Browser y cuentas sintéticas por canal autorizado; no usar sesión personal |
| Aplicar migración/activar candidato | PO (Vladimir) | No iniciado; Preparar solo creó imagen inactiva; no se hizo Enviar | Decidir tras revisión concreta de hashes, gates y QA; solicitar acción separada si procede |

## Continuación operativa T010/T029

El bloque anterior fue escrito antes del gate final de Coordinator y conserva el estado temporal de ese momento. Después de recibir la autorización operativa T010/T029, Development aplicó la migración T006 a la base DEV autorizada y envió el paquete ya preparado con SHA idéntico. Resultado vigente, preflight de sesión SET7 y metadata: [`DEV-sql-preflight.md`](DEV-sql-preflight.md), [`DEV-candidate-manifest.md`](DEV-candidate-manifest.md). `Enviar` terminó correctamente, `Estado` reportó Swagger activo y el OpenAPI de RAG-MarVirtual expuso las cuatro rutas de registro v1 y la ruta chat. El smoke con una compañía sintética propia, Verify/Reset, prueba negativa A-SIN-CHAT y baseline restaurado se entregan en [`DEV-B002-integrated-smoke-20261207.md`](DEV-B002-integrated-smoke-20261207.md). QA independiente sigue pendiente y no se considera reemplazada por el smoke Swagger.

## Seguimiento actualizado

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Smoke/QA del candidato activo | Tester | API activa por T029; SQL migrado; ninguna compañía sintética creada | Ejecutar los casos aprobados en @Browser y registrar su resultado independiente |
| Resolver identidad negativa QA | PO (Vladimir) | A-SIN-CHAT no está asociada a `ApplicationUsers` activo para ELFARO; error `ACCOUNT_NOT_RESOLVED_FOR_APPLICATION`; no se concede membresía automáticamente | Decidir la preparación autorizada de la identidad negativa; no alterar roles/permisos fuera del SDD |
