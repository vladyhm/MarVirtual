# Reporte Development — SPEC 015 Liga guiada de Usuario y Rol

- **SPEC / bloque / Tasks / ejecución:** SPEC015; B1 proveedor y contrato, B2 API/SQL, B3 Angular; T001–T015 ejecutadas focalmente según evidencia abajo; T016–T019 pendientes.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-12-16 · America/Mexico_City.
- **Autorización, alcance, destino y límites:** instrucción directa del PO «Adelante con el desarrollo»; Angular local, Mantarraya y SQL DEV por túnel; producción excluida. No se crearon tablas, columnas, índices ni registros de negocio.
- **HMS:** SPEC015 · candidato API paquete SHA-256 `C4DEE07342B55A8B83EAAEB4714A1C47241467D9F4CA3F7B1D5A7BAF290147D7` · rutas API documentadas en el OpenAPI de DEV.
- **Archivos modificados e historial:** Angular añadió los modelos y servicio `user-role-link`; extendió `AccessAdminPage` y `EntityRelationshipsComponent`, junto con sus pruebas. Se corrigió que el conector Rol–Usuario se renderizara en el espacio de relación, manteniendo intacto el botón de alta de Rol. No se hizo commit.
- **API compartida:** HEAD local observado `229e198`; la copia activa de Mac se descargó aparte antes de editar (tar `Mantarraya-Mac-SPEC015-20261216.tar.gz`, SHA-256 `5266C42D0CA7EEB4270D0B43CEB5968ECB9204097C8AEC7453DAD70C1C7CAD08`). Se preparó staging con la base de la Mac y solo los archivos API de SPEC015; `Utilerias` y `Hineba.AlphaInventory` se conservaron desde esa misma copia. Build Release del staging terminó con 0 errores. `API_dev` contiene cambios ajenos preexistentes y se preservaron.
- **Proveedor y persistencia:** el API unificado incorpora el endpoint versionado `/api/RAG-MarVirtual/user-role-link/v1` con búsquedas, estado y guardado; el procedimiento nuevo es `MARVIRTUAL.UserRoleLink_v1`. La migración DEV reportó PASS después de comprobar base y principal. Consulta posterior de metadatos confirmó el procedimiento y los parámetros `@Action`, `@Query`, `@UserId`, `@RoleId`. Sin escrituras de negocio.
- **Paquete DEV:** `tmp/SPEC015-user-role-link-dev.tar.gz`; SHA-256 `C4DEE07342B55A8B83EAAEB4714A1C47241467D9F4CA3F7B1D5A7BAF290147D7`. `Preparar` PASS sin reemplazar servicio. Plan incluye publicación DEV; `Enviar` PASS y el runbook reportó Swagger validado con tag `mantarraya-dev:rel-c4dee07342b55a8b83eaaeb4714a1c47241467d9f4ca3f7b1d5a7baf290147d7`. OpenAPI GET devolvió HTTP 200 y expuso las cuatro rutas: `users/search`, `roles/search`, `status`, `save`. Durante el reinicio hubo un `curl: (52) Empty reply from server`; el runbook terminó validando Swagger y la consulta GET posterior fue correcta. No se verificó reversión real.
- **Telemetría verificable:** NO_DISPONIBLE.

## Handoff de candidato y preflight

- **Candidato exacto accesible:** Angular local `http://localhost:4200`; API observada por proxy/túnel DEV. Huella del paquete API indicada arriba. La salida del runbook atribuye la publicación a esa huella; no se inspeccionó contenedor ni producción.
- **Canal autorizado de cuentas comunicado:** lector local `A-CHAT` del QA runner; no se guardaron credenciales.
- **Datos sintéticos y procedimiento repetible de preparación/reinicio:** aún no preparados; el smoke usó una consulta sintética sin coincidencias, sin crear fixture.
- **Referencias visuales aprobadas:** comportamiento y estilos reutilizados de los conectores Compañía–Aplicación y Pantalla–Rol, documentados en `specs/015-ligue-usuario-rol/design-reference.md`.
- **Smoke breve y evidencia:** login rutinario A-CHAT `200`, historial permitido; el conector Rol–Usuario se mostró, abrió la pregunta de Usuario, POST de búsqueda devolvió `200` con cero coincidencias y Cancelar regresó al estado inactivo. Cero escrituras de negocio. Evidencia saneada: [`T015-readonly-smoke-result.json`](evidence/T015-readonly-smoke-result.json) y script reproducible [`T015-readonly-smoke.mjs`](evidence/T015-readonly-smoke.mjs).
- **Autorización negativa focal:** sin bearer, las cuatro rutas (`users/search`, `roles/search`, `status`, `save`) respondieron HTTP `401`; sin escrituras. Evidencia: [`T008-unauthenticated-routes.mjs`](evidence/T008-unauthenticated-routes.mjs).
- **Bloqueos y acción:** faltan fixtures sintéticos propios para el recorrido positivo que concede un rol y para membresía faltante. Development debe prepararlos con baseline/correlación/cleanup exactos; después completar T016–T019. No hay bloqueo de servicio activo.

| Verificación | Resultado | Evidencia y productor |
|---|---|---|
| Build Angular | PASS | `npm run build`; warnings existentes de `@import` y presupuestos; Development. |
| Tests focales Angular | PASS | 2 archivos, 68 pruebas; incluye que el botón de alta de Rol permanece y el conector Rol–Usuario inicia el flujo. |
| Build API staging Release | PASS | `dotnet build` en staging derivado del snapshot Mac; 0 errores, advertencias existentes de nulabilidad/feed. |
| Tests contractuales API/SP | PASS focal | SPEC015 30/30; regresión SPEC013 19/19 y SPEC014 31/31. Son verificaciones de contrato/fuente, no pruebas funcionales del SQL en DEV. |
| Rutas API sin sesión | PASS focal | Cuatro rutas respondieron 401 sin bearer; ningún cambio de datos. |
| Preflight/migración SQL DEV | PASS | contexto aprobado verificado en la conexión de instalación; SP y cuatro parámetros confirmados posteriormente. Solo DDL del procedimiento nuevo. |
| OpenAPI DEV | PASS | GET 200; cuatro rutas del contrato presentes. |
| Smoke funcional de búsqueda/cancelación | PASS focal de solo lectura | Login 200, users/search 200, respuesta vacía esperada, Cancelar; ningún Guardar. No acredita asignación positiva. |
| Pruebas API/SP funcionales, atomicidad, replay, concurrencia y rollback | NOT_RUN | No se ejecutaron; requieren fixture sintético y verificación postcheck. |
| Regresión funcional de HINEBA y Faro | PARTIAL | Contracts focales de SPEC013/014 y build; recorrido funcional HINEBA pendiente. |
| Imagen candidata/paquete DEV y versión activa | PASS focal | Hash/tag del despliegue y Swagger cotejados por runbook/OpenAPI; reversión no ejercitada. |
| Fixture/rollback | NOT_RUN | No hay fixture de negocio preparado ni rollback demostrado. |

## Estado por Tasks

| Tasks | Estado Development | Evidencia/faltante |
|---|---|---|
| T001 | PARTIAL | API previa no contenía ruta compatible; preflight SQL/mínimos permisos y esquema cotejados; OpenAPI actual confirma rutas tras despliegue. Falta matriz/documentación de Coordinator y prueba funcional de persistencia. |
| T005–T007 | Implementadas; validación parcial | Búsquedas, estado y save con policy Faro, IDs, SP parametrizado y transacción; contrato/source tests pasan. Falta ejecución positiva/negativa real y rollback. |
| T008 | PARTIAL | 30 aserciones contractuales/source y build; no hay pruebas funcionales de autorización, cruce, concurrencia o atomicidad del SP. |
| T009 | PASS | Build, paquete, Preparar, Enviar y OpenAPI de cuatro rutas en DEV. |
| T010–T014 | Implementadas; PASS focal de cliente | Precarga/búsqueda/revisión/cancelación/estado/Guardar y pruebas de cliente; build y 68 pruebas focales pasan. Smoke confirma connector y una búsqueda vacía. Falta recorrido positivo integrado y evaluación visual desktop/móvil. |
| T015 | PARTIAL | Login/preflight, OpenAPI y smoke de solo lectura ejecutados. No se fijó fixture ni se hizo asignación de prueba. |
| T016–T019 | NOT_RUN | Preparación de fixture, E2E, negativos/postchecks, cleanup y DEV_REPORT completo quedan pendientes. |
| T020–T023 | NOT_RUN | QA independiente, conciliación y cierre no iniciados. |

## Criterios, riesgos y estado

- **Criterios cubiertos focalmente:** contrato HTTP versionado, búsquedas de elegibilidad, selección estructurada en cliente, apertura/cancelación del flujo, presencia de rutas publicadas y respuesta de búsqueda vacía.
- **Pendientes obligatorios:** recorrido positivo desde Faro con asignación efectiva; creación de membresía faltante junto con UserRole; replay/idempotencia; estados no elegibles; autorización negativa; errores/rollback e incertidumbre; postchecks y cleanup; verificación visual y QA L3 independiente.
- **Riesgo principal:** el flujo puede compilar y contestar búsquedas pero no se ha demostrado aún que guarde la pareja esperada ni que revierte ambas filas ante un fallo. El DDL/SP no hizo escrituras de negocio; no declarar el criterio transaccional PASS.
- **Estado propuesto:** `IN_DEVELOPMENT`. No `READY_FOR_QA`, no QA L3 PASS y no cierre.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Preparar fixtures propios y completar TP-015-01/02 con postcheck/cleanup; luego ejecutar negativos y fault case seguro | Development | Listo tras reconciliar el gate documental; requiere baseline sintético exacto. | Ninguna para operaciones dentro del alcance DEV ya autorizado. |

El reporte y la evidencia no sustituyen el TEST_REPORT independiente ni el control de cierre de SPEC015.
