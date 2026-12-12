# Clarify — SPEC010 Alta guiada de Pantallas

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Estado:** completado sin preguntas de producto pendientes; SPEC/Plan/Tasks aprobados por el PO el 2026-12-10; gates técnicos siguen abiertos.  
**SPEC:** [spec.md](spec.md) · **Auditoría:** [audit-spec008-spec009.md](audit-spec008-spec009.md)

## Resultado del barrido

| Área | Estado | Decisión / tratamiento |
|---|---|---|
| Actor y objetivo | Claro | Administrador autenticado, con permiso de alta y alcance sobre la Aplicación elegida. |
| Flujo y estados | Claro | Elegir Aplicación, capturar Código/Ruta, revisar/corregir, confirmar explícitamente o cancelar; no insertar antes de Guardar. |
| Datos e identidad | Claro | ApplicationId existente, Code/Route requeridos, Title/SortOrder opcionales y límites/defaults del modelo actual; no RoleScreens. |
| Fallas y recuperación | Claro | Conflictos corregibles, cancelación segura, idempotencia y consulta de estado ante respuesta perdida. |
| Seguridad | Aclarada para el diseño; validación runtime pendiente | El PO designó `vladyhm@gmail.com` (alias QA `A-CHAT`) como identidad positiva con el rol usado en Compañías/Aplicaciones y confirmó que el alcance comprende las Aplicaciones activas. La revisión estática confirmó `FARO_ADMIN` en la sesión `ELFARO` y que el catálogo vigente expone globalmente Aplicaciones activas a ese administrador. SPEC010 aplica ese alcance; el proveedor Screen debe revalidar rol y estado activo. No se cambian grants ni se vuelve a preguntar qué cuenta/rol usar. |
| Integración | Parcial técnico | La inspección local no encontró write API de Screens ni selector dedicado. Confirmar operación vigente; si falta, proponer contrato versionado y proveedor antes del consumidor. |
| Visual | Parcial de referencia | El patrón visual está definido, pero hace falta captura exacta aprobada y mapa de piezas para `READY_FOR_DEV`. |
| Codificación, scroll y cambio de consulta a flujo | Claro | Se incluyen AC-010-10/12 a partir de los reportes del PO sobre acentos dañados, chat que no baja al mensaje nuevo y estado viejo al comenzar un alta tras una consulta. |
| Calidad y operación | Claro | L3, primer E2E real en DEV, Tester independiente, preflight SQL si aplica y publicación DEV solo en el alcance aprobado posterior. |

## Decisiones registradas

1. No se necesita pregunta adicional de producto para redactar el Plan y Tasks.
2. Permiso, alcance, selector/write/status API, visual exacto y preflight son gates verificables de ingeniería/preparación. No se resuelven suponiendo ni se trasladan al PO como tarea rutinaria.
3. La autorización del PO del 2026-12-10 cubre implementación y QA declarados en DEV tras cerrar gates, usando conexiones rutinarias existentes; la instrucción permanente cubre publicar el API a DEV al completar desarrollo aprobado. Producción y cambios fuera del SDD no están autorizados.
4. Se conserva la prioridad del PO: AC-010-01 será la primera prueba funcional de DEV y la primera prueba independiente de Tester tras el handoff L3; los bordes vienen después.

## Salida

Clarify está completo. No quedan decisiones funcionales críticas abiertas que impidan revisar Plan/Tasks. El PO aprobó SPEC/Plan/Tasks y plan de pruebas el 2026-12-10; el estado operativo es `APPROVED / PREPARATION_IN_PROGRESS / NOT READY_FOR_DEV` mientras se cierran los gates técnicos documentados.
