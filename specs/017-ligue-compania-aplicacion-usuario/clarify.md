# Clarify — SPEC 017

| ID | Decisión | Estado |
|---|---|---|
| C-017-01 | Usar la tabla existente UserCompanyApplications como destino final. | Confirmada por PO |
| C-017-02 | No crear otra tabla si basta el SP y la API; reutilizar el patrón visual de ligues. | Confirmada por PO |
| C-017-03 | Solo entidades activas y autorizadas, sin duplicar ni reactivar implícitamente. | Regla propuesta por continuidad con SPEC013; requiere aprobación del paquete 017 |
| C-017-04 | Exigir compañía–aplicación y usuario–aplicación activos antes del triple; no crear relaciones base. | Regla derivada de claves y propuesta para aprobación |
| C-017-05 | Seleccionar compañía, aplicación y usuario; precargar selecciones compatibles y confirmar con Guardar. | Propuesta conforme al diagrama y patrón solicitado |
| C-017-06 | Si la relación está inactiva, informar conflicto y derivar a un flujo separado. | Propuesta para aprobación |

No se identificó una decisión adicional imprescindible para redactar Plan y Tasks. Las propuestas quedan sujetas a aprobación conjunta antes de implementar.

