# Analyze — SPEC 012 Alta guiada de usuarios

**Fecha:** 2026-12-13 · America/Mexico_City  
**Estado:** Analyze actualizado con las decisiones PO de endpoint nuevo, alcance de Roles, `EmailActivated` y publicación DEV; paquete borrador, no READY_FOR_DEV.

## Matriz de cobertura inicial

| Criterio/riesgo | Especificación | Plan | Task/caso | Estado de análisis |
|---|---|---|---|---|
| Crear nueva cuenta, membership y Role atómicamente | AC-01/08 | B3–B5 | T011/T021, TP-012-01/08 | Cubierto en requisitos; ejecución depende de política/hash de Password y elegibilidad de login verificadas en C-012-01. |
| Reutilizar cuenta existente sin duplicar/cambiar datos | AC-02/07/09 | B3/B5 | T011/T023, TP-012-02 | Cubierto con borde de estados inactivos como fail-closed. |
| Email/UserName límites y duplicados | AC-03 | B1/B3 | T002/T011, TP-012-03 | Email trim externo, validador estándar y máximo 256; UserName=email, máximo 100. Si no cabe o colisiona, corregir correo o cancelar; collation/DEV pendiente. |
| Datos nuevos Name/Phone/Password | AC-01/11 | B1/B3/B4 | T001/T012/T016, TP-012-01/13 | PO decidió solicitarlos para cuenta nueva; revisar límites de Name/Phone y política/hash. Password solo en control sensible temporal; requiere prueba de no persistencia en historial/logs/evidencia. |
| Aplicación/Role/screens y autorización | AC-04/05/06 | B1/B3 | T010/T024, TP-012-04/05/06/10 | C-012-02 resuelta: administrador autorizado puede conceder cualquier Rol de cualquier Aplicación; falta validar la autorización real server-side. |
| Perfil/roles existentes y CompanyId | AC-07 | B3/B5 | T011/T023, TP-012-02 | Cubierto; no mutar CompanyId, no eliminar roles. |
| Activación y credenciales | AC-11 | B1/B3 | T001/T012, TP-012-01/13 | PO autorizó capturar Password en control temporal sensible para cuenta nueva; persiste solo hash/salt de servidor. `EmailActivated=true`, fecha UTC y `SalesActivationStatus=1` sin correo. Política de contraseña, límites de Name/Phone y compatibilidad del login se verifican en C-012-01. |
| Cancel/atomicidad/idempotencia | AC-08/09/10 | B3/B5 | T013/T021/T025, TP-012-07/08/09 | Cubierto a nivel diseño; necesita contrato y fixture correlacionado. |
| Texto/visual/accesibilidad | AC-12 | B4/B5 | T020, TP-012-12 | Referencia Pantallas/Roles; sin cambio visual por defecto; retest focal a cambios compartidos. |
| E2E y seguridad de sesión | AC-01/11 | B5 | T021/T022, TP-012-01/11 | Orden correcto: primero Developer E2E completo, luego Tester independiente. |

## Hallazgos de severidad

| Severidad | Hallazgo | Resolución en paquete |
|---|---|---|
| HIGH | `User_Create` local requiere PasswordHash/PasswordSalt e inserta Users+ApplicationUsers; `User_AssignRole` se llama después. El controlador legacy puede dejar cuenta/membership creadas si la asignación falla. | Operación nueva transaccional/idempotente; no reutilizar endpoint TPRefacciones. Password temporal se procesa con el hasher/política vigentes y nunca se persiste en claro. |
| HIGH — riesgo aceptado por decisión PO | El alcance permite al administrador autorizado conceder Roles privilegiados de todas las Aplicaciones. | C-012-02 fija el alcance; el endpoint nuevo debe revalidar identidad/permisos en servidor y probar denegación a actores no autorizados. No es un bloqueo de decisión, sí un requisito de seguridad. |
| HIGH | Autorización solo en selector/UI permitiría asignaciones no permitidas, o que un Role pierda Screens entre review y confirm. | Revalidar Application/Role/Screens y permiso en Confirm; caso negativo runtime. |
| HIGH | Retry/timeout de una transacción de tres entidades puede duplicar o dejar estado incierto. | Idempotency key y Status/replay de la misma operación; pruebas de atomicidad/fallo. |
| MEDIUM | Email puede exceder `UserName` o colisionar; usuarios eliminados pueden interferir según constraints. | Rechazar antes de guardar; corregir correo o cancelar; preflight de constraints/collation y test controlado. |
| HIGH | Password capturado en el chat podría filtrarse a historial, logs o telemetría; también puede no cumplir política o el login requerir otros indicadores. | Campo sensible no persistido; excluir secreto de todo artefacto observable; validar política y login en C-012-01. No asumir que Google aplica a toda Aplicación. |

## Grafo y resultado

El grafo proveedor→consumidor está acíclico: decisión/contrato e inventario → preflight/fixture → API+persistencia → Angular → E2E Developer → QA Tester → cierre. La cobertura está ligada por AC a casos TP y Tasks. No existe evidencia de SQL DEV consultado ni de runtime en este ciclo.

## Hallazgo A1 del informe anterior — RESUELTO

El informe previo marcó inconsistencia porque el diseño condicionaba el endpoint nuevo a que no hubiera ruta compatible. El PO decidió diseñar un endpoint nuevo para SPEC012. SPEC, Clarify, Plan, Tasks y contrato ya expresan esa dirección. La tarea técnica futura cotejará convenciones y compatibilidad de la API compartida, sin reabrir la decisión ni reutilizar el registro TPRefacciones.

**Conclusión actualizada:** la decisión de endpoint nuevo, C-012-02 (todos los Roles de todas las Aplicaciones para administrador autorizado), captura sensible de Password/Name/Phone para cuenta nueva, `EmailActivated=true` + fecha UTC + `SalesActivationStatus=1` sin correo y publicación DEV si se requiere están reflejadas en el paquete. SPEC012 todavía no está listo para DEV: C-012-01 requiere cotejar política/hash de contraseña, límites de Name/Phone, elegibilidad de login y que Password no se filtre a canales persistentes; además faltan gates técnicos y aprobación conjunta. No se implementó, desplegó, consultó SQL ni ejecutó pruebas.
