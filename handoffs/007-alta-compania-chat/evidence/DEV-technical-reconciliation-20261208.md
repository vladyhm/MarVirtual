# SPEC007 — conciliación técnica T018/T026/T031

Fecha: 2026-12-08, America/Mexico_City. Productor: Developer frontend. Revisión documental de ejecuciones existentes; sin código, pruebas, builds, Browser, API, SQL, login o SECRET nuevos. R4 permanece congelada.

## Estado técnico entregado

La sección DEV-007-019 de DEV_REPORT describía el smoke API de 2026-12-07 y mantenía cuatro tareas PARTIAL a la espera de WEB. Se conserva como historia de esa entrega. Las ejecuciones independientes posteriores permiten precisar el estado actual:

| Tarea | Alcanzado y evidencia | Estado técnico actual / pendiente exacto |
|---|---|---|
| T018 | Captura Angular real, conservación del dato válido, límites/espacios/Unicode, duplicados Code/Name activos/inactivos, resumen y revisión; AC02/07..10 PASS. A-CHAT inicia desde el chat y su permiso efectivo está acreditado. API negativa A-SIN y sin sesión PASS. | **Implementación y smoke de captura integrados acreditados. La tarea literal mantiene PARTIAL únicamente por AC06 WEB negativo A-SIN/sesión inválida.** El control positivo A-CHAT ya fue ejecutado; no queda pendiente por falta de WEB genérico. |
| T026 | AC13/15/16/17/18/20/24 y AC05-API cubiertos en las capas definidas por su matriz: guardado único real, doble clic, pérdida postcommit/Status, carreras Code/Name DEV y aisladas, rollback E-ISO, rechazo de payloads/asignaciones y permiso/destino acreditados. | **Objetivo técnico y comprobaciones alcanzados** con el método autorizado IAB + proveedores PS de HMS064/068. Coordinator concilia su marca y la referencia histórica al modo DEV de MJS. No requiere implementar otro ejecutor. |
| T031 | Smoke Angular→API→SP→DEV real; UI PreClinic cotejada por Tester en ambos tamaños/estados; cuentas/método normal, fixture/Verify/Reset y lector final reproducibles; fallo/recuperación integrada y manifiestos entregados. | **Entrega técnica alcanzada para el smoke/candidata integrado.** La QA integral, T003/AC06 pendientes y regresiones restantes conservan su seguimiento propio; no se convierten en un nuevo gate del smoke ya ejecutado. |
| T022 | Edición/revisión antigua, rechazo, histórico/otra conversación y rechazo tardío tienen evidencias WEB/API/E-ISO propias de Tester. | **PARTIAL por AC14:** transición real de permiso/sesión después de READY y su UX aún pendiente. No se sustituye por otro usuario, logout o caso aislado. |

Las casillas Tasks y la cobertura de aceptación son decisiones de Coordinator/Tester. Esta entrega no modifica SDD ni declara 24/24 QA, QA_PASSED o cierre del SPEC.

## Matriz de ejecución ya existente, con autoría

Todas las rutas siguientes son relativas a `handoffs/007-alta-compania-chat/evidence/`.

| Recurso | Productor y entorno | Resultado utilizado |
|---|---|---|
| `TEST-ui/TEST-IAB-r8-20261207.json` | Tester raíz, mismo IAB, E-UI r6/r8 | Inter efectivamente cargada; botones originales normal/hover/foco/disabled, dos viewports medidos, cinco marcos verdes y plus correcto. CSS idéntico después de la corrección lógica r9. |
| `TEST-live-ui-20261208/TEST-capture-validation-cancel.md` | Tester raíz, Angular real4200→API751→SQLF906 | AC07/08/09/10/12: falta de datos, límites UTF16, espacios/acento, duplicados, resumen exacto, cancelar sin candidata; Verify0 propio. Control positivo real A-CHAT. |
| `TEST-live-ui-20261208/TEST-acceptance-recovery.md` | Tester raíz IAB; probes API atribuidos a su Tester ejecutor | Doble clic nativo, busy/ambos disabled, éxito tras servidor, Verify1 una fila/sin asignaciones. AC05/11/13/15/23 por sus capas. Conserva el fallo inicial UI-007-002 r8. |
| `../TEST_REPORT.md`, sección TEST-007-UI-004; `TEST-release-exclusion-r9-20261208.json` | Tester raíz, retest r9 en el mismo IAB y auditoría propia del Release | UI-007-002 corregido: aviso seguro después de503/READY, cero éxito/escrituras mock; lost-response recupera COMMITTED sin aviso. Auditoría de seis SHA/12 exclusiones/Google presente. Es UX E-UI; el caso integrado se acredita por LIVE004. |
| `TEST-owned-api-20261208.md` | Tester `tester_spec007_provider`, API DEV751 y SQL propios | Stale409, otra entidad/asignaciones400 sin cambios, replay200 mismo resultado, rechazo tardío409, histórico409/otra conversación404 e invariantes. No se atribuye al runtime WEB. |
| `TEST-provider-20261207.md` | Tester independiente, E-ISO LocalDB/testhost | Concurrencia/propiedad/seguridad y fallo real tras INSERT antes de commit con rollback0/503 seguro. Su precisión posterior acredita AC18 en E-ISO, la capa exigida; no se añade otro fallo WEB/DEV a esa fila. |
| `TEST-live-recovery-20261208/TEST-postcommit-response-loss.md` | Tester raíz, IAB real4200/R4→API B0FE→SQLF906 | AC16 PASS: confirm real200COMMITTED nuevo→cliente0→Status200→éxito, un confirm/un status, Verify1 una fila/cero vínculos. Reset propio y lector genérico independiente5/10/owned0/digest intacto. |
| `TEST-AC17-dev-20261208.md` | Tester `tester_spec007_provider`, API/SP DEV reales | Dos clientes/barrera; Code y Name:200COMMITTED/409 específico, otro campo conservado y una fila por clave. Verify, Reset normal y lectura independiente01:38 con5/10/owned0; históricos QA conservados. AC17 no pide otro clic Angular. |
| `TEST-negative-api-20261207.md` y resultados negativos/foreign enlazados por HMS068 | Tester API independiente | A-SIN autentica y recibe403; sin sesión401; no altas/asignaciones. Cubre API negativa y alternativa servidor de AC24, conservando AC06 WEB aparte. |

AC20 y AC24 se concilian según la revisión de matriz ya registrada en HMS068: son alternativas de capa servidor. No se impone otra instrucción IA en Angular ni se rompe configuración/SP compartido para repetir ramas aisladas. Los resultados aislados complementan las respuestas DEV y sus invariantes; no reemplazan las capas WEB expresamente pendientes de AC06/AC14.

## Candidata, SHAs y recursos reproducibles

- Historial inicial del flujo WEB: paquete API `751B9776193909CB4B8F447EE368DBB9C295187C0C4B4EF63F8A26BC9FED0294`, atribuido al handoff mantenido en esas ejecuciones; interfaz r6 y SQL común.
- Consulta puntual por código: corrección B55 ejecutada por Tester sobre la misma compañía sin vínculos, antes del Reset; evidencia `TEST-live-ui-20261208/TEST-code-query-and-reset.md`.
- Recuperación/carreras actuales: paquete API esperado `B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C`, según despliegue/handoff de Development y HMS067/068. El digest runtime no fue inspeccionado en esas pruebas; no se confunde con digests de exportación del build. Es un límite registrado, no una nueva prueba exigida en esta conciliación.
- SQL de registro: `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. Writer, contrato, auth y SQL se conservaron según la revisión de candidatos de Coordinator.
- Observador R4: `DEV-T025-integration-20261208/manifest-r4.json`, SHA `F1150714F2BD66AA3753A6EA5B6D78B4C92E79DEEFB182E86C44F048BA93D55C`; sus siete fuentes coinciden en la lectura documental actual. Mismo guard/auth padre y servicio real; Production excluido, 22 activos idénticos a r9.
- Flow corregido r9: `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts`, SHA `D90D5FD24E7932ABD0A1C4EF61FA3A60ABE03D11F98A1F51D5235CDC8A12DC46`; build/unitarios propios previos y retest independiente separados.
- Lector genérico: `Assert-Spec007DevResetBaselineGeneric.ps1`, SHA `268D5546657D17BA8E362F2B2A88DAA82A1079D7A5D1B840140CC207190BA2FB`; ejecución final real pertenece a Tester raíz, no a su selftest Developer. Original768524 preservado.

Procedimiento y comandos ya entregados: `DEV-T025-integration-20261208.md`, `DEV-generic-baseline-20261208.md`, `DEV-AC17-race-implementation-20261208.md` y sus fuentes/reportes de Tester. El medio WEB vigente es exclusivamente el IAB de este chat: ruta normal o `/spec007-integration` del mismo origen; proveedores PS autorizados para capas API/SQL. `MarVirtualWeb/scripts/spec007-company-registration.mjs` continúa siendo solo mock/preparación E-UI, sin CDP y sin modo DEV. HMS064/068 acreditan el método real, por lo que esta entrega no propone un runner alternativo ni repite QA.

## Límite y evidencia de esta conciliación

Developer entregó implementación, unitarios/builds, smoke API y proveedores técnicos previos. Las observaciones WEB, las carreras reales, las invariantes y los resets que permiten esta conciliación son **ejecuciones de Tester** citadas arriba. Esta revisión solo leyó archivos/hash y agregó documentación propia.

Los hashes de las fuentes de evidencia y el snapshot previo de DEV_REPORT están en `DEV-technical-reconciliation-20261208/reconciliation.json`. Git revalidado main/HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; sin commit/push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar T026/T031 y método autorizado | Coordinator | Objetivos técnicos integrados acreditados por productor/capa | Actualizar Tasks/HMS con IAB/PS, manteniendo MJS solo mock |
| Completar único remanente T018/AC06 | Tester raíz | A-CHAT positivo y API negativa acreditados; falta WEB negativo | Ejecutar A-SIN/sesión inválida en el mismo Browser por el medio normal autorizado |
| Completar T022/AC14 | Developer / Tester | Transición real tras READY pendiente | Ejecutar el caso preparado sin cambiar auth, reloj, permisos o configuración |
| QA restante y cierre | Tester / Coordinator | Sin dictamen global en esta entrega | Continuar regresiones pendientes y conservar cobertura real, sin sumar unitarios como AC |
