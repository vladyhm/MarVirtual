# Q023 — Inventario de reglas deterministas (T071)

**Fecha/zona:** 2026-12-04 · America/Mexico_City  
**Fuente inspeccionada:** `D:\Proyectos\API_dev\Mantarraya.Auth.Api` en la candidata Q023 r4.  
**Propósito:** retirar sólo una ruta duplicada que competía con la política explícita de límites Q023; conservar los resolvers previos y sus comportamientos fuera de la cobertura del parser central.

| Estado | Archivo / símbolo | Patrón y operación | Decisión y reemplazo | Regresión |
|---|---|---|---|---|
| MANTENER (parser central) | `Services/RagChatCatalogLanguage.cs` · `ParseRelation` | Relaciones Q023; normaliza verbos/entidades, dirección, anclas y filtros; resuelve nombres/acentos de la consulta | Primera capa determinista para las relaciones estructuradas admitidas; produce intención tipada. Las relaciones fuera del modelo producen explicación local, sin Foundry ni consulta relacional. | `Spec006Q023RelationTests`; matriz Q023 T070 |
| MANTENER (compatibilidad) | `Controllers/Rag/RagMarVirtualController.cs` · `TryResolveApplicationScreensQuestion` | Formas históricas de pantallas por aplicación | Resolver heredado queda como fallback para expresiones aún no cubiertas por `ParseRelation`; no retirar mientras las regresiones históricas lo cubran. | `RagMarVirtualExplorerTests`; suites SPEC006/SPEC005/SPEC004 |
| MANTENER (compatibilidad) | `Controllers/Rag/RagMarVirtualController.cs` · `TryResolveCompanyApplicationsQuestion` y familia de resolvers previos | Consultas históricas compañía↔aplicaciones, pantalla↔roles, rol↔usuarios y usuario↔roles/dispositivos | Se conserva como fallback después del parser central. Cada operación mantiene su código de relación, sentido, filtros y guardas actuales. | Matriz Q022 y suites SPEC006/SPEC005/SPEC004 |
| MANTENER (semántica diferenciada) | `Controllers/Rag/RagMarVirtualController.cs` · resolvers de seguimiento/contexto, email/teléfono, homónimos y detalle de rol | Seguimientos aprobados, datos de contacto, desambiguación y descripción | No equivalen a una relación Q023 general; preservan comportamiento funcional ya existente y contexto autorizado. No se convierten en alias de relaciones nuevas. | Regresiones Chat68/Q020/Q022 y tests focales de controlador |
| REEMPLAZAR/RETIRAR | `Controllers/Rag/RagMarVirtualController.cs` · `TryResolveDeviceOwnerQuestion` y su invocación en la cadena determinista | «¿A qué usuario corresponde/pertenece el dispositivo X?» antes podía intentar `USER_DEVICE/RIGHT_TO_LEFT`, usando un atributo del registro como si fuera su identidad | Se retiró la invocación y el resolver legado. `ParseRelation` clasifica la consulta como límite local: Faro no tiene un identificador aprobado para localizar al usuario por un registro de dispositivo. No envía a Foundry ni consulta el SP. | `Spec006Q023RelationTests`: `Dime usuarios del dispositivo versión QA-3.4` → explicación local; regresión actualizada en `RagMarVirtualExplorerTests`; suites Q023, SPEC006, SPEC005, SPEC004 post-limpieza |
| FUERA_DE_ALCANCE | Búsqueda inversa dispositivo→usuario basada en versión, `InstallationId`, token o PK interno | Cualquier inferencia que localice al usuario a partir de versión o de un identificador privado/no aprobado | No hay reemplazo por otra consulta ni exposición de claves. La respuesta ofrece registros asociados a un usuario identificado, que es la dirección autorizada. | Caso negativo Q023; debe conservar Foundry=0 y no ejecutar relación no autorizada |

## Verificación posterior a la limpieza

- `dotnet build API.Tests --no-restore`: PASS, 0 errores (62 advertencias preexistentes).
- `Spec006Q023RelationTests`: 5/5 PASS.
- SPEC006: 53/53 PASS.
- SPEC005: 35/35 PASS.
- SPEC004: 7/7 PASS.
- Salidas: `handoffs/006-portapapeles-visual-chat/evidence/DEV-Q023-T070-build-20261204.txt`, `DEV-Q023-T070-Q023-20261204.txt`, `DEV-Q023-T070-SPEC006-20261204.txt`, `DEV-Q023-T070-SPEC005-20261204.txt`, `DEV-Q023-T070-SPEC004-20261204.txt`.

**Límite:** el éxito de estas pruebas de código no demuestra integración HTTP. El smoke real autenticado de una relación contra API DEV está fallando con HTTP 500 y requiere inspeccionar la excepción del contenedor antes de declarar T072 PASS o `READY_FOR_QA`.
