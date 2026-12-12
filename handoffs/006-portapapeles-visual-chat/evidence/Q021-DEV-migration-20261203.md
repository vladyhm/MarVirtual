# Q021 — migración aditiva en SQL DEV

**Fecha/zona:** 2026-12-03 · America/Mexico_City  
**Ejecutor:** Coordinator  
**Base/principal:** `MarVirtualDb_Dev` / `marvirtual_dev`, conexión local por túnel autorizado.  
**Autorización:** `PO-006-Q021-001`; sólo DEV.

**Preflight repetido inmediatamente antes:** PASS; base `MarVirtualDb_Dev`, principal `marvirtual_dev`, `CREATE PROCEDURE=1`, `ALTER MARVIRTUAL schema=1`, autorización chat ejecutable. TPRefacciones `MarV02` activa, cero relaciones activas CompanyApplications. Evidencia detallada de lectura: `Q021-SQL-preflight-TPRefacciones.txt`.

**Cambio aplicado:** `CREATE PROCEDURE MARVIRTUAL.Chat_ListEntities` (aditivo; sin reemplazos), definido en `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\009_SPEC006_GeneralCatalogs.sql`, SHA-256 `286BB776144BF7BE02A14892457BCAA6F0B78AB6B4ACB86B7CB6B9DAD3790E2B`. No se alteraron tablas, relaciones, filas reales, permisos ni procedimientos relacionales. El objeto no existía antes (verificado `OBJECT_ID=NULL`).

**Verificación posterior de solo lectura:** PASS; DB/base y principal esperados, `ProcedureExists=1`, `Q021MarkerPresent=1`, definición SHA-256 `9B9E09D2439932FD12DBD9EF3926739D81457AE0FFBAF5F91A131A1E4C34A00C`; `MarV02` sigue activa. Evidencia `Q021-verify-sp-readonly.sql`/salida registrada aquí.

**Reversión manual:** primero revertir candidato API a imagen anterior vía runbook; sólo después ejecutar manualmente el rollback aditivo `009_SPEC006_GeneralCatalogs.rollback.sql`, SHA-256 `943EE0360FC1C77BF2E160C95264F2322F8B7D33DF9DBB44CF3DCE6B2BACCE50`. El script exige base y objeto, marcador de versión y forma del SP; no usar como fallback automático. La fila sintética huérfana tiene rollback separado en `tools/Q021/Chat68.Q021Orphan.rollback.sql` y se revierte sólo después de restablecer fixture y confirmar que no adquirió relaciones.

**Pendiente:** ejecutar `Verify/Load` del fixture Q021 compartido y validar consultas API/Angular con el candidato desplegado; esta migración no acredita por sí sola que Faro ya muestre TPRefacciones.

Permisos efectivos post-creación, solo lectura, bajo `marvirtual_dev`: `CanExecuteMarvirtualSchema=1`, `CanExecuteCatalogProcedure=1`, `CanExecuteChatAuthorization=1`. No se otorgó ningún permiso. La API DEV debe comprobar además su funcionamiento normal contra el candidato por el smoke de chat; no se lee ni registra el secreto de conexión runtime.
