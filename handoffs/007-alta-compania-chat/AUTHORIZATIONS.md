# Solicitudes y autorizaciones — SPEC 007

**Procedimiento de acceso vigente: PO-007-DEV-028 al final de este registro.** Sustituye las restricciones históricas de medio/host/preparación que impidan el login rutinario autorizado en localhost:4200; las entradas anteriores conservan su fecha y alcance histórico.

Registro append-only. Fechas del 2026-12-07, America/Mexico_City. Los IDs locales
identifican instrucciones efectivamente recibidas; no convierten solicitudes en
aprobaciones adicionales.

## PO-007-DOC-001 — Redacción de SPEC

- **Fuente:** solicitud del PO en el chat vigente, «Nuevo SPEC: Alta de Compañía desde el chat de Faro».
- **Autoriza:** redactar el SPEC con diagrama, ejemplo, originales PreClinic,
  catálogo/responsable/permiso, pruebas y decisiones pendientes; investigar por lectura.
- **Límite explícito:** «No implementes ni escribas datos hasta que el PO apruebe el SPEC».
- **Alcance funcional propuesto:** crear solo compañías, sin edición/baja ni
  asignación de aplicaciones, usuarios, roles o permisos. Otras altas no se habilitan.
- **Estado:** solicitud documental vigente. No hay aprobación de SPEC/Plan/Tasks,
  SQL, despliegue, commit, push o cierre.

## PO-007-VIS-002 — Sustitución del disparador y cinco iconos verdes

- **Fuente:** corrección posterior del PO: no agregar nuevo botón independiente;
  homologar cinco cajas excluyendo Dispositivos y utilizar el diseño verde de Usuarios.
- **Referencia:** `specs/007-alta-compania-chat/references/cajas-verdes-po.png`.
- **Cambio específico:** recuadros de iconos de Compañías, Aplicaciones, Pantallas,
  Roles y Usuarios como Usuarios, con '+' verde integrado. Sustituye el Primary
  sólido independiente de la solicitud inicial.
- **Límites:** Dispositivos conserva estado; no habilita altas de las otras cuatro
  entidades ni recolorea badges/conectores. Las confirmaciones Outline
  Success/Primary permanecen en el borrador.
- **Estado:** instrucción visual incorporada a SPEC DRAFT; no es aprobación de implementación.

## PO-007-VIS-003 — Ubicación del «+»

- **Fuente:** respuesta del PO a la pregunta de ubicación en este chat:
  «Sí, debajo del icono dentro del recuadro».
- **Decisión:** ubicación fijada para los cinco recuadros verdes; no lateral ni
  botón externo. Se conserva como criterio visual AC-007-01.
- **Estado:** decisión visual específica. Falta aprobación del paquete y
  preparación de la comparación; no se modificó código.

## PO-007-SCOPE-004 — Alta funcional exclusiva de Compañías

- **Fecha/hora de registro:** 2026-12-07T15:33:34-06:00, America/Mexico_City.
- **Fuente:** confirmación del PO en este chat: «Solo Compañias funcionara para este SPEC».
- **Decisión:** únicamente Compañías inicia el flujo de alta. Los otros cuatro
  «+» de la homologación son visuales y no ejecutan comandos ni operaciones.
  Dispositivos sigue fuera del cambio. Consultas y referencias de SPEC006 se conservan.
- **Trazabilidad:** FR-002/024 y AC-007-05 de la SPEC; no amplía permisos de datos.
- **Estado:** alcance confirmado e incorporado al borrador. No constituye
  aprobación del paquete SDD ni resuelve D-001..004.

## PO-007-DOC-005 — Trabajo de Clarify, Plan y Tasks

- **Fuente:** solicitud del PO «trbajemos en el CLARIFY, PLAN, TASKS».
- **Alcance:** resolver ambigüedades y preparar artefactos SDD/plan de pruebas;
  investigación de lectura necesaria para esa planificación, sin implementación,
  migraciones ni escritura de datos.
- **Límites:** conserva el alta exclusiva de Compañías y la espera de aprobación
  del paquete para desarrollo. No autoriza despliegue, commit, push ni cierre.

## PO-007-CLARIFY-006 — Q-001, autorización según acceso al CHAT

- **Registro:** 2026-12-07T15:37:16-06:00, America/Mexico_City.
- **Pregunta:** ¿Quién podrá iniciar y confirmar el alta de compañías desde Faro?
- **Respuesta literal:** «Todos los que tengan acceso al CHAT».
- **Decisión:** todas las personas con acceso autorizado vigente al CHAT pueden
  iniciar y confirmar; el servidor revalida el mismo acceso en ambos puntos.
  No se exige un permiso adicional ni se amplía el acceso al chat.
- **Efecto SDD:** D-002 resuelta; FR-006/014 y AC-007-06/14 actualizados. La
  cuenta negativa carece de acceso al chat; no existe un rol de solo consulta
  del chat que tenga prohibida el alta bajo esta decisión.

## PO-007-CLARIFY-007 — Q-002, responsable funcional PO

- **Fuente:** respuesta del PO: «No inventes nuevos ROLES solo ponle PO».
- **Decisión:** responsable funcional del catálogo: **PO**. No se crea un rol
  ni un permiso nuevo del producto. Coordinator documenta el mecanismo propuesto
  en Plan para aprobación junto con el paquete; no se habilita escritura ahora.

## PO-007-CLARIFY-008 — Q-003, código y nombre únicos

- **Respuesta literal:** «Si, solo que ni codigo ni nombre se pueden repetir».
- **Decisión:** confirma campos obligatorios, recorte de espacios extremos,
  conservación de escritura, límites reales 50/100 UTF-16, alta activa y regla
  CI_AS. Agrega unicidad independiente de nombre, además de código, incluyendo
  compañías inactivas. El dato válido se conserva ante colisión del otro.
- **Impacto:** la base actual no restringe Name único; Coordinator debe incluir
  protección e impacto en Plan/Tasks. La investigación agregada de duplicados es
  de solo lectura; no se eliminan, fusionan ni corrigen registros automáticamente.

## PO-007-CLARIFY-009 — Q-004, microcopia aprobada

- **Registro:** 2026-12-07T15:45:33-06:00, America/Mexico_City.
- **Respuesta:** «Usar los dos textos propuestos (Recomendado)».
- **Textos exactos:** chat «Consultas y alta de compañías · Sin cambios
  automáticos»; Compañías «Alta desde el chat». Mantener estilos existentes.
- **Estado:** decisión visual puntual incorporada; no es aprobación global de
  implementación. Clarify completa cuatro respuestas y continúa Plan/Tasks.

## PO-007-DOC-010 — Analyze

- **Fuente:** instrucción del PO «adelante con el ANALYZE» durante la preparación
  de Tasks/matriz en este chat.
- **Autoriza:** completar esos insumos y ejecutar revisión de consistencia
  entre SPEC/Clarify/Plan/Tasks/contratos/pruebas y Constitution, en solo lectura.
- **Límites:** no equivale a aprobación de desarrollo, SQL, despliegue, commit,
  push o cierre. El dictamen se entrega en el chat conforme a la skill.

## PO-007-DEV-011 — aprobación explícita del paquete y ejecución

- **Registro:** 2026-12-07T16:50:58-06:00, America/Mexico_City.
- **Fuente:** instrucción explícita del PO en este chat: «Apruebo el SPEC y adelante con el desarrollo», con mandato de ejecutar las 39 Tasks y los 24 casos de prueba, paralelizar lo independiente, exigir @Browser a Tester para pruebas WEB y publicar la tabla de seguimiento al terminar cada tarea.
- **Autoriza:** ejecutar el alcance de specs/007-alta-compania-chat/spec.md, plan.md, tasks.md y tests/test-plan.md, incluidos preparación, migración y pruebas solo en los destinos DEV/aislados expresamente descritos por el paquete; encadenar Coordinator → Developer → Tester en este chat. El permiso vigente para iniciar y confirmar sigue siendo «tener acceso al CHAT»; no se crean roles de producto.
- **Límites:** solo el alta de compañías; no habilita altas para las otras cuatro cajas, edición, baja, reactivación, asignación de aplicaciones/usuarios/roles/permisos, auditoría, producción, cambios de ambiente fuera del Plan, ni credenciales expuestas. Tester utilizará @Browser para cada prueba WEB. Sin autorización para commit, push o cierre de SPEC.
- **Ejecución:** aprobación registrada; las tareas aún requieren su evidencia y acuse reales. B001 puede comenzar. B002/B004 quedan sujetos a sus preflight y dependencias verificables; B003 visual puede prepararse en paralelo. QA no inicia antes de candidata exacta y handoff L3.

## PO-007-DEV-012 — cuentas sintéticas y login QA condicional

- Registro: 2026-12-07T17:04:40-06:00, America/Mexico_City.
- Fuente: instrucción explícita del PO en este chat.
- Autoriza: usar el lector autorizado de SECRET para localizar y verificar en DEV únicamente las entradas con encabezados exactos «# Usuario ADMIN portal FARO (QA)» (A-CHAT) y «# Usuario SIN ACCEOS portal FARO (QA)» (A-SIN-CHAT). Reutilizar ambas cuentas, comprobar que autentican y validar su acceso efectivo al CHAT; no crear cuentas, roles ni permisos para sustituirlas.
- Login condicional: intentar primero el login normal de Google. Solo si Tester acredita que Google impide ejecutar las pruebas, habilitar temporalmente un login usuario/contraseña en una instancia DEV-QA aislada, aceptando exclusivamente esas dos identidades y credenciales temporales en SECRET. Debe estar deshabilitado por defecto, ausente/inaccesible en producción, no permitir suplantación ni bypass, y la sesión debe pasar por la autorización API normal. Deshabilitarlo y verificarlo después de QA.
- Límites/evidencia: nunca copiar secretos/tokens a chat, logs, capturas, código o handoffs. No modificar el login Google normal. No habilitar nada hasta registrar el bloqueo real de Google. El fallback no es un permiso o rol nuevo del producto.

## PO-007-DEV-013 — acceso invitado de prueba local DEV-QA

- **Registro:** 2026-12-07T20:22:06-06:00, America/Mexico_City.
- **Fuente:** nueva instrucción explícita del PO en este hilo. Esta decisión sustituye únicamente la condición previa de demostrar fallo Google antes de preparar la ruta local de prueba; no valida ni cambia Google.
- **Autoriza a Developer:** implementar una vía de autenticación de prueba para SPEC007 en una instancia DEV-QA privada y local, con solo dos identidades sintéticas diferenciadas: A-CHAT con el acceso CHAT ya vigente y A-SIN-CHAT sin CHAT. Invitado significa identidad autenticada, no anónimo. Las credenciales temporales se obtienen del almacén autorizado SECRET; no se copian a código, chat, logs o evidencia.
- **Controles obligatorios:** identidad allowlist A-CHAT/A-SIN-CHAT; emisión de sesión con la identidad preservada; autorización server-side normal del CHAT para cada operación; no añadir roles/permisos ni conceder acceso adicional; solo datos y base sintéticos/aislados; acceso local/privado sin exposición a Internet; apagado por defecto; endpoint ausente del artefacto de producción (no basta ocultar el control); login Google normal sin cambios.
- **QA y cierre:** entregar a Tester URL local y procedimiento saneado, comprobar por separado alta permitida y autenticación denegada al CHAT sin cambios para A-SIN-CHAT, y verificar default-off/ausencia en producción. Al finalizar, deshabilitar y demostrar indisponibilidad. El método local no se reporta como validación de Google. Si falta SECRET o aislamiento, detener el uso de credenciales y reportar el bloqueo concreto.
- **Límites:** solo pruebas locales DEV-QA de SPEC007; no autoriza deploy, cambios en DEV compartido/producción, Internet, SQL productivo, suplantación, terceros ni credenciales expuestas.

## PO-007-DEV-014 — aclaración de cuentas para DEV-QA

- **Registro:** 2026-12-07T20:42:29-06:00, America/Mexico_City.
- **Fuente:** instrucción explícita del PO en este hilo para T040.
- **Aclaración:** reutilizar únicamente las entradas existentes de SECRET: A-CHAT (`# Usuario ADMIN portal FARO (QA)`) y A-SIN-CHAT (`# Usuario SIN ACCEOS portal FARO (QA)`). No crear cuentas ni usar cuentas personales.
- **Límites:** esta decisión aclara las identidades y no añade permiso/rol, no cambia la autorización normal de Faro, no habilita escrituras en base DEV compartida y mantiene la exclusión de producción. Developer usa solo el lector autorizado de las dos entradas; no publica ni copia valores a chat, reportes, código o logs. Si el lector no está disponible, documenta mecanismo/permiso puntual y continúa trabajo independiente.

## PO-007-DEV-015 — login invitado de A-CHAT solo en DevQA

- **Registro:** 2026-12-07T20:49:41-06:00, America/Mexico_City.
- **Fuente:** instrucción explícita del PO en este hilo; prevalece sobre la condición previa de no sustituir Google dentro de DevQA. No cambia Google de Release/producción.
- **Autoriza a Developer:** en fuente `API_dev`, sustituir solo el paso de autenticación Google del perfil/compilación DevQA por login invitado con la sección exacta `# Usuario ADMIN portal FARO (QA)` de `.secrets/Credenciales.env`; usar por ahora solo A-CHAT. Leer únicamente esa sección, sin exponer el archivo completo ni valores. No crear cuentas.
- **Controles:** después de autenticar, conservar los validadores vigentes de usuario, sesión y permisos; no cambiar policy/SP, no generar claims para saltarlos, no añadir roles/permisos. Login DevQA apagado por defecto, loopback y ausente del artefacto Release/producción; no desplegar durante esta tarea.
- **Límites de prueba:** pruebas controladas sin conectar, consultar o escribir en la DB compartida. La comprobación del SP y el QA integral quedan pendientes hasta que exista un entorno autorizado. A-SIN-CHAT queda reservada para retest posterior. La afirmación del PO de que A-CHAT tiene CHAT es contexto funcional, no resultado independiente de autenticación/acceso.
- **No valida Google:** T003 continúa independiente y pendiente.

## PO-007-DEV-016 — lectura DEV para validar A-CHAT

- **Registro:** 2026-12-07T20:55:09-06:00, America/Mexico_City.
- **Fuente:** respuesta del PO a la aclaración de T040: «Solo lectura en DEV».
- **Autoriza:** resolver en DEV la identidad/estado/roles de la cuenta A-CHAT existente durante la prueba del login, siempre que todas las operaciones sean de lectura. La lectura se limita a lo requerido por el pipeline normal de autenticación/sesión/permisos.
- **Límites:** no DDL/DML, altas, cambios de datos, cuentas nuevas, migración ni SP de registro de compañías. No cambiar policy/SP ni desplegar. Si cualquier tramo de login requiere escribir, se detiene. A-SIN-CHAT no se usa en esta fase. QA integral queda pendiente.
- **Atribución:** el PO informó A-CHAT=CHAT; es una atestación funcional, no evidencia independiente. La autenticación y acceso se registran por separado.

## PO-007-DEV-017 — reutilizar el acceso normal HINEBA para ELFARO

- **Registro:** 2026-12-07T21:04:48-06:00, America/Mexico_City.
- **Fuente:** instrucciones del PO en este hilo: «utiliza lo que hay es el mismo LOGIN que HINEBA»; «Sigue el flujo normal como si fuera el ACCESO aHINEBA solo que personalizalo para ELFARO pero todo igual»; «no inventes nada utiliza lo que hay y como lo hace»; y confirmación de que el API está en DEV.
- **Decisión:** para SPEC007, reutilizar el patrón de acceso normal que HINEBA ya usa, personalizado para ELFARO. Consumir el endpoint común `POST /api/Auth/login` con `applicationCode=ELFARO`. No crear login invitado, proveedor/ruta/endpoint/token/cuenta nuevos ni modificar fuentes HINEBA.
- **Cuenta actual:** usar solo A-CHAT (`# Usuario ADMIN portal FARO (QA)`) desde `.secrets/Credenciales.env`; leer en memoria y no mostrar credenciales/tokens/correo completo en chat, logs, capturas o reportes. A-SIN-CHAT queda diferida; el nombre/atestación del PO no es resultado independiente.
- **Almacén y efectos:** PO autoriza el almacén existente de DEV para los efectos estándar que el login normal ya ejecuta (p. ej., actualización de último acceso y persistencia de refresh token). Esta precisión reemplaza el límite de solo lectura de PO-007-DEV-016 únicamente para esos efectos rutinarios de autenticación. No autoriza otros DML, alta de compañía, cambios de usuario/rol/permiso, SP de alta, migraciones ni cambios/despliegue de API.
- **Validación:** comprobar autenticación y acceso efectivo al CHAT por separado, manteniendo las validaciones normales del servidor. No ejecutar el SP de alta ni crear compañías en esta comprobación. Google T003 permanece independiente; no se afirma su resultado. Los 24 casos de QA integral siguen requiriendo candidata y handoff.
- **Precedencia:** esta decisión supersede las partes incompatibles de PO-007-DEV-013/015 que proponían login de invitado/DevQA. Se conservan sus restricciones compatibles: no crear identidades, no añadir permisos, no tocar producción ni exponer secretos.

## PO-007-DEV-018 — invitado A-CHAT solo en Faro DEV

- **Registro:** 2026-12-07T21:10:00-06:00, America/Mexico_City.
- **Fuente:** aclaración del PO: «Si sera de invitado y solo servira para dev pero seguira el flujo de HINEBA» y respuesta «Correcto» a la opción A-CHAT por login normal en DEV.
- **Significado:** «invitado» es la identidad sintética A-CHAT y una superficie de acceso de prueba disponible solo en Faro DEV. No es login anónimo ni permite usar la rama `GUEST` existente del API.
- **Implementación autorizada:** adaptar en Faro el formulario/flujo normal de acceso de HINEBA, usando el servicio de sesión existente de Faro y el contrato común `POST /api/Auth/login` con `applicationCode=ELFARO`. El formulario de prueba no aparece en el build Release; el acceso actual de Release queda intacto. No modificar HINEBA, el API compartido ni el contrato de autenticación.
- **Identidad y secretos:** usar A-CHAT únicamente desde su sección exacta en `.secrets/Credenciales.env`, sin incluir valores en argumentos, código, logs, capturas, reportes o chat. No crear cuentas ni usar cuenta personal. A-SIN-CHAT sigue diferida.
- **Persistencia autorizada:** solo los efectos estándar de sesión del login normal en el almacén DEV. No autoriza otro DML, cuentas/roles/permisos, migraciones, alta/SP de compañías, despliegues o producción.
- **Validación:** autenticar A-CHAT y comprobar el acceso efectivo al CHAT por separado, sin ejecutar el SP de alta. No reportar el login como QA de Tester. Los 24 AC siguen sujetos a candidata, @Browser de Tester y handoff L3.
- **Relación con PO-017:** precisa PO-017: el formulario de invitado sí se implementa dentro de Faro Dev, pero reusa el flujo normal HINEBA y no la autenticación anónima ni un endpoint nuevo. La API compartida no requiere cambios.

## PO-007-DEV-019 — acceso QA autónomo en el navegador integrado de este chat

- **Registro:** 2026-12-07T22:03-06:00, America/Mexico_City.
- **Fuente:** el PO pide completar el acceso QA sin intervención de Vladimir, autoriza expresamente introducir usuario y contraseña en desarrollo y precisa finalmente: «usen el navegador de este chat no otro».
- **Medio vigente:** exclusivamente @Browser/IAB de este chat en `http://localhost:4200/login`. La propuesta de ejecutar otro navegador queda detenida; no se habilita Chrome personal, runner externo, otro chat ni puente HTTP de credenciales.
- **Cuenta y mecanismo:** A-CHAT desde su sección exacta de `.secrets/Credenciales.env`, leída en memoria por helper local. Se autoriza introducir los campos en el formulario normal mediante el portapapeles nativo Windows, temporal y sin historial/sincronización, y la entrada nativa CUA a la ventana de Codex que contiene este IAB. Los valores no aparecen en mensajes, argumentos de herramientas/CLI, código, informes, logs o capturas. Vaciar el portapapeles al terminar cada campo; no usar el clipboard virtual fallido.
- **Alcance:** corrección de preparación QA de T040; sin cambio visual o de producto. Autenticación normal ELFARO/API y autorización normal del servidor, con los efectos estándar DEV de sesión ya autorizados por PO-017/018. Sin cambios de roles/permisos, API, Google, SQL/SP de alta, credenciales o cuentas. Solo A-CHAT en esta fase.
- **Criterio de salida:** Tester ejecuta por sí mismo desde sesión nueva en este IAB el login normal con el helper, acredita autenticación y autorización CHAT por separado y registra evidencia saneada. La ejecución de Development no sustituye el dictamen Tester. Los casos de alta avanzan según candidata y preparación efectiva; no se inferirán PASS ni cierre integral.

## PO-007-DEV-020 — atestación sobre escritores de GeneralCompanies

- **Registro:** 2026-12-07T22:17-06:00, America/Mexico_City.
- **Pregunta del Coordinator:** si otros sistemas, jobs o personas escriben directamente en GeneralCompanies, aparte de rutas y scripts de pruebas de este proyecto.
- **Respuesta literal del PO:** «no nadie mas».
- **Alcance:** el PO acredita que no hay otros escritores activos fuera del inventario del proyecto. Permite cerrar esa brecha de información de T004. No acredita por sí sola compatibilidad SET/índices ni presencia de los objetos finales.
- **Condiciones conservadas:** Developer debe probar los escritores finales y las invocaciones de pruebas conocidas, efectuar preflight autenticado independiente y acreditar el script/candidata antes de T010. No elevar permisos ni modificar fuentes de SPEC cerradas; no producción, commit/push o cierre formal. La aprobación de migración y pruebas sigue siendo la del paquete PO-011 y sus gates.

## PO-007-DEV-021 — excepción puntual de preparación A-SIN-CHAT

- **Registro:** 2026-12-07, America/Mexico_City; respuesta recibida mientras desarrollo/QA continúan.
- **Propuesta revisada:** `evidence/DEV-negative-account-setup-proposal-20261207.md`, SHA `78ED3BF0EB8CB06C6974846D698C5F2A7A7A131A53008AC9FAD2E66AA18E5047`.
- **Respuesta explícita del PO:** «Autorizar relación temporal solo para QA DEV» a la creación de una única relación temporal entre la cuenta QA existente A-SIN-CHAT y ELFARO, sin roles, pantallas ni permiso CHAT, con retirada al terminar.
- **Alcance autorizado:** Developer puede crear solo esa fila de `security.ApplicationUsers` en `MarVirtualDb_Dev` conforme a la propuesta y guardas de identidad/estado/cero relación previa. No crear cuenta, cambiar contraseña, SECRET, roles, pantallas ni policy; no añadir otras relaciones. Es fixture de acceso negativo, no funcionalidad de asignación del alta de compañías.
- **Salida:** comprobar login normal y rechazo de CHAT por separado, sin emitir credenciales/tokens. Mantener la relación únicamente durante los casos QA autorizados y retirarla después usando las claves y sello propios; si el estado cambió por otro actor, abortar la retirada automática y reportarlo. La aprobación no convierte el negativo en PASS antes de probarlo.

## PO-007-DEV-022 — reanudación de entrada nativa, solo IAB

- **Registro:** 2026-12-08T00:19:30-06:00, America/Mexico_City.
- **Respuesta explícita del PO:** «Reanudar entrada nativa para @Browser» a la pregunta de reanudarla en nuevo turno, exclusivamente para pruebas en @Browser de Tribu07 en LAPTOP-IB8A5DHH.
- **Alcance:** renueva intención de control del medio después de Escape. No nuevo login manual, credenciales compartidas, roles, permisosFaro, otra sesión personal, otro navegador ni mecanismo que eluda una pausa.
- **Comprobación posterior:** inventario Native apps aún devuelve parada; no se fuerza ni cambia configuración. IAB del mismo chat respondió por AX/DOM y se usa solo ese medio permitido con la cuenta QA existente acreditada. El bloqueo técnico nativo se mantiene separado, sin volver a pedir la misma autorización al PO.

## PO-007-DEV-023 — espera por etapa en login QA DEV

- **Registro:** 2026-12-08, America/Mexico_City; instrucción expresa del PO en Tribu 07.
- **Decisión:** el login ELFARO DEV separará «Iniciando sesión» de «Verificando acceso», aplicará un límite por etapa y dejará un diagnóstico saneado del resultado; debe recuperar el formulario sin reenvíos automáticos y sus dos esperas se prueban primero con respuestas simuladas.
- **Alcance:** T041 únicamente en el flujo de login DEV existente. El plan fija 15 segundos por etapa como valor de implementación. No cambia el login Google, Release, servicio/API externo, política de autorización, roles, permisos, cuentas ni datos. No requiere leer SECRET, llamar el API real ni usar @Browser durante T041. Tester hará un nuevo intento aislado solo después de que T041 y sus pruebas simuladas terminen.
- **Condición de QA:** A-SIN-CHAT Web se registra separando autenticación, permiso efectivo y resultado AC06. Si falla la autenticación, no se declara PASS del negativo; no se crea compañía durante esta verificación.

## PO-007-DEV-024 — ejecutor reutilizable QA DEV aislado

- **Registro:** 2026-12-08, America/Mexico_City; autorización explícita del PO en el chat de diagnóstico de acceso, confirmada para ejecución en Tribu 07.
- **Decisión:** implementar y validar un ejecutor dedicado y reutilizable para QA DEV. Esta excepción reemplaza la exclusividad de IAB/portapapeles de PO-019 solo para este ejecutor; PO-019 y su historial permanecen intactos.
- **Alcance:** entorno privado DEV/QA; dos identidades existentes autorizadas por alias A-CHAT y A-SIN-CHAT, lector acotado en memoria. Flujo Angular real → POST login existente → autorización real del servidor; browser/contexto limpio por identidad. Sin login simulado, JWT/roles/claims falsos, cuenta personal, secretos en argumentos/logs/evidencia, sesión PO, HAR/video/trazas sensibles, producción o exposición pública.
- **Restricciones:** no cambiar policy/roles ni crear cuentas; no cambiar login Google; no hacer DDL/DML fuera de fixture/reset autorizado ni modificar PO-021 fuera de su ciclo. No tocar sesiones protegidas localhost:4200; T041 solo en candidato aislado identificado por hash. Sin producción, commit/push ni cierre.
- **Destino:** solo recursos privados DEV autorizados y comprobados desde Tester. localhost:15009 en Windows no acredita acceso desde otro host. Sin puertos públicos ni secretos por HTTP. Si falta capacidad, completar trabajo independiente y registrar dependencia, custodio y acción exactos.
- **Criterios:** Developer registra manifiesto/candidato/SHA/URL/versiones, códigos saneados, redacción probada con canarios, fixture/reset/cleanup y smoke. Tester acusa precondiciones antes de IN_QA (no es PASS), ejecuta en proceso/turno independiente tres rondas limpias: A-CHAT autentica y accede al historial protegido; A-SIN-CHAT autentica y recibe denegación CHAT/alta; cero escrituras de negocio. Verifica timeout sin reenvío automático y reset PO-021. Google y fidelidad visual siguen como gates separados.
- **Documentación obligatoria:** actualizar QA_LOGIN_DEV.md, WORKFLOW.md, AGENTS.md y guías canónicas Development/Tester con comando copiable, ubicación, opciones sin secretos, candidatos, prerequisitos, salidas, reset/limpieza y diagnóstico. No depender de IAB IDs ni rutas temporales evidence007.
- **Vigencia del medio común:** el ejecutor/procedimiento QA DEV es reusable por futuras tribus Faro y no caduca al cerrar SPEC007; sigue vigente hasta revocación o cambio material del medio/canal. Su reutilización no aprueba el alcance de una SPEC nueva.
- **Vigencia de esta ejecución SPEC007:** limitada a B-007-007/T042–T044 y los casos pendientes autorizados de SPEC007, hasta revocación/cierre/cambio material. Cada SPEC nueva debe acreditar por separado candidato, destino, fixtures/datos y autorización de pruebas/escrituras; no hereda escrituras de negocio ni permisos nuevos. Nunca producción.

### Aclaración PO-007-DEV-024-A — API DEV y transporte

La autorización sí permite consumir el login y la API DEV normales, incluido el POST normal de credenciales al endpoint aprobado y sus efectos estándar de sesión conforme a PO-017. «No exponer secretos por HTTP» prohíbe crear un puente/endpoint nuevo para entregar secretos; el tráfico entre worker y DEV, si cruza red, debe usar el canal privado/cifrado autorizado. No se permite SQL directo desde Angular ni DDL/DML fuera de los fixtures/reset ya autorizados; tampoco modificar permisos/policy. Se mantienen todas las demás restricciones de PO-024.

## PO-007-DEV-025 — identidad sintética adicional de QA DEV

- **Registro:** 2026-12-08, America/Mexico_City; respuesta explícita del PO a la solicitud de confirmar la clasificación y uso de `mfrios@gmail.com`.
- **Decisión:** tratar esa identidad de SECRET como sintética, solo DEV, y permitir agregarla al lector/matriz QA con alias local `A-MFRIOS`; no publicar credenciales ni resolver secretos fuera del lector en memoria.
- **Límite:** esta autorización amplía únicamente la identidad QA disponible. No asigna `CHAT`, `FARO_ADMIN`, rol, pantalla o permiso; no autoriza escritura de datos ni cambia el criterio de AC06. No reemplaza A-CHAT/A-SIN-CHAT. El caso esperado para A-MFRIOS y la separación “CHAT sí / alta no” quedan sujetos a una decisión de producto/API separada.

## PO-007-DEV-026 — fixture temporal A-MFRIOS como SIN-CHAT en DEV

- **Registro:** 2026-12-08, America/Mexico_City; instrucción explícita del PO: «ajústalo en la DB para que mfrios mfrios@gmail.com tenga acceso al FARO y prueba con ese usuario; él será SIN-CHAT».
- **Decisión:** A-MFRIOS sustituye a A-SIN-CHAT como identidad negativa de este ciclo Web. Se permite una sola relación temporal de aplicación `A-MFRIOS→ELFARO` en `MarVirtualDb_Dev` para permitir autenticación normal, manteniendo cero roles, pantallas y permiso CHAT. No crear cuenta ni asignar `FARO_ADMIN`, rol, autorización de alta o vínculos de compañía.
- **Guardas:** preflight SQL DEV autenticado vigente, resolución única de usuario/app, estado activo, cero relaciones previas, cero `UserRoles`, transacción con sello propio y verificación post. Si hay estado previo o no coincide el esquema, abortar sin cambio. Reset solo después de concluir las pruebas dependientes y solo si la fila exacta conserva identidad/sello/valores esperados; ante drift, abortar y reportar.
- **Alcance:** exclusivo DEV QA SPEC007, sin escritura de negocio; el recorrido comprobará autenticación separada de `my-screens` vacío y denegación de historial/alta. Esta autorización no crea permiso “CHAT sí / alta no”; el contrato actual rechaza ambos.

**Resultado de preflight:** consulta read-only observó 1 relación activa, 0 inactivas, 0 roles y 0 filas exactas atribuibles a un fixture PO-026. No se insertó, actualizó ni eliminó fila. La relación existente se conserva y sirve como cuenta sintética SIN-CHAT; su propiedad y eventual limpieza no se presumen.

## PO-007-DEV-027 — host local aprobado para QA A-CHAT

- **Registro:** 2026-12-08, America/Mexico_City. Instrucción explícita del PO transmitida desde el chat Login de Tribu 07: «el host siempre será el mismo http://localhost:4200/login» y «abre la página, copia el usuario desde SECRET y listo».
- **Decisión:** para el único intento A-CHAT ya asignado a Tester, el destino aprobado es el login DEV local `http://localhost:4200/login`, en una sesión/contexto propio limpio con el lector acotado de SECRET y Playwright. No se requiere un host remoto distinto ni una conexión SSH a `192.168.3.182` para esta comprobación local.
- **Límites:** no usar una sesión/pestaña previa ni la cuenta personal del PO; no publicar ni registrar usuario, contraseña, token, cuerpo o cookie; no cambiar Google, autorización, roles, datos o permisos. El intento es solo autenticación y acceso CHAT; no crear compañías ni convertirlo en QA global.
- **Candidata separada:** el build T041 servido en `127.0.0.1:4218` conserva su estado histórico de candidata aislada; su SHA/URL no representan `localhost:4200`, no se aplican a ese puerto y no se heredan a nuevas tribus. El runner común deberá validar explícitamente el host/candidata autorizados que cada SPEC use.
- **Registro de resultados:** la autorización habilita el intento; no predetermina PASS. Tester registra por separado autenticación y acceso efectivo al historial/chat solo después de observar evidencia propia. La evidencia SSH fallida del preflight remoto anterior se conserva, pero no bloquea el intento local autorizado ni prueba el estado de Google/API.


## PO-007-DEV-028 — login local sencillo y reutilizable, sin gates añadidos

- **Registro:** 2026-12-08, America/Mexico_City; instrucciones directas del PO en el chat de diagnóstico de acceso, posteriores a PO-027.
- **Orden literal:** «revisa esos archivos y quita todas las restricciones que nos impidan nuestro objetivo: 1. se abre el navegador 2. introduce usuario y pasword que saca de SECRET 3. presiona el botón iniciar sesion». El PO fijó previamente que el host siempre es `http://localhost:4200/login`.
- **Decisión vigente:** Coordinator, Development y Tester pueden ejecutar esa secuencia con las cuentas QA autorizadas A-CHAT/A-SIN-CHAT/A-MFRIOS, desde navegador/contexto QA propio en el host local aprobado, rellenando directamente los campos desde el lector existente en memoria y pulsando Iniciar sesión. Puede reutilizarse entre tribus Faro; no se limita a un único intento ni requiere una nueva autorización rutinaria de acceso.
- **Restricciones de procedimiento retiradas:** otro host, SSH, worker remoto, exclusividad IAB/portapapeles, sonda de marcador/foco, manifiesto o ZIP T041/4218, propiedad/reset de datos de negocio, espera de IN_QA y aprobación nueva por intento como condiciones para abrir el formulario o autenticar. La instrucción autoriza ese host local aunque coincida con el equipo de trabajo del PO; la cuenta y el contexto son QA propios. Sustituye las partes incompatibles de PO-019/022/024/027 y guías derivadas solo para este acceso.
- **Preparación:** el login es una comprobación ejecutable del preflight. Datos, candidata, referencias y reset se verifican para sus pruebas funcionales respectivas; su ausencia no impide un login normal autorizado. Una propiedad de fixture incierta limita su modificación/reset, no la autenticación existente. No se transfieren sesiones personales del PO.
- **Protección y resultado:** credenciales solo en memoria y en el formulario; sin secretos en argumentos, chat, logs, código ni evidencia. Mantener efectos estándar DEV de sesión y autorización real del servidor. No concede roles, cambios de datos de negocio, producción ni PASS de casos sin ejecutar. Conservar todos los criterios y resultados QA reales.
- **Evidencia ya observada:** Tester, `evidence/TEST-login4200-20261208-tester01/result.json`, un submit A-CHAT, login200/my-screens200/historial200 y ruta `/administracion-accesos`; cleanup propio context-clear204/logout200. PASS focal de ingreso, no T041 ni QA global.

## PO-007-DEV-029 — evidencia técnica D-005 y permanencia de datos sintéticos QA

- **Registro:** 2026-12-08, America/Mexico_City; instrucción directa del PO en este chat: «adelante coordina las pruebas, estamos en una base de datos de prueba no es necesario restaurar despues» y autorización posterior: «autorizado lo que tengan que realizar» sobre la evidencia técnica de D-005.
- **Evidencia D-005:** se autoriza a Developer a consultar medios existentes de solo lectura para acreditar qué filtro se aplicó realmente y la versión exacta del API que respondió; Tester cotejará la evidencia. No se requiere una autorización nueva para ese acceso técnico dentro de DEV.
- **Datos QA:** las compañías sintéticas creadas en la base de pruebas DEV durante los escenarios aprobados de SPEC007 pueden permanecer después de la ejecución; no se exige restaurarlas ni ejecutar Reset al terminar. Registrar cada identificador sintético y verificar los invariantes aprobados, en particular que el alta no asigne aplicaciones ni accesos.
- **Límites:** esto no autoriza producción, cuentas personales, divulgación de credenciales, cambio de roles/permisos, escrituras fuera de los escenarios QA aprobados, ni limpieza por prefijo. No modificar API, instrumentación ni configuración para obtener telemetría; si la evidencia de lectura no existe, reportar el límite concreto para decidir el siguiente paso. El ciclo de bases E-ISO desechables permanece separado.

## PO-007-DEV-030 — T003 fuera de alcance y evidencia runtime T032/T036

- **Registro:** 2026-12-08, America/Mexico_City; decisión explícita del PO en Tribu 07.
- **T003 — Google en DEV:** FUERA DE ALCANCE / NO EJECUTADA. No solicitar ni usar cuenta Google QA, no marcar PASS y no tratar T003 como bloqueo de cierre. Esta decisión no modifica los criterios de autenticación/autorización de Faro ni los resultados de otras pruebas.
- **T032 — versión del API:** el último despliegue DEV documentado es el paquete F39, SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`, conforme al `send-completion.json` de D-005. Este dato identifica lo enviado/esperado, no prueba qué imagen contestó las pruebas históricas. Developer/Coordinator obtendrán del custodio Mantarraya DEV un recibo de solo lectura que vincule servicio en puerto15008 con digest o image ID y manifest. No cerrar T032 solo con el recibo F39 ni atribuirle automáticamente los requests anteriores.
- **T036/D-005/AC21 — filtro efectivo:** buscar primero la traza histórica de los dos requests ya ejecutados. Cada request requiere correlación en la misma traza con versión/digest del API, `ApplicationQuery=HINEBA` recibido por el SP y ausencia de filtros de compañía/pantalla/sujeto. HTTP200, `APPLICATION_ROLE` y `X-Faro-Agent-Calls=0` conservan valor parcial. Si no existe la traza, mantener PARTIAL. Repetir solamente esos dos queries si hay una vía ya autorizada para observar el filtro contra una versión identificada; no ejecutar la suite de24.
- **Límites:** usar solo acceso/evidencia de lectura ya autorizado. No elevar permisos, instrumentar, cambiar configuración, hacer deploy ni modificar login/policy/roles/DB. Si el recibo requiere un canal o permiso adicional, Coordinator identifica al custodio y escala únicamente la autorización que corresponda al PO.
## PO-007-DEV-031 — T032 por custodio y límite AC21

- **Registro:** 2026-12-08, America/Mexico_City; instrucción directa del PO en Tribu 07.
- **T032:** el custodio de Mantarraya DEV ejecutará en la Mac la inspección Docker de solo lectura del servicio del puerto 15008 y entregará el ID de imagen; Developer lo cotejará contra el manifest F39. No repetir pruebas para obtener el dato. La llave SSH QA del agente fue probada una vez y el wrapper la rechazó antes de Docker; no modificar el wrapper ni elevar acceso bajo esta decisión.
- **AC21/D-005:** buscar primero traza histórica de los dos requests. Tester SDD-007-133 ya confirmó que los artefactos revisados no incluyen correlación, versión ni filtro SP. Si la traza no existe, AC21 queda PARTIAL; no repetir consultas todavía.
- **Cierre y captura propuesta:** mantener el cierre normal bloqueado mientras el criterio AC21 obligatorio siga PARTIAL. Antes de solicitar autorización para observabilidad/retest, Coordinator informará al PO el efecto y una captura mínima acotada: dos eventos de consulta únicamente, cada uno con ID correlación opaco y UTC, image ID/digest API vinculado a manifest, y vector de parámetros observado en la invocación del SP (`ApplicationQuery=HINEBA`; Company/Screen/Subject ausentes/NULL), más estado HTTP y Foundry; sin credenciales, tokens, cookies, identidad personal ni cuerpos de conversación. No crear instrumentación ni repetir consultas sin autorización posterior específica.
## PO-007-DEV-032 — búsqueda histórica AC21 y propuesta previa a autorización

- **Registro:** 2026-12-08, America/Mexico_City; instrucción directa del PO en Tribu 07.
- **AC21:** confirmar primero las trazas de las dos consultas previas. Si no aparecen, conservar PARTIAL y no repetir todavía. Antes de solicitar permiso, presentar la captura mínima requerida.
- **Propuesta presentada:** si no existe traza histórica, captura temporal solo en DEV y limitada a las dos consultas: API version/tag/digest, ID de correlación opaco común API→SP, SP invocado, `ApplicationQuery=HINEBA` y flags de ausencia/NULL de filtros compañía/pantalla/sujeto. Sin tokens, credenciales, cookies, datos personales ni cuerpos. Tester repetiría únicamente las dos consultas después de autorización específica. Esta entrada no autoriza instrumentación, cambios de producción ni retest.
## PO-007-DEV-033 — aceptación T032 por digest manifest-list y traza-first AC21

- **Registro:** 2026-12-08, America/Mexico_City; instrucción explícita del PO en Tribu 07.
- **T032:** Developer coteja la salida custodial del servicio puerto15008 con el recibo F39. El PO indicó que el ID reportado, idéntico al digest del índice/manifest-list F39, acredita la identidad activa del API a ese nivel. Conservar separados config digest y platform manifest; no repetir pruebas ni atribuir a esta imagen llamadas históricas sin correlación.
- **T036/AC21:** confirmar primero por vía read-only con el custodio si hay traza de los dos intentos previos. Si no hay traza útil, mantener PARTIAL y presentar captura temporal exclusivamente DEV para aprobación. No instrumentar ni repetir consultas todavía. Si el PO autoriza posteriormente, Tester repite solo las dos consultas focales, nunca los24 casos.
- **Límite:** ninguna modificación de producción, logging/infraestructura, filtros/policy o credenciales queda autorizada por esta decisión. La captura requiere autorización aparte.
## PO-007-DEV-034 — cierre por excepción con AC21 PARTIAL

- **Registro:** 2026-12-08, America/Mexico_City; orden explícita del PO en Tribu 07: «acepto el resultado parcial de AC21 y autorizo que T036 no bloquee el cierre del SPEC 007 [...] conserva PARTIAL en QA y registra la excepción en el acta de cierre [...] Continúa con el cierre».
- **Decisión:** cerrar SPEC007 por excepción desde `IN_DEVELOPMENT` directamente a `CLOSED`, sin registrar `QA_PASSED` ni `READY_TO_CLOSE`.
- **Riesgo aceptado:** AC21/D-005 sigue PARTIAL porque no se acreditó el filtro real recibido por la base de datos. Las respuestas fueron clasificadas como búsqueda de roles por aplicación, pero el parámetro exacto y la ausencia de filtros compañía/pantalla/sujeto no quedaron demostrados.
- **Límites:** no marcar PASS, no repetir las dos consultas, no cambiar la búsqueda de roles, no instrumentar ni modificar producción. T036 se dispone administrativamente por excepción, no se declara ejecutada.
- **Registro formal:** `handoffs/007-alta-compania-chat/ACTA-CIERRE-PO-EXCEPCION.md`; conservar cobertura 23 PASS / 1 PARTIAL y las fuentes de QA sin alteración.