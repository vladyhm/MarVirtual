using System.Data;
using Microsoft.Data.SqlClient;
using Dapper;


namespace Mantarraya.Auth.Api.Data
{
    public class AuthRepository
    {
        private readonly string _connectionString;
        private readonly Guid _applicationId;

        public Guid ApplicationId => _applicationId;

        public AuthRepository(IConfiguration config)
        {
            _connectionString = config.GetConnectionString("DefaultConnection")!;
            var applicationIdRaw = config["Auth:ApplicationId"];
            if (!Guid.TryParse(applicationIdRaw, out _applicationId))
            {
                throw new InvalidOperationException("Missing or invalid Auth:ApplicationId configuration.");
            }
        }

        public virtual async Task<Guid?> ResolveApplicationIdAsync(string applicationCode)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@ApplicationCode", applicationCode);

            return await connection.QueryFirstOrDefaultAsync<Guid?>(
                "[security].[Auth_GetApplicationIdByCode]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public virtual async Task<string?> GetApplicationCodeAsync(Guid applicationId)
        {
            using var connection = new SqlConnection(_connectionString);

            return await connection.QueryFirstOrDefaultAsync<string>(
                "[security].[Auth_GetApplicationCodeById]",
                new { ApplicationId = applicationId },
                commandType: CommandType.StoredProcedure);
        }

        public sealed class GoogleSessionUserRow
        {
            public Guid UserId { get; set; }
            public string UserName { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string? RoleName { get; set; }
        }

        public virtual async Task<DateTime?> StoreGoogleChallengeAsync(Guid applicationId, byte[] challengeHash)
        {
            using var connection = new SqlConnection(_connectionString);
            return await connection.QueryFirstOrDefaultAsync<DateTime?>(
                "[security].[Auth_Google_StoreChallenge]",
                new { ApplicationId = applicationId, ChallengeHash = challengeHash },
                commandType: CommandType.StoredProcedure);
        }

        public virtual async Task<IReadOnlyList<GoogleSessionUserRow>> CompleteGoogleLoginAsync(
            Guid applicationId,
            string providerSubject,
            byte[] challengeHash,
            byte[]? invitationCodeHash)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@ApplicationId", applicationId, DbType.Guid);
            parameters.Add("@ProviderSubject", providerSubject, DbType.String);
            parameters.Add("@ChallengeHash", challengeHash, DbType.Binary, size: 32);
            parameters.Add("@InvitationCodeHash", invitationCodeHash, DbType.Binary, size: 32);
            parameters.Add("@ReturnSessionData", true, DbType.Boolean);

            var rows = await connection.QueryAsync<GoogleSessionUserRow>(
                "[security].[Auth_Google_CompleteLogin]",
                parameters,
                commandType: CommandType.StoredProcedure);
            return rows.AsList();
        }

        public async Task CreateUserAsync(
            string userName,
            string email,
            string? name,
            string? phone,
            int? companyId,
            byte[] hash,
            byte[] salt,
            Guid? applicationId = null)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserName", userName);
            parameters.Add("@Email", email);
            parameters.Add("@Name", name);
            parameters.Add("@Phone", phone);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@PasswordHash", hash, DbType.Binary);
            parameters.Add("@PasswordSalt", salt, DbType.Binary);
            parameters.Add("@ApplicationId", applicationId ?? _applicationId);

            await connection.ExecuteAsync(
                "[security].[User_Create]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<UpdateUrlConfirmationResult?> UpdateUrlConfirmationAsync(
            string userId,
            string userUrlConfirmation)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@userId", userId, DbType.String);
            parameters.Add("@userUrlConfirmation", userUrlConfirmation, DbType.String);

            return await connection.QueryFirstOrDefaultAsync<UpdateUrlConfirmationResult>(
                "[security].[User_UpdateUrlConfirmation]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<ActivateEmailResult?> ActivateEmailAsync(
            string userId,
            string email)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@userId", userId, DbType.String);
            parameters.Add("@email", email, DbType.String);

            return await connection.QueryFirstOrDefaultAsync<ActivateEmailResult>(
                "[security].[User_ActivateEmail]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task AssignRoleAsync(
            string userName,
            string roleName,
            Guid? applicationId = null)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserName", userName);
            parameters.Add("@RoleName", roleName);
            parameters.Add("@ApplicationId", applicationId ?? _applicationId);

            await connection.ExecuteAsync(
                "[security].[User_AssignRole]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public class UserWithRoleRow
        {
            public Guid Id { get; set; }
            public string UserName { get; set; } = default!;
            public string Email { get; set; } = default!;
            public byte[] PasswordHash { get; set; } = default!;
            public byte[] PasswordSalt { get; set; } = default!;
            public bool IsActive { get; set; }
            public bool? SalesActivationStatus { get; set; }
            public bool EmailActivated { get; set; }
            public bool IsBlocked { get; set; }
            public bool IsDeleted { get; set; }
            public string? RoleName { get; set; }
        }

        public class UserRow
        {
            public Guid Id { get; set; }
            public string UserName { get; set; } = default!;
            public string Email { get; set; } = default!;
            public bool IsActive { get; set; }
        }

        public class UserPasswordDataRow
        {
            public Guid Id { get; set; }
            public string Email { get; set; } = default!;
            public byte[] PasswordHash { get; set; } = default!;
            public byte[] PasswordSalt { get; set; } = default!;
            public bool IsActive { get; set; }
        }

        public class PendingSalesActivationUserRow
        {
            public Guid Id { get; set; }
            public string UserName { get; set; } = default!;
            public string Email { get; set; } = default!;
            public string? Name { get; set; }
            public string? Phone { get; set; }
            public int? CompanyId { get; set; }
            public string? CompanyName { get; set; }
            public bool IsActive { get; set; }
            public bool EmailActivated { get; set; }
            public bool IsBlocked { get; set; }
            public bool? SalesActivationStatus { get; set; }
            public DateTime CreatedAt { get; set; }
            public DateTime? LastLoginAt { get; set; }
        }

        public class SalesActivatedUserRow
        {
            public Guid Id { get; set; }
            public string UserName { get; set; } = default!;
            public string Email { get; set; } = default!;
            public string? Name { get; set; }
            public string? Phone { get; set; }
            public int? CompanyId { get; set; }
            public string? CompanyName { get; set; }
            public bool IsActive { get; set; }
            public bool EmailActivated { get; set; }
            public bool IsBlocked { get; set; }
            public bool? SalesActivationStatus { get; set; }
            public DateTime? SalesActivatedAt { get; set; }
            public Guid? SalesActivatedByUserId { get; set; }
            public string? SalesActivatedByUserName { get; set; }
            public string? SalesActivatedByUserEmail { get; set; }
            public DateTime CreatedAt { get; set; }
            public DateTime? LastLoginAt { get; set; }
        }

        public class RefreshTokenRow
        {
            public Guid Id { get; set; }
            public Guid UserId { get; set; }
            public byte[] TokenHash { get; set; } = default!;
            public DateTime CreatedAt { get; set; }
            public DateTime ExpiresAt { get; set; }
            public DateTime? RevokedAt { get; set; }
        }

        public virtual async Task<(UserWithRoleRow? user, List<string> roles)> GetUserWithRolesAsync(
            string userName,
            Guid? applicationId = null)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserName", userName);
            parameters.Add("@ApplicationId", applicationId ?? _applicationId);

            var result = await connection.QueryAsync<UserWithRoleRow>(
                "[security].[Auth_GetUserWithRoles]",
                parameters,
                commandType: CommandType.StoredProcedure);

            UserWithRoleRow? baseUser = null;
            var roles = new List<string>();

            foreach (var row in result)
            {
                if (baseUser == null)
                {
                    baseUser = row;
                }

                if (!string.IsNullOrEmpty(row.RoleName) && !roles.Contains(row.RoleName))
                {
                    roles.Add(row.RoleName);
                }
            }

            return (baseUser, roles);
        }

        public virtual async Task<UserRow?> GetUserByIdAsync(Guid userId)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserId", userId);

            return await connection.QueryFirstOrDefaultAsync<UserRow>(
                "[security].[Auth_GetUserById]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<UserPasswordDataRow?> GetUserPasswordDataAsync(Guid userId)
        {
            using var connection = new SqlConnection(_connectionString);

            return await connection.QueryFirstOrDefaultAsync<UserPasswordDataRow>(
                "[security].[Auth_GetUserPasswordData]",
                new
                {
                    UserId = userId
                },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> UpdatePasswordAsync(Guid userId, byte[] passwordHash, byte[] passwordSalt)
        {
            using var connection = new SqlConnection(_connectionString);

            var updated = await connection.QueryFirstOrDefaultAsync<bool>(
                "[security].[User_UpdatePassword]",
                new
                {
                    UserId = userId,
                    PasswordHash = passwordHash,
                    PasswordSalt = passwordSalt
                },
                commandType: CommandType.StoredProcedure);

            return updated;
        }

        public virtual async Task LogLoginAsync(Guid userId)
        {
            using var connection = new SqlConnection(_connectionString);

            await connection.ExecuteAsync(
                "[security].[Auth_LogLogin]",
                new { UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public virtual async Task SaveRefreshTokenAsync(
            Guid userId,
            byte[] tokenHash,
            DateTime expiresAt,
            Guid? applicationId = null)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserId", userId);
            parameters.Add("@TokenHash", tokenHash, DbType.Binary);
            parameters.Add("@ExpiresAt", expiresAt, DbType.DateTime2);
            parameters.Add("@ApplicationId", applicationId ?? _applicationId);

            await connection.ExecuteAsync(
                "[security].[Auth_SaveRefreshToken]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public virtual async Task<RefreshTokenRow?> GetRefreshTokenAsync(
            byte[] tokenHash,
            Guid? applicationId = null)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@TokenHash", tokenHash, DbType.Binary);
            parameters.Add("@ApplicationId", applicationId ?? _applicationId);

            return await connection.QueryFirstOrDefaultAsync<RefreshTokenRow>(
                "[security].[Auth_GetRefreshToken]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public virtual async Task RevokeRefreshTokenAsync(Guid tokenId, Guid? applicationId = null)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@Id", tokenId);
            parameters.Add("@ApplicationId", applicationId ?? _applicationId);

            await connection.ExecuteAsync(
                "[security].[Auth_RevokeRefreshToken]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IReadOnlyList<dynamic>> GetUserScreensAsync(Guid userId, Guid applicationId)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserId", userId, DbType.Guid);
            parameters.Add("@ApplicationId", applicationId, DbType.Guid);

            var results = await connection.QueryAsync(
                "[security].[Auth_GetUserScreens]",
                parameters,
                commandType: CommandType.StoredProcedure);

            return results.AsList();
        }

        public async Task<UpdateSalesActivationResult?> UpdateSalesActivationAsync(
            string actorUserId,
            string actorEmail,
            string targetUserId,
            bool salesActivationStatus)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@actorUserId", actorUserId, DbType.String);
            parameters.Add("@actorEmail", actorEmail, DbType.String);
            parameters.Add("@targetUserId", targetUserId, DbType.String);
            parameters.Add("@salesActivationStatus", salesActivationStatus, DbType.Boolean);

            return await connection.QueryFirstOrDefaultAsync<UpdateSalesActivationResult>(
                "[security].[User_UpdateSalesActivation]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<UpdateBlockedStatusResult?> UpdateBlockedStatusAsync(
            string actorUserId,
            string actorEmail,
            string targetUserId,
            bool isBlocked)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@actorUserId", actorUserId, DbType.String);
            parameters.Add("@actorEmail", actorEmail, DbType.String);
            parameters.Add("@targetUserId", targetUserId, DbType.String);
            parameters.Add("@isBlocked", isBlocked, DbType.Boolean);

            return await connection.QueryFirstOrDefaultAsync<UpdateBlockedStatusResult>(
                "[security].[User_UpdateBlockedStatus]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<UpdateDeletedStatusResult?> UpdateDeletedStatusAsync(
            string actorUserId,
            string actorEmail,
            string targetUserId,
            bool isDeleted)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@actorUserId", actorUserId, DbType.String);
            parameters.Add("@actorEmail", actorEmail, DbType.String);
            parameters.Add("@targetUserId", targetUserId, DbType.String);
            parameters.Add("@isDeleted", isDeleted, DbType.Boolean);

            return await connection.QueryFirstOrDefaultAsync<UpdateDeletedStatusResult>(
                "[security].[User_UpdateDeletedStatus]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<UpdateUserByActionResult?> UpdateUserByActionAsync(
            string action,
            string actorUserId,
            string actorEmail,
            string targetUserId,
            bool value)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@action", action, DbType.String);
            parameters.Add("@actorUserId", actorUserId, DbType.String);
            parameters.Add("@actorEmail", actorEmail, DbType.String);
            parameters.Add("@targetUserId", targetUserId, DbType.String);
            parameters.Add("@value", value, DbType.Boolean);

            return await connection.QueryFirstOrDefaultAsync<UpdateUserByActionResult>(
                "[security].[User_UpdateByAction]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IReadOnlyList<PendingSalesActivationUserRow>> GetPendingSalesActivationUsersAsync(
            string actorUserId,
            string actorEmail)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@actorUserId", actorUserId, DbType.String);
            parameters.Add("@actorEmail", actorEmail, DbType.String);

            var result = await connection.QueryAsync<PendingSalesActivationUserRow>(
                "[security].[User_GetPendingSalesActivation]",
                parameters,
                commandType: CommandType.StoredProcedure);

            return result.AsList();
        }

        public async Task<IReadOnlyList<SalesActivatedUserRow>> GetSalesActivatedUsersAsync(
            string actorUserId,
            string actorEmail)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@actorUserId", actorUserId, DbType.String);
            parameters.Add("@actorEmail", actorEmail, DbType.String);

            var result = await connection.QueryAsync<SalesActivatedUserRow>(
                "[security].[User_GetSalesActivatedUsers]",
                parameters,
                commandType: CommandType.StoredProcedure);

            return result.AsList();
        }

        public async Task<DeviceRegistrationUpsertResult?> UpsertDeviceRegistrationAsync(
            Guid userId,
            string installationId,
            string pushToken,
            string platform,
            string? appVersion)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@UserId", userId, DbType.Guid);
            parameters.Add("@InstallationId", installationId, DbType.String);
            parameters.Add("@PushToken", pushToken, DbType.String);
            parameters.Add("@Platform", platform, DbType.String);
            parameters.Add("@AppVersion", appVersion, DbType.String);

            return await connection.QueryFirstOrDefaultAsync<DeviceRegistrationUpsertResult>(
                "[security].[DeviceRegistration_Upsert]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<PasswordRecoveryCodeResult?> GeneratePasswordRecoveryCodeAsync(string userEmail)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@userEmail", userEmail, DbType.String);

            return await connection.QueryFirstOrDefaultAsync<PasswordRecoveryCodeResult>(
                "[security].[User_GeneratePasswordRecoveryCode]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<PasswordRecoveryActionResult?> ResetPasswordByRecoveryCodeAsync(
            string userEmail,
            string codigo,
            int newPasswordLength,
            byte[] passwordHash,
            byte[] passwordSalt)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@userEmail", userEmail, DbType.String);
            parameters.Add("@codigo", codigo, DbType.String);
            parameters.Add("@newPasswordLength", newPasswordLength, DbType.Int32);
            parameters.Add("@passwordHash", passwordHash, DbType.Binary);
            parameters.Add("@passwordSalt", passwordSalt, DbType.Binary);

            return await connection.QueryFirstOrDefaultAsync<PasswordRecoveryActionResult>(
                "[security].[User_ResetPasswordByRecoveryCode]",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public sealed class UpdateSalesActivationResult
        {
            public bool IsSuccess { get; set; }
            public string Message { get; set; } = string.Empty;
            public int? ErrorNumber { get; set; }
            public Guid? TargetUserId { get; set; }
            public bool? SalesActivationStatus { get; set; }
            public Guid? SalesActivatedByUserId { get; set; }
            public DateTime? SalesActivatedAt { get; set; }
        }

        public sealed class UpdateBlockedStatusResult
        {
            public bool IsSuccess { get; set; }
            public string Message { get; set; } = string.Empty;
            public int? ErrorNumber { get; set; }
            public Guid? TargetUserId { get; set; }
            public bool? IsBlocked { get; set; }
            public Guid? BlockedByUserId { get; set; }
            public DateTime? BlockedAt { get; set; }
        }

        public sealed class UpdateDeletedStatusResult
        {
            public bool IsSuccess { get; set; }
            public string Message { get; set; } = string.Empty;
            public int? ErrorNumber { get; set; }
            public Guid? TargetUserId { get; set; }
            public bool? IsDeleted { get; set; }
            public Guid? DeletedByUserId { get; set; }
            public DateTime? DeletedAt { get; set; }
        }

        public sealed class UpdateUserByActionResult
        {
            public bool IsSuccess { get; set; }
            public string Message { get; set; } = string.Empty;
            public int? ErrorNumber { get; set; }
            public Guid? TargetUserId { get; set; }
            public bool? SalesActivationStatus { get; set; }
            public Guid? SalesActivatedByUserId { get; set; }
            public DateTime? SalesActivatedAt { get; set; }
            public bool? IsBlocked { get; set; }
            public Guid? BlockedByUserId { get; set; }
            public DateTime? BlockedAt { get; set; }
            public bool? IsDeleted { get; set; }
            public Guid? DeletedByUserId { get; set; }
            public DateTime? DeletedAt { get; set; }
        }

        public sealed class UpdateUrlConfirmationResult
        {
            public bool IsSuccess { get; set; }
            public int Code { get; set; }
            public string Message { get; set; } = string.Empty;
            public int? ErrorNumber { get; set; }
        }

        public sealed class DeviceRegistrationUpsertResult
        {
            public bool Success { get; set; }
            public string Message { get; set; } = string.Empty;
            public string Action { get; set; } = string.Empty;
        }

        public sealed class ActivateEmailResult
        {
            public bool IsSuccess { get; set; }
            public int Code { get; set; }
            public string Message { get; set; } = string.Empty;
            public string? Name { get; set; }
            public int? ErrorNumber { get; set; }
        }

        public sealed class PasswordRecoveryCodeResult
        {
            public int Status { get; set; }
            public string Mensaje { get; set; } = string.Empty;
            public string? Codigo { get; set; }
            public string? Usuario { get; set; }
        }

        public sealed class PasswordRecoveryActionResult
        {
            public int Status { get; set; }
            public string Mensaje { get; set; } = string.Empty;
        }
    }
}
