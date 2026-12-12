# Investigación — SPEC 010 Alta guiada de Pantallas

**Fecha:** 2026-12-10 · America/Mexico_City
**Estado:** inspección local de código/documentos; sin prueba de runtime ni conexión a DB.

## Hallazgos

| Tema | Hallazgo | Consecuencia |
|---|---|---|
| Modelo | security.Screens.Table.sql declara ApplicationId NOT NULL, FK a security.Applications.Id, Code NVARCHAR(80) NOT NULL, Route NVARCHAR(200) NOT NULL, Title NVARCHAR(120) NULL, SortOrder INT NULL. UQ_Screens_App_Code hace único (Aplicación, Código). Route tiene índice no único. | Coincide con límites; no migrar ni hacer Route única. Omitir IsActive/CreatedAt para conservar defaults. |
| Lectura de permisos | security.Auth_GetUserScreens y GET /api/auth/my-screens leen pantallas asignadas en RoleScreens, limitadas por membresía activa. | No son alta ni selector de Aplicaciones. |
| Catálogo actual | MARVIRTUAL.Chat_ListEntities acepta APPLICATION, llama Chat_AssertFaroAdmin y selecciona todas las Aplicaciones activas. El controlador lo invoca desde POST /api/RAG-MarVirtual/chat y persiste el turno. | No es selector dedicado ni evidencia filtro de alcance. No se reutiliza para respuestas capturadas. |
| Escritura | No se encontró en controladores/repositorios examinados ruta/método de escritura de security.Screens. application-registration/v1 crea Aplicaciones, no Pantallas. | Contrato propuesto, no API existente. Revisar firma, autorización y persistencia antes de aprobación final. |
| Permiso/alcance | Existe Chat_AssertFaroAdmin para administración del chat. Lo inspeccionado no acredita que FARO_ADMIN defina por sí solo alcance sobre cada Aplicación ni permiso específico de alta de Pantallas. | Developer identifica política/alcance. No ampliar grants ni asumir acceso a toda Aplicación activa. |
| Flujo UI | SPEC008 documenta timeline/círculos/alerta; SPEC009 aporta contrato temporal con resultados parciales/excepciones propios. | Reusar solo componentes compatibles; no atribuir PASS anteriores a esta SPEC. |
| Conexión QA Web/API | `handoffs/QA_LOGIN_DEV.md` y `handoffs/WORKFLOW.md` describen el executor local ya usado y el proxy Angular `/api` por puerto local `15009` al túnel Mac `15008`. La guía registra que formulario/login e historial permitido se comprobaron por esta vía el 2026-12-09. | Reutilizar `local-executor.mjs`, `runLocalQaCase` y A-CHAT; no pedir al PO otro host, credenciales rutinarias, Docker o sesión. Preflight y resultado funcional siguen separados. |
| Conexión SQL DEV | WORKFLOW fija SQL Server DEV por `127.0.0.1,11433` hacia `127.0.0.1:1433` de Mac, DB `MarVirtualDb_Dev`, principal `marvirtual_dev` y lector efímero desde SECRET. Handoffs de SPEC009 registran preflights autenticados exitosos por la vía establecida. | No pedir al PO reconfirmar la conexión; cuando SPEC010 tenga tarea SQL aprobada, Development hace su propio preflight independiente en la sesión de trabajo. Un preflight histórico no acredita el de esta SPEC. |
| Autorizaciones cruzadas | PO ordenó continuar casos de SPEC009 usando SP instalados sin seguir investigando T034; también cerró SPEC009 por excepción y aceptó sus pendientes WCAG. | Son límites/decisiones de SPEC009. No se heredan como aprobación para cambiar UI, SQL, permisos o cerrar SPEC010; los resultados previos no prueban Pantallas. |

## Fuentes inspeccionadas

- specs/008-alta-compania-guiada/spec.md, design-references.md, contracts/company-registration-capture-v1.md.
- specs/009-alta-aplicacion-guiada/spec.md, contracts/application-registration-v1.md, contracts/temporary-guided-conversation-v1.md.
- D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/AuthController.cs.
- D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs.
- D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs y Controllers/Rag/RagMarVirtualController.cs.
- D:/Proyectos/API_dev/DataBase/security.Screens.Table.sql, security.Auth_GetUserScreens.StoredProcedure.sql, DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql.
- handoffs/QA_LOGIN_DEV.md, handoffs/WORKFLOW.md y handoffs/CLOSURE/reportes/evidencias de SPEC008 y SPEC009.

## Recomendaciones

1. Mantener escritura en security.Screens con constraint existente; no tocar RoleScreens.
2. Separar selector del buscador conversacional, o reutilizar operación administrativa solo si Development demuestra compatibilidad y alcance.
3. Si no existe alta, proponer endpoint versionado según api/RAG-MarVirtual/[recurso-versionado]/v1 sujeto a revisión; no rediseñar tablas/permisos.
4. Resolver idempotencia/estado en API y persistencia; bloqueo del botón no basta.

## Resultados de preparación T004–T006 (2026-12-10)

- **T004 `BLOCKED / POLICY_NOT_FOUND`:** revisión de source y una consulta DEV limitada a metadatos de tablas/columnas/relaciones no encontró catálogo/capability de creación Screen. `RagMarVirtualAccessPolicy` y `Chat_AssertFaroAdmin` solo acreditan acceso RAG/ELFARO; `my-screens` es lectura. No inferir permiso a partir de A-CHAT, FARO_ADMIN o membresía. Evidencia: `handoffs/010-alta-pantalla-guiada/evidence/T001-T008-T031-prep-20261210/T004-permission-catalog-readonly.md`, SHA-256 `28D993F9A4F6066EADC4928DD930F933CE9D0ACF2D932BBD54BA377AC8655386`.

### Actualización T004 — 2026-12-11

El PO designó como cuenta positiva `vladyhm@gmail.com`, que el lector QA mapea al alias `A-CHAT`, e indicó que ya tiene el rol utilizado en Compañías/Aplicaciones. La revisión estática posterior confirmó el patrón existente `FARO_ADMIN` en sesión `ELFARO` y que `Chat_ExploreAccess` ofrece globalmente Aplicaciones activas a ese administrador, sin filtro por usuario sobre el destino. Se actualiza la decisión de diseño T004: reutilizar ese rol y ese catálogo activo global, sin grants nuevos. Esto no demuestra aún la autorización efectiva de un endpoint Screen que no existe; ese control se probará al implementarlo/publicarlo. Recibo Development `handoffs/010-alta-pantalla-guiada/evidence/T004-account-scope-20261211.md`, SHA-256 `019DF4A94F15F6485B5F52AD03A20887E743CC98D414AA6453B48D11A9562394`.
- **T005:** no existe selector administrativo dedicado; se completó una propuesta de contrato que filtra servidor-side por alcance, sin reutilizar `/chat`. Su implementación sigue condicionada por T004.
- **T006 `BLOCKED / SCREEN_OPERATION_STORE_NOT_FOUND`:** revisión estática de C#/DDL (sin leer cuerpos SP T034, conexión SQL ni pruebas) concluyó que el lifecycle y resultado persistido son específicos de Application/Company. `security.Screens` solo impone `(ApplicationId, Code)` y no asocia request key/OperationId ni permite recuperar `ScreenId` tras respuesta perdida. La extensión duradera y la decisión de compartir lifecycle/TTL/Cancel requieren aprobación específica del PO. Evidencia: `handoffs/010-alta-pantalla-guiada/evidence/T006-idempotency-status-storage-static-20261210.md`, SHA-256 `0D615146AF8590307EEEE888E2BCBF6E0BD6E4A0DAC4DF0863E83BD6F661CE24`.

Los preflights y login documentan conectividad/autenticación solamente; no acreditan autorización ni preparación de fixture. No hay cambios de código, grants, esquema o SP como resultado de estos hallazgos.

