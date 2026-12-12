# Cobertura QA — SPEC 008

**Productor:** Tester independiente. **Última actualización:** 2026-12-09 · America/Mexico_City. **Candidata exacta:** `NO_VERIFICABLE`; ninguna observación de este addendum se atribuye a un digest o imagen identificados.

| Caso / grupo | Estado | Capa comprobada | Evidencia / límite |
|---|---|---|---|
| T004 · tres historiales sintéticos | PASS histórico independiente, 3/3 | API/lista y contenido sintético en ejecución previa | No repetido. Evidencia previa en `evidence/TEST-T004-20261208/`. |
| AC-008-20 · alerta Info normal | PASS de subcomprobación; criterio completo PARTIAL | Angular local, sin transición a registro | Una alerta `role=alert`, clase `alert-info`, texto exacto y computed styles en desktop/móvil. Evidencia `evidence/TEST-T013-local-ui-20261209/result-final.json` y capturas. No PASS de candidata/integración. |
| AC-008-16 · franja de entidades en estado normal | PARTIAL | Angular local | Componente visible; seis etiquetas en DOM y sin desbordamiento de página. No se probó el modo de alta, restauración ni scroll interno de franja móvil. |
| AC-008-14 · Timeline, círculos y botones en registro | BLOCKED | No probada | Requiere abrir el alta en una conversación sintética. No se llamó `/view` ni se interactuó con la conversación en esta continuación. |
| AC-008-15 · Info→Success→Info | BLOCKED | No probada | Requiere abrir/salir de flujos; no se abrió registro ni se pulsó Cancelar. |
| AC-008-17 · preguntas/respuestas en el chat | BLOCKED | No probada | Requiere respuestas de Nombre/Código; no se llamó `/capture` ni se añadieron turnos. |
| AC-008-18 · autoscroll del intercambio | BLOCKED | No probada | Requiere generar mensajes del flujo; no se alteró la conversación sintética. |
| AC-008-22 · alerta Danger de selección/validación | BLOCKED | No probada | Con selección, «+» abre el flujo; sin selección, T022 persiste el turno inicial por `/chat`. No se ejecutó ninguna ruta porque requeriría abrir el flujo o crear una conversación. |
| AC-008-01..13, 19, 21 | BLOCKED/PENDIENTE por caso | No probada en esta pasada | Exigen registro/captura, guardado, cancelar, crear conversación o consultas funcionales. No se ejecutó `/capture`, `/confirm`, `/reject`, `/chat`, búsqueda ni escritura. |

Esta cobertura separa los chequeos locales del estado de integración. El retest T012 y la matriz integral T013 conservan sus dictámenes propios y pendientes en `CURRENT_TASK.md` y `TEST_REPORT.md`.

La revisión adicional del 2026-12-09 no generó llamadas ni evidencia runtime; confirmó que AC-008-14/15/17/18/22 requieren abrir el flujo, tocar la conversación o añadir un turno, fuera del límite Tester actual. No queda otro control funcional independiente listo en este alcance. La candidata permanece `NO_VERIFICABLE`; no se consume PO-008-030.

## Addendum cobertura Tester T013 — 2026-12-09, DEV observado

| Caso | Estado | Resultado independiente |
|---|---|---|
| AC-008-01/21 | PARTIAL, defecto visible | Un POST del comando y `/view=200`; la UI mostró dos burbujas del comando. No se borró la conversación; la persistencia posterior a Cancelar no se volvió a verificar. |
| AC-008-03/04 | PARTIAL | `MALIBU` se mostró como Nombre aceptado y pasó a Código; la alerta Danger obligatoria no desapareció. Estados HTTP del intento no persistidos. |
| AC-008-05/07 | FAIL observado / PARTIAL | Al completar Nombre/Código no apareció el resumen; locator agotó 15 s. No Guardar/Confirmar. |
| AC-008-06/22 | PARTIAL con defecto | Danger `Falta un dato obligatorio; complétalo.` siguió visible tras aceptar Nombre; no se completó matriz de límites/Unicode. |
| AC-008-11 | PASS de Cancelar en Nombre; criterio completo PARTIAL | `/reject=200`, historial/lista y alerta Info volvieron, cero `/capture`/`/confirm` en este escenario. No se borró la conversación nueva. |
| AC-008-13 | PARTIAL | Consulta normal posterior al cierre `/chat=200`; respuesta/intención/filtro no comparados. |
| AC-008-14/15/16 | PARTIAL | Observación DEV desktop/móvil: entidades visibles, historial sustituido y restaurado, Success→Info y círculos pendientes blancos; digest sin verificar y cotejo PreClinic incompleto. |
| AC-008-08/09/10/12/17/18 | BLOCKED/PARTIAL | No se guardó compañía ni se probaron duplicados/fallo controlado; autoscroll completo y estado server de captura no quedaron acreditados. |

T013 no es PASS integral. Solo se conserva la observación de flujo sintético, la cancelación en Nombre y la consulta posterior. T004 no se repitió; ningún resultado se atribuye a imagen exacta.

Retest después del fix local de Developer: **BLOCKED/inconcluso**. A-CHAT autenticó (login/my-screens/history 200), pero el harness devolvió `RUN_FAILED_SANITIZED` con `operations=[]`; los metadatos iniciales eran contradictorios y se corrigieron a `NOT_OBSERVED`. No se repitió la acción. Evidencia: `evidence/TEST-T013-retest-summary-20261209/result.json`. T013 permanece **PARTIAL**, sin PASS del resumen, Guardar ni integración.

## Addendum cobertura Tester T013 — retest focal Name/Code (2026-12-09)

Observado en DEV; imagen exacta no verificada. Sesión propia y limpia: login/my-screens `200/200`. En una conversación sintética nueva, «+» produjo un POST `/chat` y una burbuja (200); `/view=200`; captura Name una vez (`MALIBU`) = 200. Los checks UI tras Name pasaron: Name verde/Código pendiente, Success presente, Danger ausente, respuesta y pregunta en chat, sin pregunta duplicada en el panel.

Code (`NORTE`) se capturó una vez y respondió `/capture=409`, `CODE_EXISTS`. El runner se detuvo sin reintento. No apareció resumen/Guardar; no se guardó compañía ni vínculo. AC-008-05/07 siguen PARTIAL; la pantalla READY no se acredita. Developer debe revisar el conflicto de unicidad y preparar un valor sintético válido/no colisionante antes de una ronda nueva autorizada. No reutilizar esta conversación.

Evidencia: `evidence/TEST-T013-focal-r2-20261209/result.json` SHA-256 `3FC5AC4AE366337D2A5269AB461C9D94BD32DE391FE357E91260FB601A516404`; runner SHA-256 `76F97315954434977D43C7A0E692FC1DD62DEE87D90270461B3020CA2186AA76`. Contexto QA limpiado. Sin SQL, Guardar, `/confirm` ni reejecución. No es PASS de integración ni de candidata identificada.

## Addendum T013 — resumen READY, guardado y cancelación (2026-12-09)

Observado en DEV, imagen exacta no verificada. El retest r3 con código sintético de alta entropía llegó a READY: `/chat=200` y `/view=200`, Name `/capture=200`, Code `/capture=200`; resumen visible, Guardar habilitado, círculos verdes, Success y confirmación en chat. PASS focal del flujo válido hasta resumen; no guardó en r3. El recibo histórico contenía el valor de `body.code` clasificado por error como `errorCode`; el addendum saneado conserva solo status=200 y `typedErrorCode=null`.

Guardado independiente en otra conversación: Name y Code capture 200, un `/confirm=200`, mensaje de éxito servidor/UI, estado normal restaurado e Info. La respuesta dijo que no se asignaron aplicaciones ni accesos. Una compañía QA sintética se creó y se registra en `evidence/TEST-T013-save-cancel-r4-20261209/result-sanitized-from-checkpoints.json`; no se hizo vínculo ni reversión. PASS observado DEV del subcaso guardar; evidencia desde checkpoints debido a TypeError de finalización del driver después del guardado, no un error de Faro.

Cancelación desde resumen en contexto nuevo: conversación vacía verificada; un comando por «+», `/chat=200`, `/view=200`, captura Name/Code `200/200`; summary READY y Guardar habilitado; Cancelar `/reject=200`, cero `/confirm`; registro cerrado, alerta Info e historial visible. PASS de subcaso; no se midió identidad/contenido exacto de los historiales previos, así que AC-008-11 completo permanece PARTIAL. Evidencia `evidence/TEST-T013-cancel-summary-r5-20261209/result.json` SHA-256 `775DA065B4E65C3157D680AA6D815EED8D6E7ECB13F75B0FA194F48C4DAB5AEA`; capturas y hashes en TEST_REPORT.

La captura de Code `NORTE` devolvió `/capture=409 CODE_EXISTS` antes de Guardar. Se conserva como posible defecto de timing; no acredita el rechazo de duplicado al Guardar definido en AC-008-09. No se repitió ni se verificó la UI del error. AC-008-10 permanece BLOCKED porque no se halló un mecanismo autorizado existente para inducir un fallo técnico de Guardar sin alterar servicio/config/datos. No hubo ese intento. T013 sigue PARTIAL; falta la matriz restante y la atribución a una candidata exacta.

### Addendum T013 — cancelar en Código activo y consulta tras salir (2026-12-09)

DEV observado sin atribuir a imagen exacta. En conversación sintética vacía, «+» `/chat=200` una vez, `/view=200`; una captura de Name `200`; Code quedó pendiente. Cancelar desde ese paso `/reject=200`, cero Code capture/Confirm; registro cerró e Info/lista aparecieron. Luego consulta normal exacta `lista las aplicaciones` `/chat=200`, respuesta visible, sin reabrir registro. PASS de subcaso Cancelar en Código y consulta disponible; AC-008-11/13 permanecen PARTIAL por no cotejar igualdad exacta de historial ni intención/filtro/Foundry.

A 390×844 pageWidth=scrollWidth=390 y entidades visibles. El chat no excedió su contenedor (clientHeight=scrollHeight), así que no acredita autoscroll bajo overflow; AC-008-18 PARTIAL/BLOCKED. No hubo compañía/vínculo. Evidencia `evidence/TEST-T013-cancel-code-r7-20261209/result.json`, SHA `962AFBF87A3E45E3B98D81CA73D81319D993B0803239D8D2D96358F34737E310`.

La respuesta `/capture=409 CODE_EXISTS` para `NORTE` es temporalmente anterior a Guardar; posible defecto de timing/contrato, no PASS del AC de duplicado al guardar. Sin repetición.

### Revisión posterior T013 — autoscroll y vista móvil (2026-12-09)

| Caso | Estado | Observación Tester |
|---|---|---|
| AC-008-18 autoscroll normal | PASS de subcomprobación; criterio integral PARTIAL | Cinco saludos `/chat=200`; cuando el historial excedió 480 px, scrollTop alcanzó el fondo (`atBottom=true`). Dentro del alta no hubo overflow suficiente para acreditar autoscroll durante captura. |
| AC-008-14/15/16 Timeline/alertas/entidades | PARTIAL visual en DEV | Círculos Name verde/Código blanco, Success durante alta e Info al cancelar; entidades visibles fuera del panel. Capturas a escritorio y móvil, móvil sin overflow horizontal (390/390). Ventana desplazó la franja superior tras capturar Name; igualdad exacta de estilos e historiales no comprobada. |
| AC-008-11 Cancelar en Código | PASS de subcaso; criterio completo PARTIAL | Una captura Name `200`, `/reject=200`, cero `/confirm`; alerta Info y lista restauradas. No se cotejaron IDs/contenidos exactos de los tres historiales. |

Evidencia: `evidence/TEST-T013-autoscroll-r8-20261209/result.json` SHA-256 `359EC2D6E62E4D38823909C481B26905DF7C2B4C2BF79F9BC3C3BA8AA4E2C789`; imagen candidata exacta no verificada. No hubo escritura de compañía/vínculo ni llamada de búsqueda.

### Controles restantes de T013 — cotejo estático y límites de sesión (2026-12-09)

| Criterio | Estado | Evidencia / límite |
|---|---|---|
| AC-008-14/15 visual contra plantilla | PARTIAL | Estructura Timeline y variantes Info/Success cotejadas en fuentes oficiales y visibles en capturas desktop/móvil. No hay computed styles capturados para Success, círculos y botones en ambos viewports; equivalencia pixel/computed sin acreditar. |
| Foco/teclado | BLOCKED | Código tiene botones nativos con labels y regla `:focus-visible`; no se midió Tab/foco runtime. Requiere retest UI read-only en sesión QA propia. |
| Franja de entidades visible durante alta | FAIL observado (r8, móvil) | Tras Name, `windowScrollY=525`, entidad superior `top=-300`; se ocultó por desplazamiento del documento. |
| AC-008-18 autoscroll dentro del registro | PARTIAL | Chat normal con overflow sí termina al fondo; durante registro no se produjo overflow interno, por lo que el auto-scroll del flujo no quedó acreditado. |
| Regresión de consulta normal | PASS de disponibilidad, PARTIAL semántico | El subcaso ya ejecutado `lista las aplicaciones` respondió `/chat=200` tras Cancelar; no se repitió. Sin intención/filtro/Foundry ni candidata exacta. |

Fuentes cotejadas y SHA de plantilla/aplicación en addendum de TEST_REPORT. Ninguna prueba adicional de runtime ni escritura se hizo en esta revisión; T013 sigue PARTIAL.

### Retest geométrico offline — franja sticky móvil (2026-12-09)

| Criterio | Estado | Evidencia / límite |
|---|---|---|
| CSS sticky móvil durante scroll, 390×844 | PASS de fixture sintético | Con clase activa y scrollY=260, computed `position=sticky`, `top=0`. No es ejecución Angular/DEV. |
| Liberar sticky al cerrar/cancelar | PASS de fixture sintético; PARTIAL Angular | Al retirar clase, vuelve a `static` y se desplaza con documento; HTML vincula clase a `registrationActive()`, y test de componente verifica adición/retiro. No se midió viewport real en Angular. |
| Regla sticky solo en breakpoint móvil | PASS de fixture sintético | En 1280 px con la clase activa, computed `position=static`. |
| Franja visible en la UI integrada | PARTIAL | Falta retest visual real que confirme que Angular aplica el binding en flujo abierto y lo retira al salir; no se hizo login ni API por el alcance de esta comprobación. |

Evidencia: `evidence/TEST-T013-sticky-r9-20261209/result.json`, SHA `56545CEE8B735B97192419FC563A875E966CD3199AB2D6DB59ADFE346136A8ED`; runner `run-sticky-synthetic.mjs`, SHA `82C80E9007133997483C1386F53FE770992DCA5A43DA3794B83566E148CE41EF`. Sin tráfico ni escrituras de negocio. No es PASS de integración ni cierra T013.
