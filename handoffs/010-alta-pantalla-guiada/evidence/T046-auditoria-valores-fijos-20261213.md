# T046 — auditoría de valores fijos relacionados con aplicaciones

Fecha: 2026-12-13 · America/Mexico_City  
Alcance: lectura estática del parser RAG de Mantarraya, controladores de alta de Roles/Pantallas y frontend Faro. No se modificó código ni se hicieron llamadas API/SQL.

## Resultado

Sí quedan referencias a aplicaciones concretas. La búsqueda de Pantallas ya captura nombres dinámicamente, pero otras rutas del asistente todavía contienen listas cerradas y pueden fallar para aplicaciones nuevas.

### Hallazgos que condicionan consultas del asistente

En `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs`:

| Ubicación | Valor fijo | Efecto potencial |
|---|---|---|
| `PreservesAgentIdentifiers` (aprox. líneas 523–528) | Lista `ELFARO`, `HINEBAAPP`, `HINEBA`, `REVANNCHA`, `TPREFACCIONES`, `TURNNO`; alias `EL FARO` | El control de preservación del filtro de aplicación solo reconoce esos nombres cuando valida una reformulación del agente. |
| `IsGroundedIntent` (aprox. líneas 584–591) | La misma lista | La validación de que la intención conserve el filtro no detecta nombres de aplicaciones nuevas. |
| `RestoreExplicitRoleUserFilters` (aprox. líneas 604–619) | Regex con la lista anterior | No restaura el filtro de una aplicación nueva si el agente omitió ese dato al reformular una consulta de usuarios por Rol. |
| `IsKnownApplicationCode` (aprox. líneas 1238–1258) | Lista cerrada de códigos | La ruta especializada de usuarios por Rol descarta aplicaciones fuera de esa lista. |
| `CanonicalizeApplicationQuery` (aprox. líneas 1449–1458) | Alias `Faro/El Faro → ELFARO`; `REVANCHA → REVANNCHA` | Normalización especial de dos nombres históricos; no es una lista completa, pero sí una excepción fija que debe cotejarse con el catálogo. |
| `TryResolveRoleScreensQuestion` (aprox. líneas 1652–1657) | Lista de códigos para inferir Aplicación desde descripción/sufijo de Rol | No infiere el ámbito de aplicaciones nuevas en esas formas abreviadas del nombre de Rol. |
| `TryResolveRoleDescriptionQuestion` (aprox. líneas 1905–1917) | Regex de respaldo con lista de aplicaciones | El patrón explícito “rol … en APP” tiene una ruta general, pero el fallback sin la palabra “aplicación” sigue limitado a nombres conocidos. |

Estos son los pendientes más relevantes para que el asistente sea dinámico en **todas** las consultas por Aplicación. No afectan necesariamente al patrón directo “pantallas de <aplicación>”, pero sí a validación de filtros, consultas de Roles/Usuarios y formas abreviadas.

### Valores fijos que tienen otra función

- `RagMarVirtualAccessPolicy.cs` y los controladores de alta de Roles/Pantallas verifican el identificador de aplicación de Faro (`ELFARO` y su GUID) y el rol `FARO_ADMIN`. Son límites de seguridad del portal administrativo; no deben eliminarse como parte de hacer dinámico el catálogo.
- `MarVirtualWeb/src/app/core/auth/auth-session.service.ts` y `features/login/services/dev-login-session.service.ts` usan `ELFARO` como aplicación del portal Faro al autenticar/refrescar sesión. Es configuración de identidad del cliente, no una lista de aplicaciones consultables.
- `entity-relationships.component.ts` muestra conteos fijos (`5 registradas`, `18 activas`, `13 definidos`, `93 globales`) y “TURNNO (prep.)”. Son datos de presentación susceptibles de quedar obsoletos; conviene obtener los conteos/estado de una fuente dinámica si ese panel debe representar datos actuales.
- Los nombres en `*.spec.ts` y `src/test-harness/spec007-integration` son fixtures/expectativas de pruebas. No gobiernan la aplicación de producción, aunque el test harness sí modela solo ciertos ejemplos.
- Códigos de relación, tipos de entidad, nombres de campos, rutas API y límites de longitud son contratos del dominio, no catálogos de aplicaciones; mantenerlos fijos es correcto.

## Recomendación

Siguiente cambio de bajo riesgo: sustituir las listas de `RagMarVirtualController` por extracción del filtro mencionado y validación/canonicalización contra el catálogo de Aplicaciones disponible al usuario; mantener explícitos los controles de seguridad de Faro y los contratos de dominio. Separar los conteos estáticos del panel en una mejora UI independiente. El código de autenticación/security no se debe generalizar sin un cambio de arquitectura y autorización de acceso.

## Límite de esta auditoría

La auditoría es estática y focalizada en valores de Aplicación en los flujos Faro/RAG y en el panel de relaciones. No afirma que todos los literales del repositorio sean incorrectos ni que los escenarios de consulta de Roles/Usuarios se hayan reproducido en DEV.
