# CURRENT_TASK — SPEC 015 Liga guiada de Usuario y Rol

**Fecha:** 2026-12-16 · America/Mexico_City  
**Estado:** `DRAFT`; análisis documental inicial completado. No hay aprobación conjunta para iniciar desarrollo.  
**Nivel propuesto:** L3.  
**Destino:** Angular local + API/SQL DEV Mantarraya por túnel, solo tras aprobar paquete; producción excluida.

## Solicitud y avance

El PO pidió preparar el SPEC para asignar Roles a Usuarios existentes y auditar los conectores Compañía–Aplicación y Pantalla–Rol para copiar su mecanismo sin inventar infraestructura. Se cotejaron SPEC013/014, UI Angular y DDL/SP oficiales disponibles en lectura. Se crearon SPEC, Clarify, Plan, Tasks, modelo, contrato propuesto, plan de pruebas, checklist y reporte de auditoría.

## Hallazgos relevantes

- El patrón común visual/funcional es chip estructurado, conector activo, panel izquierdo, selección explícita, revisión, estado, Guardar único y Cancelar restaurador.
- La asignación usa las tablas existentes `UserRoles` y `ApplicationUsers`; membresía faltante se crea junto al rol de forma atómica, inactiva se rechaza. No se propuso tabla nueva.
- El SP legado `security.User_AssignRole` no cubre membresía ni todas las validaciones; contrato propuesto está dentro de Mantarraya compartida. La ruta/tipos/adaptación se cotejan en T001.
- Los cierres anteriores de SPEC013/014 conservaron residuales y QA parcial según sus reportes; no se interpretan como PASS L3 global.

## Pendientes y gates

| ID | Responsable | Estado | Dependencia/condición de salida | Evidencia/faltante |
|---|---|---|---|---|
| Aprobación conjunta | PO | Pendiente | Revisar/aprobar SPEC, Plan, Tasks y test-plan; habilita inicio técnico según gates | Aún no existe aprobación expresa del paquete SPEC015 |
| T001–T004 | Coordinator | Definidas, no iniciadas | Solo tras aprobación; T001 ejecuta preflight SQL antes de cualquier consulta SQL y coteja la ruta/API actual | Research documental existente; falta cotejo con source/OpenAPI y evidencia del preflight |
| T005–T009 | Developer | No iniciadas | T001–T004, autorización de alcance vigente, preflight; publicar API solo a DEV | No hay código/ejecución bajo SPEC015 |
| T010–T014 | Developer | No iniciadas | Contrato cerrado; consumir proveedor compartido | No hay código/ejecución bajo SPEC015 |
| T015–T019 | Developer | No iniciadas | API+Angular candidatas y fixtures propios | No hay recorrido E2E ni DEV_REPORT |
| T020–T021 | Tester | No iniciadas | Candidata DEV y gate QA | No hay QA independiente ni TEST_REPORT |
| T022–T023 | Coordinator | No iniciadas | Resultados de Development/Tester; residual conciliado y orden PO de cierre | No hay cierre ni dictamen global |

El análisis Spec-Kit (Analyze) debe ejecutarse después de tener `tasks.md`; es de solo lectura y su reporte se entregará en el chat. El paquete permanece no aprobado aunque los artefactos estén listos.
