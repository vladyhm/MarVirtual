# SPEC 002 — MarVirtual Faro: Login y Administración de accesos

**Estado del paquete:** CERRADO POR EXCEPCIÓN PO · **Aprobación funcional:** DRAFT · **Revisión documental:** 2 · **Nivel del alcance actual:** L1  
**Actualización:** 2026-11-28 · Zona: `America/Mexico_City`.  
**Responsable:** Coordinator · **Implementación L1:** prototipo visual ejecutado con PO-002-APP-006 y ampliación PO-002-APP-007; no autoriza alcance L3.

> Cierre del alcance visual L1 por orden expresa del PO, 2026-11-29. El cierre conserva el resultado Development `PARTIAL`; no certifica `DEV_VERIFIED`, QA, autenticación ni seguridad funcional. Véase `handoffs/002-faro-login-accesos/DEV_REPORT.md` y `AUTHORIZATIONS.md`.

## Identificación y continuidad

El PO denomina esta entrega **SPEC 002**. Se actualiza el paquete existente
`specs/001-plataforma-control-accesos/`, antes titulado SPEC 001, sin crear
otro paquete, mover la carpeta ni cambiar `.specify/feature.json`. La ruta
conserva su identificador histórico; no constituye una segunda SPEC 001.
El borrador anterior y sus decisiones se preservan en
`handoffs/002-faro-login-accesos/revision-documental-20261128/`.

No se encontró aprobación previa de SPEC/Plan/Tasks ni bloque implementable.
Las decisiones de producto confirmadas se distinguen de las propuestas del
borrador anterior. Esta revisión no declara completadas sus funcionalidades.

## Problema y objetivo de esta entrega

Faro es el panel interno de Mar Virtual para administrar los accesos a sus
aplicaciones. Esta entrega define **solamente el diseño navegable** de Login
y Administración de accesos, fiel a las capturas del PO y construido a partir
de la plantilla local. El botón «Continuar con Google» lleva a la maqueta de
Administración; en este alcance no acredita identidad ni crea sesión.

## Decisiones confirmadas por el Product Owner

| ID | Decisión vigente | Fuente / alcance |
|---|---|---|
| D-001 | Frontend Angular en `MarVirtualWeb/`; reutilizar la API existente de Mantarraya en `API/`, en DEV, cuando se integre funcionalidad. | Decisión anterior precisada por la solicitud actual: no crear otra API ni conectar Angular a SQL. |
| D-002 | Se prevé `RAG-MarVirtual` para el conocimiento de esta plataforma. | Se conserva la decisión anterior; su integración se difiere. |
| D-003 | La plataforma central administra cuentas y accesos; cada aplicación conserva sus pantallas, roles y mecanismo de autenticación. | Decisión previa conservada. |
| D-004 | Aplicaciones de referencia: HINEBA, HINEBAAPP, REVANNCHA, TPREFACCIONES y TURNNO. | No implica acceso automático a todas ellas. |
| D-005 | TURNNO sigue en desarrollo; dispositivos, kioscos y biometría quedan fuera de este diseño. | Decisión previa conservada. |
| D-006 | No crear bitácora de cambios administrativos. | Se conservan únicamente campos operativos y registros del proceso SDD. |
| D-007 | `REFA.Companies` no determina acceso general; no inferir autorización usuario-empresa desde `GeneralCompanies`/`CompanyApplications`. | Decisión previa conservada. |
| D-008 | Capturas: distribución y textos; plantilla local: componentes, estilos e íconos. | `references/login-aprobado-po.png`, `references/administracion-aprobada-po.png`. |
| D-009 | Login con panel negro, faro sin haz exterior, «MarVirtual / El Faro», «Centro de seguridad» y «Continuar con Google». | Arte localizado: `Imagenes/elfaro.png`; conservarlo. |
| D-010 | Administración conserva navegación, «Alta de usuarios», «Alta de aplicación» y «Solo lectura · Sin cambios automáticos». | Los diálogos son ejemplos visuales, no fixtures ni reglas de negocio. |
| D-011 | En el primer bloque sólo se diseña: pulsar «Continuar con Google» navega a Administración. | Respuesta expresa del PO en este chat, 2026-11-28. |
| D-012 | Ambas tarjetas son únicamente visuales; asistente visual y RAG posterior. | Respuestas expresas del PO, 2026-11-28. |
| D-013 | Se autorizan `ti-chart-bubble` y `ti-circle`, disponibles en la plantilla, para las clases filled ausentes. | Respuesta expresa del PO, 2026-11-28; no crear íconos. |
| D-014 | Incorporar a Constitution «Lógica de negocio y validaciones centralizadas en SP». | Mandato explícito actual; no autoriza aplicar SQL ni modificar código. |
| D-015 | La etapa documental inicial sólo actualizaba el borrador y esperaba aprobación. | Después se aprobó B-006 mediante PO-002-APP-006; la ampliación visual D-016 se autorizó con PO-002-APP-007. Continúan excluidos API/SQL, producción, commit y push. |
| D-016 | Administración incluye el avatar y el elemento «Log Out» de la plantilla; en el prototipo «Log Out» sólo navega a `/login`. | Instrucción expresa posterior del PO. No representa revocación de sesión ni logout de Google/API. |

## Alcance actual confirmado: prototipo visual

- Dos vistas Angular propuestas: Login y Administración de accesos.
- Navegación local entre vistas mediante el botón existente de Google.
- Marca, imagen aprobada, composición, textos principales, tarjetas y
  conversación de referencia. Los contenidos del diálogo sólo forman parte
  de la presentación y no alimentan pruebas, permisos ni un RAG.
- Tarjetas sin formularios, altas, cambios de datos ni asignaciones.
- Asistente sin consultas, envío de mensajes, carga de archivos, micrófono,
  lectura de datos reales ni herramientas de escritura.
- Adaptación a móvil/escritorio y operación accesible del botón de navegación.
- Avatar del menú de perfil y «Log Out» reutilizados de `ai-assistant.html`;
  el elemento sólo navega a `/login`, sin sesión real que revocar.
- Reutilización de HTML/CSS/íconos existentes, sin modificar `Plantilla/`,
  ejecutar sus demos ni añadir bibliotecas visuales o recursos no aprobados.

Las rutas de maqueta no son rutas protegidas: una URL directa puede presentar
Administración con el mismo contenido estático. Eso no representa ingreso a
un sistema ni autorización. No se crean tokens, sesiones o permisos, ni se
invoca Google, Mantarraya, SQL o RAG. El avatar/logout autorizados después de
la captura son navegación local y no representan cierre de sesión real.

## Requisitos del prototipo

| ID | Requisito confirmado | Aceptación |
|---|---|---|
| FR-012 | Login reproduce la composición aprobada y usa `Imagenes/elfaro.png`; no usa la ilustración demo. | CA-001, CA-002 |
| FR-013 | «Continuar con Google» navega a Administración, también por teclado. | CA-003 |
| FR-014 | Administración conserva navegación y las dos tarjetas sólo visuales. | CA-004 |
| FR-015 | Asistente conserva la apariencia y la leyenda de sólo lectura, con diálogo estático. | CA-005 |
| FR-016 | Cada pieza importante y recurso tiene origen recuperable en el mapa de plantilla. | CA-006 |
| FR-017 | El prototipo no consume contratos ni realiza autenticación, persistencia o consultas reales. | CA-007 |
| FR-018 | Las dos vistas son accesibles y adaptables, sin incorporar controles ajenos a las capturas. | CA-008 |
| FR-023 | Administración muestra el avatar de plantilla; al activarlo aparece «Log Out», que navega a `/login`. | CA-009 |

## Requisitos anteriores conservados y diferidos

FR-001 a FR-010 eran **propuestas**, no aprobaciones de implementación.
Se mantienen sus IDs y su intención en el backlog funcional; no se ejecutan
ni se consideran satisfechos con el prototipo.

| ID | Intención conservada | Condición futura |
|---|---|---|
| FR-001 | Consultar aplicaciones activas y resumen de cuentas. | Contratos y alcance por operador. |
| FR-002 | Buscar cuentas por username, correo, nombre y filtros. | Paginación/campos/datos autorizados. |
| FR-003 | Diferenciar estado global de cuenta y membresía por aplicación. | Contrato de lectura revisado. |
| FR-004 | Crear/actualizar cuentas por flujos autorizados, sin recuperar contraseñas. | Confirmar flujo por aplicación; no diseñar contraseña inicial desde la tarjeta. |
| FR-005 | Habilitar/deshabilitar membresías por aplicación. | Autorización, SP e impacto sobre sesiones. |
| FR-006 | Asignar/quitar roles del sistema seleccionado. | Membresía y pertenencia de rol verificadas. |
| FR-007 | Mantener roles y permisos de pantalla. | Alcance CRUD y transacción definidos. |
| FR-008 | Mantener catálogo de pantallas por aplicación. | Fuente, contrato y códigos/rutas reales. |
| FR-009 | Mostrar pantallas resultantes y su rol origen. | Diferenciar consulta propia de administración de terceros. |
| FR-010 | Confirmar operaciones globales y por aplicación con su alcance explícito. | Sólo al incorporar esas operaciones. |
| FR-011 | No generar bitácora administrativa. | Decisión permanente, vigente también ahora. |
| FR-019 | Google acredita identidad; sólo cuenta activa y autorizada para Faro puede ingresar; sin autorregistro. | Fase funcional L3; dominio/lista, vínculo Google y primer administrador pendientes. |
| FR-020 | Separar permisos del operador de Faro de los roles administrados en otras aplicaciones. | Política de servidor por operación/aplicación; sin herencia entre sistemas. |
| FR-021 | Acceso denegado, expiración y cierre de sesión con efecto verificable. | Contrato y política de revocación de la fase funcional. |
| FR-022 | Asistente real, si se aprueba, sólo lee información autorizada para el operador. | RAG posterior: sin herramientas de cambio ni filtraciones entre aplicaciones. |

Los NFR-001 a NFR-007 anteriores se conservan: seguridad de servidor,
protección de datos, integridad en SP, organización por dominio, accesibilidad,
paginación/rendimiento y telemetría segura sin bitácora administrativa.
En el prototipo aplican mantenibilidad, accesibilidad, fidelidad visual y
ausencia de datos/servicios reales; los objetivos de volumen/latencia y los
controles funcionales requieren una fase L3 y no se declaran verificados aquí.

## Contexto de datos conservado

Instantánea aportada por PO: 93 cuentas, 67 activas/no eliminadas y 10
bloqueadas. Membresías habilitadas: HINEBA 12, HINEBAAPP 12, REVANNCHA 6,
TPREFACCIONES 70 y TURNNO 4; se solapan, no son usuarios únicos sumables.
Pantallas reportadas: 3, 2, 7, 6 y 0 respectivamente; TURNNO no tiene catálogo
completo demostrado. Roles reportados: HINADMIN/HINVENTAS, HINALMACEN,
Administrador/Recepción/Socio, Admin/GUEST/Sales/User y ADMIN/KIOSK/SysAdmin.
`MarV01`/`HINEBA` y habilitaciones por empresa son contexto, no autorización
individual. Conservar las entradas TPREFACCIONES `1` y `SearchPage` sin
fusionarlas. Ningún conteo, nombre del diálogo o rol se convierte en fixture.

## Criterios verificables actuales

| ID | Resultado requerido |
|---|---|
| CA-001 | Login mantiene panel negro a la izquierda, marca y faro aprobado sin haz exterior; contenido de acceso a la derecha. |
| CA-002 | Textos principales coinciden con las capturas; no aparecen campos de contraseña, autorregistro, Facebook, Apple ni ilustración clínica. La microcopia no legible no se inventa. |
| CA-003 | Un clic o activación por teclado de «Continuar con Google» abre Administración mediante navegación Angular; no abre OAuth ni transmite credenciales. |
| CA-004 | Navegación, título y las dos tarjetas coinciden con la captura; las tarjetas no abren formularios ni crean datos. |
| CA-005 | Se mantiene «Solo lectura · Sin cambios automáticos»; mensajes y sugerencias son estáticos y no consultan, escriben ni envían datos. |
| CA-006 | Recursos usados proceden del mapa aprobado; plantilla original intacta; variantes de íconos limitadas a D-013. |
| CA-007 | En clic y carga por URL directa sólo se presenta la maqueta; no hay llamadas de negocio/autenticación ni almacenamiento de sesión o datos de cuenta. |
| CA-008 | Login y Administración mantienen jerarquía y legibilidad en móvil y escritorio, sin desbordamiento horizontal; foco visible y nombre accesible del botón. |
| CA-009 | Avatar e icono `ti-logout` proceden de `ai-assistant.html` y sus recursos locales. «Log Out» navega mediante Angular a `/login`, sin solicitudes de autenticación/logout, revocación ni almacenamiento de sesión. |

La microcopia ilegible y su transcripción se controlan en C-013. No se
sustituye texto por una frase inventada para dar por cumplido CA-002.

## Criterios futuros de seguridad conservados

No son pruebas ejecutadas ni condiciones para simular autenticación en L1.
Se activan antes de entregar funcionalidad real L3:

| ID | Escenario y resultado requerido |
|---|---|
| CF-001 | Identidad Google válida, cuenta activa y autorización explícita Faro: sesión limitada al alcance del operador. |
| CF-002 | Cuenta no autorizada, inactiva, bloqueada, eliminada, sin vínculo o sin membresía Faro: denegación, sin autorregistro ni alta implícita. |
| CF-003 | URL directa o solicitud manual sin sesión/permiso: servidor rechaza y no devuelve datos, aunque se manipule Angular. |
| CF-004 | Sesión vencida/refresh inválido: no se continúa operando; se muestra estado de sesión vencida según microcopia aprobada. |
| CF-005 | Logout limpia sesión local, invalida renovación de esa sesión/aplicación y resuelve el JWT remanente conforme a política aprobada; no presume cerrar la cuenta Google. |
| CF-006 | Permiso en una app no habilita otra; cambiar IDs/códigos de aplicación no amplía alcance. |
| CF-007 | Roles/pantallas cruzados son rechazados sin escritura parcial; estado global y membresía se diferencian. |
| CF-008 | Si hay RAG real: petición de escritura no produce cambios; consulta fuera del alcance no revela usuarios, roles, conteos ni accesos. |
| CF-009 | Ninguna operación expone secretos en pantalla, errores, logs o evidencia; cada operación tiene autorización de servidor y reglas de datos en SP. |

## Nivel, dependencias y preparación

**L1 clasificado para el diseño actual**, por ser localizado, reversible,
sin autenticación, contratos, datos persistentes, navegación protegida o
permisos reales. La navegación entre maquetas no equivale a navegación
protegida. Usa autoverificación Development y salida `DEV_VERIFIED`; sin
Tester ni dictamen QA en este alcance.

El L3 propuesto del borrador anterior se conserva para la fase funcional.
Cualquier conexión a Google/API/RAG, sesión, dato real o administración de
accesos exige revisar alcance, clasificar L3 y aprobar SDD antes de ejecutar.

Referencias: `clarify.md`, `plan.md`, `tasks.md`,
`tests/test-plan.md`, `references/ui-template-map.md` y
`contracts/dev-inventory.md`. Analyze documental ejecutado en esta revisión; ver hallazgos en la respuesta de Coordinator. La aprobación del plan sigue pendiente.
