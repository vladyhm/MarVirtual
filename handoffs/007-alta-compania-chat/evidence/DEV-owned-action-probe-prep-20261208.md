# Preparación de probes API sobre operación propia

Fecha acreditada de preparación: `2026-12-08T00:42:50.8806871-06:00` (America/Mexico_City), tomada de `DEV-owned-action-probe-prep-20261208/receipt.json`. Responsable: Developer `developer_spec007_fixture`. Es preparación técnica; no se ejecutó ningún probe en DEV ni se marca QA funcional.

## Fuente y resultado

Se entrega `specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1`, SHA-256 `2E84BAF37DE3A0B085B47D4784F21DC5F3FB5FBDED32407FA067F4FB987A4A09`. Copia recuperable en `DEV-owned-action-probe-prep-20261208/Invoke-Spec007OwnedActionProbe.ps1`.

El parser no encontró errores y SyntheticSelfTest pasó con **PowerShell 5.1.26100.9818**, con `System.Net.Http` cargado explícitamente. Las comprobaciones sintéticas incluyen lector selectivo, revisión obsoleta frente a revisión vigente, candidato exacto, rechazo de replay no COMMITTED, conservación/comparación del snapshot, códigos HTTP esperados, ruta de salida fuera del alcance rechazada y serialización de arrays vacíos seguros. Una invocación sin IDs propios fue rechazada antes de SECRET/SQL/API. Los recibos están en la misma carpeta. Durante la preparación no se leyó SECRET ni se abrió SQL, HTTP o Browser/Native.

Se conserva el primer borrador en `Invoke-Spec007OwnedActionProbe.draft1-20261208.ps1`, SHA `2FF15713EF144AAA2B1AE386BDC820AF6150B04322EC7FF0B236D3088A83624B`; la revisión posterior reforzó la validación de destino de evidencia y las guardas del manifiesto. No se modificaron producto, autorización, SDD, otros reportes ni SQL.

## Alcance fijo y condiciones previas

El helper acepta únicamente modo, ConversationId, ViewId, OperationId, Revision y OutputPath nuevo. No admite usuarios, contraseñas, GUID privados de actores, URL ni destino SQL por argumentos. Solo apunta al proxy `http://localhost:4200` y al SQL `127.0.0.1,11433 / MarVirtualDb_Dev` con el principal esperado. La conexión SQL inicializa y comprueba los siete SET antes de consultar.

El manifiesto fijo es `TEST-live-ui-20261208/fixture-manifest.json`, RunId `3963e288-3a36-4d54-af3a-fc176879ec39`. Se exige estado LOADED, versión de fixture y destino correctos, actor/aplicación/conversación propios y Code/Name exactamente iguales a la candidata sintética de ese RunId. **ViewId y OperationId deben haberse trackeado en el manifiesto mediante Verify antes del probe.** El helper no modifica el manifiesto y verifica que su SHA permanezca igual durante la ejecución.

La lectura selectiva autorizada consume solo `userName`, `password`, `applicationCode` de `# Usuario ADMIN portal FARO (QA)` y `userName`, `password` de `#DB development`. Se exige ELFARO; el actor se resuelve en memoria y se comprueba mediante la autorización SQL normal. La conversación y operación deben pertenecer a ese actor y aplicación. El login normal usa `/api/Auth/login`; se comprueba en memoria que su identidad sea la misma y ELFARO. Se llama a `/api/Auth/logout` en finally para el refresh token obtenido en esa invocación. El login/logout conservan sus escrituras operativas normales de sesión; no se afirma que sean operaciones de solo lectura.

El cliente HTTP no sigue redirects ni usa cookies persistentes; únicamente admite las rutas fijas de login, logout, confirm y reject. No emite cuerpos, tokens, usuario, contraseñas, CompanyId ni identificadores privados de las tablas. Los resultados contienen alias, estados/códigos HTTP e indicadores booleanos. OutputPath debe ser un JSON nuevo bajo evidence; se usa CreateNew para no sobrescribir resultados.

## Probes

| Modo | Precondición antes de enviar | Respuesta requerida | Invariantes posteriores |
|---|---|---|---|
| StaleConfirm | SQL READY, vista vigente no vencida, valores actuales exactamente Candidate, revisión solicitada positiva y menor que la revisión SQL actual, candidata ausente | CONFIRM: 409 `SUMMARY_STALE` | Estado/revisión/datos de operación idénticos; candidata=0; catálogo, vínculos y huellas de acceso sin cambios |
| ForbiddenPayloads | SQL READY, vigente/no vencida, Candidate exacta, revisión solicitada igual a SQL, candidata ausente | CONFIRM con cuerpo válido más `entityType='APPLICATION'` y `applications/users/roles/permissions=[]`: 400 `INVALID_REQUEST` | Mismas invariantes de no modificación; no se usan IDs reales en los campos prohibidos |
| CommittedReplay | SQL COMMITTED con ResultCode/ResultName Candidate, misma revisión y una candidata real ligada a Operation.CompanyId. **Verify1 previo debe haber acreditado Candidate.Id en el manifiesto.** | CONFIRM: 200, COMMITTED y replay con los mismos IDs públicos/revisión/valores; REJECT tardío: 409 `ALREADY_COMMITTED` | Mismo resultado SQL ligado al mismo Candidate.Id, candidata=1, vínculos=0; catálogo y accesos sin cambios |

Los tres modos vuelven a observar la operación después del login y abortan si cambió durante esa espera. Las lecturas SQL no ejecutan DML ni corrigen estados. Una implementación defectuosa que acepte el 400/409 podría crear únicamente la candidata ya autorizada: el test debe detectarlo como FAIL, nunca limpiarlo ni continuar como éxito. Los arrays son vacíos; no hay IDs reales de aplicaciones, usuarios, roles o permisos en ellos.

## Cobertura de huellas y metadata

Las huellas se calculan en memoria/SQL y no se emiten. Las consultas de datos de acceso usan columnas explícitas acreditadas por las definiciones oficiales en `D:/Proyectos/API_dev/DataBase/`:

- Users: Id, flags de cuenta y CompanyId; no consulta PasswordHash, PasswordSalt, username, email o teléfono. Excluye LastLoginAt.
- Applications, ApplicationUsers, Roles, UserRoles, RoleScreens y Screens: identificadores/estado y campos de catálogo o asignación declarados en sus DDL oficiales; roles/pantallas son int según esas fuentes. ApplicationUsers excluye LastAccessAt.
- CompanyApplications: claves y IsActive. GeneralCompanies: Id, Code, Name, IsActive, CreatedAt.

Antes de consultar esas proyecciones comprueba existencia y tipos de cada columna seleccionada; falta o desviación provoca bloqueo, sin escribirlas. También comprueba el marcador/versionado del SP SPEC007. Estas comprobaciones acreditan las proyecciones declaradas, no todas las columnas o posibles permisos de otros módulos. No leen hashes/salts ni refresh tokens mediante SQL. La tabla operativa de sesiones queda fuera de las huellas por los efectos normales del login/logout.

La igualdad de huellas exige una ventana exclusiva, sin clicks simultáneos ni otras altas/asignaciones durante el probe. Un cambio concurrente legítimo también bloquea el resultado: no se oculta para obtener PASS.

## Uso para Tester tras handoff exclusivo

Coordinator debe entregar los IDs públicos y revisiones del resumen real; no usar los del harness sintético. Para el READY actual de revisión 4, la secuencia preparada es:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1 -Mode StaleConfirm -ConversationId <GUID> -ViewId <GUID> -OperationId <GUID> -Revision 2 -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/api-stale-confirm.json
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1 -Mode ForbiddenPayloads -ConversationId <GUID> -ViewId <GUID> -OperationId <GUID> -Revision 4 -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/api-forbidden-payloads.json
```

Después de que la UI haya confirmado el alta y Verify1 haya registrado el Candidate.Id real, usar la revisión del resultado COMMITTED:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007OwnedActionProbe.ps1 -Mode CommittedReplay -ConversationId <GUID> -ViewId <GUID> -OperationId <GUID> -Revision <REVISION_COMMITTED> -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-live-ui-20261208/api-committed-replay.json
```

Estos comandos son procedimiento, no evidencia de ejecución. Las pruebas sintéticas no acreditan la metadata efectiva, la conectividad ni resultados HTTP de DEV; el primer uso real debe registrar cada etapa y el dictamen de Tester. Si la vista vence, el helper bloquea antes del envío; no debe atribuir VIEW_EXPIRED a la prueba de revisión obsoleta.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar helper y aceptar handoff | Tester `tester_spec007_provider` | Fuente/SHA y smoke sintético entregados | Revisar guardas, aceptar revisión y esperar GO exclusivo de Coordinator |
| Entregar IDs y ventana | Coordinator en Tribu 07 | READY revisión 4 observado en UI; sin ejecución por Developer | Confirmar tracking Verify0, entregar IDs/revisiones y pausar clicks |
| Ejecutar Stale/Forbidden | Tester | Solo tras revisión y GO; dentro de vigencia | Registrar 409/400 e invariantes, devolver control exclusivo a Coordinator |
| Ejecutar replay ya confirmado | Tester | Depende de aceptación UI y Verify1 | Registrar replay200/reject409, candidata única y vínculos0 |
