# SPEC 001 — Plataforma de control de usuarios y accesos de Marvirtual

**Estado:** DRAFT · **Nivel propuesto:** L3 · **Fecha:** 2026-11-26

## Problema

Marvirtual administra varias aplicaciones con cuentas, membresías, roles y pantallas configurados en un modelo común. Los administradores necesitan una sola interfaz web para gestionar las cuentas y los accesos de las aplicaciones, conservando el modelo de permisos que cada aplicación ya utiliza.

## Objetivo

Entregar una plataforma web administrativa que centralice la gestión de usuarios y permita configurar por aplicación el acceso, los roles y los permisos de pantalla, integrándose con la API existente y SQL Server mediante procedimientos almacenados.

## Decisiones confirmadas por el Product Owner

1. Tecnologías iniciales: cliente Web Angular en `MarVirtualWeb/`, API propio de Marvirtual en `API/` y SQL Server mediante SP.
2. El API de Marvirtual seguirá apuntando al ambiente DEV durante la etapa actual.
3. Se creará un RAG denominado `RAG-MarVirtual` para lo que se desarrolle como parte de esta plataforma.
4. La plataforma sirve para gestionar las cuentas de Marvirtual y sus aplicaciones desde un punto central.
5. El acceso se mantiene según el patrón existente en TPREFACCIONES, REVANNCHA y HINEBA: cada aplicación registra sus pantallas; los permisos asociados al rol determinan las pantallas accesibles.
6. Cada aplicación administra su propio catálogo de pantallas, roles y asignaciones. La plataforma central permite administrarlos en contexto de la aplicación seleccionada.
7. Aplicaciones actuales: HINEBA, HINEBAAPP, REVANNCHA, TPREFACCIONES y TURNNO.
8. TURNNO no está terminado; su futura administración también deberá controlar dispositivos. Se considera fase posterior, salvo acceso básico a cuentas que se valide en Clarify.
9. No se necesita bitácora de cambios administrativos.
10. `REFA.Companies` no se usa para control general de acceso. La empresa general no limita acceso de usuarios hasta que se defina una relación de datos apropiada.

## Contexto de datos vigente (consulta entregada por PO)

| Aplicación | Estado | Usuarios habilitados reportados | Roles existentes | Pantallas registradas |
|---|---:|---:|---|---:|
| HINEBA | Activa | 12 | HINADMIN, HINVENTAS | 3 |
| HINEBAAPP | Activa | 12 | HINALMACEN | 2 |
| REVANNCHA | Activa | 6 | Administrador, Recepción, Socio | 7 |
| TPREFACCIONES | Activa | 70 | Admin, GUEST, Sales, User | 6 |
| TURNNO | Activa | 4 | ADMIN, KIOSK, SysAdmin | 0 en el resultado compartido |

Hay 93 cuentas, 67 activas/no eliminadas y 10 bloqueadas en el resultado compartido. La pertenencia a aplicaciones se solapa. `GeneralCompanies` contiene `MarV01` / `HINEBA`; HINEBA y HINEBAAPP reportan una empresa habilitada, las demás ninguna. Esto no prueba que la empresa participe en el acceso de cada usuario. TPREFACCIONES tiene dos entradas de búsqueda (`1` y `SearchPage`) que deben conservarse y revisarse con el dueño funcional, sin fusionarlas automáticamente.

## Actores

- **Administrador central:** administra cuentas y sus accesos en las aplicaciones.
- **Administrador de aplicación:** si el negocio lo requiere, administra roles/pantallas sólo de aplicaciones permitidas. Su existencia y límites están pendientes de decisión.
- **Usuario de aplicación:** usa las pantallas autorizadas por sus roles; no opera esta consola salvo permiso explícito.

## Alcance MVP propuesto

- Acceso de administradores al portal, usando autenticación y autorización provistas por la API existente.
- Resumen de cuentas y aplicaciones.
- Búsqueda, detalle y edición de datos de cuenta permitidos; alta de usuario con contraseña inicial segura según mecanismos existentes.
- Estado global de cuenta (activo, bloqueado, eliminado) distinguible de la membresía a una aplicación (habilitada/deshabilitada).
- Asignar/quitar una aplicación al usuario, asignar/quitar roles dentro de esa aplicación y presentar el acceso resultante a pantallas.
- Administrar el catálogo de aplicaciones, roles y pantallas de cada sistema (altas/edición/activación) y sus permisos por rol.
- Validar en servidor que roles y pantallas asignados pertenezcan a la misma aplicación.
- Operaciones mediante API y SP; ningún acceso a SQL desde navegador.
- Estados de carga, error, vacío y confirmación de operaciones sensibles.

### Fuera del MVP

- Administración de dispositivos TURNNO, kioscos, biometría y enrolamiento. Se planifica como SPEC/fase dedicada con su propio modelo de amenazas.
- Administración de sesiones, refresh tokens, dispositivos móviles registrados y visor de errores.
- Permisos por acción dentro de una pantalla (crear/editar/eliminar), dado que el modelo actual concede acceso por pantalla.
- Acceso por empresa para usuarios: falta relación definida entre `Users` y `GeneralCompanies`.
- Auditoría/bitácora de quién cambió usuarios, roles o permisos.
- Migrar autenticación o crear un servicio/API alternos.

## Requisitos funcionales propuestos

- **FR-001:** El administrador consulta las aplicaciones activas y el resumen de cuentas.
- **FR-002:** Puede buscar usuarios por username, correo y nombre y filtrar por estado y aplicación.
- **FR-003:** Puede ver el estado global de la cuenta y, separadamente, su estado por aplicación.
- **FR-004:** Puede crear y actualizar cuentas mediante los flujos existentes; nunca puede leer ni recuperar la contraseña.
- **FR-005:** Puede habilitar/deshabilitar la membresía del usuario a una aplicación sin confundirla con el estado global.
- **FR-006:** Puede asignar uno o varios roles del sistema seleccionado a un miembro habilitado de ese sistema.
- **FR-007:** Puede crear y mantener roles y asociarles pantallas activas del mismo sistema.
- **FR-008:** Puede registrar y mantener pantallas con código, ruta, título, orden y estado dentro de una aplicación.
- **FR-009:** Muestra las pantallas que resultan de los roles del usuario y explica la asignación origen (rol). No presume que visibilidad sustituya autorización de API.
- **FR-010:** Bloquear/inactivar/eliminar una cuenta requiere confirmar el alcance global; deshabilitar membresía confirma sólo el sistema seleccionado.
- **FR-011:** Los cambios no crean registros de auditoría de administración.

## Requisitos no funcionales propuestos

- **NFR-001 Seguridad:** autenticación existente, autorización de servidor para cada operación y mínimo privilegio; sesión y tokens gestionados conforme al contrato existente.
- **NFR-002 Protección de datos:** nunca retornar hash, salt, tokens ni códigos secretos a Angular; no registrar datos sensibles.
- **NFR-003 Integridad:** cambios de rol/pantalla y alta de usuarios se validan y ejecutan con operaciones consistentes; API reporta errores recuperables.
- **NFR-004 Mantenibilidad:** estructura Angular por dominio y capas API existentes; contratos explícitos, tipos fuertes y configuración separada por ambiente.
- **NFR-005 Usabilidad:** accesible por teclado, etiquetas claras, interfaz responsiva, confirmación con alcance explícito.
- **NFR-006 Rendimiento:** listas paginadas/buscables desde servidor; fijar objetivos de latencia/volumen durante Clarify.
- **NFR-007 Operación:** usar la telemetría existente sin exponer PII/secretos y sin agregar una bitácora funcional de cambios.

## Criterios de aceptación de alto nivel

1. Un administrador autorizado puede encontrar una cuenta y distinguir estado global del estado de membresía por aplicación.
2. Los cambios de acceso afectan sólo el ámbito seleccionado y se reflejan en la lectura posterior.
3. Un usuario puede recibir roles de la aplicación seleccionada; la interfaz refleja las pantallas correspondientes.
4. Un rol no puede recibir pantallas de otra aplicación, aun si se altera la solicitud HTTP.
5. Las pantallas nuevas se registran con código/ruta de su aplicación y se entregan por el mecanismo de autenticación que usa esa app (p. ej., `my-screens` en HINEBA).
6. Operaciones de administración no exponen hashes, salts, secretos o tokens.
7. No se genera bitácora de cambios administrativos.

## Riesgos y decisiones por aclarar

- ¿La plataforma tendrá aplicación y registro propios en `security.Applications`? ¿Cómo se provisiona el primer administrador sin autoasignación abierta?
- ¿Qué rol existente identifica a los administradores centrales y en qué aplicación se validará?
- ¿El MVP debe permitir sólo alta y asignación de usuarios existentes o también crear cuentas nuevas? ¿Qué flujo de activación/contraseña inicial usa cada sistema?
- ¿Desactivar una membresía invalida sesiones/tokens actuales de esa aplicación? ¿Cuál es el comportamiento hoy?
- ¿Se podrá modificar nombre, correo, teléfono y estado de correo desde consola? Definir campos editables.
- ¿Los administradores centrales pueden gestionar todas las cinco aplicaciones o habrá alcance por aplicación?
- ¿Se implementan altas/edición de aplicaciones en MVP o se considera catálogo administrado técnicamente, con CRUD sólo para roles/pantallas?
- HINEBA actualmente deriva pantallas activas de roles en `Auth_GetUserScreens`; la API también debe autorizar cada dato/operación. Revisar contratos y comportamiento vigente antes de cambiarlo.
- TURNNO requerirá un módulo de dispositivos y revisión de amenazas separada.
- Conteos de usuarios son una instantánea y no compromisos de datos semilla.

## Dependencias y supuestos

- El API propio de Marvirtual residirá en `API/`, partirá del API Mantarraya existente y apuntará a DEV en esta etapa. Se debe confirmar qué proyectos y contratos se reutilizan y declarar configuración del destino DEV sin revelar secretos.
- `RAG-MarVirtual` será el RAG dedicado a lo creado para esta plataforma; su ubicación/tecnología e integración quedan para el bloque técnico correspondiente.
- `security.Applications`, `ApplicationUsers`, `Users`, `Roles`, `UserRoles`, `Screens`, `RoleScreens`, `GeneralCompanies`, `CompanyApplications` forman el modelo base.
- La administración de empresa no se une a REFA. `Users.CompanyId -> REFA.Companies` queda fuera del acceso general.
- Los cambios requeridos de SP o esquema se definirán con contrato y revisión de datos en Plan. El destino actual de desarrollo es DEV; esta SPEC no autoriza cambios en producción.

## Nivel y justificación

**L3 propuesto** por gestionar identidades, autorización y datos de seguridad de todas las aplicaciones; los errores pueden ampliar o revocar accesos y afectar sesiones existentes. Requiere diseño completo y QA independiente. La clasificación se confirma durante Analyze.

