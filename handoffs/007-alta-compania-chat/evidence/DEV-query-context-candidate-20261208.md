# SPEC 007 — candidata con filtros contextuales preservados (inactiva)

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable:** Development. **Alcance:** T027/T028/T030.  
**Estado:** B0FE enviada una vez a DEV por autorización SDD-007-067.

## Cambio y pruebas

- Fuente oficial: `D:/Proyectos/API_dev`, sin Git detectable.
- Cambio runtime único respecto a B55: `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`, hash B55 `EDF4CBE3D7CC3EBF39FECCAD5BF0404847ACCB50B4280B578FE057EA2368BACD` → actual `603F679BBFB0C941C4713150A5644B20042CE3ED9D7A36DCD2E73A819C04BE2E`.
- Para `APPLICATION_USER`, el typo contextual conserva `SubjectQuery` y `ApplicationQuery`. El SP oficial consume esos filtros, pero no consume `CompanyQuery`; si llega ese filtro se aclara sin ejecutar consulta. Contexto ausente/vencido también aclara y nunca lista el catálogo global. Fuente revisada en solo lectura: `DataBase/RAG-MarVirtual/011_Q023_Chat68QueryContracts.sql`.
- Build Release de API/tests: PASS, 0 errores, 68 warnings heredados.
- Regresión Release SPEC007: PASS 7/7; SPEC006 consultas/selección: PASS 91/91. Incluyen valores y filas sintéticos. Sin conexiones SQL, Foundry, API activa, Browser ni datos reales.
- SQL migration sigue intacta en SHA F906 `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`.

## Staging y paquete

- Staging nuevo: `D:/Proyectos/API_dev/staging/SPEC007-20261208-query-context-filters`.
- 125 archivos: Auth 117, Utilerias 6, AlphaInventory 2; hashes fuente/copia iguales. Delta de runtime respecto a B55: solo el controlador indicado. Tar de 143 entradas; cero `bin`, `obj`, `.git`, `.secrets`, `.env` o `appsettings*.json`.
- Paquete nuevo: `D:/Proyectos/API_dev/staging/SPEC007-20261208-query-context-filters-candidate.tar.gz`.
- SHA-256: `B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C`; antes/después de Preparar permanece idéntico.
- Manifiesto 125 fuentes, diffs vs 751/75BE/B55, SHA-256 del paquete y acuse de Enviar: `DEV-query-context-candidate-manifest-20261208.json`, SHA-256 `37CA58F58AF2DB2F52FBFFB96753E68C81EC1D258F77697D99ADEAE390113722`.

## Preparación DEV

- `Mantarraya-Dev.ps1 -Accion Preparar` informó `Imagen preparada, API sin cambios`.
- Tag inactivo: `mantarraya-dev:rel-b0fe986a9f31a88e0f5581c1121486ccb8d2d3c480903ef76004b3721cfd9b8c`.
- Digest preparado observado en salida `#13 exporting manifest list`: `sha256:ab95e96ca785485fd3b8d31c92ddb4c734022dd96d53ad6e7a10c6e3c937acbc` (**Docker manifest list del build exporter**). En esa misma salida se imprimieron aparte `exporting manifest sha256:27ad1e3d…` y `exporting config sha256:36c93df8…`.
- `Enviar` se ejecutó una vez con SHA B0FE. Rehash antes/después: `B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C`.
- El runbook recreó e inició `mantarraya-dev`. El primer `curl` emitió `Empty reply from server` durante el arranque; el runbook terminó con `Despliegue DEV validado por Swagger`. `Mantarraya-Dev.ps1 -Accion Estado` después informó `Mantarraya DEV: Swagger responde en la Mac`.
- Tag activo reportado: `mantarraya-dev:rel-b0fe986a9f31a88e0f5581c1121486ccb8d2d3c480903ef76004b3721cfd9b8c`.
- Digest de manifest list observado en salida de build de `Enviar` (`#13 exporting manifest list`): `sha256:5b8490abf49ea1eb557ca2084b1630a168f68fe443b8d1f985e041a4bde4e55b`. En la misma exportación se imprimieron aparte manifest `sha256:27ad1e3d…` y config `sha256:36c93df8…`. Estos son digests del exportador/build, no inspección del contenedor activo. El digest de `Preparar` (`sha256:ab95e96c…`) se conserva separado; no se asume equivalencia entre los dos. No se ejecutó inspección runtime.
- El paquete anterior B55 y sus snapshot/evidencia se conservan históricamente; B0FE es la versión desplegada según runbook. No se ejecutó migración ni prueba API adicional. Root controla la lectura por código y los casos siguientes; no hubo probes de Developer.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Verificar consulta por código y Reset exacto | Coordinator | Enviar + Estado PASS; el tag B0FE fue iniciado, el digest anotado es salida del build y no runtime inspect | Coordinator completa lectura por código de la compañía sintética y Reset/basal antes de nuevos casos |
| Probar typo con contexto sintético APP_A en Angular | Tester | Pendiente de acuse Coordinator tras lectura y Reset | Ejecutar solo tras versión B0FE confirmada en la matriz; validar filtro heredado y aclaración sin contexto/filtro no soportado |
| Conservar evidencia de B55 | Coordinator / Developer | B55 preservada como versión anterior; no borrar snapshot | Mantener manifiesto/paquete previo junto con el delta B0FE |
