# Developer — ampliación HTTP de captura por /chat, T008

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Origen:** asignación del Coordinator en Tribu07 después de la entrega SQL/acciones HTTP. **Alcance:** rama nueva de conversación, gramática y enrutamiento; controlador/repository/SP reales en host loopback y LocalDB propia. No se repitieron los 21 escenarios SQL ni se usaron SECRET, DEV compartida, cuentas reales, navegador o producción.

## Ejecutor y aislamiento

Se añadió `../API_dev/Mantarraya.Auth.Api.Tests/Spec007ChatContractTests.cs`, parcial de `Spec007FinalProviderTests`, y dos entradas opt-in:

- `--spec007-provider-chat-local`: instala el esquema final real y ejecuta solo P024, la ampliación completa de /chat.
- `--spec007-provider-chat-fix-local`: instala el mismo esquema y ejecuta solo inicio/captura, rechazo de extras raíz y enrutamiento ordinario, para el retest del defecto encontrado.

El resto de los casos SQL/acciones no se ejecuta en esos modos. Cada ejecución crea una base GUID propia y una instancia Kestrel loopback efímera. Conserva el controlador/repository reales y la policy normal. La autenticación sintética está confinada al ensamblado de pruebas; no toca el login de ELFARO.

Además del bootstrap oficial de historial ya documentado, la rama ordinaria usa los cuerpos originales de `Chat_GetConversation` y `Chat_ContextGet` y la tabla de contexto del SQL oficial de SPEC005. No se finge un resultado de SQL para comprobar el enrutamiento. Un clasificador espía cuenta llamadas y lanza una excepción controlada cuando se alcanza el camino ordinario; por tanto, su 503 esperado demuestra la ruta ejecutada y **no disponibilidad real de Foundry**.

Migración fijada por snapshot: SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. El esquema se aplica antes de las comprobaciones HTTP en la base nueva; ninguna operación escribe en DEV.

## Primera ampliación real

Informe: `DEV-provider-draft-tests/provider-F9062769-run10-chat.json`. **20 solicitudes HTTP**, 19 con estado/código esperado; P024 conservó FAIL por un defecto real en C017. El ejecutor también comprobó estado de operación, valores válidos y revisión mediante el SP real de STATUS después de cada solicitud.

| Caso | Entrada / comprobación | Resultado inicial |
|---|---|---|
| C001 | Comando exacto con metadata v1 crea CAPTURING/vista/operación, sin clasificador | PASS |
| C002 | Código y nombre juntos generan READY con ambos valores | PASS |
| C003 | Código etiquetado dos veces pide aclaración sin cambiar valores ni revisión | PASS |
| C004 | Cadena JSON entre comillas malformada no cambia valores ni revisión | PASS |
| C005 | Nombre faltante →422 FIELD_REQUIRED, código válido conservado | PASS |
| C006 | Nombre separado completa READY preservando código | PASS |
| C007 | Código de 51 UTF-16 →422 FIELD_TOO_LONG, conserva nombre | PASS |
| C008 | Corrección solo del código vuelve a READY | PASS |
| C009 | Nombre de 101 UTF-16 →422 FIELD_TOO_LONG, conserva código | PASS |
| C010 | Recorte de extremos U+0020 y valores exactos | PASS |
| C011/C011R | Código duplicado CI_AS/inactivo →409 CODE_EXISTS con snapshot y nombre válido; reparación posterior | PASS |
| C012/C012R | Nombre duplicado CI_AS/inactivo →409 NAME_EXISTS con snapshot y código válido; reparación posterior | PASS |
| C013 | Valores JSON quoted conservan `|`, comillas escapadas y etiquetas Código/Nombre dentro del valor | PASS |
| C014 | Tabulaciones en extremos de valores no se recortan como si fueran U+0020 | PASS |
| C015 | Metadata versión2 →400 UNSUPPORTED_VERSION sin nueva operación | PASS |
| C016 | Propiedad desconocida en metadata →400 INVALID_REQUEST sin mutación | PASS |
| C017 | `actor`/`isActive` desconocidos en raíz deben rechazarse antes de iniciar | **FAIL:** se ignoraban y se creaba otra operación |
| C018 | Consulta ordinaria en la misma conversación con alta abierta sigue ruta previa; no cambia campos/revisión | PASS |

La comprobación de ausencia de mutación después de metadata inválida también detectó la operación extra de C017. El fallo no se ocultó ajustando expectativas. Backend añadió captura de propiedades desconocidas en `RagChatRequest` y su validación solamente en el flujo nuevo, conservando la compatibilidad del camino anterior de consultas.

## Retest focal del defecto y su impacto

Informe: `DEV-provider-draft-tests/provider-F9062769-run11-chat-fix.json`, proceso exit **0**, P024 PASS. Se ejecutaron **4/4 solicitudes correctas**: C001 inicia, C002 captura READY, C017 ahora devuelve400 INVALID_REQUEST sin otra operación ni cambio de valores/revisión y C018 mantiene el camino ordinario y su estado anterior.

No se afirma una segunda ejecución completa de las 20 solicitudes: los 19 escenarios previos no afectados conservan su evidencia de run10 y C017 tiene el retest propio. Ambas ejecuciones observaron cero llamadas del clasificador durante la captura y una llamada del espía al enviar la consulta ordinaria. La última mejora del registro del ejecutor guarda explícitamente el contador observado en lugar de un cero literal; no cambia el protocolo ni las aserciones.

`DEV-provider-draft-tests/cleanup-chat-verification.json` acredita de forma independiente que las dos bases exactas de run10/run11 ya no existen. Los hosts se detienen y disponen en `finally`; no queda sesión autenticada transferida a otros ejecutores.

## Reproducción

Desde la raíz, usar una ruta nueva de reporte; el ejecutor se niega a sobrescribir:

```powershell
dotnet run --no-restore --project ../API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --spec007-provider-chat-local ../API_dev handoffs/007-alta-compania-chat/evidence/<reporte-nuevo>.json
```

El cuarto argumento opcional fija el snapshot SQL por path. Los comandos efectivamente ejecutados usaron el snapshot `DEV-provider-draft-tests/001_CompanyRegistration-F9062769E9A1.sql` y las rutas nuevas run10/run11 indicadas. El modo `--spec007-provider-chat-fix-local` reproduce el retest focal.

## Huellas y límites

| Fuente / artefacto | SHA-256 |
|---|---|
| Spec007ChatContractTests.cs, fuente actual | `F725F1CBB62DAA86CD25F89A1D4AF9D18EE77C1AB619C2CB1CCEF3C32FD7CE69` |
| Spec007FinalProviderTests.cs, fuente actual | `F4DE224C0D5430629D450366A7DC31D2DD13BC979DD0A62CB71814A1082ADCA2` |
| Program.cs de pruebas | `847BBF4A8B82D57496079A320651E38A1B4D8CDF3FC518CC38D13597D44FB184` |
| API assembly observado en run11 | `247B188E046283284839692CF2114B3DE0D042E9D77EE1F0164560C8E7537E2A` |

Se preserva sin reescribir la entrega previa `DEV-B002-provider-tests-20261207.md`. Esta ampliación acredita la captura tipada y su gramática en HTTP aislado; no es QA independiente, no prueba Google ni las dos cuentas de SECRET y no valida un modelo Foundry remoto. Tampoco reemplaza el recorrido Angular ni la aceptación de los 24 AC. Los cambios de producto fueron realizados por Developer backend; este ejecutor solo modificó pruebas y evidencia propia.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Incorporar ampliación T008 a la candidata | Coordinator | Captura/enrutamiento real comprobados; C017 corregido y retestado | Enlazar run10/run11, sus límites y huellas con la entrega B002 |
| Congelar código probado del API | Developer | Contrato HTTP y captura aislados acreditados | Empaquetar la fuente corregida; retestar solo cambios posteriores afectados |
| Validar conversación desde Angular | Tester | Pendiente de candidata y entorno DEV preparados | Repetir los casos independientes desde el IAB de este chat con identidades aprobadas |
