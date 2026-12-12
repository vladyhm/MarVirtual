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
