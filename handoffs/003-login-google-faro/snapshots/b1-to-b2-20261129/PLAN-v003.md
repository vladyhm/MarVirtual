# Plan — SPEC 003 Login Google Faro

**Estado:** IN_DEVELOPMENT · **Readiness:** BLOCKED en B1 por permisos DDL DEV · **Revisión:** 3 · **Nivel:** L3.  
**Fecha:** 2026-11-29 · `America/Mexico_City`.  
**Autorización de alcance:** instrucción explícita PO-003-REQ-001; no equivale a
verificación de preflight ni permite actuar en una DB no identificada.

## Resumen

Habilitar inicio de sesión Google sólo para operadores internos con acceso Faro,
emitiendo sesión Mantarraya propia y reutilizando el menú, refresh y logout
existentes. La entrega queda ordenada B1 (scripts DB/SP), B2 (endpoints Auth),
B3 (conexión Angular). Todo cambio mutable se limita a DEV local. El preflight
confirmó `MarVirtualDb_Dev`; la fase entrega scripts ordenados para ejecución.

## Contexto técnico

| Campo | Decisión / evidencia |
|---|---|
| Cliente | `MarVirtualWeb/`: Angular 22, TypeScript 6 estricto en configuración actual, RxJS 7.8; GIS popup aprobado para identidad Google. |
| API | Checkout local `API/Mantarraya.Auth.Api/`, .NET 8; el PO confirmó ejecución local como target de desarrollo. Branch/HEAD no disponible y no se usa un release remoto. |
| Persistencia | SQL Server vía Repository→SP→tablas. El PO confirmó `MarVirtualDb_Dev`; preflight de solo lectura confirmó `DB_NAME()` y metadatos. No se ejecutó DDL. |
| Contratos | Reusar POST login/refresh/logout y GET `my-screens` actuales una vez verificados contra DEV; agregar sólo endpoints Google acordados. No pasar parámetros por URL. |
| Dependencias | No sumar paquetes sin aprobación. Primero usar bibliotecas ya presentes para validar ID token; si no hay verificador adecuado, elevar la brecha al PO. GIS oficial constituye excepción explícita en el login. |
| Plataforma y escala | Aplicación web existente; objetivos de rendimiento/volumen no definidos ni necesarios para esta autenticación. No introducir SLO nuevos. |
| Pruebas | Scripts SQL, pruebas de contrato/API, integración Angular y QA L3 según `tests/test-plan.md`. No ejecutadas por Coordinator. |

## Revisión de Constitución

| Regla | Evaluación |
|---|---|
| Angular y estructura actual | Compatible; se conservan páginas existentes y se agregan sólo servicios/guard/modelos requeridos. |
| Mantarraya Auth en DEV | Compatible con el checkout local designado; branch/HEAD no disponible, por lo que se conserva evidencia de código local sin afirmar equivalencia con un release remoto. |
| Datos sólo a través de SP | Compatible; B1 proveedor antecede B2; SP centralizan reglas de datos/elegibilidad e integridad. |
| Seguridad/autorización del lado servidor | Requerida en Google login, renovación y cada operación; no delegar a guards/menu. |
| Sin dependencia nueva | No añadir librerías sin permiso expreso; identificar posible necesidad tras inspeccionar dependencias de Auth. |
| Sin producción, usuarios por defecto, columnas Users, ni bitácora nueva | Cumple alcance/exclusiones declarados. |
| Puerta L3 | Decisiones materiales resueltas y preflight de sólo lectura PASS. Los scripts B1 se prepararon y su parseo pasó sin ejecutar SQL; el primer CREATE TABLE fue rechazado por permisos del usuario DB. No se inició B2/B3. El estado sigue IN_DEVELOPMENT con bloqueo documentado; QA independiente L3 sigue pendiente. |

## Artefactos auxiliares

- Investigación y decisiones: [research.md](research.md) y
  [research/dev-inventory.md](research/dev-inventory.md).
- Modelo lógico provisional: [data-model.md](data-model.md); sólo el modelo de
  identidad externa está especificado por el PO y se crea condicionalmente.
- Validación futura: [quickstart.md](quickstart.md) y
  [tests/test-plan.md](tests/test-plan.md).
- Scripts y orden de ejecución: [migrations/README.md](migrations/README.md).

## Estructura objetivo y correspondencia

La app Angular existente ya contiene `app.routes.ts`, `app.config.ts`, la página
de login y la página de administración bajo `MarVirtualWeb/src/app/`. Se
conservan esos archivos. El árbol siguiente describe archivos a inspeccionar o
agregar cuando se implemente; no obliga a crear directorios vacíos ni a mover
lo que ya existe:

```text
MarVirtualWeb/src/app/
├── app.config.ts                 # configuración Angular existente
├── app.routes.ts                 # rutas existentes; proteger administración
├── core/
│   ├── auth/                     # nuevo: sesión, HttpClient, refresh/logout
│   └── guards/                   # nuevo: guard de ruta Angular
└── features/
    ├── login/pages/              # página HTML/TS/SCSS existente; GIS popup
    └── access-admin/pages/       # pantalla existente; consumir my-screens

API/Mantarraya.Auth.Api/          # checkout Auth local; release DEV no verificado
specs/003-login-google-faro/
├── migrations/                   # scripts DB ordenados y rollback
├── contracts/                    # contratos Auth
├── tests/                         # matriz L3
└── handoffs/                     # reportes DEV/QA fuera de implementación
```

No se agrega `shared/` hasta existir una pieza efectivamente reutilizada entre
features. No se importa la app MAUI local `API/Mantarraya/` como destino.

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
| Login Google | No existe localmente. | Nuevos/actuales SP por verificar en DEV. | `POST /api/auth/login/google` con `credential`, `applicationCode`; respuesta compatible con sesión Mantarraya. Challenge de un uso aprobado por C-009. |
| Refresh | `POST /api/auth/refresh`, `{refreshToken,applicationCode}`. | `Auth_GetRefreshToken`, `Auth_GetUserById`, `Auth_GetUserWithRoles`, `Auth_RevokeRefreshToken`, `Auth_SaveRefreshToken`, `Auth_LogLogin`. | Reusar y asegurar idéntica elegibilidad/membership. |
| Logout | `POST /api/auth/logout`, `{refreshToken,applicationCode}`. | `Auth_GetRefreshToken`, `Auth_RevokeRefreshToken`. | Reusar; limpiar estado Angular. |
| Menú | `GET /api/auth/my-screens`, Bearer JWT interno. | `Auth_GetUserScreens`, `UserRoles`, `RoleScreens`, `Screens`. | Consumir DTO real; guard no sustituye autorización server. |
| Identity link | Preflight metadata DEV: no existe tabla equivalente ni SP de vínculo. | Script `001-user-external-identities.up/down.sql`; no aplicado. | Aplicación bloqueada por permiso DDL; parseo `PARSEONLY` PASS. |
| Invitación/replay | No se encontró equivalente en el inventario DEV. | Scripts `002` y `003` preparados con down; no aplicados. | Parseo `PARSEONLY` PASS; compilación/ejecución bloqueada hasta contar con DDL. |

## Hallazgos de ambiente

- Angular local `http://localhost:4200` y API local `http://localhost:5008`
  fueron confirmados por el PO; no hay host remoto en alcance.
- `Cors:AllowedOrigins` local está vacío; la política lista sólo POST/OPTIONS y
  Content-Type, incompatible con GET `my-screens` y Authorization desde Angular.
- El Client ID designado está en `.secrets`; se usa por instrucción PO y no se
  transcribe. No se leyó Client Secret.
- El preflight confirmó `MarVirtualDb_Dev`, y el GUID designado existe como app
  activa `ELFARO`; no hay identidad equivalente. El checkout local no tiene Git metadata.

## Bloques de entrega y dependencias proveedor → consumidor

### B1 — Objetos y SP de DB (scripts preparados; aplicación bloqueada)

La salida de B1 será un conjunto versionado de scripts SQL independientes,
ordenados para ejecución en `MarVirtualDb_Dev`, más reversión cuando aplique.
No se modifica la base desde esta tarea documental. La secuencia del paquete es:

1. `000-preflight-dev.sql` — PASS en sólo lectura; `DB_NAME()` confirmó
   `MarVirtualDb_Dev` y el inventario descartó equivalentes.
2. `001-user-external-identities.up.sql` — aplicación intentada y rechazada en
   `CREATE TABLE` por falta de permiso DDL; no dejó objeto parcial.
3. `002-google-invitation-and-challenge-objects.sql` — preparado; no aplicado.
4. `003-google-auth-procedures.sql` — preparado contra metadatos DEV; no
   compilado ni aplicado.
5. `004-faro-bootstrap-access.sql` — aprovisionamiento controlado aprobado;
   no aplicado.
6. `005-dev-smoke.sql` — preparado; no ejecutado. Requiere objetos/grant.

Los nueve scripts up/down/smoke (`001`–`005`) pasan `SET PARSEONLY` con la
ejecución deshabilitada. Esto no comprueba compilación, ejecución ni rollback.
Los down scripts se aplican únicamente tras revisar estado/dependencias y en
orden inverso (`004`, `003`, `002`, `001`); no borrar objetos/datos ajenos. El
manifest con estados y la secuencia están en `migrations/README.md`.

### B2 — Endpoints Mantarraya Auth

Agregar los contratos nuevos junto a Auth existente sin alterar el login
tradicional. **Queda prohibido pasar parámetros funcionales o sensibles por
path o query string.** Solicitudes con datos de entrada usan JSON body por
HTTPS; respuestas van en body. `GET /api/auth/my-screens` no recibe IDs ni
permisos en URL: deriva identidad/aplicación de la sesión interna validada.
Headers se limitan a transporte/autenticación (`Authorization`, `Origin`,
`Content-Type`), no para transportar parámetros de negocio. Los endpoints y
payloads finales se contrastan con la rama Auth DEV antes de implementación.

### B3 — Conexión de interfaces Angular

Conectar `/login`, servicio de sesión, GIS popup oficial, guard y
`/administracion-accesos` a contratos B2, respetando el diseño cerrado en
SPEC 002. Angular no decide elegibilidad ni permisos: solicita y presenta el
resultado del servidor. La integración depende de que B1 y B2 estén listos.

## Dependencias proveedor → consumidor

```text
DEV checkout + esquema/catálogo verificados
    → B1: scripts DB/SP en orden (si faltan equivalentes)
    → B2: API Mantarraya Auth (validación GIS + sesión interna + CORS exacto)
    → B3: Angular (GIS popup, guard, my-screens, refresh/logout)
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
- Invitación necesita almacenamiento transaccional; el canal de entrega queda
  aprobado por C-014 y challenge de un uso aprobado por C-009; revisar sólo si
  el preflight final encuentra un equivalente compatible.
- No se aplicó DDL ni se ejecutaron pruebas SQL en esta sesión.

## Configuración

Parámetros previstos, nombres exactos a ajustar al mecanismo DEV existente:

| Parámetro | Fuente | Estado |
|---|---|---|
| Google Client ID público | OAuth web client `ElFaroWeb` / `ElFaroMV` | Client ID designado por PO encontrado en `.secrets`; valor no transcrito y Client Secret no usado. |
| Angular allowed origin | Host Angular local | Confirmado `http://localhost:4200`; no se usa origen desplegado. |
| Mantarraya Auth base URL | API local designada | `http://localhost:5008` mediante `Run-Dev.ps1`; no se confirmó endpoint remoto. |
| App code/id Faro | Catálogo `security.Applications` DEV | GUID designado existe como `Id`; la fila activa tiene `Code=ELFARO`, `Name=ELFARO`. |
| DB connection | Configuración local segura apuntando a `MarVirtualDb_Dev` | `DB_NAME()` PASS por preflight sólo lectura; no imprimir credenciales. |
| Cookie/session storage policy | Conforme contrato existente e instrucción PO | C-009 aprobado: access en memoria y refresh en `sessionStorage`. |

## Riesgos y reversión

- **Alta:** ID token replay / CSRF, vínculo indebido, cambio no autorizado de
  schema. Controles: nonce de un uso, Origin allowlist, SP transaccional,
  PK/FK, fixture aislado, auditoría de evidencia sin tokens.
- **Alta:** elegibilidad distinta entre login/refresh. Mismo SP/mismos flags,
  sin cambios a otras apps.
- **Alta:** DEV equivocado. Validación obligatoria de `DB_NAME()`, destino local
  y configuración de origen antes de todo cambio; no hay branch/HEAD verificable.
- **Reversión:** rollback de migration script guardado; sólo elimina tabla
  creada por SPEC 003 sin filas. Antes del despliegue API: rollback a artefacto
  previo del checkout DEV (no disponible hasta identificar release); no afectar
  rutas del login tradicional.

## Readiness y bloqueos de ejecución

`IN_DEVELOPMENT`, bloqueado en B1: decisiones materiales Q-001…Q-007 están
resueltas y el preflight de sólo lectura confirmó `MarVirtualDb_Dev`. Los nueve
scripts SQL preparados pasaron `SET PARSEONLY` con ejecución deshabilitada. La
aplicación de `001-user-external-identities.up.sql` falló en `CREATE TABLE` por
falta de permiso DDL de la identidad disponible. La revisión posterior confirmó
que no se creó ninguna tabla ni membership/grant parcial. El acceso de sólo
lectura no basta para continuar. B2 Auth y B3 Angular dependen de B1 y no han
comenzado.

La configuración local de correo ACS está vacía; no se envió invitación. El
flujo de correo y la prueba punta a punta de invitación permanecen bloqueados
hasta configurar un proveedor DEV seguro mediante el mecanismo existente. No se
debe reutilizar ni inferir configuración de producción. La reanudación requiere
aplicar los scripts únicamente en `MarVirtualDb_Dev` con identidad autorizada
para DDL y ejecutar el smoke SQL; antes de operaciones mutables repetir el
preflight. No hay cambios en API, Angular o producción.
