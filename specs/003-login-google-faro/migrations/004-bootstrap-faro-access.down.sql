/* Retira exclusivamente el grant inicial aprobado; debe ejecutarse antes de down SP/tablas. */
SET NOCOUNT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51470, N'SPEC003 rollback: destino distinto de MarVirtualDb_Dev.', 1;
IF OBJECT_ID(N'security.Auth_Google_RevertBootstrapAccess',N'P') IS NULL
    THROW 51471, N'SPEC003 rollback: no existe el SP de reversión.', 1;
DECLARE @OperatorEmail NVARCHAR(512)=NULLIF(N'$(OperatorEmail)',N'');
IF @OperatorEmail IS NULL
    THROW 51472, N'SPEC003 rollback: ejecutar con SQLCMD variable OperatorEmail del operador autorizado.', 1;
EXEC security.Auth_Google_RevertBootstrapAccess
    @ApplicationId='B412433E-F36B-1410-89C1-007ABD9C3A9B',
    @OperatorEmail=@OperatorEmail;
