# Plan — SPEC 017

**Nivel L3** Concede acceso contextual a una compañía; requiere autorización y transacción. **Estado DRAFT**.

## Arquitectura
Angular → API Mantarraya → repositorio parametrizado → SP versionado → security.UserCompanyApplications. Reutilizar catálogo y relaciones existentes. Ninguna conexión SQL desde Angular. SP nuevo propuesto `MARVIRTUAL.UserCompanyApplicationLink_v1` para búsqueda, estado y guardado, sujeto a cotejo de convención y permisos SQL. Sin tablas nuevas.

## Secuencia de entrega
1. Tras aprobación conjunta, verificar fuente oficial API, esquema DEV y referencia visual. Preparar preflight SQL autenticado independiente y fixtures sintéticos aislados.
2. Implementar SP y pruebas de contrato/transacción en DEV; publicar solo en destino autorizado.
3. Implementar API y pruebas de autorización, elegibilidad, idempotencia y errores. Preparar candidata y comprobar rutas reales antes de integración.
4. Integrar conector y captura Angular. Limpiar estado al cancelar, guardar solo al confirmar y resolver incertidumbre por estado.
5. Development ejecuta pruebas focales y smoke sobre candidata exacta. Tester valida independientemente preflight, recorrido y regresión. Coordinator concilia evidencia y pendientes.

## Dependencias
SP y contrato proveen API; API publicada y cotejada provee integración Angular; candidata exacta, acceso QA y fixtures propios proveen QA L3. Documentar bloqueos por caso y continuar lo independiente. No publicar en producción, hacer commit o push sin orden expresa. La autorización de despliegue DEV se decide con la aprobación del paquete y destinos.

## Riesgos
Concurrencia sobre el mismo triple, desactivación entre revisión y guardado, selección residual, permisos insuficientes y pérdida de respuesta. Mitigar con validación transaccional, PK, estado explícito y recuperación sin escrituras ciegas. Los datos de evidencia serán sintéticos y el reinicio limitado a IDs propios.

