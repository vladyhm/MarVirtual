# Reporte Development — SPEC 012 Alta guiada de usuarios

- **SPEC / bloque / Tasks / ejecución:** SPEC012, TP-012-01 (T021 E2E focal), ejecución DEV y preparación de handoff.
- **Nivel:** L3.
- **Autor, fecha y zona:** Faro Developer; 2026-12-13, America/Mexico_City.
- **Autorización, alcance, destino y límites:** `AUTHORIZATIONS.md` registra la aprobación del PO del 2026-12-13 para implementar SPEC012 en MarVirtualWeb y API_dev, consultar/escribir SQL DEV según alcance y publicar solo en DEV tras superar gates. Este reporte concilia recibos locales y resultados del historial de ejecución descritos abajo; no repite operaciones. Producción, commit y push excluidos. `Program.cs` y cambios ajenos de API_dev se preservan.
- **HMS:** `CURRENT_TASK.md` aún indica `PAUSED_FOR_EXTERNAL_DIFF_REVIEW`, que no hubo build, pruebas de producto ni despliegue, y que los archivos externos no están verificados. Eso contradice los resultados históricos de build, tests, SQL y publicación registrados en este reporte, así como el recibo local T021. El HMS no se modificó; Coordinator debe conciliar esa diferencia.
- **Archivos modificados e historial:** únicamente este `DEV_REPORT.md` se editó para esta entrega. No se modificó SPEC, Plan, Tasks ni CURRENT_TASK; no se tocó API_dev.
- **API compartida:** el historial de ejecución registra build del staging con 0 errores y pruebas contractuales abajo. No se volvió a consultar Git de API_dev; commit/estado Git `NO_VERIFICADO` en este turno. CURRENT_TASK documenta cambios preexistentes/no atribuibles en `Program.cs`; se preservan.
- **Candidato DEV:** `SPEC012-candidate-20261213.tar.gz`, SHA-256 `36E432979E081517BB2C450C87F3FF8A00906CD4FD3B8CCBC5D54BBAA4BEA9C8`. El SHA coincide con el `candidateSha256` del recibo local T021 final.
- **Telemetría:** `NO_DISPONIBLE`.

## Candidato, publicación y preflight

- **Build/API staging:** según el historial de ejecución de Development, build terminado con 0 errores. El log de build no está entre los recibos locales inspeccionados en esta tarea; resultado documentado desde el historial.
- **Contrato API:** según el historial, `--spec012-user-registration-contract D:\Proyectos\API_dev` terminó `23/23 PASS`.
- **Angular:** según el historial, `user-registration-flow.spec.ts` terminó `3/3 PASS` y `npm run build` terminó exit 0.
- **SQL DEV:** el historial registra preflight autenticado PASS y migración `APPLIED`, exit 0. La verificación/rollback posterior reportó que los objetos estaban ausentes al terminar el ensayo. No se repitieron preflight, SQL ni rollback para este reporte. El CURRENT_TASK previo solo documenta inspección de metadatos y contradice esta ejecución; Coordinator debe conciliar el HMS con el recibo original.
- **Publicación DEV:** el historial registra `Preparar` con generación de imagen y `Enviar` ejecutado en DEV para el paquete SHA indicado. Tras un `curl 52` transitorio, el estado quedó saludable y Swagger en `127.0.0.1:15009` respondió HTTP 200 con 7 rutas `user-registration/v1`. No se hizo smoke funcional aparte de T021 y no hubo publicación a producción.
- **Recibos locales:** T021 final y cleanup confirman el caso focal y sus correlaciones, pero no reemplazan los logs de build, contrato, publicación o SQL. Estos últimos resultados se atribuyen al historial de ejecución de Development, no a una lectura directa de sus logs en esta tarea.
- **Login A-CHAT:** existe `evidence/qa-login/login-2026-12-14T03-18-27-540Z/result.json` con formulario/login/My Screens/History 200 y logout/context-clear completados. El nombre usa UTC; convertido a America/Mexico_City corresponde al 2026-12-13 21:18:27, por lo que la evidencia sí cae en la fecha de este reporte. Es un recibo de login/preparación y no acredita QA global.

## Resultados de Development

| Verificación | Resultado | Evidencia/productor y límite |
|---|---|---|
| Build API staging | `PASS`, 0 errores | Historial de ejecución Developer; log no encontrado en los artefactos locales inspeccionados. |
| Contract test API | `PASS`, 23/23 | Comando `--spec012-user-registration-contract D:\Proyectos\API_dev`; historial Developer, log no encontrado localmente. |
| Angular unit test | `PASS`, 3/3 | `user-registration-flow.spec.ts`; historial Developer, log no encontrado localmente. |
| Build Angular | `PASS`, exit 0 | `npm run build`; historial Developer, log no encontrado localmente. |
| SQL preflight | `PASS` | Historial Developer; no repetido. CURRENT_TASK previo no concilia este resultado. |
| Migración SQL DEV | `APPLIED`, exit 0; verificación/rollback dejó objetos ausentes | Historial Developer; no repetido. CURRENT_TASK previo contradice la aplicación. Sin lectura de valores de contraseñas, hashes ni salts. |
| Preparar / Enviar a DEV | `PASS` según historial | Paquete con SHA exacto arriba; hubo `curl 52` transitorio, luego Estado saludable y Swagger 200/7 rutas. No producción. Recibo original no inspeccionado en este turno. |
| Smoke funcional | `NO EJECUTADO` como fase separada | T021 es una verificación E2E focal; no se le atribuye cobertura de smoke global. |
| T021 / TP-012-01 E2E | `PASS_FOCAL_DEV` | Recibo local `evidence/T021-e2e-final-result.json`; SHA candidato coincide. Open, Capture, Roles y Confirm 200; `COMMITTED`; password no presente en transcript; login/My Screens 200; pantalla esperada visible y ajena ausente. No es QA independiente ni PASS global. |
| T021 postcheck/cleanup | `PASS` | `evidence/T021-cleanup-result.json`: fixture propio, postcheck previo consistente, cleanup transaccional, cero filas objetivo tras cleanup y cero filas relacionadas inesperadas eliminadas. |

## T021: recorrido y retrabajo del harness

El recibo final `evidence/T021-e2e-final-result.json` declara `PASS_FOCAL_DEV` para la candidata indicada. El flujo creó una cuenta sintética, capturó datos, seleccionó HINEBA/HINVENTAS y confirmó; el post-login mostró `ConsultaCatalogo` y no mostró `CatalogoFamilias`. El recibo informa logout 200 y `cleanup=CLEANED`. No se incluyen valores de contraseña, hash ni salt.

Los intentos preliminares están documentados como retrabajo y no como fallos del producto: `T021-e2e-result.json`, `T021-e2e-retry-result.json` y `T021-e2e-recovery-result.json` terminan `PARTIAL`, sin confirmar la cuenta y con `NO_CONFIRMED_ACCOUNT`; el retry se detuvo en `CAPTURE_PASSWORD`. `T021-interrupted-operation-cancel.json` registra Cancel 400 y logout 200; los recibos `...cancel-retry.json` y `...cancel-retry-2.json` registran cancelación 200/CANCELLED y logout 200. El recibo final posterior acredita el E2E completo y el cleanup exacto. No se reejecutó el harness para preparar este informe.

## Handoff y estado propuesto

- T021 queda `PASS_FOCAL_DEV`, limitada al caso y a la candidata identificada.
- Build, contrato, unit test, build Angular, migración y publicación DEV se consignan como resultados del historial de ejecución; faltan los logs/recibos primarios locales para que Coordinator los concilie con el HMS.
- El paquete contiene una ruta API de registro nueva. El smoke/QA L3 y la preparación reproducible de casos positivos/negativos no se declaran completados por este reporte.
- `CURRENT_TASK.md` debe ser conciliado por Coordinator con los resultados anteriores y con la preservación de `Program.cs`/cambios ajenos. **No se cambia a Tester desde Development**; la asignación ocurre tras la conciliación y los gates L3 por Coordinator.
- **Estado propuesto:** resultados Developer parciales con T021 `PASS_FOCAL_DEV`; handoff a Tester `PENDIENTE DE CONCILIACIÓN DEL COORDINATOR`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Conciliar los recibos/historial de build, contrato, Angular, SQL y publicación con CURRENT_TASK; confirmar el alcance del candidato y los gates L3 | Coordinator | Pendiente; no repetir T021 ni las operaciones SQL/publicación ya realizadas | Ninguna adicional registrada |
| Completar cualquier gate de preparación que Coordinator identifique como faltante, usando recibos existentes | Developer | No iniciar otra operación hasta instrucción concreta del Coordinator; no repetir SQL, login ni deploy para este reporte | Ninguna adicional registrada |
| QA L3 independiente | Tester | No iniciado; esperar handoff explícito del Coordinator | No aplica |

Este reporte separa hechos del historial de ejecución de recibos locales directamente inspeccionados. No modifica SPEC, Plan, Tasks ni CURRENT_TASK.

## T023 / TP-012-02 — reutilización de cuenta existente

- **Ejecución:** 2026-12-13, America/Mexico_City; Developer; candidata declarada SHA-256 `36E432979E081517BB2C450C87F3FF8A00906CD4FD3B8CCBC5D54BBAA4BEA9C8`. Runtime tag/digest no se observó independientemente.
- **Dictamen:** `PASS_FOCAL_DEV` para TP-012-02. En la operación final, la Review marcó cuenta existente, no solicitó Nombre/Teléfono/Contraseña y permitió elegir HINVENTAS, distinto de HINADMIN. Confirm de la segunda operación fue HTTP 200/COMMITTED y devolvió la misma UserId. El postcheck comparado con el baseline confirmó un solo User/perfil y una membresía HINEBA, dos Roles (incluido el Role previo), cero Roles de otras aplicaciones y perfil/activación estable; el cleanup transaccional con ownership guards terminó con cero User/memberships/roles/tokens. Esto acredita reutilización y conservación de accesos/perfil para este caso focal.
- **Intentos previos y límites:** los primeros intentos parciales se conservan como retrabajo; el recibo final sí acredita la operación de reutilización anterior. Runtime tag/digest del binario no fue observado independientemente; la candidata SHA fue declarada por el handoff. El dictamen es Developer focal, no QA L3 ni independencia Tester.
- **Evidencia:** `evidence/dev/T023-existing-user-idempotency-final-result-20261213.json` (Review existente, segunda asignación, mismo usuario, baseline/postcheck y cleanup cero; SHA-256 `9316B04412E1A6D95518ADC3BB7E83EBF2B2D5C4999E379966D47185AC533508`); los intentos parciales y recuperación inicial se preservan en `T023-existing-user-idempotency-result.json`, `T023-existing-user-idempotency-retry-20261213-result.json`, `T023-recovery-readonly.json` y `T023-recovery-after-confirm-readonly.json` con los hashes ya listados en su recibo histórico. No se alteraron datos ajenos.
- **Seguridad:** el review existente omitió pedir contraseña y perfil; no se leyeron valores de hash/salt, solo longitudes. No se repitieron T021/T022, ni se modificaron catálogo/esquema.

## T024 / TP-012-05, TP-012-06 y TP-012-10 — bordes negativos

- **Ejecución:** 2026-12-13, America/Mexico_City, Developer; API/SQL DEV por túnel y sesión QA local. El alcance fue solo validar rechazos antes de conceder acceso; no hubo Confirm exitoso ni grants nuevos.
- **Role de otra Application:** HINEBA seleccionado y Role activo de REVANNCHA enviado en el paso estructurado `ROLE`; API rechazó con HTTP 404 `ROLE_NOT_ELIGIBLE`. Cancel del mismo OperationId HTTP 200 `CANCELLED`; postcheck SQL de los dos casos iniciales reportó ambas operaciones `CANCELLED`, sin `ResultUserId`, y cero filas `Users` sintéticas.
- **Role sin Screens activas:** RUTTO y su Role activo con cero Screens activas fueron rechazados de igual forma con HTTP 404 `ROLE_NOT_ELIGIBLE`. Cancel correlacionado HTTP 200 `CANCELLED`; ningún usuario/membership/Role fue creado. El catálogo RUTTO existente no se modificó.
- **Screen retirada después de Review:** se creó una Role y una Screen con códigos únicos, ownership comprobado por IDs y guards exactos en HINEBA. El Role apareció elegible con una Screen y el snapshot llegó a `REVIEW/canConfirm=true`. Entre Review y Confirm se inactivó únicamente esa Screen sintética. Confirm respondió HTTP 404 `ROLE_NOT_ELIGIBLE`; Cancel respondió HTTP 200 `CANCELLED` sobre la misma operación. Cleanup transaccional eliminó solo Role/Screen/RoleScreens propios; postcheck encontró cero fixtures, usuarios sintéticos y grants. La consulta SQL acotada posterior encontró exactamente una operación del intervalo, `CANCELLED`, sin correo, ApplicationId ni ResultUserId.
- **Actor sin permiso de Chat:** A-SIN-CHAT inició sesión con HTTP 200, autenticado, y `POST /user-registration/v1/open` recibió HTTP 403. No se creó operación ni cuenta. La respuesta no incluyó un código de error visible (`code=null`); el dictamen se basa en el 403 y no en una inferencia por 401.
- **Límite del permiso de Roles:** la decisión del PO permite a un administrador Faro conceder todos los Roles de todas las Applications; por eso el caso de “Role fuera del permiso” se cubrió con el actor autenticado sin permiso de Chat, que fue rechazado server-side. No se inventó una lista parcial de Roles concedibles.
- **Incidentes de harness/recuperación:** dos Open con captura de correlación defectuosa se encontraron con consulta de SQL read-only en ventanas estrechas, se validaron como filas únicas y se cancelaron con OperationId/ConversationId/ViewId exactos y revisión observada. Un primer Cancel sin revisión devolvió HTTP 400 y el pre/postcheck confirmó que seguía `PENDING`; el único retry, con la revisión exacta, devolvió HTTP 200 `CANCELLED`. Otro intento pasó de `EMAIL` a `APPLICATION`, pero se canceló en revisión 2 sin cuenta ni aplicación/Role. El fixture sintético del intento interrumpido también se eliminó con transacción y guards de propiedad exactos; postcheck cero. No queda operación T024 PENDING ni fixture residual.
- **Runner de autorización:** se añadió una probe opt-in limitada a A-SIN-CHAT/A-MFRIOS y exactamente las rutas Open/Cancel del user-registration. El bearer se mantiene en memoria; solo una Open; si inesperadamente es aceptada, Cancel lleva la correlación completa y revisión; el resultado sanea cuerpo, token y GUIDs. No se modificó Angular, API ni esquema para esta prueba.
- **Dictamen Developer:** `T024 PASS_FOCAL_DEV` para las cuatro ramas anteriores, sin elevarlo a QA independiente ni a aprobación global de SPEC012. T021 conserva su dictamen; T023 TP-012-02 y TP-012-09 tienen dictámenes Developer focales separados en las secciones propias; los demás pendientes no cambian por este resultado.

| Evidencia / fuente | Resultado | SHA-256 |
|---|---|---|
| `evidence/dev/T024-negative-capture-result.json` | Cross-Application + Role sin Screens, ambos rechazados y cancelados; SQL postcheck cero | `DC35C97F53EE1483491E2671AD252FCF155A8C782B7C5E8FC39FC3E69DD94A8D` |
| `evidence/dev/T024-retired-screen-retry4-result.json` | Review→Screen inactiva→Confirm 404; Cancel y cleanup exacto | `97214380C506FF871FD81DA1BD831D25B9E21C020BCAE5B7830F60682DC957DA` |
| `evidence/dev/T024-retired-screen-postcheck-window-result.json` | Operación única terminal CANCELLED; campos de usuario/target vacíos | `5112E3FFA7CE34E7BFBF9321DDA64337610591368FF3F61F96D3D7596FDEE0A4` |
| `evidence/dev/T024-unauthorized-actor-probe-result.json` | Login A-SIN-CHAT 200; Open de registro rechazado 403 | `4C2F75E9E34B6F427314B98C6955D71903EEB436D8002D9C7B83811E3D96E562` |
| `evidence/dev/T024-cleanup-orphan-fixture-result.json` | Cleanup exacto del fixture incompleto; cero residuales | `5C6421C3EBDD17FE12317A881D6FDBD5A6F134FE3A850F7E51B72A152DAD1784` |
| `evidence/dev/T024-recovered-open-cleanup-summary.json` | Resumen de recuperación de ambos Open y cancelación exacta | `B8F2F9E11C9B4F0BFF75D7286E27042E137A449066341471D6114786698FEB0D` |
| `evidence/dev/T024-cancel-recovered-open-exact-retry-result.json` | Retry de Cancel solo con misma correlación + revisión 1; SQL confirma CANCELLED | `4C1FE39AA216D73B277124B672207086D2CD212B7A26EC5841658D444BC1319B` |
| `evidence/dev/T024-cancel-attempt3-open-result.json` | Cancel correlacionado con revisión 2; SQL confirma CANCELLED | `D621EE4E2284305D2019D05246975E1F9E4D89EAF5C8735F61D3C6B3D00659E9` |
| `tools/faro-qa-runner/src/login-dev.mjs` + `local-executor.mjs` | Probe opt-in y proyección safe del resultado | `231B65594B6327F41643B8D2BD3E6A0B12CED39F3B250F4C5F77DEAC3D160028` / `F0D92DCF44881E480549EE1A081EA42873778085160B5367E83D1F172FD9AD6F` |
| `tools/faro-qa-runner/test/user-registration-authz-probe.test.mjs` | Pruebas unitarias de alcance, rechazo y cancelación exacta | `4500B148074CC82DE70567EAE0E4B505130F066EA05B6AC6F216410F37984DB6` |
| `evidence/dev/T024-runner-tests-result.json` | Recibo saneado del comando; 7/7 PASS, cero fallos | `F6458AF8F262B83E3397E8BE52CC6AB773A4AA620C7143181932BA030B80ED3B` |

**Verificación del runner:** `node --test test/user-registration-authz-probe.test.mjs test/local-executor.test.mjs test/login-dev.test.mjs` terminó `7/7 PASS`, 0 fallos.

## T025 / AC-012-03, AC-012-07, AC-012-08 y AC-012-13 — validación focal y cierre de evidencia

- **Ejecución:** 2026-12-13, America/Mexico_City; Developer. Solo fixtures sintéticos propios, sesión A-CHAT autorizada y API/SQL de DEV. Sin contraseñas, hashes de credenciales, salts ni tokens en recibos. No se modificó esquema; las escrituras de datos fueron limitadas a fixtures sintéticos propios y a operaciones canceladas/limpiadas con correlación exacta.
- **Cambio API DEV:** la validación genérica de longitud impedía clasificar Email >256 como `INVALID_EMAIL`. Se reordenó esa validación para devolver HTTP 400 con error `INVALID_EMAIL` antes de la guarda genérica. Contract test: 25/25 PASS. Build API: 0 errores. Paquete DEV `SPEC012-T025-candidate-20261213.tar.gz`, SHA-256 `FDC76F42F45E8863191338AAEFB290470EF933324C5327D267A9624847F545F2`; `Preparar`/`Enviar` y verificación Swagger concluyeron en la misma candidata. Hubo una respuesta vacía transitoria del servidor durante reinicio; el estado posterior confirmó Swagger saludable. Sin publicación a producción.
- **Cambio UI:** el flow reconoce códigos API permitidos y, para HTTP 400 ProblemDetails en el campo Email, muestra texto revisado sin presentar `title`, `errors`, `traceId` ni payload. Para errores no reconocidos en otros campos mantiene fallback genérico. Unit focal `user-registration-flow.spec.ts`: 6/6 PASS. `npm run build`: exit 0; persisten advertencias preexistentes de Sass/import y budgets. Evidencias: `evidence/dev/T025-ui-problemdetails-unit.txt` y `evidence/dev/T025-angular-build-after-problemdetails-map.txt`.
- **Runtime Email >256:** una ejecución focal posterior al cambio UI pasó por Angular `UserRegistrationFlow` → `HttpClient`/interceptor; API respondió HTTP 400 con forma ProblemDetails (`type/title/status/errors/traceId`, sin code/message). El flow mostró y la interfaz hizo visible “Escribe un correo válido de hasta 256 caracteres.”, permaneció en `EMAIL/PENDING` y no confirmó el alta. Cancel correlacionado HTTP 200; SQL postcheck exacto confirmó `CANCELLED`, sin Email ni ResultUserId y cero User/Membership/Role sintéticos. Resultado `PASS_FOCAL_DEV` para esta validación/cancelación solamente. `evidence/dev/T025-email-overlength-api-runtime-after-problemdetails-map-result.json`, SHA-256 `A875E36C2B96A1472F917694182E57E543847FCAB529A7D15A4B6092CD2CA0A8`.
- **Recuperación del intento anterior:** la primera ejecución post-mapping recibió HTTP 400, pero la aserción buscó un rol ARIA inexistente y terminó antes del Cancel. El read-only exacto encontró la operación aún `PENDING/EMAIL`, sin cuenta; Cancel posterior por el servicio Angular con la correlación exacta devolvió `CANCELLED` y SQL confirmó cero cuenta/relaciones. No se abrió otro caso en esa recuperación. `evidence/dev/T025-recovery-cancel-exact-result.json`, SHA-256 `45C64B81DC46EB9E91B6C1672396614CD98CD27BBDDCB98F095B4BA65BB16B05`.
- **Resto de TP-012-03:** email vacío/malformado rechazados HTTP 400 `INVALID_EMAIL`; UserName >100 rechazado `USERNAME_TOO_LONG`; conflicto de Username rechazado `USERNAME_CONFLICT`, conservando intacto el seed sintético y sin crear cuenta objetivo. Recibos `T025-runtime-cancel-validation-result.json` (SHA `11DFF74ADEEA7B2AAE64454A2D343920B7EE547B2AE0F4EC31B983BD20FB4429`) y `T025-username-validation-conflict-result.json` (SHA `04CDA5C7FFA798771CC10EB5E7DC188986871565FFE0BEDF25142A54829B4D92`).
- **TP-012-07 Cancel:** cancelación focal en etapas Email, Application, Role y Review devolvió HTTP 200; no se envió Confirm ni quedaron cuentas o relaciones. Evidencia incluida en `T025-runtime-cancel-validation-result.json`.
- **TP-012-08 atomicidad ante fallo:** `PARTIAL/NOT_RUN`. La inspección estática adicional de `UserRegistrationRepository`, `MARVIRTUAL.Chat_UserRegistration` y los tests SPEC012 confirmó que el `CONFIRM` usa una transacción, pero el flujo no ofrece failpoint posterior al primer insert. Los contract tests solo inspeccionan el source; los triggers encontrados pertenecen a pre-registro de dispositivos, no al alta de usuarios. No se encontró harness aislado existente para provocar rollback de `Users`/`ApplicationUsers`/`UserRoles`. No se ejecutó operación ni SQL, ni se añadió DDL/trigger/failpoint o se mutaron datos. El rollback real permanece sin probar; véase `evidence/dev/T025-rollback-harness-inspection.md`.
- **TP-012-13 contraseña y Cancel:** el nuevo intento focal sí llegó a Review y al control enmascarado; un secreto aleatorio permaneció solo en la señal sensible local, el input quedó vacío tras capturarlo y no apareció en transcript, DOM ni cuerpos de requests. No se emitió Confirm. Se pulsó Cancel; SQL exacto por OperationId/ConversationId/ViewId confirma la fila terminal `CANCELLED`, sin ResultUserId y con cero User/ApplicationUsers/UserRoles. El handler de texto/UI se reinició, pero la captura de este intento no conservó el HTTP de Cancel ni su correlación de request, por lo que la evidencia de la respuesta de Cancel queda parcial. No se repitió Cancel ni se reabrió la operación; no había una sesión A-CHAT reutilizable al terminar el runner. T023/TP-012-09 ya acredita por separado ausencia de la contraseña en transcript/chat y el uso del control enmascarado en Confirm; no se atribuye esa evidencia al mismo intento T025.
- **Dictamen T025:** `PARTIAL`. TP-012-08 sigue sin mecanismo seguro para probar rollback real. TP-012-13 acredita captura segura, ausencia de filtración y Cancel terminal con cleanup SQL cero, pero falta el recibo HTTP correlacionado de Cancel. Los subcasos anteriores conservan su alcance focal y no elevan QA L3 ni la SPEC completa. No se repitieron Open/Confirm ni se hizo cleanup aproximado.

| Evidencia adicional T025 | Resultado | SHA-256 |
|---|---|---|
| `evidence/dev/T025-email-overlength-api-runtime-after-problemdetails-map-result.json` | `PASS_FOCAL_DEV`; HTTP 400, copy visible, cancel exacto y postcheck cero | `A875E36C2B96A1472F917694182E57E543847FCAB529A7D15A4B6092CD2CA0A8` |
| `evidence/dev/T025-recovery-cancel-exact-result.json` | Recuperación del intento anterior; Cancel correlacionado y SQL cero | `45C64B81DC46EB9E91B6C1672396614CD98CD27BBDDCB98F095B4BA65BB16B05` |
| `evidence/dev/T025-contract-after-email-fix.txt` | API contract/source tests 25/25 | `874D2D37C62A4F008410AF0AEACFAFC7F46FA6E2263308DC0BE25DD2586E05ED` |
| `evidence/dev/T025-deployment-receipt.json` | Candidata publicada y Swagger comprobado en DEV | `5D574FA02731EC7D6796313CF8A48185EDF0CCDD1065FD663FAA87A1C9E126AF` |
| `evidence/dev/T025-ui-problemdetails-unit.txt` | 6/6 pruebas unitarias focales PASS | `1237F3602B891F1DCC8E769996F9EA48D389872913E152C02D3337F6EB25DF47` |
| `evidence/dev/T025-angular-build-after-problemdetails-map.txt` | Build Angular exit 0, advertencias registradas | `787567D544F300D1D2D3647EB8036976B0AA7AB20C537C886CF8D4CCBCCD9570` |
| `evidence/dev/T025-password-cancel-review-once-result.json` | Password masked/captura local sin filtración; Cancel clickeado; fila exacta terminal y postcheck SQL cero; HTTP de Cancel no retenido | `8CABAC1D5A63A1EF067B3264BBDEDEE2D177FFCFE595E177E8BB7C2CEFB0FEA5` |
| `evidence/dev/T025-rollback-harness-inspection.md` | Inspección estática: sin fault injection seguro existente para el registro; TP-012-08 sigue NOT_RUN | B021D57D8C85D2005868DA2E11A8297C60C370419E1C97C4DB3A00497E9AB638 |

## T023 / TP-012-09 — replay exacto con cuenta nueva

- **Resultado:** `PASS_FOCAL_DEV` para replay idempotente y recuperación por Status de una cuenta nueva. Es un dictamen separado de TP-012-02 y no eleva QA L3 ni la SPEC completa.
- **Recorrido observado:** un solo Open nuevo y sintético; captura de correo, HINEBA, rol elegible HINADMIN (tres pantallas activas), nombre, teléfono y contraseña enmascarada; primer Confirm HTTP 200 `COMMITTED`; segundo envío exactamente igual por el `UserRegistrationApiService`/Angular HttpClient e interceptor, mismo OperationId y mismo cuerpo, HTTP 200 `COMMITTED` con el mismo ResultUserId; Status HTTP 200 `COMMITTED` con ese mismo ResultUserId. No se hizo fetch directo ni se repitió T021/My Screens.
- **Seguridad y postcheck:** el control de contraseña fue `type=password`; booleanos confirman ausencia en transcript visible, endpoint Chat y endpoints distintos de Confirm. El postcheck previo al cleanup confirmó exactamente una cuenta sintética, una membresía HINEBA y una asignación del rol elegido. Cleanup SQL transaccional con guards de identidad/perfil/relaciones propios; postcheck posterior dejó User, ApplicationUsers, UserRoles y RefreshTokens en cero.
- **Evidencia:** `evidence/dev/T023-replay-once-result.json`, SHA-256 `D5E3F6B6781F63C86BB4B430EBAFDD74F102CE430625A08B861212471EFD4CBC`; preflight de rutas/listeners e higiene de cleanup `evidence/dev/T023-replay-harness-static-check-result.json`, SHA-256 `BFBAC9F419F72A0CB851D7A446A66F57F75FCC4C04D3A8D58E85F8AB200D410C`. El harness normaliza URL/ruta en ambos lados y sus filtros de request/response/waiters quedaron validados antes del único Open.

## T026 / TP-012-06 — revalidación al retirar Screen entre Review y Confirm

- **Fixture DEV propio:** preflight SQL DEV autenticado PASS; se identificó la FK `MARVIRTUAL.ScreenRegistrationOperations.ResultScreenId → security.Screens.Id` y la relación `security.RoleScreens.ScreenId → security.Screens.Id` (ambas `NO_ACTION`). Una transacción creó exclusivamente un Role y una Screen sintéticos de HINEBA, con una relación RoleScreens; lectura de retorno verificó ApplicationId, identidad/código/ruta y Screen activa. No se creó cuenta ni grant.
- **Ejecución independiente Tester recibida:** A-CHAT y formulario autenticados; operación llegó a `REVIEW/PENDING`; Confirm intentado una sola vez después de retirar la Screen devolvió HTTP 404 `ROLE_NOT_ELIGIBLE`; Cancel correlacionado se intentó una sola vez y devolvió HTTP 200 `CANCELLED`. Request/response y la coincidencia de correlación constan en evidencia restringida; IDs y correlación no se copian en este reporte. No se declara aquí dictamen QA global.
- **Inactivación y postcheck:** tras acuse de Review, guard de ownership propio permitió actualizar exactamente una Screen (`IsActive=0`, 1 fila); cualquier discrepancia de ownership o `@@ROWCOUNT<>1` causaba rollback. El postcheck SQL acotado confirmó Screen=1 inactiva, Role=1, RoleScreens=1, UserRoles=0 y referencias `ScreenRegistrationOperations`=0. No hubo Confirm exitoso ni creación de cuenta.
- **Cleanup:** tras recibir el Cancel terminal, un cleanup transaccional con guards exactos por RoleId/ScreenId/ApplicationId/nombre/código/ruta/descripcion comprobó la única relación de fixture, ausencia de UserRoles y de referencias ScreenRegistrationOperations, y eliminó relación→Role→Screen. Su postcheck independiente confirmó cero Roles, Screens, RoleScreens, UserRoles y referencias ScreenRegistrationOperations. Ambos recibos PASS; no se borró ningún registro ajeno.
- **Dictamen Development:** `PASS_FOCAL_DEV` para la preparación, inactivación y cleanup exactos de TP-012-06. La ejecución de revalidación Confirm/Cancel corresponde a Tester y conserva su resultado independiente; este reporte no lo sustituye ni eleva la SPEC a QA PASS.

| Evidencia T026 | Resultado | SHA-256 |
|---|---|---|
| `evidence/dev/T026-fixture-prep-result.json` | Fixture sintético propio; Role/Screen/RoleScreens verificados | `9F2324B7CFC29494375EECCA54CB57980B5DE606F40FC7862110376C36E1AEF5` |
| `evidence/dev/T026-screen-deactivate-result.json` | Inactivación exacta; 1 fila afectada | `66520A9171749CE80DEEE95A785F07DA9D4F66964FB1D3288E831BB0B88F1D00` |
| `evidence/dev/T026-screen-deactivate-postcheck-result.json` | Screen inactiva; sin grant ni referencia operativa | `EFCEC10D64CB0DB081571C40549B093E68F2148379708536C289A0D552FB8229` |
| `evidence/dev/T026-fixture-cleanup-result.json` | Cleanup transaccional exacto PASS | `DA62DD686CFDD896D63DEDFA24FFD8C6CDA3651093A405CA904F540FD74FB68A` |
| `evidence/dev/T026-fixture-cleanup-postcheck-result.json` | Cero Role, Screen, RoleScreens, UserRoles y ScreenRegistrationOperations | `ABDCC8FA8636AE98433C8D5AAD826123759653D2230C1DCD6824916626DD7821` |
| `evidence/qa/restricted/T026-screen-retirement-review-correlation.json` | Evidencia Tester Review→Confirm 404→Cancel 200; datos de correlación restringidos | `F359180561B5571321D1C92814778222BAA0A583E9C5AEEFCF494F8EC6E5BC6A` |

## T026 / TP-012-02 y TP-012-09 — preparación de cuenta sintética existente

- **Helper de contraseña:** se confirmó estáticamente `PasswordHasher.HashPassword` de API (PBKDF2-SHA256, 100 000 iteraciones, salt aleatoria de 16 bytes y hash de 32 bytes). La utilidad se compiló dentro del workspace enlazando el archivo fuente existente; generó una contraseña aleatoria solo en memoria. Hash/salt circularon únicamente por un pipe en memoria capturado por Node y enviado a SQLCMD por stdin; no se imprimieron a stdout visible ni argumentos, y no quedaron en archivos/evidencia. No se ejecutaron los helpers existentes de TURNNO/Azure porque crean otro usuario/rol fuera de HINEBA.
- **Fixture:** una transacción de DEV creó una cuenta sintética existente para HINEBA mediante `security.User_Create`, activó `EmailActivated`, `EmailActivatedAt` y `SalesActivationStatus=1`, y asignó el Role previo HINADMIN con `security.User_AssignRole`. CompanyId=NULL, IsActive=1, exactamente una membership y un Role HINADMIN. El primer intento no dejó candidato; el intento único corregido devolvió exit 0 sin línea de salida parseable y el recovery read-only exacto por Email/UserName recuperó exactamente una cuenta completa. No se repitió la escritura.
- **Ownership/cleanup:** precheck de FKs entrantes a Users PASS; guard exacto por identidad/profile/membership/Role y referencias encontró cero dispositivos, invitaciones Google, recovery codes, refresh tokens, identidades externas, referencias de Chat/operación Screen y self-references. El cleanup preparado requiere exactamente una membership HINEBA y los Roles HINADMIN+HINVENTAS tras la prueba; valida cero referencias/tokens, elimina solo las relaciones propias y la cuenta, y hace postcheck. No se ejecutó cleanup porque Tester aún debe completar ambos subcasos.
- **Handoff:** Tester recibió el email sintético por comunicación interna y el recibo restringido; debe ejecutar reutilización de la cuenta existente, añadir HINVENTAS, Confirm y replay/Status idéntico, sin pedir/capturar Password ni iniciar sesión con esa cuenta. Cleanup queda detenido hasta evidencia terminal de ambos subcasos.
- **Estado:** preparación `PASS_FOCAL_DEV`; TP-012-02 y TP-012-09 siguen pendientes de Tester y no se elevan por preparación. No se editó TEST_REPORT, Tasks o CURRENT_TASK.

| Evidencia T026 cuenta existente | Resultado | SHA-256 |
|---|---|---|
| `evidence/dev/restricted/T026-existing-account-fixture-recovered.json` | Cuenta sintética completa recuperada en HINEBA; IDs restringidos | `8460A0B47D740FE3AFD272698842293F3CAE3FD78BEC1D13386FD54C66903E2D` |
| `evidence/dev/restricted/T026-existing-fixture-recovery-retry.json` | Exact recovery por candidato único; CompanyId NULL, activa y un HINADMIN | `6793B45D406D22C8E7E6BD2195CCFF0B2232BBC5CF9B4712EC7EAAAC10BB227D` |
| `evidence/dev/restricted/T026-existing-fixture-ownership-guard.json` | Cleanup guards PASS; todos los refs/tokens adicionales en cero | `9EED5A02BADEDF4DA0C5F5B380AC92E662FBC247FB9EB0ED63B36A1617AC9171` |
| `evidence/dev/restricted/T026-existing-account-fixture-retry-attempt.json` | Cuenta sintética del intento en recibo restringido, sin credenciales | `CDE07D5D7A323F7C9E732493D73E969F90CC9B6362663BE7A274C316DD94170A` |
| `evidence/dev/restricted/T026-existing-account-fixture-retry.json` | Salida SQLCMD exit 0 sin línea de retorno parseable; exact recovery confirmó el estado | `2D8F721C51B44A6D6DDD4EAA0AC05D8D8376661E8CCABC39EE1B66225C6AF0E8` |
| `evidence/dev/restricted/T026-existing-fixture-recovery-final.json` | Recuperación inicial NO_FIXTURE; no se duplicó la escritura | `080F0C6F5E52B5394D5F4101BA64E02EFC4D6E44DCEABDBB3E459754FC142FB5` |
| `evidence/dev/T026-existing-account-fixture.mjs` | Script create/cleanup con guards exactos; cleanup pendiente | `B7179E94F3FD37A992E9816B4DE271EDE49E31F7B3715D30D2739947EAA0D45C` |

## T027 / TP-012-12 — corrección Developer del auto-scroll tras reflow móvil

- **Hallazgo recibido:** Tester observó desktop 1440×900 al fondo (gap 0), pero al cambiar a móvil 390×844 la respuesta quedó fuera del final del scroll (scrollTop 1064, max 2075, gap 1011) con composer visible. No se repitió la consulta de negocio.
- **Cambio:** `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` ahora programa el scroll al final ante `window.resize`, quita el listener en `ngOnDestroy` y calcula el extremo válido como `scrollHeight - clientHeight` en ambas fases de `requestAnimationFrame`. Esto cubre el reflow posterior a la respuesta ya renderizada sin cambiar diseño ni flujos de captura.
- **Prueba focal:** `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` terminó con 1 archivo y 42 pruebas PASS. Se ajustó el caso para probar respuesta renderizada en desktop y reflow a 390×844, comprobando gap final 0.
- **Build:** `npm run build` exit 0. Se conservan advertencias ya observadas de `@import` y budgets; no hubo error de compilación.
- **Límite/handoff:** Developer verificó unit y build, no la vista real móvil. Queda listo para que Tester ejecute una sola comprobación visual móvil con una consulta sintética nueva, mida último turno y composer y guarde evidencia. Sin API, SQL, login, consulta de negocio, commit o despliegue en esta corrección.
- **Recibo/hash:** `evidence/dev/T027-autoscroll-developer-result.md`; incluye comandos, resultados y SHA-256 de los archivos modificados.

## T026 / TP-012-03 — corrección del matcher del observador QA local

- **Causa:** el guard `evidence/qa/T026-email-validation-cancel-20261214.mjs` bajaba a minúsculas el `pathname` capturado y lo comparaba contra `${api}/capture`, cuyo segmento `RAG-MarVirtual` conservaba mayúsculas. Por eso el listener de request/response y el waiter no reconocían el endpoint aunque la ruta fuera correcta.
- **Cambio acotado:** se agregó `tools/faro-qa-runner/src/path-matcher.mjs` (`samePathname`) y se usó para las tres comparaciones del `pathname` de `/capture` en el guard. No se modificaron producto ni API.
- **Comprobación local:** `node --test test/path-matcher.test.mjs` en `tools/faro-qa-runner` — 1/1 PASS con rutas lowercase, uppercase, mixed case, ruta distinta, sufijo adicional y entradas no string. `node --check` del guard — exit 0. Revisión estática confirma helper en listener de request, listener de response y `waitForResponse`.
- **Límites:** no se ejecutó el guard, no se hizo login, API/SQL ni operación de negocio; no se repitió la operación anterior terminal. Entrega a Tester para que, si procede bajo su encargo, continúe la recuperación ya correlacionada; este cambio no demuestra el resultado funcional del TP.
- **Evidencia/hashes:** `evidence/dev/T026-capture-path-matcher-result.md`; incluye comandos, resultado y SHA-256 de los tres archivos afectados.

## T026 / TP-012-03 — copy específico para USERNAME_TOO_LONG

- **Hallazgo Tester:** la respuesta HTTP 400 incluía `USERNAME_TOO_LONG`, pero el UI mostraba el fallback de Email inválido.
- **Causa y corrección:** el helper priorizaba el fallback HTTP 400/EMAIL a códigos conocidos. Ahora devuelve primero el mensaje seguro del código `USERNAME_TOO_LONG` y usa el fallback de Email solo para ProblemDetails sin código.
- **Verificación:** `npx ng test --watch=false --include src/app/features/access-admin/services/user-registration-flow.spec.ts` exit 0, 7/7 PASS; caso nuevo asegura copy específico, estado EMAIL sin avance y rechazo del texto no confiable. `npm run build` exit 0, con advertencias Sass `@import` y budgets existentes.
- **Límites:** sin cambios API/contrato, runtime, SQL, login, alta, despliegue o commit. Pendiente de un único retest Tester; no se repitió operación en este turno.
- **Evidencia/hashes:** `evidence/dev/T026-username-too-long-ui-mapping-result.md`; registra comandos y SHA-256 de los dos archivos modificados.

## T027 / TP-012-12 — composer visible con captura activa en móvil

- **Hallazgo Tester:** móvil 390×844 dejó el composer fuera de viewport (`top=1237`) con `Capturando usuario`; desktop 1440×900 y teclado/foco fueron PASS focal.
- **Causa/cambio:** el layout móvil guiado permitía crecer el workspace y la fila según el contenido largo del panel de captura, empujando el chat debajo. Dentro del breakpoint móvil, la fila ahora ocupa el alto restante; el panel de captura queda acotado con scroll interno y el chat/composer usan el área disponible. No se cambió layout de escritorio ni el diseño visual aprobado.
- **Prueba focal:** `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` exit 0, 43/43 PASS. Incluye captura activa y presencia de chat/composer más reflow simulado. JSDOM no acredita geometría del navegador; queda pendiente el retest visual independiente.
- **Build:** `npm run build` exit 0; advertencias Sass `@import` y budgets, sin errores.
- **Límite/handoff:** sin API/SQL/login/consulta de negocio/Open/Cancel ni despliegue. Tester repetirá solo Open/Cancel visual en móvil 390×844, medirá footer/composer dentro del viewport y confirmará desktop; este resultado Developer no declara QA PASS.
- **Evidencia/hashes:** `evidence/dev/T027-mobile-guided-layout-result.md`; contiene comandos y SHA-256 de SCSS/spec modificados.

## T025 / TP-012-08 — evaluación adicional de wrapper no persistente

- Releí la evidencia previa sin repetir tests ni búsquedas. El wrapper con transacción externa podría revertir manualmente una ejecución que el procedure reportó exitosa, pero no induce un error interno entre los inserts ni ejercita la ruta de rollback del procedure; no es prueba fiable del criterio de fallo parcial.
- No hay en los harnesses ya inspeccionados un método no persistente existente para forzar un fallo posterior al primer write. No hice conexiones, SQL, login ni operaciones; no toqué `API_dev`, DEV ni el procedure.
- **Dictamen:** TP-012-08 continúa `PARTIAL/NOT_RUN`; residual: requiere harness aislado existente/seguro que provoque error entre inserts sin cambiar producto, o mantener la cobertura pendiente. No se atribuye atomicidad PASS.
- **Evidencia:** `evidence/dev/T025-rollback-ambient-transaction-review.md`.

### Actualización Tester — TP-012-02 / TP-012-09

- Tester comunicó `PARTIAL / BLOCKED_UNCERTAIN`: no pudo verificarse Confirm/replay ni el estado terminal de la operación. La recuperación SQL fue rechazada por revisión automática; no se intentó otra ruta.
- La cuenta fixture sintética permanece sin tocar. No se ejecutaron nuevas consultas SQL/API ni cleanup; no se afirma Confirm, replay, cancelación ni resultado terminal.
- **Condición para reanudar:** resolver la incertidumbre por una vía permitida por la autorización y evidencia actual; hasta entonces, mantener ambos subcasos parciales y no ejecutar el script de cleanup. Esta nota registra el resultado recibido, no es un dictamen QA independiente del Developer.

### T026 continuidad independiente — guard de recibo y preflight

- **Harness de recibo:** se añadió `evidence/dev/T026-independent-existing-fixture.mjs`. Cada intento crea un journal restringido con nombre UUID exclusivo mediante `open(..., 'wx')`; ante `EEXIST` reintenta un nombre nuevo y hace `fsync` tras cada evento para conservar progreso durable. `node --check` y `guard-test` PASS: se simularon dos colisiones locales y la prueba confirmó el nombre nuevo, dos eventos persistidos y cero acceso a SQL.
- **Preflight único:** la ejecución por la ruta SQL DEV autorizada terminó exit 0 y el recibo registró `MarVirtualDb_Dev`, principal `marvirtual_dev`, conteo de colisión 0, HINADMIN 1 y HINVENTAS 1. El runner lo clasificó `BLOCKED` porque el agregado del join devolvió 3 filas y se interpretó erróneamente como conteo de aplicaciones activas. El parser offline ahora conserva la discrepancia: esas 3 filas no demuestran conteo distinto de aplicaciones y el journal de ese intento no guardó durablemente el identificador sintético.
- **Decisión de seguridad:** no se repitió preflight/SQL ni se creó la fixture nueva, porque el recibo no permite acreditar offline la identidad distinta y el gate de aplicación activa. La fixture anterior incierta permanece intacta. No se ejecutó flujo Tester, Open/Confirm/replay ni cleanup.
- **Estado:** la corrección de harness se verificó solo localmente. T026/TP-012-02/09 continúan `PARTIAL/BLOCKED_UNCERTAIN`; una fixture nueva necesita evidencia de identidad/catálogo y cleanup exactos antes de su escritura. No es PASS funcional ni QA independiente.
- Evidencias: journal restringido `evidence/dev/restricted/T026-independent-existing-c6ab63ad9a094c5db1d8519e6e4beddd.jsonl`; runner `evidence/dev/T026-independent-existing-fixture.mjs`.

### T026 — preflight de fixture independiente (solo lectura)

- Se corrigió el registro restringido antes de consultar: la identidad sintética queda durable antes del preflight; el catálogo usa conteos separados por subconsultas, sin multiplicación por joins. La prueba offline contra el journal anterior conserva su discrepancia (`PARSED_PARTIAL_UNSAFE_TO_WRITE`) y el guard local de colisión permanece PASS.
- Una única lectura de preflight por el túnel DEV devolvió exit 0 y confirmó: `MarVirtualDb_Dev`/`marvirtual_dev`; HINEBA activa única; HINADMIN único con 3 Screens activas; HINVENTAS único con 1 Screen activa; cero colisión para la nueva identidad sintética. El recibo está restringido. No se revela la identidad en este reporte.
- La lectura no escribió datos. Por instrucción de Coordinator, no se creó la fixture; la fixture anterior incierta permanece intacta. El guard de cleanup previsto exige ownership exacto de User/membership/roles y perfil, referencias entrantes cero, transacción única y postcheck exacto; no se ejecutó cleanup.
- **Estado:** parser/guard local PASS; preflight `PASS_READ_ONLY`; preparación de fixture `NOT_RUN` hasta la asignación que autorice su escritura dentro del bloque vigente. No se ejecutaron Chat/Open/Confirm/replay ni Tester QA.
- Evidencia restringida: `evidence/dev/restricted/T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl`.

### T026 — actualización de estado de la fixture QA independiente

- La transacción única se ejecutó contra la candidata nueva usando Email sintético y UserName sintético distinto, ambos en journal restringido. El SQLCMD devolvió exit 0, sin error reportado y con una línea `FIXTURE|…`; el parser de la herramienta no validó la línea y registró `UNCERTAIN`. El journal no conserva la salida bruta ni permite afirmar los IDs/postcheck.
- **Estado de datos:** la transacción pudo haberse confirmado; no se afirma que la fixture esté creada ni ausente. No se repitió la escritura y no se hizo lectura de recuperación, Open/Chat, Confirm/replay ni cleanup. La fixture antigua incierta permanece intacta.
- **Condición de reanudación:** requerir instrucción de Coordinator para el manejo del resultado incierto; hasta entonces no usar ni limpiar la candidata. El script de cleanup tiene guards exactos, pero no se considera habilitado sin identidad correlacionada y postcheck.
- Journal restringido: `evidence/dev/restricted/T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl`.

### T026 — recuperación exacta de la transacción nueva

- Por autorización del Coordinator se hizo una única lectura de recuperación read-only, acotada al Email/UserName sintéticos del journal nuevo. La consulta devolvió exit 0 y coincidencia exacta 1/1/1, perfil exacto 1, membresía total/activa HINEBA 1/1, un UserRole HINADMIN en HINEBA, HINVENTAS elegible con una Screen activa y todas las referencias dependientes enumeradas en cero.
- El parser no conservó el `UserId`/`ApplicationId` de la fila `USER`; por ello la evidencia queda `PARTIAL_OR_MISMATCH` y no puede acreditarse correlación completa para QA ni cleanup exacto, aunque los conteos indiquen una fila. El journal restringido conserva los conteos, Role IDs y valores de catálogo; no conserva la respuesta cruda.
- No se ejecutó otra consulta, escritura, flujo Tester, Open/Confirm/replay ni cleanup. La fixture anterior incierta no fue tocada. La nueva candidata no se entrega a Tester hasta poder identificarla por evidencia exacta; el cleanup queda sin ejecutar.
- Evidencia de recuperación saneada: `evidence/dev/restricted/T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl`.

### T026 — recuperación de claves y baseline para handoff QA

- La lectura read-only adicional, autorizada y limitada al journal nuevo, completó `PASS_EXACT`: una cuenta por UserName/Email y una por perfil exacto; una membership HINEBA activa; un UserRole HINADMIN de HINEBA; sin rol en otra aplicación; HINVENTAS único con una Screen activa; nueve categorías de referencias/tokens en cero. UserId/ApplicationId/RoleIds quedan solo en el journal restringido.
- La fixture nueva quedó correlacionada y lista como cuenta existente sintética para TP-012-02/09. Email A y UserName/Email B son valores sintéticos distintos; UserName es dirección válida de 56 caracteres. Solo se creó la cuenta, su membership HINEBA y el Role previo HINADMIN; HINVENTAS no se asignó todavía. No se usó el flujo Chat ni se ejecutó Confirm/replay.
- El script de cleanup acepta el resultado `fixture-recovery-pks/PASS_EXACT` del mismo journal y exige, después de QA, exactamente la cuenta/perfil, una membership y solo HINADMIN+HINVENTAS, además de referencias cero; elimina en transacción y verifica postcheck. Cleanup no ejecutado.
- La fixture antigua de T023 permanece intacta. No se repitió escritura, no se consultó fuera de esta recuperación y no se hizo QA Tester.
- Journal restringido: `evidence/dev/restricted/T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl`, recuperación `PASS_EXACT` SHA `16A234517B042B77A92165349BC0A4FA09923D76FAC852F367EA9D8E6BA57FBE`.

### T026 — cleanup exacto posterior a TP-012-02 / TP-012-09

- Tester reportó `PASS_FOCAL_QA` para la reutilización de cuenta existente, asignación de HINVENTAS, Confirm/replay idempotentes y rechazo/cancel del conflicto UserName. Evidencia restringida del Tester: `evidence/qa/restricted/T026-existing-reuse-conflict-20261214.json`, SHA-256 `FB21F990FC769795B81FEDEB1E74D752D7F12B205EAB09A1D5982C2F4F0FC493`; su reporte delimita el dictamen focal y no eleva QA global.
- Tras cotejar el PASS focal, se ejecutó una sola limpieza transaccional sobre la fixture nueva correlacionada por su journal. Guards previos exactos pasaron: perfil/Email/UserName/Name/Phone/CompanyId, una membership HINEBA, solo Roles HINADMIN+HINVENTAS, sin referencias/tokenes no esperados. Cleanup borró únicamente ese usuario sintético y relaciones propias; el postcheck del SQL confirmó cero usuario, memberships, UserRoles y referencias.
- Recibo de cleanup restringido `evidence/dev/restricted/T026-independent-existing-cleanup-41334c65c5b64c4289f020c68424eb9e.jsonl`, SHA-256 `C1CD8E6CB4B457097F4FE9D475FEBC2891938290B17E5C777795DFB01582F1DA`. No se tocó la fixture antigua de T023 ni otra fila de catálogo.
- **Estado:** TP-012-02/09 completados focalmente en DEV/QA; no representan QA L3 global ni cierre de SPEC012.
