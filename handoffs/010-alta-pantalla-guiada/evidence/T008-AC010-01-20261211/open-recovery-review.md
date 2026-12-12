# SPEC010 T008 — preparación de lectura para Open no correlacionado

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Responsable/HMS:** Developer · `PREPARATION_ONLY / NOT_EXECUTED`  
**Alcance:** revisión offline de esquema, fuentes y artefactos del intento; no SQL/preflight, login, HTTP, Open, Cancel ni cleanup.

## Hallazgo estático

El draft T006 define `MARVIRTUAL.ScreenRegistrationOperations` con `OperationId`, `UserId`, `SessionApplicationId`, `CreationRequestId`, `ConversationId`, `ViewId`, `TargetApplicationId`, `Code`, `Route`, `Title`, `SortOrder`, `CurrentStep`, `Status`, `Revision`, `CreatedAtUtc`, `ResultScreenId`. `CreatedAtUtc` se inicializa con `SYSUTCDATETIME()`. `ScreenRegistration_Open` inserta una operación inicial `PENDING`/`APPLICATION` con `TargetApplicationId`, Code/Route y opcionales NULL, Revision 1. El contrato local hace que el API derive `UserId` y contexto de claims autenticados; A-CHAT corresponde a `vladyhm@gmail.com` y la aplicación de sesión es ELFARO.

La equivalencia de `Email` y `security.Users.Id` aparece en las migraciones estáticas SPEC003 (`SELECT @UserId=Id FROM security.Users WHERE Email=@OperatorEmail`). No se leyó el esquema vivo en este despacho.

## Ventana y consulta propuesta

El intento dejó `result.json` con `LastWriteTimeUtc=2026-12-11T15:20:40.3524087Z`, pero no registra el instante del click ni del response Open; esa hora es solo la escritura del archivo después del cierre. No hay en los artefactos locales un intervalo exacto del evento. Por instrucción, no se inventa una ventana. El SQL adjunto deja `@OpenStartUtc`/`@OpenEndUtc` NULL y se detiene hasta que un registro confiable aporte límites comprobados. Con una ventana corroborada, los filtros serían actor A-CHAT, contexto ELFARO y forma inicial PENDING/APPLICATION/revision 1. La salida sería solo el conteo y cuatro IDs en prefijo/sufijo; no leería proposal payload ni otras filas.

## Riesgo de falso positivo y límite

Aunque se obtuviera una ventana comprobada, otra operación PENDING de A-CHAT en ella y con la forma inicial podría coincidir. `CandidateCount=1` sería candidato acotado, no correlación inequívoca con el click perdido; más de una fila prueba ambigüedad y cero filas puede significar ventana incorrecta o que Open no persistió. Los IDs truncados tampoco bastan para STATUS/Cancel. La consulta no autoriza otra lectura con IDs completos ni Cancel/delete. Mantener datos intactos hasta revisión y autorización; nunca cancelar/borrar por timestamp solo.

## Estado

PO autorizó después una única lectura exploratoria con la ventana aproximada ±2 min basada en `result.json`. Preflight estándar fresco PASS: `MarVirtualDb_Dev` / `marvirtual_dev`, exit 0. Se ejecutó la consulta ajustada en `open-recovery-readonly-review.sql` una sola vez; el wrapper devolvió `READ_ONLY_QUERY_FAILED=SANITIZED_FAILURE`, sin CandidateCount ni IDs. El helper agrupa error SQLCMD y validación de forma de salida, así que no se puede discriminar la causa; no significa cero candidatos. No hubo DML, Cancel, borrado, HTTP ni otro Open. No se reintentará. E2E sigue `BLOCKED_UNCORRELATED_OPEN`, posible operación PENDING no limpiada; no hubo Screen Confirm ni inserción verificada.

## Continuación autorizada — diagnóstico de forma de salida (2026-12-11)

Tras la autorización PO para una única repetición de la lectura, se verificó localmente que el cambio al helper solo agrega registro allowlisted de etapa y metadatos numéricos/saneados; no modifica la consulta ni la conexión. Helper `open-recovery-query.mjs` SHA-256 `9390E8C1567F3EC7A0691A025B84F9C47FB29A82A18BF2691E6AF7D08755AF14`; SQL SHA-256 `C55EB6944EB9020D6E32F46A56072691FED7CF28492C85F59A802952784C7042`.

Preflight SQL estándar fresco PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). La única consulta terminó `STAGE=OUTPUT_SHAPE CODE=OUTPUT_SHAPE_INVALID`. Esto indica que el proceso SQLCMD resolvió sin rechazo de ejecución, pero la salida no cumplió la forma que el helper acepta. No se obtuvo `CandidateCount` ni IDs; no se infiere cero filas ni existencia de candidato. No hubo reintento, Open, Cancel, cleanup ni escritura SQL. La evidencia permite discriminar el fallo de forma del parser frente a una excepción de ejecución SQLCMD, pero no revela el contenido ni causa concreta de la salida inválida. Se detiene aquí.

## Reanudación autorizada — parser y lectura única (2026-12-11)

Por autorización posterior del PO, se endureció únicamente el parser local, sin cambiar el SQL, sus filtros/ventana ni el allowlist de salida. El parser separa cinco columnas por `|`, valida conteo decimal, acepta exactamente cuatro fragmentos saneados cuando el conteo es 1 y exige fragmentos vacíos para conteo 0 o múltiple. El delimitador interno entre prefijo/sufijo acepta caracteres no hexadecimales, por lo que no depende de que la elipsis se conserve como Unicode; la salida sigue limitada a fragmentos de IDs.

Verificaciones locales: `node --check` para helper y parser PASS. Casos sintéticos PASS: 0, 1, múltiple, separador Unicode, mojibake/reemplazo, filas malformadas y filas de resultado duplicadas. Parser SHA-256 `2014705AE833883AF0828269132BBE9FF2839C1C47E43280B64CD12B45E8C6B2`; helper SHA-256 `FD50414DE268CDD880D379FFC75ECD0D0B3973B64A79EC971BFB5E9BF05263DF`; SQL sin cambios SHA-256 `C55EB6944EB9020D6E32F46A56072691FED7CF28492C85F59A802952784C7042`.

Fresh SQL preflight PASS: `MarVirtualDb_Dev`, `marvirtual_dev`, exit 0. La única lectura autorizada terminó correctamente y reportó `CandidateCount=1`. Los únicos datos emitidos fueron fragmentos: OperationId `1BC8BF47…3953`, CreationRequestId `EA66A968…0584`, ConversationId `21A7FB30…BF6C`, ViewId `F0D9E69C…DD0C` (el separador apareció como carácter de reemplazo en la consola; los IDs completos no se recuperaron ni imprimieron). Esto identifica un candidato acotado, no demuestra por sí solo que sea el Open perdido. No se ejecutó otra consulta, Open, Cancel, cleanup ni escritura SQL; la operación queda sin acción hasta decisión/revisión posterior.

## Reanudación autorizada — verificación exacta y guard (2026-12-11)

El PO autorizó una lectura mínima con los mismos filtros/ventana para recuperar IDs completos solo en memoria, seguida únicamente de Cancel HTTP y postcheck si todos los guard pasan. Preflight fresco PASS: `MarVirtualDb_Dev` / `marvirtual_dev`, exit 0. La consulta única devolvió `CandidateCount=1`, pero el resultado no pasó el guard local de concordancia exacta de fragmentos y/o estado inicial (`PENDING` / `APPLICATION` / revisión 1). El recibo deliberadamente no discrimina cuál condición falló y no conserva ni expone IDs completos. Por tanto no se abrió sesión A-CHAT ni se llamó el endpoint Cancel; tampoco hubo postcheck, escritura SQL o cleanup. El candidato permanece sin acción y no se repetirá la lectura bajo esta autorización.

Consulta de verificación exacta SHA-256 `46EE7DC5B73CB65AFA1CCE22F17B000234EC8A9820F7A3937D2463F8A7E423D5`; wrapper de recuperación SHA-256 `C844DF25F794B1047E66F5B657C885490A47DF2FFCF4DA2B2CAB82448C02ED75`; query del postcheck exacto SHA-256 `94D18369332DAB486FF824B184F582D6C32E42FCCADCA86AA4DEE671D9956D3F`. La lectura conserva la misma ventana y predicados del lookup aprobado; solo cambia la proyección para devolver IDs ASCII completos y estado necesario para el guard. No incluye payload ni escrituras.

## Última continuación autorizada — Cancel ambiguo, sin postcheck (2026-12-11)

El PO autorizó aceptar el único candidato de la ventana y completar lectura de IDs, Cancel exacto y postcheck. El wrapper local dejó de comparar contra fragmentos históricos; conserva validación de GUID, conteo único y estado/paso/revisión requeridos. `node --check` PASS. Fresh preflight PASS (`MarVirtualDb_Dev` / `marvirtual_dev`, exit 0). La única lectura volvió a devolver una fila y pasó esos guards; IDs completos permanecieron solo en memoria y no se registraron.

Se inició la sesión con `runLocalQaCase` A-CHAT y la llamada al servicio Angular existente para `POST /api/RAG-MarVirtual/screen-registration/v1/cancel`. El escenario acabó con `CANCEL=AMBIGUOUS SETUP=UNKNOWN AUTH=NOT_VERIFIED`; no se obtuvo status HTTP ni respuesta verificable. El recibo no permite determinar si Cancel llegó al API ni si la cancelación se aplicó. Conforme al gate, no se ejecutó postcheck ni SQL manual, no hubo reintento y no se hizo DELETE/DML. Estado final de esa operación: cancelación indeterminada; no atribuir CANCELLED ni limpieza.

Wrapper final SHA-256 `E17C0DEB567D2DD8E63A3F470A7F37FA9878AB10C390823C86A071141B37BB9A`; query de identificación SHA-256 `46EE7DC5B73CB65AFA1CCE22F17B000234EC8A9820F7A3937D2463F8A7E423D5`; query de postcheck no ejecutada SHA-256 `94D18369332DAB486FF824B184F582D6C32E42FCCADCA86AA4DEE671D9956D3F`.

## Reconciliación final autorizada — estado terminal y postcheck (2026-12-11)

El PO autorizó la recuperación exacta del candidato, incluyendo aceptar la ventana aproximada, leer IDs completos solo en memoria, cancelar si permanecía PENDING y verificar por esos IDs. El helper se ajustó para capturar fallos dentro del callback y reportar solo etapa, requestObserved y HTTP status allowlisted; IDs completos y cuerpos nunca salen a logs. `node --check` PASS. Preflight SQL fresco PASS (`MarVirtualDb_Dev` / `marvirtual_dev`, exit 0).

La única lectura con los filtros originales de actor A-CHAT, contexto ELFARO, ventana aprobada, campos iniciales nulos y revisión 1 devolvió exactamente una operación y estado `CANCELLED`. Como ya estaba terminal, no se abrió sesión A-CHAT ni se repitió Cancel. El postcheck read-only, limitado a OperationId/ConversationId/ViewId exactos, devolvió operación 1, `CANCELLED`, CurrentStep `APPLICATION`, ResultScreenId NULL, pantallas relacionadas 0, conversaciones 0 y mensajes 0. Postcheck PASS. Los IDs completos permanecieron en memoria y no se registraron. No hubo Open, Capture, Confirm, Cancel adicional, DML/DELETE ni otra consulta.

La lectura confirma el estado `CANCELLED` y el postcheck sin filas asociadas. No atribuye causalmente ese estado al intento Cancel previo cuyo recibo fue ambiguo; sí resuelve el estado actual del candidato sin una segunda cancelación. Helper final SHA-256 `89AFA624051B3D7DDF05F1BF1553181AFCD0CFA20F75DFF0443B720EADC463BD`; query identificación SHA-256 `4C892018CC43A59A5AFE358E2665D24C02A554B9881A815C03F461627834A3A2`; query postcheck SHA-256 `656854D19B61759F10F85017ACBA7FE177E59E2B68331ADB4559341C10E96155`.
