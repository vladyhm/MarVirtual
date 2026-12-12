# Autorizaciones — SPEC 008

Registro append-only. Las instrucciones de este archivo no sustituyen la aprobación completa de SPEC/Plan/Tasks ni los gates de Constitution/WORKFLOW.

## PO-008-001 — iniciar preparación del desarrollo

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción del PO en este chat: «adelante con el SPEC, inicia con el desarrollo».
- **Alcance que se ejecuta ahora:** iniciar T002 (inventario de solo lectura del flujo/contrato de alta vigente para encontrar una ruta de captura que nunca invoque búsqueda/Foundry) y T003 (baseline visual de componentes originales PreClinic y Faro). Responsable de ambas: Developer.
- **Límites:** esta instrucción no resuelve Q-001. No se autorizan todavía persistencia de borradores, fixtures/datos, cambios de código, API, SQL, permisos, búsqueda, guardado SPEC007, despliegues, producción, commit ni push. Mantener datos y sesiones intactos.
- **Siguiente gate:** PO responde Q-001 y Coordinator concilia los hallazgos del Analyze; luego verifica/actualiza el paquete aprobado antes de despachar implementación funcional.

## PO-008-002 — resolver Q-001 y continuar desarrollo

- **Registro:** 2026-12-08 · America/Mexico_City. El PO respondió a Q-001: «Permitir propuesta técnica; cero altas/vínculos hasta Guardar (Recomendado)» y luego «si adelante, continua».
- **Decisión:** se permite persistir el estado técnico temporal de la propuesta según el ciclo ya aprobado de SPEC007. Antes de Guardar no se insertan filas de compañía ni vínculos en `GeneralCompanies` / `CompanyApplications`; cancelar descarta la propuesta sin alterar esos catálogos.
- **Autorización:** aprobar SPEC/Plan/Tasks de SPEC008 e iniciar implementación en DEV dentro de sus límites. El guardado, autorización, búsquedas y permisos vigentes no se cambian. No autoriza `Enviar` de la API compartida, producción, commit/push, ni cambios de permisos/roles/esquema/operación de guardado.
- **Requisito API:** completar T015 antes de modificar código API. T016 es condicional a que T002 demuestre que no existe acción aislada de captura; si aplica, solo fuente/staging/pruebas/paquete candidato, sin desplegar la API activa bajo esta autorización.
- **Historial:** PO-008-001 autorizó inicialmente solo T002/T003 antes de la respuesta; esta entrada la amplía y sustituye el gate de Q-001 sin borrar el registro anterior.

## PO-008-003 — acción aditiva de captura sin historial en DEV

- **Registro:** 2026-12-08 · America/Mexico_City. Respuesta explícita del PO a la solicitud sobre incompatibilidad del `BEGIN` actual: «Autorizar acción aditiva en el SP, solo DEV».
- **Autorización:** añadir en DEV una acción aditiva al SP de registro que permita crear/actualizar la propuesta técnica de SPEC008 sin insertar turnos en el historial, para preservar los tres chats.
- **Límites:** no alterar `/confirm`, transacción/guardado final, permiso CHAT, roles/policy, contrato de alta SPEC007, búsquedas, compañías ni vínculos. Sin despliegue a DEV activo, producción, cambios de esquema, commit/push o `Enviar` bajo esta autorización. Usar las tablas operativas existentes; cualquier necesidad de esquema o cambio adicional de guardado requiere nueva decisión.
- **Evidencia requerida:** Developer entrega diff de fuente/SP, pruebas unitarias/contract offline, y evidencia de que el camino de captura crea/reutiliza estado operativo sin `Chat_SaveConversationTurn`, con guardas de permiso, nonce/revisión e idempotencia. QA de integración queda para Tester tras T012.
- **Historial:** esta excepción amplía T016 únicamente para la acción aditiva DEV; no borra ni cambia PO-008-001/002.

## PO-008-004 — usar DEV existente para smoke SPEC008

- **Registro:** 2026-12-08 · America/Mexico_City. Respuesta del PO a la solicitud concreta de desplegar la candidata y aplicar `BEGIN_CAPTURE` en DEV para smoke y QA: «Autorizado destino de smoke, utiliza el DEV que ya tenemos».
- **Autorización:** aplicar el SP `MARVIRTUAL.Chat_CompanyRegistration` aditivo `BEGIN_CAPTURE` en la base DEV existente y desplegar la candidata SPEC008 preparada, solo para T012 smoke y permitir QA T013.
- **Candidata aprobada:** paquete SHA-256 `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`; tag `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`; manifest-list `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d`; plataforma `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d`; config `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56`.
- **Límites:** únicamente el DEV existente de Faro/HINEBA; no producción, no cambio de permisos/policy, no `/confirm`/guardado final, no búsquedas, no esquema ni tablas, no commit/push. Conservar el procedimiento y artefacto exactos; verificar tag/digest activo y reversión según runbook. Cualquier paquete/destino distinto requiere otra autorización.
- **Historial:** esta entrada autoriza el envío de la candidata indicada y la aplicación del SP solo en DEV para completar T012/T013; amplía PO-008-003 y no altera los límites de producción.

## PO-008-005 — aceptar identidad OCI observada para smoke T012

- **Registro:** 2026-12-08 · America/Mexico_City. Respuesta expresa del PO a la pregunta sobre continuar el smoke en DEV pese a la diferencia del manifest-list y la attestation: «si adelante con el smoke en DEV».
- **Decisión/autorización:** para completar únicamente el smoke funcional T012 en el servicio DEV ya desplegado, el PO acepta la identidad OCI realmente observada por Developer aunque el manifest-list activo `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` difiera del aprobado `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d` y la attestation observada `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6` difiera de la de Preparar `01f75a…`. Paquete SHA, plataforma y config coinciden con PO-008-004.
- **Alcance y límites:** autoriza continuar el smoke T012 en DEV con el servicio que quedó desplegado; no autoriza otro `Enviar`, construir/reemplazar artefactos, aplicar SP otra vez, producción, cambios de permisos, guardado final `/confirm`, búsquedas o QA Tester. Registrar el dictamen y los límites sin convertir la discrepancia de identidad en equivalencia de digests.
- **Historial:** complementa PO-008-004 para esta diferencia concreta de manifest-list/attestation, sin borrar ni ampliar otros límites.

## PO-008-006 — preparar conversaciones sintéticas para T004

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción expresa del PO: «para T004 autorizo que Developer prepare tres conversaciones sintéticas en Faro DEV, con mensajes ficticios y usando la cuenta QA existente. No abran ni modifiquen chats reales. Cuando estén listas, pasen sus referencias a Tester para que haga la comparación. No necesito prepararlas yo».
- **Autorización:** crear/preparar exactamente tres conversaciones sintéticas en Faro DEV con la cuenta QA existente y mensajes completamente ficticios; entregar sus referencias a Tester para la comparación de T004.
- **Límites:** no abrir, leer, alterar ni reutilizar conversaciones reales; no crear ni guardar compañías o vínculos; no usar `/confirm`; no cambiar permisos, búsquedas, esquema, API o despliegue. Usar el flujo soportado de Faro y no SQL directo. Registrar referencias sintéticas y evidencia mínima sin guardar el contenido de mensajes en logs/reportes.
- **Historial:** esta autorización cubre únicamente la preparación del fixture T004 y permite el efecto de historial necesario para crear conversaciones sintéticas nuevas; no altera los criterios del flujo de alta ni los límites de PO-008-004/005.

## PO-008-007 — ubicar el flujo guiado en la columna izquierda

- **Registro:** 2026-12-08 · America/Mexico_City. Corrección explícita del PO sobre las capturas de la UI: «El alta del ussaurio y seguimiento moverlo del lado izquierdo y ocultar el historial. Utilizar el TIMELINE que tiene nuestra plantilla para el seguimiento de los pasos» y aclaración «sí, lo del chat que se quede en el CHAT».
- **Decisión:** durante el alta, ocultar la lista/historial en la columna izquierda y sustituirla por el panel de alta de compañía y seguimiento: encabezado, Cancelar, alerta, Timeline, valores, resumen y Guardar. El área del chat conserva mensajes y composer; las respuestas enviadas por el composer siguen enrutándose únicamente al paso activo.
- **Diseño obligatorio:** reutilizar estructura/clases del Timeline y equivalentes Angular ya registrados en `design-references.md`; mantener los botones/alertas originales. Sin recrear componentes ni cambiar estilos, flujo API, validaciones o guardado.
- **Alcance:** solo ajuste visual/layout de SPEC 008 compañía; el historial original debe restaurarse sin cambios al salir. Sin edición de otros dominios, permisos, búsqueda, API, datos ni guardado.
- **Historial:** amplía el requisito visual de SPEC 008 y añade T017/AC-008-16; no reabre SPEC007 ni cambia criterios de compañía.

## PO-008-008 — mantener preguntas y respuestas en el chat

- **Registro:** 2026-12-08 · America/Mexico_City. Aclaración expresa del PO sobre la captura: «la pregunta no la podemos colocar en el chat para que no se pierda la experiencia de que seguimos en el chat» y «al contestar que se coloque en el chat y que en el panel izquierdo solo se vaya registrando el avance».
- **Decisión:** las preguntas de Faro y respuestas de la persona se muestran como mensajes normales en el área de conversación mientras el alta está activa. El panel izquierdo solo presenta el progreso/estado de Nombre y Código, los valores aceptados y el resumen/controles del proceso; no duplica las preguntas ni las respuestas.
- **Límites:** cada respuesta se consume exclusivamente en el paso activo y no se manda a búsqueda/catálogo/Foundry. Se conserva el alcance visual y funcional de PO-008-007; no cambiar contratos, validaciones, guardado, búsqueda ni API.
- **Historial:** precisa PO-008-007 y ajusta T017/AC-008-16; no cambia el alcance de SPEC 008.

## PO-008-010 — conservar visibles las entidades superiores

- **Registro:** 2026-12-08 · America/Mexico_City. Corrección expresa del PO a las capturas: «oculto nuestras entidades, esas no las debe ocultar».
- **Decisión:** durante el alta deben permanecer visibles y sin cambios la franja «Entidades y sus relaciones» y las cajas/navegación de Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos. Solo se reemplaza la lista de historial de chats en el panel izquierdo por el seguimiento del alta.
- **Límites:** no ocultar/desmontar entidades ni cambiar navegación/relaciones; no modifica el alcance del alta de Compañía.
- **Historial:** precisa PO-008-007 y T017/AC-008-16; no cambia captura, permisos, búsquedas, API ni guardado.

## PO-008-009 — preservar línea y estados del círculo del Timeline

- **Registro:** 2026-12-08 · America/Mexico_City. Corrección expresa del PO a la evidencia visual: «No veo el TIME line de nuestra plantilla. El círculo es blanco pero cuando se llena se pone de color verde».
- **Decisión:** el Timeline debe mostrar la línea vertical original de la plantilla. El círculo pendiente/vacío conserva el relleno blanco original; solo cuando el dato queda aceptado el círculo cambia a verde Success. Se preservan el tamaño, borde, posición, pseudoelemento y estructura del original.
- **Límites:** reutilizar el markup, clases y reglas originales documentadas; no dibujar la línea/círculo desde cero ni cambiar geometría o estilo ajeno al estado aprobado.
- **Historial:** precisa T017/AC-008-14/16 y las decisiones PO-008-007/008; no altera flujo, API o guardado.

## PO-008-011 — una sola alerta en el encabezado del chat

- **Registro:** 2026-12-08 · America/Mexico_City. El PO precisa sobre la captura que «el texto verde sustituye al azul cuando entra en modo registro y el azul regresa cuando está en consulta».
- **Decisión:** mantener una única alerta PreClinic en el encabezado del chat. En consulta muestra la variante Info azul; al entrar en alta la misma ubicación/componente cambia a Success verde; al cancelar o terminar vuelve a Info azul. No mostrar simultáneamente la alerta verde del panel izquierdo y la azul del encabezado.
- **Límites:** mantener textos/variantes y transición definidos en FR-015/016; solo corregir ubicación/duplicación. No cambia el flujo, API, permisos, búsquedas ni guardado.
- **Historial:** precisa FR-015/016, AC-008-15 y el layout de T017; genera corrección focal T018.

## PO-008-012 — centrar la línea vertical del Timeline

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción expresa del PO con captura: «puedes centrar la línea de vida, solo la línea de vida».
- **Decisión:** alinear el eje de la línea vertical del Timeline con el centro de los círculos Nombre y Código. No mover círculos, textos, paneles ni otros elementos.
- **Límites:** preservar markup y clases fuente de `Plantilla/angular`; ajustar solo el alineamiento de la línea dentro de su estructura original. Sin redibujar el Timeline ni cambiar el estado, tamaño o posición de los marcadores.
- **Historial:** precisa FR-013/AC-008-14 y se incorpora a la corrección focal T018.

## PO-008-013 — centrar el Timeline completo en el panel de alta

- **Registro:** 2026-12-08 · America/Mexico_City. Aclaración del PO sobre la captura: «En el centro de la pantalla toda la línea de vida».
- **Decisión:** centrar horizontalmente el bloque completo del Timeline dentro del panel de alta: línea, círculos, nombres de pasos y valores capturados. La línea continúa alineada con el centro de los círculos; los datos permanecen a la derecha de su marcador.
- **Límites:** no mover ni redimensionar el panel izquierdo, el chat, la franja/cajas de entidades, la alerta ni controles. Mantener estados y geometría de círculos y estructura/estilos originales PreClinic.
- **Historial:** aclara y sustituye el alcance geométrico más estrecho de PO-008-012 (centrar solo la línea); T018 y AC-008-14 verifican ahora el Timeline completo.

## PO-008-014 — desplazar el chat al mensaje más reciente durante la captura

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción del PO: «cuando capturas el dato que el chat se vaya hasta abajo, para hacer mas dinamica la captura».
- **Decisión:** al agregarse una pregunta de Faro o una respuesta de la persona durante el alta, desplazar el área interna de mensajes del chat hasta el mensaje más reciente para mantener visible el intercambio actual.
- **Límites:** desplazar solo el viewport de mensajes del chat; no desplazar la página, las entidades superiores ni el panel izquierdo de avance. No alterar el flujo de datos, historial, búsquedas, API ni guardado.
- **Seguimiento:** T019 y AC-008-18; verificación en escritorio y móvil con más mensajes que el alto visible.

## PO-008-015 — el botón «+» de Compañías envía la petición al chat

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción del PO con captura: «cuando selecciono la cajita para dar de alta que de una vez se suba la petición al CHAT esto ahorra clic al usuario»; la marca apunta al «+» de la caja Compañías.
- **Decisión:** al pulsar el «+» de Compañías, enviar al chat el comando exacto «Dar de alta una compañía» y abrir el flujo directamente, sin requerir un segundo clic en Enviar. El comando escrito manualmente seguirá funcionando.
- **Límites:** solo se habilita el envío automático para el «+» de Compañías; las otras cajas no abren altas. No sobrescribir ni enviar borradores preexistentes: si el composer contiene texto, conservarlo y avisar sin iniciar el alta. La autorización normal del servidor sigue aplicando; no cambia validación, guardado ni permisos.
- **Seguimiento:** T020 y AC-008-19; verificar envío único, transición al paso Nombre y protección de borradores.

## PO-008-016 — usar la variante Link Color de las alertas

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción del PO con capturas de `Plantilla/html/html/ui-alerts.html`: «utiliza las alertas de nuestra plantilla las LinkColor».
- **Decisión:** la alerta única del encabezado conserva los textos y transiciones Info azul → Success verde → Info azul, usando la estructura y las variantes de la sección «Link Color» de la plantilla: `.alert.alert-info` y `.alert.alert-success` con `role="alert"`. Un enlace solo llevaría `.alert-link` si el mensaje incluyera uno; no agregar enlaces ficticios.
- **Sustitución:** esta decisión reemplaza para la apariencia la variante «Alerts with Border» de PO-008-011; no cambia ubicación, textos, estados, errores ni comportamiento.
- **Seguimiento:** T021 y AC-008-20; Tester compara DOM/clases y aspecto con HTML y equivalente Angular originales.

## PO-008-017 — retest único de T012 en DEV

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción expresa del PO: «Como PO, autorizo un solo retest con `/view`, en el DEV existente, con la candidata autorizada y datos ficticios. Repite únicamente el paso que falló y captura en el momento el estado HTTP, el código de error y los identificadores de correlación disponibles. No confirmes ni guardes una compañía, no redespliegues ni cambies permisos».
- **Autorización:** un único retest de T012 usando una conversación sintética autorizada; efectuar `/view` y repetir solo la captura del campo Nombre que antes devolvió HTTP 422. Capturar status, código de error saneado e identificadores opacos de correlación disponibles en el momento de la respuesta.
- **Destino/candidata:** DEV existente y servicio/candidata aceptados para el smoke conforme PO-008-004/005; paquete SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`, tag `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`. Reutilizar la identidad ya documentada y aceptada; no redesplegar ni sustituir digest.
- **Límites:** exactamente un `/view` y una captura Name en el retest; sin campo Código, `/confirm`, guardado final, creación de compañía/vínculos, consultas, cambio de permiso o redespliegue. Usar únicamente contenido ficticio y cuenta QA. Si no se puede acreditar la identidad del servicio/resultado, detener y dejar T012 PARTIAL; informar campos ausentes. Registrar si la evidencia corresponde al intento original o al retest.
- **Continuidad:** T012 ya no espera una acción del PO. Developer ejecuta el retest autorizado y continúa el trabajo UI no dependiente, sin duplicar envíos.

## PO-008-018 — cotejo de recibos y una inspección read-only para T012

- **Registro:** 2026-12-08 · America/Mexico_City. Instrucción expresa del PO: cotejar el recibo histórico de SPEC007 con PO-008-004/005 y el historial de despliegues; si no demuestra la identidad activa, coordinar una inspección única de solo lectura con el operador autorizado de Docker en la Mac.
- **Autorización:** comparar las evidencias existentes y, si no bastan, solicitar al operador autorizado una sola inspección actual del servicio `mantarraya-dev`/puerto `15008`, incluyendo tag, digest de imagen con su tipo explícito y mapeo de puerto, para cotejarla con la candidata aceptada y el historial.
- **Límites:** no redesplegar, reconstruir, cambiar permisos ni modificar datos. El recibo F39 o una inspección histórica no acredita el runtime actual. Si no se dispone de un canal autorizado o del recibo, conservar T012 PARTIAL/BLOCKED y registrar el dato/capacidad faltante.
- **Continuidad:** solo después de acreditar la identidad aceptada, Developer podrá ejecutar el único retest ya autorizado por PO-008-017: `/view` y una captura Name, sin Código, `/confirm`, guardado ni vínculo. No requiere una autorización adicional del PO.

## PO-008-019 — alinear únicamente Mantarraya DEV a la candidata SPEC008

- **Registro:** 2026-12-09 · America/Mexico_City. Instrucción expresa del PO: «autorizo alinear únicamente DEV con la candidata exacta de SPEC 008 aprobada en PO-008-004/005»; si ya está activa, no redesplegar; si es otra imagen o no se acredita, Developer puede hacer un solo despliegue por la vía autorizada, con reversión preparada y recibo de imagen activa.
- **Autorización:** comprobar la imagen activa y, solo si no corresponde a la candidata, desplegar una vez en el DEV existente el paquete aprobado de PO-008-004 (SHA-256 `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`, tag `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`). Preparar y verificar reversión antes de `Enviar`; conservar recibo de paquete, tag, identidad/digest tipado de imagen activa, puerto y comprobación de disponibilidad. No reconstruir ni sustituir el paquete.
- **Límites:** solo DEV; no producción. No aplicar SQL/SP, alterar datos, esquema o permisos, repetir el despliegue, cambiar el alcance funcional ni modificar el login. Esta autorización sustituye el límite «no redesplegar» de PO-008-017/018 solo para alinear DEV a la candidata aprobada; el retest PO-008-017 sigue siendo exactamente una ejecución, sin `/confirm`, código, alta ni vínculo.
- **Secuencia:** tras acreditar la candidata, ejecutar una vez `/view` y una captura Name con F3/datos sintéticos y registrar HTTP, error tipado saneado y correlación disponible. Si despliegue, reversión o identidad activa no se pueden acreditar, detenerse antes del retest y conservar T012 PARTIAL/BLOCKED. Si T012 pasa, entregar candidata verificada a Tester para T013; no convertir el smoke Developer en QA.

## PO-008-020 — iniciar alta desde «+» sin conversación seleccionada

- **Registro:** 2026-12-09 · America/Mexico_City. El PO eligió «Crear una conversación nueva» para el caso en que se pulsa «+» sin conversación seleccionada.
- **Decisión:** con composer vacío y sin conversación seleccionada, el «+» de Compañías crea una conversación nueva, envía allí una sola vez el comando exacto «Dar de alta una compañía» y abre el paso Nombre.
- **Límites:** conserva PO-008-015: si hay borrador, preservarlo y avisar; no crear conversación, enviar ni iniciar el alta. Las otras cajas no se habilitan. No cambia permisos, búsqueda, guardado ni entidades. No modificar ni borrar conversaciones/historiales preexistentes.
- **Pendiente:** el PO debe definir si la conversación nueva permanece en el historial tras cancelar; hasta entonces no implementar eliminación y no afirmar restauración idéntica de la lista.
- **Seguimiento:** T022/AC-008-21.

## PO-008-021 — alertas de validación con Link Color PreClinic

- **Registro:** 2026-12-09 · America/Mexico_City. Corrección expresa del PO con referencia a `Plantilla/html/html/ui-alerts.html`, sección «Link Color»: «no, si es una alerta debes utilizar las de la plantilla tal como te lo solicite».
- **Decisión:** los errores presentados como alerta usan la variante original Link Color de PreClinic: `.alert.alert-danger` con `role="alert"` y la estructura equivalente Angular. No usar un párrafo `text-danger` suelto ni imitarlo con CSS; no agregar enlace ficticio ni duplicar la alerta de estado Info/Success del encabezado.
- **Referencia Angular:** `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, variante `.alert.alert-danger` de la sección Link Color.
- **Seguimiento:** T022/AC-008-22; Developer implementa y coteja clases; Tester verifica visualmente en Angular.

## PO-008-022 — comprobar existencia de F3 por estado HTTP

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó una sola consulta de solo lectura en DEV para la conversación sintética F3 `457d433e-f36b-1410-89c5-007abd9c3a9b`.
- **Autorización:** una única llamada a `/api/RAG-MarVirtual/conversations/open` para obtener solo el estado HTTP `200` o `404`; descartar el cuerpo sin leerlo, mostrarlo ni guardarlo. No crear, modificar ni borrar la conversación.
- **Condición T012:** solo si F3 existe y la imagen activa está acreditada como la candidata aprobada se reanuda el retest único `/view` + captura `Name` de PO-008-017. En cualquier otro caso, registrar el bloqueo preciso; esta autorización no acredita identidad de imagen ni autoriza otro despliegue.

## PO-008-023 — consulta status-only de referencia sintética existente F1

- **Registro:** 2026-12-09 · America/Mexico_City. Después de presentar al PO las opciones de una referencia sintética F1/F2 o un fixture nuevo, el PO respondió «autorizado». Coordinator acota esta autorización a F1, para no crear ni alterar conversación alguna.
- **Autorización:** exactamente una consulta de solo lectura del estado HTTP para F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b` en el DEV existente, sesión A-CHAT por el ejecutor QA local aprobado. Registrar solo `200`, `404` o `NOT_OBSERVED`; descartar el cuerpo sin leerlo ni guardarlo.
- **Límites:** no crear, modificar ni borrar conversaciones; no repetir la consulta ni eliminar su recibo exclusivo. Esta autorización no habilita `/view`, `/capture`, guardado de compañía ni retest antes de acreditar `.Image` activa como candidata.

## PO-008-024 — consulta status-only de referencia sintética existente F2

- **Registro:** 2026-12-09 · America/Mexico_City. Después de solicitar al PO la decisión entre F2 status-only y un nuevo fixture, el PO respondió «autorizado la consulta status-only única»; se interpreta como autorización para F2, sin crear fixture.
- **Autorización:** exactamente una consulta de solo lectura del estado HTTP para F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b` en el DEV existente, mediante el ejecutor QA local aprobado y sesión A-CHAT. Registrar únicamente `200`, `404` o `NOT_OBSERVED`; descartar el cuerpo sin leerlo ni guardarlo.
- **Límites:** no crear, modificar ni borrar conversaciones; no repetir la consulta ni borrar su recibo exclusivo. Esta autorización no habilita `/view`, `/capture`, guardado de compañía ni retest antes de acreditar `.Image` activa como candidata.

## PO-008-025 — nueva consulta status-only de F1

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó una consulta nueva y única de existencia para una referencia F1 o F2. Coordinator selecciona F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b`, la primera referencia del registro de fixtures T004. Esto es una autorización distinta de PO-008-023 y su recibo exclusivo.
- **Autorización:** una llamada de solo lectura en DEV a `/api/RAG-MarVirtual/conversations/open` para F1, usando A-CHAT mediante el ejecutor local aprobado. Registrar únicamente estado HTTP (`200`, `404` u otro estado como `NOT_OBSERVED`); cancelar/descartar body sin leerlo ni guardarlo.
- **Límites:** no crear, modificar ni borrar conversaciones, no consultar otro ID ni repetir esta llamada; no ejecutar `/view`, `/capture`, guardar compañía, SQL, inspect, despliegue o cambio de permiso. La autorización no acredita `.Image` ni libera por sí sola el retest T012.

## PO-008-026 — nueva consulta status-only de F2

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó una nueva consulta única de existencia sobre F2. Coordinator verificó en el registro T004 que F2 es la conversación sintética `3e7d433e-f36b-1410-89c5-007abd9c3a9b`, con dos mensajes y hash baseline; su HTTP 200 es histórico. PO-008-024 fue una consulta anterior y distinta, con recibo propio.
- **Autorización:** una llamada status-only en DEV al endpoint autorizado para F2, con A-CHAT y el ejecutor QA local. Registrar solo código HTTP; cancelar/descartar el body sin leerlo ni guardarlo.
- **Límites:** no consultar F1/F3 ni chats reales; no crear/modificar conversaciones; no repetir F2 bajo esta autorización; no ejecutar `/view`, `/capture`, ni guardar compañía salvo que el estado sea 200 y además la identidad de la imagen activa esté acreditada según PO-008-017.

## PO-008-027 — preparar conversación sintética nueva para T012

- **Registro:** 2026-12-09 · America/Mexico_City. Instrucción expresa del PO: «autorizo que prepares en Mantarraya DEV los datos sintéticos necesarios para terminar el SPEC 008. Si hace falta crear una conversación nueva por `/chat` y guardar un turno de prueba, hazlo».
- **Autorización:** Developer puede crear exactamente una conversación nueva sintética en Mantarraya DEV con la cuenta QA A-CHAT mediante la rama explícita de alta aprobada de `/api/RAG-MarVirtual/chat`, `ConversationId=null`, enviando una sola vez el comando exacto `Dar de alta una compañía`. Se autoriza guardar ese turno de prueba en el historial como efecto necesario de crear la referencia para T012. Registrar el ID, fecha, estado HTTP y referencia sintética, para reutilización por Developer y Tester; no copiar ni conservar contenido de mensajes, credenciales o tokens en el recibo.
- **Límites:** no usar ni abrir chats/datos reales; no repetir `/chat` si el resultado es ambiguo; no crear más de una conversación; no capturar Name/Código, no ejecutar `/view` ni `/capture` en esta preparación, no confirmar/guardar compañía ni vínculo, no cambiar permisos/configuración, SQL, despliegue o producción. El retest `/view` + una captura Name sigue siendo el intento único separado de PO-008-017 y solo se despacha cuando la nueva conversación está registrada y la candidata activa queda acreditada.
- **Continuidad:** el alcance funcional de `/chat` y la creación sin selección ya estaban aprobados por PO-008-015/020; PO-008-027 autoriza expresamente la escritura mínima del turno sintético para preparar el fixture T012. No cambia el comportamiento de cancelación ni la decisión PO pendiente de retención tras Cancelar.

## PO-008-028 — retirar solo el requisito del recibo para T012

- **Registro:** 2026-12-09 · America/Mexico_City. El PO pidió retirar del SPEC 008 la validación del recibo de imagen para probar el retest. Esta decisión sustituye únicamente la condición de acreditar la imagen activa antes de iniciar T012 en PO-008-017 y en las referencias posteriores a ese mismo requisito.
- **Autorización:** mantener el intento único de PO-008-017, sin reiniciar su contador. Si aún no se consumió, Developer puede ejecutar un solo `/view` y una captura de `Name` en el mismo Mantarraya DEV, con A-CHAT y la conversación sintética ya registrada en PO-008-027, sin esperar un recibo Docker ni solicitarlo al PO.
- **Límites sin cambio:** no crear otra conversación, no probar Código, no confirmar ni guardar compañía ni vínculo, no ejecutar SQL/inspect ni redesplegar, cambiar permisos o tocar producción. Registrar estado HTTP, error saneado y correlación opaca disponible. Etiquetar el resultado como **observado en DEV; imagen exacta no acreditada**, nunca como PASS de una candidata identificada. No libera automáticamente T013 ni autoriza el cierre.

## PO-008-029 — instrumentación temporal acotada para diagnóstico T012

- **Registro:** 2026-12-09 · America/Mexico_City. El PO autorizó: «instrumentación temporal en DEV que registre solo `HasName`, `HasCode`, `NameNullOrEmpty` y una correlación opaca, sin valores ni cuerpo. Una nueva captura requiere autorización aparte».
- **Autorización:** Developer puede implementar y habilitar temporalmente en DEV instrumentación para una futura petición diagnóstica del caso T012 que registre exclusivamente los booleanos `HasName`, `HasCode`, `NameNullOrEmpty` y un ID de correlación opaco. La instrumentación debe ser temporal, saneada y limitada al endpoint/caso. Validar el redactor únicamente con valores sintéticos y demostrar que no se emiten campos adicionales.
- **Límites:** no persistir ni registrar el valor de Name, ningún dato de negocio, cuerpo, headers, tokens o credenciales. Esta autorización no permite una nueva llamada `/capture` o `/view`, confirmación, alta/vínculo, SQL, cambio de permisos, producción ni redespliegue fuera del DEV autorizado. No alterar el resultado funcional ni convertir T012 en PASS. Cualquier nueva captura funcional requiere autorización separada del PO. Retirar la instrumentación temporal al terminar la captura posteriormente autorizada o si el PO la revoca; documentar la retirada.

## PO-008-030 — una captura diagnóstica nueva de T012

- **Registro:** 2026-12-09 · America/Mexico_City. El PO respondió «autorizado» a la solicitud de una sola captura diagnóstica nueva en el fixture T012 usando la instrumentación PO-008-029.
- **Autorización:** Developer puede ejecutar exactamente una captura diagnóstica en el ConversationId sintético T012 ya registrado, con A-CHAT en Mantarraya DEV y la instrumentación temporal activa. Si el contrato requiere nonce nuevo, se permite un único `/view` previo solo para obtenerlo; si el preflight falla, detenerse sin llamar `/capture`. Registrar únicamente correlación opaca y los booleanos `HasName`, `HasCode`, `NameNullOrEmpty`; descartar el cuerpo sin leer/guardar datos adicionales. Usar un valor sintético fijo de Name si el endpoint lo exige.
- **Límites:** no crear otra conversación, no capturar Código como operación separada, no confirmar/rechazar, no guardar compañía ni vínculo, no ejecutar SQL, cambiar permisos, tocar producción ni inspeccionar Docker. No repetir `/view` o `/capture` si falla o el resultado queda ambiguo. La respuesta funcional del API no se debe alterar. Después de registrar el diagnóstico, retirar la instrumentación temporal de DEV y verificar la retirada; no desplegar producción. Este resultado no acredita imagen candidata ni convierte T012 en PASS.

## PO-008-031 — despliegue DEV y retest focal tras fix local T012

- **Registro:** 2026-12-09 · America/Mexico_City. El PO respondió «autorizado» a la solicitud de desplegar en Mantarraya DEV la corrección local del mapeo Name/Code y ejecutar un único retest de `/view` más captura `Name` con el fixture sintético T012.
- **Autorización:** Developer puede preparar y enviar una vez a Mantarraya DEV la corrección ya validada localmente (para `field=name`, el controlador solo mapea `NameErrorCode`; el error Code pendiente no debe rechazar la captura Name), usando el pipeline DEV autorizado y el mismo destino/túnel. Después de Swagger/preflight, ejecutar una sola vez `/view` y una única captura Name en el ConversationId sintético T012 existente con A-CHAT. Registrar estado HTTP, error saneado y correlación opaca disponible. Reportar como observado en DEV; no afirmar identidad exacta de candidata sin evidencia de runtime.
- **Límites:** no reconstruir la instrumentación PO-008-029, no consumir PO-008-030, no crear conversación, no capturar Código, no reintentar si hay ambigüedad, no confirmar/rechazar ni guardar compañía/vínculo, no SQL, cambio de permiso, Docker inspect, producción ni cambio de alcance. Tras el retest, no iniciar T013 ni cerrar automáticamente; Coordinator concilia resultados y el estado QA.

## PO-008-032 — cancelar y eliminar la conversación temporal creada por «+»

- **Registro:** 2026-12-09 · America/Mexico_City. El Product Owner ordena que el alta de Compañías trabaje igual que el alta de Aplicaciones cuando «+» inicia en ausencia de conversación seleccionada: si la persona cancela, eliminar la conversación nueva y el comando inicial.
- **Alcance documental:** actualizar únicamente el caso de cancelación sin conversación previamente seleccionada; eliminar solo la conversación temporal creada para esta invocación y sus mensajes, y restaurar los historiales/selección anteriores. No borrar ni alterar conversaciones previas ni cambiar los demás comportamientos de Compañías.
- **Condición de implementación:** esta decisión actualiza Clarify, SPEC y matriz de aceptación. La operación segura de borrado y su alcance se diseñan en SPEC 009; no autoriza por sí sola implementación ni ejecución en DEV. Requiere aprobación de SPEC/Plan/Tasks revisados.

## PO-008-033 — validar duplicados al Guardar en SPEC 008

- **Registro:** 2026-12-09 · America/Mexico_City. Tras revisar la propuesta técnica para que `/capture` conserve los valores válidos y la unicidad se decida en `/confirm`, el PO respondió «adelante con la propuesta».
- **Autorización:** cambiar el API/SP de SPEC 008 para que `/capture` valide sintaxis/requeridos y persista los valores capturados aunque coincidan con el catálogo; el resumen debe quedar disponible. `/confirm` conserva la validación autoritativa y transaccional de unicidad. Ante duplicado, no insertar compañía ni vínculos, conservar los valores en el borrador editable, devolver el error de campo y dejar el proceso abierto para corrección. Preparar, probar y desplegar el cambio únicamente en Mantarraya DEV por el flujo autorizado; después Tester realiza el retest focal.
- **Límites:** no modificar esquema, permisos, búsquedas, idempotencia, acceso, alta positiva ya comprobada, producción ni contrato fuera del manejo de duplicados de `/capture`/`/confirm`. No repetir el código `NORTE` ni reutilizar una conversación consumida; usar fixtures/datos sintéticos existentes y no guardar una compañía durante el retest de duplicado. Cualquier otra modificación de `/confirm`, SP o destino queda fuera de esta autorización.
- **Evidencia requerida:** Developer entrega diff/hash del API y SP, regresiones para captura duplicada→resumen y rechazo final sin escritura, pruebas HINEBA/Faro, paquete/candidata y smoke DEV. Tester verifica por separado `/capture`, `/confirm`, conservación del borrador/UI, cero filas/vínculos y alerta Success sin anuncio de éxito.

## PO-008-034 — cierre del SPEC 008 por excepción

- **Registro:** 2026-12-09 · America/Mexico_City. Instrucción expresa del Product Owner en el chat vigente: «cierra el SPEC 08 de favor».
- **Decisión:** cerrar formalmente SPEC 008 como `CLOSED_BY_PO_EXCEPTION`, aceptando el riesgo residual descrito en `CLOSURE.md`, aun cuando T013 y T024 conservan resultados `PARTIAL` y T013 no alcanza dictamen integral `PASS`.
- **Límites:** no convertir resultados parciales en `PASS`, `QA_PASSED` ni identidad de candidata; no reabrir ni extender SPEC 008. Los pendientes que el PO ya remitió a SPEC 009 (eliminación de la conversación temporal) permanecen allí. Cualquier trabajo futuro sobre los demás residuales requiere autorización/alcance propio.
