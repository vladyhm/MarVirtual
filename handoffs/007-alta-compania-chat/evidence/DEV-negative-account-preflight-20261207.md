# T003 — comprobación técnica de A-SIN-CHAT y diagnóstico de resolución

**Fecha/zona:** 2026-12-07T22:46:44-06:00 → 22:53:13-06:00, America/Mexico_City. **Productor:** Developer técnico por asignación del Coordinator. **Resultado:** diagnóstico completado; escenario «autenticación normal y denegación CHAT» **BLOCKED en autenticación**. No es PASS independiente de Tester ni ejecución WEB en navegador.

## Autorización y medio

Se reutilizó la cuenta existente **A-SIN-CHAT** desde el encabezado exacto `# Usuario SIN ACCEOS portal FARO (QA)` de `.secrets/Credenciales.env`. El primer intento de login leyó en memoria sus tres campos y exigió `applicationCode=ELFARO`. Ningún valor de identidad, contraseña, token, correo, hash, salt o ID se imprimió o guardó en argumentos, código, chat o evidencia.

El login real se ejecutó una sola vez mediante el proxy de Angular DEV en `http://localhost:4200/api/Auth/login`, mismo contrato común que usa el formulario HINEBA personalizado para ELFARO. No se usó la cuenta del PO, otro alias, login alterno ni tokens fabricados.

Tras el 401, Coordinator asignó explícitamente diagnóstico SQL de **solo lectura y agregados**, con el mismo principal y destino autorizados por el preflight de T004. No se ejecutó otro intento de login ni escritura directa.

## Resultado HTTP observado

| Comprobación | Resultado real | Límite |
|---|---|---|
| Sección QA y código ELFARO | Correctos | Valores mantenidos solo en memoria |
| `POST /api/Auth/login` | **401** | Respuesta corresponde a la rama de cuenta no resuelta para la aplicación; no es rechazo demostrado de contraseña |
| `GET /api/Auth/my-screens` | No ejecutado | No hubo sesión ni token |
| `POST /api/RAG-MarVirtual/conversations/list` | No ejecutado | No se puede demostrar aún un 403 posterior a autenticación |
| Logout normal | No aplica, no ejecutado | Se verificó el contrato `/api/Auth/logout`, pero no se emitió refresh token que revocar |
| Consulta, operación/alta o compañía | No ejecutadas | Cero llamadas a esos endpoints desde este preflight |

Clasificación saneada: `ACCOUNT_NOT_RESOLVED_FOR_APPLICATION`. El código fuente del controlador devuelve esa respuesta cuando `GetUserWithRolesAsync` no obtiene la fila base. El repositorio llama a `security.Auth_GetUserWithRoles`; sus fuentes locales hacen lookup **solo por UserName**, con `INNER JOIN` a `ApplicationUsers` de la aplicación y `IsActive=1`. No se infiere usuario inexistente ni credencial inválida a partir del 401.

**Versión:** fuente AuthController revisada SHA-256 `48887B5D87709217A6691508639F04712BB9D2AE7ACD8F3C67639FF700AB1E09`; servicio de login Faro `19F9FD65B8E5220E3FDB02CCD1A6219B6B72ECF48879C3153128C42B360191B2`. Imagen/paquete API observado en esta llamada: **NO_DISPONIBLE**; no se convierte la fuente local en identificación de imagen desplegada.

## Diagnóstico SQL solo de agregados

El lector SQL efectivo usa `.secrets/Credenciales.env`, encabezado exacto **`#DB development`**, sin espacio después de `#`, y keys `userName`/`password`. No se modificó el archivo. El diagnóstico volvió a leer de la sección QA **solo userName y applicationCode**, sin releer su contraseña. El parámetro `@Lookup` permaneció en memoria.

Se abrió una conexión ADO.NET al destino fijo `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`. Antes de consultar, el preflight independiente confirmó dentro de esa conexión base y principal efectivos; los cinco permisos SELECT requeridos dieron 1. No se elevó la identidad ni se ejecutó ningún SP de escritura.

Consulta: `Spec007NegativeIdentityReadOnly.sql`. Devuelve únicamente COUNT y un booleano de assertion; **no selecciona UserName, Email, IDs, PasswordHash ni PasswordSalt**. Las relaciones usan claves internamente, sin devolverlas. Respeta el filtro por cuenta de prueba y aplicación ELFARO.

| Condición observada | Conteo/booleano |
|---|---:|
| ELFARO existe / activa | 1 / 1 |
| Coincidencias por UserName normal / por Email | 1 / 1 |
| Cuenta de UserName activa | 1 |
| Cuenta eliminada / bloqueada | 0 / 0 |
| Correo activado / aprobación administrativa | 1 / 1 |
| Relación con ELFARO, total / activa / inactiva | **0 / 0 / 0** |
| Vínculo con el rol de CHAT / GUEST en ELFARO | 0 / 0 |
| Coincidencias del resolver normal con relación activa | **0** |
| Assertion de CHAT satisfecha | 0 |

**Causa acreditada:** `ELFARO_MEMBERSHIP_ABSENT`. Existe una cuenta cuyo UserName coincide con la entrada autorizada y sus condiciones de estado están habilitadas, pero **no existe relación con ELFARO**. Por eso el resolver del login normal no devuelve esa cuenta para la aplicación. No es un error de alias basado solo en correo ni un bloqueo/inactivación de cuenta. La verificación de contraseña no fue alcanzada; no se declara validada o inválida.

Para obtener el escenario requerido de sesión autenticada sin CHAT haría falta preparar una relación de aplicación de **esa misma cuenta** con ELFARO, conservando ausencia de FARO_ADMIN y de pantallas/accesos de CHAT, y después retestar la credencial por el login normal. Preparar esa relación concede pertenencia a la aplicación: **no se hizo ni se infiere autorizada por este diagnóstico de lectura**. Coordinator debe canalizar una decisión expresa del PO sobre esa preparación. No crear otra identidad ni conceder un rol administrativo para hacer pasar el caso.

## Intentos del diagnóstico preservados

1. El header SQL compartido inicialmente incluía un espacio (`# DB development`) que no existe en el archivo. El intento terminó antes de abrir conexión. Se confirmó únicamente el metadato real y se corrigió el lector; `DEV-negative-identity-diagnostic-20261207-attempt1.json` y su helper se conservaron.
2. Una incompatibilidad de PowerShell con setters de `SqlConnectionStringBuilder` produjo `Keyword not supported` antes de abrir conexión. Se reprodujo usando valores **sintéticos**, sin red, y se cambió a los nombres canónicos por indexer. `...-attempt2.json` y helper previo se conservaron.
3. La versión corregida abrió su primera conexión SQL real y completó preflight, permisos y agregados. No hubo reintentos del login API ni cambios de cuenta durante esta corrección de herramientas.

## Evidencia y comandos

Desde la raíz del proyecto:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Invoke-Spec007NegativeAccountPreflight.ps1
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Invoke-Spec007NegativeIdentityDiagnostic.ps1
```

Los helpers no aceptan valores de secretos por CLI y no sobrescriben evidencia existente. El primer comando contiene una llamada de login; **no repetir hasta resolver la condición documentada**. El segundo es solo lectura y libera conexión/valores en `finally`. Los JSON registran alias, estados, booleans y conteos, nunca datos de identidad.

| Evidencia | SHA-256 |
|---|---|
| `DEV-negative-account-preflight-20261207.json`, intento HTTP original conservado | `CFC47F6E7198BF8881E7AF7AACB07F18EBC3E2448CEBF44F90C86DD0F0BFBDF2` |
| `DEV-negative-identity-diagnostic-20261207.json`, agregados efectivos | `62FB749752F0610ABAA1D2470AFF01B5C9FD828BFA7CACD042EA2F8DD8F757D6` |
| `Invoke-Spec007NegativeAccountPreflight.ps1` | `5D6CC97FFD7AFA69CDDE678A0F7B0E1605ACC97BDA6BDB6D961D4B2F4EA026E1` |
| `Invoke-Spec007NegativeIdentityDiagnostic.ps1`, versión corregida | `84DDA7CE3A2BC5BCD06851493CE3B03D39A37A9317523E24B9D36C156D8D7D9D` |
| `Spec007NegativeIdentityReadOnly.sql` | `C5C248C7E92D9DB318C6639F4CEA68A4B45E163ECDF84CD7A0D3EBAA8366472C` |

No se modificaron cuentas, roles, permisos, relaciones, credenciales, fuente API o SQL oficial. Esta comprobación no sustituye el QA de Tester con una sesión nueva de IAB.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Decidir preparación de la pertenencia de A-SIN-CHAT a ELFARO DEV | PO (Vladimir) | Cuenta existente habilitada, pero relación de aplicación ausente; concederla excede este diagnóstico de lectura | Autorizar o rechazar expresamente la preparación de esa relación de prueba, sin rol CHAT ni otras asignaciones; no compartir valores de SECRET |
| Preparar o conservar bloqueada la cuenta negativa | Developer | Depende de la decisión anterior; ningún cambio ejecutado | Aplicar únicamente lo que se autorice por el mecanismo normal y retestar login; no crear cuenta ni elevar privilegios |
| Ejecutar negativo funcional y API directo | Tester | BLOCKED hasta poder autenticar la identidad aprobada | Verificar sesión nueva y denegación server-side del alta sin escritura, con evidencias propias y sin cuenta personal |
| Continuar casos independientes | Coordinator | A-CHAT y trabajo de proveedor/UI conservan sus gates | No detener los casos que no dependen de la cuenta negativa |
