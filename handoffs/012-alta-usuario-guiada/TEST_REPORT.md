# Reporte Tester independiente — SPEC 012

- **SPEC / bloque / ejecución QA:** SPEC012, T022 / TP-012-01, E2E independiente.
- **Nivel:** L3.
- **Autor, fecha y zona:** Faro Tester; 2026-12-13, America/Mexico_City (ejecución 21:48:11–21:48:45 local).
- **Autorización, HMS y acuse:** asignación directa del Coordinator para T022 en Tribu 09; `CURRENT_TASK.md` marca `IN_PROGRESS_L3` y T022 lista para QA. Se siguió la orden de usar sesión, cuenta y fixture propios, y de no repetir T021 Developer. La autorización DEV de SPEC012 figura en `AUTHORIZATIONS.md`.
- **DEV_REPORT, criterios y alcance revisados:** `handoffs/012-alta-usuario-guiada/DEV_REPORT.md`; `specs/012-alta-usuario-guiada/SPEC.md`; `specs/012-alta-usuario-guiada/tests/test-plan.md`, TP-012-01/AC-01, 04–09, 11–12; `handoffs/012-alta-usuario-guiada/CURRENT_TASK.md`.
- **Versión probada desde Angular:** `http://localhost:4200/administracion-accesos`, proxy `/api` al DEV. Candidato atribuido por el handoff y recibo T021: SHA-256 `36E432979E081517BB2C450C87F3FF8A00906CD4FD3B8CCBC5D54BBAA4BEA9C8`. La sesión independiente no observó tag/digest activo del runtime; la atribución al paquete depende del handoff DEV.
- **Estado Git:** rama `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`. El repositorio contiene cambios SPEC012 no confirmados; no se usó Git para atribuir un build. Sin commit específico de candidata verificado.
- **Historial/telemetría:** historial `NO_DISPONIBLE`; telemetría `NO_DISPONIBLE`.

## Acuse de preflight (antes de IN_QA)

- **Entorno y navegador:** runner local oficial con Chromium empaquetado; viewport de caso 1440×900. Versión exacta de Chromium `NO_REGISTRADA` en el recibo T022.
- **Preflight Web propio:** comando `node 'D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs' preflight`; resultado `FORM_HTTP=200 FORM_VISIBLE=true`, exit 0.
- **Preflight SQL propio:** `node 'D:\Proyectos\MarVirtualPlatform\handoffs\012-alta-usuario-guiada\evidence\sql-preflight-spec012.mjs'`; `MarVirtualDb_Dev` / `marvirtual_dev`, PASS, exit 0. Solo identidad/base, sin datos de negocio.
- **Cuenta QA:** sesión propia A-CHAT abierta por `runLocalQaCase`. El callback QA se ejecutó solo después de que el runner verificó `AUTHENTICATED`; el recibo T022 no conservó el HTTP exacto del login A-CHAT. No se usó sesión del PO.
- **Fixture:** cuenta sintética única generada para T022, sin reutilizar email, UserId, OperationId ni ConversationId de Development. Referencia/correlación completa guardada solo en el recibo local restringido `evidence/qa/T022-independent-result.json`.
- **Referencias visuales:** no requeridas para este caso focal funcional; sin dictamen de comparación visual.
- **Acuse:** `LISTO_PARA_IN_QA`, preflight confirmado el 2026-12-13 21:48 America/Mexico_City.

## Resultados

| Caso / criterio | Resultado | Evidencia y productor | Ejecución propia o evidencia revisada | Límite |
|---|---|---|---|---|
| Login rutinario A-CHAT / formulario | `PASS` (formulario HTTP 200; sesión autenticada por runner) | Preflight local; resultado de la sesión dentro de `evidence/qa/T022-independent-result.json` | Propia | El JSON del caso no conserva el HTTP exacto de login A-CHAT. |
| TP-012-01: alta nueva desde Angular | `PASS` | `evidence/qa/T022-independent-result.json`; script `evidence/qa/T022-independent-e2e.mjs` | Ejecución propia e independiente | Solo un caso focal; no es QA global. |
| Resumen antes de guardar | `PASS` | El recibo verifica cuenta nueva, correo, aplicación HINEBA, rol HINVENTAS, nombre y teléfono coincidentes | Propia | Los datos son sintéticos y se mantienen en la evidencia local de QA. |
| Protección de contraseña en UI/transcript | `PASS` | Recibo: campo `type=password`, prompt esperado, `passwordInTranscript=false`; no se guarda valor de contraseña | Propia | No se inspeccionaron valores de contraseña, hash ni salt. |
| Open / Capture / Roles / Confirm | `PASS` | Recibo QA: Open 200, cinco Capture 200, Roles 200, Confirm 200 y estado `COMMITTED` | Propia | Solo endpoints requeridos por TP-012-01. |
| Login sintético HINEBA / My Screens | `PASS` | Recibo QA: login 200, My Screens 200; `ConsultaCatalogo` presente y `CatalogoFamilias` ausente | Propia | No valida otros usuarios, roles, aplicaciones o casos negativos. |
| Persistencia y activación | `PASS` | Postcheck correlacionado en recibo QA: una cuenta exacta con indicadores esperados, una membresía HINEBA, un rol HINVENTAS, cero roles de otras aplicaciones y token revocado | Propia | Solo valores booleanos/conteos y longitudes; nunca se leyó ni guardó hash/salt. |
| Cleanup exacto y residual | `PASS` | Recibo QA: cleanup transaccional; postcheck final User/Membership/Role/RefreshToken = 0 | Propia | Solo el fixture de esta ejecución; correlación local en evidencia restringida. |
| Preflight/smoke de Development | Preflight y publicación revisados desde DEV_REPORT; smoke separado `NOT_RUN` | `DEV_REPORT.md` y CURRENT_TASK | Evidencia Development revisada, no atribuida a Tester | Swagger 200 no sustituye smoke. |
| T021 Developer | `PASS_FOCAL_DEV` revisado | `evidence/T021-e2e-final-result.json`, `T021-cleanup-result.json` | Solo evidencia Development | No se reutilizó su cuenta ni correlación y no se reporta como ejecución Tester. |

**Resultado propio:** `PASS_FOCAL_QA` para T022 / TP-012-01. El recibo QA conserva candidato declarado, tiempos UTC, estados HTTP, resultado de revisión, postcheck y cleanup. No se capturaron pantallas para evitar persistir información de la cuenta; la UI se verificó con locators/estado DOM.

**Receipts y hash:** `evidence/qa/T022-independent-result.json` SHA-256 `F9C3F4184D90EB374E7096C1DC37B200D4BE878C6F986592DF1BA81A5F90E8A6`; `evidence/qa/T022-independent-e2e.mjs` contiene el escenario QA propio. Las correlaciones completas están solo en el archivo local del resultado.

## Defectos, límites y dictamen

- No se detectó fallo en TP-012-01 durante esta ejecución focal.
- La atribución de la sesión al SHA exacto se apoya en el handoff/DEV_REPORT y en el SHA declarado por el recibo Developer; Tester no observó independientemente el tag/digest del runtime.
- Build, contract, unit tests, migración y publicación se revisaron como resultados de Development; no se repitieron ni se atribuyen a Tester.
- En el corte original de T022, T023–T027 seguían pendientes. Las ejecuciones focales T026/T027 se documentan en las secciones posteriores y no completan la matriz ni QA L3 global.
- No se cambia ni cierra el estado de SPEC desde Tester; Coordinator debe conciliar este resultado en CURRENT_TASK y decidir el siguiente handoff.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Conciliar el resultado propio T022 y conservar los pendientes T023–T029 | Coordinator | Pendiente; usar el recibo QA local; no repetir T022 | Ninguna adicional para este caso |
| Continuar con el siguiente caso independiente según Tasks/test-plan | Coordinator → Developer/Tester | Pendiente de orden y gates por Coordinator | No aplica |

Este reporte conserva el dictamen independiente focal T022 y añade la ejecución focal T026. No modifica código de producto, SQL, DEV_REPORT, CURRENT_TASK, Tasks ni artefactos de decisión SDD.

## T026 — ramas negativas independientes de T024

- **Ejecución:** 2026-12-13, America/Mexico_City, 22:38–22:39. Runner QA oficial, Chromium empaquetado y sesión propia. El preflight local previo devolvió `FORM_HTTP=200 FORM_VISIBLE=true`.
- **Atribución:** localhost DEV; versión exacta del runtime no observada independientemente. Se revisó T024 de Developer solo para identificar los escenarios/valores de catálogo; sus recibos no se cuentan como resultado Tester.
- **Límites:** no se usó SQL, no se modificó catálogo, no se invocó Confirm, no se registró ninguna cuenta ni relación. Los dos Open propios usaron correo sintético `.invalid`; ambos se cancelaron con correlación completa de la misma operación. A-SIN-CHAT se autenticó por el runner y solo intentó Open.

| Criterio | Dictamen Tester | Evidencia propia | Límite |
|---|---|---|---|
| TP-012-05 / AC-05: Role de otra Application | `PASS_FOCAL_QA`: capture de Role rechazado con HTTP 404 `ROLE_NOT_ELIGIBLE`; cancelación HTTP 200 `CANCELLED`, correlación idéntica | `evidence/qa/T026-negative-role-captures-result.json` | API focal; no valida la selección visual del Role. |
| TP-012-05 / AC-05: Role sin Screens activas | `PASS_FOCAL_QA`: capture de Role rechazado con HTTP 404 `ROLE_NOT_ELIGIBLE`; cancelación HTTP 200 `CANCELLED`, correlación idéntica | Mismo recibo T026 | API focal; no valida consulta completa del catálogo ni interfaz. |
| TP-012-10 / AC-04–06: actor autenticado sin permiso de Chat | `PASS_FOCAL_QA`: A-SIN-CHAT login HTTP 200 y Role Registration Open HTTP 403; no se emitió Cancel porque el servidor rechazó Open sin crear operación | `evidence/qa/T026-authz-result.json` | El cuerpo no expuso código saneado; la distinción se basa en HTTP 403 tras login HTTP 200. No prueba otros límites de alcance de administrador. |
| TP-012-06 / AC-06: Screen retirada entre Review y Confirm | `NOT_RUN` | No hay fixture sintético preexistente disponible; el reporte Developer confirma que el suyo fue eliminado con cleanup exacto. | Prepararlo requiere cambiar catálogo o recrear fixture; fuera de la ejecución QA de solo lectura/operaciones temporales indicada para este encargo. |

**Dictamen T026:** `PASS_FOCAL_QA` únicamente para las dos validaciones negativas de Role y el rechazo de autorización en Open descritos arriba; `TP-012-06` permanece `NOT_RUN`. No es QA global ni eleva T024 completo a QA PASS.

**Hashes SHA-256:** recibo `T026-negative-role-captures-result.json`: `46BAF4F320E3FE7836711D4C612212F1F9493A0FB0F432827BF1A50A0EBD0474`; script `T026-negative-role-captures.mjs`: `5E339C5B140CF08E23E16107DFD94B3CAE143D7881089396F0D6739D6B97205C`; recibo `T026-authz-result.json`: `862345FA9E36EBD5D4751A5B29CBD2B829739D77224EB1C8FCDC6CB3B23F87F8`; script `T026-authz-probe.mjs`: `F8E31AEF20ED7BE06646FC4EC82FB4C0EA5ED9E94EC53C7711B7EAF8471D0C9C`.

## T027 — regresión focal de interfaz compartida

- **Ejecución:** 2026-12-13, America/Mexico_City, 22:47. Preflight oficial `FORM_HTTP=200 FORM_VISIBLE=true`; sesión A-CHAT propia, login HTTP 200. Ruta observada: `http://localhost:4200/administracion-accesos`. Candidato/runtime exacto no observado de forma independiente.
- **Diff de producción revisado:** `entity-relationships.component.html/.ts`, `access-admin-page.html/.ts`, `access-admin-chat.models.ts` y `access-admin-chat.service.ts`. Las otras modificaciones bajo `MarVirtualWeb` son archivos de specs de pruebas. No cambió SCSS/CSS compartido en el diff. Las modificaciones visibles pertinentes son el botón accesible para dar de alta Roles y los conteos del catálogo que ahora se cargan dinámicamente; el wiring agrega los flujos Role/User a la página compartida.
- **Referencias consultadas:** la banda de entidades desktop tiene una referencia PO aprobada exacta en [SPEC009 T001](../009-alta-aplicacion-guiada/evidence/T001-approved-entity-applications-20261209.png); también consulté el layout base de SPEC008 [desktop](../008-alta-compania-guiada/evidence/T018-DEV-local-20261208/desktop-angular-1440x900.png) y [móvil](../008-alta-compania-guiada/evidence/T018-DEV-local-20261208/mobile-angular-390x844.png), más la decisión de reutilizar Pantallas/Roles sin rediseño en `../../specs/011-alta-rol-guiada/design-references.md`. No existe captura aprobada exacta de la banda de entidades en móvil; la imagen móvil SPEC008 corresponde a una captura guiada y no se usa como baseline para esa banda.

| Comprobación | Resultado observado | Evidencia / límite |
|---|---|---|
| Panel de entidades en escritorio 1440×900 | 6 tarjetas visibles y sin overflow horizontal de página. Se observaron conteos actuales: 15 Aplicaciones, 32 Pantallas activas, 28 Roles, 72 Usuarios y 97 Dispositivos. El botón «Dar de alta un rol» está presente. | `T027-relationships-desktop-1440x900.png`; recibo `T027-shared-ui-result.json`. Captura solo del panel; sin datos personales. |
| Cotejo exacto de la banda de entidades desktop | `PASS_FOCAL`: la geometría de tarjetas, conectores, chip de relación, bordes, tipografía y espaciado coincide visualmente con la referencia PO de SPEC009 T001. Las diferencias observables son contenido/conteos dinámicos y la acción de alta de Rol; no apareció un cambio de estilo no previsto. | Referencia SPEC009 T001 + captura T027 desktop. | Comparación visual focal, no medición pixel a pixel ni aprobación global. |
| Panel de entidades en móvil 390×844 | El contenedor de tarjetas usa scroll horizontal (`332px` visible frente a `1166px` de contenido); no desborda horizontalmente la página. Al navegar con teclado hasta el botón Role, el foco lo desplazó y dejó el control visible (`scrollLeft=459`). | `T027-relationships-mobile-390x844.png`; recibo JSON. La captura muestra el inicio del contenedor antes del desplazamiento por foco; métrica posterior acredita el foco/desplazamiento, no se guardó segunda captura enfocada. |
| Teclado y foco | En ambos viewports la secuencia Tab alcanza el botón «Dar de alta un rol» con `:focus-visible=true`; el siguiente Tab llega al input «Buscar conversación». | Recibo JSON; no se activó el botón ni se inició un flujo. El indicador de foco usa el outline nativo observado (`auto`, 1px). |
| Composer y scroll del chat | El composer está visible dentro del viewport en ambos tamaños. El chat vacío tiene `scrollTop=0` y `scrollHeight=clientHeight`; no hay overflow horizontal de página. | Recibo JSON. No se agregó texto ni se abrió una conversación, así que el auto-scroll tras un mensaje nuevo y los mensajes de error/review no se verificaron. |
| Regresión funcional de flujos Compañías/Aplicaciones/Pantallas/Roles | `NOT_RUN` dentro de este bloque visual: iniciarlos implicaría Open/captura y una operación de negocio, expresamente fuera de esta asignación. | Se comprobó únicamente la composición compartida inicial, tarjetas y tabulación; no se afirma regresión PASS de los recorridos. |

**Dictamen T027:** `PARTIAL`. PASS focal para render inicial del componente compartido, presencia/nombre accesible del nuevo botón Role, conteos dinámicos y navegación por teclado en desktop/móvil. Quedan sin verificar las variantes activas de captura/review/error, los recorridos de regresión y el auto-scroll del chat después de añadir un turno; no se invocaron operaciones de negocio para forzarlas.

**Evidencia T027 y hashes SHA-256:** recibo `evidence/qa/T027-shared-ui-result.json` `507352E30A46231B0615434B78105D9D0D5181B9C3A2DF4C369C880655221385`; desktop `T027-relationships-desktop-1440x900.png` `30C8498C779DFD55C6773EC96E1F059737DE150CFCE9B4CECF6E00A6D6C6FEA0`; móvil `T027-relationships-mobile-390x844.png` `ECBF4472F7EA8B1AB58FDD7A278B42822BAC95632C477C45C7E98B174DCB078C`; script `T027-shared-ui-visual.mjs` `8CBEB8AE18B57B96D28F89D3BB35938CFEF8F4480E7F1554D76FE17416F6A910`.

## T026 / TP-012-13 — contraseña y Cancel antes de Guardar

- **Dictamen:** `NOT_RUN`. No se abrió operación, no se capturó contraseña y no se intentó Cancel.
- **Preparación observada:** preflight oficial formulario HTTP 200 visible; `node --check` del guard `T026-password-cancel-once.mjs` pasó. No se ejecutó el guard.
- **Motivo:** el callback asigna `PARTIAL` ante error, pero el camino exterior sobrescribe incondicionalmente el estado a `PASS_FOCAL_QA` tras retornar de `runLocalQaCase`; por ello podría falsear el dictamen. Además, el `finally` exterior registra `operationStatus=NOT_QUERIED` y no garantiza recuperación/cancelación si el flujo falla tras Open pero antes del Cancel. Se detuvo antes de cualquier Open para evitar fuga de operación y evidencia incorrecta.
- **Límite:** esto no verifica en runtime el enmascarado de contraseña, su ausencia del transcript/requests ni el estado terminal de Cancel.
- **Evidencia:** `evidence/qa/T026-password-cancel-once-static-result.json`. El script existente se conserva sin cambios y no se ejecutó.

### Resultado final de TP-012-13 tras corregir la guarda

- **Ejecución:** 2026-12-13, America/Mexico_City; runner QA oficial, sesión propia A-CHAT (login HTTP 200), preflight `FORM_HTTP=200 FORM_VISIBLE=true`. La guarda pasó `node --check` y aserciones locales antes de abrir el flujo.
- **Recorrido:** una sola operación sintética llegó a Review. El input de contraseña fue `type=password`; tras captura quedó vacío y el secreto no apareció en transcript visible, DOM text/markup ni requests. No hubo requests a Chat ni a Confirm (`confirmAttempts=0`). Se hizo un solo click Cancel.
- **Resultado:** Cancel HTTP 200 `CANCELLED`; la solicitud y respuesta coincidieron con la correlación completa del Open; contraseña borrada del estado cliente y panel cerrado. Estado de operación reportado `CANCELLED`; sesión QA cerrada. No se hizo SQL: el dictamen se limita al recibo terminal del servidor y a cero intentos Confirm, sin afirmar un postcheck independiente de filas.
- **Dictamen focal final:** `PASS_FOCAL_QA` para enmascarado, no exposición en cliente/red, ausencia de Confirm y cancelación terminal correlacionada. Sin QA global.
- **Nota de historial:** el recibo estático anterior `NOT_RUN` documenta que no se ejecutó la primera versión insegura del guard; esta ejecución única posterior utilizó el guard corregido y es el resultado final del subcaso.

**Evidencia y hashes SHA-256:** recibo `evidence/qa/T026-password-cancel-once-result.json` (sin secreto, datos personales ni GUID de correlación); verificación previa `evidence/qa/T026-password-cancel-guard-check.json`; guard `evidence/qa/T026-password-cancel-once.mjs`.

### T026 / TP-012-06 — preparación QA detenida en Review

- **Ejecución:** 2026-12-13, America/Mexico_City; preflight oficial formulario HTTP 200 visible; sesión QA propia A-CHAT, login HTTP 200.
- **Estado:** `READY_AT_REVIEW`. Se usó una sola cuenta sintética `.invalid` y el Role/Screen sintético del fixture de Developer. Open y capturas respondieron HTTP 200; el snapshot en Review estaba `PENDING` y coincidía con la operación abierta.
- **Pausa requerida:** se detuvo antes de Confirm, sin enviar Confirm ni Cancel. La operación queda pendiente para que Coordinator inactive exactamente la Screen sintética y entregue la señal para continuar el rechazo/Cancel focal. No se abrió otra operación y no se ejecutó SQL.
- **Correlación:** la terna completa está únicamente en `evidence/qa/restricted/T026-screen-retirement-review-correlation.json`; no se copia a este reporte ni al chat.
- **Dictamen:** todavía no es PASS; se verificó solamente la preparación independiente hasta Review. Falta la mutación exacta por Coordinator y luego el rechazo de Confirm, cancelación correlacionada y cleanup/postcheck de la fixture.
- **Evidencia:** recibo restringido `evidence/qa/restricted/T026-screen-retirement-review-correlation.json`, SHA-256 `3A5B9A90845ED6498AC08990D5294921635036DA33CCDD14FE46AC6607C1E089`.

### Resultado final T026 / TP-012-06 — Screen inactiva entre Review y Guardar

- **Reanudación:** se consultó Status únicamente para la operación originalmente pausada. Status HTTP 200 confirmó `PENDING/REVIEW` y la misma correlación. La primera rehidratación alcanzó Review pero terminó antes de enviar Confirm; su recibo no registra solicitudes Confirm ni Cancel. No se abrió otra operación.
- **Ejecución final:** una sola llamada Confirm por `UserRegistrationApiService`/Angular HttpClient devolvió HTTP 404 `ROLE_NOT_ELIGIBLE`. La solicitud coincidió con la correlación original. Se hizo una sola llamada Cancel exacta: HTTP 200 `CANCELLED`; request y respuesta coinciden con la misma operación. Resultado terminal comprobado por la respuesta de Cancel; no hizo falta una segunda consulta Status.
- **Resultado de acceso:** no hubo respuesta COMMITTED ni Confirm repetido; el rechazo precede a la concesión. El postcheck de Developer previo al Confirm mostró cero `UserRoles`; Tester no ejecutó SQL ni afirma un postcheck SQL posterior.
- **Dictamen:** `PASS_FOCAL_QA` para revalidar y rechazar el Role cuando su única Screen activa se inactiva después de Review, y cancelar la operación exacta. La fixture Role/Screen aún requiere cleanup exacto por Developer.
- **Evidencia restringida:** `evidence/qa/restricted/T026-screen-retirement-review-correlation.json` conserva la terna completa; no se copia a este reporte ni al chat. Recibo SHA-256 `F359180561B5571321D1C92814778222BAA0A583E9C5AEEFCF494F8EC6E5BC6A`.

### T027 — auto-scroll focal tras una consulta de catálogo

- **Ejecución:** 2026-12-13, America/Mexico_City; preflight oficial formulario HTTP 200 visible; sesión propia A-CHAT, login HTTP 200. Se envió una sola consulta de solo lectura, `dame los roles`; respuesta HTTP 200 con 28 elementos. No hubo Open ni Confirm.
- **Desktop 1440×900:** después de renderizar la respuesta, `scrollTop=391/maxScroll=391`, `bottomGap=0`; el final de la respuesta quedó visible y el composer permaneció dentro del viewport.
- **Móvil 390×844:** al redimensionar el mismo resultado, `scrollTop=1064/maxScroll=2075`, `bottomGap=1011`; el final de la respuesta quedó fuera de la vista. El composer permaneció visible.
- **Dictamen focal:** `PARTIAL`; auto-scroll focal PASS en desktop y FAIL observado al reflow móvil después de que la respuesta ya se había renderizado. Como solo se autorizó una consulta, no se repitió en viewport móvil; este resultado no aísla si el auto-scroll falla al recibir originalmente la respuesta con viewport móvil.
- **Evidencia saneada:** `evidence/qa/T027-autoscroll-result.json`, capturas `evidence/qa/T027-autoscroll-desktop.png` y `evidence/qa/T027-autoscroll-mobile.png`. La respuesta es contenido de catálogo; no se guardó texto completo en el recibo.

### T027 — retest focal de auto-scroll tras corrección Developer

- **Ejecución:** 2026-12-13, America/Mexico_City; preflight oficial formulario HTTP 200 visible, sesión A-CHAT propia y login HTTP 200. Se fijó viewport móvil 390×844 antes de una única consulta read-only `dame los roles`; HTTP 200, 28 elementos. Open=0 y Confirm=0.
- **Móvil inicial tras respuesta:** `bottomGap=0`, `atBottom=true`, cola del último turno visible y composer visible.
- **Escritorio 1440×900 sobre el mismo resultado:** `bottomGap=0`, `atBottom=true`, cola del último turno visible y composer visible.
- **Vuelta a móvil 390×844 sin otra consulta:** `bottomGap=0`, `atBottom=true`, cola del último turno visible y composer visible.
- **Dictamen del retest:** `PASS_FOCAL_QA` para auto-scroll al recibir una respuesta larga en móvil y al reflow móvil↔escritorio. Este resultado focal no eleva el T027 completo ni QA L3 global a PASS; conserva los demás límites del reporte.
- **Evidencia saneada:** `evidence/qa/T027-autoscroll-retest-result.json`; capturas `T027-autoscroll-retest-mobile-initial.png`, `T027-autoscroll-retest-desktop.png`, `T027-autoscroll-retest-mobile-return.png`. No se guardó el texto completo de la respuesta.

### T026 / TP-012-02 y TP-012-09 — intento QA con fixture sintético existente

- **Ejecución:** 2026-12-14, America/Mexico_City. Preflight oficial del formulario, preflight SQL DEV y autenticación A-CHAT reportados `PASS`. Se inició una única ejecución propia con el fixture sintético existente HINEBA/HINADMIN entregado por Development; no se creó una cuenta nueva ni se capturó contraseña.
- **Resultado:** `PARTIAL/BLOCKED_UNCERTAIN`. El proceso terminó con `EEXIST` al guardar el recibo final porque la corrida había escrito previamente un recibo preliminar con el mismo nombre y el guard final usó creación exclusiva. El recibo conservado refleja solo baseline previo a UI (`1` cuenta, `1` membresía, `HINADMIN=1`, `HINVENTAS=0`) y no contiene etapas, correlación, resultado de Confirm ni resultado de replay. Por ello commit y replay quedan `UNKNOWN`; no se afirma que no hubiera escritura ni que el fixture esté limpio.
- **Recuperación:** no se repitieron Open, Confirm, replay o cleanup. Un intento de recuperación SQL de solo lectura fue rechazado por auto-review; razón saneada: “la lectura SQL está autorizada, pero el contexto incluye `cancel` y puede mutar/cerrar operaciones; no eludir el rechazo mediante workaround o vía indirecta”. No se emitió consulta SQL de recuperación.
- **Dictamen:** no PASS para TP-012-02/09. Se necesita conciliar el estado exacto de la operación y fixture antes de cualquier otra acción; hasta entonces conservar el estado sin cleanup ni reintento.
- **Evidencia conservada:** `evidence/qa/restricted/T026-existing-reuse-replay-qa.json` (recibo preliminar; no acredita resultado). El harness `evidence/qa/T026-existing-reuse-replay-qa.mjs` conserva el defecto de escritura que causó `EEXIST`; no volver a ejecutarlo sin corregir y revisar la guarda.

### T026 / TP-012-03 — intento focal de validación de email y Cancel

- **Ejecución:** 2026-12-14, America/Mexico_City. Nueva operación sintética independiente, preflight/formulario HTTP 200 y A-CHAT autenticado HTTP 200. No se tocó la operación ni fixture inciertos de TP-012-02/09.
- **Captura:** se envió una sola cadena sintética de longitud superior a 256 como correo. El runner agotó 15 segundos esperando el texto «Escribe un correo válido de hasta 256 caracteres.»; no conservó el texto alternativo que pudo mostrarse ni una respuesta HTTP de `/capture`. No se envió el segundo caso malformado.
- **Recuperación exacta:** Status del mismo OperationId devolvió `PENDING/EMAIL`; la terna coincidió. Se ejecutó un solo Cancel mediante `UserRegistrationApiService`; su snapshot final fue `CANCELLED` y coincidió con la misma terna. El listener del runner no consolidó los códigos HTTP de Status/Cancel; por ello se registra el estado terminal observado, sin afirmar el HTTP exacto. No se hizo Confirm, SQL, cleanup ni una segunda captura.
- **Dictamen:** `PARTIAL`; el subcaso de longitud/formato no acredita validación visible ni HTTP de rechazo, y el caso malformado sigue sin ejecutar. La operación de prueba nueva quedó terminal `CANCELLED` según snapshot correlacionado.
- **Evidencia restringida:** `evidence/qa/restricted/T026-email-validation-cancel-20261214.json` (correlación y etapa antes de recuperación) y `evidence/qa/restricted/T026-email-cancel-recovery-20261214.json` (Status/Cancel final). Scripts Tester: `evidence/qa/T026-email-validation-cancel-20261214.mjs` y `evidence/qa/T026-email-cancel-recovery-20261214.mjs`.

### T026 / TP-012-03 — retest focal de longitud y formato

- **Ejecución:** 2026-12-14, America/Mexico_City. Operación sintética nueva; formulario HTTP 200, A-CHAT autenticado HTTP 200. Un solo Open, sin Confirm ni SQL.
- **Email de más de 256 caracteres:** `El correo admite hasta 256 caracteres.` visible; `captureRequests=0`; el snapshot conservó `PENDING/EMAIL` y la misma operación. Resultado observado: validación Angular local, sin HTTP.
- **Formato malformado:** `Escribe un correo válido de hasta 256 caracteres.` visible y el snapshot permaneció `PENDING/EMAIL` en la misma operación. El contador del listener marcó `captureRequests=0`, pero una revisión estática detectó que normalizaba `request.url().pathname` a minúsculas y comparaba con `${api}/capture` conservando `RAG-MarVirtual` en mayúsculas; ese contador es inválido. El código de captura sí pasa un Email no vacío y de hasta 256 caracteres a `UserRegistrationFlow.capture`/`UserRegistrationApiService.capture` (POST `/capture`); el mensaje visible coincide con el mapeo seguro de HTTP 400 en `user-registration-error-message.ts`. La respuesta HTTP numérica no quedó registrada, así que no se inventa.
- **Cancel:** se hizo un único click después de ambas validaciones. Status posterior, consultado por `UserRegistrationApiService` solo para la misma terna exacta, devolvió `CANCELLED` con `OperationId`, `ConversationId` y `ViewId` coincidentes. La instrumentación tampoco capturó el HTTP numérico por el mismo defecto de casing; no se repitieron Cancel ni captura.
- **Dictamen:** `PARTIAL`. Quedó comprobada la validación Angular de >256 caracteres y observada la respuesta segura compatible con rechazo HTTP 400 para formato malformado, aunque no quedó el status HTTP directo. Status verificó la terminalidad `CANCELLED` correlacionada. No atribuir PASS al caso completo.
- **Evidencia restringida:** `evidence/qa/restricted/T026-email-validation-retest-20261214.json`, SHA-256 `B778337A539A788CCE768A36AA653420D5F79A6C663745FC1E58597BB5A9CA68`; Status `evidence/qa/restricted/T026-email-validation-status-20261214.json`, SHA-256 `6D121C8F1B879027274FDBE70DF5922AA6FA91D40581D58B2C721DD324380DC8`. Ambos receipts preservan la correlación; no repetir la prueba.

### T026 / TP-012-03 — retest runtime focal de email malformado

- **Ejecución:** 2026-12-14, America/Mexico_City; sesión A-CHAT, login HTTP 200. Una operación sintética nueva y una captura de correo malformado; no se repitió >256. No hubo Confirm ni SQL.
- **Open:** HTTP 200, `PENDING/EMAIL`; correlación completa del Open conservada en el recibo restringido.
- **Capture:** un POST `/capture`, HTTP 400 `INVALID_EMAIL`; mensaje visible y de API `Escribe un correo válido de hasta 256 caracteres.`. El snapshot permaneció en `PENDING/EMAIL`, con la misma terna.
- **Cancel:** un solo POST exacto, HTTP 200 `CANCELLED`; respuesta coincide con la misma terna. Operación terminal verificada.
- **Dictamen focal:** `PASS_FOCAL_QA` para el rechazo runtime de Email malformado, permanencia en Email y Cancel exacto. No extiende TP-012-03 a límites >256, UserName >100 ni conflictos; tampoco eleva QA L3 global.
- **Evidencia restringida:** `evidence/qa/restricted/T026-email-malformed-runtime-20261214.json`, SHA-256 `C4774ECCB1773E534E511A752C38C7A4F241038CAB588AF8C3E02C1362D87D5C`. Este resultado posterior confirma el camino HTTP que el observer anterior no capturó; el receipt anterior se conserva como historial del defecto del matcher.

### T026 / TP-012-04 — selector estructurado de Application y Role

- **Primer intento:** `PARTIAL`; Open y email sintético respondieron HTTP 200; selector de Applications HTTP 200 con dos resultados y botón visible `HINEBA (HINEBA)`. El harness rechazó el resultado porque aplicaba una regex RFC-4122 más estricta que el modelo SQL `uniqueidentifier`. La operación se canceló una vez con HTTP 200 `CANCELLED` y correlación exacta; no se seleccionó Application ni Role. Recibo restringido `evidence/qa/restricted/T026-structured-selector-20261214.json`, SHA-256 `844AF4C7161EA9F95720623F7684B7F045F1055F33AAC5AF93BFD8544338440E`.
- **Retest:** se corrigió solamente el matcher de evidencia a la forma general 8-4-4-4-12 que acepta el modelo. Sesión propia A-CHAT, formulario/login HTTP 200. Open HTTP 200 `PENDING/EMAIL`; captura de email sintético HTTP 200 avanzó a `APPLICATION` en la misma operación. La búsqueda estructurada respondió HTTP 200 con dos resultados; `HINEBA` visible se seleccionó por su `applicationId` y el servidor confirmó la misma Application, HTTP 200, paso `ROLE`. El endpoint roles devolvió HTTP 200 y tres Roles elegibles; se eligió el resultado estructurado `HINVENTAS` (un Screen activo). Capture de Role HTTP 200 confirmó `RoleId` y ApplicationId; paso siguiente `NAME`. El contador POST al chat general fue cero; el selector tuvo una solicitud.
- **Cancel:** un único Cancel exacto respondió HTTP 200 `CANCELLED`, con la terna idéntica. No hubo Confirm ni SQL; ninguna cuenta o asignación fue creada.
- **Dictamen focal:** `PASS_FOCAL_QA` para búsqueda/selección estructurada de una Application activa y un Role elegible y la separación del buscador general; el primer intento queda como historial del defecto del matcher, resuelto en el retest. No es QA global.
- **Evidencia retest restringida:** `evidence/qa/restricted/T026-structured-selector-retest-20261214.json`, SHA-256 `EDD3749C3E9686C8AAC972589A736A7003E0D2937ECD72463606C5FB518DAF2A`. Script tester `evidence/qa/T026-structured-selector-retest-20261214.mjs`.

### T026 / TP-012-03 — UserName derivado mayor de 100 caracteres

- **Ejecución:** 2026-12-14, America/Mexico_City. Sesión QA propia A-CHAT autenticada HTTP 200; formulario HTTP 200. Se usó una dirección sintética válida: parte local de 64 caracteres, etiquetas DNS de 40/7/7, longitud total 121 (<=256 y >100). La dirección no se conserva en el reporte ni recibo.
- **Open/Capture:** Open HTTP 200, estado `PENDING/EMAIL`. Una captura HTTP 400 `USERNAME_TOO_LONG`; respuesta segura: `El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.`. La operación correlacionó y permaneció en `EMAIL`. El extractor no encontró un mensaje visible en DOM (`visibleMessage=null`), por lo que no se afirma que ese texto se haya mostrado en la interfaz.
- **Cancel:** un solo Cancel para la misma operación, HTTP 200 `CANCELLED`, correlación coincidente. No hubo Confirm, SQL ni creación de cuenta.
- **Dictamen:** `PARTIAL`: rechazo API, texto de respuesta, permanencia en Email y terminalidad Cancel quedaron observados; falta verificar el texto visible del error. No se repetirá el caso en esta asignación.
- **Preparación:** la primera invocación abortó antes de Open al detectar que el generador de UUID solo producía 32 caracteres hexadecimales y no alcanzaba la longitud local esperada. Se corrigió el generador propio antes de abrir una operación; la forma final pasó validación local. No se escribió recibo ni se abrió operación en ese intento inicial.
- **Evidencia restringida:** `evidence/qa/restricted/T026-username-over100-20261214.json`, SHA-256 `D01F70C94FB173365EB3CE3C3D8182F0A3BF2EDA324FD5C041CA25A6A20288CF`. Script Tester `evidence/qa/T026-username-over100-20261214.mjs`.

### T026 / TP-012-03 — retest de mensaje visible para UserName>100

- **Ejecución:** 2026-12-14, America/Mexico_City. Se revisaron artefactos previos: no incluían DOM ni captura utilizable. Se corrigió el extractor para leer el último elemento visible `[role=status]` y se ejecutó una sola operación nueva; forma sintética igual de límites (parte local 64, correo total 121, dominio DNS válido, <=256 y >100).
- **Resultado runtime:** login/formulario HTTP 200; Open HTTP 200 `PENDING/EMAIL`; Capture HTTP 400 `USERNAME_TOO_LONG` y texto de respuesta API correcto: `El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.`. La interfaz mostró `Escribe un correo válido de hasta 256 caracteres.` —mensaje visible incorrecto para este error de límite de `UserName`— aunque el estado permaneció en `EMAIL`. Cancel exacto HTTP 200 `CANCELLED`, correlación coincidente. Sin Confirm, SQL ni creación de cuenta.
- **Corrección del dictamen del recibo:** el extractor capturó el texto real, pero la versión ejecutada del guard marcó `PASS_FOCAL_QA` con cualquier mensaje no nulo. Esto fue un falso PASS del guard, no de producto. El guard local se corrigió después para requerir igualdad exacta con el mensaje esperado; no se repitió la operación. El dictamen de Tester para este subcaso es `FAIL_FOCAL_QA` por mensaje UI incorrecto; API y Cancel sí pasaron.
- **Evidencia restringida:** `evidence/qa/restricted/T026-username-over100-dom-retest-20261214.json`, SHA-256 `25082C5104489376749B2257B0D28694108245FBC93139865296851913DE7906`. Script del retest `evidence/qa/T026-username-over100-dom-retest-20261214.mjs` (guard actualizado tras la ejecución; no se volvió a ejecutar).

### T026 / TP-012-03 — retest focal tras corrección de mensaje USERNAME_TOO_LONG

- **Ejecución:** 2026-12-14, America/Mexico_City; nueva operación sintética, A-CHAT autenticado HTTP 200, formulario HTTP 200. Correo sintético estándar: parte local 64 caracteres, dominio válido con etiquetas 40/7/7 y longitud total 121 (<=256 y >100); no se conserva su valor.
- **Resultado:** Open HTTP 200 `PENDING/EMAIL`. Capture HTTP 400 `USERNAME_TOO_LONG`; tanto la respuesta de API como el texto visible exacto fueron `El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.`. El estado permaneció en `EMAIL` y la correlación coincidió.
- **Cancel:** un solo Cancel correlacionado, HTTP 200 `CANCELLED`. Sin Confirm, SQL ni creación de cuenta.
- **Dictamen:** `PASS_FOCAL_QA` para validación de UserName>100, mensaje específico en UI, conservación del paso y Cancel exacto. Este retest resuelve el fallo focal anterior de mensaje visible; no eleva TP-012-03 completo ni QA L3 global a PASS.
- **Evidencia restringida:** `evidence/qa/restricted/T026-username-over100-fix-retest-20261214.json`, SHA-256 `DDAAA637B91382DAF2B608F51473BDD8436AD4345703C772F5FC157D46A857AA`. Script Tester `evidence/qa/T026-username-over100-fix-retest-20261214.mjs`.

### T026 / TP-012-07 — Cancel después de seleccionar Application

- **Ejecución:** 2026-12-14, America/Mexico_City. Sesión QA propia A-CHAT autenticada HTTP 200; formulario HTTP 200. Una operación temporal con correo sintético `.invalid`; no hubo Confirm ni SQL.
- **Flujo:** Open HTTP 200 `PENDING/EMAIL`; capture de correo HTTP 200 avanzó a `APPLICATION`; búsqueda estructurada HTTP 200 devolvió dos opciones, se seleccionó `HINEBA (HINEBA)` mediante el resultado del selector. Capture de Application HTTP 200 confirmó el ApplicationId seleccionado, correlación coincidente y paso `ROLE`; el endpoint de roles respondió HTTP 200 con tres opciones elegibles. No se seleccionó rol.
- **Cancel:** un único Cancel después de la selección de Application, HTTP 200 `CANCELLED`, con correlación exacta. Ninguna cuenta, membresía o rol fue creado.
- **Dictamen focal:** `PASS_FOCAL_QA` para Cancel después de seleccionar Application. No sustituye TP-012-07 completo ni QA L3 global.
- **Evidencia restringida:** `evidence/qa/restricted/T026-cancel-after-application-20261214.json`, SHA-256 `CB84763D57C72108ED65F7FB5A3C324D31610E908B8E89F93D03344EB7A1E126`. Script Tester `evidence/qa/T026-cancel-after-application-20261214.mjs`.

### T026 / TP-012-02 y TP-012-09 — reutilización de cuenta, replay y conflicto UserName

- **Preparación:** se usó solo la fixture sintética nueva con journal Developer `T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl`, estado `PASS_EXACT`: Email A existente en HINEBA con Role previo HINADMIN; Email B corresponde al UserName distinto. Las claves completas permanecen restringidas; no se usó la fixture antigua ni una cuenta real.
- **Reutilización:** login A-CHAT HTTP 200. Email A fue reconocido como existente (capture HTTP 200); se seleccionaron HINEBA y HINVENTAS (con una Screen activa). Review mostró `cuenta existente; se reutilizará`, indicó conservar datos y roles previos, omitió Nombre/Teléfono/Contraseña y presentó una Screen concedida. Confirm único HTTP 200 `COMMITTED`, `password=null` y el ResultUserId coincidió con el UserId de fixture. Status HTTP 200 `COMMITTED` devolvió el mismo usuario.
- **Replay idempotente:** se llamó una vez más a Confirm mediante `UserRegistrationApiService` con el snapshot original, mismo OperationId y cuerpo byte-equivalente; HTTP 200 `COMMITTED`, el mismo ResultUserId. Status posterior devolvió `COMMITTED` para la misma operación y el mismo usuario. No se hizo POST ciego.
- **Conflicto de UserName:** operación nueva con Email B sintético válido; capture fue rechazada HTTP 409 `USERNAME_CONFLICT`. API y UI mostraron `El correo ya está asociado a otro nombre de usuario; corrígelo o cancela.` y el paso siguió en `EMAIL`. No se emitió Confirm para Email B; Cancel exacto respondió HTTP 200 `CANCELLED` para la misma correlación.
- **Dictamen focal:** `PASS_FOCAL_QA` para el recorrido observable de cuenta existente, confirmación/replay idempotentes y rechazo/cancel del conflicto UserName. No se ejecutó SQL Tester; el postcheck exacto de perfil, membresía única y conservación HINADMIN queda a cargo del guard de cleanup Developer antes de eliminar la nueva fixture. No limpiar desde Tester ni tocar la fixture antigua; esto no eleva QA L3 global.
- **Evidencia restringida:** `evidence/qa/restricted/T026-existing-reuse-conflict-20261214.json`, SHA-256 `FB21F990FC769795B81FEDEB1E74D752D7F12B205EAB09A1D5982C2F4F0FC493`. Script Tester `evidence/qa/T026-existing-reuse-conflict-20261214.mjs`.

### T027 / TP-012-12 — foco y composer en captura móvil

- **Alcance ejecutado:** un solo Open temporal de alta guiada, sin capturar correo/datos; un Cancel exacto correlacionado. No hubo consulta general `/chat`, captura, Confirm, SQL ni creación de cuenta. Se reutilizaron los dictámenes previos del error `USERNAME_TOO_LONG` y del auto-scroll post-fix, sin repetirlos.
- **Componentes compartidos observados en el diff:** `entity-relationships.component.ts/.html` (panel/conteos dinámicos y acción de Roles); `access-admin-page.ts/.html` (captura guiada, panel/chat, foco y scroll); `access-admin-chat.service.ts` y `access-admin-chat.models.ts`; modelos/servicios nuevos de usuario (`user-registration.models.ts`, `user-registration-api.service.ts`, `user-registration-flow.ts`, `user-registration-error-message.ts`). No se modificó código en esta comprobación.
- **Escritorio 1440×900:** Open HTTP 200 `PENDING/EMAIL`; el prompt del último turno quedó visible, `bottomGap=0`, el composer/input permanecieron dentro del viewport y el input tuvo foco visible. Navegación real con Tab alcanzó `Cancelar` en el octavo tab, con `:focus-visible=true`, y luego Composer enfocado visiblemente; no se activaron controles.
- **Móvil 390×844:** después del reflow, el chat tuvo `bottomGap=0` dentro de su contenedor y el prompt permaneció dentro del chat. Sin embargo, el panel de captura apilado empujó toda la sección del chat hacia abajo: composer top=1237 y bottom=1300, fuera del viewport; input enfocado también fuera. La captura confirma el panel alto y el composer no visible sin scroll de página. No se hizo otro Open para explorar variantes.
- **Cancel:** un Cancel exacto después de la observación móvil, HTTP 200 `CANCELLED`, correlación coincidente.
- **Dictamen focal:** `FAIL_FOCAL_QA` para visibilidad móvil del composer/foco tras abrir captura; en escritorio el foco/teclado funciona y el scroll interno no tapa el prompt. Este hallazgo afecta la usabilidad móvil del flujo y requiere corrección Developer dentro del alcance. No invalida el retest previo de auto-scroll en el chat normal ni eleva el resto de T027/QA L3.
- **Evidencia y hashes SHA-256:** recibo restringido `evidence/qa/restricted/T027-keyboard-capture-scroll-20261214.json` `CB548EF48169E20487B2CE33BB92CB12BABDA8DC705C8CBD2CB77E8BB489A0DE`; captura desktop `T027-capture-keyboard-desktop-1440x900.png` `EEDD0F0A91001F56B010D33353EF71E424D999670B7492D90FADD012051F486A`; captura móvil `T027-capture-keyboard-mobile-390x844.png` `266B108B678895997C9A123C34C5B276A1269562A82D25DAA94B9A560AC98A5B`.

### T027 / TP-012-12 — retest de layout móvil tras corrección Developer

- **Cambio bajo prueba:** Developer acotó la captura guiada al viewport móvil en `access-admin-page.scss` (breakpoint 560px); `DEV_REPORT.md` SHA `3D8E4865EFB2E3860631F027AF2F153A07EADB24292F76A155837A94375131A3` registra 43/43 pruebas y build exit 0. Tester no modificó código.
- **Ejecución:** una operación temporal, iniciada directamente en 390×844. Open HTTP 200 `PENDING/EMAIL`; no se capturó correo/dato, no hubo `/chat`, Capture, Confirm ni SQL. La misma operación se reflowó a escritorio y se canceló una vez.
- **Móvil antes del fix:** composer top=1237, fuera del viewport 390×844; input enfocado también fuera. El contenedor Chat tenía bottomGap=0 y el turno dentro del contenedor, pero su panel quedaba debajo del panel de captura apilado. Se conserva como evidencia histórica de `FAIL_FOCAL_QA`.
- **Móvil después del fix:** composer top=780/bottom=843 y input top=793/bottom=831, ambos dentro del viewport; input enfocado con `:focus-visible=true`. Chat bottomGap=0 y el último prompt quedó dentro del viewport/chat (`bottom=740`, `chatBottom=780`). Cancel visible.
- **Teclado/foco:** navegación por Tab en móvil llegó a `Cancelar` en 8 tabs (`:focus-visible=true`) y luego al Composer (`:focus-visible=true`), sin activar ninguno. La operación permaneció en Email.
- **Escritorio 1440×900:** composer top=836/bottom=899 e input top=849/bottom=887, ambos dentro del viewport; prompt visible y foco del input visible. Un Cancel exacto respondió HTTP 200 `CANCELLED`, correlación coincidente.
- **Dictamen retest:** `PASS_FOCAL_QA`; resuelve el hallazgo de composer fuera del viewport para esta captura móvil y conserva el foco/scroll observado en ambos tamaños. No eleva todo TP-012-12 ni QA L3 global a PASS.
- **Evidencia y hashes SHA-256:** recibo restringido `evidence/qa/restricted/T027-keyboard-capture-scroll-retest-20261214.json` `740C774DCDE8F518B7F949CD74AF4CF58F023F7027A258616BD20070198D580F`; captura móvil `T027-capture-keyboard-retest-mobile-390x844.png` `28FECA874AD4656B6193ED91B2988D503A48410FE0C2475EE556F5F3DFB94DD2`; captura desktop `T027-capture-keyboard-retest-desktop-1440x900.png` `3FF8A83FC315BAE2E08F7BBACBAF2C7E31AF9ED61557E13C9598CADCF32C0BDB`.

### T026 / TP-012-07 — Cancel después de seleccionar Role

- **Ejecución:** 2026-12-14, America/Mexico_City; sesión QA propia A-CHAT autenticada HTTP 200 y formulario HTTP 200. Una operación temporal con correo sintético; sin Confirm ni SQL.
- **Recorrido:** Open HTTP 200 `PENDING/EMAIL`; captura de Email HTTP 200 avanzó a `APPLICATION`; selector estructurado HTTP 200 devolvió dos coincidencias y se seleccionó HINEBA; el servidor confirmó la misma Application y devolvió tres Roles elegibles; se seleccionó HINVENTAS mediante su opción estructurada, Capture HTTP 200 y el snapshot avanzó a `NAME`.
- **Cancel:** un único Cancel, HTTP 200 `CANCELLED`, coincidencia exacta de OperationId/ConversationId/ViewId. No se hizo Confirm, no se creó cuenta ni relación y no se envió consulta al `/chat` general.
- **Dictamen focal:** `PASS_FOCAL_QA` para cancelar después de la selección estructurada de Role. Junto con los recibos de Cancel tras Application y en Review, amplía cobertura de etapas; no eleva por sí solo TP-012-07 completo ni QA L3 global.
- **Evidencia restringida:** `evidence/qa/restricted/T026-cancel-at-role-20261214.json`, SHA-256 `9F6D989EA8A54837885D96B5724036483C11652EF459B7193D3521A0957278E4`. Script: `evidence/qa/T026-cancel-at-role-20261214.mjs`.

### T026 / TP-012-04 — selector Application sin coincidencias

- **Ejecución:** 2026-12-14, America/Mexico_City; A-CHAT autenticado HTTP 200, formulario HTTP 200. Operación temporal y consulta estructurada con término sintético único; no se usó el buscador general.
- **Resultado:** Open HTTP 200 `PENDING/EMAIL`; captura temporal de Email HTTP 200 avanzó a `APPLICATION`. El selector respondió HTTP 200 con cero elementos; la UI mostró `No hay aplicaciones activas coincidentes. Intenta otra búsqueda.`. Se observó una sola solicitud al selector y cero POST a `/chat`.
- **Cancel:** un solo Cancel HTTP 200 `CANCELLED`, correlación exacta. Sin Confirm ni SQL.
- **Dictamen focal:** `PASS_FOCAL_QA` para respuesta vacía del selector y copy visible; no cubre los casos de coincidencia ambigua ni denegación por alcance, ni eleva QA L3 global.
- **Evidencia restringida:** `evidence/qa/restricted/T026-app-selector-no-results-20261214.json`, SHA-256 `1ABB1585CF30A2FFFD4E158441CBC4D685A95A51382D9A35DC4E0224C9E8E5B2`. Script: `evidence/qa/T026-app-selector-no-results-20261214.mjs`.

### T026 / TP-012-04 — selector Application ambiguo

- **Ejecución:** 2026-12-14, America/Mexico_City; sesión A-CHAT autenticada HTTP 200 y formulario HTTP 200. Operación temporal; sin Confirm ni SQL.
- **Resultado:** tras avanzar a `APPLICATION`, la búsqueda estructurada `HINEBA` devolvió HTTP 200 y dos coincidencias. La UI pidió seleccionar por nombre y código; el snapshot siguió en `APPLICATION` y `targetApplicationId` permaneció vacío hasta una selección explícita. Una solicitud al selector, cero POST a `/chat`.
- **Cancel:** un solo Cancel HTTP 200 `CANCELLED`, correlación exacta. Sin alta ni relaciones.
- **Dictamen focal:** `PASS_FOCAL_QA` para no resolver automáticamente una coincidencia ambigua. No cubre filtrado de Applications fuera de alcance/inactivas ni eleva QA L3 global.
- **Evidencia restringida:** `evidence/qa/restricted/T026-app-selector-ambiguous-20261214.json`, SHA-256 `5CD281A69BEC88EDDDB0652D90F9FB14DB97D982B07D614C51F518FBD39C68D9`. Script: `evidence/qa/T026-app-selector-ambiguous-20261214.mjs`.
