# Preparación Development T001–T006, T008 y T031 — SPEC010

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Estado:** preparación ejecutada; SPEC010 continúa `PREPARATION_IN_PROGRESS / NOT READY_FOR_DEV`. No se modificaron Angular, API, SQL, grants ni artefactos SDD.

## Estado por tarea

| Tarea | Resultado | Evidencia/pendiente |
|---|---|---|
| T001 — inventario | `PASS` estático | 10 specs Angular (8 de access-admin/registro), 79 archivos de pruebas API (10 relevantes a screens/autorización/registros); no hay suite de alta de Screen ni fixture SPEC010. Lista abajo. |
| T002 — referencias | `COORDINATOR` | No se editó `design-references.md`; Coordinator posee la referencia visual y T009. |
| T003 — matriz de preparación/reset | `PARTIAL` | Se deja candidato de fixture y reset propuesto en esta evidencia. Development no editó `tests/test-plan.md`, que es SDD de decisión. |
| T004 — permiso y alcance | `BLOCKED / NOT FOUND IN SOURCE` | No hay endpoint de escritura de Screen al que atribuir permiso. FARO_ADMIN/ELFARO de RAG no demuestra permiso de creación ni alcance sobre un ApplicationId de destino. No se cambiaron grants. |
| T005 — selector dedicado | `BLOCKED / NOT FOUND IN SOURCE` | No se encontró selector no conversacional dedicado. `Auth/my-screens` es lectura de las pantallas del ApplicationId de la sesión y no selector de aplicaciones. No se reutiliza `/chat`. |
| T006 — escritura/status/idempotencia Screen | `BLOCKED / NOT FOUND IN SOURCE` | No se encontró endpoint/SP de creación, consulta de estado o idempotencia para `security.Screens`. El flujo de ApplicationRegistration existente es de otra entidad y no se atribuye a Screens. |
| T007 — grafo proveedor/consumidor | `COORDINATOR` | No se modificó Plan ni decisión de alcance. |
| T008 — cuenta/preflight/fixture | `PARTIAL` | SQL preflight PASS; Web preflight PASS; A-CHAT autenticó con 200, pero el ejecutor reportó `PROTECTED_ROUTE_NOT_REACHED`. Autorización de alta y ApplicationId de fixture no comprobados. No se crearon filas ni se escribió el test-plan. |
| T031 — traer/revisar referencia y mapa | `PASS` para referencia y mapeo estructural | Tar Mac traído y extraído fuera de `API_dev`; mapa de tres raíces demostrado. Una diferencia de fuente de Company se conserva y se documenta. No hubo staging físico de candidato, empaquetado ni cambios API. |

## Inventario de suites, operaciones y fixtures

### Angular

- `MarVirtualWeb/package.json`: Angular `^22.0.0`, Vitest `^4.1.12`; suite `npx ng test`.
- 10 archivos `*.spec.ts` bajo `MarVirtualWeb/src`; 8 relacionados con access-admin/alta existente: Application/Company registration API/flow, páginas access-admin y resumen Company.
- No existe modelo, servicio, flujo ni spec de alta guiada de Pantallas en el inventario de access-admin. No se ejecutaron tests ni build.

### API y SQL fuente

- `D:/Proyectos/API_dev/Mantarraya.Auth.Api` contiene `GET api/Auth/my-screens` (`AuthController.cs:771–795`, `[Authorize]`); deriva `UserId` y `applicationId` de claims del JWT y solicita la lectura para ese ApplicationId.
- `AuthRepository.GetUserScreensAsync` llama a `security.Auth_GetUserScreens` con `UserId` y `ApplicationId`. El SP cruza `ApplicationUsers`, `UserRoles`, `RoleScreens` y `Screens`, filtra por la aplicación de sesión y pantallas activas. Es lectura, no selector ni alta.
- Búsqueda de rutas/controladores encontró solo ese endpoint Screen-related; no hay `ScreenRegistration`, `CreateScreen`, `RegisterScreen` ni endpoint de selección administrativa de Applications. La búsqueda SQL no encontró SP de escritura Screen; los `INSERT security.Screens` encontrados están en harness/seed SPEC005.
- Candidatos de pruebas API existentes: `Spec007ScreenIdentityTests`, `Spec007D005ApplicationRoleTests`, `RagMarVirtualAuthorizationTests`, `AuthReadGateTests`, `Spec008CompanyCaptureContractTests` y `Spec009ApplicationRegistrationContractTests`. Ninguno es una prueba de crear Screen mediante API.
- `security.Screens` fuente: `Id INT IDENTITY`, `ApplicationId UNIQUEIDENTIFIER NOT NULL`, `Code NVARCHAR(80) NOT NULL`, `Route NVARCHAR(200) NOT NULL`, `Title NVARCHAR(120) NULL`, `IsActive BIT NOT NULL`, `SortOrder INT NULL`, `CreatedAt DATETIME2 NOT NULL`; FK a Applications, unique `(ApplicationId, Code)`, Route sin unique, defaults IsActive/CreatedAt. `RoleScreens` es relación separada con PK `(RoleId, ScreenId)` y FK hacia Screen/Role.
- `900_SPEC005_IntegrationHarness.sql` y `902_SPEC005_PresentationSeed.sql` tienen datos `SPEC005QA` con IDs fijos e insertan Screens; el harness además inserta RoleScreens. No se ejecutaron ni se proponen como fixture de AC-010-01, porque no satisfacen el requisito de cero asignaciones y no usan IDs por ejecución.

### Autorización y contratos

- `RagMarVirtualAccessPolicy` protege la superficie RAG para sesión autenticada de ELFARO/FARO_ADMIN; `Chat_AssertFaroAdmin` (SQL fuente) también exige Application ELFARO activa, membresía activa, usuario en estado válido y rol FARO_ADMIN. Son gates del chat/RAG y no definen por sí solos el permiso de crear una Screen dentro de otro ApplicationId.
- `RagMarVirtualApplicationRegistrationController` ofrece `view`, `capture`, `status`, `confirm` para registro de Applications bajo la política RAG. No registra Screens; no se propone copiar su permiso/contrato sin resolver el alcance T004.
- Los contratos SPEC010 actuales declaran propuesta, no operación confirmada: selector en `application-selector-v1.md`; alta/estado en `screen-registration-v1.md`. El actual `/chat` es la búsqueda conversacional general y no satisface la separación exigida.

## Candidato para T008 (plan; no ejecutado)

- Cuenta positiva candidata: A-CHAT. El login confirma autenticación, no permiso ni alcance de escritura. A-SIN-CHAT solo sería negativo si la política y resultado esperado quedan confirmados; no cambiar grants.
- ApplicationId: debe salir de un selector/fixture sintético propio y estar autorizado por la futura comprobación server-side. No se consultó ni almacenó ID de aplicación real; no hay un candidato de DEV identificado todavía.
- Datos nuevos por ejecución: `creationRequestId`, `operationId` y cualquier `ScreenId`/`ApplicationId` sintético se generan como GUID propio en el caso y se registran en el recibo saneado. `Code=SPEC010-<GUID>` (≤80), `Route=/spec010/<GUID>` (≤200), `Title=SPEC010 synthetic screen <GUID>` (≤120), `SortOrder=NULL` u entero de prueba. No asignar a RoleScreens.
- Antes de Guardar, comprobar cero Screens para el Code dentro de la Application sintética y capturar baseline de RoleScreens solo para el ScreenId propio. Después, exigir una sola Screen enlazada a ese ApplicationId y cero RoleScreens nuevas. Si se confirma, cleanup solo por el ScreenId/Code/ApplicationId propio y después de comprobar cero RoleScreens dependientes; si falla el guard, no borrar. Verificar ausencia exacta tras reset. Preparar la creación/limpieza de Application fixture solo mediante un mecanismo aprobado y propio; ninguno se ejecutó en esta preparación.
- Cancelación pre-Guardar: usar conversación/operation propias, comprobar cero Screens y preservar chat previo; limpiar solo artefactos correlacionados de la operación propia por contrato. El runner/contrato Screen aún no existe.

## Preflight

- SQL DEV: PASS, consulta de identidad únicamente con `DB-DEV` por `secret-reader.mjs`; `sqlcmd` al túnel documentado `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal `marvirtual_dev`. Resultado saneado: `exit=0`, los tres valores de contexto esperados. No se consultaron filas de negocio, permisos de Screen ni definiciones DEV.
- Web: `node tools/faro-qa-runner/src/local-executor.mjs preflight` → `FORM_HTTP=200 FORM_VISIBLE=true`; después `login --alias A-CHAT` → `AUTHENTICATED login=200 PROTECTED_ROUTE_NOT_REACHED`. Autenticación `PASS`; autorización de Screen `NOT_PROVEN`. No se llamó selector ni endpoint de negocio.

## T031 — referencia activa Mac y mapa de staging

- Runbook `C:/Users/vlady/Mantarraya-Dev-Acceso/LEEME-CODEX.md` y script `Mantarraya-Dev.ps1` consultados; `Traer` exitoso mediante la elevación aprobada, sin `Preparar` ni `Enviar`.
- Tar: `../API_dev/comparaciones/SPEC010-T031-20261210-01/Mantarraya-Mac-SPEC010-T031.tar.gz`, SHA-256 `529ADBFC1BADC2854101A67A28893D5359ABDBBB187BCAFD3DCCFA67BC39A20E`. Extracto aislado `../API_dev/comparaciones/SPEC010-T031-20261210-01/referencia-mac/`. El listado tuvo 153 entries, top-level `MarVirtualPlatform` y `Hineba`, 0 rutas sensibles por nombre y 0 rutas inseguras; se extrajo solo tras validar el listado.
- Mapeo requerido por runbook: API `MarVirtualPlatform/API/Mantarraya.Auth.Api` ↔ `API_dev/Mantarraya.Auth.Api`; `MarVirtualPlatform/API/Utilerias` ↔ `API_dev/Utilerias`; `Hineba/Shared/Hineba.AlphaInventory` ↔ `D:/Proyectos/Hineba/Shared/Hineba.AlphaInventory`. Tras excluir `bin/obj`, perfiles/dependencias de publicación, `.env*`, `appsettings*`, secretos y certificados: Auth API 126/126 paths comunes, cero únicos y 1 mismatch; Utilerias 6/6 idénticos; AlphaInventory 2/2 idénticos.
- El único mismatch de código es `Controllers/Rag/RagMarVirtualCompanyRegistration.cs`: local `84725E19FDFD43D6610EB3E8A4E46E9850584CE8E26DBA09AC157C63F0EB04D9`, Mac `CC95482470C0FA8F295036DBC7BBD1892FD3417CA8EE9A951A58DC4689A843D8`. Diff saneado: local pasa `action` al mapper SQL y añade el mapeo `51704`→`FLOW_NOT_FOUND` para `STATUS`; la referencia Mac conserva mapper previo. Delta de Company/SPEC009, ajeno a Screens; preservar API_dev y resolverlo explícitamente antes de cambios/Empacar, sin sobrescribir.
- El mapa estructural de Empacar queda demostrado con los tres roots y el inventario anterior. No se creó staging físico ni tar de candidato porque aún no hay cambio API; se revalidará el staging derivado al comenzar ese cambio.
- Estado de repositorios al inventario: Workspace `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; `API_dev` `NO_DISPONIBLE` (no Git); no se atribuye commit. No se cambió API_dev ni Hineba.

## Hashes de referencia usados

| Archivo | SHA-256 |
|---|---|
| `spec.md` | `E03D0B0973175F2F46BA493EC282592E91C0D58B36EA645A49DA5CC59BBD5741` |
| `plan.md` | `82F1CDD503519CA9E5EAC7F4E1E4B6397858CC11E59D7C0E1313A2CE52B53405` |
| `tasks.md` | `477354E723E3B8AFC83DA6888F03E6A51BFA283AE5E90CFDA415F3686C79B06E` |
| `tests/test-plan.md` | `B5ED1FDF1D6BDEC00FEA03069A2C3FE9287B3D8784D92064E3A3F711AC763700` |
| `screen-registration-v1.md` | `1A01A638141011E045A0204FCDB38B86CF2B3EBD1FB6917C341C0211AAEE823D` |
| `application-selector-v1.md` | `5904C615E73A0C681F6BA23012E1262B55307EA1640413144EBDC5BA10B739DF` |
| `AuthController.cs` | `48887B5D87709217A6691508639F04712BB9D2AE7ACD8F3C67639FF700AB1E09` |
| `AuthRepository.cs` | `95D146BDD301E4D734D2C4815A28E40D8A55B933FB61E493ED36113B85420C4B` |
| `RagMarVirtualAccessPolicy.cs` | `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B` |
| `RagMarVirtualApplicationRegistration.cs` | `8283594072A2C324CE8F18DDD8ECC0ED79339829B7C812904526FA968459A3D9` |
| `security.Screens.Table.sql` | `07E5D497CECA47C4D0DD7CC1631885B6C0541C4D588B3716E214D866A9FDB051` |
| `security.RoleScreens.Table.sql` | `ED88042A176590E5E25F7F6B1D06E1077990E1301EB842E59DFFDC59017FD090` |
| `security.Auth_GetUserScreens.StoredProcedure.sql` | `5DDA736C89241D7B17AA6BEA85137DD044D1BC01D75B685139725AB594EABEB3` |
| Tar activo Mac | `529ADBFC1BADC2854101A67A28893D5359ABDBBB187BCAFD3DCCFA67BC39A20E` |

## Límites y siguiente gate

No se corrieron pruebas de producto, consultas de negocio, ni fixtures; no se cambiaron contratos/SPEC/Plan/Tasks/test-plan, permisos o grants. Antes de iniciar escritura API deben resolverse T004–T006 y el alcance de ApplicationId; Coordinator debe conciliar los datos de T001–T008/T031 y T009/T007. Development no declara `READY_FOR_DEV`.
