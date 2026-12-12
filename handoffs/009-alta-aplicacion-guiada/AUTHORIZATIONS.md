# Autorizaciones PO — SPEC 009

Registro append-only. Cambios posteriores no eliminan ni reescriben decisiones anteriores.

## PO-009-001 — ampliar y publicar la API aprobada en mantarraya-dev

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó: «Sí, autorizo la ampliación del SPEC 009 y la publicación en mantarraya-dev. Indícale a Tribu 09 que Development lo ejecute y continúe las pruebas sin pedirme comandos».
- **Alcance:** ampliar SPEC/Plan/Tasks para incluir la preparación y publicación a DEV de la API ya aprobada para SPEC009; cotejar el paquete exacto, pruebas/regresiones, staging, reversión, `Preparar`, `Enviar` del mismo paquete, health/Swagger y rutas acordadas. Preparar fixtures sintéticos y reset compatibles y continuar T001/T015/T019/T021/T028 según dependencias. El PO no ejecuta comandos rutinarios.
- **Destino:** únicamente el servicio existente `mantarraya-dev` en DEV, por `Mantarraya-Dev.ps1` y su túnel vigente.
- **Límites:** producción, cambios a `.env.dev`/Azure/infraestructura, cambios de permisos, commit y push siguen excluidos. No reconstruir ni sustituir el paquete después de su identificación; no desplegar si fallan pruebas, reversión o precondiciones. Cualquier migración SQL se mantiene dentro de los objetos/destino aprobados y el preflight SQL; un cambio adicional de alcance se detiene y se presenta al PO.
- **Secuencia:** Development realiza Traer/comparación en carpeta aparte, prueba el API, valida staging/layout, registra SHA de paquete, prepara rollback, ejecuta Preparar, despliega el mismo paquete una vez, verifica y revierte si falla. Coordinator registra evidencia/rutas y continúa trabajo dependiente; Tester mantiene dictamen L3 independiente cuando se liberen sus gates.
- **Seguimiento:** T031–T033 incorporadas a Tasks. Esta autorización no convierte Swagger/rutas en PASS funcional, no elimina los criterios de la matriz y no cierra la SPEC.

## PO-009-002 — autorización específica del paquete congelado T032

- **Registro:** 2026-12-09 · America/Mexico_City. Ante la solicitud de autorización vinculada al paquete y hash exactos, el PO respondió: «autorizado».
- **Alcance específico:** transferir/preparar en `mantarraya-dev` el paquete `SPEC009-application-guided-candidate-20261209.tar.gz`, SHA-256 `5A1ADC7D126F5227FD6F70281CC99E7986B3BB409BCF2BC`; únicamente si `Preparar` pasa, ejecutar `Enviar` una sola vez con ese mismo paquete. Verificar health/OpenAPI/rutas según T032 y aplicar rollback del runbook si falla la verificación posterior.
- **Límites:** no reconstruir ni sustituir el paquete; no publicar a otro destino ni producción; sin `.env.dev`, Azure/infra, cambios de permisos, commit o push. Esta autorización habilita solo el gate de transferencia y publicación de T032; no autoriza smoke, QA Tester ni pruebas de negocio.

### Corrección de alcance — PO-009-002 (2026-12-09 · America/Mexico_City)

La transcripción del SHA en el apartado PO-009-002 omitió caracteres. No se modifica el registro histórico: la respuesta «autorizado» del PO contestó a la solicitud inmediatamente anterior en este chat, que identificaba exactamente el artefacto `SPEC009-application-guided-candidate-20261209.tar.gz` con SHA-256 `5A1ADC7D126F5227FD6F70281CC26DF0C5E9DEFE82CC99E7986B3BB409BCF2BC`. Este es el hash del tar congelado verificado con `Get-FileHash`; reemplaza la cadena mal transcrita únicamente para identificar el payload autorizado. Destino y límites permanecen los de PO-009-002.

## PO-009-003 — diagnóstico de helper y reintento T004 A-SIN-CHAT

- **Registro:** 2026-12-10 · America/Mexico_City. El PO autorizó el ajuste mínimo propuesto del wrapper y un reintento focal de los dos POST de T004.
- **Alcance:** Development puede capturar/persistir solo status, código y etapa saneados/allowlisted para evitar perder `error.result`, y repetir una sola vez `POST /api/RAG-MarVirtual/conversations/list` y `POST /api/RAG-MarVirtual/company-registration/v1/confirm` usando la vía oficial A-SIN-CHAT.
- **Límites:** sin leer/guardar bodies, secretos, ni cambiar permisos/policy; sin otros endpoints, fixture/mutación de negocio, smoke, QA Tester, despliegue, commit o push. Mantener estados por request; no afirmar PASS si el resultado vuelve a ser indeterminado.

## PO-009-004 — ajuste visual móvil T021

- **Registro:** 2026-12-10 · America/Mexico_City. El PO autorizó el ajuste puntual propuesto por Development.
- **Alcance:** en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss`, para el media query `max-width: 560px` durante el alta activa, quitar `position: sticky` del ancla `app-entity-relationships.registration-entity-anchor` para que la franja de entidades no cubra «Código / Pendiente» al desplazarse al chat; retestar el mismo viewport.
- **Límites:** sin rediseñar otra pieza ni modificar el comportamiento desktop; evidencia, regresión responsive y accesibilidad focal según T021. No habilita smoke ni QA independiente.

## PO-009-005 — continuación de T004 y ajuste temporal de permiso en DEV

- **Registro:** 2026-12-10 · America/Mexico_City. El PO autorizó «el nuevo reintento» de T004, identificó como cuenta negativa la referenciada en SECRET por `mfrios@gmail.com` y permitió otorgar o retirar permisos mediante la base DEV para terminar las pruebas.
- **Alcance:** Development puede usar el alias existente `A-MFRIOS` del lector de SECRET; ejecutar preflight SQL autenticado; comprobar por lectura el estado efectivo del gate CHAT; y completar un diagnóstico/corrección mínima del resultado indeterminado de sesión antes de un único nuevo reintento focal de los dos POST T004 ya establecidos (`conversations/list` y `company-registration/v1/confirm`).
- **Permisos:** solo si la cuenta no está en el estado negativo esperado, se permite modificar temporalmente el permiso mínimo de CHAT en `MarVirtualDb_Dev` para establecer el control negativo. Registrar el estado previo de forma saneada y restaurarlo exactamente después de la prueba; verificar el estado restaurado. Si no puede aislarse y revertirse el permiso exacto, detenerse antes de modificarlo y reportar el impedimento. No alterar otros usuarios, roles globales ni policy.
- **Límites:** no exponer credenciales, valores de SECRET, tokens ni cuerpos HTTP; no conceder acceso persistente, crear aplicaciones, ni hacer `/open`, captura, Guardar u otras mutaciones de negocio. Sin otro reintento adicional, otros endpoints, despliegue, smoke, QA Tester, commit o push. Registrar status/código/etapa saneados y la limpieza/restauración.

## PO-009-006 — corrección final del helper y retest T004

- **Registro:** 2026-12-10 · America/Mexico_City. El PO indicó «Adelante con el nuevo reintento» y «El objetivo es que termines tus pruebas», además de permitir ajustes de permiso en DEV si fueran necesarios.
- **Alcance:** tras el diagnóstico verificable de que el lector auxiliar exclusivo de A-CHAT se construía para A-MFRIOS antes del login y fallaba con `STATUS_ONLY_READER_PRECONDITION_FAILED`, Development puede omitir ese lector para alias negativos, validar localmente el cambio y hacer un último intento focal T004 con los mismos dos POST aprobados.
- **Permisos:** T004 ya observó `Chat_AssertFaroAdmin = DENY` para A-MFRIOS; no se requiere cambiar permisos y se mantiene el estado actual. Si la lectura del gate cambiara, detenerse y volver a coordinar antes de mutar.
- **Límites:** no imprimir credenciales ni leer bodies; solo `/conversations/list` y `/company-registration/v1/confirm`; no abrir conversación, escribir negocio, tocar permisos, cambiar policy, hacer otro retry si esta prueba es indeterminada, despliegue, smoke, QA Tester, commit o push. Registrar por endpoint status/código/etapa allowlisted y cleanup.

## PO-009-COMMS-001 — autorización permanente de comunicación Faro 09 ↔ Tribu 09

- **Registro:** 2026-12-10 · America/Mexico_City. Instrucción directa del Product Owner en el chat de origen `01a256a9-9438-7973-ac70-7fe3b29b9dd4`: «busca que lo rechazo y modifiquemos esa instruccion ya que siempre, siempre debe haber permisos entre los dos chats».
- **Fuente humana verificable:** `C:\Users\vlady\.codex\sessions\2026\12\08\rollout-2026-12-08T11-18-03-01a256a9-9438-7973-ac70-7fe3b29b9dd4.jsonl`, línea 2990, registro `response_item`, mensaje `role=user`, timestamp `2026-12-10T17:06:18.533Z`. SHA-256 del texto original: `acee599ebc1a0adefdecfbba7ed6183d8bbb9a75fc225637dd1e41ac6ac1a72c`. La fuente es el mensaje del usuario humano, no una delegación de otro agente. Este registro documenta la autorización; no sustituye su origen ni modifica el transcript.
- **Par autorizado, en ambos sentidos:** Faro 09 `01a252b0-e9e4-7a23-9c98-f34bfd137e47` y Tribu 09 `01a25bed-60ba-73b0-a882-99504ed3edea`, proyecto MarVirtualFaro, raíz `D:\Proyectos\MarVirtualPlatform`, SPEC009.
- **Alcance de comunicación:** solicitudes de tabla global, corrección de responsable/orden, coordinación, órdenes para iniciar/continuar tareas internas ya autorizadas del SPEC, acuses, resultados, evidencia saneada, conciliación y seguimiento de continuidad. Incluye pedir a Coordinator evaluar y despachar residuales T021 ya cubiertos por el SDD y sus autorizaciones, si están listos. Cada chat puede enviar esos mensajes al otro por la herramienta disponible.
- **Vigencia:** autorización permanente para este par, sin renovación por ciclo, mensaje o ID de tarea; permanece mientras no exista revocación o limitación expresa posterior del PO. El cierre del SPEC conserva el permiso para comunicar su estado y evidencias, sin reabrir ni ejecutar trabajo cerrado por esta autorización.
- **Límites:** el permiso de comunicación no concede permisos técnicos nuevos. Cada ejecución conserva aprobación, dependencias, gates, restricciones y autorizaciones específicas vigentes. No permite otros chats, secretos en mensajes, producción, cambios de permisos técnicos, infraestructura ni operaciones fuera de alcance. No duplicar encargos activos ni interrumpir una ejecución real.
- **Aplicación ante revisión automática:** antes de enviar, presentar el par exacto, esta referencia y la fuente humana original cuando la autorización no se reconozca. Un rechazo anterior por autorización no verificable debe reevaluarse con esta instrucción humana posterior; no se elude el control ni se declara envío sin aceptación. Si aparece otro rechazo, conservar su motivo exacto y solicitar revisión humana del rechazo concreto.
- **Reafirmación directa del PO (2026-12-10):** el Product Owner confirmó en este chat que la comunicación bidireccional es permanente y cubre solicitudes/correcciones de tablas, órdenes de coordinación, despacho de tareas ya autorizadas y comunicación de resultados, sin aprobación nueva por mensaje o ID. Las ejecuciones manuales y programadas de Task SPEC009 deben aplicar esta autorización y verificar continuidad (tabla global, orden, despacho, inicio, resultado y conciliación), conservando los límites técnicos y decisiones del SPEC. Esta reafirmación registra autorización de comunicación y coordinación; no inicia trabajo técnico.

## PO-009-007 — continuar las opciones A/B/C del seguimiento global

- **Registro:** 2026-12-10 · America/Mexico_City. En respuesta directa al pedido de decidir por separado las opciones A/B/C, el PO indicó: «adelante continua se cerro el canal de comunicacion ya quedo abierto».
- **Alcance interpretado y registrado:** autoriza continuar las tres acciones enumeradas en el pedido inmediatamente anterior, una vez por acción y usando sus métodos y condiciones allí establecidos: (A) repetir T016 con diagnóstico saneado; (B) una apertura visual sintética Application con captura de Nombre y Cancelar, sin Guardar; (C) una ejecución de la rama Confirm-wins SQL T025 con fixture/reset sintético propio.
- **Límites:** T016 no puede mutar el catálogo y se detendrá si el runner establecido pudiera ejecutar Confirm y crear una Aplicación; no se inventa un setup-only runner. T001 no vuelve a Guardar; el flujo se cancela y limpia. T025 solo elimina la Aplicación sintética propia mediante el reset aprobado y verificación de FK. Sin nuevas rutas, método de prueba, permisos, producción, despliegue, smoke, QA L3 global, commit o push. El canal de comunicación abierto no amplía permisos técnicos.

## PO-009-008 — ajuste puntual del placeholder móvil T021

- **Registro:** 2026-12-10 · America/Mexico_City. En respuesta a la decisión sobre el truncamiento observado a 390×844, el PO aprobó: «Aprobada».
- **Alcance:** Development puede acortar únicamente el texto visible del placeholder del composer cuando el viewport sea `max-width: 560px`; debe conservar íntegro el `aria-label` descriptivo y el comportamiento/layout de escritorio. Después retesta solo `390×844` mediante `QA_LOGIN_DEV.md` y `runLocalQaCase`, en Chromium empaquetado y A-CHAT. Verificar que el placeholder no se recorta, que el nombre accesible sigue completo y que el cambio queda limitado al viewport móvil; registrar diff y evidencia saneada.
- **Límites:** no repetir suites ni vistas ya PASS; no abrir el flujo Application ni llamar endpoints de negocio; no modificar API, runner, otros estilos/controles o desktop. No autoriza smoke, QA Tester, despliegue, commit ni push.

## PO-009-009 — nueva preparación local T031-R de paquete API

- **Registro:** 2026-12-10 · America/Mexico_City. En respuesta directa a la solicitud de una nueva vuelta T031 para comparar, probar y preparar un paquete API actualizado desde la fuente actual, el PO respondió: «autorizado».
- **Alcance:** una nueva preparación local T031-R en `D:\Proyectos\API_dev`: traer/cotejar la referencia activa en carpeta aparte; comparar con la fuente actual; ejecutar pruebas/regresiones API pertinentes ya establecidas; validar el mapeo/layout en staging separado; generar un paquete nuevo sin alterar el artefacto T032 congelado; calcular SHA-256; documentar manifiesto, resultados, precondiciones y rollback. Entregar el SHA exacto y evidencia al PO para revisión.
- **Límites:** esta autorización cubre preparación local y verificación del candidato. No autoriza el paso remoto `Preparar`, transferencia, `Enviar`, publicación/despliegue a `mantarraya-dev`, llamadas funcionales/runtimes, smoke, QA Tester, migración SQL, cambios a `.env.dev`/Azure/infraestructura/permisos, commit ni push. Para transferir/publicar se requiere aprobación expresa posterior del SHA exacto del paquete nuevo. No sustituir ni modificar el paquete congelado PO-009-002.

## PO-009-010 — publicación del candidato congelado T031-R

- **Registro:** 2026-12-10 · America/Mexico_City. En respuesta directa al pedido de aprobar o rechazar el paquete congelado T031-R para publicación, el PO indicó: «Adelante con la publicacion».
- **Paquete autorizado:** `D:\Proyectos\API_dev\comparaciones\SPEC009-T031-R-20261210-155819\SPEC009-application-guided-candidate-T031-R-20261210.tar.gz`, SHA-256 `36FC02EDB63D2AA2C5FA10C8B31C73D046AE9CF9982E2CD36BE8F6F3D976C948`.
- **Alcance:** completar T032-R solo con este archivo: recalcular/verificar el SHA, ejecutar `Preparar`; si pasa, ejecutar `Enviar` a `mantarraya-dev`; verificar Estado/health/OpenAPI conforme al runbook y aplicar rollback si falla.
- **Límites:** no reconstruir, sustituir ni transferir otra huella; no producción, `.env.dev`, Azure/infraestructura, permisos, migración SQL, smoke, QA Tester, pruebas funcionales, commit ni push.

## PO-009-011 — implementación Q7 de correlación OperationId en STATUS

- **Registro:** 2026-12-10 · America/Mexico_City. El PO aprobó: «adelante con la implementación» para agregar `OperationId` nullable al tombstone y hacer que STATUS lo consulte para Application y Company.
- **Alcance:** actualización de SPEC/Plan/Tasks/contratos/matriz; implementación en fuente API/SP de ambos flujos; columna `OperationId UNIQUEIDENTIFIER NULL` aditiva, migración reversible e idempotente; validación exacta por OperationId, propietario, aplicación y flujo; pruebas de clave coincidente, distinta y NULL histórico. Se reutiliza el error genérico existente `404 FLOW_NOT_FOUND` para casos no correlacionables, sin revelar estado y sin falso `CANCELLED`. No backfill y no repetir la carrera ya ejecutada.
- **Destino/precondiciones:** fuente oficial API_dev y SQL Server DEV por el túnel ya documentado. Ejecutar el preflight SQL autenticado e independiente antes de consultar/aplicar SQL; si falla, detener solo los casos SQL dependientes y avanzar pruebas offline.
- **Límites:** sin producción, cambios de permisos, `.env.dev`, Azure/infraestructura, alta funcional ajena, smoke ni QA Tester en este despacho. La fuente API se implementa/prueba localmente; cualquier nuevo paquete y publicación requiere aprobación posterior del PO vinculada al SHA exacto. Sin commit ni push.

## PO-009-012 — criterio WCAG 2.2 AA y Narrador para T021

- **Registro:** 2026-12-10 · America/Mexico_City. Instrucción directa del Product Owner en el chat SPEC009: «apruebo WCAG 2.2 AA para este caso» y orden de usar Narrador de Windows en navegador de prueba para verificar anuncios del alta guiada.
- **Alcance de verificación:** 4.5:1 para texto normal; 3:1 para texto grande; 3:1 para indicadores visuales necesarios de controles/estados contra el color adyacente. Los ratios se calculan sin redondeo para decidir PASS. Tester puede reutilizar mediciones únicamente si corresponden a colores efectivos y estado visible documentado. Contraste y anuncios con Narrador se registran por separado.
- **Lector:** comprobar en el navegador los anuncios de campos, errores y cambios de paso. Si Narrador no está disponible/controlable en el entorno de prueba, solo ese criterio permanece `NOT_RUN` y continúan las verificaciones independientes.
- **Límites:** esta aprobación fija criterios de evaluación y uso de Narrador. No aprueba cambios de UI/colores ni altera los demás gates del SPEC.

## PO-009-013 — cierre del diagnóstico T034 y aceptación de riesgo de carrera

- **Registro:** 2026-12-10 · America/Mexico_City. Instrucción directa del PO en el chat SPEC009.
- **T034:** se da por concluido el diagnóstico; no se autoriza otra lectura SQL, migración ni rollback. Se mantiene `T034=BLOCKED` y `AC-009-29=NOT_RUN`. La reconciliación de los tres SP de SQL DEV queda separada y asignada a Development. No sobrescribir los procedimientos ni usarlos para dar por aprobados casos dependientes mientras no se aclare la diferencia. No solicitar nuevamente la lectura en este SPEC.
- **Carrera Confirm/Cancel:** el PO acepta dejar sin verificar el resultado si Faro pierde la respuesta en esa condición. Es una excepción de cobertura; no convierte la prueba, T034 ni QA global en PASS.
- **Continuidad:** solo ejecutar pruebas pendientes ya acordadas que no dependan de T034 y que satisfagan sus gates vigentes. No implica despliegue, smoke o QA global si siguen bloqueados por autorización/preparación anterior.

## PO-009-014 — excepción T021 y límite de cierre del SPEC

- **Registro:** 2026-12-10 · America/Mexico_City. Instrucción directa del PO en el chat SPEC009.
- **T021:** el PO acepta los resultados existentes como excepción para considerar el cierre: vista normal PASS focal; Nombre aceptado/Código pendiente FAIL de contraste; contraste del foco, error de Código y Narrador NOT_RUN. T021 permanece PARTIAL. No declarar conformidad WCAG ni QA PASS por esta excepción. No cambiar colores ni repetir retest en SPEC009.
- **Seguimiento visual separado:** corrección del contraste fallido queda pendiente a cargo de Developer, fuera de la ejecución de este SPEC; conservar como evidencia `evidence/T021-WCAG-Narrator-20261210.md` y TEST_REPORT. No volver a escalar T021 para este cierre.
- **T034:** se conserva la orden PO-009-013: BLOCKED, AC-009-29 NOT_RUN, sin lectura/migración/rollback adicional; conciliación de los tres SP queda pendiente separada a cargo de Developer. La excepción no autoriza sobrescribir ni utilizar esos SP para acreditar casos dependientes.
- **Carrera:** se conserva la excepción de cobertura previamente aceptada si Faro pierde la respuesta; no convierte el resultado en PASS.
- **Cierre:** el PO acepta considerar el cierre sin esperar T021/T034, pero la autorización no es una orden de cierre formal ni cambia estados de QA. T028 smoke sigue GATED y T029 QA L3 no iniciado; la recomendación de cierre debe indicar expresamente si esos gates también se aceptan como excepción. El cierre formal requiere orden expresa del PO.

## PO-009-015 — uso de los SP instalados para pruebas no-T034

- **Registro:** 2026-12-10 · America/Mexico_City. Instrucción directa del Product Owner: «Si los SP ya están funcionales ya trabájalos como están; ya no le busques más».
- **Aplicación:** Development usa los SP instalados sin modificarlos para los casos acordados que no sean T034/AC-009-29; no hace más investigación/lectura de definiciones ni diagnóstico de los cuerpos. Si una prueba no pasa, se registra el resultado observado; no se altera el SP para hacerla pasar.
- **Límites vigentes:** T034 permanece `BLOCKED`, AC-009-29 `NOT_RUN`; no lectura SQL diagnóstica, migración, rollback, cambio de SP/esquema, repetición de carrera, despliegue, smoke ni QA L3 por este registro. La política de preflight y fixtures sintéticos propios sigue aplicando a casos SQL.

## PO-009-016 — aceptación de gates restantes como excepciones de cierre

- **Registro:** 2026-12-10 · America/Mexico_City. El PO respondió «adelante» a la decisión entre completar los gates restantes o aceptarlos como excepciones adicionales para considerar cierre.
- **Interpretación registrada:** se aceptan como excepciones para consideración de cierre los pendientes restantes que se describen en el corte global: AC-009-26/27 parciales, AC-009-23-NEG bloqueada antes del POST, AC-009-25/T005-T006 y demás integración parcial, T016 bloqueada, T028 smoke gated y T029 QA L3 no iniciada. Se mantienen sus estados/evidencias originales; no se declara QA PASS ni se alteran resultados.
- **Cierre:** esta aceptación prepara recomendación de cierre por excepción, pero `CLOSED` requiere orden expresa de cierre del PO. Hasta esa orden, SPEC009 no se marca formalmente cerrada.

## PO-009-017 — orden formal de cierre por excepción

- **Registro:** 2026-12-10 21:19 · America/Mexico_City. Instrucción directa del Product Owner en el chat vigente: «Listo si ya terminamos ya cierra el SPEC».
- **Orden aplicada:** se registra `SPEC009=CLOSED` por excepción, directamente desde su estado vigente, conforme a WORKFLOW. Esta orden culmina la aceptación PO-009-014 (T021), PO-009-013 (T034/riesgo de carrera) y PO-009-016 (integración restante y gates T028/T029).
- **Dictámenes preservados:** T021 permanece `PARTIAL`; T034 `BLOCKED`; AC-009-29 `NOT_RUN`; AC-009-26/27 `PARTIAL`; AC-009-23-NEG `BLOCKED_BEFORE_POST`; AC-009-25 y las integraciones T005/T006/T015/T019/T026 permanecen parciales según sus reportes; T016 bloqueada en setup; T028 `GATED`; T029 sin iniciar. No se afirma `QA_PASSED`, `READY_TO_CLOSE`, cumplimiento WCAG ni cobertura integral.
- **Seguimientos fuera del cierre:** la reconciliación de los tres SP DEV queda separada a cargo de Developer, sin más lecturas/escrituras para T034 ni sobrescritura/uso probatorio de esos SP; la remediación de contraste T021 permanece fuera de SPEC009. La corrección local reciente de mojibake/inicio de alta tiene build PASS, pero su verificación visual `runLocalQaCase` queda no ejecutada y no se eleva a QA PASS.
- **Evidencia del cierre:** `CLOSURE.md`; el estado formal vigente se refleja en `CURRENT_TASK.md` y en el índice del proyecto.

## PO-009-018 — reafirmación de comunicación para futuras ejecuciones de Task SPEC010

- **Registro:** 2026-12-10 · America/Mexico_City. Instrucción directa del PO en Faro 09: autoriza permanentemente comunicación bidireccional entre Faro 09 `01a252b0-e9e4-7a23-9c98-f34bfd137e47` y Tribu 09 `01a25bed-60ba-73b0-a882-99504ed3edea` para coordinación de SPEC009. La autorización cubre solicitar/corregir tablas, órdenes de coordinación, despacho de tareas ya autorizadas y comunicación de resultados, sin aprobación nueva por mensaje o ID.
- **Aplicación futura:** las próximas ejecuciones manuales o programadas de Task SPEC010 deben aplicar esta autorización y verificar la continuidad conforme a sus instrucciones. Este registro no crea ni programa una automatización.
- **Límites:** se conservan las autorizaciones técnicas, decisiones y gates vigentes del SPEC. La autorización es de comunicación/coordinación únicamente y no amplía el alcance técnico ni modifica el cierre `CLOSED` de SPEC009.
- **Trabajo de este turno:** se registra la autorización; no se inició trabajo técnico.
