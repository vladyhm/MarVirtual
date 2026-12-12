# T033 — Diagnóstico de ejecución DEV y bloqueo del flujo Application

**Fecha/zona:** 2026-12-09 · America/Mexico_City.  
**Estado Development:** `PARTIAL`; T001 visual, T015/T019 de integración, T021 visual y T028 smoke quedan bloqueadas por el error del endpoint de apertura.  
**Alcance:** una apertura de alta de Aplicación y un reintento idempotente con el mismo `creationRequestId`; no se capturaron datos, no se pulsó Guardar y no se hizo Confirmar. Sin migraciones, cambios API/SQL/configuración, despliegue, smoke adicional, QA Tester, commit ni push.

## Versión activa y acceso QA

- GET `http://localhost:15009/swagger/RAG-MarVirtual/swagger.json`: HTTP 200, `RAG-MarVirtual`/`v1`, 15 rutas; están las seis rutas requeridas `guided-conversation/open`, `guided-conversation/cancel` y `application-registration/view`, `capture`, `status`, `confirm`. SHA-256 del documento OpenAPI observado: `1531FB756696D3DF5548EB829F1F09E44767C7232BB9B4BBDD665EC28C585031`. La identidad del artefacto desplegado permanece ligada a T032: paquete SHA-256 `5A1ADC7D126F5227FD6F70281CC26DF0C5E9DEFE82CC99E7986B3BB409BCF2BC`.
- Runner oficial, identidad propia A-CHAT: login 200, my-screens 200, historial permitido 200, ruta `/administracion-accesos`. La primera comprobación autenticada de este turno tuvo `PROTECTED_ROUTE_NOT_REACHED`; la comprobación status-only posterior confirmó los tres estados HTTP anteriores. No se imprimieron credenciales ni tokens.

## Resultado del intento instrumentado

- El primer clic observado de `+` esperó 15 s por el panel y no dejó en el runner ID, status ni recibo. Recuperación SQL autenticada acotada a A-CHAT y al flujo/título Application desde `2026-12-10T00:40:00Z` devolvió cero filas; no se leyó contenido de mensajes ni se listó historial global.
- El siguiente intento registró antes del clic el `creationRequestId` sintético `1547bad0-4b39-4ab8-ab3d-8bb706d695dc` en `evidence/T033-fixture/T001-application-capture-instrumented/attempt-receipt.json`. La página real inició el flujo desde `Dar de alta una aplicación`; el harness reemplazó únicamente el ID del cuerpo de apertura por el ID conservado. POST `/api/RAG-MarVirtual/guided-conversation/v1/open` respondió HTTP 503 con código saneado `LIFECYCLE_UNAVAILABLE`. No hubo `conversationId`, panel, captura ni Cancelar.
- Tras consultar el marcador por el ID conservado y el UUID client-side observado, ambos bajo el owner A-CHAT, no había fila. Se hizo un único reintento con el mismo ID conservado; volvió a responder 503 `LIFECYCLE_UNAVAILABLE`, sin ID de conversación. La consulta exacta por el `creationRequestId` después del reintento devolvió cero filas. No hay temporal conocido para cancelar. Cierre propio del runner: context-clear 204 y logout 200.
- No se volvió a abrir el flujo. No existe evidencia visual real para 1440×900 o 390×844 ni estilos computados de Application; los PNG no se generaron.

## Diagnóstico SQL de solo lectura

Preflight autenticado antes de cada lectura SQL: `MarVirtualDb_Dev` / `marvirtual_dev`. Solo se consultó metadata de objetos y definiciones; no se leyeron filas de negocio durante este diagnóstico. En el SQL DEV se observan las tablas `GuidedConversationLifecycle`, `ApplicationRegistrationViews` y `ApplicationRegistrationOperations`, y los procedimientos `MARVIRTUAL.Chat_GuidedConversationLifecycle`, `MARVIRTUAL.Chat_ApplicationRegistration` y `security.Application_Create`. `HAS_PERMS_BY_NAME(..., 'EXECUTE')=1` para los tres procedimientos bajo el principal `marvirtual_dev`.

Los hashes completos de módulos vivos difieren entre source y DEV para los dos procedimientos de flujo. El diff normalizado confirma que la lógica/ramas coincide: las diferencias de `Chat_GuidedConversationLifecycle` son sus dos literales N de comando/pregunta y las de `Chat_ApplicationRegistration` son literales N de mensajes; en DEV los acentos aparecen mojibake (`aplicaciÃ³n`, `compaÃ±Ã­a`, `Â¿...`). No se observaron cambios de parámetros, ramas ni operaciones en el diff. Para `security.Application_Create`, el cuerpo normalizado coincide. `Chat_AssertFaroAdmin` también coincide cuerpo a cuerpo; su hash de módulo completo cambia porque SQL Server guarda el encabezado ejecutable `CREATE PROCEDURE`, mientras el fuente declara `CREATE OR ALTER PROCEDURE`.

Método: SHA-256 UTF-16LE del cuerpo (sin línea declarativa; CRLF→LF y terminador `GO` retirado de fuente), comparación por líneas; SHA-256 de módulo completo en DEV. Los `.sql` fuente comienzan con texto ASCII sin BOM; el mojibake es compatible con una conversión de página de códigos al aplicarlos, pero no quedó evidencia del comando/herramienta histórica y por ello no se afirma como causa comprobada.

| Procedimiento | Cuerpo fuente aprobado (caracteres / SHA-256) | Cuerpo DEV (caracteres / SHA-256) | Resultado / EXECUTE marvirtual_dev |
|---|---|---|---|
| `MARVIRTUAL.Chat_GuidedConversationLifecycle` | 9,626 / `0EF7ACC7AB49D67493A93AC5B08F7262B5B75A3278F598D287C54154784A5300` | 9,637 / `F0F5EFB52A5717145F328150EDB9777A2CC8B9B45A17B1206E36A5C10965005F` | Diverge / 1 |
| `MARVIRTUAL.Chat_ApplicationRegistration` | 13,964 / `229EC2A5FF0E8319924CFD76EDC655CECD147735CDB91B200A57FE02A8D98304` | 13,985 / `508ACEF1E62BA44A15B5BEC367832AE1A1DDB5BF7D8AFFD1ED96340420DB8AEA` | Diverge / 1 |
| `security.Application_Create` | 1,278 / `8F009C90BCD671EF3DA1F4C2ACF8E27C9E85484D654F76882C36123D9F3907FE` | 1,278 / `8F009C90BCD671EF3DA1F4C2ACF8E27C9E85484D654F76882C36123D9F3907FE` | Coincide / 1 |
| `MARVIRTUAL.Chat_AssertFaroAdmin` (dependencia compartida) | 834 / `8DAD870E94FE35B4501B4ED7B3AF0A6981D935021FD030844EE0B0222FEADC97` | 834 / `8DAD870E94FE35B4501B4ED7B3AF0A6981D935021FD030844EE0B0222FEADC97` | Coincide / 1 |

Hashes completos DEV: lifecycle `C7865C450CED17278A5395F7BAA5CEB7C7AD328155613666616910B79217D4DB` (9,744 caracteres); registration `3E0C3F98CA97957616E087EA9232812B0B1E8EE69FA4F494711C8574BECC3A20` (14,059); `Application_Create` `60C3E5FBAC071237A4910D53E532456E74343CA796D176AA1BF3574EF9328A5C` (1,326); `Chat_AssertFaroAdmin` `DE9C186644CEAF36B4E371C9DD84BC62CBDC23EF9AD28FB2200A4BA77C1C9833` (887).

El controller del artefacto candidato (`API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs:77–80`) mapea cualquier `SqlException` no clasificada del SP a HTTP 503 `LIFECYCLE_UNAVAILABLE`; solo registra el número SQL en log. El runbook vigente `Mantarraya-Dev-Acceso/LEEME-CODEX.md` y su wrapper SSH permiten `status`, `pull`, `stage` y `deploy`; `status` solo comprueba Swagger y no ofrece lectura de logs. El log template del controller incluye solo número SQL, no `creationRequestId`, `conversationId` ni identificador de correlación. No existe en la vía autorizada un mecanismo para aislar el número de SqlException de estas dos solicitudes; no se leyeron logs. Como las diferencias SP son solo textos de mensajes y `Chat_AssertFaroAdmin`/permisos DEV coinciden, esas diferencias no explican por sí solas el fallo de apertura. La causa más probable pendiente es un problema de conexión/target o permisos del principal efectivo del API, o una excepción SQL runtime distinta; no puede distinguirse sin que el propietario DEV aporte el número SQL saneado o valide de forma autorizada el principal/target real. No se inspeccionaron secretos ni configuración del runtime.

## Alcance SDD y recomendación para Coordinator

- Tasks T005/T006 cubren `001_GuidedConversationLifecycle.sql` y apertura idempotente; T008/T010 cubren alta SQL/API. El Plan incluye SP/persistencia SPEC009 y exige preflight SQL; PO-009-001 autoriza migraciones SQL solo dentro de los objetos/destino aprobados y tras ese preflight. El destino revisado fue únicamente `MarVirtualDb_Dev`; el preflight pasó.
- Los dos scripts son reinvocables por diseño: tablas nuevas bajo `IF OBJECT_ID ... IS NULL` y SP declarados `CREATE OR ALTER`. No contienen `DROP`, `DELETE` ni `TRUNCATE` como efecto superior; el cambio puntual recomendado modifica solo los cuerpos existentes de `Chat_GuidedConversationLifecycle` y `Chat_ApplicationRegistration`, sin insertar/borrar filas ni tocar `Chat_AssertFaroAdmin`/`Application_Create`.
- Recomendación si Coordinator despacha la corrección: guardar primero una copia exacta de los dos módulos DEV para rollback y aplicar solo sus dos bloques `CREATE OR ALTER PROCEDURE`, con lectura UTF-8 explícita, no ejecutar de nuevo toda la migración ni cambiar tablas. Rollback de esa corrección: restaurar los dos módulos guardados con `ALTER PROCEDURE`. No usar `003_SPEC009_Rollback.sql` para revertir textos: ese script elimina procedimientos y tablas SPEC009 cuando se cumplen sus guards y no restaura versiones previas; no se ejecutó.
- La corrección de codificación arreglaría prompts/mensajes en español, pero no se debe presentar como resolución del HTTP 503. Para reanudar T001/Integration, además se requiere identificar o corregir el error SQL de apertura mediante principal/target efectivo validado por el propietario DEV, o número SQL saneado, y obtener despacho de Coordinator. No se ejecutó SQL en este diagnóstico.

## Pruebas offline y estado por tarea

- `npm test -- --watch=false --include='src/app/features/access-admin/services/application-registration-flow.spec.ts'`: 1 archivo, 8/8 PASS. Abarca captura sin lookup, 409 con propuesta conservada, recuperación idempotente, Cancelar y carreras Guardar/Cancelar. Es una prueba con API controlada; no prueba persistencia, permisos ni SQL real. Log: `evidence/T033-fixture/application-registration-flow-offline.log`.
- T001: `PARTIAL/BLOCKED`; endpoint de apertura 503, no hay captura real ni comparación visual.
- T015 y T019: `PARTIAL/BLOCKED`; 8 pruebas offline pasan, pero los casos de API/SQL real no pudieron abrir flujo. No se confirmó Code único, rechazo 409 en servidor ni carreras transaccionales.
- T021: `BLOCKED`; sin pantalla Application real no se cotejan responsive, estado/permiso ni estilos con Company.
- T028: `BLOCKED`; no se ejecutó smoke funcional después del error de ciclo de vida.
- No se inició T029 (Tester L3).

## Fixture sintético

La aplicación baseline propia de T033 se mantiene para poder retomar el caso 409 una vez corregido el gate: `Id=5B4333FA-0BE7-4CFC-9914-CDEE4A9AC9FF`, `Code=SPEC009T0335B4333FA0BE7`, `Name=Spec 009 T033 synthetic fixture 5B4333FA`. Su setup/reset está en `evidence/T033-fixture/setup-application-fixture.sql` y `reset-application-fixture.sql`; el guard de reset exige coincidencia de Id+Code+Name y cero referencias en las 11 FK revisadas. No se limpió esta fila durante el diagnóstico porque la orden vigente restringió cambios SQL.

## Condición para reanudar

La ejecución real queda pausada hasta que el propietario de API/DEV reconcilie los cuerpos de `Chat_GuidedConversationLifecycle` y `Chat_ApplicationRegistration` con la migración aprobada y confirme el destino/principal SQL efectivo del servicio, o aporte el número SQL saneado del 503. No aplicar migraciones ni cambiar configuración desde Development en este estado. Después de corregir ese gate con la autorización correspondiente, reanudar con el mismo `creationRequestId` `1547bad0-4b39-4ab8-ab3d-8bb706d695dc`; el marcador exacto no existe y el endpoint debe devolver 2xx antes de continuar captura y Cancelar.

## Evidencia técnica

- Captura/harness: `T001-capture-application.mjs` SHA-256 `B0632CFCBFE28DE8B8E9B57421DAC53B32FD6A7E51644EE9257B0ACBB1A6C35E`; `T001-capture-application-instrumented.mjs` SHA-256 `66EC262DE10300A8732A217A40004BC931467387FB3D148143A6E78D67632AD1`.
- Intento inicial/recuperación: `T001-application-capture-instrumented/attempt-receipt.json`; SHA-256 `06A81E4084F217388CF38B7A57CC87BD7C24B96F2DAA720666CA422016332B74`. Primer receipt post-clic: `T001-application-capture-same-id-attempt/attempt-receipt.json`; SHA-256 `29ECF23E0C391161F980FB8D7F5626A462FD3A3E36B831ACCD9D50AB42123005`. Reintento: `T001-application-capture-same-id-retry/attempt-receipt.json`; SHA-256 `9D1954297B42CAE23E0259D3DC45EF7FC4DFCA80B3CCA668CC272BA5F26DC805`.
- Login solo status: `T001-auth-status-only.mjs` SHA-256 `CD4489E3A3652421D64B4FCF3E13CB2660F98CAA206DA85DB2D4B8A658F8830B`.
- Diff SQL solo lectura: `T033-fixture/compare-spec009-procedures-readonly.ps1` SHA-256 `9F7AFACCD82D1609B2714DC41BAD8FBFBE40AA424C02976EC9831843B9D7116D`; salida saneada `T033-fixture/spec009-procedure-diff-readonly.log` SHA-256 `A340995B4DA20E11C20B53BAB573776F4B0FB24E3E670FADBB1B22D4668B9C3E`. Solo expone SQL de los cuatro procedimientos, longitudes, hashes y permiso EXECUTE.
- Prueba offline: `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.spec.ts` SHA-256 `9719B8F6783944882736A01F492D14F7C87F69AE2A5DAEF98FB07D368EC244A0`; log SHA-256 `3C76DBE9C92D6253EAB4EAD1E594BE7D8F0C38351C951B523B01153B0DB31338`.
