# T045 — búsqueda dinámica de pantallas por aplicación

Fecha: 2026-12-13 · America/Mexico_City

## Hallazgo

La carpeta de API señalada como activa en DEV aún resolvía las consultas de pantallas mediante una lista fija de alias (`ELFARO`, `HINEBA`, `REVANNCHA`, `TPREFACCIONES`, `TURNNO`, entre otros) y el parser genérico podía interceptar la frase antes. Por eso las aplicaciones fuera de esa lista —por ejemplo `RUTTO WEB`— terminaban con “no encontré registros”, aunque la intención era consultar su catálogo. El snapshot de la carpeta activa y la comparación están documentados en `T043-active-source-regression-20261213.md`; esto no probaba por sí solo qué binario respondía antes de este despliegue.

## Corrección

- El resolver de pantallas ahora captura el nombre escrito en la consulta, incluidos nombres nuevos, compuestos y con acentos; consulta el catálogo activo para resolverlo y ya no depende de alias de aplicación codificados.
- El intento de resolver pantallas precede al parser genérico de catálogo.
- La frase “X en APP” permanece elegible para la consulta por usuario/aplicación, en lugar de interpretarse como el nombre completo de una aplicación.
- Se acepta la variante `traime`.
- Se diferencian los estados: una aplicación activa sin pantallas responde `Esta aplicación no tiene pantallas asociadas.`; una aplicación que no se encuentra activa responde `No encontré una aplicación activa con ese nombre o código. Verifica el dato e inténtalo de nuevo.`

No hubo cambios SQL ni de datos.

## Verificación y publicación

- Build local API + pruebas: PASS, 0 errores.
- Prueba focal de clarificación Faro: PASS (1/1), incluye preservación de la consulta por usuario/aplicación.
- Contrato focal de alta SPEC010: PASS (82/82; solo fuente/modelo, sin SQL ni API).
- Paquete candidato DEV: `SPEC010-T045-dynamic-screen-candidate-v2.tar.gz`, SHA-256 `11E0596FF1CCE9B73A4D8C6531919891F54A866A1E1C6D97FCE804521C391159`.
- Preparar: PASS; publicar con el runbook DEV: PASS, tag `rel-11e0596ff1cce9b73a4d8c6531919891f54a866a1e1c6d97fce804521c391159`; comprobación posterior `Estado`: PASS, Swagger responde en la Mac.
- No se envió `/chat` desde la verificación técnica para no crear una conversación/transcript persistente; por eso la respuesta funcional de una conversación nueva queda pendiente de la comprobación manual del PO en Faro.

## SHA-256 de fuentes

- `API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`: `477D1A55158159C5EF8FED0E6DE2845C2F8D12C5C34DD817E0846BD44AD6AD60`.
- `API_dev/Mantarraya.Auth.Api.Tests/RagMarVirtualExplorerTests.cs`: `4F87F80F0C5F4910982067C956CCFEAE14AF7B339E3A0C16CC0B08156630A828`.
- `API_dev/Mantarraya.Auth.Api.Tests/Spec010ScreenRegistrationContractTests.cs`: `0673EFDD5681188C8755943CD245B8A2A7B390C4A4E582A5F4752B8BD9CBE4E6`.

