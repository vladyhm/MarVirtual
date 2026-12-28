# Plan — SPEC 012 Alta guiada de usuarios

**Fecha:** 2026-12-13 · America/Mexico_City  
**Estado:** aprobado para implementación por el PO el 2026-12-13; desarrollo en curso.  
**Nivel:** L3.  
**Destino:** API Mantarraya DEV en Mac mini por túnel documentado y Angular local; SQL DEV según preflight. Producción excluida.

## Enfoque

Extender el flujo de captura guiada reutilizando únicamente piezas compatibles de Pantallas/Roles. Crear un endpoint nuevo y un contrato versionado dentro de la API compartida; no crear una API/proveedor paralelo. Revisar convenciones del proveedor, SP, login y autorización antes de implementación. El administrador autorizado podrá conceder todos los Roles de todas las Aplicaciones y el servidor revalidará esa autorización. La primera prueba funcional es el E2E de alta real especificado en TP-012-01; los builds y pruebas por capa son apoyo y no lo sustituyen.

## Arquitectura y límites

- **Angular:** `MarVirtualWeb/src/app/features/access-admin/`; seleccionar una sola vez Application y Role con IDs obtenidos de servicios autorizados, mostrar review y estados de carga/error/cancelación.
- **API:** proyecto unificado Mantarraya en `D:/Proyectos/API_dev`; contrato propuesto [`contracts/user-registration-v1.md`](contracts/user-registration-v1.md). No se cambia login de otras aplicaciones ni se reutiliza el registro TPRefacciones tal cual.
- **SQL:** SP/SQL parametrizados desde API. La confirmación debe agrupar User nuevo (si aplica), ApplicationUsers y UserRoles en una sola transacción. Un objeto auxiliar MARVIRTUAL para estado/idempotencia solo se agrega si T003 demuestra que el patrón no cubre la necesidad y el paquete aprobado lo declara.
- **Autorización:** política administrativa Faro existente, validada en servidor; el administrador autorizado puede conceder todos los Roles de todas las Aplicaciones. Revalidar sesión y autorización al Confirm. C-012-02 está resuelta por PO; no se acepta autorización basada solo en UI.
- **Alta nueva:** solicitar Email, Password, Name y Phone; Application y Role se eligen mediante selectores. Derivar UserName del Email y ApplicationCode/RoleName de las selecciones. Para cuenta existente solo pedir Email, Application y Role; reutilizar sin pedir ni cambiar Name, Phone, Password o accesos previos.
- **Credencial sensible:** capturar Password en control enmascarado temporal del chat, aislado del composer general y no persistido en historial/transcript. Mantener solo en memoria del cliente hasta resultado de Confirm/Status; transmitir por HTTPS solo a Confirm. API valida con la política existente, genera hash/salt en servidor y descarta plaintext; excluirlo también de logs, telemetría, errores, respuestas y evidencia. T001 debe identificar esa política y verificar compatibilidad con login.
- **Activación:** para cuenta nueva creada desde el chat, escribir `EmailActivated=true`, `EmailActivatedAt` UTC y `SalesActivationStatus=1` desde API; no enviar email desde este flujo. No cambiar estos campos para una cuenta existente.
- **Datos:** validar Email con validador estándar del API, trim solo externo y límite 256. Derivar UserName exactamente del email. Si excede 100 o colisiona con otra cuenta, rechazar sin truncar/sobrescribir y permitir corregir el correo o cancelar. Confirmar límites/validación de Name y Phone contra esquema/proveedor en T001/T002, sin truncar. Usar usuarios sintéticos propios y correo controlado; una cuenta de prueba sin otros Roles en la aplicación. Preflight, baseline y cleanup exacto por identidad/fixture; no tocar usuarios reales ni grants ajenos.
- **Visual:** seguir la referencia aprobada de Pantallas/Roles, marcado sin cambio visual. Antes de cualquier cambio visual, requerir referencia/cambio concreto según reglas PreClinic.
- **Pruebas:** pruebas unitarias/contractuales de API y Angular; E2E DEV; Tester independiente L3; regresión focal de los componentes compartidos realmente modificados.

## Bloques funcionales

| Bloque | Resultado | Dependencias |
|---|---|---|
| B1 Diseño proveedor y gates | inventario API/Auth/SP/DB, Clarify C-012-01/02, política de Password y límites Name/Phone, contrato final, modelo y fixture | revisión del paquete; decisiones materiales cerradas |
| B2 Preparación DEV | preflight SQL/API/UI, candidata/versión, cuenta sintética y Application/Role/Screen de fixture sin colisiones, cleanup exacto | B1; autenticación de prueba y acceso de datos sintéticos |
| B3 Proveedor API/persistencia | endpoint, transacción, permisos, errores, idempotencia, valores `EmailActivated=true`/fecha UTC y `SalesActivationStatus=1`, credencial según Clarify y pruebas técnicas | B2; API code sync/versión; orden DDL/SP si aplica |
| B4 Cliente Faro | selector de Email/Application/Role, revisión de Screens, captura, cancel y recovery | contrato y proveedor implementados |
| B5 Developer E2E | TP-012-01 primero; crear usuario sintético, completar activación, login a la app y verificar menú/denegación | B3/B4, candidato DEV, fixture seguro, C-012-01/02 cerrados |
| B6 Bordes y QA L3 | casos TP-012-02..12; Tester independiente; regresión focal | primer E2E y preflight/smoke sin fallas críticas |
| B7 Conciliación | cobertura, DEV_REPORT/TEST_REPORT y recomendación; cierre solo PO | dictámenes y pendientes conciliados |

## Dependencias (sin ciclos)

Paquete aprobado → B1 → B2 → B3 → B4 → TP-012-01 Developer → bordes Developer → Tester independiente → conciliación → decisión de cierre PO. Aprobación PO registrada el 2026-12-13; la escritura SQL/DEV queda dentro del alcance y sujeta a preflight y fixture seguro.

## Seguridad, atomicidad y recuperación

- Buscar usuario por correo con semántica SQL verificada; validar que no haya conflicto por Email/UserName antes de crear. Mantener el correo completo como UserName cuando quepa; jamás truncar.
- Para usuario nuevo, Name/Phone, UserName derivado, Email, hash/salt calculados por servidor, `EmailActivated=true`, `EmailActivatedAt` UTC y `SalesActivationStatus=1` se persisten en la transacción junto con membership y Role, sin enviar correo. Password solo se recibe por el control sensible temporal y nunca se conserva ni expone en claro. En usuario existente no se alteran perfil, credencial o estados. Cuenta, membership y Role deben ser atómicos.
- Para usuario existente, conservar perfil/CompanyId/estado y relaciones. Membership inactiva o cuenta bloqueada/eliminada no se reactiva automáticamente.
- Revisar RoleScreens/Screens dentro de transacción o con bloqueo/consistencia equivalente para impedir confirmar un Role que ya no tiene Screens activas.
- La autorización no se deriva del cliente ni del transcript. Mantener Password fuera del transcript/historial y secretos fuera de logs y evidencia.
- Frente a timeout, consultar `status` de OperationId antes de otro envío; idempotencia también cubre carreras/replay.

## Publicación DEV

El PO autorizó publicar el endpoint nuevo en el destino DEV documentado si la integración lo requiere. T015 forma parte de la secuencia después de implementación y gates de seguridad/preflight. No incluye producción.

## Preflight y listo para QA

Antes de consultas/escrituras SQL, seguir el preflight autenticado vigente en `handoffs/WORKFLOW.md`; confirmar DB, principal y objeto requeridos. Antes de QA, Development identifica versión/candidata observada y registra smoke aplicable sin FAIL/BLOCKED crítico. Tester prepara sesión propia, fixtures y referencias y ejecuta dictamen independiente. No depender de inspección Docker. No afirmar candidata exacta sin evidencia de entrega.

## Constitución

Cumple API compartida, Angular sin SQL, contratos explícitos, control server-side, atomicidad, tratamiento seguro de secretos y QA L3. El PO aprobó implementación y publicación solo DEV al superar gates. Producción, commit y push quedan fuera. El paquete no modifica SPEC008–011.
