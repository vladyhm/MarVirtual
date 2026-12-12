# COORD-006 — auditoría de selección para caso04

- Fecha/zona: 2026-12-06 · America/Mexico_City.
- Candidata: fix38, paquete SHA-256 `5A95EEB937A2A33900267088A71B9225CDC43CF49B7EA644F82038FB23FE853E`.
- Evidencia de Tester: `TESTER-Chat68-case04-new-conversation-20261206.json` (TEST-006-126).
- Alcance: revisión de solo lectura; no se envió consulta ni se repitió la preparación.

## Hallazgo de Developer

El código separa seleccionar la referencia y pegarla en el borrador. El clic de la referencia USER (`[data-selectable-entity="USER"]`) activa `activateEntity()` → `selectEntity()` y actualiza la señal `clipboard` (`MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html:179-183`; `access-admin-page.ts:284-288,325-328`). La inserción en el borrador ocurre desde otra acción del badge `[data-clipboard-box]` (`components/entity-relationships/entity-relationships.component.html:34-42`). Por tanto, que el borrador siga vacío después del clic es normal y no demuestra que la selección haya fallado.

## Dictamen y siguiente paso

La preparación existente confirmó la entidad USER sintética aprobada y el filtro visible `REVANNCHA`. Sin embargo, TEST-006-126 no registró la marca de selección ni comparó su ID con el ID estructurado de la referencia. La lectura read-only actual del navegador no pudo completarse: el transporte CUA cerró; la ventana Chrome accesible corresponde a otra conversación, así que no se usó para inferir el estado del chat de prueba. Resultado actual: **caso04 BLOCKED por evidencia insuficiente de selección activa**, sin atribuir defecto al producto.

Siguiente paso único: cuando el navegador vuelva a permitir acceder a la conversación nueva ya creada, sin recargarla ni volver a enviar preparación, leer el badge `[data-clipboard-box="USER"]` y cotejar su `data-entity-id` con el `data-entity-id` de la referencia USER sintética de ese turno. Si coincide y el contexto conserva `REVANNCHA`, Tester envía únicamente `Delgado.` una vez y evalúa si acota la búsqueda conservando ese filtro. Si el badge falta o el ID no coincide, no enviar; registrar el fallo de activación/mapeo antes de cualquier retest. El PASS histórico del caso03 permanece intacto.

QA global y `READY_TO_CLOSE` permanecen NO.
