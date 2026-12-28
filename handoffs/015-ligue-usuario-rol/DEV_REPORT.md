# Reporte Development — SPEC 015 Liga guiada de Usuario y Rol

- **SPEC / bloque / Tasks / ejecución:** SPEC015; B1 proveedor y contrato, B2 API/SQL, B3 Angular, B4 E2E; T001–T019 con evidencia de Development abajo. Tester ejecutó QA focal T020–T021; ver dictamen independiente en `TEST_REPORT.md`.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-12-16 · America/Mexico_City.
- **Autorización, alcance, destino y límites:** instrucción directa del PO «Adelante con el desarrollo»; Angular local, Mantarraya y SQL DEV por túnel; producción excluida. No se crearon tablas, columnas, índices ni registros de negocio.
- **HMS:** SPEC015 · candidato API paquete SHA-256 `C4DEE07342B55A8B83EAAEB4714A1C47241467D9F4CA3F7B1D5A7BAF290147D7` · Angular local `MarVirtualWeb/src` árbol SHA-256 `E2DA59D23B35E1839EF6E66375ED355B145C75E0B09BB77A70A1818CE75A313B`; repo HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a` con worktree sucio preexistente; no commit.
- **Archivos modificados e historial:** Angular añadió los modelos y servicio `user-role-link`; extendió `AccessAdminPage` y `EntityRelationshipsComponent`, junto con sus pruebas. Se corrigió que el conector Rol–Usuario se renderizara en el espacio de relación, manteniendo intacto el botón de alta de Rol. No se hizo commit.
- **API compartida:** HEAD local observado `229e198`; la copia activa de Mac se descargó aparte antes de editar (tar `Mantarraya-Mac-SPEC015-20261216.tar.gz`, SHA-256 `5266C42D0CA7EEB4270D0B43CEB5968ECB9204097C8AEC7453DAD70C1C7CAD08`). Se preparó staging con la base de la Mac y solo los archivos API de SPEC015; `Utilerias` y `Hineba.AlphaInventory` se conservaron desde esa misma copia. Build Release del staging terminó con 0 errores. `API_dev` contiene cambios ajenos preexistentes y se preservaron.
- **Proveedor y persistencia:** el API unificado incorpora el endpoint versionado `/api/RAG-MarVirtual/user-role-link/v1` con búsquedas, estado y guardado; el procedimiento nuevo es `MARVIRTUAL.UserRoleLink_v1`. La migración DEV reportó PASS después de comprobar base y principal. Consulta posterior de metadatos confirmó el procedimiento y los parámetros `@Action`, `@Query`, `@UserId`, `@RoleId`. Sin escrituras de negocio.
- **Paquete DEV:** `tmp/SPEC015-user-role-link-dev.tar.gz`; SHA-256 `C4DEE07342B55A8B83EAAEB4714A1C47241467D9F4CA3F7B1D5A7BAF290147D7`. `Preparar` PASS sin reemplazar servicio. Plan incluye publicación DEV; `Enviar` PASS y el runbook reportó Swagger validado con tag `mantarraya-dev:rel-c4dee07342b55a8b83eaaeb4714a1c47241467d9f4ca3f7b1d5a7baf290147d7`. OpenAPI GET devolvió HTTP 200 y expuso las cuatro rutas: `users/search`, `roles/search`, `status`, `save`. Durante el reinicio hubo un `curl: (52) Empty reply from server`; el runbook terminó validando Swagger y la consulta GET posterior fue correcta. No se verificó reversión real.
- **Telemetría verificable:** NO_DISPONIBLE.

## Handoff de candidato y preflight

- **Candidato exacto accesible:** Angular local `http://localhost:4200`; API observada por proxy/túnel DEV. Huella del paquete API indicada arriba. La salida del runbook atribuye la publicación a esa huella; no se inspeccionó contenedor ni producción.
- **Canal autorizado de cuentas comunicado:** lector local `A-CHAT` del QA runner; no se guardaron credenciales.
- **Datos sintéticos y procedimiento repetible de preparación/reinicio:** cuatro fixtures propias preparadas, con receipts exactos y procedimientos reproducibles; se usaron para asignación positiva/replay, Cancelar, elegibilidad, membresía inactiva, inconsistencia controlada, revalidación pre-Guardar, concurrencia y rol en otra Aplicación activa. Cleanup exacto con postcheck completado; evidencia `T019-cleanup-1797463845984.json` y `T019-cross-app-cleanup-A467ACFD3318410E9F51BD1ACD9DDF83.json`.
- **Referencias visuales aprobadas:** comportamiento y estilos reutilizados de los conectores Compañía–Aplicación y Pantalla–Rol, documentados en `specs/015-ligue-usuario-rol/design-reference.md`.
- **Smoke breve y evidencia:** login rutinario A-CHAT `200`, historial permitido; el conector Rol–Usuario se mostró, abrió la pregunta de Usuario, POST de búsqueda devolvió `200` con cero coincidencias y Cancelar regresó al estado inactivo. Cero escrituras de negocio. Evidencia saneada: [`T015-readonly-smoke-result.json`](evidence/T015-readonly-smoke-result.json) y script reproducible [`T015-readonly-smoke.mjs`](evidence/T015-readonly-smoke.mjs).
- **Autorización negativa focal:** sin bearer, las cuatro rutas (`users/search`, `roles/search`, `status`, `save`) respondieron HTTP `401`; sin escrituras. Evidencia: [`T008-unauthenticated-routes.mjs`](evidence/T008-unauthenticated-routes.mjs).
- **Bloqueos y acción:** no hay fixture residual ni bloqueo de servicio activo. TP-015-11 permanece `BLOCKED/NOT_RUN`: no se encontró método seguro para forzar un error después de iniciar la transacción sin cambiar esquema/triggers/permisos/datos ajenos; tampoco se probó respuesta perdida después del commit.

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
| Asignación positiva, membresía faltante, replay y concurrencia | PASS focal DEV | T017: `201 CREATED` para ambos casos; replay devuelve `ASSIGNED` sin botón Guardar; dos Guardar concurrentes devuelven `201 CREATED` + `200 ALREADY_ASSIGNED`; postchecks: una membresía y un UserRole por pareja, perfiles intactos. Evidencia `T017-positive-*`, `T017-postcheck-*`, `T018-concurrent-*`. |
| Alcance de Roles entre aplicaciones | PASS focal DEV | El catálogo devolvió un Rol con pantalla activa de una segunda Aplicación; la asignación creó la membresía en la Aplicación derivada del Rol, dejó cero membresías en la primera y conservó el perfil global. Evidencia `T018-cross-app-*`; cleanup exacto PASS en `T019-cross-app-cleanup-*`. |
| Elegibilidad de usuario/rol, revalidación de pantalla antes de Guardar | PASS focal DEV | Búsqueda excluye cuenta inactiva, bloqueada, eliminada, correo no activado y SalesActivationStatus distinto de 1; rol sin pantalla activa no aparece; al retirar temporalmente la única pantalla de fixture, Guardar es rechazado `404 ENTITY_NOT_ELIGIBLE`, cero filas nuevas; se restauró la pantalla. Evidencias `T018-user-eligibility-*`, `T018-eligibility-*`, `T018-screen-revoked-*`. |
| Membresía inactiva e inconsistencia previa | PASS focal DEV | Save rechaza con `409 MEMBERSHIP_INACTIVE` y `409 INTEGRITY_CONFLICT`; no reactiva ni repara; postchecks confirman cero UserRoles; la inconsistencia temporal propia se restauró a baseline. Evidencias `T018-inactive-*`, `T018-integrity-*`. |
| Autorización | PASS focal DEV | A-SIN-CHAT autenticó HTTP 200 y recibió 403 en las cuatro rutas; pruebas sin bearer ya citadas recibieron 401. Evidencias `T018-authz-*`, `T008-unauthenticated-routes.mjs`. |
| Cancelación y estilos responsivos de alerta | PASS focal / parcial | Cancelar antes de Guardar generó cero requests y dejó sin membresía/UserRole al usuario sin membresía. La alerta Warning usa clase PreClinic `alert-warning` en 1280×800 y 390×844; Save oculto, sin overflow horizontal. Evidencias `T018-cancel-*`, `T018-alert-*`. Falta comparación visual completa de Tester y revisión integral de teclado/todas las variantes. |
| Fallo provocado dentro de transacción / respuesta incierta posterior al commit | BLOCKED / NOT_RUN | No se alteraron esquema, triggers, permisos ni datos ajenos para inyectar el fallo. El método seguro no está disponible en este entorno; el criterio sigue abierto. No se probó pérdida de respuesta tras commit. |
| Regresión funcional de HINEBA y Faro | PARTIAL | Contracts focales de SPEC013/014 y build; recorrido funcional HINEBA pendiente. |
| Imagen candidata/paquete DEV y versión activa | PASS focal | Hash/tag del despliegue y Swagger cotejados por runbook/OpenAPI; reversión no ejercitada. |
| Fixture/cleanup/rollback | PASS fixture y cleanup; rollback NOT_RUN | Cuatro fixtures propios eliminados con postchecks y receipts exactos. El rollback ante una falla provocada sigue sin método seguro y no se declara probado. |

## Estado por Tasks

| Tasks | Estado Development | Evidencia/faltante |
|---|---|---|
| T001 | PASS focal | API previa no contenía ruta compatible; preflight SQL/mínimos permisos y esquema cotejados; OpenAPI actual confirma cuatro rutas tras despliegue. La matriz QA se concilia en CURRENT_TASK. |
| T005–T007 | Implementadas; validación parcial | Búsquedas, estado y save con policy Faro, IDs, SP parametrizado y transacción; contrato/source tests pasan. Falta ejecución positiva/negativa real y rollback. |
| T008 | PARTIAL | 30 aserciones contractuales/source y build; no hay pruebas funcionales de autorización, cruce, concurrencia o atomicidad del SP. |
| T009 | PASS | Build, paquete, Preparar, Enviar y OpenAPI de cuatro rutas en DEV. |
| T010–T014 | Implementadas; PASS focal de cliente | Precarga/búsqueda/revisión/cancelación/estado/Guardar; build Angular y suite actualizada 18 archivos/201 pruebas PASS. Tester confirmó luego el E2E focal y el retest visual responsive del conector, según TEST_REPORT. |
| T015 | PARTIAL | Login/preflight, OpenAPI y smoke de solo lectura ejecutados. No se fijó fixture ni se hizo asignación de prueba. |
| T016 | PASS | Tres fixtures sintéticas aisladas y una fixture cross-app, IDs/baseline en receipts `T016-fixture-*.json` y `T018-cross-app-fixture-*.json`; sin credenciales almacenadas. Cleanup exacto PASS. |
| T017 | PASS focal DEV | E2E Faro/API/SQL de asignación nueva y creación de membresía faltante, replay y postcheck; `T017-positive-*`, `T017-postcheck-*`. |
| T018 | PARTIAL | Ejecutados positivos/replay/concurrencia, rol de otra Aplicación activa, banderas de elegibilidad, autorización, membresía inactiva, inconsistencia, revocación de pantalla antes de Guardar, Cancelar y alerta responsiva; queda TP-015-11 `BLOCKED/NOT_RUN`, Aplicación inactiva no ejercitada y verificación visual/teclado integral para Tester. Evidencia `T018-*.json`. |
| T019 | PASS | DEV_REPORT actualizado con candidato, alcances, resultados y residuales. Snapshot previo `snapshots/DEV_REPORT-v001.md`. |
| T020–T021 | QA Tester `PARTIAL` | Resultados independientes y límites en `TEST_REPORT.md`; no es PASS QA L3. |
| T022 | Coordinator `DONE` | Conciliación inicial registrada en CURRENT_TASK y TEST_REPORT; residual TP-015-11 y QA parcial preservados. |
| T023 | `PENDIENTE` | No se ha emitido orden formal de cierre. |

## Criterios, riesgos y estado

- **Criterios cubiertos focalmente:** contrato HTTP versionado, búsquedas de elegibilidad, selección estructurada en cliente, apertura/cancelación del flujo, presencia de rutas publicadas y respuesta de búsqueda vacía.
- **Pendientes obligatorios:** TP-015-01 no confirmó login/acceso efectivo del usuario asignado; TP-015-05 Aplicación inactiva no ejercitada; TP-015-11 rollback/error incierto no comprobado. El QA independiente T020–T021 está parcial y documentado por Tester.
- **Riesgo principal:** el camino exitoso, carrera concurrente, rechazo de estados no elegibles e idempotencia tienen evidencia DEV. La reversión de un fallo después de iniciar la transacción y la respuesta perdida tras commit siguen sin demostración; no declarar el criterio de atomicidad global completo.
- **Estado Development:** resultados focales positivos, corrección visual y cleanup exacto completados; Tester ya inició QA focal. No QA L3 PASS ni cierre.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Conciliar T020–T021 y conservar residuales | Coordinator | Tester reportó QA parcial; TP-015-11 bloqueado por no existir inyección segura y TP-015-01/05 mantienen cobertura faltante. | Ninguna para la conciliación; cierre requiere orden PO. |

El reporte y la evidencia no sustituyen el TEST_REPORT independiente ni el control de cierre de SPEC015.

## Addendum Development — diagnóstico de Rol no elegible en precarga

- **Fecha/hora:** 2026-12-16 18:40 · America/Mexico_City.
- **Hallazgo:** el chip de RUTTO WEB mostraba `Operador`, pero SPEC015 deja el Rol `Pendiente` porque el flujo solo admite Roles de Aplicaciones activas con al menos una pantalla activa.
- **Cotejo de solo lectura DEV:** `security.Roles` contiene `Operador` (Id `1064`) en RUTTO WEB; su conteo de pantallas activas es `0`. El endpoint `/roles/search` devuelve cero resultados para `Operador` y solo devuelve roles elegibles para RUTTO WEB. Evidencia saneada: `evidence/T021-role-catalog-diagnostic.json` y `evidence/T021-role-catalog-readonly.json`. No se modificó ningún Rol, Pantalla ni relación.
- **Corrección cliente:** la alerta de precarga ahora explica que un Rol asignable requiere Aplicación activa y al menos una Pantalla activa, e indica revisar Rol–Pantalla o elegir otro Rol. La respuesta de búsqueda vacía también explica el mismo requisito. No se cambió la regla de elegibilidad ni el API.
- **Prueba agregada:** SPEC015 valida que un chip de Rol no elegible mantiene el Usuario seleccionado, deja Rol pendiente, muestra la alerta y no llama `status` ni `save`.
- **Verificación:** `npm run build` PASS; `npm run test -- --watch=false` PASS (18 archivos, 202 pruebas). Permanecen warnings existentes de `@import` y presupuesto del bundle. `ng serve` está activo en `http://127.0.0.1:4200`.
- **Candidato Angular local:** hash SHA-256 determinista del árbol `MarVirtualWeb/src`: `6031B718E20DD992C3BFFF1AADC38F6700F9600E8E28A8F7DF1C8C48A551B226`. API permanece en su paquete publicado previamente; este cambio no requirió un nuevo envío.

## Addendum Development — corrección visual del conector activo

- **Fecha/hora:** 2026-12-16 17:55 · America/Mexico_City.
- **Hallazgo recibido desde QA:** el botón entre Roles y Usuarios añadía `bg-warning text-dark` al activarse, pero los estilos del tema PreClinic dejaban fondo translúcido/transparente y texto claro. El primer reporte Tester y `evidence/T021-connector-style-failure.json` conservaron el estado observado.
- **Corrección:** regla específica en `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss` para el estado `.relationship-connector.btn-outline-warning.bg-warning`, con texto oscuro y fondo/borde Warning explícitos. No cambia tamaño, posición, tabulación ni otros elementos.
- **Verificación Development:** `npm run build` PASS. Suite Angular `npm run test -- --watch=false`: 18 archivos y 201 pruebas PASS. El intento adicional de `--browsers=ChromeHeadless` no aplica al proveedor Vitest del proyecto y se descartó; la ejecución válida arriba terminó sin errores. Quedan warnings existentes de imports y budgets.
- **Candidato Angular local servido tras reiniciar `ng serve`:** árbol `MarVirtualWeb/src` SHA-256 `CBA720EC6E21BCFA684B20C1A10E05DD88FB17F14CDEA85F6DD56DEB386E2637`. API permaneció en el paquete ya publicado DEV `C4DEE07342B55A8B83EAAEB4714A1C47241467D9F4CA3F7B1D5A7BAF290147D7`; no hubo nuevo envío API.
- **Retest independiente:** Tester midió `aria-pressed=true`, `rgb(255, 193, 7)` de fondo/borde y `rgb(10, 27, 57)` de texto; foco Warning visible. Capturas desktop 1440×900 y móvil 390×844 en `T021-connector-retest-*`; resultado `PASS` en `T021-visual-connector-retest.json`. El dictamen QA global permanece parcial por TP-015-01/05/11 y no cambia por este arreglo.
- **Snapshot:** `snapshots/DEV_REPORT-v002-pre-connector-fix.md` SHA-256 `52E137956D3FE7966253BD3D6B49FD6C2FEFDA53033155B065801861FEB48C8D`.
