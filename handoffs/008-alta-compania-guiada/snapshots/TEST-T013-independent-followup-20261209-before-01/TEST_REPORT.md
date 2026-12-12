# TEST_REPORT — SPEC 008 Alta de compañía guiada en Faro

**Productor:** Tester independiente. **Fecha/zona:** 2026-12-08, America/Mexico_City. **Scope:** únicamente T004 — integridad de tres historiales sintéticos autorizados. No ejecuté T012 ni alta/captura/confirmación.

## Addendum Tester T004 — integridad de historial

Usé una sesión QA nueva A-CHAT en `http://localhost:4200/login`. Autenticación: login HTTP200; `my-screens` HTTP200; historial protegido/lista HTTP200. Para cada referencia abrí solo el conversationId asignado mediante `POST /api/RAG-MarVirtual/conversations/open`. Un guard del runner permitió exclusivamente el ID esperado de cada intento; los tres abrieron con HTTP200. No usé `/chat`, `/view`, `/capture`, `/confirm` ni `/reject`; no creé ni modifiqué conversaciones o compañías.

El hash canónico se calculó en memoria desde los mensajes visibles `.ai-chat .ai-msg` en orden DOM: cada elemento se representó como `${className}\0${textContent.normalize('NFC')}`, el arreglo se serializó con `JSON.stringify` y se calculó SHA-256 sobre UTF-8 en hexadecimal mayúscula. Se descartaron las cadenas de contenido tras el cálculo; el resultado saneado conserva solo referencia, ID sintético, HTTP, conteo y hashes.

| Referencia sintética | ConversationId | HTTP open | Mensajes | Hash baseline Developer | Hash Tester | Resultado |
|---|---|---:|---:|---|---|---|
| SPEC008-T004-F1 | `3a7d433e-f36b-1410-89c5-007abd9c3a9b` | 200 | 2 | `A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8` | `A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8` | PASS, coincide |
| SPEC008-T004-F2 | `3e7d433e-f36b-1410-89c5-007abd9c3a9b` | 200 | 2 | `F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA` | `F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA` | PASS, coincide |
| SPEC008-T004-F3 | `457d433e-f36b-1410-89c5-007abd9c3a9b` | 200 | 2 | `F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41` | `F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41` | PASS, coincide |

Limpieza propia: context-clear204, logout200, contexto Chromium cerrado. Las tres solicitudes de apertura pasaron el guard del ID esperado; business endpoint counters `chat/view/capture/confirm/reject=0`. No se almacenó ni publicó contenido de los mensajes. **Dictamen Tester T004: PASS independiente, 3/3 historiales conservan secuencia visual, conteo y hash canónico del baseline.**

### Candidata y procedencia

La observación QA propia fue contra Faro local `http://localhost:4200/login`, con API accedida por el proxy configurado. Este runner no registró huella de build/frontend ni identidad del contenedor API; no atribuyo el PASS a un paquete o digest específico. El baseline/preparación de Developer está en `DEV_REPORT.md` (SHA-256 `8DDDF2C1DC6FB1DEEFA235054596C9A764FBEFF76EFCA9B9B5AE86CBB1A5021F`) y `evidence/T004-T012-20261208/result.json` (SHA-256 `56EBB504AAAB50F49C093D0C4916EE2767326674AB8002ACA58213286855339E`). Incluye la secuencia pre/post Developer; este dictamen es el cotejo Tester separado, no QA del smoke T012.

Evidencia propia saneada: `evidence/TEST-T004-20261208/result.json`, SHA-256 `C4DA2AE5A64435038BB8AB7A25A6718A12A18B710A16AAD4868D42623341119F`. Runner propio `evidence/TEST-T004-20261208/run.mjs`, SHA-256 `EABC1D750865383385741BD1B74735AB0CE238D9647D1C81FA303D2320296273`. Canonicalizador derivado del script Developer `.scratch/spec008-t004-history-check.mjs` SHA-256 `B69BEE52A7BADA848B39D8DFACB1ABC478F845BF8EDC01996FD43FC1777DCB90`; la versión Tester añade solo el hash observado al resultado saneado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conservar resultado independiente T004 | Coordinator | Tester PASS 3/3; baseline Developer coincide; sin contenido guardado | Registrar dictamen Tester separado del setup/smoke de Developer |
| Continuar T012 smoke focal | Tester / Developer | T004 no cubre T012; el smoke Developer se detuvo en `/capture` HTTP422 | Mantener T012 separado y continuar solo con asignación/candidata vigente, sin repetir ni inferir PASS de T004 |

### Addendum Tester independiente — T013, chequeos locales no dependientes de captura Name

**Fecha/zona:** 2026-12-09, America/Mexico_City. **Asignación:** Coordinator en el chat vigente, alcance T013 independiente de captura Name. **Capa:** UI Angular local en `http://localhost:4200`; no es integración de una candidata identificada ni acredita T012/T013 global.

**Acuse acotado:** preflight propio `FORM_HTTP=200 FORM_VISIBLE=true`; Chromium 159.0.8154.6; login QA A-CHAT `200`, `my-screens` `200`, historial `200`, autorización efectiva `HISTORY_ALLOWED`, ruta `/administracion-accesos`. Git: rama `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol de trabajo ya estaba sucio y no se atribuyen esos cambios a Tester. No se identificó una huella exacta de candidata/API; `NO_VERIFICABLE` para atribución de versión. Este acuse solo prepara las observaciones UI locales, no `READY_FOR_QA` ni IN_QA integral.

| Caso / criterio | Resultado | Evidencia y productor | Ejecución propia o evidencia revisada | Límite |
|---|---|---|---|---|
| AC-008-20 · alerta Link Color en consulta (subcomprobación) | **PASS local UI subcheck; AC-008-20 PARTIAL** | `evidence/TEST-T013-local-ui-20261209/result-final.json` SHA-256 `B97D95CB2B2C323CE0589F55037A1E2F358B871AA86BB2B798AA846A95DC7069`; capturas `desktop-chat-header.png`, `mobile-chat-header.png` | Tester inició contexto QA propio. En ambos tamaños observó una sola alerta `role=alert`, clases `alert alert-info`, texto exacto «Consultas y alta de compañías · Sin cambios automáticos», color calculado `rgb(40, 109, 201)`, fondo `rgb(224, 236, 252)`, tipografía Inter 14 px. No envió consultas ni abrió alta. | No se probó transición a Success ni regreso a Info al salir, ni se hizo cotejo visual completo de los dos estados con PreClinic. La observación es local, sin identidad de candidata/API. |
| AC-008-16 · franja de entidades en modo normal (subcomprobación visual) | **PARTIAL local UI** | Mismo `result-final.json`; capturas recortadas `desktop-entities.png` y `mobile-entities.png` | Tester observó el componente `app-entity-relationships` visible en 1440×900 y 390×844 y los seis nombres de entidad en DOM; la página no desbordó horizontalmente. | No se abrió modo de alta, no se comprobó reemplazo/restauración del historial ni el layout completo dentro del flujo. En móvil la franja muestra solo parte de las tarjetas simultáneamente; no se evaluó su desplazamiento horizontal. |
| AC-008-14/15 · Timeline y transición Info→Success→Info | **BLOCKED** | Precondición T012/flujo activo sin acción propia de Tester en este alcance | No se inició registro ni se envió `/view`; esa operación se reserva para el flujo autorizado T012/PO-008-030. | Falta observar el estado activo del flujo y comparar Timeline, círculos, botones y alerta en ambos estados con la referencia. |
| AC-008-01..13, 17..19, 21..22 | **BLOCKED o PARTIAL pendiente por caso** | Plan de prueba revisado; no se ejecutaron | Requieren iniciar alta, capturar Name, código, crear conversación, provocar errores del flujo o usar consultas/conversaciones bajo preparación propia. | No se consumió PO-008-030, no se llamó `/view`, `/capture`, `/confirm`, ni se escribió compañía/vínculo; no se abrieron chats previos. Los casos deben retomarse en cuanto se habilite el acceso de lectura diagnóstico y Coordinator libere el flujo pertinente. |

**Pasos y resultado:** ejecuté `local-executor.mjs preflight` con el permiso de red QA indicado en `QA_LOGIN_DEV.md`; después usé `runLocalQaCase({alias:'A-CHAT'})` en un contexto Chromium propio y medí únicamente el estado normal de la alerta/franja en desktop y móvil. Eventos de negocio observados por Tester: cero rutas `/company-registration/`; cero llamadas `/view`, `/capture` o `/confirm`; cero escrituras de negocio. Se cerró y limpió el contexto QA propio al finalizar. No leí ni guardé credenciales.

**Evidencia QA propia:** runner `evidence/TEST-T013-local-ui-20261209/run-independent-ui.mjs`, SHA-256 `00FA566AB1164F23D89E2F15A21BE9E78240D1AA0F50C0B2162B77EA6CE19BFA`; cuatro capturas recortadas y resultado saneado en `evidence/TEST-T013-local-ui-20261209/`. La primera pasada `result.json` se conserva como borrador por un campo de conteo mal nombrado; el resultado final corregido es `result-final.json` y es el artefacto citado arriba.

**Dictamen Tester:** estas comprobaciones avanzan solo subpartes UI de T013. AC-008-20 permanece PARTIAL, AC-008-16 PARTIAL, los casos dependientes de registro/captura siguen BLOQUEADOS. Esto no es PASS de integración, de candidata identificada ni de T012. No se repitió T004.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Reanudar AC-008-14/15/16/17/20 y casos del flujo | Tester | Parciales/bloqueados hasta autorización de acceso al evento y autorización operativa T012 | No requiere nueva decisión para esta subcomprobación; T012 conserva su bloqueo de lector diagnóstico y su única captura aún no consumida. |
