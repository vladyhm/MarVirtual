# Integración HINEBA en API_DEV — tarea autorizada

Fecha: 2026-12-16; zona America/Mexico_City (-06:00).
Responsable: Development. Estado: COMPLETADO_LOCAL_LISTO_PARA_VISUAL_STUDIO.

Orden directa del PO: «Integra en API_dev los cambios de HINEBA que faltan, conservando Faro y SkiaSharp. Ejecuta las pruebas y confirma que quede lista para publicar desde Visual Studio. Todavía no publiques nada».

Bloque: conciliar contrato de identidad de referencias HINEBA con el cliente publicado y los SP Azure ya existentes. Destino autorizado: fuentes `../API_dev`, compilación y pruebas locales. Donante de lectura: `../Hineba/API`. Nivel de control: L3 por identidad de datos/autorización existente; estas comprobaciones Development no equivalen a QA independiente ni cierre SDD.

Tareas: integrar DTO/lectura de identidades/parámetros SQL/errores en tres archivos de producto; portar y ampliar pruebas de contrato HTTP sin cambiar sus permisos; compilar Release y ejecutar suite completa; cotejar OpenAPI y dependencias nativas con el perfil Windows de Visual Studio; registrar evidencia y SHA finales.

Criterios: cero errores build; cero fallos suite; contratos del cliente HINEBA conservados; IDs exactos y descripción original obligatorios, sin autoridad proporcionada por el cliente; sin regresión de Faro y SkiaSharp. Publicación Azure/Mac, cambios SQL, secretos, HINEBA, commit y push excluidos. No se genera paquete de distribución: el PO publicará desde Visual Studio.

Preflight: snapshot read-only activo de Mac descargado y cotejado; `MAC_COMPARISON.json` acredita coincidencia en los tres archivos afectados. Se conservan originales Windows y hashes previos. Selector `.specify/feature.json` permanece en SPEC014; esta orden es continuación de preparación de publicación, no ejecución de herramientas SPEC014 ni cambio de su estado.

Resultado actualizado: 2026-12-16T11:47:47.344967-06:00; America/Mexico_City. Build PASS; suite completa 337/0; imágenes win-x86 121/0; 21 rutas y 51 esquemas HINEBA idénticos; 18 fuentes Faro/Skia conservadas. Ver DEV_REPORT.md. Publicación, QA remota y pendientes previos de administrador/permisos no ejecutados.
