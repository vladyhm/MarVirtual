# T016-HTTP — recuperación única A-CHAT tras preflight PASS

**Estado:** `BLOCKED_BEFORE_FIXTURE`; endpoints Application/SQL fixture `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Resultado

El Coordinator comunicó que el preflight oficial inmediatamente previo había devuelto `FORM_HTTP=200 FORM_VISIBLE=true`. En respuesta, se inició una única recuperación mediante el runner focal existente `T016-HTTP-application-run-20261210.mjs`, A-CHAT y allowlist historial + Application `view`, `capture`, `confirm`.

Resultado saneado: `SESSION_BLOCKED`, `stage=open-form`, `loginStatus=null`, `authentication=NOT_VERIFIED`, `browserClosed=true`. El helper no alcanzó `read-identity`, submit ni callback. El marcador interno de excepción es `SANITIZED_ERROR_AT_RECORDED_STAGE`; wrapper no expone mensaje/tipo/código original. Sin login, el setup SQL/fixture no se ejecutó, no hubo rutas de negocio y no se hizo retry.

La respuesta del preflight previo y este fallo de navegación son evidencias separadas; no se atribuye una causa concreta ni se alteran resultados históricos SQL/SP PASS. No se llamó Open/Cancel/Guardar, ni smoke/QA/deploy/commit/push.

## Hashes

- Runner focal: `T016-HTTP-application-run-20261210.mjs`, SHA-256 `F679951787AB3917788BC9B756A01A8489BA4224D07C51DEFBC575EDBA64A9D3`.
- Wrapper SQL dos fases: `T016-HTTP-sql-phase-20261210.ps1`, SHA-256 `4B02815394ECFF535D15ABA2D8AC9EEDFB93BA9D072CAF8E07FDD31E95641568`.
- SQL setup: SHA-256 `CE4F343A3BB573E93B51B2F4DBAC97F3928E0DB1D0708FE94CEE95A1F3A7FC37`.
- SQL reset: SHA-256 `1A31712B3803B1144672CA3532140A12A06F616D0F3F0EEE7C1194E949D40F02`.
- Hash de esta evidencia y `DEV_REPORT.md` anotado en el reporte propio.
