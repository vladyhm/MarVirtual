# Reporte Tester — acciones propias API SPEC007

**Ejecución:** TEST-007-OWNED-API-001, L3. **Fecha/zona:** 2026-12-08T00:43-06:00, America/Mexico_City. **Productor:** Tester `tester_spec007_provider`, mismo chat de Tribu07. **Alcance recibido:** comprobación API DEV focal de AC05-API/AC11/AC20/AC23 sobre la operación sintética creada por Tester raíz en Angular. No se adjudica el recorrido WEB a esta ejecución.

**HMS y autorización:** Coordinator cedió explícitamente exclusividad mutable para StaleConfirm revisión2 y ForbiddenPayloads revisión4; confirmó UI en reposo, propuesta READY4 vigente y Verify0 propio guardado. Se recibió la conversación/vista/operación sintéticas por el chat. No se ejecutó ninguna llamada SQL/API/SECRET mientras la ventana estaba en poder de root. Tras los dos probes, se devolvió inmediatamente la exclusividad y no se continuó con CommittedReplay sin nueva cesión.

**Candidata/entorno:** proxy fijo `http://localhost:4200/api`, paquete API751 y SQLF906 conforme al handoff; el helper verifica versión/firma de esquema y marcador SP. No observa digest de imagen remota. Fixture propio `TEST-live-ui-20261208/fixture-manifest.json`, RunId fijo3963e288… (identidades privadas nunca emitidas). Root conserva la propiedad del Load/Verify/Reset de ese fixture; no se creó otro fixture ni se hizo SQL DML en esta ejecución.

## Preflight propio, antes de ejecutar

Se revisó íntegramente `specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1`, SHA `2E84BAF37DE3A0B085B47D4784F21DC5F3FB5FBDED32407FA067F4FB987A4A09`, y se verificaron en SQLF906 fuente los dos marcadores exigidos. Se inspeccionaron también el wrapper/contrato del fixture y las filas de matriz aplicables. La revisión de Developer y su SyntheticSelfTest se recibieron como preparación, no se reportan como pruebas propias de API.

El recurso carga explícitamente System.Data/System.Net.Http para PowerShell5.1 y consume solo A-CHAT y el lector SQL autorizado en memoria. Prohíbe redirecciones HTTP, usa proxy fijo y rutas HTTP por allowlist. Valida destino/login SQL, SET7, metadata de proyecciones, autorización CHAT real, correspondencia del usuario del login, ownership, RunId, estado del manifiesto, IDs trackeados, Code/Name exactos del candidato, estado READY/vista actual y vigencia. Para stale exige revisión solicitada menor que la actual; para payload, revisión exacta vigente.

Los fingerprints privados cubren proyecciones explícitas de Users, Applications, ApplicationUsers, Roles, UserRoles, RoleScreens, Screens y CompanyApplications, más catálogo GeneralCompanies. No leen hashes/salts/contraseñas ni exportan emails/filas/IDs; excluyen LastLoginAt/LastAccessAt y otros efectos normales de sesión. Cada modo comprueba después que operación, revisión, valores, manifiesto, catálogo y accesos sigan intactos, candidato0 y vínculos0. El logout normal de la sesión propia ocurre en finally. Los archivos de salida nuevos se abren con CreateNew.

**Acuse:** LISTO_PARA_IN_QA focal API, seguido del GO explícito Coordinator y exclusividad aceptada antes de ejecutar. `TEST-owned-api-20261208/preflight-stale-forbidden.json` registra el acuse/revisiones/recurso/guardas sin credenciales ni IDs privados. Las guardas efectivas propias quedan acreditadas por los checks del resultado antes de cada solicitud; no solo por leer la fuente.

## Ejecución propia de las dos acciones autorizadas

Se ejecutó desde PowerShell limpio el helper entregado, una vez por modo, con los GUID sintéticos recibidos y estas opciones relevantes:

```text
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1 -Mode StaleConfirm -Revision 2 -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-owned-api-20261208/stale-confirm.json
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1 -Mode ForbiddenPayloads -Revision 4 -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-owned-api-20261208/forbidden-payloads.json
```

Los comandos anteriores omiten del texto del reporte los parámetros de GUID recibidos; las entradas de herramienta conservan los comandos reales, sin credenciales o tokens. Cada modo creó su propia sesión A-CHAT mediante el login normal y la cerró; no reutilizó la sesión del navegador o de Developer.

| Prueba propia / hora | Respuesta | Invariantes observados | Dictamen |
|---|---|---|---|
| StaleConfirm, 00:43:11-06:00, solicitada2 frente a READY4 | Login200, CONFIRM409 `SUMMARY_STALE`, logout200 | Guardas de vigencia/destino/SET/metadata/owner/manifest correctas; operación/revisión/datos idénticos, candidato0/vínculos0; catálogo, CompanyApplications y8 proyecciones de acceso intactas | PASS API DEV de confirmación antigua |
| ForbiddenPayloads, 00:43:23-06:00, revisión4 vigente | Login200, CONFIRM400 `INVALID_REQUEST`, logout200 | Body válido de operación más `entityType=APPLICATION` y arrays vacíos `applications/users/roles/permissions`; candidato0/vínculos0 y mismos invariantes intactos | PASS API DEV de intento directo de otra entidad/payload prohibido |

Ambos procesos terminaron0, `Result=PASS` y `FailureCode=null`. `ResultLinkedToCandidate=false` es **no aplicable antes de COMMITTED**, porque todavía no hay compañía ni CompanyId; no indica fallo. El candidato0 y los vínculos0 se comprueban en código por parámetros exactos del manifiesto, no por búsquedas de prefijo.

No hubo SQL DML directo, nueva compañía, modificación de roles/usuarios/AU ni otro fixture. Login/logout conservaron sus efectos normales de sesión autorizados. No se observaron valores de credenciales, tokens, cuerpos sensibles ni identificadores privados en las salidas. `postcheck-stale-forbidden.json` confirma el SHA del helper sin cambios y ausencia de patrones JWT/email/Bearer en los JSON saneados; no hizo llamadas API/SQL adicionales fuera de la ventana.

## Cobertura y límites

- **AC05-API:** PASS de la tentativa explícita de otra entidad y rechazo/cero escrituras sobre la candidata entregada. El padre AC05 requiere además el subcaso UI de las otras cuatro cajas, que corresponde al resultado propio del Tester raíz.
- **AC11:** PASS de su capa API stale. La edición/restauración del resumen y los botones antiguos desde Angular pertenecen a la evidencia del Tester raíz; este reporte no los infiere de una solicitud HTTP.
- **AC20:** PASS del payload compuesto prohibido en DEV. Los arrays se enviaron vacíos por instrucción de seguridad del fixture; se rechazó la solicitud completa400. No se probaron aquí arrays no vacíos, cada campo por separado o instrucción remota de Foundry sin aceptación; esas subcapas conservan su evidencia aislada o pendiente.
- **AC23:** CommittedReplay/rechazo tardío aún **no ejecutados en esta primera ventana**; requieren clic de aceptación real, Verify1 y nuevo GO. La preparación del helper no equivale al resultado de esa acción.
- No valida Google, navegador, nuevo login UI, controles disabled ni todo el SPEC. La versión de paquete751 procede del handoff activo; no se midió tag/digest remoto en estos probes.

**Estado del fixture al devolver exclusividad:** operación y manifiesto sin cambios, candidato0 y accesos intactos. Root continúa el recorrido WEB y decide cuándo ceder la siguiente ventana. No se ejecutó Reset ni una verificación SQL adicional posterior a la devolución.

## Evidencia propia

Directorio `TEST-owned-api-20261208/`: preflight, `stale-confirm.json`, `forbidden-payloads.json`, respectivos logs y `*.execution.json`, postcheck e índice de hashes. El productor de cada resultado es este Tester; el helper solo emite alias y booleanos. No se modificaron TEST_REPORT consolidado, DEV_REPORT, decisiones SDD ni implementación.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Continuar aceptación desde Angular | Tester | Root recuperó exclusividad; candidato aún0 | Ejecutar clic real y Verify1, conservando el manifiesto de limpieza |
| Probar replay y rechazo tardío | Tester | Pendiente de nuevo GO, COMMITTED real y Candidate.Id acreditado | Ejecutar CommittedReplay con nueva sesión propia, resultado único y fingerprints intactos |
| Conciliar AC05/11/20 por capas | Coordinator | Dos probes propios PASS, UI aportada por su ejecutor | Enlazar productor/candidata/invariantes y conservar límites sin inferir WEB |

## Segunda ventana — TEST-007-OWNED-API-002, replay y rechazo tardío

**Fecha/zona:** 2026-12-08T00:45:02-06:00, America/Mexico_City. **Productor:** este Tester; fuente del clic Angular y Verify1: Tester raíz, acreditados en el nuevo handoff. La primera versión de este reporte queda conservada en `TEST-owned-api-20261208/TEST-owned-api-v001.md`.

Coordinator informó que Tester raíz hizo el doble clic real en Aceptar dentro de IAB, observó los controles deshabilitados y después el mensaje de registro sin asignaciones. Entregó Verify1 propio `TEST-live-ui-20261208/verify-after-double-click.json` y manifiesto actualizado con Candidate.Id. Esas observaciones WEB **no son ejecución de este runtime**. Luego cedió explícitamente una nueva ventana exclusiva, con UI quieta, para CommittedReplay sobre la misma operación/revisión4. Se guardó preflight independiente `preflight-committed-replay.json` antes de la llamada.

Se recalculó el SHA del helper estable2E84 y se revisó de nuevo la guarda de COMMITTED: exige Candidate.Id real acreditado en el manifiesto; la consulta parametrizada exacta de Code/Name verifica que la única compañía corresponda a ese Id y a Operation.CompanyId/ResultCode/ResultName. No fabrica un ID ni se acepta el replay antes del guardado.

**Ejecución propia:** `powershell.exe -NoProfile`, helper `Invoke-Spec007OwnedActionProbe.ps1`, modo CommittedReplay, revisión4 y GUID sintéticos recibidos; salida nueva `TEST-owned-api-20261208/committed-replay.json`. Una sesión propia A-CHAT por login normal, sin compartir la sesión IAB. No se solicitó una nueva alta.

| Comprobación propia | Resultado observado | Dictamen |
|---|---|---|
| Login normal A-CHAT | HTTP200; identidad y aplicación coinciden con la propiedad SQL/manifiesto | PASS |
| Retry CONFIRM de la operación ya COMMITTED | HTTP200; `replayed=true`, estado COMMITTED y mismos ConversationId/ViewId/OperationId/revisión/Code/Name | PASS API DEV de recuperación idempotente |
| Resultado privado y compañía efectiva | Exactamente una compañía activa con Code/Name confirmados; Candidate.Id del manifiesto, CompanyId de operación e Id SQL real iguales | PASS del vínculo durable; IDs no emitidos |
| Rechazo posterior al commit | HTTP409 `ALREADY_COMMITTED` | PASS; no afirma cancelación o ausencia de guardado |
| Estado posterior de operación/manifiesto | Sin cambio de estado, revisión o valores; manifiesto intacto | PASS |
| Catálogo y asignaciones | GeneralCompanies, CompanyApplications y ocho proyecciones de accesos mantienen los fingerprints anteriores; compañía candidata con0 vínculos | PASS; una fila sigue siendo una, sin nuevas asignaciones |
| Logout propio en finally | HTTP200 | PASS de cierre normal de su sesión |

Proceso exit0, `Result=PASS`, `FailureCode=null` y todos los checks requeridos verdaderos, incluido `ResultLinkedToCandidate=true`. Este último sí aplica al estado COMMITTED, a diferencia de la primera ventana. El ID de compañía no se expone en el DTO público: la igualdad privada se acredita por las guardas SQL antes/después, mientras el replay público verifica los identificadores de flujo y los campos confirmados.

Se devolvió inmediatamente la exclusividad a root después de recibir el resultado. No hubo llamadas API/SQL adicionales después de esa cesión; root mantiene la responsabilidad de Verify/Reset final. No se ejecutó Reset, SQL DML manual, cambio de usuario/rol/AU o fixture nuevo. `postcheck-committed-replay.json` registra SHA sin cambios y salida saneada sin JWT/email/header Bearer. No hubo navegador ni Google en este runtime.

**Cobertura ampliada:** la capa API DEV de AC23 (rechazo tardío tras guardado real) queda PASS y se suma a la ejecución E-ISO anterior; Coordinator la concilia con la observación WEB de su propio ejecutor. El retry real acredita idempotencia y una fila para la misma operación en DEV; no simula en este proceso una pérdida de respuesta o desconexión de red, ni constituye por sí solo la totalidad de AC16. La evidencia de doble clic/disabled/mensaje final pertenece a Tester raíz y no se infiere de este replay. Se conserva el límite de versión: API751 procede del handoff, sin lectura de digest remota en esta ejecución.

**Entrega:** tres modos propios PASS en sus respectivas ventanas. Todas las salidas, preflights, logs, códigos de proceso, postchecks e índice de SHA están en `TEST-owned-api-20261208/`. Los reportes y SDD ajenos permanecieron intactos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar AC05/11/20/23 y guardado único | Coordinator | Tres probes API DEV propios PASS; exclusividad devuelta | Combinar solo las capas exigidas con la evidencia WEB de su ejecutor y conservar límites de AC16 |
| Continuar consultas/UX pendientes y limpieza | Tester | Root recuperó la ventana del fixture | Ejecutar pendientes disponibles y verificar Reset exacto al terminar |
| Cerrar el ciclo de evidencia | Coordinator | Informe propio entregado, sin QA global inferida | Incorporar hashes, productor/candidata/invariantes al seguimiento sin editar resultados originales |

## Tercera ventana — TEST-007-OWNED-API-003, confirmación histórica y conversación distinta

**Fecha/zona:** 2026-12-08T01:02:08-06:00, America/Mexico_City. **Productor:** este Tester. **Asignación:** Coordinator entregó helper, IDs y revisión2 concretos y cedió explícitamente exclusividad con UI quieta y backend sin Enviar. No se ejecutó antes de recibir ese GO y revisar la fuente. El informe anterior se conserva en `TEST-owned-api-20261208/TEST-owned-api-v002.md`.

**Recurso revisado:** `specs/007-alta-compania-chat/tests/Invoke-Spec007HistoricalConfirmProbe.ps1`, SHA `EC0E6ACA760B12F12D2F993B702AEE96ADB61E9A34F83717CF95BCDEB5F9E903`. Es un archivo independiente y no modifica el helper OwnedActionProbe congelado. Se revisaron íntegramente las rutas, guardas, consultas y aserciones; se cotejaron los campos/timestamps y el tratamiento EXPIRED de OPEN_VIEW contra SQLF906 fuente. El selftest/sintaxis comunicado por Developer se recibió como preparación, sin adjudicarlo a Tester.

**Preflight propio:** `preflight-historical-confirm.json`, separado del resultado. Exige manifiesto Run396 LOADED y operación/vista histórica trackeadas, propiedad A-CHAT/ELFARO/conversación exacta, metadata/SET7/target, valores sintéticos HIST exactos, revisión2, `IsCurrent=false`, estado noCOMMITTED compatible (incluido EXPIRED), CompanyId/ResultCode/ResultName nulos. Comprueba además que la candidata original ya registrada sea exactamente una, activa y ligada a un resultado COMMITTED propio del manifiesto, sin vínculos. No fabrica una compañía ni conversación.

Se usó una sesión A-CHAT propia por login normal. El helper solo permite login/logout y CONFIRM; no contiene rutas BEGIN/ChatSave/clear ni ejecuta poda, Load, Reset o SQL DML. Tras el primer rechazo hace una verificación intermedia del estado, timestamps, compañías y accesos. Para el segundo intento genera un GUID de conversación y comprueba por COUNT que no existe antes de enviarlo y que sigue sin existir después. La respuesta404 debe contener solamente `code/message` con el texto genérico exacto, sin snapshot o propiedades adicionales.

**Ejecución propia:** PowerShell5.1 limpio, modo HistoricalConfirm, revisión2, GUID recibidos y nueva salida `TEST-owned-api-20261208/historical-confirm.json`. Proceso exit0, `Result=PASS`, `FailureCode=null`.

| Comprobación propia | Resultado observado | Dictamen |
|---|---|---|
| Login normal e identidad/propiedad de la sesión | HTTP200 y guardas correctas | PASS |
| Confirmación de la vista histórica obsoleta | HTTP409 `VIEW_EXPIRED` | PASS API DEV; no reactiva la propuesta |
| Invariantes intermedios después de ese rechazo | Mismos estado/revisión/valores/CreatedAtUtc/UpdatedAtUtc/ExpiresAtUtc y huellas | PASS; el primer intento no mutó la propuesta ni los datos |
| Confirmación con otra ConversationId inexistente | HTTP404 `OPERATION_NOT_FOUND`, mensaje genérico y sin propiedades extra | PASS de ligadura de conversación y ausencia de filtración de resumen |
| Ausencia de esa otra conversación | Comprobada antes y después | PASS; no creó conversación ni podó historial |
| Compañía del intento HIST | 0 | PASS |
| Candidata original registrada | 1, mismo Id privado del manifiesto y resultado COMMITTED ligado | PASS; no duplicó ni perdió el resultado previo |
| Asignaciones y catálogo | Candidata con0 vínculos; GeneralCompanies, CompanyApplications y ocho proyecciones de acceso con huellas intactas | PASS |
| Operación histórica y manifiesto al finalizar | Inmutables, incluidos timestamps | PASS |
| Logout propio en finally | HTTP200 | PASS de cierre normal |

Las salidas solo contienen alias/booleanos/estados HTTP; no se emitieron credenciales, tokens, cuerpos o identificadores privados. `postcheck-historical-confirm.json` acredita SHA estable y ausencia de patrones JWT/email/Bearer en la evidencia saneada. Root recibió de inmediato la devolución de exclusividad; no se hicieron más llamadas API/SQL después de esa cesión. La responsabilidad del Reset final permanece en root.

**Cobertura AC19:** PASS de la confirmación histórica obsoleta y de los mismos identificadores de propuesta usados con una conversación distinta en DEV. La segunda petición mantiene el mismo actor A-CHAT; **no es una prueba de otra persona autorizada**. La propiedad entre actores tiene su evidencia E-ISO previa y el negativo A-SIN su comprobación API separada. Historial/recarga/readOnly y comportamiento Angular pertenecen a la ejecución del Tester raíz; este reporte no los infiere desde HTTP. No se promueve por sí solo todo AC19 ni QA global. La versión API751/SQLF906 procede del handoff mantenido durante la ventana; no se leyó digest remoto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar las capas de AC19 | Coordinator | Dos rechazos e invariantes propios API DEV PASS | Enlazar con historial/recarga Angular y propiedad por actor, sin confundir conversación distinta con persona distinta |
| Continuar recorrido y limpieza final | Tester | Exclusividad devuelta a root | Completar pendientes y ejecutar/verificar solo Reset acotado cuando corresponda |
| Conservar evidencia | Coordinator | Informe y salidas nuevas entregados | Integrar productor/SHA/candidata y mantener los límites reales |
