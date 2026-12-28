# DEV_REPORT — SPEC 014 Liga guiada de Rol y Pantalla

**Actualizado:** 2026-12-16 · America/Mexico_City  
**Nivel:** L3 · **Estado:** desarrollo activo; candidato publicado en `mantarraya-dev`; QA L3 independiente pendiente.  
**Autorización:** A-014-01; DEV/API/SQL DEV y publicación cubiertos. Producción, commit, push y cierre excluidos.

## Implementación y entrega

- Se añadieron en Angular el modelo/servicio `role-screen-link-v1` y el flujo guiado en el panel izquierdo. Solo se activa el conector entre Pantallas y Roles; permite reutilizar selecciones superiores por ID, buscar el faltante con restricción de Aplicación, revisar, consultar estado, guardar si está `MISSING`, cancelar y recuperar el resultado. `LINKED` no muestra Guardar. Alerts usan las variantes Default de la plantilla.
- API Mantarraya: `POST /api/RAG-MarVirtual/role-screen-link/v1/{roles/search,screens/search,status,save}`, con `RagMarVirtualAdmin` y validación de sesión/ELFARO/FARO_ADMIN en servidor. Búsquedas limitadas a 50; IDs numéricos; Aplicación activa, misma ApplicationId y Pantalla activa revalidadas antes de guardar.
- SQL DEV: `MARVIRTUAL.RoleScreenLink_v1` implementa búsquedas, estado y `SAVE` transaccional serializable/idempotente. No se modificaron tablas ni permisos.
- Preflight/migración: contexto `MarVirtualDb_Dev`/`marvirtual_dev` verificado; el SP se creó/actualizó en la misma sesión controlada y su existencia se confirmó. El preflight de fixture confirmó INSERT/DELETE en Roles, Screens y RoleScreens; el resultado quedó en la salida del ejecutor, no en un archivo de evidencia independiente.
- API release build: 0 errores, 53 advertencias. Empaque desde el snapshot activo de Mac, con solo los cambios SPEC014 y el registro DI requerido; referencia y SHA del snapshot constan en el historial del turno de desarrollo. La fuente local API conservó sus cambios previos sin commit.
- Paquete DEV: `tmp/SPEC014-role-screen-link-20261216-candidate.tar.gz`, SHA-256 `B2C7CF0617B68E3E4FCDD732B5005A4CF46D5AA096D1FFBF4864B49F875EE01`; candidata preparada `rel-b2c7cf…`, digest de imagen `sha256:ba47e8ff57b9e42fc461ee5b4cb1963987d3bdce359a5cfd8237a5cd84351e14`. `Enviar` se ejecutó por el runbook autorizado y devolvió validación de Swagger en DEV. No se publicó a producción.
- OpenAPI por el túnel: HTTP 200; aparecen las cuatro operaciones nuevas. El login local de A-CHAT respondió `login=200 HISTORY_ALLOWED` tras corregir el path local del secreto: el runner esperaba `.secrets/Credenciales.env` y el workspace lo tenía en `secrets/Credenciales.env`. El fallback conserva la lectura estricta en memoria; `.gitignore` ahora excluye también `/secrets/` para proteger esos archivos locales. El primer intento falló en `read-identity` antes de enviar el formulario; no se usó una credencial inválida ni se envió login en ese intento.

## Verificación de Development

| Área | Resultado observado | Evidencia / límite |
|---|---|---|
| API contract/regresión focal | 24 passed, 0 failed | `dotnet run --project Mantarraya.Auth.Api.Tests -- --spec014-role-screen-link-contract D:\Proyectos\API_dev`; prueba fuente/contrato, no sustituye el E2E. |
| API Release build | PASS, 0 errores | 53 advertencias de nullability y auditoría NuGet; no impidieron el build. |
| Angular suite/build | PASS: 18 archivos, 192 tests; build development correcto | Warnings Sass existentes por `@import` anidado; no son resultado de SPEC014. |
| Runner QA oficial | PASS: A-CHAT autenticado, login 200, historial permitido; `npm test --prefix tools/faro-qa-runner`: 68 passed / 0 failed tras incorporar el probe aislado de autorización SPEC014 | Resultado en `evidence/qa-login/login-2026-12-16T06-18-19-497Z/result.json`; suite en terminal. Las credenciales no se registran. |
| Smoke UI solo lectura | Roles/search 200 con 26 opciones; Screens/search 200 con 2 opciones contextualizadas; `/status` 200 indicó `LINKED`; Cancelar no llamó `/save` | `evidence/DEV-T017-readonly-smoke-result.json`; no se cambió una relación real. |
| TP-014-01 positivo Development | PASS focal: UI Faro seleccionó la pareja sintética, `/status` 200 `MISSING`, Guardar `/save` 201 y aviso confirmado | `evidence/DEV-T017-positive-e2e-result.json`; no es dictamen Tester ni QA L3. |
| T017 recuperación de respuesta incierta | PASS focal: `/save` llegó al servidor (201), se simuló pérdida de respuesta al cliente (502), la UI presentó incertidumbre y consultó `/status` (200 `LINKED`); quedó una relación y cleanup exacto | `evidence/DEV-T017-uncertain-recovery-result.json`; pareja sintética. |
| Postcheck/cleanup del fixture | PASS: exactamente 1 par Role–Screen tras guardar; después se borró únicamente ese par, Rol y Pantalla sintéticos con guardas de ID/código y postcheck | `DEV-T016-role-screen-fixture.json`, `DEV-T017-sql-postcheck.json`, `DEV-T016-fixture-cleanup.json`; fixture `SPEC014_QA_E292FF45`, Aplicación ELFARO. |
| T018 IDs inexistentes | PASS focal del SP: `STATUS` y `SAVE` rechazaron IDs positivos inexistentes como `ENTITY_NOT_ELIGIBLE`; cero filas residuales | `evidence/DEV-T018-invalid-id-check-result.json`; no sustituyó la verificación HTTP/autorización. |
| T009 validación de elegibilidad | PASS focal del SP: pantalla activa de la misma Aplicación elegible; Aplicación cruzada y Pantalla inactiva rechazadas en `STATUS` y `SAVE`; cero vínculos y limpieza de cuatro filas sintéticas | `evidence/DEV-T009-server-validation-retest-result.json`; no prueba denegación HTTP ni concurrencia/rollback. |
| T019 replay secuencial | PASS focal SQL: llamadas consecutivas devolvieron `CREATED` y `ALREADY_LINKED`, con exactamente una relación y limpieza exacta de ambos extremos sintéticos | `evidence/DEV-T019-idempotency-result.json`; no fue una prueba concurrente. |
| T019 concurrencia | PASS focal SQL: dos ejecuciones simultáneas devolvieron `CREATED` y `ALREADY_LINKED`; postcheck: una sola relación; cleanup exacto | `evidence/DEV-T019-concurrency-result.json`; no incluye fault injection. |
| TP-014-08 Cancelar desde `MISSING` | PASS focal E2E: se revisó pareja nueva `MISSING`, Cancelar cerró el panel, no hubo `/save` y el postcheck dio cero relaciones; cleanup exacto | `evidence/DEV-T019-cancel-missing-result.json`. La restauración de transcripción/selección no se infiere de cerrar el panel. |
| T018 autorización HTTP negativa | PASS focal: A-SIN-CHAT autenticó (200) y recibió 403 en búsquedas, estado y guardado; el guardado usó IDs positivos imposibles; no hubo fixture ni escrituras | `evidence/DEV-T018-authz-probe-result.json`; solo estados/códigos, sin Bearer. Una invocación redundante posterior chocó con el recibo exclusivo `EEXIST` al persistir; no dejó segundo resultado ni efectuó escritura de negocio. |
| TP-014-09 fallo transaccional | `NOT_RUN`: el procedimiento desplegado no tiene fault hook de pruebas; inyectarlo requeriría cambiar el SP, un trigger o el esquema compartido durante la prueba | Alcance/regla en `specs/014-ligue-rol-pantalla/tests/test-plan.md`; queda sin dictamen sobre rollback inducido. No se añadió ni alteró objeto de SQL para forzar el fallo. |
| TP-014-10 visual Development | PASS focal de disposición en 1440×900 y 390×844, teclado Enter, alert-info Default y sin overflow horizontal. Conector amarillo `rgb(226,185,59)`/texto `rgb(10,27,57)`; alert info `rgb(244,249,254)`/texto `rgb(47,128,237)`. En móvil el panel desplaza internamente y el mensaje queda alcanzable | `evidence/DEV-T015-visual-extended-result.json` y capturas `DEV-T015-extended-*.png`. Tester aún debe repetir comparación independiente. |

## Estado por tarea y residuales

- **Completadas por Development:** T006–T008, T010–T016. El detalle/código reside en el cliente Angular, los tres archivos API SPEC014, el SP y la publicación DEV registrados en el handoff de desarrollo. T001–T005 continúan cerradas por su evidencia previa.
- **T009 `PARTIAL`:** IDs inexistentes, Aplicación cruzada y Pantalla inactiva se rechazaron en el SP; búsquedas filtran la Aplicación y la pantalla no elegible. A-SIN-CHAT recibió 403 en las cuatro rutas HTTP y el replay concurrente creó una sola relación. Solo queda `TP-014-09` (rollback por fallo inducido): no se encontró un fault point seguro en el contrato/procedimiento desplegado. No se alteró trigger, esquema ni procedimiento para inyectarlo.
- **T017 `PASS` Development:** recorrido positivo, postcheck/cleanup exactos y recuperación al perderse la respuesta quedaron ejecutados; esto no constituye QA Tester/L3.
- **T018 `PASS` focal Development:** IDs inexistentes y extremos no elegibles se rechazaron; actor autenticado sin permiso recibió 403 en búsqueda, estado y guardado. No hay escrituras de negocio en el probe negativo.
- **T019 `PARTIAL`:** Cancelar con pareja `MISSING` no llamó `/save`; replay secuencial y concurrente conservaron exactamente un vínculo. Solo queda `TP-014-09` por no disponer de un fault point seguro para simular fallo dentro de la transacción.
- **T020 `PASS` Development:** este reporte concilia resultados y límites de Development, incluyendo el caso no ejecutado. La revisión de Coordinator debe conservar TP-014-09 `NOT_RUN` y T009/T019 `PARTIAL`; no equivale a `READY_FOR_QA` ni a QA L3.
- **T021–T024:** Tester todavía no ha acusado preparación ni emitido TEST_REPORT; Coordinación y orden formal de cierre no iniciadas. Ningún resultado Development equivale a PASS QA L3.

## Límites y avisos

La candidata DEV está publicada y el recorrido nuevo confirmado. No se ha declarado que el usuario final ya lo haya probado ni que exista cierre. Los checks del stored procedure no sustituyen todos los negativos HTTP del controlador. Una vez cerrados los residuales de Development se prepara QA L3 independiente, sin reutilizar el dictamen de Developer.

## Seguimiento focal — búsqueda compuesta reportada por PO

**Fecha:** 2026-12-16 · America/Mexico_City.

- Reproducción read-only con A-CHAT: el endpoint respondió HTTP 200 y devolvió 0 pantallas para `Operadores y Unidades (Operadores) · RUTTO WEB (RUTTO)`, pero devolvió 1 para el código `Operadores`. El catálogo DEV expone el título `Oeradores y Unidades` (con error tipográfico) y el código `Operadores`. Para el rol, la consulta `CHOFER-RUTTO WEB` devolvió 1 resultado. Evidencia saneada: `evidence/DEV-T021-ui-composite-search-result-r6.json`; la ejecución anterior con el mismo contraste está en `...-result-r5.json`.
- Corrección Angular: si la frase compuesta no devuelve coincidencias, reintenta con el código entre paréntesis del rótulo de pantalla; para una búsqueda de rol con pantalla contextual, reintenta con el nombre del rol separado del sufijo de aplicación. Ambas consultas conservan el ID de la otra entidad para que la API filtre por la misma aplicación. No se agregan listas ni alias fijos.
- Verificación estática posterior al cambio: `npx tsc -p tsconfig.app.json --noEmit` y `npx tsc -p tsconfig.spec.json --noEmit`, ambos PASS. Se añadieron dos regresiones unitarias para el fallback de pantalla y rol.
- La suite Angular focal no pudo arrancar: Chrome indicó `VirtualAlloc failed`; el runner QA oficial terminó en `page-create` antes de cargar formulario o autenticar. Por tanto el fallback nuevo está compilado, pero aún no está demostrado en una ejecución UI posterior al cambio. El endpoint/API siguen publicados; no se invocó `/save`, no se modificaron vínculos y no se creó fixture durante este seguimiento.
- No elevar a PASS QA L3 ni cierre. El próximo paso de validación es recargar Angular DEV y repetir solo la búsqueda compuesta con el runner oficial cuando pueda crear su página; confirmar que muestra la opción y cancelar en revisión sin guardar.

## Seguimiento focal — rótulo descriptivo de Rol y selección superior

**Fecha:** 2026-12-16 · America/Mexico_City.

- Causa: las referencias estructuradas de Rol/Pantalla del chat usan GUIDs y etiquetas descriptivas, mientras los catálogos de SPEC014 se resuelven por IDs numéricos. Si la búsqueda por ID o la coincidencia exacta de la etiqueta completa no devolvía fila, el flujo dejaba Rol pendiente aunque la tarjeta superior mostrara el Rol correcto. El sufijo `· Definido · Descripción: ...` también impedía recuperar el nombre canónico en la búsqueda guiada.
- Corrección Angular: el resolvedor coteja el rótulo completo y su segmento canónico anterior a `·`, acepta únicamente una coincidencia exacta y única, y usa la Pantalla seleccionada como contexto de Aplicación para resolver el Rol. La búsqueda guiada aplica el mismo fallback de etiqueta; no agrega listas fijas ni alias.
- Regresiones unitarias focales: `npm test -- --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` — **61/61 PASS**.
- Verificación DEV desde el chat con A-CHAT: al seleccionar arriba `Programacion de viajes` y `Administrador · Definido · Descripción: Aplicación RUTTO · Descripción: Administrador de la aplicación RUTTO`, el panel precargó ambos valores canónicos. `/status` respondió HTTP 200 `MISSING` y la revisión mostró **Guardar**. Evidencia: `evidence/DEV-T024-role-chip-resolution-r2.json`.
- Verificación DEV de la frase de búsqueda reportada: con la Pantalla ya seleccionada, `Administrador · Definido · Descripción: RUTTO` produjo `/roles/search` HTTP 200 para la etiqueta completa (cero filas), y el fallback `Administrador` HTTP 200 con una opción; `/status` respondió HTTP 200 `MISSING`. El resumen mostró Rol y Pantalla correctos y Guardar. Evidencia: `evidence/DEV-T024-role-label-search.json`.
- Ambas comprobaciones terminaron con Cancelar; no llamaron `/save` y no crearon ni cambiaron relaciones de negocio. El flujo requiere pulsar **Guardar** para persistir el vínculo, conforme a SPEC014. Esta verificación es focal de Development; no sustituye QA L3 independiente ni cierra el SPEC.

## Seguimiento focal — selección superior de Rol

**Fecha:** 2026-12-16 · America/Mexico_City.

- La captura del PO muestra que la tarjeta superior conserva el rótulo `CHOFER-RUTTO`, la Pantalla se resuelve y Rol queda pendiente con aviso genérico. La ruta anterior detenía la resolución al recibir cero filas por ID, sin intentar cotejar la etiqueta del chip con el catálogo.
- Ajuste: resolver Rol y Pantalla primero por sus IDs, cada uno de forma independiente; si el ID de una tarjeta no produce fila, buscar su etiqueta y aceptar solo una coincidencia exacta entre nombre/código y las variantes canónicas del rótulo. Luego comparar `ApplicationId`; si no coincide, no precargar el rol ni habilitar el guardado. Al cancelar se limpian los chips de Rol/Pantalla.
- Regresión añadida para rótulo `CHOFER-RUTTO` con ID sin resultado. Verificación posterior: `npx tsc -p tsconfig.app.json --noEmit` y `npx tsc -p tsconfig.spec.json --noEmit`, PASS. La UI/QA navegador no se reejecutó; no afirmar PASS focal funcional para esta corrección hasta verificarla en DEV.
