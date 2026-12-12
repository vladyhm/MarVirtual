# Revisión Tester del proveedor AC17, previa a DEV

**Productor:** Tester `tester_spec007_provider`, mismo chat. **Fecha/zona:** 2026-12-08, America/Mexico_City; hora de entrega en la llamada/handoff de este informe. **Asignación:** revisión del proveedor y cleanup antes de recibir GO exclusivo. No se ejecutaron tests, SECRET, API, SQL DEV, Run o Reset durante esta revisión.

**Fuentes revisadas y recalculadas:**

| Fuente | SHA-256 |
|---|---|
| `specs/007-alta-compania-chat/tests/Invoke-Spec007DevRace.ps1` | `651A451F9DC29AD6A0518DC74ED62F1AD20C62C6408B9CE0297BBD62C8055E4D` |
| `specs/007-alta-compania-chat/tests/Spec007DevRace.Core.ps1` | `BE9F42B08C2D83D7F607F1D9069979662E62D491514FFB2B969B30FB6EC77DCF` |
| `DEV-AC17-cleanup-review-20261208.md` | `7D28B46619EC1973DA26638220406E6AFD95175F10DB8D4CF8FB6284C5C4EEB1` |

Se leyeron íntegramente wrapper/core y los informes `DEV-AC17-race-implementation-20261208.md`, cleanup y `DEV-race-helper-freeze-20261208/receipt.json`, además del driver local y entrada C# de pruebas. Los10/10 aislados y las cuatro bases retiradas son evidencia Developer revisada; no se presentaron como ejecución Tester ni se repitieron sin causa.

## Dictamen de revisión

**Pendiente de resolver el anclaje de la conversación protegida antes del GO DEV.** El resto del mecanismo revisado concuerda con el alcance de carrera/cleanup declarado. No existe todavía PASS funcional AC17 DEV de este Tester.

El wrapper fija `TEST-live-ui-20261208/fixture-manifest.json` como manifiesto principal y toma de él la conversación protegida. `Race-Preflight` exige que esa conversación sea la más reciente del propietario. El handoff actual informa un fixture nuevo AC16/PFAULT y conversaciones nuevas; por ello, la referencia anterior puede dejar de ser la más reciente o haber sido podada aunque el basal nuevo esté limpio. Esto produciría `PROTECTED_HISTORY_NOT_MOST_RECENT` sin que sea un fallo de la carrera del producto.

Se comunicó a Coordinator y al preparador antes de ejecutar. Debe acreditarse que el anclaje sigue siendo el vigente o permitir, de forma acotada y revisada, el manifiesto actual RESET de esa ventana, con las mismas guardas de evidencia/destino/actor/app/digest y conversación. No sobrescribir el Run396 ni seleccionar automáticamente un historial ajeno. El ajuste afecta preparación de prueba, sin cambiar autorización, ambiente o alcance del producto. Después procede verificar únicamente esa diferencia y su prueba focal, no repetir necesariamente los10 casos.

## Aspectos conformes en la fuente revisada

- Lector de encabezados exactos; Preflight/Verify/Reset consumen solo userName QA. Run usa el login normal A-CHAT en memoria, comprueba ID/aplicación y hace logout en finally. No escribe credenciales/tokens a manifiesto, argumentos o salida.
- SQL y proxy fijos; SET7 y policy/SP normales. Preflight requiere5 compañías/10vínculos por contenido/digest, pending0 y manifiesto principalRESET. Una fixture PFAULT viva impide comenzar.
- Dos conversaciones propias reutilizadas en dos rondas; cuatro propuestas con nonce/request persistidos antes de BEGIN. IDs y resultados se recuperan por actor/app+nonce/request exactos, sin búsqueda por prefijo.
- Dos HttpClients distintos se liberan de una misma barrera. Cada ronda exige200 ganador/409 perdedor, errorCode/Name correcto, una fila por clave y conservación del otro campo del perdedor. La barrera acredita concurrencia de envío HTTP; no se afirma medir el instante físico de entrada de las conexiones SQL del API.
- Verify conserva identidad, contenido, resultado y huellas de ocho proyecciones de acceso. GeneralCompanies excluye únicamente los ganadores acreditados; ningún vínculo nuevo. Cancelación del perdedor mediante la API normal.
- El cleanup normal usa SERIALIZABLE y IDs verificados. Rechaza triggers no revisados, cascadas, FK no soportada, referencias ajenas, vistas u operaciones no trackeadas y cambios de contenido. Elimina operaciones/vistas/ganadores exactos; la detección posterior de una FK revierte también las eliminaciones ya hechas en esa transacción.
- Antes del commit, comprueba basal/hash, owned0 y conservación de conversaciones/mensajes/contextos propios. No elimina esos históricos ni toca el historial protegido. Owned0 significa compañías/vistas/operaciones; los dos históricos quedan sujetos a la política normal posterior.
- Commit o recibo incierto conserva RESET_PENDING; una respuesta perdida de BEGIN/CONFIRM se reconcilia por nonce/request/resultado, sin crear otra operación a ciegas. Si queda un archivo `.pending` no resuelto, el guard de escritura detiene la continuación en lugar de borrar evidencia automáticamente.

## Precisión de la recuperación del recibo

La rama de recuperación `RESET_PENDING` confirma que no quedan objetos propios/otras vistas de esas conversaciones y que los hashes basales coinciden. En esa rama no vuelve a comparar las huellas del historial que comprueba el Reset normal. El campo de resumen `RetainedQaHistories` cuenta IDs del manifiesto, no consulta nuevamente el número real de conversaciones.

No implica borrado de históricos por el helper, pero limita lo que puede afirmarse sobre su retención al recuperar un recibo: debe describirse como conteo de referencias, o verificarse explícitamente si se pretende reportar retención efectiva en esa rama. La prueba local de recuperación conservada no inyectó desaparición/cambio del historial. Esta precisión no exige repetir toda la suite ni bloquea por sí sola el camino normal de Run/Verify/Reset, donde sí existen los checks transaccionales.

## Siguiente acción

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar o actualizar anclaje vigente | Developer | Revisión encontró dependencia concreta del manifiesto anterior | Coordinar la ruta RESET actual con Coordinator; conservar Run396 y probar solo el guard afectado |
| Precisar recuperación de recibo | Developer | Límite documental identificado | Aclarar conteo de referencias frente a retención real o reforzar solo esa comprobación |
| Entregar GO exclusivo | Coordinator | Pendiente de fuente revisada y basal/PFAULTlimpio | Proporcionar ruta/candidata/ventana concretas, sin propuestas ajenas ni Enviar concurrente |
| Ejecutar AC17 y cleanup propios | Tester | No ejecutado en esta revisión | Tras conformidad y GO, conservar resultados de ambas rondas y verificar Reset exacto; no sumar pruebas Developer como propias |

## Resolución focal y ejecución posterior

**Registro:** 2026-12-08, America/Mexico_City, después de la lectura basal propia01:38. La versión inicial de este dictamen se conserva en `TEST-AC17-dev-20261208/TEST-AC17-provider-review-v001.md`.

Developer entregó wrapper SHA `1EC4D3E60A0FE9A3EFCC169B88DA177E4EA17E1E35ABEC5A82E2A75192FDAF1E`, core BE9F sin cambios y selftest focal6/6 de preparación. Tester revisó únicamente el delta: `ProtectedManifestPath` acotado permite seleccionar el manifiesto actual RESET, valida versión/destino/actor/app/digest/IDs y fija esa misma conversación para Verify/Reset posteriores. El original Run396 queda intacto. El nuevo resumen usa `ManifestConversationCount`/`MANIFEST_ONLY` y distingue la comprobación de historia en Reset normal frente a recuperación de recibo. Las dos observaciones anteriores quedaron resueltas para el uso previsto; no se repitieron los10/10 técnicos sin cambio del core.

**Revisión conforme y GO recibido:** Coordinator cedió exclusividad concreta sobre `TEST-live-recovery-20261208/fixture-manifest.json`, con basal/PFAULT limpios. La ejecución propia posterior completó Preflight, Run, Verify, Reset NORMAL y lectura basal independiente, todas PASS. Dos rondas reales DEV una fila por clave/otro campo conservado, Reset5/10/owned0 y dos históricos reales más uno protegido acreditados. Detalle y límites en `TEST-AC17-dev-20261208.md`. No se convierte retrospectivamente esta revisión inicial en prueba funcional: se conserva y se enlaza la ejecución nueva separada.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar AC17 | Coordinator | Revisión corregida y ejecución propia DEV PASS | Integrar E-ISO previo y DEV nuevo, sin requisito Angular adicional para esta fila |
| Continuar pendientes de SPEC007 | Tester | Exclusividad devuelta, carrera limpia | Ejecutar solo las siguientes asignaciones disponibles; no repetir carreras ya acreditadas |
