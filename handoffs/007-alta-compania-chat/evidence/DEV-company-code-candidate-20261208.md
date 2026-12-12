# SPEC 007 — candidata de búsqueda por código preparada (inactiva)

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable:** Development. **Alcance:** T027/T028/T030.  
**Estado:** candidata B55 enviada una vez a DEV por autorización SDD-007-065.

## Fuente, delta y pruebas

- Fuente oficial: `D:/Proyectos/API_dev`, sin repositorio Git detectable.
- Staging nuevo: `D:/Proyectos/API_dev/staging/SPEC007-20261208-company-code-query`.
- El staging contiene 125 archivos: Auth 117, Utilerias 6 y AlphaInventory 2. Los hashes de fuente y copia se cotejaron. No contiene `bin`, `obj`, `.git`, `.secrets`, `.env` ni configuración `appsettings*.json`.
- Único delta de fuente runtime tanto respecto a 751 como a 75BE: `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`. La huella de 751 es `F90AAB9DC641393653E8711086CCE5730121B45FC138749D31B5D60109FD4742`; la de 75BE es `8200EFA5C9A42B08EFFCAEE3FF39A771AB26BE2BC08AAED34F0E23C905359F8F`; la fuente actual/staging es `EDF4CBE3D7CC3EBF39FECCAD5BF0404847ACCB50B4280B578FE057EA2368BACD`. El delta relativo a 751 incluye el alias `dime` revisado y el fix de consulta puntual por código; el delta relativo a 75BE solo incluye el fix de consulta puntual por código. No cambia autenticación, policy, escritura, SP ni contrato HTTP.
- Los cambios de pruebas no se empaquetan: `Spec006SelectablePresentationTests.cs` SHA-256 `A2084F0070425C7D7030616F7B675F91546839219723B858199718A63DDD0FDB`.
- Build Release de `Mantarraya.Auth.Api.Tests.csproj`: PASS, 0 errores, 68 advertencias existentes.
- Regresión Release SPEC007: PASS 7/7. SPEC006 consultas/selección: PASS 91/91. Pruebas locales sintéticas; sin llamadas a SQL, Foundry ni API activa.
- SQL de la candidata permanece sin cambios, SHA-256 `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`.

## Paquete y preparación

- Paquete: `D:/Proyectos/API_dev/staging/SPEC007-20261208-company-code-query-candidate.tar.gz`.
- SHA-256: `B55FB8C8DF26D31C0F31B8E542A7B1DBD8ADF9A9D331DD8CCF973F2B44E4ED97`; 143 entradas tar.
- `Mantarraya-Dev.ps1 -Accion Preparar` informó: `Imagen preparada, API sin cambios`.
- Tag inactivo: `mantarraya-dev:rel-b55fb8c8df26d31c0f31b8e542a7b1dbd8adf9a9d331dd8ccf973f2b44e4ed97`.
- Digest manifest list: `sha256:94b115dd77d9bbc5ebe589d4f43023ecaa5172974b32967e71398bd7c7f07d3e`.
- El SHA del paquete antes y después de preparar coincide. `Mantarraya-Dev.ps1 -Accion Estado` informó que Swagger de DEV responde; no se atribuye esa lectura al contenido de la candidata preparada.
- El primer wrapper local emitió excepción después de que `Preparar` terminara con mensaje de éxito porque `$LASTEXITCODE` estaba vacío al invocar el script PowerShell. No se repitió `Preparar`; se verificó independientemente el SHA del paquete y se ejecutó `Estado`. El comando de preparación mostró éxito y la imagen candidata quedó etiquetada.
- `Enviar` se ejecutó una sola vez con el paquete B55. SHA antes/después: `B55FB8C8DF26D31C0F31B8E542A7B1DBD8ADF9A9D331DD8CCF973F2B44E4ED97`.
- El runbook recreó e inició `mantarraya-dev`. El primer `curl` emitió `Empty reply from server` durante el arranque; el script terminó con `Despliegue DEV validado por Swagger` y la comprobación posterior `Estado` informó `Mantarraya DEV: Swagger responde en la Mac`.
- Tag activo: `mantarraya-dev:rel-b55fb8c8df26d31c0f31b8e542a7b1dbd8adf9a9d331dd8ccf973f2b44e4ed97`.
- La fuente exacta del digest `sha256:2594bea941e4524bdb2c2e6613f81a542c3d3f105735bb3ed5b3ba73c4754888` es la salida de build de `Enviar`: `#13 exporting manifest list sha256:2594...`. Es un digest **Docker manifest list** emitido por el exportador durante la reconstrucción/reexportación de la imagen, no el resultado de inspeccionar el contenedor activo. La misma salida identificó por separado `exporting manifest sha256:5b2a1b2e…` y `exporting config sha256:09af4b50…`; no se identifican aquí como digest de contenedor activo. `Preparar` emitió su propio `#13 exporting manifest list sha256:94b115dd77d9bbc5ebe589d4f43023ecaa5172974b32967e71398bd7c7f07d3e`. Los dos valores se conservan como salidas separadas; no se infiere identidad entre la candidata preparada y la exportación de Enviar por digest. El tar de entrada permaneció idéntico. `Estado` comprobó que Swagger responde, pero no inspeccionó el digest de imagen del contenedor activo.
- La candidata 75BE (`75BE34D3…DEA56D3`) queda preservada históricamente; ya no está vigente como imagen activa. No se ejecutó migración ni prueba API paralela. La compañía sintética COMMITTED y el fixture quedan reservados a la lectura por código y Reset exacto que Coordinator controla.

## Evidencia recuperable

Manifiesto fuente/staging y paquete: `DEV-company-code-candidate-manifest-20261208.json`, SHA-256 `B672443AEE8A127DFBD4D166270F7470AD94E386425E8B31984FFAEBE0704A92`. Registra por separado las huellas base de 751 (`baseline751Sha256`) y 75BE (`baseline75BESha256`); se conserva el snapshot/manifiesto previo de la candidata 75BE.

La corrección de gramática y sus límites están en `DEV-company-code-search-20261207.md`. La migración SQL sigue siendo F906 y no se aplicó de nuevo.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Verificar versión B55 activa y hacer consulta de compañía por código | Coordinator | Enviar + Estado PASS; sin consultas de API en paralelo | Coordinator lee exclusivamente la compañía sintética COMMITTED; Tester no inicia sus pruebas hasta el acuse posterior |
| Retestar consulta por código y seguimiento typo APP_A en Angular | Tester | Pendiente de acuse Coordinator sobre la lectura y Reset exacto | Probar en @Browser tras liberación; conservar el filtro contextual; no crear/alterar compañía |
| Reset exacto del fixture y verificación basal | Coordinator / Developer | La lectura por código está reservada al Coordinator; la compañía COMMITTED permanece hasta esa comprobación | Usar verificador de propiedad/IDs registrados, ejecutar Reset de solo fixture y comprobar baseline 5/10 antes de otros casos mutantes |
