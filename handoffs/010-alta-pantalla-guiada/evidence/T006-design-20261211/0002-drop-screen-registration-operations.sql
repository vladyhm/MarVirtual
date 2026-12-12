/*
SPEC010 / T006 — BORRADOR DE ROLLBACK PARA REVISION
Estado: NO EJECUTADO. Revierte la tabla y los siete SP del borrador 0003.
Solo es seguro antes de que el almacen tenga operaciones. Si hay una fila,
detenerse antes de eliminar cualquier objeto.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistrationOperations', N'U') IS NOT NULL
   AND EXISTS (SELECT 1 FROM [MARVIRTUAL].[ScreenRegistrationOperations])
    THROW 51010, 'T006 rollback stopped: operation rows exist; preserve state and prepare a data-aware recovery.', 1;

BEGIN TRANSACTION;

IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_SearchApplications', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_SearchApplications];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Cancel', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_Cancel];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Status', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_Status];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Confirm', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_Confirm];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_View', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_View];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Capture', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_Capture];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Open', N'P') IS NOT NULL DROP PROCEDURE [MARVIRTUAL].[ScreenRegistration_Open];
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistrationOperations', N'U') IS NOT NULL DROP TABLE [MARVIRTUAL].[ScreenRegistrationOperations];

COMMIT TRANSACTION;
