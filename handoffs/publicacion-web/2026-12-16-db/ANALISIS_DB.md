# Análisis DB para publicación Web — MarVirtualFaro

Fecha: 2026-12-16, zona America/Mexico_City (UTC-06:00). Alcance: análisis solicitado por PO; ninguna aplicación de DDL/DML, despliegue, commit ni push.

## Resultado y alcance de comprobación

Se comparó `../DataBase/DBGeneral.sql`, exportación proporcionada como Azure, con metadatos actuales de SQL DEV por `127.0.0.1,11433`. Preflight autenticado: base `MarVirtualDb_Dev`, usuario y login `marvirtual_dev`, VIEW DEFINITION=1. Se usó sqlcmd con lector autorizado y contraseña efímera en entorno de proceso; salida UTF-8. Primera conexión en sandbox agotó tiempo; la vía elevada autorizada funcionó. No acredita caída DEV.

No se abrió conexión a Azure: los hallazgos sobre Azure corresponden exclusivamente al archivo, fechado internamente 16/12/2026 09:58:52 a. m. No se cotejaron datos de negocio ni se leyó contenido de usuarios, conversaciones o credenciales. No se hizo ensayo de migración ni validación funcional de producción.

El archivo contiene 223 objetos CREATE de tabla/SP/vista/función/tipo/secuencia; DEV contiene 292 objetos de los tipos consultados. Hay 75 nombres DEV ausentes en el archivo: 36 MARVIRTUAL, 10 security, 20 RUTTO y 9 dbo. Las cantidades globales no equivalen a migraciones pendientes de Faro y no justifican copiar los otros módulos.

- MARVIRTUAL completo ausente: **13 tablas y 23 SP**. También falta crear el esquema.
- security: faltan `Application_Create`, tres tablas Google y seis SP Google.
- `security.GeneralCompanies`: faltan columnas calculadas persistidas `FaroCodeKey` y `FaroNameKey`; SPEC007 crea además sus índices únicos. Deben verificarse duplicados canónicos en destino antes de aplicarlos.
- Los catálogos base `security.Users`, `Applications`, `ApplicationUsers`, `Roles`, `UserRoles`, `Screens`, `RoleScreens`, `GeneralCompanies`, `CompanyApplications` y `DeviceRegistrations` ya están en el archivo. No proponer recrearlos ni copiar sus filas desde DEV.

## Scripts base que deben integrar el paquete

Orden de referencia por dependencias. **No es un paquete listo para ejecutar en Azure**: requiere consolidar las versiones efectivas y adaptar los guards de entorno. Las rutas son relativas a la raíz del proyecto. Las migraciones de evolución se listan para conservar cambios de tablas y contratos; el paquete final puede consolidarlas usando una única definición final por SP.

| Orden | Script fuente |
|---|---|
| 01 | `../API_dev/DataBase/RAG-MarVirtual/001_RAGMarVirtual_ChatTables.sql` |
| 02 | `../API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql` |
| 03 | `../API_dev/DataBase/RAG-MarVirtual/003_RAGMarVirtual_Explorer.sql` |
| 04 | `../API_dev/DataBase/RAG-MarVirtual/004_SPEC005_LikePatternEscaping.sql` |
| 05 | `../API_dev/DataBase/RAG-MarVirtual/006_SPEC005_Presentation.sql` |
| 06 | `../API_dev/DataBase/RAG-MarVirtual/007_SPEC005_RoleDescriptions.sql` |
| 07 | `../API_dev/DataBase/RAG-MarVirtual/008_SPEC005_UserContactDetails.sql` |
| 08 | `../API_dev/DataBase/RAG-MarVirtual/009_SPEC006_GeneralCatalogs.sql` |
| 09 | `../API_dev/DataBase/RAG-MarVirtual/010_Q023_CompleteRelations.sql` |
| 10 | `../API_dev/DataBase/RAG-MarVirtual/011_Q023_Chat68QueryContracts.sql` |
| 11 | `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` |
| 12 | `../API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql` |
| 13 | `../API_dev/DataBase/RAG-MarVirtual/SPEC009/002_ApplicationRegistration.sql` |
| 14 | `handoffs/010-alta-pantalla-guiada/evidence/T006-design-20261211/0001-create-screen-registration-operations.sql` |
| 15 | `handoffs/010-alta-pantalla-guiada/evidence/T006-design-20261211/0003-screen-registration-procedures-draft.sql` |
| 16 | `handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-status-projection-20261212/migration-screenregistration-status.sql` |
| 17 | `../API_dev/DataBase/RAG-MarVirtual/SPEC011/001_RoleRegistration.sql` |
| 18 | `../API_dev/DataBase/RAG-MarVirtual/SPEC012/001_UserRegistration.sql` |
| 19 | `../API_dev/DataBase/RAG-MarVirtual/SPEC013/001_CompanyApplicationLink.sql` |
| 20 | `../API_dev/DataBase/RAG-MarVirtual/SPEC014/001_RoleScreenLink.sql` |

Los scripts de SPEC008 no agregan otro almacén de alta: se apoyan en el proveedor de compañías SPEC007. Deben incorporarse sus correcciones posteriores del SP, no duplicar el módulo.

## Acceso inicial y Google

Para que Faro permita entrar, el destino necesita la aplicación `ELFARO`, el rol `FARO_ADMIN`, su pantalla/ruta de acceso y sus relaciones para el operador autorizado. No se puede confirmar su existencia a partir de un export de estructura sin consultar las filas destino. No copiar cuentas QA, contraseñas, roles o relaciones DEV en bloque.

Si la publicación incluye el login Google de SPEC003, integrar además, antes del bootstrap:

1. `specs/003-login-google-faro/migrations/001-user-external-identities.up.sql`.
2. `specs/003-login-google-faro/migrations/002-google-invitation-and-challenge-objects.sql`.
3. `specs/003-login-google-faro/migrations/003-google-auth-procedures.sql`, conciliado con la versión efectiva compartida de DEV y su compatibilidad con RUTTO.
4. `specs/003-login-google-faro/migrations/004-faro-bootstrap-access.sql`, únicamente parametrizado para el operador de destino aprobado. También existe `004-bootstrap-faro-access.down.sql` como reversión; no ejecutarla en la subida.

Google agrega `security.UserExternalIdentities`, `GoogleLoginInvitations`, `GoogleLoginChallenges` y los seis `Auth_Google_*` ausentes. El bloque Google es condicional al método de acceso que se publique; el aprovisionamiento de acceso administrativo es necesario en cualquier caso. No ejecutar el bootstrap original sin revisar sus IDs fijos de aplicación y el operador real. Credenciales OAuth y configuración API pertenecen al paso API, no a una copia de datos SQL.

## Conciliación indispensable antes de generar SQL de Azure

- Varios scripts rechazan bases distintas de `MarVirtualDb_Dev` o LocalDB de pruebas. El destino del archivo es `MarVirtualDb`; preparar variantes explícitas para el destino real y mantener una comprobación de contexto. No eliminar controles indiscriminadamente.
- Comparación textual normalizada de SP con fuentes históricas encontró diferencias; algunas fuentes contienen SQL dinámico, por lo que no todo resultado distinto es un cambio semántico. Sí se observaron diferencias de implementación en los proveedores de compañías/aplicaciones y ligues frente a sus archivos base. Las definiciones efectivas se conservaron en `dev-objects.json`; deben conciliarse con correcciones, contrato y API candidata, evitando volver a una versión anterior.
- Pantallas: aplicar `migration-screenregistration-status.sql` después de los siete SP originales; la definición de Status de DEV coincide con esta corrección posterior.
- `security.User_GetNotificationRecipientsByAction` difiere entre Azure-script y DEV. Es un objeto compartido de notificaciones: no incluirlo automáticamente en Faro; revisar impacto si la API candidata lo requiere. Los otros SP security comunes comparados por texto normalizado coinciden; esto no acredita equivalencia funcional ni permisos.
- No copiar todos los objetos RUTTO/dbo ausentes ni scripts TURNNO/REFA/HINEBA por una diferencia global. No son dependencias SQL directas del bloque de chat/administración identificadas aquí.
- Validar tipos, tamaños, valores por defecto, columnas calculadas, índices, FKs, collation, SET requeridos y permisos mínimos de la cuenta API sobre el paquete consolidado. La lectura actual conserva columnas/tipos/defaults DEV y export Azure; no constituye certificación exhaustiva de índices, grants, compatibilidad Azure o migración ensayada.
- Falta un preflight de solo lectura del Azure efectivo para confirmar deriva desde el export, duplicados de compañías, catálogo ELFARO/administrador y permisos; realizarlo antes de una aplicación autorizada. No usar producción como entorno de pruebas.

## Exclusiones

No subir `900_SPEC005_IntegrationHarness.sql`, `901_SPEC005_ContextHistoryHarness.sql`, `902_SPEC005_PresentationSeed.sql`, `902_SPEC005_PresentationReset.sql`, scripts de fixtures/smoke ni cuentas QA. Los rollback/down se conservan para recuperación, separados de la aplicación. `005_SPEC005_RemoveLegacyUserAccess.sql` elimina un SP legado que no existe en el export: no aporta un objeto necesario en una instalación limpia; solo incluir la limpieza si un preflight descubre ese legado.

No ejecutar `DBGeneral.sql` completo contra la base existente ni sustituir Azure con un restore DEV. Conservar usuarios, aplicaciones y datos actuales. El paquete final necesita respaldo/recuperación, orden proveedor→consumidor, comprobación de contexto y una revisión de riesgos antes de aplicar.

## Evidencia

`dev-objects.json`: nombres/tipos y definiciones SP, sin filas de negocio. `dev-columns.json`: columnas y defaults. `azure-objects.json`: inventario del export. `missing-faro.json`: ausencias y fuentes candidatas. `column-deltas.json`: columnas faltantes/tipos detectados, no comparador exhaustivo de restricciones.

Git del proyecto al iniciar: rama `main`, HEAD `5476fe7b99fb2f415d708b510d432cf010bfef5a`, árbol con modificaciones previas. SPEC seleccionada `specs/014-ligue-rol-pantalla`; este análisis de publicación no cambia su estado ni extiende su aprobación a Azure.

