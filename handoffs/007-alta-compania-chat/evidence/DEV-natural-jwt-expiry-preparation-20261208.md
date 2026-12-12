# Preparación: rechazo natural por expiración JWT — SPEC 007

**Fecha:** 2026-12-08 (America/Mexico_City)  
**Estado:** PREPARADO, pendiente de GO del Coordinator. No se ejecutó el modo `NaturalExpiry`.

## Alcance y separación de sesiones

Se preparó `specs/007-alta-compania-chat/tests/Invoke-Spec007NaturalJwtExpiry.ps1`. El proceso futuro mantendrá en memoria un JWT emitido por el login normal A-CHAT/ELFARO, comprobará el acceso CHAT con `GET /api/Auth/my-screens`, calculará su límite de expiración y esperará sin crear ni actualizar operaciones. Mientras tanto, la persona autorizada creará una propuesta READY desde la pestaña IAB en otra sesión normal de A-CHAT. La evidencia de la consulta expirada y la propuesta de la UI corresponden a sesiones distintas de la misma identidad QA; esta prueba no demuestra que la UI de la sesión expirada siga autenticada ni su comportamiento visual al vencer.

Al aparecer el archivo de handoff, el proceso lo lee una vez, coteja su SHA y la propiedad de conversación/vista/operación. Después abre una conexión SQL de solo lectura con SET7, comprueba READY/revisión 2/vista vigente/no expirada, ausencia de la compañía candidata, metadatos del proveedor y fingerprints de las ocho tablas de acceso. Al llegar a `exp + ClockSkew + buffer`, exige primero que el mismo JWT reciba 401 en el endpoint de solo lectura `/api/Auth/my-screens`, y vuelve a comprobar que la propuesta continúa READY y vigente. Solo entonces envía una vez `POST .../confirm`; exige 401 y vuelve a cotejar que no cambió la operación, que la candidata sigue ausente, que no hay vínculos y que los fingerprints no cambiaron. Si cualquier precondición falla, no envía CONFIRM. En `finally` cierra normalmente la sesión de refresh; no presume que logout revoque un access JWT.

No se hizo login, no se leyó SECRET, no se abrió SQL ni se llamó al API. El modo `SyntheticSelfTest` no espera, no autentica y no escribe. También coteja localmente el SHA del script SQL F906 antes de permitir el modo real; ese chequeo ocurre antes de cualquier espera prolongada. El resultado global solo puede ser `PASS` si el logout HTTP 200 se confirma.

## ClockSkew y ventana calculada

La observación real de Tester en `TEST-jwt-expiry-preflight-20261208.json` indica JWT normal de 900 segundos y coincidencia con el TTL de la operación de 900 segundos. El helper no toma esa coincidencia como prueba de expiración antes del skew.

Lectura estática local acreditable: el `Program.cs` del API Release tiene `ValidateLifetime = true` y no asigna `ClockSkew`; la DLL oficial Release `Microsoft.IdentityModel.Tokens` es versión `7.7.1.0`. La reflexión sintética sobre esa DLL reportó `TokenValidationParameters.ClockSkew = 300` segundos. El helper fija hashes de `Program.cs` y la DLL local y detiene la ejecución si hay drift. El digest de imagen en el HMS no es verificable, por lo que no se afirma inspección directa del ensamblado que está cargado en el contenedor remoto. Para evitar atribuir una denegación a la expiración solo por el reloj local, el helper requiere un 401 real del mismo JWT en `/my-screens` antes de CONFIRM; si recibe 200/403 o cualquier otro resultado, aborta sin CONFIRM. La fecha de espera se calcula como `exp + 300s + 30s` en UTC. También exige que la propuesta siga vigente según SQL al llegar a la ventana y justo antes del único CONFIRM; si su TTL de 15 minutos ya venció, aborta sin enviar la acción.

## Autoprueba y procedencia

Comando ejecutado después de corregir la ruta SQL oficial:

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NaturalJwtExpiry.ps1 -Mode SyntheticSelfTest
```

Resultado `PASS`, Windows PowerShell `5.1.26100.9818`: `SecretRead=false`, `ApiCalled=false`, `SqlOpened=false`, `WaitPerformed=false`, `ConfirmSent=false`, `TokenEmitted=false`. Como parte de esta autoprueba se leyó localmente la fuente `Program.cs`, se reflejó el valor default de la DLL Release indicada y se cotejó el SHA del SQL F906 desde `API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`; no se contactó con el runtime remoto.

SHA-256:

- Helper actualizado: `BCE7675C29D28FCEA66D36076844E647064E99B4795D394D61C830528D2A9161`
- Snapshot inmutable del helper anterior `49A19074B51D62BCC9314FDE47302A985A8EE788B6776FB2A359D241D972BC24`: `evidence/DEV-natural-jwt-expiry-helper-v49A19074.ps1`, SHA igual al nombre reportado.
- API `Program.cs`: `8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424`
- DLL `Microsoft.IdentityModel.Tokens.dll` Release: `07D46C63C931F8792E932CC131DC9580DD4575E0872CAE92878D26847C9F248E`
- SQL proveedor SPEC007: `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`

## Handoff y CLI propuesto

El ejecutor debe iniciar el helper en una consola/proceso separado para que el wait no bloquee la coordinación. El `TargetPath` debe no existir al inicio. Cuando IAB muestre READY y la revisión sea 2, root crea el JSON en una ruta nueva dentro de `handoffs/007-alta-compania-chat/evidence/` y lo publica con renombrado atómico. Forma esperada:

```json
{
  "schemaVersion": 1,
  "kind": "spec007-natural-expiry-ready",
  "manifestPath": "handoffs/007-alta-compania-chat/evidence/<fixture>/fixture-manifest.json",
  "manifestSha256": "<SHA256 del manifest>",
  "conversationId": "<GUID público>",
  "viewId": "<GUID público>",
  "operationId": "<GUID público>",
  "revision": 2,
  "uiReadyCode": "<código sintético del candidato>",
  "uiReadyName": "<nombre sintético del candidato>"
}
```

Comando para una futura ejecución tras GO (rutas y nombres deben ser nuevos; no pasar secretos ni tokens):

```powershell
powershell.exe -NoProfile -File specs/007-alta-compania-chat/tests/Invoke-Spec007NaturalJwtExpiry.ps1 -Mode NaturalExpiry -TargetPath handoffs/007-alta-compania-chat/evidence/TEST-natural-expiry-target-<run>.json -OutputPath handoffs/007-alta-compania-chat/evidence/TEST-natural-expiry-result-<run>.json -PollSeconds 3 -PostSkewBufferSeconds 30
```

La ejecución real requiere que API DEV y SQL DEV sigan en el target B0FE/SQL F906, que la DLL de Release y `Program.cs` conserven los hashes arriba indicados, que el reader autorizado encuentre las entradas existentes A-CHAT y `#DB development`, y que root publique el target antes de que la operación caduque. El helper no crea el fixture ni registra compañías. Un resultado `401` solo será PASS si la compuerta de expiración, la vigencia READY previa y todas las comprobaciones posteriores pasan; el mensaje de error del API nunca se registra en evidencia.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar y autorizar primera ejecución | Coordinator | Helper y autoprueba sintética entregados; tarea explícita dice no ejecutar hasta GO | Confirmar ventana exclusiva DEV, fixture nuevo, manifest/target públicos y que los paths de evidencia no existan |
| Preparar READY desde la sesión IAB | Root / Tester raíz | Solo después de iniciar el proceso que espera el target; UI y helper usan sesiones A-CHAT distintas | Crear propuesta sintética de revisión 2 en IAB, confirmar READY visible y publicar atómicamente el JSON público; no compartir credenciales |
| Medir expiración y rechazo | Developer | Bloqueado hasta GO y target vigente | Ejecutar una sola vez; detenerse si 401 read-only no aparece o si READY expira; adjuntar resultado saneado y huellas |
