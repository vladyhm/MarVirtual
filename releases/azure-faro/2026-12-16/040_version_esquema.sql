-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
INSERT MARVIRTUAL.CompanyRegistrationSchemaVersion(VersionKey,Signature) VALUES(N'v1',N'SPEC007-COMPANY-REGISTRATION-V1-20261207');
GO
