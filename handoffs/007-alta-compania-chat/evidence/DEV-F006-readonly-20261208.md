# Lectura DEV del estado sintético F006

Fecha acreditada: `2026-12-08T00:52:47.6155944-06:00` (America/Mexico_City), tomada del JSON de ejecución final. Responsable: Developer `developer_spec007_fixture`. Comprobación técnica de lectura; no sustituye el retest independiente de Tester ni la observación Angular.

## Resultado

F006 existe y el subconjunto necesario para el par de usuarios de APP_A coincide con la fuente oficial. La compañía sintética coincide exactamente, las tres aplicaciones sintéticas y los cuatro usuarios reservados tienen los IDs/marcadores/eligibilidad esperados y no hay colisiones de claves. APP_A tiene exactamente dos filas de membresía, ambas activas y correspondientes a USER01 y USER04; no hay miembros inesperados.

No se necesita restauración para este alcance. No se ejecutó ni preparó DML de restauración. No hubo API, login, Load, Reset, cambios de cuentas/roles/asignaciones o interacción de Browser. La fixture viva de SPEC007 no se tocó.

## Fuente y guardas

Fuente F006: `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql`, SHA-256 fijado `ABBC3F1E6F76F64FC8A61A14A078B7DCFB5F9C4D607414A54F215840E445D35E`. El helper compara ese SHA antes y después de la lectura; no ejecuta el SQL del fixture.

Fuente nueva reutilizable: `specs/007-alta-compania-chat/tests/Assert-Spec007F006State.ps1`, SHA-256 final `CF50C948B1227A195608F3CE9F5D6A628CCB15445E079136B3F854A9286BAD2A`.

- Lector acotado por encabezado exacto: A-CHAT solo userName y `#DB development` solo userName/password. No consume la contraseña QA.
- Destino fijo `127.0.0.1,11433 / MarVirtualDb_Dev`; comprueba DB_NAME, ORIGINAL_LOGIN y USER_NAME contra el principal esperado. ELFARO se resuelve y compara con el ID oficial; se exige el control oficial CHAT sin cambiar autorización.
- Se inicializan y comprueban los siete SET antes de las lecturas; seis ON y NUMERIC_ROUNDABORT OFF.
- Compara únicamente IDs y marcadores sintéticos exactos de compañía, APP_A/APP_B/APP_ORPHAN y USER01..USER04 declarados por el fixture. Para usuarios, proyecta COUNT y comprueba alias, nombre, correo sintético esperado y flags de elegibilidad mediante predicados; no selecciona filas de perfil ni devuelve sus campos.
- Los únicos datos recuperados sobre APP_A son agregados de ApplicationUsers por el ID sintético exacto y los IDs esperados de USER01/USER04. Un miembro ajeno produce conteo de inesperados y falla; no se lee ni lista su perfil. No consulta PasswordHash, PasswordSalt, tokens, sesiones o cuentas reales para realizar una búsqueda amplia.
- La salida contiene alias de prueba, booleanos, conteos y oráculo simbólico USER01/USER04, sin mails, nombres reales, GUID privados ni credenciales. OutputPath es un JSON nuevo bajo evidence, sin sobreescritura.

## Evidencia

| Archivo | Resultado | SHA-256 |
|---|---|---|
| `DEV-F006-readonly-20261208-run1.json` | PASS; primera lectura | `3DDAEA12E8E30C342425922A41D9B58CF3A1E083375CAA49A0649B50E9041042` |
| `Assert-Spec007F006State.run1-20261208.ps1` | Fuente inicial conservada | `00381D7AB1DF9B5F48010292219DD8415F00B229CB12EF7E59F2AB1B5A814632` |
| `DEV-F006-readonly-20261208-run2-guards.json` | PASS; añade indicadores explícitos de guardas y corrige codificación del texto de alcance en PS5.1 | `4584ECAC3FD0B2A72FA3A53E6BF343A8FF879176F8D8FA651BAC0FEF9B45CCA6` |

Los campos finales `SourceManifestMatched`, `TargetAndPrincipalMatched`, `SetOptionsMatched`, `ActorAndApplicationResolved`, `ChatAuthorized` y `OracleUser01AndUser04Matched` son verdaderos. Conteos: apps exactas 3, usuarios exactos 4, colisiones 0, membresías APP_A 2, miembros esperados activos 2, miembros inesperados 0. Parser sin errores y selftest PASS con PowerShell 5.1.26100.9818; el selftest rechaza miembro inesperado, usuario faltante y lectura de contraseña QA.

La segunda lectura se hizo tras añadir las guardas explícitas al resultado y evitar un texto de alcance mal decodificado por PS5.1; no amplió consultas ni alteró reglas. Los resultados iniciales permanecen recuperables.

## Reutilización por Tester

Tras la asignación y revisión de fuente, Tester puede ejecutar su lectura independiente, con ruta nueva:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Assert-Spec007F006State.ps1 -Mode Assert -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-F006-readonly-20261208.json
```

Luego puede usar el par ya registrado en T073:

- `Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A`
- `Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A`

Expected de ambas: intención APPLICATION_USER, conjunto exacto USER01/USER04 y cardinalidad 2, Foundry=0. Esta lectura acredita el dataset; todavía hace falta capturar la respuesta y renderizado del mismo request Angular mediante la observabilidad aprobada del IAB. No listar todos los usuarios y filtrar después.

El helper no verifica todas las relaciones, pantallas, dispositivos y roles de la matriz F006 ni acredita el header HTTP o Foundry. Una falla de fuente, destino, permiso o datos queda bloqueada con un código saneado; no intenta restaurar el fixture. El diagnóstico de búsqueda de compañía por código continúa a cargo de Developer backend.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Lectura independiente F006 | Tester | Helper/fuente/SHA entregados; Developer PASS | Revisar y ejecutar con OutputPath propio tras asignación |
| Par Angular con conjunto sintético | Tester / Coordinator | Dataset APP_A acreditado técnicamente; observabilidad por resolver | Enviar ambas preguntas con filtro en servidor y cotejar colección completa/status/intent/header |
| Basal después de Reset007 | Ejecutor exclusivo asignado | Preparación separada, sin ejecutar aquí | Usar lector basal después de conservar el resultado del alta y ejecutar Reset propio |
