# Plan — SPEC 003 Login Google Faro

**Estado:** DRAFT · **Readiness:** BLOCKED · **Revisión:** 1 · **Nivel:** L3.  
**Fecha:** 2026-11-29 · `America/Mexico_City`.  
**Autorización de alcance:** instrucción explícita PO-003-REQ-001; no equivale a
verificación de preflight ni permite actuar en una DB no identificada.

## Resultado y destino

Extender el login de Faro con GIS popup, verificación de Google en servidor,
sesión interna Mantarraya de app Faro, invitación/identidad vinculada por
transacción SP, menú desde `my-screens`, renovación y logout. Destinos limitados
a `MarVirtualWeb/`, el checkout verificado de Mantarraya Auth usado en DEV y
`MarVirtualDb_Dev`. Ningún deploy de producción.

## Arquitectura y contratos existentes

| Pantalla/operación | Ruta/contrato local | Datos/SP local | Acción de SPEC 003 |
|---|---|---|---|
| `/login` | CTA actual sólo navega a `/administracion-accesos`. | No se consume API. | Renderizar GIS oficial popup y manejar cancelación/error/denegación. |
| Login tradicional | `POST /api/auth/login`, `{userName,password,applicationCode}` (camelCase JSON); respuesta con `token`, `accessToken`, `refreshToken`. | `Auth_GetUserWithRoles`; validación password existente. | No alterar. Regressión. |
| Login Google | No existe localmente. | Nuevos/actuales SP por verificar en DEV. | `POST /api/auth/login/google` con `credential`, `applicationCode`; respuesta compatible con sesión Mantarraya. Desafío/nonce previo es propuesta pendiente C-005. |
| Refresh | `POST /api/auth/refresh`, `{refreshToken,applicationCode}`. | `Auth_GetRefreshToken`, `Auth_GetUserById`, `Auth_GetUserWithRoles`, `Auth_RevokeRefreshToken`, `Auth_SaveRefreshToken`, `Auth_LogLogin`. | Reusar y asegurar idéntica elegibilidad/membership. |
| Logout | `POST /api/auth/logout`, `{refreshToken,applicationCode}`. | `Auth_GetRefreshToken`, `Auth_RevokeRefreshToken`. | Reusar; limpiar estado Angular. |
| Menú | `GET /api/auth/my-screens`, Bearer JWT interno. | `Auth_GetUserScreens`, `UserRoles`, `RoleScreens`, `Screens`. | Consumir DTO real; guard no sustituye autorización server. |
| Identity link | No se encontró tabla/SP equivalente en scripts locales; DB DEV inaccesible. | Candidato `security.UserExternalIdentities`, sólo si falta en DEV. | Script de migración seguro adjunto; no aplicar hasta inspeccionar DB DEV. |
| Invitación/replay | No encontrado en scripts locales. | Objetos/SP aún por verificar/aprobar. | Definir proceso controlado y nonce anti-replay antes de implementación. |

## Hallazgos de ambiente

- Angular indica `http://localhost:4200` en README y el client JSON local incluye
  `http://localhost` y `http://localhost:4200`. No existe host Angular Dev
  desplegado en este checkout.
- API local `launchSettings.json` sólo define `http://localhost:5008` y
  `https://localhost:7126`; no acredita el endpoint desplegado DEV.
- `Cors:AllowedOrigins` local está vacío; la política lista sólo POST/OPTIONS y
  Content-Type, incompatible con GET `my-screens` y Authorization desde Angular.
- No se pudo confirmar Client ID contra el nombre de proyecto `ElFaroMV`.
- No se pudo inspeccionar el catálogo de app Faro, tablas/procedimientos reales
  ni rama de API desplegada: conexión a `MarVirtualDb_Dev` no disponible y
  checkout API sin Git metadata válido.

## Dependencias proveedor → consumidor

```text
DEV checkout + esquema/catálogo verificados
    → migración (si falta tabla) + SP de identidad/invitación/challenge
    → API Mantarraya Auth (validación GIS + sesión interna + CORS exacto)
    → Angular (GIS popup, guard, my-screens, refresh/logout)
    → preflight/smoke DEV
    → QA independiente L3
```

El aprovisionamiento explícito de app Faro/primer operador y el Client ID/origen
Google son insumos externos previos a la prueba e2e. No hay ciclos: Angular
consume API; la API delega reglas de datos al SP; el SP persiste en tablas.

## Diseño propuesto, sujeto a confirmar equivalentes DEV

1. API valida `iss`, firma Google con claves oficiales, `exp`, `aud` exacto,
   `sub` no vacío y nonce/challenge fresco. Nunca aceptar el bearer Google en
   endpoints de Mantarraya.
2. API compara `Origin` exacto configurado, CORS con origen explícito,
   `POST/GET` y headers requeridos; sin wildcard. GIS popup no solicita scopes.
3. SP decide identidad vinculada o invitación pendiente. Para primera
   vinculación valida código hash y user/app; en transacción consume invitación
   y desafío y crea identidad. Reingreso usa el `sub` ya vinculado y nuevo
   challenge/token.
4. El SP comprueba existencia/estado/membership/app/roles, aplicando
   `IsActive=1`, `IsDeleted=0`, `IsBlocked=0`, `EmailActivated=1`,
   `SalesActivationStatus=1` y `ApplicationUsers.IsActive=1` donde el flujo
   actual lo exige. En el código local parte de esta elegibilidad se chequea
   en `AuthController`; el diseño debe centralizarla en SP para Faro y API sólo
   traducir resultado, preservando resultado legacy de las otras apps. Los dos
   scripts locales de `Auth_GetUserWithRoles` difieren (`CREATE` / `CREATE OR
   ALTER`); confirmar definición efectiva DEV antes de elegir/refactorizar.
5. JWT interno porta aplicación Faro y roles existentes. `my-screens` consulta
   SP actual. Renovación vuelve a leer elegibilidad antes de rotar refresh.
6. Google Client ID es público, parametrizado por ambiente. Client Secret no
   se copia a Angular ni se agrega a archivos versionados; no hace falta para
   validar GIS ID token.

## Datos/migración

- Primer validar el schema real `MarVirtualDb_Dev` y detectar cualquier tabla
  equivalente por columnas/FK/PK; no basta buscar sólo el nombre.
- Script candidato `migrations/001-user-external-identities.up.sql` valida que
  DB_NAME sea exactamente `MarVirtualDb_Dev`, busca tabla equivalente, valida
  `security.Users.Id` y crea la tabla especificada por el PO sólo si falta.
- Reversión `...down.sql` sólo permite retirar tabla creada por este script,
  sin vínculos existentes; si se reutilizó una tabla previa o ya contiene filas,
  aborta. No cambia `security.Users`.
- `migrations/test-user-external-identities-dev.sql` es smoke candidate para
  insert válido/PK/FK dentro de una transacción revertida; exige un UserId de
  fixture aprobado y aún no se ejecutó.
- Invitación/challenge necesitan almacenamiento transaccional/anti-replay.
  Se reutiliza un equivalente si existe; cualquier objeto adicional queda
  propuesto hasta preflight y decisión C-005.
- No se aplicó DDL ni se ejecutaron pruebas SQL en esta sesión.

## Configuración

Parámetros previstos, nombres exactos a ajustar al mecanismo DEV existente:

| Parámetro | Fuente | Estado |
|---|---|---|
| Google Client ID público | OAuth web client `ElFaroWeb` / `ElFaroMV` | Client ID designado por PO encontrado en `.secrets`; valor no transcrito y Client Secret no usado. |
| Angular allowed origin | Host Angular DEV exacto | Local confirmado `http://localhost:4200`; deployed host no encontrado. |
| Mantarraya Auth base URL | Endpoint de Auth de DEV | No encontrado; C-001 bloquea. |
| App code/id Faro | Catálogo `security.Applications` DEV | No consultado; no inferir `FARO`. |
| DB connection | Secret store/variable segura apuntando a `MarVirtualDb_Dev` | No disponible; no imprimir ni pedir credenciales por chat. |
| Cookie/session storage policy | Conforme contrato existente e instrucción PO | C-005 abierto. |

## Riesgos y reversión

- **Alta:** ID token replay / CSRF, vínculo indebido, cambio no autorizado de
  schema. Controles: nonce de un uso, Origin allowlist, SP transaccional,
  PK/FK, fixture aislado, auditoría de evidencia sin tokens.
- **Alta:** elegibilidad distinta entre login/refresh. Mismo SP/mismos flags,
  sin cambios a otras apps.
- **Alta:** DEV equivocado. Validación obligatoria de `DB_NAME()` y branch,
  captura de endpoints/origen y verificación de app code antes del cambio.
- **Reversión:** rollback de migration script guardado; sólo elimina tabla
  creada por SPEC 003 sin filas. Antes del despliegue API: rollback a artefacto
  previo del checkout DEV (no disponible hasta identificar release); no afectar
  rutas del login tradicional.

## Readiness

`BLOCKED`, no `READY_FOR_DEV`: DB y release DEV no verificables, API base DEV
ausente, Faro app code/primer operador no consultados, y diseño de
invitación/challenge/session
requiere cerrar Q-003…Q-005. La instrucción PO autoriza el alcance y migración sólo
DEV, pero no permite adivinar esos hechos.
