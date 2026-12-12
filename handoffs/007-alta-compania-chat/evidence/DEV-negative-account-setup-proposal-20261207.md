# Propuesta revisable — relación temporal ELFARO para A-SIN-CHAT

**Fecha/zona:** 2026-12-07T22:56:42-06:00, America/Mexico_City. **Productor:** Developer. **Estado:** `PENDING_PO_APPROVAL`. Solo se ejecutó Preview de lectura; **no hay modo Apply implementado ni se ejecutó INSERT/UPDATE/DELETE**. Esta propuesta amplía la preparación de QA respecto al alcance actual: no debe aplicarse por interpretar «terminar el SPEC» como permiso de asignación.

## Decisión puntual que necesita el PO

Autorizar, exclusivamente en DEV y durante la ventana de QA de SPEC007, **una relación temporal activa de la cuenta existente A-SIN-CHAT con ELFARO en `security.ApplicationUsers`**, manteniendo cero roles de ELFARO y cero accesos de CHAT. Autorizar también la retirada de **esa misma fila** al terminar, bajo las guardas de propiedad descritas abajo. No crear cuenta, editar credencial, asignar rol, pantalla, aplicación adicional, compañía o permiso del producto.

Si se aprueba, Developer ejecutará la preparación y Tester repetirá las pruebas desde una sesión nueva por su cuenta. El PO solo debe decidir el alcance una vez; no necesita ingresar al navegador ni proporcionar valores de credenciales.

## Condición actual acreditada

El login normal de A-SIN-CHAT respondió HTTP401. El diagnóstico confirmó que la cuenta existe y sus condiciones de estado están habilitadas, pero falta la pertenencia a ELFARO. Véase `DEV-negative-account-preflight-20261207.md`.

El Preview adicional comprobó que no existen **otros roles latentes de ELFARO** que pudieran habilitarse al agregar la pertenencia. Es necesario comprobar todos los roles de la aplicación, no solo FARO_ADMIN.

| Condición | Antes observado | Después previsto si se aprueba | Tras retirar el fixture |
|---|---:|---:|---:|
| Cuenta existente por identificador normal | 1 | 1, misma cuenta | 1 |
| Cuenta activa, aprobada, correo activado, sin bloqueo/eliminación | 1 | Sin cambios | Sin cambios |
| Aplicación ELFARO activa | 1 | Sin cambios | Sin cambios |
| Relaciones de esa cuenta con ELFARO | **0** | **1**, solo la fila preparada | **0** |
| Roles de esa cuenta en ELFARO | **0** | **0** | **0** |
| Permiso efectivo CHAT / FARO_ADMIN | No | No | No |
| Compañías creadas por esta preparación | 0 | 0 | 0 |

El principal DEV autorizado tiene actualmente capacidad INSERT y DELETE sobre `security.ApplicationUsers` (ambos 1), además de SELECT para el diagnóstico. Es **capacidad técnica, no aprobación**. No se necesitan credenciales distintas, elevación ni grants nuevos. Si cambia la capacidad antes de aplicar, se detiene en lugar de cambiar de principal.

## Por qué no exige un rol administrativo para autenticar

Fuentes oficiales revisadas, sin cambiar su contenido:

1. `../API_dev/DataBase/security.Auth_GetUserWithRoles.Alter.StoredProcedure.sql`: obtiene la cuenta mediante UserName y una relación activa con la aplicación; después usa **LEFT JOIN** a UserRoles/Roles. Una cuenta con pertenencia y cero roles sigue devolviendo su fila base.
2. `../API_dev/Mantarraya.Auth.Api/Data/AuthRepository.cs`, `GetUserWithRolesAsync`: conserva la primera fila como usuario y solo agrega RoleName cuando no es vacío. No exige `roles.Count > 0`.
3. `Controllers/AuthController.cs`, `Login`: para el login normal con usuario/contraseña no vacíos, comprueba cuenta/estado y contraseña; la exigencia `GUEST` es exclusiva de la rama anónima y no aplica aquí. **No llama a la policy de CHAT ni exige FARO_ADMIN para emitir la sesión normal.**
4. `GenerateJwtToken`: emite las claims de identidad/aplicación y recorre los roles existentes. Una lista vacía es válida; no inventa un rol de invitado ni eleva permisos.
5. `GetMyScreens` solo requiere sesión autenticada. `Auth_GetUserScreens` une ApplicationUsers→UserRoles→RoleScreens→Screens: con cero roles devuelve cero pantallas. La policy CHAT y su assertion siguen requiriendo el acceso actual al chat; la ausencia de FARO_ADMIN impide entrar.

Por fuente, la relación propuesta elimina el bloqueo de resolución identificado y no añade un gate de rol al login. **El HTTP200 real sigue sujeto a que la contraseña existente sea válida y el servicio esté disponible**; el primer intento no llegó a verificarla. La propuesta no promete ni etiqueta ese futuro resultado como PASS.

SHA de AuthController revisado: `48887B5D87709217A6691508639F04712BB9D2AE7ACD8F3C67639FF700AB1E09`.
SHA de Auth_GetUserWithRoles: `5788831980A51D6510B0153D34E496EB996838E8A8EBC2F5EC0031EA21C64C5B`.
SHA de Auth_GetUserScreens: `5DDA736C89241D7B17AA6BEA85137DD044D1BC01D75B685139725AB594EABEB3`.

## Preview ejecutable ya preparado

En esta PC Windows del proyecto, desde `D:/Proyectos/MarVirtualPlatform`, con PowerShell:

```powershell
powershell.exe -NoProfile -File handoffs/007-alta-compania-chat/evidence/Preview-Spec007NegativeAccountSetup.ps1
```

Se ejecutó una vez y devolvió `READY_FOR_EXPLICIT_PO_APPROVAL_ONLY_NOT_APPLIED`. Usa el lector autorizado en memoria, solo `userName`/`applicationCode` de la sección QA y `userName`/`password` de `#DB development`; no imprime ni copia valores. Se conecta por el túnel existente a `127.0.0.1,11433`, verifica `MarVirtualDb_Dev` y `marvirtual_dev`, y usa `@Lookup` parametrizado. Su SQL devuelve únicamente conteos y permisos. No admite Apply ni un path de SQL arbitrario.

Evidencia: `DEV-negative-account-setup-preview-20261207.json`, SHA-256 `2A9D4AE96A8F21841817BAA81797F2B70DFF78F2C25CDD8E3C942331C8C513A0`.
Helper Preview: `Preview-Spec007NegativeAccountSetup.ps1`, SHA-256 `D07228B520DBDBBAF65A8187DB88F09493CE6C032D0ED930233CCB3A7AB35E42`.
Consulta Preview: `Spec007NegativeAccountSetupPreview.sql`, SHA-256 `5B84B02AEBF4F0060FD04A7F600357D308663D3701F33B746543296CEBE06C74`.

## Aplicación propuesta, todavía no implementada ni ejecutada

Después de una aprobación explícita, Developer prepararía un ejecutor acotado a esta cuenta/aplicación y este destino, sin argumentos de secretos. Repetiría el Preview y las guardas dentro de una transacción con bloqueo de la clave exacta de pertenencia. Debe abortar si:

- La cuenta o ELFARO no se resuelven una sola vez, la cuenta ya no cumple su estado o hay una pertenencia preexistente, incluso inactiva.
- Aparece cualquier rol de ELFARO para la cuenta; no se quita ni modifica para «arreglar» el caso.
- Destino/principal difieren o el operador no cuenta con las capacidades ya observadas.
- El esquema/PK/defaults/datos difieren de la versión revisada.

Dentro de esas guardas, la única escritura de preparación propuesta es la siguiente, expresada **solo con parámetros y variables; no contiene identidades reales**:

```sql
-- PROPUESTA: no ejecutada. Identificadores resueltos internamente desde @Lookup.
INSERT security.ApplicationUsers
    (ApplicationId, UserId, IsActive, JoinedAt, LastAccessAt)
VALUES
    (@ApplicationId, @UserId, 1, @SeedJoinedAtUtc, NULL);
```

`@SeedJoinedAtUtc` se fija una vez como marca del fixture. El manifiesto saneado conservaría solo alias, RunId, esa marca temporal, antes=0/después=1 y resultado; ningún ID, username, correo o secreto. No se crea una tabla de auditoría ni se modifica el catálogo de roles/permisos.

Una vez confirmado el commit de esa única fila: login normal de A-SIN-CHAT, `/my-screens` esperado200 sin pantallas y listado/alta CHAT esperado403. El verificador debe comprobar ausencia de creación/vínculos de compañías; el positivo A-CHAT conserva su preparación aparte. Si el login aún falla, no se intenta otra identidad ni se conceden roles. Guardar solo el punto y código de fallo saneados.

## Retirada limitada a la fila preparada

Al terminar las pruebas, cerrar la sesión normal emitida usando `/api/Auth/logout` con su refresh token solo en memoria. El token de acceso conserva la expiración habitual del sistema; no se cambia el mecanismo de sesión.

Resolver de nuevo la misma cuenta y aplicación internamente, comprobar que sigue sin roles y que la fila coincide con la marca del fixture y los valores esperados. La retirada propuesta sería:

```sql
-- PROPUESTA: no ejecutada. Retirar solo la fila creada por este ciclo.
DELETE FROM security.ApplicationUsers
WHERE ApplicationId = @ApplicationId
  AND UserId = @UserId
  AND IsActive = 1
  AND JoinedAt = @SeedJoinedAtUtc
  AND LastAccessAt IS NULL;
```

Debe afectar exactamente una fila y devolver el conteo de pertenencia a cero. Si otro proceso cambió JoinedAt, IsActive, LastAccessAt, roles o dependencias, detener la retirada automática y reportar la diferencia; **no borrar por alias/prefijo, cascada o mera existencia de la relación**. La resolución posterior usa la misma entrada de SECRET; si la identidad ya no coincide, se detiene. No se restauran campos operativos LastLoginAt ni se eliminan filas de sesión manualmente: conservan el comportamiento normal de autenticación aprobado.

## Acción y capacidad puntual del PO

El PO debe **aprobar o rechazar esta excepción de preparación de una sola pertenencia temporal en DEV y su retirada controlada**. No hace falta habilitar otro lector, instalar software, conceder acceso SQL adicional ni iniciar sesión. Developer utilizaría en esta misma PC PowerShell/ADO.NET y el principal DEV ya acreditado; Tester usaría el navegador integrado de este chat y las credenciales en el almacén autorizado. La implementación del alta no cambia por esta propuesta.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Decidir excepción de preparación QA | PO (Vladimir) | Preview listo; crear pertenencia expande el alcance y sigue sin autorizar | Aprobar o rechazar una relación temporal A-SIN-CHAT→ELFARO DEV y su retirada exacta, sin rol/pantalla/CHAT |
| Preparar ejecutor acotado después de aprobación | Developer | No existe Apply ejecutable; ninguna asignación realizada | Implementar las guardas, transacción y reset descritos, preservar evidencia y probar antes/después |
| Verificar negativo funcional desde sesión nueva | Tester | Pendiente de preparación aprobada y control del IAB | Acreditar autenticación real y denegación del servidor, sin intervención manual del PO |
| Continuar bloques independientes de SPEC007 | Coordinator | Esta decisión bloquea solo el negativo que necesita sesión | Mantener avance de proveedor, candidata y UI sin convertir el Preview en PASS |
