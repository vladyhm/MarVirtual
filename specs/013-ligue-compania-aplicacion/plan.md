# Plan — SPEC 013 Liga guiada de Compañía y Aplicación

**Fecha:** 2026-12-14 · America/Mexico_City
**Estado:** aprobado por el PO para desarrollo el 2026-12-14 mediante PO-013-DEV-001; Clarify C-013-01 resuelta. No es autorización de producción.
**Nivel:** L3.
**Destino propuesto:** Angular local y Mantarraya/SQL DEV por túnel documentado; producción excluida.

## Enfoque

Reutilizar el patrón de captura temporal ya vigente en altas de Compañía/Aplicación/Pantalla/Rol, adaptado a una relación existente. El clic en el conector Compañía–Aplicación abre el modo guiado; el cliente precarga IDs de selecciones estructuradas superiores y solicita únicamente los elementos faltantes. El usuario revisa el par y guarda una vez. Toda mutación se realiza mediante una operación soportada de Mantarraya y la base de datos; nunca desde Angular directamente.

## Arquitectura y datos

- **Angular:** `MarVirtualWeb/src/app/features/access-admin/`. Extender de forma focal el componente `entity-relationships` para exponer el inicio del ligue Compañía–Aplicación; coordinar el panel de captura en `access-admin-page` o componente dedicado según el patrón vigente.
- **API:** código oficial compartido Mantarraya en `D:\Proyectos\API_dev`. T002 comprobó que no hay operación compatible de escritura; implementar el contrato `contracts/company-application-link-v1.md` dentro del proveedor compartido, sin crear API separada.
- **SQL:** esquema DEV confirmado: `security.CompanyApplications` con PK `(GeneralCompanyId, ApplicationId)` y FK hacia `security.GeneralCompanies` / `security.Applications`. Implementar el SP de búsqueda/guardado/status necesario, sin modificar tablas o restricciones, y llamar solo mediante API parametrizada. No tocar REFA ni `Users`.
- **Seguridad:** autorización en servidor para consultar opciones y confirmar vínculo; validar actor y alcance sobre ambos extremos al Guardar. No confiar en el estado visual del botón ni en la selección cliente.
- **Consistencia:** comprobar existencia/estado y duplicados al momento de Guardar. La clave compuesta existente protege frente a duplicados bajo concurrencia; respuesta incierta consulta `POST /status` antes de repetir.
- **Vínculo inactivo/existente:** por C-013-01, solo entidades activas/autorizadas son elegibles; vínculo efectivo existente se informa sin duplicarlo; vínculo inactivo se informa sin reactivarlo ni insertar otro par por inferencia.
- **UI/alertas:** conservar contexto/historial mediante captura temporal existente. Alertas Default por semántica y token exactos. Precarga de ambas selecciones abre el resumen directamente; una selección faltante abre solo ese paso.
- **Visual:** cambio específico pedido: el conector de Compañía–Aplicación conserva su geometría y usa `bg-warning text-dark` mientras captura, con foco y nombre accesibles. Alertas usan `alert alert-info|warning|danger|success`; Success solo tras confirmación server-side. Mapa exacto: [`design-reference.md`](design-reference.md). Sin otros cambios visuales.

## Contexto técnico

- **Lenguajes/plataforma:** Angular/TypeScript estricto para MarVirtualWeb; API compartida Mantarraya según versiones/configuración vigentes.
- **Dependencias principales:** Angular `HttpClient`, componentes/servicios del dominio y autenticación/policies que ya soporta la plataforma; no agregar paquete/framework.
- **Persistencia:** SQL Server DEV mediante API y SP parametrizado; el esquema físico y la rutina de vínculo están pendientes de verificar.
- **Pruebas:** suite Angular existente, pruebas de contrato/API/SP y E2E de Faro vía runner oficial; Tester independiente L3.
- **Escala/alcance:** catálogo administrativo existente; no se fija volumen/latencia sin SLO vigente.
- **Restricciones:** no cliente→SQL, no producción, no API paralela, no cambios de esquema fuera de SDD revisado; conservar cambios existentes del repo.

## Constitución y gates

- Authz y validación de negocio quedan en el servidor; Angular facilita selección y UX.
- Mantarraya/API precede al E2E si se requiere operación nueva. Si hay proveedor modificado, el bloque incluye build/pruebas, paquete exacto, Preparar/Enviar solo a DEV según aprobación y verificación de ruta.
- Para tareas con SQL, realizar preflight SQL DEV autenticado e independiente. Si falla, bloquear solo tareas SQL dependientes y seguir las independientes.
- L3 exige Developer E2E funcional primero y QA L3 independiente después de que los gates de la candidata/fixture estén acreditados.
- El cambio de color amarillo/ámbar se limita al botón de ligue solicitado. Captura, elemento y clase/token están anotados en `design-reference.md`; la comparación computada es requisito de T014/T018 antes de READY_FOR_QA.

## Estructura elegida

- Angular: `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/`, `pages/` y `services/` según separación vigente.
- API: proyecto oficial compartido bajo `D:\Proyectos\API_dev`; el nuevo controlador/repository forman parte del proveedor vigente.
- SQL: procedimiento versionado en `API_dev/DataBase/RAG-MarVirtual/SPEC013/`; sin cambio de esquema.
- Evidencia y reportes del proceso: `handoffs/013-ligue-compania-aplicacion/`.

## Bloques funcionales

| Bloque | Entrega | Dependencias |
|---|---|---|
| B1 Alineación SDD e inventario | Clarify C-013-01 cerrada; esquema/permiso/operación de catálogo verificados; contrato y fixture sintético definidos | aprobación conjunta del paquete para implementación; preflight SQL DEV autenticado cuando aplique |
| B2 Proveedor y persistencia | endpoint o método compatible, guardado atómico/idempotente, authz, errores y pruebas de servidor | B1 y operación permitida en API/SQL DEV |
| B3 Interfaz guiada | botón activo, precarga de selección, selección faltante, resumen, Guardar/Cancelar, alertas | contrato proveedor disponible; referencia visual exacta |
| B4 E2E Developer | prueba real de vínculo nuevo desde Angular, vínculo único y lecturas por catálogo | B2/B3, preflight y fixture sintético propio |
| B5 Bordes y QA independiente | ya vinculado, IDs/estados inválidos, authz, cancel, fallo, reintento/concurrencia; Tester L3 | B4 y candidato DEV identificado |
| B6 Conciliación | matriz AC/TP/Tasks/reportes y recomendación; cierre solo PO | dictámenes Developer/Tester y residuales |

## Flujo de dependencias

B1 → B2 → B3 → B4 → B5 → B6. UI puede avanzar en tareas que no dependan del contrato cerrado; no se integra contra un contrato hipotético. La primera prueba funcional DEV debe ser el recorrido completo y validación del vínculo persistido, no build, HTTP ni pasos aislados.

## Operación y entrega

Angular local `http://localhost:4200`; API y SQL DEV por túnel documentado. Si una SPEC aprobada requiere cambios en API, cumplir secuencia de comparación con referencia Mac, build/tests, paquete, Preparar/Enviar DEV autorizado y cotejo de rutas. No producción, no commit/push sin autorización expresa. Desarrollo/testers crean fixtures sintéticos y registran cleanup exacto dentro de DEV conforme al workflow; no pedir permisos rutinarios al PO.
