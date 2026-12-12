# Research — SPEC 007

**Fecha/zona:** 2026-12-07 · America/Mexico_City. **Nivel:** L3. **Estado:** decisiones de diseño propuestas, sin implementación. Q-001..004 funcionales resueltas; no hay investigación técnica pendiente que se oculte como regla de producto. La preparación de ejecución es trabajo de Tasks.

## R-001 — Catálogo, dueño y permiso

**Decisión:** `security.GeneralCompanies`, responsable PO y misma autorización vigente del CHAT para iniciar/confirmar. **Razón:** Q-001/002 y fuentes reales de Faro. **Alternativas:** REFA.Companies y permiso nuevo quedan descartados por alcance. El esquema técnico `security` y su propietario no son roles funcionales.

## R-002 — Límites reales y unicidad

**Decisión:** Code50/Name100 UTF-16, no nulos, recorte U+0020 de extremos, conservación de escritura/interiores, IsActive1, igualdad CI_AS. Código y nombre únicos independientemente, activos/inactivos. **Razón:** Q-003 y [metadata DEV](../../handoffs/007-alta-compania-chat/evidence/DEV-metadata-plan-20261207.md). SQL confirma UQ Code y ausencia de UQ Name; cero grupos de duplicados almacenados/canónicos en la lectura actual. Hay21 FK entrantes y cero triggers/CHECK salientes que generen asignaciones.

**Alternativas:** nombre repetible fue rechazado por el PO; no adoptar el harness como esquema oficial ni transformar códigos a mayúsculas. No normalizar todos los espacios Unicode: servidor y cliente deben usar la misma semántica U+0020 que LTRIM/RTRIM. Los blancos de control no sustituyen una entrada válida; se rechaza formato ambiguo antes de emitir resumen, sin inventar una lista empresarial de caracteres.

## R-003 — Garantía concurrente de ambas claves

**Decisión:** dos claves calculadas persistidas recortadas y dos índices únicos, conservando columnas/valores/UQ Code existentes. **Razón:** índice de Name sin recorte no protegería equivalencias canónicas contra otros escritores; solo consultar antes de insertar tampoco garantiza concurrencia. **Alternativas:** validación UI/SP sin garantía final o corrección masiva de filas no cumplen la integridad/alcance.

Los índices calculados requieren validar determinismo, precisión, tipo y propiedad; las conexiones de escritura deben mantener ANSI_NULLS, ANSI_PADDING, ANSI_WARNINGS, ARITHABORT, CONCAT_NULL_YIELDS_NULL y QUOTED_IDENTIFIER en ON y NUMERIC_ROUNDABORT en OFF. Se verificará cada consumidor relevante antes de DDL; PERSISTED no elimina esos requisitos. [Microsoft Learn: índices sobre columnas calculadas](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/indexes-on-computed-columns?view=sql-server-ver17).

El dato agregado actual no sustituye la comprobación bajo exclusión de escritura en migración. Colisión, SET incompatible, falta de permisos o cambio de metadata bloquean solo el trabajo dependiente. No se limpian datos ni se alteran consumidores externos para superar el gate.

## R-004 — Estado de vista e idempotencia

**Decisión:** separar vista vigente y operación durable. OPEN_VIEW usa un nonce estable de la instancia de página; un reintento no puede invalidar una vista más nueva. BEGIN/UPDATE comprueban vista vigente y revisión. Una nueva vista de la misma conversación invalida pendientes anteriores; no resultados COMMITTED.

**Razón:** invalidar únicamente una propuesta no impide que un BEGIN atrasado la recree. Una aceptación versionada debe persistir su resultado junto con la compañía y recuperarlo tras un timeout. **Alternativas:** deshabilitar botón, cache de proceso o confiar en texto del modelo son insuficientes. El estado operativo necesario para confirmación/idempotencia no es una bitácora administrativa.

Se serializa cada ámbito con un bloqueo transaccional SQL y luego vista/operación en orden fijo. La API no decide la elegibilidad comercial. Los bloqueos con propietario Transaction se liberan al commit/rollback; una adquisición negativa exige abortar y revertir explícitamente. [Microsoft Learn: sp_getapplock](https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/sp-getapplock-transact-sql?view=sql-server-ver17).

## R-005 — Compatibilidad e historial

**Decisión:** endpoints nuevos versionados dentro de RAG-MarVirtual y metadatos opcionales del chat; no cambios al request de consultas que no usa altas. Mantener historial y contexto relacional separados del alta. La persistencia actual `Chat_SaveConversationTurn` poda conversaciones mayores a tres; no agregar FK que impida esa poda o elimine resultados idempotentes por cascada.

**Razón:** conservar SPEC006 y poder recuperar una aceptación COMMITTED aunque el historial ya no exista. **Alternativas:** convertir fichas en datos de alta, cambiar el contexto relacional o reejecutar botones históricos están fuera de alcance.

## R-006 — UI y pruebas

**Decisión:** Usuarios verde es fuente para cinco recuadros, `ti ti-plus` debajo dentro, solo Compañías activa; Outline Success/Primary son fuentes de confirmación. Q-004 fija los dos textos. **Razón:** últimas instrucciones PO y originales localizados; no usar Primary independiente anterior.

PREP-VIS prepara ajuste/foco/computed antes de su consumidor. No se afirma que la plantilla ya esté integrada: Faro tiene diferencias de cascada. Runner CDP y pruebas existentes son patrones, no ejecutores007 listos. QA requiere fixture propio, acceso sintético, baseline por SHA/caso y prueba real Angular→DEV; no Google/sesión PO para la suite autónoma. Los pendientes006 permanecen.

## Fuentes y asignaciones

- Developer: investigación estática de API/SQL; preflight independiente, metadata y agregados; revisión de índices/estado. Evidencia con primer intento fallido conservado y posteriores lecturas válidas.
- Tester: asesoría documental sobre bloques, candidatos, fallos reales de commit, invariantes y regresión; no QA ni archivos de producto.
- Coordinator: resuelve diseño y mantiene este paquete. Ningún reporte de otro rol fue modificado.
