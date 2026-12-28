# Development — sustitución de ImageSharp por SkiaSharp

Fecha: 2026-12-16T11:11:55.103698-06:00, America/Mexico_City (UTC-06:00). Estado: **IMPLEMENTADO / VERIFICACIÓN DEV PARCIAL**. No hay QA independiente ni despliegue. Autorización PO: «Vamos con SkiaSharp. Realiza la sustitución y valida que OCR, TURNNO e HINEBA sigan funcionando correctamente. Todavía no publiques la API en Azure».

## Resultado

La fuente oficial `../API_dev` ahora utiliza SkiaSharp 4.159.0 y SkiaSharp.NativeAssets.Linux.NoDependencies 4.159.0. Se eliminó ImageSharp de la referencia directa, código, fixtures y dependencias restauradas de API/pruebas. La API y su proyecto de pruebas compilan en Release sin control de licencia Six Labors. No se desactivó ni manipuló el control de la biblioteca anterior: se sustituyó su uso.

El código quedó en `../API_dev/Mantarraya.Auth.Api/Services/Imaging/RasterImage.cs`. Los consumidores adaptados son IneOcrService, HinebaInventoryMobileService, RagTurnnoController y RagDataController (REFA comparte el procesamiento y también debía conservarse). Se adaptaron los cinco harness/fixtures que dependían de ImageSharp, se añadieron regresiones y una opción `--image-regression` al ejecutor existente. Los avisos MIT/terceros se conservan en ThirdPartyNotices y se copian al artefacto publicado localmente.

## Comportamiento preservado y comprobaciones

- OCR: prueba sintética de las ocho orientaciones EXIF, redimensión proporcional y retiro de EXIF al recodificar JPEG; salida 3200×2400 para entrada 4000×3000; calidad configurada 95. Tests de reintento único, lectura parcial/conflictiva, 429, cancelación y presupuesto temporal compartido pasaron con proveedor Document Intelligence simulado.
- TURNNO: validación JPEG reducida, formatos JPEG/PNG/WebP/BMP, rechazo de imágenes corruptas, firma/replay, acceso concurrente y no duplicación de commit en dobles. El envío a Face conserva los bytes firmados: verificado en pruebas HTTP con transporte simulado. No se rota ni recodifica esa entrada.
- HINEBA: se invocó el método real de miniaturas con fixture sintético; conserva JPEG 360×360, recorte central y calidad configurada 80. La validación de foto conserva los bytes originales y el lector JPEG propio. También pasaron contratos de catálogo/inventario y regresiones de optimización incluidas en la suite focal. No se escribió inventario real.
- REFA: método real de miniatura con PNG sintético; 360×360, tipo/extensión PNG y transparencia preservados. JPEG de esta ruta conserva calidad predeterminada 75.
- Formatos/errores: decodificación real mediante Skia nativo en Windows, no un mock del decoder. EXIF y BMP se generan con fixtures independientes. Se rechazan resultado de decoder incompleto/corrupto y se mapean a los errores de entrada existentes.

El decoder nativo es síncrono; el adaptador observa cancelación antes y después de él y durante I/O asíncrono, pero no puede abortar la operación nativa a mitad de decodificación. La decodificación reducida se conserva en la ruta firmada para evitar reservar el raster completo. No se presume que los JPEG resultantes sean binariamente iguales a los de otro encoder, ni que el valor de calidad implique por sí solo precisión OCR idéntica.

## Validación realmente realizada

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Snapshot activo Mac antes de cambios | PASS, consumidores idénticos; csproj difiere por actualizaciones locales | `MAC_COMPARISON.json`; snapshot en `tmp/skiasharp-migration/` |
| Build Release API + Tests | PASS: 0 errores, 54 advertencias en archivos ya existentes; sin advertencia propia del adaptador | `build-release.log` |
| Regresión focal OCR/TURNNO/HINEBA/REFA y controles Faro | **119 PASS / 0 FAIL** | `regresion-imagenes.log` |
| Nuevas pruebas de imagen dentro de esa suite | 6 PASS; una recorre las 8 orientaciones | archivo `../API_dev/Mantarraya.Auth.Api.Tests/SkiaImageRegressionTests.cs` |
| Autenticación Google/tradicional | PASS | `google-auth.log` |
| Suite completa existente | **322 PASS / 12 FAIL** | `regresion-completa.log`, detalle en `RESULTADO.json` |
| Auditoría NuGet de directas/transitivas | No reporta paquetes vulnerables al consultar el feed | `nuget-audit.json` |
| Publicación LOCAL linux-x64 y linux-arm64 | PASS; ELF 62 y 183 correctos, dependencias sin SixLabors, avisos incluidos | `PACKAGING.json`, logs publish y SHA256 por plataforma |
| Diff whitespace | PASS, git diff --check sin errores | Verificación de fuente final |

La suite completa falla en consultas/filtros/contexto del parser del chat (SPEC006/007). Las fuentes implicadas no se modificaron respecto a HEAD; se cotejaron en `PARSER_SIN_CAMBIOS.json`. No se afirma un baseline previo de ejecución con ImageSharp 3.2.1, porque estaba bloqueado por licencia, ni se convierte la suite completa en PASS. No se corrigió ese parser fuera del alcance de imágenes. Los 12 fallos se mantienen como pendientes de la publicación global, incluso si la regresión focal de imágenes es satisfactoria.

## Artefactos y límites

Los artefactos son archivos locales en `tmp/skiasharp-migration/publish-linux-x64` y `publish-linux-arm64`; NO se ejecutó un despliegue. Se retiraron appsettings del artefacto de revisión y se conservaron plantillas Utilerias, DLL Hineba compartida, binario Skia y avisos de licencia. Se guardaron sus SHA256. Un publish local no es una publicación en Azure.

No hay Docker o WSL Linux utilizable en Windows. La llave SSH DEV documentada solo permite status/pull/stage/deploy; no se eludió esa restricción para ejecutar comandos remotos arbitrarios. Por ello la carga nativa se probó en Windows; en Linux x64/ARM64 se verificaron empaquetado y arquitectura, sin atribuirles un smoke runtime no ejecutado. No se modificaron servicios Mac, Azure, SQL, configuración privada ni roles.

No se enviaron documentos reales a OCR ni imágenes a Face de Azure: las pruebas de transporte/proveedor son simuladas y usan imágenes sintéticas. La precisión de lectura con documentos autorizados reales y la carga en el runtime destino quedan pendientes; ninguna prueba local se presenta como esa validación. No se solicitó ni emitió dictamen independiente Tester.

## Pendientes de liberación

1. Atender los 12 fallos de parser con el alcance/correcciones correspondientes antes de declarar PASS global de la API.
2. Smoke nativo en el runtime Linux/Azure candidato elegido y validación de OCR/Face real en entorno DEV autorizado; conservar firmas/precisión, tiempos y formatos. No usar producción como laboratorio.
3. QA independiente y aprobación de publicación cuando corresponda. La orden vigente excluye publicación Azure; no se ejecutó Enviar a Mac ni publicación cloud.

HMS: Development entrega implementación y verificación técnica parcial en este chat. Candidata: fuentes sin commit identificadas por `SHA256_FUENTES_FINALES.json`, paquete/artefactos por SHA256 de plataforma. HEAD base API_DEV `229e1985310e22a262cdaf3c4cc2e3805fd12743`. No commit, push ni cierre formal. Este reporte conserva separadamente el resultado de la suite completa y los resultados focales.
