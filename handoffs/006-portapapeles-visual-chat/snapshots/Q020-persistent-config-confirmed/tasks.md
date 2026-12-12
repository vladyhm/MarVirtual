# Tasks — SPEC 006 Portapapeles visual del chat

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** `IN_DEVELOPMENT`. Actualización de preparación local: 2026-12-02T18:30-06:00.  
**Autorización vigente:** `PO-006-DEV-001` aprueba SPEC/Plan/Tasks y actividades declaradas; `PO-006-DEV-002` queda limitada a T026 y su paquete histórico. PO-006-DEV-006 autoriza Preparar/Enviar T037 sólo con el tar SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28` a `mantarraya-dev` en `192.168.3.188`; runbook PASS registrado en `DEV_REPORT.md`. PO-006-SDD-004 aprueba implementación local T038–T040; el nuevo SHA requiere aprobación explícita para `Preparar`/`Enviar`. Sin autorización para producción, SQL, `.env.dev`/Azure, commit o push.

**Ajuste funcional:** `PO-006-UI-003` añade Q-005: caja/inserción temporal de `USER` correo + nombre parentético usa correo; respuesta original/ID/type intactos.

**Delta T035:** Q-006..Q-009 fue aprobado por `PO-006-SDD-003` y la aclaración PO posterior para implementar
en `MarVirtualWeb/` y la API fuente `D:\Proyectos\API_dev`. `Enviar` de un
paquete nuevo requiere autorización de ese SHA exacto; `PO-006-DEV-003` cubre
únicamente el tar T034 anterior.

### Avance Development al 2026-12-02T18:02-06:00

| Task | Estado | Evidencia / límite |
|---|---|---|
| T001 | PASS | Git, rama/HEAD y referencia Mac comparados; ver `DEV_REPORT.md`. |
| T002 | PARTIAL | Badge `badge bg-secondary` y layout cotejados con Figma; computed/capturas escritorio+móvil guardados. Arial fue el renderer efectivo en Edge aislado porque Google Fonts está bloqueado; Inter declarado pero el render tipográfico queda pendiente. |
| T003 | PASS técnico | Fixtures con seis tipos, reemplazo, homónimos, historial actual/legacy, perfiles admin/no-admin, errores inyectables y reset; recorrido verificado en All 17 checks sintéticos. Sin servicios/datos reales. |
| T004 | PASS técnico | Runner PowerShell/Python Preflight/Functional/All, Edge aislado, servidor loopback 127.0.0.1:4306, manifiesto y SHA-256 de assets, casos JSON/CSV, capturas/computed; Functional reutilizó por hash el candidato exacto y pasó 16/16. All pasó 17/17. |
| T005 | PARTIAL | Candidato Angular local sintético y Swagger DEV disponibles; sin consulta autenticada ni cuenta/canal/fixture QA autorizado acreditado, integración funcional API no verificada. Sin despliegue Angular. |
| T006 | PASS | 13 pruebas selectivas cubren seis tipos, ambas direcciones, homónimos, ID opaco/ámbito, ausencia de PK/InstallationId/campos secretos; 7 regresiones SPEC004 cubren autorización y errores. |
| T009 | PASS | Pruebas de serialización/reapertura JSON con metadata opcional y compatibilidad de historial legacy pasan; última corrida de la suite: 13/13; ver DEV_REPORT addendum DEV-006-008. |
| T010 | PASS | 13 pruebas de catálogo/compatibilidad (incluye legacy y autorizaciones), 43 regresiones SPEC005 de chat/Foundry, 7 SPEC004 y 5 de autenticación multiaplicación pasan con dobles locales; no SQL ni servicios externos. Ver DEV_REPORT addenda DEV-006-007/008. |
| T007–T008 | PASS | Contrato aditivo tipado y proyección por relación/identidad; suite API compila y pasa. |
| T012–T013, T016, T018, T021 | PASS | Lista seleccionable, seis posiciones/reemplazo, inserción, limpieza y badge existente; smoke Edge y reporte Development. |
| T014–T015 | PARTIAL | Unitarios Angular 13/13: estructura/tipo/ID/etiqueta inválidos, seis tipos y reemplazo aislado, rango/texto conservados, cursor inicial, draft obsoleto usa final, límite y cero envío. Casos formales de lista/historial, red completa y posiciones intermedias del navegador aún pendientes. |
| T017, T019–T020 (checks unitarios) | PARTIAL | Teclado Enter activa la selección sin envío; seleccionar no escribe en Storage ni inicia consulta; respuesta tardía tras destruir pantalla no restaura selección/mensajes. Falta la matriz browser/legacy/error completa y payload/API independiente. |
| T024 | PASS | Build Angular Development PASS; API/DTO compila mediante suite contract/regresiones local (13 catálogo, 43 SPEC005, 7 SPEC004, 5 Multiapp); Angular 13/13 y smoke aislado Development 9/9 PASS. Revisión de código y pruebas confirma que seleccionar no persiste ni agrega campos a `{question, conversationId}`. Sin SQL ni integración con API desplegada. |
| T025 | PASS | Staging/tar saneados validados; SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`; imagen candidata `rel-289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5`, digest en `Preparar` `sha256:e813a610721e7a821322566e2d0f919ce03f27891f6bd7dff0ddc3f4fac7134f`. Preparar informó API sin cambios. |
| T026 | PASS | PO-006-DEV-002; mismo tar/SHA. Runbook reportó despliegue validado por Swagger; `Estado` posterior respondió; RAG Swagger 200/v1 expone `selectionVersion`/`selectableContent`; rollback no requerido. Digest del build en `Enviar`: `sha256:debd4f8d5e6753658ff919dc978ca207d0b3e68a8546873f6cc512e78cc273db`. |
| T033 | PASS | PO-006-UI-003. Unitarios Angular 14/14 PASS y smoke sintético actualizado 10/10 PASS. La caja Usuarios y la inserción usan sólo el correo; la respuesta conserva el nombre parentético. Evidencia `DEV-006-angular-smoke-user-email-box-final.json`; ver DEV_REPORT DEV-006-016. |
| T034 | IN_QA (DEV desplegado; integración real pendiente) | BUG-006-001, reportado por PO: filtros estrictos para compañía HINEBA por COMPANY_APPLICATION/LEFT_TO_RIGHT, roles de pantalla ConsultaCatalogo por SCREEN_ROLE/RIGHT_TO_LEFT y catálogos de roles HINEBA/TURNNO por ROLE_DESCRIPTION con filtro de aplicación. Aclaración de homónimos USER con selectableContent, ID distinto por cuenta y etiqueta distinguible; seleccionar no envía otra consulta. Tests sintéticos de intent/proyección. Sin SQL ni cambios de permisos. Tar SHA-256 E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4 desplegado con PO-006-DEV-003; Swagger PASS. Retest independiente Preflight 3/3 y Functional 17/17 PASS; CT-006-26 PASS sólo preparación. CT-006-27 sigue BLOCKED por falta de identidad/canal y fixture QA autenticados; catálogo TURNNO real sin verificar. |
| T038 | Development local PASS; QA Tester pendiente | Listados genéricos de seis catálogos y regresiones de listados filtrados: API SPEC006 23/23, SPEC005 43/43, SPEC004 7/7; evidencia DEV-006-029. Tester requiere candidato nuevo activo. |
| T039 | Development local PASS; QA Tester pendiente | Usuarios por rol+aplicación, etiqueta `ROL-APLICACION`, negativo FARO_ADMIN/HINEBA; mismo paquete T038–T040. |
| T040 | Development local PASS; QA Tester pendiente | Roles de correo agrupados por aplicación y filtro explícito; mismo paquete T038–T040. || QA independiente | EN CURSO | Las ejecuciones de candidato anterior quedan como historial. T034 retestado independientemente en candidato exacto: Preflight 3/3 y Functional 17/17 PASS. CT-006-27 y los demás casos conservan su estado individual; no equivale a QA_PASSED. |
| T035 | IN_DEVELOPMENT — aclaración Q-009 por implementar y desplegar | Q-006..Q-009: quitar encabezado/estado vacío de ROLE; usar label/insertion `ROL-APLICACION` desde identidad/ámbito conservando el texto visible; filtrar usuario/aplicación exactos; y dejar el encabezado USER de ROLE_USER/RIGHT_TO_LEFT como texto no seleccionable, sin tocar la caja Users. La corrección se limita a esa relación; USER sigue seleccionable en sus respuestas propias. API sintética 15/15 + regresión SPEC005 43/43; Angular 14/14; harness/candidate anterior 19/19 y Tester Preflight 3/3. API T035 previo desplegada bajo tar SHA `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`; la nueva corrección requiere pruebas, candidato y autorización del SHA exacto de otro `Enviar`. CT-29 de catálogo real sigue sin identidad/canal/fixture QA. Sin SQL/SP/permisos. |
| T036 | Desarrollo y despliegue DEV verificados; Tester sintético PASS; integración real pendiente | Consultas HINEBA/usuarios y TURNNO/roles, normalización de correo y ROLE_USER agrupado pasan pruebas sintéticas independientes; TEST-006-012. API DEV activa bajo tar SHA `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B`; runbook/Swagger PASS, evidencia DEV-006-027. Catálogo real bloqueado por falta de identidad/canal/fixture QA; no QA_PASSED. |
| T037 | Development PASS; QA sintética PASS; integración real PARTIAL/BLOCKED | HINEBA lista/select USER mediante `APPLICATION_USER/RIGHT_TO_LEFT`; la consulta prefijada “El usuario <correo>, ¿qué roles tiene en la aplicación EL FARO?” resuelve sujeto exacto y `ELFARO`; el encabezado USER es seleccionable y coloca sólo el correo; ROLE sólo cambia Roles. API desplegada a DEV con SHA autorizado. Tester Preflight 3/3 y All 22/22 PASS en entorno sintético aislado. CT-29 catálogo integrado real continúa BLOCKED por falta de identidad/canal/fixture QA. No SQL/SP/permisos/visual change/producción. Ver DEV_REPORT T037 y TEST_REPORT TEST-006-013. |

## Bloques funcionales, aceptación y dependencias

| Bloque | Resultado / historias | Depende de / proveedor | Inicio verificable | Terminación / evidencia | Riesgo y mitigación |
|---|---|---|---|---|---|
| B-006-001 | Preparación de baseline, recursos, datos y runner | PO; referencias visuales; Development | Aprobación del paquete y de tareas preparatorias; raíz/destinos confirmados | T001–T005 documentan fuentes, fixtures/reset, comando y smoke del harness. Sin casos dependientes sin dueño. | Recurso/ambiente inexistente: conservar BLOCKED y no despachar consumidores. |
| B-006-002 | Contrato y proyección segura — US1/US3 | B-001; API compartida | Snapshot activo comparado, contratos/fixtures disponibles | Seis tipos/IDs opacos; serialización/reapertura compatibles; pruebas CT-006-21/22. | Fuga/ruptura de contrato: whitelist, fallback, regresiones HINEBA/Faro. |
| B-006-003 | Lista → selección → seis cajas — US1/US3 | B-001/B-002; recursos visuales exactos | Contrato/fixture aceptados y pieza aprobada/localizada | CT-006-01..07: máximo un elemento por tipo, lista intacta, cero consultas. | Clasificación por texto/homónimos: referencias tipadas y etiquetas API. |
| B-006-004 | Caja → inserción sin envío — US2 | B-003 | Composer y referencias disponibles | CT-006-08..14: texto conservado, posición/foco y cero envío. | Pérdida de texto/submit: inserción no destructiva y acciones no-submit. |
| B-006-005 | Selecciones temporales / chat preservado — US4 | B-003; baseline historial | Fixture legacy/nuevo y ruta de salida aislada preparados | CT-006-15..20/25: limpieza sólo de selecciones; historial/contexto conservados. | Persistencia accidental o efectos tardíos: estado de instancia, prueba storage/request/lifecycle. |
| B-006-006 | Pieza exacta y accesibilidad — US5 | B-001/B-003/B-004/B-005 | Badge Q-003 fijado; fuentes/acciones/foco y referencias preparados | CT-006-23/24, recortes y computed; cero diferencias no autorizadas. | Aproximación de Badge/fuentes: detener sólo elemento dependiente. |
| B-006-007 | Candidato y QA autónoma — US6 | B-002..006 | Preflight/smoke DEV, candidato/hash/URL y materiales preparados | Startup propio Tester antes de READY_FOR_QA; después casos obligatorios y reporte independiente. | Falso PASS por build/mock/sesión PO: separar capas, acuse y dictamen. |
| B-006-008 | Presentación/selección de roles acotada a aplicación — US1/US3 | B-006-002, B-006-003, T034; API/Angular y fixture QA | Analyze aprobado por PO; filas sintéticas por usuario/rol/app; candidatura API/UI; integración real requiere cuenta/canal y reset acreditados | Quitar frase vacía, seleccionar `ADMIN-TURNNO` en Roles sin request, y `vladyhm@gmail.com`+`REVANNCHA` no cruza aplicaciones. Tests sintéticos y retest independiente; API DEV sólo con destino/paquete aprobado. | Filtro omitido o usuario ambiguo: afirmar separación por aplicación y conservar identidad estructurada. |

Grafo: `B-001 → B-002 → B-003 → B-004`; `B-003 → B-005`;
`B-001/B-003/B-004/B-005 → B-006`; `B-002..006 → B-007`;
`B-002/B-003/T034 → B-008`. Sin ciclos.
Los bloques que no dependan de una pieza visual faltante pueden avanzar sólo
cuando exista su aprobación y preparación propia. Esta tabla no los promueve.

## Decisiones materiales

| ID | Bloque | Escenario | Regla / aceptación | Estado |
|---|---|---|---|---|
| D-006-01 | Todos | Temporalidad frente a solicitud inicial | Q-001 prevalece; sólo selección en memoria, historial/contexto sin cambio. CT-006-15..19. | RESUELTA |
| D-006-02 | B-002/003 | Tipo e identidad/homónimos | Contrato aditivo, UUID opaco, etiquetas servidor; no parsear texto. CT-006-03/06/21/22. | RESUELTA |
| D-006-03 | B-004 | Cursor/rango y tamaño | Insertar sin borrar; fallback final; máximo 2.000 sin truncar. CT-006-08..11. | RESUELTA |
| D-006-04 | B-003/004 | Consulta involuntaria | Selección no modifica borrador; caja sólo inserta; cero red/submit hasta envío explícito. CT-006-12..14. | RESUELTA |
| D-006-05 | B-006 | Variante solicitada | Q-003 posterior: «usa lo que esta en la plantilla»; Badge plano nativo `badge bg-secondary`, Cyan/Secondary #00D3C7 y reglas originales. Resuelve GAP-VIS-001 sin rediseñar cajas. | RESUELTA |
| D-006-06 | B-007 | Arranque propio antes de promoción | CT-006-26, comando/reset/candidato/evidencia Tester; no READY_FOR_QA sin acuse. | RESUELTA |
| D-006-07 | B-008 | Reutilización inequívoca de rol | La respuesta conserva su texto actual; la referencia/caja/inserción ROLE deriva etiqueta de rol y aplicación estructurados: `ROL-APLICACION`; ID/ámbito conservados, click ocupa sólo Roles. Sin visual nuevo. | RESUELTA por Q-007 |

## B-006-001 — Preparación, fase inicial

- [x] T001 Development revalida raíz, variables SPECIFY, Git/rama/HEAD y baseline de SPEC 005; antes del primer cambio API trae referencia Mac a carpeta aparte y compara sin sobrescribir `../API_dev/`. Registra fuentes en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md` tras aprobación; delimita destinos sin limpiar cambios previos ni usar QA pendiente como PASS.
- [ ] T002 Development prepara el Badge plano nativo `badge bg-secondary` de Q-003 y recursos exactos de acción/foco; usa Inter como familia tipográfica de plantilla según Q-004 y registra selector/stack/computed, limitaciones de carga Google y evidencia en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md`. Coordinator actualiza sólo `specs/006-portapapeles-visual-chat/visual-map.md` con evidencia/referencia. GAP-VIS-001 y decisión GAP-FONT-001 resueltas; la comparación formal y la carga/render reales siguen pendientes.
- [x] T003 Development prepara fixtures deterministas de seis tipos/homónimos/historial/errores y bootstrap `MarVirtualWeb/src/test-harness/spec006/main.ts` con dobles sólo de pruebas y reset por caso; separa configuración en `MarVirtualWeb/angular.json`. Prohíbe llamadas a Google/Foundry/SQL real o sesión del PO. Identidad sintética admin y no-admin exclusivamente del harness.
- [x] T004 Development implementa `specs/006-portapapeles-visual-chat/tests/Invoke-Spec006ClipboardSuite.ps1` y `tests/Serve-Spec006Harness.py`, modos Preflight/Functional/All y BrowserPath, URL 127.0.0.1:4306, perfil temporal limpio, manifiesto/hash de todos los assets, versión navegador, contadores, reset, reportes/capturas; sólo procesos propios y rutas temporales comprobadas. Sin paquete tecnológico nuevo.
- [ ] T005 Development hace smoke técnico del harness con candidato de preparación, fuentes/fixture/reset y referencias, y prepara la dependencia de acceso/candidato/datos sintéticos para integración DEV en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md`. Si faltan cuenta/canal o fixture existente autorizado, asigna proveedor/acción sin usar sesión del PO, inventar acceso ni ejecutar SQL fuera de alcance; consumidores correspondientes siguen BLOCKED.

## B-006-002 — Fundamentos de contrato

- [x] T006 Development añade pruebas de proyección/contrato en `../API_dev/Mantarraya.Auth.Api.Tests/` para seis tipos, identidades distintas/ámbito, ambas direcciones, homónimos, autorización y ausencia de secretos; casos CT-006-21/22 antes de implementar DTO/proyección. Corrida selectiva final 13/13 más autorización SPEC004 7/7 PASS; la secuencia histórica de T007/T008 ya había comenzado antes de completar esta matriz. No hay SQL.
- [x] T007 Development agrega DTOs opcionales `selectionVersion=1` y `selectableContent` en `../API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/RagChatContracts.cs`, conservando strings/request. Restricciones de `data-model.md`: `entityType` es enum cerrado `COMPANY`, `APPLICATION`, `SCREEN`, `ROLE`, `USER`, `DEVICE`; `entityId` UUID opaco no vacío, sin PK codificada; `displayLabel` e `insertionText` son texto plano no vacío de máximo 2.000 caracteres. No recortar valores para habilitar selección.
- [x] T008 Development construye fragmentos/referencias desde filas/identidades ya autorizadas en `../API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualPresentation.cs`; mismo ID por identidad/ámbito en una respuesta, referencias distintas para homónimos, distinción visible segura y ningún PK/token de dispositivo. Sin editar SP, classifier ni permisos.
- [x] T009 Development verifica serialización/reapertura de metadata opcional y fallback legacy mediante pruebas en `../API_dev/Mantarraya.Auth.Api.Tests/`, usando el mecanismo actual `PresentationJson` de `Data/RagMarVirtualRepository.cs`; no serializa selecciones ni agrega tabla/columna/SP. Corrida final de 13 pruebas PASS; detalle y comando en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md`.
- [x] T010 Development verifica contrato legacy y regresiones de autorización/consumidores HINEBA/Faro con las pruebas existentes pertinentes en `../API_dev/Mantarraya.Auth.Api.Tests/` y registra ejecución/límites en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md`. Resultados: 13 catálogo/compatibilidad, 43 SPEC005, 7 SPEC004 y 5 multi-app PASS; llamadas de servicios externos/SQL no ejecutadas.

## B-006-003 — US1/US3: resultados y cajas

- [x] T011 [US1] Development tipa DTOs opcionales en `MarVirtualWeb/src/app/features/access-admin/models/access-admin-chat.models.ts`, aplicando los seis tipos cerrados, UUID no vacío y textos planos no vacíos de máximo 2.000 caracteres. Sólo admite versión 1 y estructura válida; referencia inválida conserva texto sin acción y estructura inválida usa fallback completo, sin deducir identidad ni truncar etiquetas. Angular unitarios y smoke sintético cubren validación/render.
- [x] T012 [US1] Development renderiza una sola lista con fragmentos/acciones explícitos en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y `.ts`, conservando contenido/estilos, lista completa y fallback `assistantText` para legacy; seleccionar no toca borrador ni servicios.
- [x] T013 [US3] Development gestiona exactamente seis posiciones en la instancia de `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` y conecta entradas/eventos de `components/entity-relationships/entity-relationships.component.ts/.html`; selección explícita por tipo/ID, reemplazo local y repetición idempotente, sin API en presentación.
- [ ] T014 [US3] Development prueba CT-006-01..07 y CT-006-20 en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` y `MarVirtualWeb/src/test-harness/spec006/`; seis entidades, homónimos entre ámbitos/tipos, distintas respuestas, borrador/lista intactos. Incluye versión desconocida, estructura inválida, ID/tipo/textos inválidos y discrepancia `text`/`displayLabel`: contenido legible, cero selección inferida. Unitarios 8/8 y Tester smoke 9/9 cubren el flujo/validador; storage/requests e historial H6 quedan para T020.

## B-006-004 — US2: inserción

- [ ] T015 [US2] Development prepara variantes de cursor, rango, límite y ausencia de red/submit en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` y fixture/driver `MarVirtualWeb/src/test-harness/spec006/`; casos CT-006-08..14. Unitarios 8/8 cubren rango no destructivo, final fallback, límite y ausencia de sendMessage; cursor inicial/obsoleto/red completa aún pendientes.
- [x] T016 [US2] Development conserva última posición válida y realiza inserción literal no destructiva en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts/.html`, restituye foco/cursor y usa final si no existe; mantiene prefijo/sufijo/rango, no añade separadores y rechaza completa la inserción que exceda 2.000 caracteres.
- [ ] T017 [US2] Development asegura acciones no-submit y aislamiento de eventos de ratón/teclado en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y `components/entity-relationships/entity-relationships.component.html`; verifica que `sendMessage`/request en `.ts` no lean ni envíen cajas/IDs y conserva el envío explícito existente.

## B-006-005 — US4: temporalidad de selección

- [x] T018 [US4] Development limpia exclusivamente selección/cursor local al destruir/salir/recargar/logout la instancia de `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`; no borra historial ni cambia servicios/login/contexto del chat.
- [ ] T019 [US4] Development invalida efectos tardíos de apertura anterior y prueba salida real, regreso, recarga y restauración de navegación en `MarVirtualWeb/src/test-harness/spec006/` y `access-admin-page.spec.ts`; ninguna respuesta recupera botones.
- [ ] T020 [US4] Development cubre CT-006-18/19/20/25 en `MarVirtualWeb/src/test-harness/spec006/` y `access-admin-page.spec.ts`: historial nuevo/legacy, cambio de conversación, error/vacío, no autollenado y ausencia de persistencia/request de selección. Autenticación/almacenamiento existentes siguen fuera del cambio.

## B-006-006 — US5: fidelidad y accesibilidad

- [x] T021 [US5] Development integra únicamente el Badge exacto resuelto por T002 en `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html/.scss`, con semántica de botón; preserva encabezados/iconos/conectores/cajas y no inventa componente, color, padding o tipografía.
- [ ] T022 [US5] Development verifica foco/nombres/activación de resultados y cajas sin submit, conservando color efectivo del texto y componentes fuente, en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y `components/entity-relationships/entity-relationships.component.html`; CT-006-24.
- [ ] T023 [US5] Development compara/persiste recortes vacío/ocupado/homónimos/foco a 1440×900 y 390×844, mismo navegador/estado, y computed de texto/placeholder/fuentes/peso/tamaño/variantes/Badge en `handoffs/006-portapapeles-visual-chat/evidence/` y `DEV_REPORT.md`; CT-006-23. Diferencia no autorizada se corrige; evidencia incompleta sigue PARTIAL/BLOCKED.

## B-006-007 — US6: verificación, candidato y QA

- [x] T024 [US6] Development completa build Angular/API, pruebas técnicas/contrato/regresiones afectadas y revisión de ausencia de selección en datos/requests/storage según `specs/006-portapapeles-visual-chat/tests/test-plan.md`; consolida resultados reales en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md`. PASS: Angular build temporal + 13 unitarios + smoke 9/9; API 13 catálogo, 43 SPEC005, 7 SPEC004 y 5 Multiapp PASS. Sin SQL/servicio externo; integración desplegada permanece no verificada.
- [x] T025 [US6] Development valida staging Auth/Utilerias/Hineba.AlphaInventory, prepara el paquete saneado y ejecuta `Preparar` conforme al runbook; SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`, imagen `rel-289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5`, digest `sha256:e813a610721e7a821322566e2d0f919ce03f27891f6bd7dff0ddc3f4fac7134f`. API activa sin cambios.
- [x] T026 [US6] Development envía el mismo paquete de T025 a `mantarraya-dev`, conserva la imagen anterior y verifica versión/Swagger/reversión según runbook. Autorizado por PO-006-DEV-002. PASS: mismo SHA, runbook informó despliegue validado por Swagger, `Estado` respondió y Swagger RAG 200/v1 contiene los campos SPEC006; rollback no requerido. Sin SQL, `.env.dev`, Azure ni producción.
- [ ] T027 [US6] Development ejecuta smoke del candidato Angular y API exactos y entrega build/manifiesto/hash/URL, fixture/reset, cuenta QA por canal autorizado, referencias y comando conforme `specs/006-portapapeles-visual-chat/quickstart.md` en `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`; sin FAIL/BLOCKED crítico oculto ni dato personal en evidencia.
- [ ] T028 [US6] Coordinator revisa la entrega, asigna sólo el preflight de Tester y registra HMS en `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`, todavía sin READY_FOR_QA; no atribuye como propio ni como QA el smoke Development.
- [x] T029 [US6] Tester ejecuta por su cuenta el comando `-Mode Preflight`, abre Angular real en perfil limpio, comprueba hash/rol sintético/reset/referencias y recorrido inicial sin Google/sesión PO; deja acuse CT-006-26 y evidencia en `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md`. Sólo entonces Coordinator puede declarar READY_FOR_QA y registrar IN_QA con condiciones satisfechas.
- [ ] T030 [US6] Tester ejecuta independientemente CT-006-01..25 de `specs/006-portapapeles-visual-chat/tests/test-plan.md`, suite funcional/visual y casos API aislados según capa, sin convertir evidencia Development en propia; registra comando, versión, casos, defectos y evidencia en `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`.
- [ ] T031 [US6] Tester verifica CT-006-27 de integración Angular→API DEV con candidato exacto, identidad QA propia y datos sintéticos preparados por proveedor autorizado; registra resultado/límites en `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`. La suite aislada no depende de Google; la integración no usa navegador/cuenta del PO ni acredita permisos por mocks.
- [ ] T032 Coordinator concilia cobertura, dictámenes, defectos, preflight y métricas por bloque en `handoffs/006-portapapeles-visual-chat/CURRENT_TASK.md` y `QA_COVERAGE.md`; propone siguiente paso o READY_TO_CLOSE sólo con evidencia suficiente. No ordena CLOSED ni hace commit/push.
- [x] T033 [US1/US2] Development normaliza sólo la selección estructurada `USER` cuyo label es correo + nombre entre paréntesis: ficha y `insertionText` temporal contienen el correo; conserva `entityType`/`entityId` y respuesta original. Implementa y prueba en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts/.spec.ts`; sin cambio de perfil ni request/API. PASS: `npm run test -- --watch=false` 14/14 y smoke `node scripts/spec006-clipboard-smoke.mjs` 10/10; evidencia Development separada. PO-006-UI-003.
- [ ] T034 [US1/US3/US6] Development corrige clasificación determinista de “Dame las aplicaciones de HINEBA” (HINEBA como compañía GeneralCompanies), “Dime los roles disponibles para HINEBA”, “los roles de la aplicación TURNNO” y “Los roles de ConsultaCatalogo”; en aclaración de homónimos retorna referencias USER estructuradas y distinguibles. Mantiene filtros explícitos, sin SQL/Foundry al seleccionar y sin cambios SQL/autorización. Pruebas sintéticas sobre API en D:\Proyectos\API_dev y reporte en DEV_REPORT. Coordinator conserva resultado de Tester como histórico y solicita retest del candidato nuevo.
## B-006-008 — Corrección de roles aprobada por PO

- [ ] T035 [US1/US3/US6] `PO-006-SDD-003` autoriza Development a eliminar en respuestas ROLE el encabezado genérico/estado vacío; etiquetar la referencia de cada rol como `ROL-APLICACION` (p.ej. `ADMIN-TURNNO`) desde columnas estructuradas y ámbito, conservando el texto visible; llenar sólo Roles sin requests; y resolver usuario+aplicación exactos aunque el prompt diga “en REVANNCHA” sin “la aplicación”. API .NET sintéticas, Angular harness sin envío y regresiones SPEC005/004 registradas; resultados reales del catálogo/API DEV no probados. No SQL/SP/permisos. `Enviar` requiere aprobación del SHA del paquete a DEV.
  **Q-011/Q-012 vigentes:** el encabezado USER de `ROLE_USER/RIGHT_TO_LEFT` es seleccionable y sólo actualiza Usuarios con correo; ROLE sólo modifica Roles. El listado de usuarios de app usa dirección `RIGHT_TO_LEFT`; consulta con prefijo “El usuario correo…” extrae el correo y canonicaliza EL FARO.
- [ ] T036 [US1/US3/US6] Development corrige las consultas: “Tráeme todos los usuarios de HINEBA” a `APPLICATION_USER/RIGHT_TO_LEFT` con filtro HINEBA y proyección USER; “qué roles tiene TURNNO” a `ROLE_DESCRIPTION/LEFT_TO_RIGHT`; USER en caja/inserción conserva sólo correo aunque la referencia incluya username/ámbito; en ROLE_USER el header USER tiene selección explícita sólo en Usuarios y ROLE sólo en Roles. API sintética, regresiones, Angular, candidato aislado y SHA nuevo con aprobación exacta para `Enviar`. Sin SQL/SP/permisos ni cambios visuales.

## B-006-010 — Listados genéricos y filtros exactos por rol

- [x] T038 [US1/US6] Development implementa resolución determinista para peticiones sin filtros «dame las compañías/aplicaciones/pantallas/roles/usuarios/dispositivos» y variantes gramaticales acordadas, mapeando cada entidad al contrato de catálogo con filtros nulos. Añade pruebas API de las seis y regresión de listados específicos «dame las aplicaciones de HINEBA»/«dame los usuarios de HINEBA» para demostrar que el resolver genérico no los captura. Revisa selección Angular sin cambio visual ni llenado automático de cajas. Sin SQL/SP, permisos, Foundry al seleccionar, almacenamiento ni UI.
- [x] T039 [US1/US6] Development corrige la pregunta por usuarios asignados a rol en aplicación: admite `FARO_ADMIN-ELFARO` como rol+aplicación codificados en la ficha y `FARO_ADMIN de HINEBA` como aplicación explícita; usa ambos filtros y la relación estructurada de usuarios por rol, impide que el intent caiga a roles de usuario y devuelve vacío si la pareja no tiene asignaciones. La app explícita gana a cualquier caja/contexto. Prueba combinaciones positivas y negativas, incluyendo HINEBA sin FARO_ADMIN; sin permisos nuevos ni mutación de cajas.
- [x] T040 [US1/US6] Development resuelve determinísticamente «dame los roles de», «roles de» y «dime los roles de <correo>» como asignaciones del usuario exacto agrupadas por aplicación; conserva aplicación explícita cuando exista. Añade tests API con correo existente en varias aplicaciones, correo sin asignaciones y consultas de rol por aplicación como negativo de clasificación. Verifica que no hereda contexto/caja y conserva la presentación de respuesta/click actual. Sin UI, SQL/SP, permisos, retención ni cambios visuales.
## Alcance técnico y puertas

45 tareas tras el addendum Q-018; el estado individual se registra arriba y en sus checkboxes. Preparación T001–T005; fundamentos T006–T010;
US1 T011–T012, US3 T013–T014, US2 T015–T017, US4 T018–T020,
US5 T021–T023, US6 T024–T031, conciliación T032, ajuste puntual T033 y bugfixes T034–T036.

T001 realiza Traer/comparación antes de T007/T008; T025 empaqueta después de
T024. La referencia inicial y el paquete final quedan separados para evitar
una dependencia circular.

No marcar READY_FOR_DEV por tener Tasks. Requiere aprobación PO y preparación
de cada consumidor/caso según WORKFLOW. No marcar READY_FOR_QA sin T029; no IN_QA
sin acuse. Fallo/ausencia en casos obligatorios sigue FAIL/BLOCKED/PARTIAL. Un
arranque correcto no es PASS de la suite completa. No cerrar sin orden PO.

## Estrategia de entrega y paralelismo posible

MVP funcional propuesto: US1+US3, seis tipos con selección/reemplazo y lista
intacta, sin alterar envío. Luego US2, US4, US5 y validación transversal US6.
Esto no reduce el alcance obligatorio del paquete ni autoriza cierre parcial.

Tras B-001, pruebas API T006 y fixtures UI de T014/T015 pueden prepararse por
separado con contrato acordado; después de B-003, B-004/B-005 tienen objetivos
independientes pero comparten la página y deben integrarse secuencialmente para
evitar conflictos. No se requiere delegación ni ejecución paralela de SQL.

## Reejecución formal — SDD-006-002 / paso 3: Tasks

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Se ejecutó
`setup-tasks.ps1 -Json` después de Plan; resolvió la plantilla oficial local y
encontró research/modelo/contracts/quickstart del paquete correcto. No se
modificó la plantilla ni se renumeraron IDs.

La revisión mantiene 7 bloques y T001..T032, todas pendientes. Se precisaron
restricciones de datos/validación de T007/T011 y negativos de T014 conforme al
contrato revisado. Cada historia conserva resultado independiente y cada tarea
tiene propietario/ruta. La matriz de 27 casos se revalida después de Tasks y
antes de Analyze, con CT-006-20 alineado a la regla de fallback.

El grafo proveedor→consumidor no tiene ciclos; las dependencias de preparación
tienen responsable/condición de salida. No hay decisión funcional material
pendiente. Las dependencias técnicas no disponibles siguen BLOCKED, no PASS.
Sin hooks before_tasks/after_tasks instalados. Salida: Tasks y matriz revisadas;
siguiente etapa Analyze, sin despachar Development/Tester.







## B-006-011 — “Todas” y contexto caducado

- [x] T041 [US1/US6] **Coordinator → Development:** implementar FR-036/Q-016. “Todas” con contexto vigente consulta la misma relación y conserva filtros/autorización; sin contexto aclara; follow-up breve en conversación cuyo contexto caducó pide repetir selección y no cae a catálogo global ni retorna datos previos. Añadir pruebas de LocalDB efímera con filtros/expiración y regresiones SPEC006/005/004; sin SP, UI, permisos, persistencia nueva ni Foundry para continuaciones deterministas. Después, Coordinator asigna a Tester el retest independiente aplicable.


## B-006-012 — identidad QA existente

- [ ] T043 [US6/Seguridad] **Development:** preparar un bootstrap/runner para el perfil Edge aislado de Tester que lea sólo la entrada Secrets «Usuario ADMIN portal FARO (QA)», haga POST a `/api/auth/login` por el proxy local y escriba el refresh únicamente en `sessionStorage` con la clave vigente `faro.refreshToken`; dejar que el guard Angular restaure sesión y revocar por `/api/auth/logout` en un `finally`. No escribir/mostrar credenciales o tokens, cambiar Google Login, reducir roles, crear cuenta o emitir sesión en el navegador personal. No enviar consultas del chat hasta que T045 confirme el origen sintético.
- [ ] T044 [US6/Identidad] **Custodio de identidad/DB + Development:** verificar si la identidad de Secrets ya está asociada a `ELFARO` en `MarVirtualDb_Dev`. Si no aparece, asociar esa misma identidad por el flujo normal aprobado y conservar los roles que tiene en el portal; no crear otro usuario ni tocar producción. Repetir login en DEV y entregar acuse sin identificadores ni credenciales.

## B-006-013 — fixture sintético seguro en DEV compartido

- [ ] T045 [US6/Datos] **Development:** entregar comando local `Load/Reset/Verify` para filas de fixture sintéticas aditivas dentro de `MarVirtualDb_Dev`, consumida por el API T042 ya activo. Usar IDs deterministas donde no sean identity, claves naturales y prefijo `SPEC006CHAT68QA`; no crear DB/esquema/tablas, ni cambiar SP, permisos o `.env.dev`. `Load`/`Reset` idempotentes y transaccionales; `Reset` restaura en sitio sólo IDs/claves del manifiesto, conservando IDs identity y validando marca/colisión antes de escribir; `Verify` confirma DB/principal y relaciones/filas exactas. Abort ante desvíos; nunca `TRUNCATE` ni mutación de registros preexistentes. Script accesible para Tester; secretos leídos localmente y nunca incluidos en argumentos, repositorio ni evidencia. Evidencia de permisos, alcance y verificación del destino.
- [ ] T046 [US6/QA] **Tester:** con Angular en perfil Edge limpio, API DEV T042 y la identidad QA ya existente, ejecutar `Verify`/`Load`, una consulta sintética desde Angular, `Reset`, `Verify` y repetir la consulta; comparar ambas respuestas esperadas exactas y comprobar que sólo el fixture cambia. Si el smoke pasa, restablecer fixture y ejecutar las 68 entradas usando valores sintéticos únicos donde el caso identifica personas; en consultas amplias validar referencias/relaciones sintéticas y no guardar filas DEV ajenas al fixture. Registrar el estado individual en `TEST_REPORT.md` propio y sanear evidencia. No usar cuenta personal, sesión SSMS, navegador del PO, ni mocks como integración.

**Prevalencia Q-018 y ajuste PO 2026-12-03:** conservar los permisos/roles actuales de la identidad QA; no aplicar los gates no-admin/chat-only de Q-017. API conserva conexión a la base DEV compartida `MarVirtualDb_Dev`. Los datos de fixture son sintéticos y aditivos, con reset exacto por ID/clave natural; no mutar datos preexistentes. En integración, los sujetos personales del Chat68 se sustituyen por alias sintéticos que conservan la forma de la pregunta; la evidencia no guarda contenido ajeno al fixture. Sin producción.

## B-006-014 — Interpretación semántica segura con Foundry (Q-019)

- [x] T047 [US6/interpretación] **Development:** ampliar instrucción estática del `FoundryRagChatIntentClassifier` con el modelo e-R confirmado, diferencias entre relaciones/direcciones y política de lenguaje: corregir errores comunes al identificar intención, pero copiar literalmente identificadores; no inventar filtros ni resultados; pedir aclaración si falta dato. Esquema estricto incorpora `clarificationText` y `noMatchText` acotados. El texto de no coincidencia sólo se muestra si la consulta SQL reintentada da cero. No enviar historial/filas/secretos/resultados. Pruebas del contrato y solicitud; sin alterar respuestas deterministas con datos. Evidencia DEV-006-044.
- [x] T048 [US6/interpretación] **Development:** conservar la primera resolución/consulta determinista. Si no hay intención completa, invocar Foundry una vez y consultar el catálogo con intención revalidada. Si la primera consulta determinista válida devuelve cero, invocar Foundry una vez y repetir el mismo catálogo sólo una vez con la intención reformulada. Si Foundry no resuelve, no ejecutar consulta adicional y mostrar aclaración segura. Si el reintento queda vacío, mostrar `noMatchText` de Foundry validado; si contiene filas, mostrar resultados SQL. Grounding contra la pregunta original, correo exacto y enums; rechazar inválidos. Limitar a un Foundry y un reintento semántico adicional; conservar las subconsultas internas existentes de búsquedas por tokens. Sin SQL/SP, permisos, UI, persistencia, regla específica de errata o cambios a rutas deterministas que sí devuelven filas. Evidencia DEV-006-044.
- [x] T049 [US6/regresión] **Development:** ejecutar SPEC006/005/004 y validar las rutas exactas conocidas con datos idénticos y cero llamadas Foundry. Añadir casos: typo `usasario` con correo sintético exacto; determinista con cero → Foundry reformula → misma relación/sujeto al catálogo → filas; cero en segunda consulta usa `noMatchText`; intención irresuelta/invalidada aclara sin SQL; JSON no seguro se rechaza; request no lleva historial/filas/secretos. Registrar pruebas/hashes en DEV_REPORT. Ejecutado build 0 errores; SPEC006 25/25, SPEC005 43/43, SPEC004 7/7, LocalDB 49/49 PASS; evidencias `DEV-Q019-*`.
- [ ] T050 [US6/QA integración] **Tester:** con la candidata API actualizada en DEV, cuenta QA existente y datos sintéticos reiniciables, verificar por Angular una consulta exacta conocida y la consulta con typo; confirmar respuesta esperada usando mismo correo sintético, resetear fixture y repetir para resultado idéntico. Confirmar aclaración para intención no resoluble y ausencia de falso “sin registros”. Ejecutar las 68 pruebas sólo en alcance previamente definido y registrar cada caso en TEST_REPORT. No usar mocks como sustituto de integración Foundry.
- [ ] T051 [US6/regresión contextual] **Coordinator/Development/Tester:** antes de concluir T050, corregir el hallazgo del caso Chat68 60 en candidato r3: después de consulta USER_DEVICE con filtro sintético y cero filas, el seguimiento «Dispositivos» no puede degradarse a catálogo global (observado: 97 registros). Foundry recibe pregunta actual más filtros estructurados mínimos vigentes; Mantarraya rechaza cualquier salida que pierda/expanda esos filtros. Añadir prueba API de intención/filtro, LocalDB sintética y retest real Angular→Foundry→DEV con Reset/Verify; revisar además las 13 respuestas cuyos hashes cambiaron tras Q-019. No enviar historial ni filas SQL; sin SQL/SP, permisos, UI, producción o cambios a respuestas deterministas positivas.

**Autorización PO 2026-12-03:** implementación, empaquetado y despliegue de este delta únicamente a DEV están autorizados por la instrucción «Sí, implementa esto». No pedir aprobación adicional de SHA para DEV. Conservar la imagen anterior y verificar Swagger/rollback según runbook. Producción queda fuera.

## B-006-015 — Preflight Responses/identidad y adopción de agente Q-020

**Resultado T052 histórico (supersedido por PASS a las 17:45:40-06:00) — 2026-12-03:** ejecución Mac por el PO con extracción bajo usuario del contenedor: `IDENTITY_UNAVAILABLE`, credencial/HTTP nulos, sin llamada a Foundry. Evidencia `handoffs/006-portapapeles-visual-chat/evidence/T052-Mac-20261203-172540.json`. Identidad app runtime pendiente; endpoint ya confirmado. La casilla T052 sigue sin completar y su promoción BLOCKED. Solicitud específica y facultades necesarias: `handoffs/006-portapapeles-visual-chat/T052_SOLICITUD_IDENTIDAD.md`. No iniciar T053 hasta PASS.

**Ajuste operativo aprobado por el PO — 2026-12-03:** T052–T056 usan endpoint directo Responses del agente con header `x-agent-version-override: 4` en lugar de la ruta compartida con `agent_reference.version`. No se modifica Azure ni el selector del agente. T052 dispone de utilidad lista para copiar a la Mac: `handoffs/006-portapapeles-visual-chat/tools/T052/T052-preflight-mac.sh`; resultado PASS real registrado en evidence/T052-Mac-PASS-20261203-174540.json; habilita T053/T054. La preparación local por sí sola no completaba T052. Tester puede ejecutar regresiones independientes (TEST-006-029 registrado).

- [x] T052 [US6/Entra/Preflight] **Development + custodio de Mantarraya DEV:** antes de editar el flujo, ejecutar desde el contenedor API activo una llamada sintética al endpoint directo Responses del agente `faro-control-accesos` con header `x-agent-version-override: 4`, usando la identidad de aplicación Entra que ya tiene el runtime. Usar salida acotada que no consulta SQL; documentar status, audiencia/identidad no secreta, versión fijada y validez de `accion`, `consultaReformulada`, `mensajeAlUsuario` en `handoffs/006-portapapeles-visual-chat/evidence/DEV-Q020-agent-preflight-20261203.md`. No exportar token/secretos, imprimir el mensaje de respuesta ni cambiar Foundry/Azure. Si no hay ejecución autorizada desde el contenedor, dejar BLOCKED y solicitar al custodio DEV un canal de diagnóstico restringido a esta llamada.

## B-006-016 — Reemplazo del fallback directo a modelo

- [x] T053 [Q020/Backend] **Development:** tras PASS de T052, implementar en `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Services\FoundryRagChatIntentClassifier.cs` y `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs` el POST al endpoint directo Responses del agente con header `x-agent-version-override: 4` y autenticación Entra de aplicación disponible en runtime; retirar sólo la llamada directa de Mantarraya al modelo, no cambiar agente/modelo de Azure. Ejecutar catálogo original primero; sólo intent no resuelto llama al agente una vez; intención catalogable válida no llama aunque SQL dé cero. Enviar sólo pregunta actual y contexto estructurado mínimo permitido, sin historial, filas, IDs internos ni secretos.
- [x] T054 [Q020/Contrato/Seguridad] **Development:** validar `accion`, `consultaReformulada` y `mensajeAlUsuario` como datos no confiables en `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\RagMarVirtualFoundryTests.cs` y `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Spec005LocalChatTests.cs`. Cubrir acciones permitidas y esquema/límites, no-match, error/time-out/JSON inválido, contador máximo de una llamada al agente/una reformulación, y fallo cerrado sin SP cuando intención inválida, reautorización negada o filtros en conflicto. Mantener regresiones deterministas conocidas idénticas y probar que coincidencia directa no invoca Foundry.

## B-006-017 — Empaque DEV y QA independiente

- [ ] T055 [Q020/DEV] **Development:** compilar y ejecutar suites SPEC006/005/004 y fixture sintética LocalDB; preparar, desplegar y verificar en `mantarraya-dev` el candidato de `D:\Proyectos\API_dev` bajo flujo aprobado. Registrar commit/SHA, imagen, evidencia de smoke real con agente v4 y procedimiento de rollback manual de la imagen anterior en `handoffs/006-portapapeles-visual-chat/DEV_REPORT.md`. No alterar `.env.dev`, Azure/Foundry, SQL/SP, frontend, login o producción; no usar el modelo directo como fallback.
- [ ] T056 [Q020/QA independiente] **Coordinator → Tester:** cuando T052–T055 y preflight/smoke DEV estén PASS, asignar Tester en el chat vigente para probar desde Angular con fixture sintética: (1) determinista directo = 0 Foundry; (2) reformulación real agente v4 = 1 llamada y resultado SQL permitido; (3) `aclarar`, `fuera_de_alcance` y reintento no catalogable muestran mensaje de agente; (4) fallo y respuesta inválida muestran aviso controlado sin segundo intento; (5) operador no autorizado no recibe datos; (6) regresiones positivas exactas intactas. Separar pruebas automatizadas/stub de la integración real; registrar comando/evidencia individual en `TEST_REPORT.md`. Si una rama del agente no puede producirse con la v4 inmutable, reportar el caso como BLOCKED y no simularlo como PASS integrado.


