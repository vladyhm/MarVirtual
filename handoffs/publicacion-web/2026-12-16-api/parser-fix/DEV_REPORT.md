# Development — corrección del parser del chat

Fecha: 2026-12-16T11:28:05.524423-06:00; America/Mexico_City. Estado: **IMPLEMENTADO / BUILD Y PRUEBAS LOCALES PASS**. No hay publicación ni QA independiente. Autorización: orden PO de corregir los 12 fallos y repetir pruebas, manteniendo la exclusión de publicación Azure; adicionalmente, «no debe de haber nada de código fijo» en la resolución del catálogo.

## Resultado verificado

- Compilación Release de API y Tests: PASS, 0 errores. Ver `build-final.log` para advertencias efectivas.
- Suite completa del candidato: **335 PASS / 0 FAIL**, incluidos los 12 casos antes fallidos y las regresiones de OCR, TURNNO e HINEBA/SkiaSharp. Ver `suite-completa-final.log`.
- Se añadió un caso de catálogo dinámico; el total pasó de 334 a 335. Ningún caso se eliminó ni se omitió mediante filtro en la ejecución final.
- Diff whitespace: PASS. Las fuentes previas de la migración SkiaSharp siguen íntegras (`SKIA_CONSERVADO.json`). No se modificaron dependencias ni consumidores de imagen en este bloque.

## Correcciones realizadas

1. Los resolutores de búsqueda de una aplicación/pantalla ahora dejan las relaciones explícitas al analizador central. Se preservan la dirección y los tipos de origen/destino; una frase sobre compañías, usuarios o roles no se convierte en un nombre literal de aplicación. El resolutor de pantallas solo actúa cuando su propio marco gramatical coincide, evitando capturar «pantallas concede ROLE-APP».
2. Se centralizó la separación de etiquetas visibles de rol: nombre, sufijo de aplicación y descripción. La aplicación explícita del usuario prevalece, conservando el rol y dejando la existencia/ambigüedad a la validación del catálogo. No se añadieron nombres ni códigos especiales para los fixtures.
3. La refinación de «roles de X» conserva el identificador original, incluidos acentos: prioridad a código exacto real. Un nombre compuesto puede contrastarse contra el nombre actual del catálogo; una coincidencia parcial/nombre de apariencia de código no sustituye un código exacto. Duplicados y colisiones mantienen aclaración.
4. La relación Rol→Usuarios puede consultarse sin aplicación cuando el contrato permite mostrar resultados de varias aplicaciones; Usuarios→Roles y pantallas visibles conservan la exigencia de aplicación donde corresponde.
5. Se eliminaron los alias de negocio fijos de CanonicalizeApplicationQuery. Ahora el parser conserva el valor literal y ResolveApplicationScope valida las referencias de aplicación contra ListEntitiesAsync(APPLICATION) del catálogo vigente. Desconocidos/ambiguos solicitan aclaración conservando tanto el filtro de aplicación como el de usuario/rol; no se transforma un fallo en una búsqueda global. La normalización de espacios es genérica y solo se acepta si el catálogo identifica inequívocamente la aplicación. Los fallos técnicos del catálogo no se ocultan como catálogo vacío.
6. Se conserva la única operación de catálogo del reintento del agente aceptado: esa rama no incorpora una consulta adicional de resolución; mantiene su filtro explícito y las comprobaciones posteriores existentes.

Los tokens del lenguaje, códigos de relación, estados y códigos de error siguen siendo constantes del contrato; no son registros del catálogo. No se alteraron la policy/claims de seguridad de Faro ni las reglas de autorización. La revisión de «sin código fijo» se refiere a aplicaciones, roles, pantallas, IDs y fixtures de negocio dentro del parser; no elimina contratos de seguridad.

## Ajustes justificados de pruebas

Algunas aserciones antiguas exigían que la fase sintáctica supiera que APP_NO_AUTORIZADA no existe o que reescribiera un nombre concreto a un código de negocio. Eso contradice el catálogo dinámico. Se sustituyó esa suposición por comprobaciones más explícitas: filtro literal conservado, rechazo de filas de otras aplicaciones por el validador de origen y resolución/clarificación contra catálogo simulado. Se verifican aplicación nueva con código aleatorio, cambio de código en el catálogo, ausencia, homónimos, equivalencia genérica de espacios y rechazo de alias específicos sin coincidencia real.

Las aserciones de nombres con espacios/acentos ahora exigen conservar el nombre escrito antes de resolverlo con el catálogo, en vez de depender de una conversión fija a un código concreto. No se borraron las pruebas de seguridad, homónimos, código exacto, direcciones ni filtros. El detalle de los 12 casos originales está en `RESULTADO.json`.

## Preparación y evidencia

Antes del primer cambio se trajo una referencia read-only de Mac a `tmp/chat-parser-fix/Mantarraya-Mac-before.tar.gz` y se compararon los archivos afectados (`MAC_COMPARISON.json`). Se preservó API_DEV como fuente Windows y la migración SkiaSharp previa. No se homologa todo el árbol por la coincidencia de algunos archivos.

Código oficial, rutas desde raíz MarVirtualPlatform:

- `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`.
- `../API_dev/Mantarraya.Auth.Api/Services/RagChatCatalogLanguage.cs`.
- `../API_dev/Mantarraya.Auth.Api.Tests/RagMarVirtualExplorerTests.cs`.

Candidata local sin commit; base Git API_DEV `229e1985310e22a262cdaf3c4cc2e3805fd12743`. Identidad de fuente final: `SHA256_FUENTES_FINALES.json`; diff: `parser.patch`. Ejecución final:

```powershell
dotnet build ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore -c Release -v quiet
dotnet ../API_dev/Mantarraya.Auth.Api.Tests/bin/Release/net8.0/Mantarraya.Auth.Api.Tests.dll
```

## Límites

Pruebas locales con imágenes y catálogo sintéticos; servicios externos simulados. No se hicieron llamadas funcionales al agente Foundry, OCR/Face real, ni SQL o permisos, ni cambios en Azure/Mac. No se certifica precisión OCR real o runtime Linux a partir de estos resultados. Los artefactos locales Linux de la entrega SkiaSharp anterior son de aquella candidata y NO contienen estas correcciones: deben regenerarse para una futura publicación del árbol actual.

Se resolvieron los fallos locales de parser que bloqueaban la suite completa; permanecen las verificaciones de integración/runtime y QA independiente propias de la liberación, sin asumir cierre de SPEC ni publicar. No commit/push.
