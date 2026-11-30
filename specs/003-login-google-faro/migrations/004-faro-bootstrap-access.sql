/* Aprovisiona sólo el operador y catálogo explícitamente aprobados por el PO. */
SET NOCOUNT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51500, N'SPEC003: destino distinto de MarVirtualDb_Dev.', 1;
IF OBJECT_ID(N'security.Auth_Google_BootstrapAccess',N'P') IS NULL
    THROW 51501, N'SPEC003: ejecutar primero los SP de SPEC003.', 1;
DECLARE @OperatorEmail NVARCHAR(512)=NULLIF(N'$(OperatorEmail)',N'');
IF @OperatorEmail IS NULL
    THROW 51502, N'SPEC003: ejecutar con SQLCMD variable OperatorEmail del operador autorizado.', 1;
EXEC security.Auth_Google_BootstrapAccess
    @ApplicationId='B412433E-F36B-1410-89C1-007ABD9C3A9B',
    @OperatorEmail=@OperatorEmail;
