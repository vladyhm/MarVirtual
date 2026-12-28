# T043 — diagnóstico local de búsqueda de pantallas

Fecha: 2026-12-13 · America/Mexico_City  
Alcance: comparación de solo lectura; sin `/chat`, SQL, cambios de código ni despliegue.

## Hallazgo

La carpeta fuente DEV guardada como activa contiene una versión anterior de `RagMarVirtualController.cs` a la corrección que está en el árbol fuente local de `API_dev`.

- Snapshot recuperado con `Mantarraya-Dev.ps1 -Accion Traer`: `T043-active-api-snapshot-20261213.tar.gz`, SHA-256 `E418F2ECD8034C0B9FEF95B2EC33AACBA154FA74A505B57CD1945557885571DC`.
- Controlador en snapshot activo, SHA-256 `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`.
- Controlador fuente corregido en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`, SHA-256 `035B4C7C4DCA99A1B126093434B6ABBA330308A1C6BF71775DF49F512D11B83A`.
- `RagChatCatalogLanguage.cs` del snapshot: SHA-256 `A99ED5679A2FC9133D977573B20C56F06A86BFD8DA6B8CB4B7A731650FF84134`.

La diferencia es funcional y coincide con los síntomas reportados:

1. El resolver del snapshot activo solo acepta una lista fija de aplicaciones y no contempla nombres de varias palabras como `RUTTO WEB`.
2. Ese resolver activo no incluye el verbo `busca`; el controlador fuente corregido sí admite `busca(?:r)?` y captura nombres explícitos de aplicación.
3. Al no reconocer la combinación frase + aplicación, el sistema puede caer al parser genérico y devolver “No encontré registros activos...” o pedir aclaración, en vez de consultar las pantallas y devolver “Esta aplicación no tiene pantallas asociadas” cuando corresponde.
4. `TURNO` en la captura no es el código canónico `TURNNO`; esa frase por sí sola puede requerir aclaración. No explica el fallo de `RUTTO WEB`.

## Conclusión y límite

La corrección de ayer sí está en el controlador fuente actual, pero no aparece en la carpeta fuente DEV marcada como activa que se recuperó hoy. Esto explica la regresión aparente como desalineación de publicación/versión. La comprobación del estado DEV solo confirmó que Swagger responde; no expuso el hash del binario cargado por el proceso, así que este cotejo no prueba por sí solo qué bytes está ejecutando el contenedor. No se enviaron consultas de chat para comprobarlo.

## Acciones realizadas

- Recuperación read-only de snapshot fuente activo y extracción local de dos archivos para cotejo.
- Comparación SHA-256 y lectura estática de los resolvers.
- Sin cambios en código, SQL, datos o configuración; sin login, `/chat`, build ni despliegue.
