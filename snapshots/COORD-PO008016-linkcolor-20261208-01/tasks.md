# Tasks: Alta de compañía guiada en Faro

**Fecha/zona:** 2026-12-08 · America/Mexico_City. **Nivel:** L3. **Estado:** Aprobado por el PO para desarrollo dentro del alcance.
SPEC007 no se reabre ni modifica. Q-001 está resuelta: puede persistirse la propuesta técnica; no se escribe compañía ni vínculos de negocio antes de Guardar.

## B-008-001 — Alinear diseño/contrato (Coordinator + Developer)

- [x] **T001** Resolver Q-001 con el PO, actualizar la interpretación de escritura previa y enlazar la decisión en `clarify.md`. Completada por respuesta explícita PO del 2026-12-08. Responsable: Coordinator.
- [x] **T002** Cotejar en fuentes de SPEC007 la máquina actual de alta, autorización, rechazo, expiración, errores e idempotencia y la ruta de captura. Resultado: la rama tipada de `/api/RAG-MarVirtual/chat` evita query resolver/Foundry, pero persiste turnos en el historial; no satisface la preservación exacta. Fuente/evidencia: `handoffs/008-alta-compania-guiada/DEV_REPORT.md`. Sin cambios de código o datos. Responsable: Developer.
- [x] **T003** Baseline recortado y computed original/Angular 1440×900 y 390×844 registrados en `evidence/T003-DEV-local-20261208`. Alertas, botones y círculo coinciden visiblemente; en focus ambos tienen `outline-style:none` y mismo box-shadow (solo delta calculado de outline-width, sin efecto visible). Cotejo QA independiente queda en T013. Responsable: Developer.
- [x] **T004 · PASS (Tester independiente, 3/3)** PO-008-006 autorizó tres conversaciones nuevas sintéticas en Faro DEV con mensajes ficticios y cuenta QA. Developer creó F1–F3 y registró hashes de baseline; Tester abrió únicamente esos IDs y confirmó HTTP 200, dos mensajes por conversación y coincidencia exacta de los tres hashes. No llamó chat/view/capture/confirm/reject ni guardó contenido. Evidencia Tester: `handoffs/008-alta-compania-guiada/evidence/TEST-T004-20261208/result.json` SHA-256 `C4DA2AE5A64435038BB8AB7A25A6718A12A18B710A16AAD4868D42623341119F`; reporte `handoffs/008-alta-compania-guiada/TEST_REPORT.md` SHA-256 `07A1667D246F3F18691AE323F3CC4A7656DD30E924109CD4EDDAF2965C3FCA69`. Responsable: Tester.

## B-008-002 — Captura guiada aislada de consultas

- [x] **T005** Apertura por comando tras `/view` y validación de permiso, sin enviar consulta normal; implementación local y pruebas unitarias. Runtime candidato se valida en T012/T013. Responsable: Developer. Depende T001–T002/T015/T016.
- [x] **T006** Captura Nombre→Código por `/capture` con un solo campo por turno; no usa `/chat`, búsqueda/Foundry ni turnos de conversación. Implementación local y pruebas unitarias/contract completas; runtime en T012/T013. Responsable: Developer. Depende T002/T005/T016.
- [x] **T007** Validación requerido/límites (100/50 UTF-16) en cliente y servidor, sin truncar/generar; errores/duplicados mantienen dato válido. Implementación local; validación runtime en T012/T013. Responsable: Developer. Depende T006.
- [x] **T008** Timeline con estructura y clases fuente, valores a la derecha del marcador, estado Success, ocultación/restauración local y Cancelar a la derecha del título; baseline visual Developer completo. Validación independiente en T013. Responsable: Developer. Depende T003/T005.
- [x] **T009** Alerts Info/Success originales con textos y transiciones aprobadas; error mantiene Success. Implementación/baseline visual Developer completos; validación independiente en T013. Responsable: Developer. Depende T003/T005.

## B-008-003 — Salida, integración y verificación

- [x] **T010** Cancelar usa rechazo existente; errores conservan captura sin éxito; Guardar usa `/confirm` sin cambiar contrato y restaura el chat con confirmación tras COMMITTED. Código/pruebas unitarias completos; invariantes de historial se validan en T013. Responsable: Developer. Depende T005–T009/T016.
- [x] **T011** Suite Angular completa **104/104 PASS**, contrato API offline **27/27 PASS**, builds Angular/API correctos. Cubren enrutamiento tipado, orden, validación, cero `/chat`, estados, cancelación, error, edición, idempotencia y regresión de consulta normal. Son verificaciones locales/mock; no reemplazan smoke/QA de integración en T012/T013. Responsable: Developer. Depende T005–T010.
- [ ] **T012 · PARCIAL/BLOQUEADA** Enviar del paquete autorizado y Swagger dieron éxito; PO-008-005 acepta la identidad divergente solo para el smoke. A-CHAT y `/view` respondieron 200; `/capture` de Nombre respondió 422. No se capturó body/correlation, no se envió Código ni se hizo `/confirm`/Cancelar; cero altas/vínculos. Developer cerró el diagnóstico estático sin determinar causa exacta y no reenvió la captura ni cambió código. Evidencia `evidence/T004-T012-20261208/result.json` y DEV_REPORT. Para continuar se requiere diagnóstico permitido del 422; cualquier cambio de API/candidato/despliegue necesita aprobación exacta, no repetir Enviar.
- [ ] **T013 · BLOQUEADA** QA independiente en Angular: matriz AC-008-01..19, comparación visual PreClinic escritorio/móvil y regresión focal de consultas/referencias SPEC006. Registrar PASS/FAIL/PARTIAL/BLOCKED por caso. Responsable: Tester. Depende de T012 y T004; no ejecutar sobre F39 ni chats reales.
- [ ] **T014** Conciliar reportes/handoffs y recomendar cierre sin alterar QA; cierre formal queda al PO. Responsable: Coordinator. Depende T013.

## Dependencias

```text
T001 + T002 + T003 + T004
             ↓
T005 → T006 → T007
   ├────→ T008 + T009
   ├────→ T010 (después de T007–T009) → T011 → T012 → T013 → T014
   ├────→ T017 (layout aprobado por PO-008-007) → T013
   ├────→ T018 (alerta única/Timeline, PO-008-009/011/013) → T013
   └────→ T019 (auto-scroll de chat, PO-008-014; después de T018) → T020 (inicio desde «+», PO-008-015) → T013

T002 → T015 → T016 → T006
```

T002 está completada con el hallazgo de escritura de turnos; T003 está parcial. T005/T008/T009 pueden avanzar en Angular en paralelo. La integración de captura T006 depende de T015/T016. El preflight es obligatorio antes de modificar código API. No cambiar API activa/desplegarla, permisos ni búsqueda.

- [x] **T015** Preflight de API compartida antes del primer cambio: traer referencia activa a carpeta aparte, cotejar fuente con `D:\Proyectos\API_dev`, registrar mapeo y build base. Evidencia y hashes en `handoffs/008-alta-compania-guiada/DEV_REPORT.md`. Sin cambios de fuente, `Preparar`, `Enviar` o despliegue. Regresiones y paquete/manifiesto de la candidata quedan en T011/T012. Responsable: Developer.
- [x] **T016** Acción aditiva `BEGIN_CAPTURE` en el SP actual y ruta `/company-registration/v1/capture`, autorizada por PO-008-003, implementada localmente con uso de tablas existentes; conserva permiso CHAT, ownership/nonce/revisión/idempotencia, y no ejecuta búsqueda/Foundry ni `Chat_SaveConversationTurn`. `/confirm`, esquema y API activa sin cambios. Contrato offline 27/27 y builds API/Angular correctos. Evidencia/hashes en `handoffs/008-alta-compania-guiada/DEV_REPORT.md`. Runtime y persistencia SQL siguen pendientes en T012/T013.
- [x] **T017 · IMPLEMENTACIÓN DEV COMPLETA · PO-008-007/008/009/010** Reemplaza únicamente la lista de historial de chat izquierda por el panel de alta/seguimiento; mantiene visible e intacta la franja/cajas de entidades. El panel usa Timeline original con línea visible, círculos blancos pendientes y verdes al aceptar; preguntas/respuestas efímeras quedan solo en el chat, el progreso no duplica mensajes, y al salir se restaura el historial. No cambió contratos, validaciones ni guardado. Build PASS y prueba focal 31/31; capturas computed desktop/móvil en `handoffs/008-alta-compania-guiada/evidence/T017-DEV-local-20261208-r4/`. Reporte `DEV_REPORT.md` SHA-256 `9116A225C045807AEBE9C23E6719FA0885AE68FBC2B5A5F391FC6B23802816A6`. Tester debe cotejar AC-008-14/16/17 dentro de T013; esto no es QA independiente ni READY_FOR_QA.
- [x] **T018 · CORRECCIÓN UI · PO-008-009/011/012/013** Developer completó en Angular local real: alerta única Info/Success/Info con cero duplicado izquierdo; marcadores visibles 24×24, blanco pendiente/verde al aceptar; Timeline completo centrado en panel, eje alineado con centros (delta 0). Rebuild PASS, prueba focal 31/31 PASS; capturas desktop/móvil y métricas/hashes en `handoffs/008-alta-compania-guiada/evidence/T018-DEV-local-20261208/`. `DEV_REPORT.md` SHA-256 `E314D1DA8E5FBE1ACB69C30AA00377E2D6BCC214FCAA79AADFB9206A9CF18612`. Tester debe cotejar AC-008-14/15/16 dentro de T013; no es QA independiente ni READY_FOR_QA. Depende de T017.
- [ ] **T019 · EN CURSO · COMPORTAMIENTO DE CHAT · PO-008-014** Al aparecer una pregunta de Faro o una respuesta del usuario durante el alta, desplazar solo el viewport interno de mensajes hasta el final. No desplazar la página, las entidades superiores ni el panel de avance. Añadir verificación focal con mensajes que excedan el viewport en escritorio y móvil, confirmando que el mensaje nuevo queda visible y las áreas externas no se mueven. No cambiar persistencia, búsquedas, API ni guardado. Developer inició después de cerrar T018; luego Tester verifica AC-008-18 dentro de T013.
- [ ] **T020 · INICIO DESDE COMPAÑÍAS · PO-008-015** Al pulsar «+» en Compañías con composer vacío, enviar exactamente una vez «Dar de alta una compañía» por el chat y abrir directamente el paso Nombre. Si hay borrador, preservarlo y avisar sin enviar ni abrir el alta. El comando manual sigue funcionando. No aplicar a otras cajas ni alterar autorización, persistencia, búsquedas o guardado. Depende de T019 para evitar cambios UI concurrentes; Tester verifica AC-008-19 dentro de T013.
