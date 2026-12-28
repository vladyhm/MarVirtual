# T049 — búsqueda de Aplicación por nombre o código

Fecha: 2026-12-13 · America/Mexico_City

## Hallazgo

La frase singular «busca la aplicación de RUTTO WEB» no entraba en un resolver determinista de catálogo. Después de una pregunta de aclaración genérica, la búsqueda volvía al fallback en vez de resolver la Aplicación. La variante plural «busca las aplicaciones de RUTTO» corresponde a Aplicaciones por Compañía y debe conservar ese comportamiento.

## Corrección

En `RagMarVirtualController`, se añadió un resolver de búsqueda singular de Aplicación antes de la clasificación relacional. Consume `RagChatCatalogLanguage.ListingVerbs`, como los otros resolvers, y entrega el nombre o código como filtro para que el catálogo actual lo resuelva en tiempo de consulta. La comparación del catálogo admite coincidencia por código o por nombre normalizado; no agrega una lista fija de Aplicaciones. Los resolvers de Aplicaciones por Compañía también usan el registro compartido de verbos.

## Verificación

- Prueba oficial focal: `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore --disable-build-servers -- --filter "application name lookup uses shared verbs and the live catalog"` — exit 0; 1/1 PASS.
- La prueba recorre todos los verbos del registro común, resuelve «RUTTO WEB» y el código «RUTTO» a una búsqueda del catálogo de Aplicaciones, y verifica que la variante plural siga siendo una consulta por Compañía.
- El paquete DEV generado desde el candidato focal tiene SHA-256 `86C57999FBD14BE0C3225B9BAC2039E8B950C51D29D377412AC45DE6E8E004E4`.
- Se invocó `Enviar` para ese paquete. La salida del envío quedó truncada por el canal de ejecución; la comprobación posterior `Estado` respondió «Mantarraya DEV: Swagger responde en la Mac». Eso confirma disponibilidad de Swagger después del envío, pero no expone el SHA de la imagen activa.
- No se repitió `/chat`; no se hicieron consultas SQL, cambios de datos, migraciones ni cambios en producción. Por ello no se afirma que la respuesta final visible haya sido observada en UI/runtime.

## Limitaciones observadas

El filtro dinámico se verificó con pruebas contractuales locales y la publicación se siguió de una respuesta saludable de Swagger. El ejecutor de estado no informa la huella activa, por lo que esa comprobación no atribuye de forma independiente el runtime al SHA del paquete. La respuesta funcional de Faro queda pendiente de una observación runtime permitida.
