# SPEC007 — candidata de alias de consulta preparada (inactiva)

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Responsable:** Developer. **Alcance:** T027/T028. No se envió ni activó la candidata; no se tocó SQL, login, permisos o infraestructura.

## Fuente y delta frente a candidata 751

Se creó staging nuevo en D:/Proyectos/API_dev/staging/SPEC007-20261208-query-alias a partir del mapa final autorizado 2026-12-07. Contiene 125 archivos: Auth 117, Utilerias 6, AlphaInventory 2. Solo incluye .cs, .csproj y .html. Cada hash de origen y copia se cotejó.

Delta único frente a la fuente de candidata 751:
- D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs
- SHA anterior: F90AAB9DC641393653E8711086CCE5730121B45FC138749D31B5D60109FD4742
- SHA actual: 8200EFA5C9A42B08EFFCAEE3FF39A771AB26BE2BC08AAED34F0E23C905359F8F
- Cambio de producto: añadir dime al prefijo de la regla determinista de consultas de pantallas. El test agrega negativos para preservar el filtro TURNNO, mantenerlo como lectura de APPLICATION_SCREEN, no reinterpretar el comando “dime dar de alta una compañía” como consulta, y mantener aclaración cuando se piden pantallas visibles sin usuario.

El artefacto previo 751 se conserva sin modificación. El mapa completo con 125 hashes fuente/staging y el delta está en DEV-query-alias-candidate-manifest-20261208.json.

## Build y regresiones

| Verificación | Resultado |
|---|---|
| Build Release de Mantarraya.Auth.Api.Tests y referencia API | PASS, 0 errores, 68 warnings |
| Regresión de consultas/selección SPEC006 | PASS, 91/91 |
| Policy RAG-MarVirtual | PASS, 2/2 |
| Alias/frases históricas y canónicas | PASS, 1/1 |
| Resolver de pantallas (incluye dime y negativos) | PASS, 1/1 |

Las pruebas focales son locales/deterministas; no llaman SQL, Foundry, API activa ni usan usuarios reales. Los warnings de ImageSharp 3.1.12, nulabilidad y pruebas heredadas se conservaron, sin cambiar dependencias.

## Paquete y preparación

- Paquete: D:/Proyectos/API_dev/staging/SPEC007-20261208-query-alias-candidate.tar.gz
- SHA-256: 75BE34D3C4F0FC3735F5D2CDDBF30A4BA72BBC71DF63A4A46C7C03FE4DEA56D3
- Entradas tar: 143 (125 fuentes y directorios)
- Acción runbook: Mantarraya-Dev.ps1 -Accion Preparar, misma ruta/SHA de arriba
- Resultado: PASS, imagen preparada y API sin cambios
- Tag inactivo: mantarraya-dev:rel-75be34d3c4f0fc3735f5d2cddbf30a4ba72bbc71df63a4a46c7c03fe4dea56d3
- Digest manifest list: sha256:cb28d77421a22ff2d45d05fa830157fa9427068652cb13a68726ab66e2d48fc0

La acción Estado posterior informó Swagger responde. No se ejecutó Enviar; la candidata permanece inactiva y la API activa no se reinició. El hash del paquete se recalculó después de Preparar y coincide con el manifiesto.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar el mapa y paquete nuevo | Coordinator | Staging 125/125 y candidata inactiva preparada; delta producto de un archivo | Cotejar el manifiesto, artefacto y gate antes de cualquier Enviar |
| Retestar el alias en Angular/@Browser | Tester | QA visual E-UI aprobada; consulta funcional de la candidata nueva pendiente | Tras autorización de envío del Coordinator, ejecutar frase histórica y canónica, separar HTTP/intención y resultado |
| Mantener la versión activa | Developer / Coordinator | API activa 751 sigue vigente; no se llamó Enviar | No cambiar imagen hasta la revisión y liberación de QA mutante del root |
| Cerrar QUERY-007-001 | Coordinator | No cerrado por unit tests ni por la candidata inactiva | Esperar resultado independiente sobre la candidata corregida |