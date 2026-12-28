# Plan de pruebas — SPEC 015 Liga guiada de Usuario y Rol

**Estado:** ejecución L3 iniciada en DEV; dictamen Tester `PARTIAL`. Autoridad de inicio: orden directa del PO «Adelante con el desarrollo» (2026-12-16). Gates y residuales permanecen visibles.  
**Orden:** primero recorrido real positivo desde Faro en DEV; luego los casos restantes. No declarar PASS global por build, pruebas unitarias, Swagger ni llamadas aisladas.

| Caso / criterios | Capa, entorno y versión | Datos/preparación y reinicio | Resultado exigido | Evidencia | Preparador y ejecutor |
|---|---|---|---|---|---|
| TP-015-01 Asignación nueva · AC-015-01–04, 07–08, 11 | Angular→API→SQL DEV; candidata exacta SHA/URL fijada en T015 | Usuario sintético elegible, rol de aplicación activa con pantalla activa y membresía activa; baseline/cleanup exactos | Selección estructurada, revisión antes de Guardar, se crea solo UserRole, acceso efectivo confirmado, perfil y roles previos intactos | Transcript saneado, HTTP, captura, postcheck y cleanup | Development ejecutó; Tester repitió asignación y persistencia focalmente. Login efectivo de la cuenta asignada no verificado: conservar `PARTIAL` |
| TP-015-02 Crear membresía faltante · AC-015-04, 08–09 | E2E/SQL DEV; misma candidata exacta | Usuario elegible sin ApplicationUsers ni UserRole para esa app; baseline/reset propios | Membresía activa y UserRole atómicos; perfil global intacto | Correlación, conteos antes/después, receipt y cleanup | Development prepara/ejecuta; Tester prepara y repite con fixture propio |
| TP-015-03 Replay/concurrencia · AC-015-05 | UI/API/SQL DEV; misma candidata exacta | Pareja sintética ya asignada; replay/doble envío/concurrencia; baseline y cleanup propios | `ASSIGNED`/`ALREADY_ASSIGNED`, una fila y sin efectos adicionales | HTTP, correlación, postcheck y cleanup | Development prepara/ejecuta; Tester prepara y repite independientemente |
| TP-015-04 Usuario no elegible · AC-015-06 | API/SQL DEV; misma candidata exacta | Fixtures propios separados: cuenta inactiva, bloqueada, eliminada, email no activado o SalesActivationStatus≠1; reinicio por caso | Rechazo y cero relaciones nuevas | Respuesta saneada y postcheck | Development focal PASS; Tester repitió los cinco estados en un fixture propio y obtuvo cero resultados; cleanup exacto PASS. Evidencia `T021-eligibility-*`; falta documentar variantes adicionales si se agregan |
| TP-015-05 Rol/Aplicación no elegible · AC-015-06 | API/UI DEV; misma candidata exacta | Rol inexistente o de Aplicación inactiva, datos propios con baseline/reset | No se ofrece o servidor rechaza; cero escrituras | HTTP y postcheck | Tester focal PASS para Aplicación inactiva: búsqueda no la ofrece; status/save 404 `ENTITY_NOT_ELIGIBLE`; cero relaciones y cleanup exacto. Evidencia `T021-inactive-app-*` |
| TP-015-06 Rol sin pantalla activa · AC-015-06 | API/SQL DEV; misma candidata exacta | Rol sin RoleScreens activos, solo pantalla inactiva o pantalla de otra Aplicación; fixtures propios | Rechazo al buscar/guardar según contrato y revalidación; cero escrituras | Baseline, respuesta y postcheck | Development cubrió variantes focalmente; Tester confirmó un Rol sin pantallas activas no ofrecido y status/save rechazados, cero escrituras; fixture limpiado exacto. Evidencia `T021-eligibility-*` |
| TP-015-07 Autorización · AC-015-07 | API DEV; misma candidata exacta | Actor Faro permitido y actor autenticado sin policy; no cambiar grants | Solo autorizado enumera/consulta/guarda; respuesta negativa tipada y cero escrituras | Receipts saneados y postcheck | Development prepara/ejecuta; Tester verifica independiente |
| TP-015-08 Membresía inactiva · AC-015-06, 09 | API/SQL DEV; misma candidata exacta | Usuario elegible y ApplicationUsers inactiva en fixture propio; baseline/reset | Rechazo; membresía sigue inactiva y no se inserta UserRole | Tester PASS focal: status 200 informa membresía `INACTIVE`; Guardar 409 `MEMBERSHIP_INACTIVE`; postcheck intacto y cleanup exacto. Receipt `T021-inactive-membership-integrity-*` |
| TP-015-09 Relación preexistente inconsistente · AC-015-05, 12 | API/SQL DEV; misma candidata exacta | UserRole existente sin ApplicationUsers activa; fixture controlado, baseline/reset propios | Conflicto explícito; no reparar ni alterar filas automáticamente | Tester PASS focal: status 200 `INTEGRITY_CONFLICT`; Guardar 409 `INTEGRITY_CONFLICT`; fila existente intacta, sin membresía y cleanup exacto. Receipt `T021-inactive-membership-integrity-*` |
| TP-015-10 Precarga/selección/Cancelar · AC-015-01–03, 09, 11 | UI Angular DEV; misma candidata exacta, escritorio y móvil | Ambos chips, cada extremo faltante y ninguno; snapshot de conversación/selecciones; sin Guardar | IDs estructurados, solo pregunta faltante, selección explícita, Cancelar restaura estado y no hay requests de escritura | Capturas, transcript, requests y teclado | Development prepara/ejecuta; Tester compara y repite independiente |
| TP-015-11 Fallo transaccional/respuesta incierta · AC-015-05, 09–10 | API/SQL DEV; misma candidata exacta | Fixture propio y mecanismo seguro para provocar fallo luego de iniciar la transacción; pérdida de respuesta después de commit en rama separada; reinicio exacto | Fallo interno revierte ambas filas; respuesta incierta se resuelve con status sin duplicar | Receipt, status y postcheck; si no hay mecanismo seguro, dejar `BLOCKED`/`NOT_RUN`, conservar el criterio obligatorio y elevar el residual para decisión de cierre; no quitarlo ni declararlo PASS | Development define/prepara/ejecuta; Tester reproduce independientemente solo si el método es seguro |
| TP-015-12 Alertas/accesibilidad/saneamiento · AC-015-11 | UI/API DEV; misma candidata exacta, escritorio y móvil | Estados success/warning/danger/info, errores, teclado; sin escritura de negocio | Default Alerts usan variante/color correctos; no exponen secretos/stack; foco y resumen legibles | Capturas, HTTP y cotejo de color/teclado | Development prepara/ejecuta; Tester coteja independiente |

## Datos y seguridad de evidencia

Todos los fixtures son sintéticos, de propiedad del ejecutor y DEV. Registrar baseline, candidato exacto y correlaciones en reportes de rol; no borrar ni alterar datos ajenos. Cleanup limitado a IDs creados por cada caso con postcheck. No almacenar contraseñas, tokens, hashes, salts, PII real ni secretos en transcripts o capturas.

El login A-CHAT puede usarse conforme al runbook normal; autenticación no equivale a autorización para asignar. Tester ejecuta QA de forma independiente. `PARTIAL`, `BLOCKED` y `NOT_RUN` se mantienen como tales hasta evidencia de ejecución.

## Trazabilidad de criterios

| Criterio | Casos |
|---|---|
| AC-015-01 inicio/precarga | TP-015-01, 10 |
| AC-015-02 búsqueda explícita | TP-015-01, 10 |
| AC-015-03 resumen | TP-015-01, 10 |
| AC-015-04 escritura atómica | TP-015-01–02, 11 |
| AC-015-05 idempotencia | TP-015-03, 09, 11 |
| AC-015-06 elegibilidad | TP-015-04–08 |
| AC-015-07 autorización | TP-015-01, 07 |
| AC-015-08 no modificar cuenta | TP-015-01–02 |
| AC-015-09 cancelación/fallos | TP-015-02, 08, 10–11 |
| AC-015-10 respuesta incierta | TP-015-11 |
| AC-015-11 presentación/accesibilidad | TP-015-01, 10, 12 |
| AC-015-12 inconsistencia previa | TP-015-09 |
