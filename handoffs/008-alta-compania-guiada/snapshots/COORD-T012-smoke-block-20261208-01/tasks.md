# Tasks: Alta de compañía guiada en Faro

**Fecha/zona:** 2026-12-08 · America/Mexico_City. **Nivel:** L3. **Estado:** Aprobado por el PO para desarrollo dentro del alcance.
SPEC007 no se reabre ni modifica. Q-001 está resuelta: puede persistirse la propuesta técnica; no se escribe compañía ni vínculos de negocio antes de Guardar.

## B-008-001 — Alinear diseño/contrato (Coordinator + Developer)

- [x] **T001** Resolver Q-001 con el PO, actualizar la interpretación de escritura previa y enlazar la decisión en `clarify.md`. Completada por respuesta explícita PO del 2026-12-08. Responsable: Coordinator.
- [x] **T002** Cotejar en fuentes de SPEC007 la máquina actual de alta, autorización, rechazo, expiración, errores e idempotencia y la ruta de captura. Resultado: la rama tipada de `/api/RAG-MarVirtual/chat` evita query resolver/Foundry, pero persiste turnos en el historial; no satisface la preservación exacta. Fuente/evidencia: `handoffs/008-alta-compania-guiada/DEV_REPORT.md`. Sin cambios de código o datos. Responsable: Developer.
- [x] **T003** Baseline recortado y computed original/Angular 1440×900 y 390×844 registrados en `evidence/T003-DEV-local-20261208`. Alertas, botones y círculo coinciden visiblemente; en focus ambos tienen `outline-style:none` y mismo box-shadow (solo delta calculado de outline-width, sin efecto visible). Cotejo QA independiente queda en T013. Responsable: Developer.
- [ ] **T004 · PARCIAL** Método no destructivo de comparación documentado en `DEV_REPORT.md`; falta identificar tres conversaciones QA sintéticas en sesión candidata y medir baseline/runtime. No hay fixture ni reset ejecutados. Responsable: Developer prepara; Tester verifica en QA.

## B-008-002 — Captura guiada aislada de consultas

- [x] **T005** Apertura por comando tras `/view` y validación de permiso, sin enviar consulta normal; implementación local y pruebas unitarias. Runtime candidato se valida en T012/T013. Responsable: Developer. Depende T001–T002/T015/T016.
- [x] **T006** Captura Nombre→Código por `/capture` con un solo campo por turno; no usa `/chat`, búsqueda/Foundry ni turnos de conversación. Implementación local y pruebas unitarias/contract completas; runtime en T012/T013. Responsable: Developer. Depende T002/T005/T016.
- [x] **T007** Validación requerido/límites (100/50 UTF-16) en cliente y servidor, sin truncar/generar; errores/duplicados mantienen dato válido. Implementación local; validación runtime en T012/T013. Responsable: Developer. Depende T006.
- [x] **T008** Timeline con estructura y clases fuente, valores a la derecha del marcador, estado Success, ocultación/restauración local y Cancelar a la derecha del título; baseline visual Developer completo. Validación independiente en T013. Responsable: Developer. Depende T003/T005.
- [x] **T009** Alerts Info/Success originales con textos y transiciones aprobadas; error mantiene Success. Implementación/baseline visual Developer completos; validación independiente en T013. Responsable: Developer. Depende T003/T005.

## B-008-003 — Salida, integración y verificación

- [x] **T010** Cancelar usa rechazo existente; errores conservan captura sin éxito; Guardar usa `/confirm` sin cambiar contrato y restaura el chat con confirmación tras COMMITTED. Código/pruebas unitarias completos; invariantes de historial se validan en T013. Responsable: Developer. Depende T005–T009/T016.
- [x] **T011** Suite Angular completa **104/104 PASS**, contrato API offline **27/27 PASS**, builds Angular/API correctos. Cubren enrutamiento tipado, orden, validación, cero `/chat`, estados, cancelación, error, edición, idempotencia y regresión de consulta normal. Son verificaciones locales/mock; no reemplazan smoke/QA de integración en T012/T013. Responsable: Developer. Depende T005–T010.
- [ ] **T012 · PARCIAL/BLOQUEADA POR DECISIÓN PO** PO-008-004 autorizó el paquete SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8` y destino DEV. Enviar completó exit 0 y Swagger PASS; platform/config coinciden con lo autorizado, pero manifest-list resultante `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` difiere del aprobado `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d`; attestation también difiere. Developer detuvo antes del smoke. Responsable: PO decide si acepta la identidad activa para smoke o indica alternativa autorizada; después Developer continúa T012. No repetir inspección ni Enviar, no probar F39 como SPEC008, no desplegar solo para generar recibo. Depende T011 y decisión PO.
- [ ] **T013 · BLOQUEADA** QA independiente en Angular: matriz AC-008-01..15, comparación visual PreClinic escritorio/móvil y regresión focal de consultas/referencias SPEC006. Registrar PASS/FAIL/PARTIAL/BLOCKED por caso. Responsable: Tester. Depende de decisión/resolución T012 y T004; no ejecutar sobre F39 ni presumir que la imagen actual es la candidata aprobada.
- [ ] **T014** Conciliar reportes/handoffs y recomendar cierre sin alterar QA; cierre formal queda al PO. Responsable: Coordinator. Depende T013.

## Dependencias

```text
T001 + T002 + T003 + T004
             ↓
T005 → T006 → T007
   ├────→ T008 + T009
   └────→ T010 (después de T007–T009) → T011 → T012 → T013 → T014

T002 → T015 → T016 → T006
```

T002 está completada con el hallazgo de escritura de turnos; T003 está parcial. T005/T008/T009 pueden avanzar en Angular en paralelo. La integración de captura T006 depende de T015/T016. El preflight es obligatorio antes de modificar código API. No cambiar API activa/desplegarla, permisos ni búsqueda.

- [x] **T015** Preflight de API compartida antes del primer cambio: traer referencia activa a carpeta aparte, cotejar fuente con `D:\Proyectos\API_dev`, registrar mapeo y build base. Evidencia y hashes en `handoffs/008-alta-compania-guiada/DEV_REPORT.md`. Sin cambios de fuente, `Preparar`, `Enviar` o despliegue. Regresiones y paquete/manifiesto de la candidata quedan en T011/T012. Responsable: Developer.
- [x] **T016** Acción aditiva `BEGIN_CAPTURE` en el SP actual y ruta `/company-registration/v1/capture`, autorizada por PO-008-003, implementada localmente con uso de tablas existentes; conserva permiso CHAT, ownership/nonce/revisión/idempotencia, y no ejecuta búsqueda/Foundry ni `Chat_SaveConversationTurn`. `/confirm`, esquema y API activa sin cambios. Contrato offline 27/27 y builds API/Angular correctos. Evidencia/hashes en `handoffs/008-alta-compania-guiada/DEV_REPORT.md`. Runtime y persistencia SQL siguen pendientes en T012/T013.
