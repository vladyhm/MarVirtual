# SPEC007 — manifiesto de candidata API

**Responsable:** Developer · **Fecha:** 2026-12-07 · **Zona:** America/Mexico_City

## Fuente y correspondencia

- API fuente oficial: `D:/Proyectos/API_dev`; no hay Git verificable (`NO_DISPONIBLE`).
- Snapshot activo Mac obtenido con `Mantarraya-Dev.ps1 -Accion Traer`: `Mantarraya-Mac-20261207-223814.tar.gz`, SHA-256 `32158831D4C73D4301E2186A557A2FB885FBA4525271992536C4B63EDA88F93E`.
- Auditoría de correspondencia Mac/Windows: `DEV-candidate-mapping-review-20261207.md`, JSON base SHA `01E61F58D4064C22D22E001F6EA5F3B2096945A6442DEDF724E1E73989389F09`; manifest de validación XML/drift SHA `4DAAD7AFD5E41EC9B02D46EE0C8C641ABAE45300FFEF540F264AF2DDBBC2F0F9`.
- El inventario final fija 125 fuentes en Auth/Utilerias/AlphaInventory y conserva hashes Mac. Solo dos archivos Auth avanzaron después de la primera auditoría, por los fixes HTTP SPEC007: `Models/RagMarVirtual/RagChatContracts.cs` y `Controllers/Rag/RagMarVirtualCompanyRegistration.cs`. Las otras 123 fuentes no cambiaron. Manifiesto final `DEV-candidate-mapping-final-20261207.json`, SHA-256 `4FC6D1E03729928DF48626DAC0D9399EBADE2752204B908006794E8F731BD530`.
- Staging validado en `D:/Proyectos/API_dev/staging/SPEC007-20261207-B002-final`: 125/125 hashes iguales al manifiesto; solo `.cs`, `.csproj`, `.html`; sin `bin/obj`, secretos, configuración privada, pruebas o scripts auxiliares.

## Artefacto y build

- Paquete: `D:/Proyectos/API_dev/staging/SPEC007-20261207-B002-candidate.tar.gz`.
- SHA-256: `751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294` (143 entradas tar, incluyendo directorios).
- Build local Release API: PASS, 0 errores/52 warnings nullable heredados.
- Build local Release de tests: PASS, 0 errores/4 warnings heredados.
- Regresiones compartidas T027: 155 PASS acreditadas por Developer; evidencia `DEV-shared-regressions-20261207.md`, SHA `779B30F5A51FB9BF941B096541631C135D730A19AD17714665B4D1766FC68265`. Los cuatro fallos de ruta auxiliar de pruebas fueron retesteados; API assembly y `Program.cs` de producto permanecieron idénticos. No son dictamen Tester.
- Pruebas de proveedor: SQL LocalDB P006 21/21; HTTP real loopback P022/P023 15/15; T008 chat retest focal C001/C002/C017/C018 4/4; P025 rollback LocalDB y P026 ownership HTTP 5/5. Evidencias y limitaciones se detallan en `DEV-B002-implementation-20261207.md`, `DEV-B002-chat-contract-tests-20261207.md` y `DEV-B002-rollback-ownership-tests-20261207.md`. No acreditan QA de las cuentas reales, navegación/visual ni los 24 casos independientes.
- La imagen tiene warnings existentes del build contenedor por `SixLabors.ImageSharp` 3.1.12 (advisories moderada y alta) y warnings nullable; no se cambiaron dependencias.

## Preparación y estado activo

- `Mantarraya-Dev.ps1 -Accion Preparar -Paquete <el paquete de arriba>` terminó correctamente en Mac DEV. La salida fue `Imagen preparada, API sin cambios`.
- Tag inactivo: `mantarraya-dev:rel-751b9776193909cb4b8f447ee368dbb9c295187c0c4b4ef63f8a26bc9fed0294`.
- Digest de manifest list: `sha256:fb0426b548e0a97c640f4abfc04e7666323bc3d833092132ccac920d3bc8c074`.
- Al registrar esta versión del manifiesto, el siguiente paso operativo autorizado es `Enviar` con el mismo paquete y SHA; no se reconstruye ni sustituye.
- `Mantarraya-Dev.ps1 -Accion Enviar` con el mismo paquete terminó correctamente; la salida informó despliegue validado por Swagger. `Mantarraya-Dev.ps1 -Accion Estado` también informó que Swagger responde.
- Digest de manifest list resultante de `Enviar`: `sha256:15522d5fe160cfd08ace1266f66e41c1bc2e5c96132ed62b3f0f2935650af911`. El tag mantiene el SHA del tar en su nombre.
- Lectura `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` respondió con HTTP exitoso, título RAG-MarVirtual y v1. OpenAPI mostró `POST /api/RAG-MarVirtual/company-registration/v1/view`, `/status`, `/confirm`, `/reject` y `/api/RAG-MarVirtual/chat`. No se llamó al alta ni se autenticó durante este chequeo.

## SQL T010/T004

- Migración aplicada a `127.0.0.1,11433 / MarVirtualDb_Dev` con sqlcmd, encabezado autorizado exacto `#DB development` leído en memoria; SQL `001_CompanyRegistration.sql` SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. No se hizo grant, reparación de datos o inserción de compañía.
- Postflight: marcador y firma correctos; claves calculadas persistidas, índices únicos activos, SP con `ANSI_NULLS`/`QUOTED_IDENTIFIER` capturados ON, 2 FK operativas trusted/enabled, 6 checks trusted/enabled. Conteos GeneralCompanies/CompanyApplications antes y después: 5/10. Los 21 FK existentes de GeneralCompanies siguen enabled/trusted; ahora hay 22 incluyendo la nueva FK del objeto de operación.
- Primer postflight sin SET devolvió `COLUMNPROPERTY(IsIndexable)=0`. Se repitió la lectura en la misma conexión después de inicializar los siete SET de la ruta de escritura: SESSIONPROPERTY fue `1,1,1,1,1,1,0`; ambas columnas reportaron IsPersisted/IsDeterministic/IsPrecise/IsIndexable/IsSystemVerified=1. Los índices únicos están enabled/no-hypothetical y apuntan a las column_id 6/7 exactas. La diferencia inicial se debía al estado del postflight sin SET, no a una diferencia de motor.
- Rollback de contingencia: `002_CompanyRegistrationRollback.sql`, SHA `6D1F631C5DB6DAB1375237EA1AEF499B0482968F5B58AE669C5B007C047DBDB7`; P025 PASS vacío y protección de COMMITTED en LocalDB. No se ejecutó rollback en DEV.
- Preflight y matriz histórica completos en `DEV-sql-preflight.md`; se conserva el estado anterior de 16:55 y la reconciliación actual en sección posterior.

## Pasos vigentes

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Mantener candidato activo y completar QA | Coordinator | T029 `Enviar` y Swagger PASS; migración aplicada; no se hizo alta de compañía | Habilitar el smoke QA en candidato activo; preservar el dictamen propio de Tester |
| QA visual/funcional en Angular | Tester | No cubierto por builds/testhost; QA independiente pendiente | Probar en @Browser y registrar resultados propios contra la versión reportada |
| Ejecutar helper negativo de identidad | Tester | PO-021 autorizó `ApplicationUsers` temporal de QA para ELFARO; en el smoke Developer el login A-SIN-CHAT fue 200 y la vista directa fue 403 | Ejecutar `Invoke-Spec007NegativeAccountPostSetup.ps1` por API y guardar evidencia con `Producer=Tester`; no cambiar policy ni retener la asignación después del gate sin instrucción |

El 401 `ACCOUNT_NOT_RESOLVED_FOR_APPLICATION` se conserva como diagnóstico anterior a PO-021 y no describe el estado actual de la identidad temporal.

