# T016-HTTP — intento único A-CHAT tras autorización del flujo bifásico

**Estado:** `BLOCKED_BEFORE_FIXTURE`; HTTP Application y SQL de fixture `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Resultado de la sesión

Se inició una sola `runLocalQaCase` A-CHAT con allowlist de historial y Application `view`, `capture`, `confirm`. Resultado saneado del runner: `SESSION_BLOCKED`, `stage=open-form`, `loginStatus=null`, autenticación `NOT_VERIFIED`, `browserClosed=true`. `openDevQaSession` no alcanzó `read-identity`, submit ni el callback; por eso no ejecutó el setup PowerShell/SQL y no creó fixture. No hubo rutas de negocio ni reintento.

El campo interno `error` que asigna `openDevQaSession` en su `catch` es el marcador fijo `SANITIZED_ERROR_AT_RECORDED_STAGE`; el wrapper allowlisted no conserva mensaje, tipo ni código de excepción. El error subyacente concreto, por tanto, no es observable en el receipt; el stage exacto es `open-form`.

El preflight de aplicación HTTP comunicado anteriormente por el PO no sustituyó este login; este resultado de sesión se registra separado. El preflight SQL PASS previo T004 y el resultado histórico SQL/SP T016 no se repitieron ni se modificaron.

## Harness autorizado preparado

Para conservar una única sesión si el gate está disponible, se preparó un wrapper focal que valida sesión/servicios primero y solo entonces coordinaría el setup/reset con los mismos SP T016, manteniendo IDs en memoria; no se ejecutó ninguno de sus pasos SQL. Los guardas de DB/principal/permisos/actor están en los dos SQL scripts; no hay DDL ni cambios de SP.

- Runner de una sesión: SHA-256 `F679951787AB3917788BC9B756A01A8489BA4224D07C51DEFBC575EDBA64A9D3`.
- Wrapper SQL de dos fases: SHA-256 `4B02815394ECFF535D15ABA2D8AC9EEDFB93BA9D072CAF8E07FDD31E95641568`.
- SQL setup: SHA-256 `CE4F343A3BB573E93B51B2F4DBAC97F3928E0DB1D0708FE94CEE95A1F3A7FC37`.
- SQL reset exacto: SHA-256 `1A31712B3803B1144672CA3532140A12A06F616D0F3F0EEE7C1194E949D40F02`.
- Node `--check` y parse estático de PowerShell: `PASS` antes del único intento.

No se leyó SQL secret ni se accedió a SQL, no fixture, API, Open/Cancel, Guardar, T025/T033, smoke, QA Tester, deploy, commit o push. Evidencia del intento y hash de `DEV_REPORT.md` constan en el reporte propio.
