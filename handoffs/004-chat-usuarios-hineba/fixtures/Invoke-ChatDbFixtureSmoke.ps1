param(
    [string]$SecretsPath = 'D:\Proyectos\MarVirtualPlatform\.secrets\Credenciales.env'
)

$ErrorActionPreference = 'Stop'

function Add-SqlParameter {
    param(
        [System.Data.SqlClient.SqlCommand]$Command,
        [string]$Name,
        [System.Data.SqlDbType]$Type,
        [object]$Value,
        [int]$Size = 0
    )

    if ($Size -gt 0) {
        $parameter = $Command.Parameters.Add($Name, $Type, $Size)
    }
    else {
        $parameter = $Command.Parameters.Add($Name, $Type)
    }

    if ($null -eq $Value) {
        $parameter.Value = [DBNull]::Value
    }
    else {
        $parameter.Value = $Value
    }

    return $parameter
}

function New-SqlCommand {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [string]$Text
    )

    $command = $Connection.CreateCommand()
    $command.Transaction = $Transaction
    $command.CommandText = $Text
    $command.CommandTimeout = 15
    return $command
}

function Get-ApplicationId {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [string]$Code
    )

    $command = New-SqlCommand $Connection $Transaction 'SELECT Id FROM security.Applications WHERE Code=@Code AND IsActive=1;'
    Add-SqlParameter $command '@Code' ([System.Data.SqlDbType]::NVarChar) $Code 50 | Out-Null
    $value = $command.ExecuteScalar()
    $command.Dispose()
    if ($null -eq $value -or $value -is [DBNull]) {
        throw "No active application catalog entry for the requested test code."
    }
    return [guid]$value
}

function New-FixtureUser {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [guid]$ApplicationId,
        [string]$Prefix,
        [string]$Suffix,
        [string]$Name,
        [bool]$IsActive = $true,
        [switch]$SkipEmailActivation
    )

    $userName = "$Prefix-$Suffix"
    $email = "$userName@example.invalid"
    $hash = [byte[]]::new(32)
    $salt = [byte[]]::new(16)
    [System.Security.Cryptography.RandomNumberGenerator]::Fill($hash)
    [System.Security.Cryptography.RandomNumberGenerator]::Fill($salt)

    $command = New-SqlCommand $Connection $Transaction 'EXEC security.User_Create @UserName,@Email,@Name,@Phone,@CompanyId,@PasswordHash,@PasswordSalt,@IsActive,@MustChangePass,@ApplicationId;'
    Add-SqlParameter $command '@UserName' ([System.Data.SqlDbType]::NVarChar) $userName 100 | Out-Null
    Add-SqlParameter $command '@Email' ([System.Data.SqlDbType]::NVarChar) $email 256 | Out-Null
    Add-SqlParameter $command '@Name' ([System.Data.SqlDbType]::NVarChar) $Name 150 | Out-Null
    Add-SqlParameter $command '@Phone' ([System.Data.SqlDbType]::NVarChar) $null 30 | Out-Null
    Add-SqlParameter $command '@CompanyId' ([System.Data.SqlDbType]::Int) $null | Out-Null
    Add-SqlParameter $command '@PasswordHash' ([System.Data.SqlDbType]::VarBinary) $hash 256 | Out-Null
    Add-SqlParameter $command '@PasswordSalt' ([System.Data.SqlDbType]::VarBinary) $salt 128 | Out-Null
    Add-SqlParameter $command '@IsActive' ([System.Data.SqlDbType]::Bit) $IsActive | Out-Null
    Add-SqlParameter $command '@MustChangePass' ([System.Data.SqlDbType]::Bit) $true | Out-Null
    Add-SqlParameter $command '@ApplicationId' ([System.Data.SqlDbType]::UniqueIdentifier) $ApplicationId | Out-Null
    $command.ExecuteNonQuery() | Out-Null
    $command.Dispose()

    $command = New-SqlCommand $Connection $Transaction 'SELECT Id FROM security.Users WHERE UserName=@UserName AND Email=@Email;'
    Add-SqlParameter $command '@UserName' ([System.Data.SqlDbType]::NVarChar) $userName 100 | Out-Null
    Add-SqlParameter $command '@Email' ([System.Data.SqlDbType]::NVarChar) $email 256 | Out-Null
    $userId = [guid]$command.ExecuteScalar()
    $command.Dispose()

    if (-not $SkipEmailActivation) {
        $command = New-SqlCommand $Connection $Transaction 'EXEC security.User_ActivateEmail @userId,@email;'
        Add-SqlParameter $command '@userId' ([System.Data.SqlDbType]::VarChar) $userId.ToString() 200 | Out-Null
        Add-SqlParameter $command '@email' ([System.Data.SqlDbType]::NVarChar) $email 256 | Out-Null
        $reader = $command.ExecuteReader()
        $activated = $reader.Read() -and [bool]$reader['IsSuccess']
        $reader.Close()
        $command.Dispose()
        if (-not $activated) {
            throw 'The existing email activation SP did not activate a synthetic fixture.'
        }
    }

    return [pscustomobject]@{ UserId = $userId; UserName = $userName; Email = $email }
}

function Assign-Role {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [guid]$ApplicationId,
        [string]$UserName,
        [string]$RoleName
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC security.User_AssignRole @UserName,@RoleName,@ApplicationId;'
    Add-SqlParameter $command '@UserName' ([System.Data.SqlDbType]::NVarChar) $UserName 100 | Out-Null
    Add-SqlParameter $command '@RoleName' ([System.Data.SqlDbType]::NVarChar) $RoleName 50 | Out-Null
    Add-SqlParameter $command '@ApplicationId' ([System.Data.SqlDbType]::UniqueIdentifier) $ApplicationId | Out-Null
    $command.ExecuteNonQuery() | Out-Null
    $command.Dispose()
}

function Set-SalesActivation {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [pscustomobject]$Actor,
        [pscustomobject]$Target,
        [bool]$Status = $true
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC security.User_UpdateSalesActivation @actorUserId,@actorEmail,@targetUserId,@salesActivationStatus;'
    Add-SqlParameter $command '@actorUserId' ([System.Data.SqlDbType]::VarChar) $Actor.UserId.ToString() 200 | Out-Null
    Add-SqlParameter $command '@actorEmail' ([System.Data.SqlDbType]::NVarChar) $Actor.Email 256 | Out-Null
    Add-SqlParameter $command '@targetUserId' ([System.Data.SqlDbType]::VarChar) $Target.UserId.ToString() 200 | Out-Null
    Add-SqlParameter $command '@salesActivationStatus' ([System.Data.SqlDbType]::Bit) $Status | Out-Null
    $reader = $command.ExecuteReader()
    $success = $reader.Read() -and [bool]$reader['IsSuccess']
    $reader.Close()
    $command.Dispose()
    if (-not $success) {
        throw 'The existing sales activation SP rejected a synthetic fixture.'
    }
}

function Set-UserBlocked {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [pscustomobject]$Actor,
        [pscustomobject]$Target,
        [bool]$Status
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC security.User_UpdateBlockedStatus @actorUserId,@actorEmail,@targetUserId,@isBlocked;'
    Add-SqlParameter $command '@actorUserId' ([System.Data.SqlDbType]::VarChar) $Actor.UserId.ToString() 200 | Out-Null
    Add-SqlParameter $command '@actorEmail' ([System.Data.SqlDbType]::NVarChar) $Actor.Email 256 | Out-Null
    Add-SqlParameter $command '@targetUserId' ([System.Data.SqlDbType]::VarChar) $Target.UserId.ToString() 200 | Out-Null
    Add-SqlParameter $command '@isBlocked' ([System.Data.SqlDbType]::Bit) $Status | Out-Null
    $reader = $command.ExecuteReader()
    $success = $reader.Read() -and [bool]$reader['IsSuccess']
    $reader.Close()
    $command.Dispose()
    if (-not $success) { throw 'The existing blocked-status SP rejected a synthetic fixture.' }
}

function Set-UserDeleted {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [pscustomobject]$Actor,
        [pscustomobject]$Target,
        [bool]$Status
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC security.User_UpdateDeletedStatus @actorUserId,@actorEmail,@targetUserId,@isDeleted;'
    Add-SqlParameter $command '@actorUserId' ([System.Data.SqlDbType]::VarChar) $Actor.UserId.ToString() 200 | Out-Null
    Add-SqlParameter $command '@actorEmail' ([System.Data.SqlDbType]::NVarChar) $Actor.Email 256 | Out-Null
    Add-SqlParameter $command '@targetUserId' ([System.Data.SqlDbType]::VarChar) $Target.UserId.ToString() 200 | Out-Null
    Add-SqlParameter $command '@isDeleted' ([System.Data.SqlDbType]::Bit) $Status | Out-Null
    $reader = $command.ExecuteReader()
    $success = $reader.Read() -and [bool]$reader['IsSuccess']
    $reader.Close()
    $command.Dispose()
    if (-not $success) { throw 'The existing deleted-status SP rejected a synthetic fixture.' }
}

function Invoke-ChatQuery {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [guid]$OperatorId,
        [guid]$FaroApplicationId,
        [string]$Intent,
        [string]$Subject,
        [string]$Screen
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC MARVIRTUAL.Chat_QueryUserAccess @OperatorUserId,@OperatorApplicationId,@Intent,@ApplicationCode,@SubjectQuery,@ScreenQuery;'
    Add-SqlParameter $command '@OperatorUserId' ([System.Data.SqlDbType]::UniqueIdentifier) $OperatorId | Out-Null
    Add-SqlParameter $command '@OperatorApplicationId' ([System.Data.SqlDbType]::UniqueIdentifier) $FaroApplicationId | Out-Null
    Add-SqlParameter $command '@Intent' ([System.Data.SqlDbType]::VarChar) $Intent 32 | Out-Null
    Add-SqlParameter $command '@ApplicationCode' ([System.Data.SqlDbType]::NVarChar) 'HINEBA' 50 | Out-Null
    Add-SqlParameter $command '@SubjectQuery' ([System.Data.SqlDbType]::NVarChar) $Subject 100 | Out-Null
    Add-SqlParameter $command '@ScreenQuery' ([System.Data.SqlDbType]::NVarChar) $Screen 100 | Out-Null
    $reader = $command.ExecuteReader()
    if (-not $reader.Read()) {
        $reader.Close()
        $command.Dispose()
        throw 'Chat_QueryUserAccess returned no outcome row for a synthetic case.'
    }
    $result = [pscustomobject]@{
        Outcome = [string]$reader['Outcome']
        MatchCount = [int]$reader['MatchCount']
        AccessReason = if ($reader['AccessReason'] -is [DBNull]) { $null } else { [string]$reader['AccessReason'] }
    }
    $reader.Close()
    $command.Dispose()
    return $result
}

function Get-ConversationCount {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [guid]$OperatorId,
        [guid]$FaroApplicationId
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC MARVIRTUAL.Chat_ListConversations @OperatorUserId,@OperatorApplicationId;'
    Add-SqlParameter $command '@OperatorUserId' ([System.Data.SqlDbType]::UniqueIdentifier) $OperatorId | Out-Null
    Add-SqlParameter $command '@OperatorApplicationId' ([System.Data.SqlDbType]::UniqueIdentifier) $FaroApplicationId | Out-Null
    $reader = $command.ExecuteReader()
    $count = 0
    while ($reader.Read()) { $count++ }
    $reader.Close()
    $command.Dispose()
    return $count
}

function Save-Conversation {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [guid]$OperatorId,
        [guid]$FaroApplicationId,
        [string]$Question
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC MARVIRTUAL.Chat_SaveConversationTurn @OperatorUserId,@OperatorApplicationId,@ConversationId,@Question,@Answer,@Intent;'
    Add-SqlParameter $command '@OperatorUserId' ([System.Data.SqlDbType]::UniqueIdentifier) $OperatorId | Out-Null
    Add-SqlParameter $command '@OperatorApplicationId' ([System.Data.SqlDbType]::UniqueIdentifier) $FaroApplicationId | Out-Null
    Add-SqlParameter $command '@ConversationId' ([System.Data.SqlDbType]::UniqueIdentifier) $null | Out-Null
    Add-SqlParameter $command '@Question' ([System.Data.SqlDbType]::NVarChar) $Question 2000 | Out-Null
    Add-SqlParameter $command '@Answer' ([System.Data.SqlDbType]::NVarChar) 'Respuesta sintética de verificación.' -1 | Out-Null
    Add-SqlParameter $command '@Intent' ([System.Data.SqlDbType]::VarChar) 'listar_pantallas' 32 | Out-Null
    $conversationId = [guid]$command.ExecuteScalar()
    $command.Dispose()
    return $conversationId
}

function Get-ConversationAsOtherOwner {
    param(
        [System.Data.SqlClient.SqlConnection]$Connection,
        [System.Data.SqlClient.SqlTransaction]$Transaction,
        [guid]$OperatorId,
        [guid]$FaroApplicationId,
        [guid]$ConversationId
    )

    $command = New-SqlCommand $Connection $Transaction 'EXEC MARVIRTUAL.Chat_GetConversation @OperatorUserId,@OperatorApplicationId,@ConversationId;'
    Add-SqlParameter $command '@OperatorUserId' ([System.Data.SqlDbType]::UniqueIdentifier) $OperatorId | Out-Null
    Add-SqlParameter $command '@OperatorApplicationId' ([System.Data.SqlDbType]::UniqueIdentifier) $FaroApplicationId | Out-Null
    Add-SqlParameter $command '@ConversationId' ([System.Data.SqlDbType]::UniqueIdentifier) $ConversationId | Out-Null
    $reader = $command.ExecuteReader()
    $found = $reader.Read()
    $reader.Close()
    $command.Dispose()
    return $found
}

if (-not (Test-Path -LiteralPath $SecretsPath)) {
    throw 'The configured DEV secret file was not found.'
}

$secrets = @{}
Get-Content -LiteralPath $SecretsPath | ForEach-Object {
    if ($_ -match '^([A-Za-z_][A-Za-z0-9_]*)=(.*)$') {
        $secrets[$matches[1]] = $matches[2]
    }
}

if ($secrets['DB_NAME'] -ne 'MarVirtualDb_Dev') {
    throw 'Refusing to run: DB_NAME is not MarVirtualDb_Dev.'
}

$builder = [System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$builder['Data Source'] = '127.0.0.1,11433'
$builder['Initial Catalog'] = $secrets['DB_NAME']
$builder['User ID'] = $secrets['userName']
$builder['Password'] = $secrets['password']
$builder['Encrypt'] = $false
$builder['TrustServerCertificate'] = $true
$builder['Connect Timeout'] = 8

$connection = [System.Data.SqlClient.SqlConnection]::new($builder.ConnectionString)
$transaction = $null
$prefix = 'qa004-smoke-' + [guid]::NewGuid().ToString('N')

try {
    $connection.Open()
    if ($connection.Database -ne 'MarVirtualDb_Dev') {
        throw 'Refusing to run: connected database is not MarVirtualDb_Dev.'
    }
    $transaction = $connection.BeginTransaction([System.Data.IsolationLevel]::ReadCommitted)

    $faroApplicationId = Get-ApplicationId $connection $transaction 'ELFARO'
    $tpApplicationId = Get-ApplicationId $connection $transaction 'TPREFACCIONES'
    $hinebaApplicationId = Get-ApplicationId $connection $transaction 'HINEBA'

    # This temporary synthetic actor is needed only because the existing
    # sales-activation SP requires the Admin/Sales role. The outer transaction
    # rolls its account and role back with every other fixture.
    $activationActor = New-FixtureUser $connection $transaction $tpApplicationId $prefix 'activation-actor' 'QA004 fixture actor'
    Assign-Role $connection $transaction $tpApplicationId $activationActor.UserName 'Admin'

    $adminA = New-FixtureUser $connection $transaction $faroApplicationId $prefix 'admin-a' 'QA004 admin A'
    $adminB = New-FixtureUser $connection $transaction $faroApplicationId $prefix 'admin-b' 'QA004 admin B'
    $nonAdmin = New-FixtureUser $connection $transaction $faroApplicationId $prefix 'nonadmin' 'QA004 non admin'
    Assign-Role $connection $transaction $faroApplicationId $adminA.UserName 'FARO_ADMIN'
    Assign-Role $connection $transaction $faroApplicationId $adminB.UserName 'FARO_ADMIN'
    Set-SalesActivation $connection $transaction $activationActor $adminA
    Set-SalesActivation $connection $transaction $activationActor $adminB
    Set-SalesActivation $connection $transaction $activationActor $nonAdmin

    $anaA = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'ana-a' 'Ana QA004 Homonima'
    $anaB = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'ana-b' 'Ana QA004 Homonima'
    $subjectDenied = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'subject-denied' 'Sujeto QA004 sin Familias'
    $subjectGranted = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'subject-granted' 'Sujeto QA004 con Familias'
    Assign-Role $connection $transaction $hinebaApplicationId $anaA.UserName 'HINADMIN'
    Assign-Role $connection $transaction $hinebaApplicationId $anaB.UserName 'HINADMIN'
    Assign-Role $connection $transaction $hinebaApplicationId $subjectDenied.UserName 'HINVENTAS'
    Assign-Role $connection $transaction $hinebaApplicationId $subjectGranted.UserName 'HINADMIN'
    foreach ($subject in @($anaA, $anaB, $subjectDenied, $subjectGranted)) {
        Set-SalesActivation $connection $transaction $activationActor $subject
    }

    $ambiguous = Invoke-ChatQuery $connection $transaction $adminA.UserId $faroApplicationId 'listar_pantallas' 'Ana QA004 Homonima' $null
    if ($ambiguous.Outcome -ne 'MULTIPLE_USERS' -or $ambiguous.MatchCount -ne 2) {
        throw 'Synthetic homonym query did not return MULTIPLE_USERS with two matches.'
    }
    $denied = Invoke-ChatQuery $connection $transaction $adminA.UserId $faroApplicationId 'diagnosticar_acceso' $subjectDenied.UserName 'Familias'
    if ($denied.Outcome -ne 'OK' -or $denied.AccessReason -ne 'ROLE_NOT_GRANTED') {
        throw 'Synthetic denied-access query did not return the expected SP reason.'
    }
    $granted = Invoke-ChatQuery $connection $transaction $adminA.UserId $faroApplicationId 'diagnosticar_acceso' $subjectGranted.UserName 'Familias'
    if ($granted.Outcome -ne 'OK' -or $granted.AccessReason -ne 'HAS_ACCESS') {
        throw 'Synthetic allowed-access query did not confirm the expected role-screen grant.'
    }

    $inactive = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'inactive' 'Estado QA004 inactivo' -IsActive $false
    $blocked = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'blocked' 'Estado QA004 bloqueado'
    $deleted = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'deleted' 'Estado QA004 eliminado'
    $emailPending = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'email-pending' 'Estado QA004 email pendiente' -SkipEmailActivation
    $salesPending = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'sales-pending' 'Estado QA004 ventas pendiente'
    $salesRejected = New-FixtureUser $connection $transaction $hinebaApplicationId $prefix 'sales-rejected' 'Estado QA004 ventas rechazadas'
    $noMembership = New-FixtureUser $connection $transaction $tpApplicationId $prefix 'no-hineba-membership' 'Estado QA004 sin membresia HINEBA'
    Set-SalesActivation $connection $transaction $activationActor $inactive
    Set-SalesActivation $connection $transaction $activationActor $blocked
    Set-SalesActivation $connection $transaction $activationActor $deleted
    Set-SalesActivation $connection $transaction $activationActor $salesRejected $false
    Set-SalesActivation $connection $transaction $activationActor $noMembership
    Set-UserBlocked $connection $transaction $activationActor $blocked $true
    Set-UserDeleted $connection $transaction $activationActor $deleted $true

    $stateCases = @(
        @{ User = $inactive; Expected = 'USER_INACTIVE' },
        @{ User = $blocked; Expected = 'USER_BLOCKED' },
        @{ User = $deleted; Expected = 'USER_DELETED' },
        @{ User = $emailPending; Expected = 'EMAIL_NOT_ACTIVATED' },
        @{ User = $salesPending; Expected = 'SALES_ACTIVATION_PENDING' },
        @{ User = $salesRejected; Expected = 'SALES_NOT_ACTIVATED' },
        @{ User = $noMembership; Expected = 'NO_APPLICATION_MEMBERSHIP' }
    )
    foreach ($stateCase in $stateCases) {
        $stateResult = Invoke-ChatQuery $connection $transaction $adminA.UserId $faroApplicationId 'diagnosticar_acceso' $stateCase.User.UserName 'Familias'
        if ($stateResult.Outcome -ne 'OK' -or $stateResult.AccessReason -ne $stateCase.Expected) {
            throw "Synthetic eligibility case did not return the expected SP status: $($stateCase.Expected)."
        }
    }
    $missing = Invoke-ChatQuery $connection $transaction $adminA.UserId $faroApplicationId 'listar_pantallas' "$prefix-no-such-subject" $null
    if ($missing.Outcome -ne 'NO_MATCH' -or $missing.MatchCount -ne 0) {
        throw 'Synthetic non-existent subject did not return NO_MATCH.'
    }

    $a0 = Get-ConversationCount $connection $transaction $adminA.UserId $faroApplicationId
    $b0 = Get-ConversationCount $connection $transaction $adminB.UserId $faroApplicationId
    $null = Save-Conversation $connection $transaction $adminA.UserId $faroApplicationId 'QA004 history 1'
    $a1 = Get-ConversationCount $connection $transaction $adminA.UserId $faroApplicationId
    $null = Save-Conversation $connection $transaction $adminA.UserId $faroApplicationId 'QA004 history 2'
    $null = Save-Conversation $connection $transaction $adminA.UserId $faroApplicationId 'QA004 history 3'
    $a3 = Get-ConversationCount $connection $transaction $adminA.UserId $faroApplicationId
    $null = Save-Conversation $connection $transaction $adminA.UserId $faroApplicationId 'QA004 history 4'
    $a4 = Get-ConversationCount $connection $transaction $adminA.UserId $faroApplicationId
    $bConversationId = Save-Conversation $connection $transaction $adminB.UserId $faroApplicationId 'QA004 admin B history'
    $aAfterB = Get-ConversationCount $connection $transaction $adminA.UserId $faroApplicationId
    $b1 = Get-ConversationCount $connection $transaction $adminB.UserId $faroApplicationId
    $crossOwnerFound = Get-ConversationAsOtherOwner $connection $transaction $adminA.UserId $faroApplicationId $bConversationId

    if ($a0 -ne 0 -or $b0 -ne 0 -or $a1 -ne 1 -or $a3 -ne 3 -or $a4 -ne 3 -or $aAfterB -ne 3 -or $b1 -ne 1 -or $crossOwnerFound) {
        throw 'Conversation counts, 3-item cap, or owner isolation did not match the expected results.'
    }

    $nonAdminDenied = $false
    try {
        $null = Get-ConversationCount $connection $transaction $nonAdmin.UserId $faroApplicationId
    }
    catch [System.Data.SqlClient.SqlException] {
        $nonAdminDenied = $_.Exception.Number -eq 51601
    }
    if (-not $nonAdminDenied) {
        throw 'A synthetic non-admin was not rejected by Chat_AssertFaroAdmin.'
    }

    $transaction.Rollback()
    $transaction = $null

    $command = $connection.CreateCommand()
    $command.CommandText = 'SELECT COUNT(*) FROM security.Users WHERE UserName LIKE @Prefix + ''-%'';'
    Add-SqlParameter $command '@Prefix' ([System.Data.SqlDbType]::NVarChar) $prefix 100 | Out-Null
    $remaining = [int]$command.ExecuteScalar()
    $command.Dispose()
    if ($remaining -ne 0) {
        throw 'Synthetic fixture users remained after transaction rollback.'
    }

    'target_db=MarVirtualDb_Dev'
    'homonyms=MULTIPLE_USERS:2'
    'screen_access=HAS_ACCESS_and_ROLE_NOT_GRANTED'
    'eligibility=PASS;inactive/blocked/deleted/email/sales/membership/no-match'
    "history_counts=A:$a0/$a1/$a3/$a4;B:$b0/$b1"
    'owner_isolation=PASS'
    'non_admin=DENIED_51601'
    'rollback=PASS;remaining_synthetic_users=0'
}
catch {
    if ($transaction) {
        try { $transaction.Rollback() } catch { }
    }
    throw
}
finally {
    if ($transaction) {
        try { $transaction.Rollback() } catch { }
    }
    $connection.Dispose()
}
