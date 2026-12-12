# Guía de trabajo — Marvirtual Platform

## Propósito y alcance

Este repositorio contiene la plataforma Web central en `MarVirtualWeb/`. La API unificada de Mantarraya compartida por HINEBA y Faro tiene su código oficial de Windows en `D:\Proyectos\API_dev`; su destino DEV es la Mac mini. Se creará un RAG nuevo llamado `RAG-MarVirtual` para el conocimiento de esta plataforma y los módulos que se desarrollen aquí. La plataforma permite a los administradores gestionar cuentas y accesos a aplicaciones corporativas. Cada aplicación conserva su catálogo de pantallas y roles; los permisos de rol determinan las pantallas visibles mediante su mecanismo de autenticación.

## Autoridad y flujo SDD

- La guía compartida de `D:\Proyectos\AGENTS.md` aplica en este workspace.
- Los documentos SDD aprobados por el Product Owner son autoridad para implementación. Este archivo no aprueba la SPEC ni autoriza cambios en sistemas externos.
- El [flujo operativo SDD](handoffs/WORKFLOW.md) define la secuencia, las puertas y la preparación verificable de QA.
- `specs/002-faro-login-accesos/` contiene SPEC 002, cerrada por excepción expresa del Product Owner; su paquete conserva el alcance visual y los pendientes en `handoffs/002-faro-login-accesos/`.
- Mantener el alcance acotado a esta plataforma. No cambiar la API compartida, SQL, aplicaciones cliente, producción, secretos ni infraestructura sin que el SDD aprobado declare expresamente esos destinos y cambios.
- No crear ni actualizar bitácora de cambios de administración: el Product Owner indicó que no se requiere trazabilidad de esos cambios.
- La solución Faro se organiza en `MarVirtualWeb/` (Angular) y `RAG-MarVirtual/` (cuando se incorpore); consume la API compartida cuyo código está en `D:\Proyectos\API_dev`. El destino de DEV es la Mac mini. Cualquier cambio de ambiente requiere actualización del SDD y autorización de alcance.

## Arquitectura y prácticas

- Cliente: Angular, siguiendo la organización por dominio de `Hineba/PlataformaWeb`: `core/`, `features/<dominio>/`, `shared/`, composición en `app.routes.ts`.
- Servidor: consumir la API existente de Mantarraya. No introducir una API paralela ni conectividad SQL desde Angular.
- Persistencia: SQL Server mediante procedimientos almacenados existentes o nuevos autorizados; consultas parametrizadas desde la API. Cambios de esquema/SP requieren especificación y revisión de impacto.
- Mantener contratos HTTP explícitos y versionados; separar modelos de transporte, servicios de aplicación, acceso a datos y controladores según la organización vigente de la API.
- Validar autorización en servidor para cada operación. Ocultar una ruta o botón en Angular no es un control de seguridad.
- Nunca exponer contraseñas, hashes, salts, tokens, códigos de recuperación ni secretos en la UI, logs, evidencia o repositorio.
- Preferir estados explícitos, operaciones idempotentes donde corresponda, transacciones SQL para cambios que deban ser atómicos, y errores API sin datos sensibles.
- UI accesible, adaptable a móvil y escritorio, formularios con validación, confirmaciones para bloqueos/deshabilitaciones, y feedback de carga/error/vacío.
- No implementar ni inventar auditoría de cambios. Los campos operativos ya existentes (por ejemplo quién bloqueó una cuenta) conservan el comportamiento actual cuando la API los utiliza.

## Datos de referencia confirmados

La instantánea de datos compartida por el Product Owner reporta cinco aplicaciones activas: HINEBA, HINEBAAPP, REVANNCHA, TPREFACCIONES y TURNNO; 93 usuarios, 67 activos/no eliminados, 10 bloqueados. Usuarios habilitados por aplicación: 12, 12, 6, 70 y 4 respectivamente. Estos conteos se solapan y no se suman como usuarios únicos. Las cifras son referencia de análisis, no fixtures ni valores constantes.

TURNNO está en desarrollo y el futuro alcance incluirá administración de dispositivos; no asumir que su catálogo de pantallas está completo. Cada sistema registra sus propias pantallas y asigna permisos a roles de ese sistema. `REFA.Companies` pertenece a la gestión de REFA y no define el acceso general a aplicaciones. `GeneralCompanies`/`CompanyApplications` representan el catálogo de empresas generales y las aplicaciones habilitadas por empresa; no hay relación demostrada entre la cuenta `Users` y `GeneralCompanies` para autorizar usuarios por empresa.

## Entrega

Al iniciar implementación debe existir un bloque y una tarea aprobados, con módulos, destinos y criterios definidos. Reportar únicamente validaciones realmente realizadas. No hacer commit ni push sin autorización expresa.

## Agentes y skills de MarVirtualFaro

- MarVirtualFaro es el nombre del proyecto en Codex; su raíz de trabajo es esta carpeta. Resolver las rutas desde aquí y comprobar que las variables `SPECIFY_*` y la SPEC activa pertenezcan a este proyecto antes de ejecutar herramientas.
- Las skills locales están en `.agents/skills/`. Invocaciones: `$faro-coordinador` para coordinación y artefactos SDD; `$faro-developer` para implementación y verificación técnica autorizadas; `$faro-tester` para QA independiente en L2/L3. Conservan la activación explícita de los roles de origen.
- Antes de asumir un rol, leer su documento canónico: `AGENTES/COORDINADOR/AGENTS.md`, `AGENTES/DEVELOPMENT/AGENTS.md` o `AGENTES/TESTER/AGENTS.md`. Las skills son puntos de entrada; las responsabilidades y límites están en esos documentos.
- Precedencia: instrucciones superiores y permisos efectivos → `.specify/memory/constitution.md` → SPEC/Plan/Tasks aprobados → esta guía y `handoffs/WORKFLOW.md` → `handoffs/SDD_BLOCKS.md` → skills/referencias → evidencia. La Constitution adopta el proceso y las reglas existentes de MarVirtualFaro; su modificación requiere instrucción expresa del PO.
- Coordinator posee los artefactos SDD de decisión: SPEC, Clarify, Plan, Tasks, contratos, research, data model, quickstart, checklists y plan de pruebas. Development posee implementación, pruebas técnicas y `DEV_REPORT.md`; Tester posee sus comprobaciones, evidencia y `TEST_REPORT.md`. Development y Tester registran resultados en sus reportes y handoffs, sin modificar los artefactos SDD de decisión ni reportes ajenos.
- Clasificar cada SPEC nueva o expresamente reabierta como L1/L2/L3 conforme a Constitution y `handoffs/SDD_BLOCKS.md`. L1 usa autoverificación real y `DEV_VERIFIED`, sin Tester; L2 usa QA focalizada; L3 usa SDD completo y QA independiente. El acceso, los permisos y los datos sensibles requieren los controles L3 correspondientes.
- Agrupar Tasks por bloques funcionales verificables. Antes de `READY_FOR_DEV`, Coordinator resuelve dependencias proveedor→consumidor y decisiones funcionales materiales; antes de `READY_FOR_QA`, Development acredita preflight y smoke aplicables. Mantener HMS y evidencia proporcional; `PARTIAL`/`BLOCKED` no se convierten en `PASS`.
- Para toda SPEC de Faro que consulte SQL DEV o aplique migraciones, exigir el preflight SQL autenticado e independiente definido en [`handoffs/WORKFLOW.md`](handoffs/WORKFLOW.md#preflight-sql-dev-para-spec-que-requieren-consultar-o-migrar). El handoff local registra la evidencia sin secretos; una falla bloquea solo el trabajo dependiente de SQL.
- Coordinator, Development y Tester trabajan por defecto en el mismo chat, anunciando cada cambio de responsable y su HMS. Tester ejecuta sus comprobaciones y emite su propio dictamen. Otro chat sólo se usa a petición del PO o ante una limitación técnica documentada, con transferencia y acuse verificables.
- Aplicar el [alcance de la autorización vigente y sus excepciones](handoffs/WORKFLOW.md#autorización).
- Todo SDD, reporte y evidencia se escribe en español, con rutas relativas y fechas con zona horaria. Los registros de `handoffs/` documentan el proceso de desarrollo. Se conserva la decisión de producto de no agregar bitácora de cambios administrativos.
- Conservar los archivos oficiales de Spec-Kit. Sus skills, scripts y plantillas respetan el flujo, los roles y las autorizaciones locales.
- Consultar `.specify/feature.json` para saber qué SPEC seleccionan las herramientas. Para estado, versión y bloqueos, consultar su `handoffs/<SPEC>/CURRENT_TASK.md`; el [índice del proyecto](handoffs/PROJECT_STATUS.md) no es una fuente de estado.
- Revalidar Git, rama y HEAD cuando existan. Si no hay repositorio verificable, registrar `NO_DISPONIBLE`; no inicializar Git ni bloquear QA por esa sola ausencia.

- Aplicar en todos los SPEC de Faro la regla de ejecución y manejo de bloqueos de [`handoffs/WORKFLOW.md`](handoffs/WORKFLOW.md#ejecucion-y-manejo-de-bloqueos-en-todo-spec): ejecutar hallazgos autorizados por rol, bloquear solo casos dependientes y registrar evidencia y acción concreta antes de avanzar.

## QA DEV reutilizable

- En SPEC que modifica API, planificar desde el inicio la entrega del proveedor: rutas requeridas → implementación/pruebas → publicación DEV expresamente autorizada → cotejo OpenAPI/fixtures → integración/smoke/QA. Resolver si publicación está incluida al aprobar el SDD; no equiparar código local ni Swagger200 con rutas desplegadas. Aplicar `handoffs/WORKFLOW.md`, sección «Dependencia de publicación desde la planificación». La regla no concede permiso de desplegar donde esté excluido.

- Ejecutor local común: `node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' preflight` y la acción `login --alias A-CHAT`. Desde Codex, si la red del sandbox está restringida, invocar el comando exacto mediante `exec_command` con `sandbox_permissions="require_escalated"` y justificación QA; respetar aprobación/denegación efectiva. El 2026-12-09 esta vía acreditó formulario200 y login200/historial permitido. No trasladar comandos rutinarios al PO ni exigir custodio/Chrome extension. Para escenarios en la misma sesión usar `runLocalQaCase`; guía vigente en `handoffs/QA_LOGIN_DEV.md`. Aplica a futuras tribus y SPEC Faro.

- Por instrucción expresa del PO del 2026-12-08, el acceso rutinario de Faro DEV es: abrir `http://localhost:4200/login`, introducir usuario y contraseña de la cuenta QA desde SECRET y pulsar **Iniciar sesión**. Este procedimiento permanece para futuras tribus. Guía y comando: [QA_LOGIN_DEV.md](handoffs/QA_LOGIN_DEV.md).
- Usar navegador/contexto QA propio y el lector de `tools/faro-qa-runner/src/secret-reader.mjs`, en memoria. Se permite rellenar los campos directamente con la automatización soportada. No son requisitos del login otro host, SSH, IAB, portapapeles, marcador sintético, candidata T041/4218 ni un permiso adicional por intento. El host local está expresamente autorizado aunque coincida con el equipo de trabajo del PO; la sesión y cuenta QA son propias.
- El login es una comprobación ejecutable de preparación y puede realizarse antes de `IN_QA`. La preparación de datos, su reset, referencias visuales y aprobación de una candidata funcional condicionan sus casos respectivos; no impiden abrir el formulario ni autenticar una cuenta QA ya autorizada.
- Credenciales solo en memoria y en sus campos del formulario; sin valores en argumentos, logs, chat, capturas ni reportes. Autenticación y autorización se registran por separado. La autorización de acceso no concede roles, escrituras de negocio, producción ni PASS global.
- A-CHAT es el control positivo; A-SIN-CHAT y A-MFRIOS son identidades negativas existentes. La propiedad de un fixture limita su modificación o reset, no el login normal autorizado. Cada SPEC conserva sus pruebas, datos y resultados; una sesión QA propia puede continuar los casos autorizados sin intervención del PO.
