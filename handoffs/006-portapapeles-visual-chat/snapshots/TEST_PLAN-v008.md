# Plan de pruebas y Matriz Ejecutiva — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** retest T034 solicitado; no READY_FOR_QA para el candidato actualizado.  
Todos los casos de abajo son obligatorios. CT-006-26 tuvo PASS histórico en el candidato anterior `spec006-angular-20261202-182207`; se requiere el retest independiente en `spec006-angular-20261202-190550`. El smoke Development no sustituye ese acuse.

## Entornos, cuentas, datos y reset compartidos

- **E-UI:** Angular real, configuración `spec006-harness`, Windows, Chromium
  instalado con perfil temporal nuevo, URL `127.0.0.1:4306/administracion-accesos`.
  Candidato de retest `spec006-angular-20261202-190550`, manifest SHA-256
  `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`,
  ruta `evidence/suite-Functional-20261202-190550/candidate.json`. 1440×900 y 390×844,
  escala 100 %. Identidad admin Faro y no-admin sintéticas sólo en harness;
  cero Google/Foundry/SQL real ni sesión PO. Fuentes exactas locales requeridas.
- **E-API:** fuente .NET 8 de Mantarraya identificada por el paquete SHA y digest
  registrados en CURRENT_TASK/DEV_REPORT;
  pruebas de proyección/serialización/controlador y autorización con repositorio
  e identidad sintéticos de test. No se cambian permisos productivos. Se prueban
  separadamente de los mocks Angular; versión DEV desplegada, pruebas Tester pendientes.
- **E-DEV:** Angular `localhost:4200` → proxy `/api` → forward local
  `127.0.0.1:15009` → Mac `127.0.0.1:15008`, peer SSH actualizado por PO a
  `192.168.3.188` → candidato Mac DEV exacto. Cuenta QA propia y datos sintéticos existentes con
  proveedor/canal autorizado; nunca sesión PO. Dependencia T005/T027, hoy BLOCKED.
  El acceso requerido debe habilitarse sin depender de Google para la suite
  aislada; integración y evidencia se registran separadas. Si el proveedor
  necesita SQL DEV para preparar/resetear, debe hacerlo bajo autorización y
  preflight SQL de la SPEC proveedora; esta SPEC no agrega SQL ni credenciales.
- **F6:** compañías QA Norte/Sur, aplicaciones HINEBA/HINEBAAPP, pantallas
  ConsultaCatálogo en dos apps, roles User homónimos de dos apps, usuarios
  QA Uno/QA Dos con UserName distintos, dos dispositivos QA de igual plataforma
  con etiquetas seguras distintas. IDs UUID sintéticos; cero contactos/tokens
  reales. Incluye nombre `User` tanto de rol como de cuenta para detectar
  inferencia por texto, mensajes de lista/grupo y dos respuestas sucesivas.
- **H6:** historial sintético de tres conversaciones como baseline; un mensaje
  con metadata nueva, otro legacy y conversaciones con contexto diferente.
  Abrir historial no rellena cajas. No se exige borrar estos mensajes al salir.
- **R0:** recrear fixture/contadores, entrar con rol sintético, abrir chat limpio.
  **R1:** nueva conversación o reset explícito del harness entre subcasos.
  Las pruebas de limpieza usan navegación/recarga/logout reales; no se
  sustituyen por R0. `quickstart.md` define comandos y formato de evidencia.

**Responsables comunes:** Development prepara candidato/fixtures/reset y hace
smoke; Tester ejecuta desde sus propios procesos/perfil y produce evidencia
independiente. Coordinator verifica preparación sin atribuirse QA.

## Casos ejecutables

En cada fila E define entorno/versión/cuenta anteriores; F/R identifica datos y
preparación. La evidencia mínima es resultado por caso + versión/ejecutor/fecha
en `cases.csv/json`; se especifican los adjuntos adicionales. El preflight de
cada fila permanece BLOCKED hasta que su proveedor acredite preparación.

| Caso | Requisito / criterio | Capa, entorno / cuenta | Datos y preparar/reiniciar | Pasos y resultado esperado | Evidencia específica | Prepara / ejecuta | Preflight |
|---|---|---|---|---|---|---|---|
| CT-006-01 | FR-001/002; SC-001 | UI E-UI / admin sintético | F6+H6, R0 | Abrir chat y consultar lista; recuperar historial. Seis encabezados/diseño y cero selecciones antes/después. | Captura/DOM de seis posiciones y contadores. | Development / Tester | BLOCKED |
| CT-006-02 | FR-003/007/024; SC-003 | UI E-UI / admin | F6, R0 | Enviar lista apps, seleccionar HINEBA. Sólo Aplicaciones ocupada, lista entera y borrador intactos; cero nuevas solicitudes. | Capturas antes/después, texto/lista y requests. | Development / Tester | BLOCKED |
| CT-006-03 | FR-004/005/016/025; SC-002/010 | UI E-UI / admin | F6, R0 por cada tipo | Parametrizar COMPANY/APPLICATION/SCREEN/ROLE/USER/DEVICE; seleccionar elemento con metadata. Sólo su caja recibe la referencia. Para USER sintético `gonzalo.qa@example.test (Gonzalo)`, la caja queda `gonzalo.qa@example.test`; la respuesta mantiene label, tipo e ID. Homónimos solicitados como aclaración deben entregar metadata seleccionable por cuenta con IDs distintos. | Seis resultados, referencia/DOM saneados y aserción caja/respuesta. | Development / Tester | BLOCKED |
| CT-006-04 | FR-004/024; SC-002 | UI E-UI / admin | F6+H6, R1 | Seleccionar desde lista, grupo, encabezado con referencia y una respuesta anterior/histórica con metadata; conservar todo el contenido. | Registro de cada ubicación/turno. | Development / Tester | PARTIAL |
| CT-006-05 | FR-005; SC-002 | UI E-UI / admin | F6, R0 y seis cajas ocupadas | Reemplazar HINEBA por HINEBAAPP; repetir por cada tipo. Máximo un botón en la caja afectada; otras cinco invariables. | Comparación de los seis estados. | Development / Tester | BLOCKED |
| CT-006-06 | FR-006/016; SC-002 | UI+contrato E-UI/E-API / sintético | F6, R1 por homónimo | Elegir roles/pantallas por app, usuarios y dispositivos homónimos; etiquetas distintas emitidas por API se conservan en respuesta/caja/inserción. Rol User no es cuenta User. | Etiquetas/IDs opacos, captura; sin PK/contacto nuevo. | Development / Tester | BLOCKED |
| CT-006-07 | FR-005; SC-002 | UI E-UI / admin | F6, R0 | Repetir la misma selección dos veces: no duplica, no deselecciona ni mueve las demás. | Estado/contadores. | Development / Tester | BLOCKED |
| CT-006-08 | FR-008/009; SC-004 | UI E-UI / admin | F6, R1; caja app llena | Escribir prefijo+sufijo, colocar cursor en inicio/medio/final, salir de foco pulsando Badge. Inserción literal en cada posición; todo el texto anterior conservado, foco/cursor correctos. | Borrador exacto, selectionStart/End, elemento enfocado. | Development / Tester | BLOCKED |
| CT-006-09 | FR-008; SC-004 | UI E-UI / admin | F6, R1; cursor no establecido o desactualizado | Pulsar caja: inserta al final sin borrar nada. | Texto/cursor antes/después. | Development / Tester | BLOCKED |
| CT-006-10 | FR-009; SC-004 | UI E-UI / admin | F6, R1; rango marcado | Insertar al inicio del rango guardado; ni rango ni prefijo/sufijo desaparecen. | Valor completo y rango. | Development / Tester | BLOCKED |
| CT-006-11 | FR-020; SC-004 | UI E-UI / admin | F6, R1; longitud final 2.000 y 2.001 | En límite inserta; por encima rechaza la operación completa, mantiene texto/cursor/caja y usa feedback existente. No añade separadores ni trunca. | Longitudes/valor/error saneado. | Development / Tester | BLOCKED |
| CT-006-12 | FR-007/010/019; SC-004 | UI E-UI / admin | F6, R1; reset contadores | Click y Enter/Espacio sobre resultado/Badge. Cero submit, envío, carga de historial o llamadas de chat/contexto/modelo. Resultado sólo selecciona; caja sólo inserta. | Contadores before/after y eventos de navegador. | Development / Tester | BLOCKED |
| CT-006-13 | FR-008/010/024/025; SC-003/010 | UI E-UI / admin | F6, R0 | Recorrido completo HINEBA→pregunta pantallas→ConsultaCatálogo→pregunta roles con dos botones. API resuelve la consulta de roles por pantalla como SCREEN_ROLE/RIGHT_TO_LEFT y devuelve roles de HINEBA; no se clasifica como usuarios por rol ni pierde el filtro de aplicación. USER sintético con label correo+nombre inserta sólo correo; respuestas/listas permanecen y no se envía hasta acción explícita. “Los roles de la aplicación TURNNO” resuelve ROLE_DESCRIPTION/LEFT_TO_RIGHT con filtro de aplicación TURNNO. | Capturas por paso, box/draft/response y borradores/requests esperados. | Development / Tester | BLOCKED |
| CT-006-14 | FR-011/017; SC-006 | UI+contrato E-UI/E-API / admin | F6, R1; cajas ocupadas/vacías | Enviar misma pregunta/conversación con cajas distintas. Request idéntico `{question,conversationId}`; sin IDs/cajas/filtros. Consultar otra app no queda restringido por HINEBA en caja. | Payload saneado y aserciones. | Development / Tester | BLOCKED |
| CT-006-15 | FR-012/013; SC-005 | UI E-UI / admin | F6, seis cajas ocupadas | Navegar a ruta fuera del chat y regresar sin R0. Seis cajas vacías; una respuesta tardía de la apertura anterior no las repone. | Secuencia navegación/capturas/generación. | Development / Tester | BLOCKED |
| CT-006-16 | FR-012/013; SC-005 | UI E-UI / admin | F6+H6, seis cajas ocupadas | Recargar página y probar retorno desde caché de navegación cuando navegador lo permita; selecciones no reaparecen. Registrar capacidad, nunca omitir silenciosamente. | Captura y eventos pageshow/navegación. | Development / Tester | BLOCKED |
| CT-006-17 | FR-013/014; SC-005 | UI E-UI / identidades sintéticas | F6+H6, R1 | Logout por acción real de página, nueva entrada sintética. Seis cajas vacías; no cambiar el mecanismo de logout ni borrar historial. | Ruta/estado nuevo y fixture H6. | Development / Tester | BLOCKED |
| CT-006-18 | FR-002/014/023; SC-005 | UI+serialización E-UI/E-API / admin | H6, R0 | Reabrir conversaciones legacy/nueva y cambiar entre ellas. Contenido/contexto/orden y límite de historial como baseline; cero autollenado; selección en la misma apertura no se convierte en filtro ni se borra por consultar. | Comparación baseline y reapertura. | Development / Tester | PARTIAL |
| CT-006-19 | FR-012/015; SC-006 | UI+contrato E-UI/E-API / admin | F6+H6, R0 | Seleccionar/reemplazar/insertar; inspeccionar requests, serialización de mensaje, URL, cookies/storage/IndexedDB y Clipboard API. No se guarda estado de cajas. Metadata del resultado sí puede estar en mensaje; no confundirla con selección. | Diffs de almacenamiento/JSON sin tokens de autenticación. | Development / Tester | BLOCKED |
| CT-006-20 | FR-003/004/023; SC-001/006 | UI E-UI / admin | Variantes F6 inválidas, R1 | Tipo fuera del enum, UUID vacío/inválido, texto vacío o mayor de 2.000, discrepancia text/displayLabel, versión distinta de 1 o estructura inválida. Referencia inválida conserva el fragmento como texto sin acción; versión/estructura no admitidas usan fallback legacy completo. Sin truncación, inferencia ni cambio de caja. | Casos negativos/DOM, valor íntegro del texto y cero acciones. | Development / Tester | BLOCKED |
| CT-006-21 | FR-003/004/006/016; SC-002/006 | Proyección/contrato E-API / identidades test | Filas sintéticas seis tipos/relaciones/ámbitos, reset por test | Tipo explícito por operación/dirección; mismo ID dentro de respuesta para misma identidad y distinto para identidades homónimas; labels distinguibles y contenido intacto. | Informe de contrato por tipo/dirección. | Development / Tester | BLOCKED |
| CT-006-22 | FR-015/016/017/023; SC-006 | Seguridad/compatibilidad E-API / admin/no-admin/revocado | Filas/identidades sintéticas, reset por test | No PK/device token/installation/secret ni contacto extra; denegación vigente conserva comportamiento; serializar/reabrir contenido nuevo y legacy sin estado de cajas ni cambio a request. | Payloads y aserciones negativas, regresión compartida. | Development / Tester | BLOCKED |
| CT-006-23 | FR-018; SC-007 | Visual E-UI / admin | F6, R0; referencias/fuentes exactas T002 | Comparar vacío/ocupado/homónimos/foco en 1440×900 y 390×844, mismo navegador/estado. Badge plano nativo `badge bg-secondary` por Q-003, resto intacto; recortes/valores según visual-map. Diferencia no autorizada FAIL; sin fuente/recorte BLOCKED. | PNG base/candidato y computed texto/fondo/placeholder/tipografía/geometría. | Development prepara y verifica / Tester repite | PARTIAL |
| CT-006-24 | FR-019/009/010; SC-004/007 | Accesibilidad UI E-UI / admin | F6, R1 | Recorrer con Tab; nombre/rol/foco visibles y Enter/Espacio activan acción correcta, caja devuelve foco al composer sin submit. | Orden/foco/eventos/DOM accesible. | Development / Tester | BLOCKED |
| CT-006-25 | FR-002/007/013/014; SC-001/005 | UI E-UI / admin | F6 vacío/error/respuesta tardía, R1 | Consultar sin resultados/con error no llena/borra cajas; envío pendiente y logout/salida no resucitan selecciones. Historial/contexto conservan lógica existente. | Estado/contadores/capturas. | Development / Tester | BLOCKED |
| CT-006-26 | FR-021/022; SC-008 | Preflight autónomo E-UI / admin sintético | Candidato T034, F6 y reset propio | Tester ejecuta comando Preflight en sus procesos/perfil; verifica hash/rol/reset y flujo inicial lista→selección→caja→inserción sin envío. Sin Google ni sesión PO. Acuse antes de READY_FOR_QA; no es PASS de los otros casos. | preflight.json/comando/hash/capturas y acuse en CURRENT_TASK. | Development / Tester | RETEST REQUERIDO (el PASS previo aplica sólo al candidato anterior) |
| CT-006-27 | FR-004/014/017/022; SC-006/009 | Integración Angular→API E-DEV / QA propia autorizada | Fixture sintética preparada por proveedor autorizado, reset documentado; no datos personales reales | Candidato desplegado/versionado: consulta/reapertura retorna metadata; los prompts “Dame las aplicaciones de HINEBA” (compañía GeneralCompanies), “Dime los roles disponibles para HINEBA”, “los roles de la aplicación TURNNO” y “Los roles de ConsultaCatalogo” conservan las entidades/filtros correctos; homónimos USER son referencias distinguibles y seleccionables. Cliente selecciona/inserta sin solicitudes extras; request/endpoints/permisos compatibles. No presentar mocks como prueba DEV. Si falta cuenta/reset/candidato, BLOCKED con proveedor; casos aislados continúan. | Huellas fuente/paquete/imagen, transcripción sintética/payload y resultado independiente. | Development/proveedor de datos-acceso / Tester | BLOCKED |

## Matriz ejecutiva por bloque

| Bloque | Criterios | Casos | Preparación exigida | Salida |
|---|---|---|---|---|
| B-006-001 | SC-008, ejecutabilidad | CT-006-26 como acuse posterior; insumos de todos | T001–T005, recursos/candidato/fixture/runner/canal | Consumidores preparados, no QA simulada. |
| B-006-002 | SC-002/006 | CT-006-21/22; apoyan 06/14/18/19 | Fuente/contrato/identidad sintética | Proyección y legacy compatibles. |
| B-006-003 | SC-001/002/003 | CT-006-01..07/20 | Metadata/Badge/fixture | Selección/reemplazo sin perder contenido. |
| B-006-004 | SC-003/004/006 | CT-006-08..14/24 | Composer y contadores | Inserción exacta sin envío. |
| B-006-005 | SC-001/005/006 | CT-006-15..20/25 | H6 y navegación/reset | Sólo selecciones temporales. |
| B-006-006 | SC-007 | CT-006-23/24 | Referencias/fuentes/estados exactos | Cotejo DEV y Tester separados. |
| B-006-007 | SC-008/009 | CT-006-26/27 + consolidado 01..25 | Candidato exacto/smoke y acuse propios | QA independiente completa o estados reales/bloqueos. |

## Prerrequisitos de QA por dependencia

| Dependencia | Candidato/acceso/reset/referencia | Preparador | Comprobación propia Tester | Estado |
|---|---|---|---|---|
| Harness Angular | Candidato T034/manifiesto, Chromium/perfil, fixture F6 y reset; comando quickstart | T003–T005 Development | CT-006-26 retest y acuse hash/comando/resultados | RETEST REQUERIDO: el PASS T029 fue en el candidato anterior |
| Recursos visuales | Badge nativo resuelto por Q-003; faltan capturas/computed y fuentes locales | T002 Development; Coordinator conserva decisiones | Abre referencias/activos originales; no fallback | PARTIAL: candidato/computed y capturas disponibles; falta renderer Inter en aislado y cotejo de todos los estados |
| Contrato backend | Fuente .NET candidata y fixture de filas/identidad sin datos reales | T006–T010 Development | Ejecuta capa API y revisa versión/payloads | BLOCKED: por implementar |
| API DEV | Misma fuente/paquete/imagen; cuenta QA por canal autorizado y fixture/reset proveedor | T005/T025–T027 Development | Coteja versión/acceso y escenario preparado | BLOCKED: falta cuenta/canal y fixture/reset proveedor para consulta autenticada |

## Estado y evidencias

27 casos diseñados; Tester ejecutó CT-006-26 PASS histórico en el candidato previo. El candidato T034 debe arrancarse de forma independiente antes de READY_FOR_QA; los CT funcionales mantienen cobertura individual en QA_COVERAGE. CT-006-26
es acuse de preparación, no resultado funcional. Ningún resultado Development
se registra como ejecución Tester. Retest conserva fallo anterior y se limita
al caso/impacto; no se repite suite entera sin justificación.

El cierre normal exige PASS de los 26 casos funcionales/contrato/integración,
además de CT-006-26 de preparación acreditado para el candidato vigente. Ningún caso obligatorio se
elimina/difiere sin aprobación expresa PO. Login Google real no es criterio
nuevo de esta SPEC ni dependencia del comando diario aislado.

## Revalidación posterior a Tasks — SDD-006-002

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Matriz revisada antes de
Analyze: CT-006-01..27 conservan IDs y condición obligatoria; CT-006-20 precisa
la validación de contrato revisada en Plan/T007/T011/T014. Se mantienen datos,
capas, roles, versiones por fijar, reset, evidencia y responsables explícitos.
Casos ejecutados en esta etapa documental: 0. Los bloqueos de preparación
persisten; revisar la matriz no equivale a ejecutarla ni a acuse Tester.


## Retest de preparación autónoma del candidato exacto — TEST-006-007

2026-12-02T18:31-06:00 · `spec006-angular-20261202-182207`, SHA-256 de
manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.
Tester ejecutó Preflight 3/3 PASS y All 17/17 PASS en Edge 158.0.4370.45,
servidor loopback, perfil limpio, roles/reset sintéticos y sin Google Fonts ni
sesión PO. Evidencias en `handoffs/006-portapapeles-visual-chat/evidence/`
`retest-Preflight-20261202-183014/` y `retest-All-20261202-183050/`.
CT-006-26 queda PASS sólo como preparación/acceso/arranque; no promociona otros
CT. Visual observado parcialmente: CSS declara Inter, renderer real Arial;
CT-006-23 PARTIAL. CT-006-27 sigue BLOCKED para API autenticada.




