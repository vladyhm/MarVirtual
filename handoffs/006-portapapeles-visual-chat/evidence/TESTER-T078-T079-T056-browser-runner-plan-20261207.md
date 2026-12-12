# Plan de ejecución Tester — T078, T079 y T056

**Estado:** PREPARADO / NO EJECUTADO. Candidata única pendiente de gate Development y confirmación Coordinator. **Destino:** tab Faro autorizado `@Browser` en `http://localhost:4200/administracion-accesos`; PO autorizó esta superficie compartida. No se afirma perfil QA aislado. **Límites:** una conversación nueva para cada consulta aislada; conversaciones de dos turnos solo donde lo indique la celda. No leer conversaciones previas, no usar listas globales de usuarios, no SQL/DML/Load/Reset, no cambios a fixtures/permisos/Foundry/producción. Almacenar únicamente flags/conteos, SHA/hashes permitidos y redacción saneada, sin respuestas/correos/IDs personales.

## Gate de entrada (debe cumplirse completo antes de cualquier consulta)

1. Development entrega paquete SHA-256 completo, tag y manifest/digest de imagen exactos; registro `Enviar` liga el paquete con la imagen activa en `mantarraya-dev`.
2. Development entrega smoke PASS posterior al despliegue en ese mismo paquete/SHA, con HTTP, intención/operación, dirección, filtros, resultado sintético exacto, Foundry y retry donde aplique. Swagger/`Estado` solamente y pull de fuentes 126/126 no sustituyen la evidencia de imagen activa ni el smoke.
3. Coordinator confirma el candidato único para QA y vincula DEV_REPORT/evidencia al SHA. Tester realiza preflight propio Angular→API y confirma SHA/tag/manifest; si no puede observar identidad sin abrir conversaciones previas, detiene el QA y reporta BLOCKED.
4. Abrir solo el tab autorizado; crear conversación nueva por control visible sin inspeccionar historial. Si no hay control visible que garantice conversación limpia, detenerse.
5. Revisar los expected exactos sintéticos, la matriz literal/anchors, elegibilidad de cada operación y plan de impacto de T072/T073. Una celda sin set esperado/anchor identificable queda BLOCKED o NO APLICA con razón; no improvisar.

## Runner serial por cada fila ejecutable

Registrar: `caseKey`, candidata package SHA, manifest/tag, conversación nueva o continuation requerida, prompt literal, caja, tipo/intent esperado y observado, dirección, control, filtro/anchor esperado y observado, resultado esperado/observado en conteo y flags (sin filas), HTTP, Foundry, retry/version cuando aplique, DOM del párrafo de respuesta, PASS/FAIL/PARTIAL/BLOCKED y evidencia SHA. No persistir cuerpos, nombres/correos ni IDs; para exact-set, Development/Tester captura `exactSetMatches` en memoria contra el expected aprobado, más cantidad y hash/HMAC efímero sin clave persistida. Comparar el texto de respuesta con el párrafo de respuesta, nunca toda la burbuja.

Detener solo la rama afectada ante candidate drift, anchor/expected ausente, sesión QA no autorizada, error técnico, pérdida de filtro o scope no sintético; continuar otras celdas independientes después de dejar la fila bloqueada. No repetir ninguna fila salvo un fallo instrumental documentado y si raw existente no permite adjudicación.

## T079 — matriz común de seis cajas

Formas del vocabulario aprobado: `Busca`; `Búscame`; `Buscame`; `Encuentra`; `Localiza`; `Tráeme`; `Traime`; `Dame`; `Dime`; `Pásame`; `Muéstrame`; `Enséñame`; `Lístame`; `Enumérame`; `Quiero ver`; `¿Qué … tenemos?`; `¿Cuáles son …?`; `¿Con qué … contamos?`; `Lista de`; `Catálogo de`; `… disponibles`; alias plural solo para listado. Development debe fijar en la hoja de corrida los alias y literal completo para cada fila; mantener la forma literal aprobada y variar solo patrón/alias según el oráculo.

| Caja / grupo | Tipo, dirección y forma | Control y filtro/anchor | Expected/telemetría | Alcance y conteo |
|---|---|---|---|---|
| Compañías | 22 patrones × global | Sin filtro/contexto; control de caja seleccionada no debe alterar listado | Set exacto del fixture/catálogo autorizado, intent COMPANY, Foundry=0 | 22 teóricos; ejecutar solo las formas aplicables con exact set aprobado. |
| Aplicaciones | 22 × global | Sin filtro/contexto | Set exacto; intent APPLICATION, Foundry=0 | 22 teóricos. |
| Pantallas | 22 × global | Sin filtro/contexto | Set exacto autorizado; intent SCREEN, Foundry=0 | 22 teóricos. |
| Roles | 22 × global | Catálogo de roles definidos; no sustituir por usuarios/asignaciones | Set exacto de ROLE, Foundry=0 | 22 teóricos. |
| Usuarios | Global no ejecutar | Ninguno | Prohibido en este retest: no hacer lista global de usuarios; no equivale a un test negativo | 22 bloqueados por alcance/data safety. |
| Dispositivos | 22 × global solo si Development demuestra scope exclusivo sintético, sin consultar/mostrar filas reales | Scope al fixture; control exact set; Foundry=0 | DEVICE set esperado aprobado, status y resultado exitoso | Si runtime no prueba scope sintético, los 22 quedan BLOCKED; no emitir listado real. |
| 13 direcciones de relación Q022 | 22 patrones por dirección aprobada | Para cada dirección: ancla sintética exacta; filtros del contrato: COMPANY_APPLICATION LTR CompanyQuery / RTL ApplicationQuery; APPLICATION_SCREEN LTR ApplicationQuery / RTL SubjectQuery(screen); SCREEN_ROLE SubjectQuery(screen/role)+ApplicationQuery cuando aplique; ROLE_USER SubjectQuery(role/user)+ApplicationQuery requerida; APPLICATION_USER LTR ApplicationQuery / RTL SubjectQuery(user); USER_DEVICE LTR SubjectQuery(user/valor expuesto); USER_VISIBLE_SCREENS LTR SubjectQuery(user)+ApplicationQuery. | `operation`, dirección, tipo/ID opaco, filtros exactos y set completo esperado; Foundry=0. | 286 teóricos (22×13); 22 USER_DEVICE RTL no se consultan, por Q023-24/T071: explicación local, sin SQL/Foundry. Quedan 264 como máximo para 12 direcciones aplicables, antes de `NO APLICA` semánticos. |
| Búsqueda directa Búscame/Buscame | 2 frases × seis cajas = 12 filas: `Búscame <alias de entidad> <ancla sintética>` / `Buscame <alias de entidad> <ancla sintética>` | Búsqueda directa con término; usar anchor sintético único aprobado por Development por caja; no degradar a global | Tipo/ID sintético esperado; filtro de scope; HTTP; Foundry=0 en búsqueda determinista | 12; quedan bloqueadas las filas cuya caja no tenga contrato directo/anchor exacto documentado. |
| Pantallas TURNNO | «¿Qué pantallas tiene TURNNO?»; «traime las pantallas de TURNNO»; «dime las pantallas de TURNNO» | `APPLICATION_SCREEN/LEFT_TO_RIGHT`, filtro exacto TURNNO; comparación en conversaciones independientes | Mismo set autorizado/vacío, intent/filtro correcto, Foundry=0. Un vacío solo pasa con request exitoso y ruta/filtro probados. | 3; las dos formas `traime/dime` se deduplican con filas de la matriz por literal+caja+operación+dirección+anchor. La forma canónica «tiene TURNNO» es adicional salvo coincidencia literal generada. |
| Control positivo TURNNO | «¿Qué pantallas tiene <APP SINTÉTICA CON PANTALLAS>?» | APPLICATION_SCREEN/LTR; app positiva exacta en fixture | Devuelve únicamente sus screens sintéticas; Foundry=0 | 1 fila, adicional si no está ya representada con ese literal+anchor. |
| USER_DEVICE RTL límite | Una pregunta sintética inversa usando la versión/etiqueta TEST/SPEC006QA, sin exponer el usuario | Control de límite Q023-24/T071; no seleccionar/consultar catálogo | Copy aprobado de límite; no usuario; query/Foundry=0 | Máximo 1 control local; no es una dirección relacional ejecutable ni un pass de USER_DEVICE RTL. |

**Conteo T079:** 22×6 globales=132 teóricos; se excluye USER global (22) y Dispositivos globales bloqueados si no se prueba scope sintético, por lo que 110 máximos globales ejecutables. 22×13 direcciones=286 teóricas; USER_DEVICE RTL=22 N/A por límite posterior; 264 máximos en doce direcciones aplicables. Añadir 12 directas Búscame/Buscame, el control TURNNO canónico y positivo (+2), y una comprobación local de límite inverso (+1): **389 máximos T079 candidate-bound** antes de quitar los `NO APLICA` y deduplicar los dos TURNNO relacionales. Las 132 observaciones exploratorias previas no se acreditan y no reducen este denominador. Los listados globales que requieran exposición de datos fuera del fixture sintético quedan BLOCKED; no se ejecutan como si fueran PASS.

## T078 — búsqueda de usuarios sintéticos y erratas

| # | Prompt/acción | Expected y verificación | Estado inicial |
|---:|---|---|---|
| 1 | `Busca al usuario <NAME_SINTÉTICO>` | Un USER ID único por Name, status/Foundry=0, párrafo visible | Ejecutable con fixture aprobado |
| 2 | `Tráeme el usuario de <NAME_SINTÉTICO>` | Mismo ID/set que #1; Foundry=0 | Puede deduplicarse si prompt/anchor/operación idénticos no; normalmente forma distinta |
| 3 | `Traime el usuario <NAME_SINTÉTICO>` | Mismo ID/set que #1; Foundry=0 | Forma distinta |
| 4 | `Tráeme usuarios` | No enviar listado global; documentar BLOCKED por instrucción vigente del PO | BLOCKED, no ejecutar |
| 5 | `Busca al usuario <NAME_SOLO>` | Coincide solo Name, una identidad; Foundry=0 | Ejecutable |
| 6 | `Busca al usuario <USERNAME_SOLO>` | Coincide solo UserName, una identidad; Foundry=0 | Ejecutable |
| 7 | `Busca al usuario <TÉRMINO_EN_AMBOS_CAMPOS>` | Name y UserName mismo ID, count=1 por ID; Foundry=0 | Ejecutable |
| 8 | `Busca al usuario <HOMÓNIMO_SINTÉTICO>` | Dos IDs distintos: pedir solo el dato mínimo; no listar global | Ejecutable si fixture prueba ambos IDs |
| 9 | `Busca al usuario <TÉRMINO_SINTÉTICO_SIN_COINCIDENCIA>` | Query exitosa, resultado no-match; no error enmascarado; Foundry=0 | Ejecutable si exact subject/filter aprobado |
| 10 | Caso de error técnico controlado para el mismo query | Error distingue de cero filas; no inducir cambiando config compartida; solo harness failpoint DEV reversible aprobado por Development | BLOCKED hasta artefacto/harness seguro |
| 11 | `Busca al ussuario <ALIAS_SINTÉTICO> en <APP_SINTÉTICA>` | v5 efectiva, término/filtro preservados, acción/retry esperados, como máximo una llamada agente y un retry de catálogo; resultado real; no placeholder | Ejecutable solo tras smoke same-SHA y telemetría correlacionada |
| 12 | `Busca al ususario <ALIAS_SINTÉTICO> en <APP_SINTÉTICA>` | Igual #11; cambia solo la errata | Igual |
| 13 | `Busca al usuario <NOMBRE_COMPLETO_SINTÉTICO>` | Identidad sintética única por Name; Foundry=0 | Ejecutable |
| 14 | `Busca al usuario <APELLIDO_SINTÉTICO> en <APP_SINTÉTICA>` | Misma persona esperada; filtro exacto conservado; Foundry=0 | Ejecutable |
| 15 | Control filtrado/global restringido al fixture | Exact set sintético, respuesta/DOM real | Filtro ejecutable; global de usuarios BLOCKED, no enviar |

Los marcadores `<...>` se sustituyen únicamente por valores sintéticos exactos de la matriz de Development, confirmados como existentes antes de QA. T078 planea 15 submits; #4 y #10 bloqueados por alcance/harness; los dos typos (#11/#12) ya forman parte de los 15 y no se vuelven a contar. Celdas directas que coincidan con T079 se deduplican con clave `(literal normalizado, caja, operación, dirección, anchor/filtro)`.

## T056 — única consulta focal instrumentada

Solo después de gate fix65 + smoke Development PASS, ejecutar una consulta sintética `¿Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?` en conversación nueva. En la misma correlación, capturar solo flags/hash: request correlation ID; versión efectiva del agente v5; corrección del token typo; término sintético y filtro REVANNCHA preservados (booleans/hash); llamadas Foundry=1 al agente; action `reintentar`; retry de catálogo `ACCEPTED` una sola vez; status HTTP; intent/result groups/items; hash saneado de respuesta y booleano/conteo de párrafo DOM visible. Expected: consulta determinista a catálogo tras un retry aceptado, cero filas por el sujeto sintético no existente, respuesta natural segura/no genérica aprobada y visible; no más de una llamada v5 ni retry adicional. Si UI no expone versión/action/retry, esperar readout temporal de Development con flags allowlisted + correlation ID, sin texto/PII. No repetir fix38 ni usar llamada directa a Foundry. Una sola ejecución focal; no T056/T072/T073 completos por este caso.

## Impacto T072/T073 en la candidata nueva

Conservar T072 PASS 30/30 API y T073 PASS 60/60 Angular exclusivamente en fix36. No transferir. Antes del QA, Development entrega diff/source hashes del fix65; Coordinator/Tester mapean el parser/controller tocado a las celdas `Q023-01..30`. Ejecutar en la candidata nueva solo las celdas que el diff/contratos hagan afectadas, incluyendo directos o límite que cambie; sin repetir 30/60 completos por defecto. Número exacto de retests queda **pendiente del diff de Development**; ningún resultado T072/T073 se mezcla con T079/T078/T056.

## Resumen de conteo y estado

| Bloque | Conteo planificado | Ejecutadas ahora | Bloqueo inicial |
|---|---:|---:|---|
| T079 | 389 máximo; filas N/A/sin exact-set se excluyen con razón por caso | 0 | SHA/manifest+smoke; exact anchors/expected por Development; no usuarios globales |
| T078 | 15 submits planificados; 13 potencialmente ejecutables; #4 global USER y #10 failpoint bloqueados | 0 | SHA/manifest+smoke; synthetic matrix; harness de error solo si existe autorizado |
| T056 | 1 consulta instrumentada | 0 | mismo gate de candidata y smoke; si headers ocultos, trace boolean-only de Developer |
| T072/T073 | solo celdas impactadas por diff | 0 | mapa de impacto Developer; SHA común de candidata |
| **Total fijo conocido** | **405 máximo** (389+15+1), antes de deduplicar T078/T079 y N/A | **0** | T072/T073 se añade tras mapa de impacto; el total único final depende de literal+anchor dedupe |

No contar T066 raw/329 observaciones, exploratorio T079/132, PASS fix36 ni smokes de Development como QA nuevo. Evidencia por nueva candidata en TEST_REPORT/QA_COVERAGE, siempre por caso y package SHA; cualquier fila bloqueada permanece bloqueada sin duplicar consultas.
