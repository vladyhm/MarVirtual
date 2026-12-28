# TEST_REPORT — SPEC 014 Liga guiada de Rol y Pantalla

**Fecha:** 2026-12-16 · America/Mexico_City  
**Responsable:** Tester independiente  
**Nivel:** L3 · **Entorno:** Faro Angular `localhost:4200` → API DEV por proxy/túnel → SQL DEV  
**Candidato:** el publicado por Development en `mantarraya-dev`; referencia y digest constan en `DEV_REPORT.md`.  
**Dictamen:** QA L3 **PARTIAL**. Hay pruebas focales satisfactorias, pero no se cumplen todos los casos obligatorios para declarar PASS global.

## Preparación y alcance ejecutado

- Preflight del ejecutor QA y login oficial A-CHAT: formulario HTTP 200, login HTTP 200 e historial permitido. Credenciales no se guardaron en evidencia.
- Preflight SQL autenticado independiente a `MarVirtualDb_Dev` con `marvirtual_dev`; se verificaron permisos de fixture y actualización únicamente para los casos sintéticos propios. Evidencias `evidence/TEST-T021-sql-preflight.json` y `evidence/TEST-T022-update-preflight.json`.
- A-SIN-CHAT autenticó correctamente, pero recibió 403 en las cuatro rutas Role–Screen. No hubo escrituras.
- Todas las fixtures Tester fueron sintéticas, de propiedad de estos casos y limpiadas con guardas exactas. No se modificaron relaciones reales intencionalmente.

## Dictamen por caso

| Caso | Resultado Tester | Evidencia y límite |
|---|---|---|
| TP-014-01 vínculo nuevo | **PASS focal E2E** | `evidence/TEST-T022-positive-e2e-result-r5.json`, `TEST-T022-role-screen-fixture.json`, `TEST-T022-sql-postcheck.json`, `TEST-T022-fixture-cleanup.json`. A-CHAT buscó una pareja sintética RUTTO, vio `MISSING`, Guardar devolvió HTTP 201 `CREATED`, aviso de éxito visible, postcheck exacto y cleanup. |
| TP-014-02 selecciones superiores precargadas | **PASS focal UI/API** | `evidence/TEST-T023-preselection-http-ui-result.json`: seleccioné Rol y Pantalla desde las referencias del chat; ambas tarjetas conservaron sus IDs. Al activar el conector, el resumen mostró ambos, `/status` respondió `LINKED`, no apareció Guardar y se canceló sin escribir. |
| TP-014-03 selección parcial/vacía y ambigüedad | **PASS focal UI/API** | `evidence/TEST-T023-partial-ambiguous-empty-result-r4.json` cubre captura vacía, solo Rol, 14 opciones ambiguas, cero resultados y mensajes de catálogo; `TEST-T023-screen-only-preselection-result.json` cubre solo Pantalla, selección contextual de Rol y estado `LINKED`. No hubo Guardar ni escrituras. |
| TP-014-04 pantalla inactiva o que pierde elegibilidad | **PASS focal API/UI/SQL** | `evidence/TEST-T022D-stale-screen-result.json`, `TEST-T022D-postcheck.json`, `TEST-T022D-fixture-cleanup.json`. Tras obtener `MISSING`, se desactivó solo la pantalla sintética; `/save` respondió HTTP 404 `ENTITY_NOT_ELIGIBLE`, alerta visible y postcheck con cero vínculo. Fixture limpiada. |
| TP-014-05 aplicaciones cruzadas | **PASS focal HTTP/SQL** | `evidence/TEST-T023-http-validation-replay-result.json` prueba por Angular HttpClient/interceptor y API que `/status` y `/save` rechazan con HTTP 404 `ENTITY_NOT_ELIGIBLE` una pareja RUTTO/ELFARO. Postcheck: cero vínculo cruzado; cleanup exacto. También existe la verificación SQL focal en `TEST-T022-server-validation-result.json`. |
| TP-014-06 autorización | **PASS focal HTTP negativo** | `evidence/TEST-T022-authz-negative.json`: A-SIN-CHAT recibió HTTP 403 en roles/search, screens/search, status y save; escrituras 0. No se cambiaron permisos. |
| TP-014-07 vínculo existente, replay y concurrencia | **PASS focal UI/HTTP/SQL** | `evidence/TEST-T022-composite-search-result-r5.json` confirma `LINKED` y que UI oculta Guardar; `TEST-T023-http-validation-replay-result.json` verifica por HttpClient/API `MISSING` → `CREATED` → `ALREADY_LINKED`, postcheck con exactamente una relación y cero cruzadas. `TEST-T022-concurrency-result.json` verifica concurrencia SQL con una fila. La recuperación tras pérdida de respuesta sigue respaldada por la prueba Development, no se repitió independientemente. |
| TP-014-08 Cancelar | **PASS focal E2E** | `evidence/TEST-T022C-cancel-result.json`, `TEST-T022C-postcheck.json`, `TEST-T022C-fixture-cleanup.json`: desde revisión `MISSING`, Cancelar cerró captura, restauró transcripción, no invocó `/save`; postcheck sin vínculo y cleanup exacto. |
| TP-014-09 fallo transaccional | **NOT_RUN** | Development reporta que no existe fault point seguro. No se inyectó fallo ni se alteró el SP para crear uno; queda sin evidencia de rollback inducido y requiere decisión/solución técnica conforme al SPEC. |
| TP-014-10 alertas, accesibilidad y responsive | **PASS focal UI** | `evidence/TEST-T023-visual-alerts-result.json`, capturas desktop/móvil y `TEST-T023-positive-success-alert-result.json`: teclado Enter; clases Default `alert-info`, `alert-warning` y `alert-success` tras HTTP 201 confirmado; conector activo con `bg-warning text-dark`; el conector Compañía–Aplicación permanece inactivo; Cancelar y cero overflow en 1440×900 y 390×844. Cotejo contra `specs/014-ligue-rol-pantalla/design-reference.md` y el conector aprobado existente. |

## Observaciones y límites

- Los casos de precarga, búsqueda parcial/ambigua/vacía, rechazo HTTP cruzado, replay HTTP, concurrencia SQL y alertas visuales se ampliaron con fixtures sintéticas propias en DEV y pasaron de forma focal; sus filas identifican capas y límites.
- El caso de estado obsoleto demuestra que la revalidación del servidor impide crear el vínculo después de desactivar una pantalla.
- Los resultados de idempotencia y concurrencia son pruebas independientes del procedimiento SQL; no se deben presentar como cobertura completa del contrato HTTP.
- Evidencia de prueba sin secretos. IDs y marcadores se conservan únicamente en el directorio de evidencias del workspace para correlación y auditoría SDD.

## Próximos pasos

1. TP-014-09 continúa `NOT_RUN`: no se encontró punto de fallo seguro que ejecute después del inicio de la transacción. Crear un trigger o modificar el SP solo para forzar un error sería un cambio de esquema/procedimiento no contemplado en el preflight autorizado; no se hizo.
2. La repetición tras pérdida de respuesta de TP-014-07 tiene evidencia de Development; Tester verificó independientemente el replay HTTP secuencial y el estado/vista `LINKED`, pero no provocó pérdida de respuesta.
3. Coordinator concilia `tasks.md`, `CURRENT_TASK.md` y `DEV_REPORT.md` con este dictamen. El cierre formal sigue pendiente de la autoridad definida por el proceso.

**QA L3 global: PARTIAL; no PASS ni cierre.** TP-014-09 es el caso obligatorio que mantiene el dictamen parcial.

## Retest focal independiente — selección superior y búsqueda descriptiva

**Fecha:** 2026-12-16 · America/Mexico_City · **Ejecutor:** Tester en contexto QA propio con A-CHAT. **Entorno observado:** Angular `localhost:4200` → proxy API DEV → SQL DEV. Retest focal de la corrección reciente; el registro no acredita por sí solo un SHA inmutable de Angular.

| Comprobación | Resultado | Evidencia y límites |
|---|---|---|
| TP-014-02 — seleccionar Rol y Pantalla de las referencias superiores | **PASS focal Tester** | Al elegir `Programacion de viajes` y `Administrador · Definido · Descripción: Aplicación RUTTO · Descripción: Administrador de la aplicación RUTTO`, las tarjetas conservaron IDs estructurados y el resumen precargó Rol y Pantalla. `/status` respondió HTTP 200 `MISSING`; Guardar apareció. Cancelar cerró la captura; no hubo `/save` ni escritura. `evidence/TEST-T024-role-chip-resolution.json`. |
| TP-014-03 — buscar con rótulo descriptivo del Rol | **PASS focal Tester** | Con Pantalla seleccionada, se buscó exactamente `Administrador · Definido · Descripción: RUTTO`. La primera `/roles/search` respondió 200 y cero opciones; el fallback canónico `Administrador`, contextualizado por `screenId=4075`, respondió 200 con una opción. El resumen mostró `Administrador · RUTTO WEB (RUTTO)` y la Pantalla seleccionada; `/status` respondió HTTP 200 `MISSING` y Guardar apareció. Se canceló sin `/save` ni escritura. `evidence/TEST-T024-role-label-search.json`. |

El retest confirma el comportamiento observado en DEV para estos dos recorridos, no un guardado. La relación continúa sin crearse hasta pulsar Guardar.

## Decisión PO sobre TP-014-09

El PO indicó «Démosla por concluida». Se registra aceptación del residual sin ejecución: **TP-014-09 conserva `NOT_RUN`**. No se probó rollback, el resultado no es PASS y no equivale a QA L3 completo ni a cierre de SPEC014. El riesgo residual es la falta de evidencia empírica de rollback ante un fallo inducido dentro de la transacción. Referencia: `AUTHORIZATIONS.md`, A-014-02.

**Dictamen global permanece PARTIAL; no PASS ni cierre.**
