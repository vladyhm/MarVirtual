# Sustitución ImageSharp → SkiaSharp

Responsable: Development en este chat. Fecha: 2026-12-16T11:02:58.513759-06:00, America/Mexico_City. Estado: IN_PROGRESS. Nivel de riesgo: L3, por API compartida e imágenes firmadas de acceso TURNNO. No cambia SPEC014 seleccionada ni la Constitution.

## Autorización y alcance operativo aprobado

PO: «Vamos con SkiaSharp. Realiza la sustitución y valida que OCR, TURNNO e HINEBA sigan funcionando correctamente. Todavía no publiques la API en Azure».

Aplica la alternativa evaluada en VALIDACION_ALTERNATIVAS_Y_PRECIOS.md: código fuente oficial ../API_dev/Mantarraya.Auth.Api y sus pruebas; adaptador de imagen y paquetes nativos requeridos. Conservar bytes firmados, contratos y validaciones. Se incluye adaptación de RagData/REFA, consumidor compartido, para que la API completa compile y conserve miniaturas. No SQL, secretos, datos productivos, commit/push ni despliegue Azure. Tampoco Enviar a Mac: no se requiere cambiar servicios activos para ejecutar pruebas aisladas.

## Bloque y tareas

- SK-01: traer snapshot activo Mac a carpeta independiente y comparar antes del primer cambio; si falla la lectura, documentar bloqueo sin sobrescribir nada.
- SK-02: adaptador SkiaSharp y migración de consumidores/fixtures, preservando APIs.
- SK-03: pruebas ejecutables de orientación EXIF, formatos, corrupción, crop, alfa, límites, cancelación, firmas y tiempos OCR con dobles en memoria. Fixtures sintéticos propios y descartables, sin cuentas ni reset de SQL.
- SK-04: build Release, auditoría paquetes, regresiones existentes de OCR, TURNNO, HINEBA y Faro; validar binario nativo disponible en publicaciones por plataforma. Solo atribuir carga runtime a plataformas realmente ejecutadas.
- SK-05: DEV_REPORT y diff revisables, hashes y pendientes. No declarar QA independiente ni equivalencia OCR real con un proveedor simulado. Si no hay fotos/entorno autorizados para validar precisión real, registrar ese criterio pendiente, continuar lo independiente.

Casos/entorno: Windows .NET8 local, fixtures generados por test; sin llamadas remotas de OCR/Face ni escrituras de inventario. Resultado esperado por grupo: imágenes válidas y miniaturas correctas, rechazos equivalentes de inválidas, contenido firmado idéntico; presupuesto y cancelación preservados; suite focal sin regresiones. Development prepara y ejecuta; comprobación independiente L3 queda pendiente, sin autoatribuir QA PASS.

## Resultado Development — 2026-12-16T11:11:55.103698-06:00

Implementación terminada; verificación DEV PARCIAL. Build Release PASS, regresión focal 119/119, suite completa 322 PASS/12 FAIL en parser no modificado, auditoría sin vulnerabilidades reportadas y artefactos locales Linux x64/ARM64 generados. Sin ejecución Linux ni proveedores reales, sin QA independiente ni despliegue. Evidencia y acciones en DEV_REPORT.md.
