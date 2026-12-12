# Seguimiento — SPEC010 Alta guiada de Pantallas

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Nivel:** L3.  
**Estado formal:** `DRAFT / NOT APPROVED / NOT READY_FOR_DEV`.  
**Último evento:** auditoría comparativa de SPEC008/009; Clarify, Plan, Tasks y matriz actualizados; análisis de consistencia se presenta en esta entrega.  
**Alcance vigente:** preparación documental solamente. Sin implementación, login, preflight SPEC010, consulta/escritura SQL, HTTP funcional, cambio de permiso, publicación ni producción.

## Identidad

- SPEC siguiente confirmado: **010**, directorio `specs/010-alta-pantalla-guiada/`.
- `.specify/feature.json` selecciona ese directorio.
- SPEC008 y SPEC009 permanecen intactos y cerrados; sus resultados parciales/excepciones no son PASS de SPEC010.
- Snapshot inicial previo a esta revisión documental: `snapshots/2026-12-10-before-clarify-plan-tasks/`.

## Auditoría y decisiones

- La evidencia de cierres de SPEC008/009 y reportes asociados se sintetiza en `specs/010-alta-pantalla-guiada/audit-spec008-spec009.md`.
- Clarify concluye sin preguntas de producto abiertas; permiso/alcance exacto, selector y operación de escritura/estado son gates técnicos para Development.
- Se incorporaron AC-010-10/11 para acentos/Unicode y autoscroll, y AC-010-12 para estado inicial limpio al iniciar después de una consulta o flujo anterior, por reportes del PO en este chat. No son resultados de Tester previos.
- La API de escritura de Screens no se encontró en la inspección local; `my-screens` es lectura. La ruta de catálogo `/chat` no es selector privado ni autorización por Aplicación.
- La conexión rutinaria ya establecida no vuelve a solicitarse al PO: Angular `http://localhost:4200`; proxy `/api` → `127.0.0.1:15009` → túnel Mac `127.0.0.1:15008`; SQL DEV `127.0.0.1,11433` → Mac `127.0.0.1:1433`, `MarVirtualDb_Dev`, usuario `marvirtual_dev`, secreto efímero desde SECRET. Usar `local-executor.mjs`, `runLocalQaCase`, A-CHAT y preflight SQL independiente según aplique. La ruta es conocida, pero ningún login/preflight/QA de SPEC010 se declara ejecutado.
- Instrucción permanente del PO: publicar a DEV el API al terminar un desarrollo aprobado dentro del alcance; no se publica en esta preparación. Producción sigue excluida.
- Las decisiones de SPEC009 (cierre por excepción, aceptación WCAG parcial, foco/placeholder, uso de SP instalados y detención de T034) no se heredan como cambios de UI, permiso SQL ni resultado de SPEC010. No se volverá a pedir en SPEC010 la lectura cerrada de T034.

## Seguimiento global

| Referencia / acción pendiente | Responsable | Estado verificable | Dependencia / condición de salida | Evidencia / faltante |
|---|---|---|---|---|
| Revisar y aprobar SPEC010, Clarify, Plan y Tasks | PO (Vladimir) | `PENDIENTE`; borrador SDD preparado, análisis de consistencia de esta entrega | Aprobar o devolver el paquete. La orden permitirá cerrar gates y handoff; no equivale a PASS ni a ejecución | `spec.md`, `clarify.md`, `plan.md`, `tasks.md`, `tests/test-plan.md`, `audit-spec008-spec009.md`; sin implementación ni QA |
| T004 — identificar permiso de alta y alcance por Aplicación | Developer | `PENDIENTE / GATED` por aprobación SDD | Tras aprobación, cotejar policy/claims/SQL vigente por la ruta autorizada sin cambiar grants; si no existe política, detener escritura y documentar propuesta dentro del alcance | `research.md`; política exacta aún no verificada |
| T005–T007 — cerrar selector no conversacional, escritura/status e interfaces proveedor-consumidor | Developer | `PENDIENTE / GATED` por aprobación SDD; no se encontró write API de Screens en la inspección local | Confirmar rutas/contratos existentes; si faltan, desarrollar proveedor API antes del consumidor Angular. No usar `/chat` para respuestas capturadas | `contracts/application-selector-v1.md`, `contracts/screen-registration-v1.md`; revisión local sin prueba runtime |
| T001–T003, T008–T009 — preparación/candidato, preflight, fixture y referencia | Developer | `NOT_PREPARED` | Tras aprobación, usar conexiones QA/SQL ya establecidas; completar preflight SQL autenticado antes de READY_FOR_DEV, IDs de fixtures/cleanup y referencia visual exacta. Escalar solo si una pieza PreClinic es realmente ambigua | `tests/test-plan.md`, `design-references.md`, `QA_LOGIN_DEV.md`; preflight/candidato/fixture no ejecutados |
| T031 — preparar referencia API antes del primer cambio | Developer | `PENDIENTE / GATED` por aprobación SDD | Traer referencia activa de Mac a carpeta separada y validar mapeo de paquete/staging antes de editar API_dev; no sobrescribir fuente local | `tasks.md`; no se ejecutó `Traer` ni empaquetado en esta preparación |
| T010–T013 — implementar proveedor/cliente del alta principal | Developer | `NOT_RUN / GATED` por aprobación SDD | Cerrar permiso/alcance y contratos; T031 precede el primer cambio API; implementar y probar proveedor antes del consumidor Angular | `tasks.md`; sin cambios de código ni suites |
| T032 — publicar API aprobada a Mantarraya DEV | Developer | `PENDIENTE`; autorización permanente de publicación DEV vigente, no ejecutada | Después de implementación/pruebas del proveedor, congelar SHA de paquete, usar runbook existente, conservar versión previa, reconciliar recibos y verificar rutas; precede E2E AC-010-01 | `tasks.md`; ningún paquete/candidato DEV de SPEC010 existe aún |
| T014–T016 — primera prueba principal AC-010-01 | Developer; luego Tester independiente | `NOT_RUN` | Candidato DEV publicado, preflight SQL, cuenta/permiso/alcance y fixture reiniciable. Developer hace primero el E2E real; luego smoke del mismo candidato y Tester repite independientemente | Evidencia aún inexistente; comprobar exactamente una fila, ApplicationId/valores, cero RoleScreens y cleanup correlacionado |
| T017–T025 — selector, límites, cancelación, idempotencia y autorización | Developer; luego Tester | `NOT_PREPARED` | Después del E2E prioritario, contratos e fixtures por caso. No mezclar fixtures mutables ni inferir comportamiento de Aplicaciones desde Compañías | Casos AC-010-04..09 en `tests/test-plan.md`; sin resultados |
| T026–T030 — regresión, visual, acentos, autoscroll y estado limpio postconsulta | Developer; luego Tester | `NOT_PREPARED` | Candidato congelado y referencia aprobada; navegador QA real 1440×900/390×844. La suite DOM no acredita scroll/layout | AC-010-10..12 y `REG-010-01` en `tests/test-plan.md`; sin ejecución |
| T030 — matriz final y recomendación | Coordinator | `PENDIENTE` | Tras desarrollo y dictamen Tester, conciliar estados por caso sin promover parciales; presentar recomendación. Solo orden explícita del PO cierra SPEC | `tasks.md`, `CURRENT_TASK.md`; no se llegó a QA |

PO (Vladimir): revisa y aprueba o devuelve el paquete SPEC010 actualizado. Tras aprobación, Coordinator asigna a Development T004–T009 para cerrar gates y preparación con las conexiones ya documentadas; no hace falta reconfirmar acceso rutinario. La publicación de API en DEV ya está autorizada para después de un desarrollo aprobado; no hay despliegue en este encargo.
