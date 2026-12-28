# Correcciones del parser del chat — bloque PAR-01

Fecha: 2026-12-16T11:17:23.912255-06:00, America/Mexico_City. Responsable: Development en este chat. Estado: IN_PROGRESS. Nivel L3 por conservación de alcance/filtros en consultas de administración.

PO autoriza: «Corrige los 12 fallos del parser del CHAT y vuelve a ejecutar las pruebas. Todavía no publiques la API en Azure».

Destinos: fuente oficial ../API_dev, resolutores de intención/gramática y pruebas existentes. Mantener sustitución SkiaSharp y árbol previo, contratos HTTP/SQL, autorización, datos y filtros explícitos. Sin SQL, cambios de permisos, Foundry remoto, Enviar, publicación Azure, commit/push ni cierre de SPEC.

Tareas: PAR-01 comparar snapshot Mac antes del cambio; PAR-02 corregir precedencia, etiquetas y filtros dinámicos sin listas fijas; PAR-03 ejecutar regresión parser y suite completa más suite de imágenes tras los cambios; PAR-04 reportar evidencia de candidato y límites. Fixtures sintéticos en memoria, sin cuentas ni reset de negocio. Criterios: 12 casos originales corregidos, sin ampliar consultas por pérdida de filtro ni elegir identidades ambiguas; build y pruebas verificadas. No confundir tests de proveedor simulado con comportamiento Foundry/SQL/Azure real. QA independiente no se sustituye por estas comprobaciones DEV.

## Resultado — 2026-12-16T11:28:05.524423-06:00

Implementación y pruebas locales PASS. Suite completa 335/335, sin fallos; códigos de catálogo dinámicos y SkiaSharp preservado. Evidencia en DEV_REPORT.md y RESULTADO.json. Sin publicación, SQL, permisos, commit/push ni cierre. Integración y QA independiente siguen siendo comprobaciones distintas.
