# Tasks — SPEC 011 Alta guiada de Roles

**Estado:** propuesta; no despachada, pendiente de decisiones y aprobación del paquete. Las tareas de rutina incluidas en una futura aprobación no requerirán autorizaciones PO por ID.

## B1 — investigación y cierre de contrato

- [x] T001 [Coordinator] Inspeccionar rutas/controladores/repositorios locales: no hay operación HTTP de creación de Role; `User_AssignRole` es asignación, no alta de catálogo. Referencias en `research.md`.
- [ ] T002 [Developer] Tras aprobación, cotejar semántica efectiva de collation/normalización con la BD mediante preflight SQL autorizado; sin cambiar la regla compuesta ni consultar filas de negocio innecesarias.
- [ ] T003 [Coordinator] Cerrar contrato, permiso/alcance y decisiones de captura; registrar una sola consulta PO solo si la evidencia local no resuelve una decisión material.
- [ ] T004 [Coordinator] Revisar criterios, dependencias y referencias visuales exactas; marcar cambios de UI sin cambio visual.

## B2 — preparación DEV (tras aprobación)

- [ ] T005 [Developer] Preflight SQL/API rutinario por las vías aprobadas; verificar candidato/estado, sin pedir confirmaciones rutinarias al PO.
- [ ] T006 [Developer] Preparar fixture sintético propio por Aplicación y Name únicos, baseline de Roles y cero asignaciones; documentar correlación y cleanup exactos.

## B3 — API y persistencia

- [ ] T007 [Developer] Implementar/reusar contrato de alta en la API existente; validar sesión, permiso, alcance, estado de Aplicación, Name/Description y error estable; devolver el Id de SQL.
- [ ] T008 [Developer] Garantizar unicidad concurrente usando constraint existente y operación atómica/patrón vigente; no cambiar esquema sin necesidad documentada.
- [ ] T009 [Developer] Implementar correlación/idempotencia y lectura status/view según patrón vigente compatible; no crear duplicado ante respuesta perdida.
- [ ] T010 [Developer] Pruebas API contract/unit para éxito, autorización, límites, duplicado mismo app/otro app, doble confirmación y ausencia de asignaciones.
- [ ] T011 [Developer] Publicar el candidato exacto API a DEV por runbook vigente tras terminar; registrar hash igual en Preparar/Enviar y smoke aplicable.

## B4 — Angular

- [ ] T012 [Developer] Reusar flujo/panel Pantallas y selección estructurada de Aplicación, sin confirmación redundante; capturar Name y Description opcional.
- [ ] T013 [Developer] Mostrar resumen corregible, permitir Cancelar sin alta y restaurar chat; conservar avances tras error y consultar estado ante respuesta perdida antes de reintentar.
- [ ] T014 [Developer] Pruebas focales de servicio/componente para recorrido y recuperación; build local.

## B5 — primero E2E y luego bordes

- [ ] T015 [Developer] Ejecutar primero AC-011-01 E2E real DEV: exactamente un Role esperado, Id generado, cero filas de asignación; postcheck y cleanup exactos.
- [ ] T016 [Tester] Repetir independientemente el recorrido principal DEV sobre fixture propio y candidato identificado; conservar evidencia de cada capa.
- [ ] T017 [Developer] Probar Cancelación, selección ya elegida/ambigua/sin resultados y errores de Name/Description sin perder captura.
- [ ] T018 [Developer] Probar Name duplicado mismo Application, mismo Name en otra Application, carrera y doble envío con correlación exacta.
- [ ] T019 [Developer] Verificar ausencia de escrituras en RoleScreens/UserRoles/ApplicationUsers y resultado luego de respuesta ambigua.
- [ ] T020 [Tester] Ejecutar bordes L3 en forma independiente, sin repetir subcasos PASS de Development.
- [ ] T021 [Tester] Regresión focal de Pantallas/Aplicaciones en los componentes efectivamente modificados y cotejo visual aprobado.

## B6 — salida

- [ ] T022 [Coordinator] Analizar cobertura FR/AC→Tasks→Tests, conciliación de reportes, riesgos y recomendación de cierre sin promover parciales.
- [ ] T023 [PO (Vladimir)] Emitir orden formal de cierre si decide cerrar; conservar pendientes/excepciones y QA real.

