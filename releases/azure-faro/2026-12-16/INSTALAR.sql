-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
:ON ERROR EXIT
:r .\000_preflight.sql
SET XACT_ABORT ON;
BEGIN TRANSACTION;
GO
:r .\010_estructura.sql
:r .\020_restricciones.sql
:r .\030_procedimientos.sql
:r .\040_version_esquema.sql
COMMIT TRANSACTION;
GO
:r .\090_verificar.sql
