# Research — SPEC 014 Liga guiada de Rol y Pantalla

**Fecha:** 2026-12-15 · America/Mexico_City  
**Método inicial:** revisión documental y OpenAPI. Los hallazgos iniciales se complementaron en T001–T003 con snapshot API DEV, GET OpenAPI y preflight SQL/metadatos read-only, documentados en `handoffs/014-ligue-rol-pantalla/DEV_REPORT.md`.

## Hallazgos

| Área | Evidencia documental/observada | Implicación |
|---|---|---|
| Rol | SPEC011/research y data-model documentan `security.Roles.Id` como `int IDENTITY`, `ApplicationId` como FK de Aplicación y unicidad `(ApplicationId, Name)`. El modelo listado no acredita una columna de estado. | No inventar actividad del Rol; validar el estado real en T002. |
| Pantalla | SPEC010/data-model documenta `security.Screens.Id` `int IDENTITY`, `ApplicationId uniqueidentifier`, `Code`, `Route`, `Title`, `IsActive` y default activo. | Selector debe filtrar Pantallas activas; Confirm vuelve a verificarlo. |
| Relación | SPEC012/data-model documenta `security.RoleScreens` con PK `(RoleId, ScreenId)`. No acredita un estado propio de la relación ni FK compuesta que fuerce la Aplicación. | PK natural permite evitar duplicados; revisar FKs y validar en servidor que `Role.ApplicationId = Screen.ApplicationId`. |
| Autorización | SPEC013/contrato usa sesión Faro, `FARO_ADMIN` en `ELFARO` y revalidación server-side. | Usar policy vigente, pero T002 debe confirmar su alcance específico al asignar permisos. |
| Patrón UI | SPEC013 conserva conector, selección superior, panel izquierdo, resumen, Guardar/Cancelar y Default Alerts. | Reutilizar componentes/clases actuales; sin rediseño. |
| API DEV | GET Swagger de RAG-MarVirtual observado HTTP 200; no aparecen rutas de Role–Screen. | El proveedor HTTP probablemente requiere nuevas rutas versionadas dentro de Mantarraya; verificar fuente activa antes de fijar contrato definitivo. |
| Persistencia | SPEC013 usa un SP parametrizado para el vínculo y estado consultable. RoleScreens tiene un par compuesto; el estado de la relación representa su existencia actual. | Preferir operación del proveedor compartido y consulta de estado por pareja; no agregar almacenamiento temporal si la clave natural basta y la investigación lo confirma. |

## Riesgos y controles

- **Asignación cruzada entre aplicaciones:** comprobar ambas `ApplicationId` en el SP/operación atómica y rechazar sin insertar.
- **Exposición/uso de Rol o Pantalla no elegibles:** filtrar búsquedas con policy y repetir validación al guardar.
- **Duplicados por concurrencia o reintento:** conservar PK compuesta; traducir conflicto a `ALREADY_LINKED`; consultar `/status` ante resultado incierto.
- **Cambio visual accidental:** limitar el cambio al conector Rol–Pantalla en su estado activo y reutilizar alertas Default.
- **Contrato incompatible:** API/proveedor precede al consumidor; cotejar OpenAPI de la misma entrega antes del E2E.

## Resultados efectivos T001–T003

- El OpenAPI DEV está accesible (HTTP 200, 40 rutas de `RAG-MarVirtual`) pero no publica búsqueda/estado/guardado Role–Screen; no hay selector REST dedicado.
- La API activa comparada no tiene controlador/repositorio Role–Screen. Los patrones compartidos de autorización y Company–Application comparan idénticos en los dos árboles; `API_dev` conserva diferencias preexistentes no relacionadas.
- El preflight SQL autenticado confirmó `MarVirtualDb_Dev`/`marvirtual_dev`. Los metadatos, FKs/índices y permisos mínimos efectivos se detallan en DEV_REPORT. La base no fuerza la igualdad de ApplicationId, Roles no tiene estado, y RoleScreens posee PK natural más FKs individuales.
- Se cerró el contrato v1 como una ruta nueva y un SP nuevo en la base de datos existente. No se requieren tablas ni permisos nuevos.

No se ejecutaron requests de negocio, escrituras SQL, cambios de producto, pruebas funcionales ni publicación. El siguiente paso es implementar y probar el proveedor conforme a A-014-01.
