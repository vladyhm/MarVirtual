# Comprobación explícita de propiedad de conversación

Fecha acreditada: `2026-12-08T00:06:18.0420175-06:00` (America/Mexico_City), recibo del ejecutor en `DEV-assert-conversation-20261208/receipt.json`. Responsable: Developer `developer_spec007_fixture`. Comprobación de acceso de solo lectura, no dictamen independiente de Tester ni validación del login.

## Resultado

Se añadió `-Mode AssertConversation` a `specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1`. Comprobó que la conversación conocida `fa7b433e-f36b-1410-89c5-007abd9c3a9b` existe y pertenece simultáneamente al actor de A-CHAT y a la aplicación ELFARO resueltos en memoria. El resultado expone únicamente alias, indicadores de control y opciones SET; no expone identificadores privados, nombre de usuario, contenido de mensajes, credenciales ni tokens.

El procedimiento efectivo `MARVIRTUAL.Chat_GetConversation`, leído mediante metadata en memoria, coincide con la fuente oficial aprobada de `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/006_SPEC005_Presentation.sql`. La comparación normaliza espacios y la declaración CREATE/ALTER. La fuente coincidente contiene el control oficial `Chat_AssertFaroAdmin` y, en sus tres ramas de consulta, los filtros conjuntos ConversationId, OwnerUserId y OwnerApplicationId. Los indicadores `ProcedureMatchesApprovedSource`, `ProcedureAuthorizationGuardAccredited` y `ProcedureOwnershipFiltersAccredited` son verdaderos. No se devolvió la definición SQL en la salida.

La propiedad directa y la metadata del procedimiento son comprobaciones diferentes. AssertConversation exige propiedad directa; los indicadores de metadata expresan lo que se pudo acreditar, sin inventarlo cuando la definición o la fuente no están disponibles. En esta ejecución se acreditaron ambas. El acceso a un canary sintético propio observado por Coordinator en el navegador debe conciliarse con estos resultados por Coordinator; este agente no hizo llamadas Browser/Native ni leyó su sesión.

## Implementación y guardas

- Conserva exactamente el lector acotado de `# Usuario ADMIN portal FARO (QA)` —solo `userName`— y `#DB development` —`userName` y `password`—. La resolución privada del actor/aplicación y el control oficial de CHAT permanecen iguales.
- Mantiene el destino fijo y comprueba principal/base efectivos y los siete SET antes de la lectura. No invoca el fixture, no prepara el entorno con password para el fixture y no ejecuta Load, Reset, actualización de estados ni DML.
- Requiere ConversationId no vacío y rechaza ViewId, OperationId o ManifestPath antes de leer SECRET. El WHERE parametrizado exige los tres criterios de pertenencia simultáneamente. Una conversación inexistente o ajena se rechaza con el mismo mensaje genérico.
- `DryRunIdentity` conserva su función anterior y ahora declara explícitamente `ConversationOwnershipChecked=false`: pasar solo ConversationId a ese modo no acredita propiedad. Para esa comprobación debe usarse AssertConversation.
- SyntheticSelfTest añade comprobaciones de coincidencia de metadata, desviación del filtro del propietario y metadata inexistente, sin SECRET ni SQL.

## Evidencia

| Elemento | Resultado / SHA-256 |
|---|---|
| Wrapper anterior conservado en `Invoke-Spec007DevFixture.before-AssertConversation-20261208.ps1` | `FB5DEB0BA6D547C86811715E85F07B3CD475DB8F5989C38543512189D89E4062` |
| Wrapper nuevo | `9FD6ECC22E663F865468F4F6B3CD990F09BAE2188B34B95D6F051BB81C104EC9` |
| Parser PowerShell | PASS; cero errores |
| SyntheticSelfTest | PASS; parser selectivo, alcance sintético y tres comprobaciones de metadata; sin SECRET/SQL |
| `DEV-assert-conversation-20261208/assert-own-conversation.json` | PASS; SHA `BBC81789F3A99B4E372C6596F8B789E4E393B8A28A6C9AC6AB3BC071211A9505` |
| `missing-id-guard.json` | PASS; rechaza antes de SECRET/SQL |
| `unavailable-conversation-guard.json` | PASS; rechaza ID de control inexistente, solo lectura |
| `extra-flow-arguments-guard.json` | PASS; rechaza argumentos del flujo de escritura antes de SECRET/SQL |

Los cuatro últimos archivos están bajo `DEV-assert-conversation-20261208/`. El resultado real acredita `ChatAuthorized`, `ConversationOwnershipChecked`, `ConversationOwned` y todos los indicadores de metadata verdaderos; los seis SET requeridos están ON y NUMERIC_ROUNDABORT está OFF. No se alteró el manifiesto de fixture ni los datos de compañías, accesos o conversaciones.

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1 -Mode AssertConversation -ConversationId fa7b433e-f36b-1410-89c5-007abd9c3a9b
```

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar canary y cuenta de la sesión | Coordinator en Tribu 07 | Propiedad A-CHAT/ELFARO y filtros efectivos acreditados; sin Browser en esta entrega | Referenciar el resultado junto con su observación propia del canary, sin convertirlo en PASS de Tester |
| QA real disponible por capa | Tester en el mismo chat | Depende del control vigente del navegador | Continuar los casos independientes; separar acceso, entrada nativa y flujo de alta |
