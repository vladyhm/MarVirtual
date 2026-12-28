# Validación de alternativa a ImageSharp y precios

Fecha: 2026-12-16T11:00:12.696682-06:00, America/Mexico_City. Instrucción PO: «antes de cambiar solo valida, y dame los precios de ImageSharp». Alcance cumplido: lectura de fuentes y consulta documental; no se instalaron nuevas dependencias, no se modificó API_dev ni se ejecutó despliegue.

## Dictamen de viabilidad

SkiaSharp es una candidata técnicamente viable para sustituir las operaciones identificadas. Tiene licencia MIT y soporte multiplataforma, incluido .NET 8 y servidor Linux/Windows. No se ha ejecutado prueba de concepto, compilado una variante ni validado equivalencia funcional: no se certifica todavía «sin afectar OCR, TURNNO ni HINEBA».

La ruta de menor cambio funcional sería un adaptador interno de imágenes con operaciones explícitas; conservar contratos HTTP, validaciones, presupuestos temporales y contenido firmado, sustituyendo solo decodificación/transformación. Propuesta, no implementación ni nueva dependencia aprobada.

| Consumidor real | Comportamiento actual que debe preservarse | Riesgo y comprobación necesaria |
|---|---|---|
| IneOcrService.PrepareRetryImageAsync | Autoorientación EXIF, máximo de lado = min(3200, floor(0.8 × lado mayor)), redimensión con proporción, retirar EXIF y JPEG calidad 95 | Implementar orientación/reflejos explícitos; probar las 8 orientaciones EXIF, dimensiones, texto pequeño y segunda lectura OCR. Cambiar de encoder puede alterar legibilidad aunque calidad numérica sea igual. |
| HinebaInventoryMobileService.CreateSmallThumbnailAsync | Recorte centrado 360×360 y JPEG calidad 80; validación previa JPEG <=1 MiB, dimensiones <=1600×1600 | Mantener límites y encuadre; verificar tamaño/formato y que los flujos de inventario/foto sigan operando. |
| RagDataController.CreateSmallImageAsync | Recorte centrado 360×360; PNG si extensión .png; JPEG en el resto | Preservar alfa PNG, tipo/extensión y política de calidad JPEG vigente. También afecta REFA; no limitar regresión a Faro. |
| RagTurnnoController: OCR/imagen | Aceptación JPEG/PNG/WebP/BMP, límite de archivo 10 MiB, decodificación y errores controlados | Conservar formatos, estados HTTP y rechazo de archivos corruptos/truncados; validar límites antes de reservar memoria. |
| RagTurnnoController: FaceAccessSigned | Verificar JPEG y decodificar para estructura con TargetSize=1×1; luego enviar bytes originales firmados | NO reorientar, recortar ni recodificar bytes firmados. Comprobar igualdad byte a byte/hash, firma, replay y presupuesto temporal. Una comprobación de cabecera no sustituye validación estructural. |
| RagTurnnoController: identificación legacy | Identificar imagen sin transformar el contenido original | Conservar la semántica de validación y códigos de error; no endurecer o ampliar formatos silenciosamente. |

Hay pruebas/harness que también usan ImageSharp: IneOcrServiceTests, OcrTimeBudgetTests, FaceAccessSignedHttpTests, OcrImageValidation y OcrRealDocumentIntegration. La sustitución de producción debe actualizar sus fixtures sin reducir aserciones; cambiar solo csproj no bastaría para compilar/verificar todo.

## Azure y dependencias

En Azure Linux/contenedores se debe incluir SkiaSharp.NativeAssets.Linux.NoDependencies de versión coincidente con SkiaSharp; comprobar runtime identifier, arquitectura y libc del host real. El paquete evita fontconfig, pero sigue teniendo dependencias nativas del sistema: no es «solo DLL administrada». En Windows se usan los assets apropiados; en Mac DEV también debe verificarse el binario nativo. No hace falta un servidor gráfico/GPU para este procesamiento raster.

Validación requerida antes de elegir versión: auditoría de vulnerabilidades del paquete y assets, archivos de licencia/notices de componentes, publicación Release por plataforma y carga real de libSkiaSharp. La versión consultada en NuGet es 4.159.0; no se ha fijado ni instalado en el producto.

NetVips es otra candidata, con wrapper MIT y dependencia nativa libvips cuya licencia/distribución debe revisarse. System.Drawing.Common no es una opción general para mantener Linux: Microsoft limita su soporte a Windows. La comparación no incluye benchmark medido.

## Matriz mínima para acreditar ausencia de regresiones

1. Fixtures sintéticos JPEG/PNG/WebP/BMP válidos, vacíos, truncados y corruptos; límites de bytes/píxeles, alfa y EXIF.
2. OCR: escala y orientación esperadas, retiro de EXIF, calidad de lectura en conjunto autorizado y presupuesto total/segundo intento. Comparar campos y precisión, no exigir archivos JPEG idénticos entre encoders.
3. TURNNO: mismos códigos de rechazo, bytes/hash firmados intactos, firmas/replay y tiempos; no sustituir servicio Face con una coincidencia de imagen superficial.
4. HINEBA/REFA: dimensiones 360×360, recorte centrado, formato/calidad y recorrido de subida/lectura de imágenes en DEV.
5. API unificada: build Release y pruebas de contrato/autorización/regresión existentes, en Windows y runtime Linux/Mac que corresponda. Ninguna prueba de negocio en producción.

Todo lo anterior está pendiente de implementación/ejecución; esta revisión no reporta PASS funcional ni sustituye SDD/aprobación del cambio de dependencia compartida.

## Precios publicados de ImageSharp / suite Six Labors

Consultados el 2026-12-16. USD, importes publicados; confirmar condiciones finales en proveedor. Son licencias de la suite, no cobro por llamada o API.

| Plan | Desarrolladores de la entidad | Pago mensual | Pago anual |
|---|---|---:|---:|
| Community | Solicitantes elegibles | Gratis | Gratis |
| Boutique | Hasta 10 | USD 80 | USD 799 |
| Agency | 11–20 | USD 130 | USD 1,299 |
| Enterprise | Sin límite | USD 520 | USD 4,999 |

El cómputo comercial se basa en desarrolladores de la entidad compradora, no solo del equipo Faro. Incluye APIs y despliegues ilimitados. Community requiere solicitud; el proveedor menciona, entre otros casos elegibles, empresas con ingresos brutos anuales inferiores a USD 1 millón. No se presume la elegibilidad de MarVirtual. No se realizó compra ni solicitud.

## Fuentes

- SkiaSharp y MIT: https://www.nuget.org/packages/SkiaSharp
- Assets Linux y dependencias: https://www.nuget.org/packages/SkiaSharp.NativeAssets.Linux.NoDependencies
- NetVips MIT: https://github.com/kleisauke/net-vips/blob/master/LICENSE
- Restricción System.Drawing: https://learn.microsoft.com/dotnet/core/compatibility/core-libraries/6.0/system-drawing-common-windows-only
- Precios y elegibilidad Six Labors: https://sixlabors.com/pricing/

## Decisión pendiente

Para conservar comportamiento y desbloquear más rápido con el menor cambio de código, conseguir una licencia válida de ImageSharp evita migrar estos consumidores. Para eliminar esa dependencia de licencia, SkiaSharp es candidata recomendada para una prueba controlada; aún debe demostrar equivalencia y empaquetado nativo. No se ha aplicado ninguna de las dos opciones.
