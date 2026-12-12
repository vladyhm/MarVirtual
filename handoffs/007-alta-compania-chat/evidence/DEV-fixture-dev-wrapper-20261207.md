# Wrapper DEV del fixture SPEC007

Fecha: 2026-12-07 23:31 -06:00 (America/Mexico_City). Responsable: Developer, preparación de fixture y pruebas técnicas. No es dictamen independiente de Tester.

## Resultado

Se entrega `specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1` para utilizar el fixture existente sin poner credenciales ni identificadores privados de usuario/aplicación en argumentos o salida. SHA-256: `FB5DEB0BA6D547C86811715E85F07B3CD475DB8F5989C38543512189D89E4062`.

La comprobación de identidad de solo lectura pasó contra el destino autorizado y una conversación real iniciada por el smoke HTTP de Developer. Con el acuse exclusivo de ese Developer se ejecutó una carga y verificación inicial: siete compañías sintéticas propias, candidata ausente, ninguna asignación creada o modificada. El control de las siguientes operaciones y del reset se devolvió a `developer_devqa_identity`; este agente no ejecutará mutaciones paralelas.

## Guardas

- Destino fijo: `127.0.0.1,11433`, catálogo `MarVirtualDb_Dev`, principal esperado `marvirtual_dev`. No existe selección libre de ambiente ni de usuario SQL.
- Lectura selectiva por encabezado exacto en el almacén autorizado: de `# Usuario ADMIN portal FARO (QA)` solo `userName`; de `#DB development`, `userName` y `password`. La contraseña del usuario QA no se consume en este wrapper. No se imprimen valores.
- El actor y la aplicación ELFARO se resuelven únicamente en memoria. Se exige resolución única y se llama al control oficial `MARVIRTUAL.Chat_AssertFaroAdmin`; no se alteran permisos ni cuentas.
- La conexión inicializa y comprueba los siete SET antes de DML/RPC: seis ON y `NUMERIC_ROUNDABORT OFF`. Cada conexión posterior es la del fixture original, que también inicializa los siete SET.
- Antes de Load se exige ConversationId, ViewId y OperationId del BEGIN real. Se verifica pertenencia exacta al actor/aplicación/conversación, vista vigente, operación pendiente no vencida y propietario del historial. Se rechaza Load sin esos datos antes de leer SECRET o abrir SQL.
- Load exige baseline de cinco compañías y diez CompanyApplications. No se autorizan fixtures mutantes simultáneos.
- Verify/Reset exigen el manifiesto original bajo la carpeta de evidencia de SPEC007, mismo destino, actor/aplicación y conversación. La limpieza conserva las guardas originales por identidad y contenido; no elimina por prefijo ni por cascada.
- El password SQL pasa al fixture en el entorno del mismo proceso y se restaura al salir. La invocación del fixture es en proceso con variables privadas, nunca argumentos de un proceso hijo. La salida RawDataSource solo contiene RunId y valores sintéticos cuya pertenencia al RunId se valida. No volcar el manifiesto completo: contiene identificadores operativos privados necesarios para la verificación.

## Comprobaciones realizadas

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Parser PowerShell | PASS; cero errores | ParseFile sobre el wrapper con el SHA indicado |
| SyntheticSelfTest | PASS; sin SECRET ni SQL | Parser selectivo, no selección de password QA, rechazo de datos de salida ajenos al RunId |
| Load sin IDs | PASS: rechazo, sin manifiesto | `DEV-fixture-dev-wrapper-20261207/refused-no-flow.json.result.json` |
| DryRunIdentity con BEGIN propio | PASS; Writes=0 | `DEV-fixture-dev-wrapper-20261207/dryrun-own-flow.json` |
| Destino/principal/actor/aplicación/CHAT/propiedad/SET7 | PASS | Mismo dry run, valores privados no emitidos |
| Baseline previa a Load | PASS: GeneralCompanies=5; CompanyApplications=10 | Mismo dry run |
| Load y Verify0 | PASS; siete semillas; candidata=0; asignaciones intactas | `DEV-fixture-dev-wrapper-20261207/load-sanitized.json` |

Fuente del fixture original sin cambios: `specs/007-alta-compania-chat/tests/Invoke-Spec007Fixture.ps1`, SHA-256 `2836BC7F34F47B3E790BC7FC598551E8ECCADED8186B805EE164F86527FCAB5D`. Se conservan sus pruebas aisladas y la compatibilidad con T006 real documentadas en los informes previos.

La carga autorizada usa RunId `1b125621-707c-44ec-8708-aa10f8fd7143`, manifiesto `DEV-fixture-dev-wrapper-20261207/dev-smoke-manifest.json`. SHA inicial del manifiesto tras Load+Verify0: `B1A214102FB6D43DD176927598324B0BA52F7630C21B98CAE7FA6CBF6CC04972`; cambia al registrar nuevas operaciones/verificaciones. La salida saneada de Load tiene SHA `4F5EFE3E7E058B2118A1626A86BF81EBA0ADDBE609FCABF4931851F59C23D0C0`; el dry run tiene SHA `7C74F0283F0089956CA55317B3035EF2DF80EB9F76E584BF0CB41D579AF9665F`.

## Procedimiento para el ejecutor

Desde la raíz del proyecto, el ejecutor autorizado inicia sesión y BEGIN mediante el flujo que esté comprobando. Para UI toma los IDs públicos del resumen real en `app-company-registration-summary`: `data-company-conversation-id`, `data-company-view-id`, `data-company-operation-id`, `data-company-revision`, `data-company-state`. No tomar IDs del harness visual sintético.

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode DryRunIdentity -ConversationId <GUID> -ViewId <GUID> -OperationId <GUID>
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode Load -ManifestPath handoffs/007-alta-compania-chat/evidence/<carpeta-propia>/manifest.json -ConversationId <GUID> -ViewId <GUID> -OperationId <GUID>
```

No repetir Load para el RunId ya cargado. La candidata y vectores exactos están en la salida RawDataSource saneada. Para verificar cada caso, registrar su ViewId/OperationId propios y expectativa cero o uno. ConversationId se obtiene del manifiesto original.

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode Verify -ManifestPath handoffs/007-alta-compania-chat/evidence/DEV-fixture-dev-wrapper-20261207/dev-smoke-manifest.json -ViewId <GUID> -OperationId <GUID> -ExpectedNewCompanyCount 0
# Tras confirmar la candidata, usar ExpectedNewCompanyCount 1.
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode Reset -ManifestPath handoffs/007-alta-compania-chat/evidence/DEV-fixture-dev-wrapper-20261207/dev-smoke-manifest.json
```

El Reset solo corresponde al ejecutor que recibió control exclusivo, después de trackear todos sus objetos y conservar la evidencia. No limpia la fixture temporal de acceso A-SIN-CHAT, no cambia usuarios y no crea roles. La carga no comprueba el login, Google, navegador ni los casos funcionales completos; esos resultados pertenecen a sus ejecutores y reportes.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Casos HTTP integrados y reset propio | Developer `developer_devqa_identity` | Fixture cargada; control exclusivo entregado | Usar RawDataSource, trackear objetos de cada caso y ejecutar Verify/Reset final |
| QA formal del alta | Tester en Tribu 07 | Depende de candidata y acceso al navegador del chat | Ejecutar desde sesión propia; conservar resultado por caso sin convertir esta comprobación en PASS independiente |
| Seguridad focal aislada adicional | Developer `developer_spec007_fixture` | Siguiente tarea autorizada, sin acceso a DEV | Cubrir revocación de CHAT, sesión inválida y rechazo de payload/asignaciones con LocalDB propia |
