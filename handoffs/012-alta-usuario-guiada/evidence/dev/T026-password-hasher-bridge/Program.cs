using System.Security.Cryptography;
using Mantarraya.Auth.Api.Services;

var password = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)) + "A1!";
var (hash, salt) = new PasswordHasher().HashPassword(password);
Console.Write(Convert.ToHexString(hash) + "|" + Convert.ToHexString(salt));
CryptographicOperations.ZeroMemory(hash);
CryptographicOperations.ZeroMemory(salt);
password = string.Empty;
