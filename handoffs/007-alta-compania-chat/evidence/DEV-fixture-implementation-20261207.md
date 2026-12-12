# Developer — T009/T025 fixture y verificador SPEC007

**Fecha/zona:** 2026-12-07, America/Mexico_City. **Asignación:** SDD-007-053 y despacho del Coordinator a `developer_spec007_fixture`, en el mismo chat. **Nivel:** L3. **Estado:** código y smoke representativo aislado completados; compatibilidad contra migración final pendiente de que backend congele T006. No se ejecutó fixture en DEV compartido.

## Entrega y alcance

- `specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1`: Load/Verify/Reset, parámetros tipados, RunId y manifiesto exclusivo bajo `handoffs/007-alta-compania-chat/evidence`. LocalDB exige instancia fija y base propia exacta `FaroSpec007_<GUID>`. El modo DEV exige destino explícito `127.0.0.1,11433`/`MarVirtualDb_Dev`; Load/Reset requieren acuse operativo `-DevWriteAuthorized`, que no sustituye preflight ni aprobación T004/T010. Credencial SQL futura solo desde variable de proceso autorizada, nunca argumento; esta entrega no la leyó.
- `tests/fixtures/CompanyRegistration.Dev.sql`: batch parametrizado, sin DDL ni usuarios/cuentas. Inserta siete compañías sintéticas únicas: control, colisiones independientes Code/Name activas/inactivas y fronteras 49/99, 50/100 UTF-16. Reserva datos nuevos por RunId y entrega vectores 51/101, espacios U+0020, mayúsculas, acentos y pares sustitutos UTF-16. No siembra claves duplicadas que infrinjan índices.
- `tests/Test-Spec007Fixture.ps1`: ejecutor propio LocalDB, marcador de propiedad, esquema representativo con índices PERSISTED CI_AS y tablas mínimas de operaciones/vistas usadas por el fixture. No usa dobles de negocio para afirmar el proveedor completo: comprueba exclusivamente seguridad y capacidad del fixture.

El script inicializa las siete opciones SET en cada conexión **antes del primer DML**. Verify compara cada control por Id/Code/Name/IsActive/CreatedAt, acredita antes 0 o después 1 para la candidata y conserva su Id exacto. Compara también una huella de contenido/identidades de CompanyApplications calculada en SQL: no exporta filas de negocio. Ninguna compañía propia puede tener asignaciones.

Las vistas/operaciones se registran únicamente mediante IDs explícitos (`-TrackViewId`, `-TrackOperationId`) y un tuple usuario/aplicación/conversación fijado en Load. Reset verifica propiedad de esos IDs, rechaza operaciones no registradas y resultados ligados a otra compañía, elimina solo operaciones y vistas propias, inspecciona todas las FK entrantes y aborta ante una dependencia ajena. Requiere visibilidad de metadata y bloquea cascadas/triggers habilitados que pudieran ampliar sus efectos. Nunca borra por prefijo ni modifica filas referenciantes para conseguir reset.

El manifiesto guarda IDs antes de commit con estado pendiente; solo publica RESET cuando SQL confirma commit. Si se interrumpe el recibo final después del reset, puede recuperar el estado comprobando ausencia de todos sus IDs, sin tocar una vista ajena. Un estado RESET no se emite antes de confirmar la transacción SQL.

## Ejecución real y resultados

Comando usado desde la raíz:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Test-Spec007Fixture.ps1
```

Ejecutor observado: Windows PowerShell **5.1.26100.9818**. SQL LocalDB **17.0.1155.3**, `IsLocalDB=1`. La última ejecución terminó exit **0** con **8/8 PASS técnicos**:

| Caso | Resultado | Alcance demostrado |
|---|---|---|
| F001 destino | PASS | Un destino fuera de LocalDB propia se rechaza antes de conectar o crear manifiesto |
| F002 Load/Verify y fronteras | PASS | Siete filas, datos límite/vectores UTF-16, cero asignaciones |
| F003 control alterado | PASS | Verify y Reset bloqueados; cero borrado parcial |
| F004 compañía nueva y asignación indebida | PASS | Registro exacto del nuevo Id; verificador detecta conteo incorrecto y vínculo extra sin borrar filas |
| F005 propiedad de operación/vista | PASS | Rechazo de vista de otro operador; registro solo de IDs propios |
| F006 FK adicional | PASS | Dependencia ajena bloquea; la eliminación previa de operaciones propias se revierte en la misma transacción |
| F007 Reset | PASS | Solo datos propios eliminados, vista ajena conservada y reintento idempotente |
| F008 recuperación de recibo | PASS | Reset ya confirmado recupera estado de manifiesto pendiente sin otro borrado |

Evidencia final: `DEV-fixture-selftest-2869946855cd4a9e842fb00a3c655c24/results.json` y su manifiesto sintético. Su base exacta `FaroSpec007_2869946855cd4a9e842fb00a3c655c24` se eliminó tras verificar LocalDB, nombre y marcador. No se usó `ROLLBACK IMMEDIATE` ni borrado por prefijo. `DEV-fixture-cleanup-verification.json` verifica de forma independiente que las **nueve bases exactas** creadas por las ejecuciones de este trabajo ya no existen.

Se preservan los primeros FAIL en sus propios `DEV-fixture-selftest-*/results.json`. Se corrigieron adaptación de claves SqlConnectionStringBuilder de PowerShell 5, sintaxis de alias SQL, normalización minúscula de GUID para propiedad BIN2 y huella no nula de tabla vacía. Ningún fallo se ocultó ni se atribuye a DEV. Tras los primeros 7/7, se añadió recuperación de recibo y guardas de cascada/metadata/triggers; la suite final 8/8 cubre la versión actual. No se repitió una suite ajena.

## Uso previsto del fixture

```powershell
# Sobre una base propia ya preparada por el ejecutor; no crea la base ni instala la migración.
./specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1 -Mode Load -Database FaroSpec007_<GUID_N> -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion>/fixture.json
./specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1 -Mode Verify -Database FaroSpec007_<GUID_N> -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion>/fixture.json
# Después del alta autorizada, verificar y registrar exactamente la candidata creada:
./specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1 -Mode Verify -Database FaroSpec007_<GUID_N> -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion>/fixture.json -ExpectedNewCompanyCount 1
./specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1 -Mode Reset -Database FaroSpec007_<GUID_N> -ManifestPath handoffs/007-alta-compania-chat/evidence/<ejecucion>/fixture.json
```

Los placeholders anteriores no son comandos que se hayan ejecutado literalmente. El manifiesto conserva el destino/identidades de cada ejecución. Para registrar operaciones, Load recibe los GUID existentes del operador/aplicación/conversación de prueba; Verify añade los IDs concretos devueltos por el API. El fixture no crea cuentas ni conversaciones. Sin esos IDs no se intenta limpiar operaciones.

## Helper de identidades QA existente

Por asignación adicional del Coordinator se amplió `Stage-AChat-Clipboard.ps1` con `-Identity A-CHAT|A-SIN-CHAT`, predeterminado A-CHAT. Mantiene los comandos originales; solo mapea los dos encabezados exactos ya autorizados y exige ELFARO. Snapshot previo: `../snapshots/Stage-AChat-Clipboard-v001.ps1`, SHA `7FC0DBCD2FECC311B492A4A2F0AEFD5DD2A3D253099FF549439C375E99DE4DB1`.

Se ejecutó `-Action SyntheticSelfTest` con cada alias: **2/2 PASS**, sin abrir SECRET ni intentar login. El clipboard quedó limpio. Evidencia `DEV-QA-helper-identities-selftest.json`. La autenticación de A-SIN-CHAT y su rechazo real siguen bajo Tester, en el IAB de este chat; el nombre de la sección no es un PASS.

## Huellas de la entrega

| Archivo | SHA-256 |
|---|---|
| Invoke-Spec007Fixture.ps1 | `2836BC7F34F47B3E790BC7FC598551E8ECCADED8186B805EE164F86527FCAB5D` |
| CompanyRegistration.Dev.sql | `A06FF1E7434F1D1BA601B7510A90E996BCB644421A25ABDC4636F2DCB21B6125` |
| Test-Spec007Fixture.ps1 | `B3510845AD24A3C5D667A6161447A15D2566C9F5C8209DE7C64BE663CA857CD4` |
| Stage-AChat-Clipboard.ps1 | `26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62` |

Git plataforma revalidado: `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`. Se preservó trabajo previo; sin commit/push, SDD de decisión, reportes ajenos, SQL DEV, producción o infraestructura modificados. El proveedor real T006/T007 y las cuentas no se declaran validados por este smoke.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revalidar compatibilidad del fixture con migración final | Developer | Fixture representativo 8/8; backend aún edita SQL final | Ejecutar Load/Verify/Reset contra T006 final en LocalDB propia, sin repetir casos no afectados |
| Incorporar nueva huella/alias del helper al procedimiento | Coordinator | A-CHAT/A-SIN-CHAT soportados; smoke sintético 2/2 | Actualizar la referencia del runbook antes del QA negativo; conservar la evidencia original de A-CHAT |
| Validar el flujo integrado de alta | Tester | Pendiente de candidata, migración/gates y datos preparados | Ejecutar los casos desde IAB de este chat con identidades existentes, sin atribuirse los smoke Developer |

## Actualización — compatibilidad con T006 real acreditada

**2026-12-07, America/Mexico_City:** P016 del runner real de proveedor ejecutó **Load/Verify/Reset con exit 0** contra el esquema creado por la migración exacta SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`, en LocalDB propia. Resultado recuperable en `DEV-provider-draft-tests/provider-F9062769-run6.json` (P016 PASS). No se repitieron los ocho casos representativos para atribuirles el carácter de integración real; se ejercitó únicamente la compatibilidad adicional necesaria. El gate de ejecución en DEV compartida sigue independiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Integrar T009/T025 al candidato | Coordinator | Código, smoke8/8 y compatibilidadT006 real PASS | Enlazar estas evidencias y mantener el destino/gates del despliegue real |
| Usar fixture en pruebas integradas | Tester | Pendiente de candidata/entorno DEV listos | Load/Verify/Reset por RunId/IDs exactos; no limpiar por prefijos ni crear identidades |
