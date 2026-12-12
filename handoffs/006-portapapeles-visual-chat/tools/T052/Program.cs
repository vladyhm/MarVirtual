using Azure.Core;
using Azure.Identity;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

// Diagnóstico independiente: nunca carga el host API, su configuración, SQL o UserSecrets.
static string Env(string key) => Environment.GetEnvironmentVariable(key)?.Trim() ?? "";
static bool Has(string key) => Env(key).Length != 0;
static int Emit(string result, string? credential = null, int? http = null,
    string? action = null, string? hash = null, string? detail = null)
{
    Console.WriteLine(JsonSerializer.Serialize(new {
        prueba = "T052", fechaUtc = DateTimeOffset.UtcNow.ToString("O"), resultado = result,
        agente = "faro-control-accesos", versionSolicitada = "4",
        fijacion = "x-agent-version-override", credencial = credential,
        http, accion = action, respuestaSha256 = hash, detalle = detail
    }));
    return result == "PASS" ? 0 : 2;
}
static bool Plain(string? value, int limit) => !string.IsNullOrWhiteSpace(value)
    && value.Length <= limit && !value.Any(char.IsControl) && !value.Contains('<') && !value.Contains('>');

try
{
    string? method = null;
    AccessToken token = default;
    bool configured = Has("AZURE_TENANT_ID") && Has("AZURE_CLIENT_ID") &&
        (Has("AZURE_CLIENT_SECRET") || Has("AZURE_CLIENT_CERTIFICATE_PATH") || Has("AZURE_FEDERATED_TOKEN_FILE"));
    var candidates = new List<(string Name, TokenCredential Credential)>();
    var environment = new EnvironmentCredentialOptions();
    environment.Retry.MaxRetries = 0;
    environment.Retry.NetworkTimeout = TimeSpan.FromSeconds(5);
    candidates.Add(("EnvironmentCredential", new EnvironmentCredential(environment)));
    if (Has("AZURE_TENANT_ID") && Has("AZURE_CLIENT_ID") && Has("AZURE_FEDERATED_TOKEN_FILE"))
    {
        var workload = new WorkloadIdentityCredentialOptions();
        workload.Retry.MaxRetries = 0;
        workload.Retry.NetworkTimeout = TimeSpan.FromSeconds(5);
        candidates.Add(("WorkloadIdentityCredential", new WorkloadIdentityCredential(workload)));
    }
    // No CLI, PowerShell, VisualStudio, broker, caché de usuario ni navegador en esta lista.
    var managed = new ManagedIdentityCredentialOptions();
    managed.Retry.MaxRetries = 0;
    managed.Retry.NetworkTimeout = TimeSpan.FromSeconds(2);
    candidates.Add(("ManagedIdentityCredential", new ManagedIdentityCredential(Env("AZURE_CLIENT_ID") is { Length: > 0 } id ? id : null, managed)));
    bool authFailed = false;
    foreach (var candidate in candidates)
    {
        using var deadline = new CancellationTokenSource(TimeSpan.FromSeconds(10));
        try
        {
            token = await candidate.Credential.GetTokenAsync(new TokenRequestContext(["https://ai.azure.com/.default"]), deadline.Token);
            if (!string.IsNullOrWhiteSpace(token.Token)) { method = candidate.Name; break; }
        }
        catch (CredentialUnavailableException) { }
        catch (AuthenticationFailedException) { authFailed = true; }
        catch (OperationCanceledException) { }
        catch { authFailed = true; }
    }
    if (method is null)
        return Emit(configured || authFailed ? "IDENTITY_UNUSABLE" : "IDENTITY_UNAVAILABLE",
            detail: "No se obtuvo token de aplicación para https://ai.azure.com; revisar configuración workload/Entra. Sin llamada al agente.");

    // Solo se admite un token app-only, nunca una sesión delegada de usuario.
    try
    {
        var part = token.Token.Split('.')[1].Replace('-', '+').Replace('_', '/');
        part = part.PadRight((part.Length + 3) / 4 * 4, '=');
        using var claims = JsonDocument.Parse(Convert.FromBase64String(part));
        if (claims.RootElement.TryGetProperty("scp", out _) ||
            (!claims.RootElement.TryGetProperty("appid", out _) && !claims.RootElement.TryGetProperty("azp", out _)))
            return Emit("IDENTITY_UNUSABLE", method, detail: "La credencial no acredita token app-only.");
    }
    catch { return Emit("IDENTITY_UNUSABLE", method, detail: "Token de aplicación no verificable localmente."); }

    string endpoint = args.FirstOrDefault() ?? "";
    if (string.IsNullOrWhiteSpace(endpoint))
        endpoint = new[] { "T052_ENDPOINT", "FaroChat__Foundry__AgentEndpoint", "FOUNDRY_PROJECT_ENDPOINT", "AZURE_AI_PROJECT_ENDPOINT", "PROJECT_ENDPOINT" }
            .Select(Env).FirstOrDefault(x => x.Length != 0) ?? "";
    if (endpoint.Length == 0)
        return Emit("ENDPOINT_REQUIRED", method, detail: "Token app-only disponible. Proporcionar URL no secreta del project endpoint o Responses del agente.");
    if (!Uri.TryCreate(endpoint.Trim().TrimEnd('/'), UriKind.Absolute, out var uri) || uri.Scheme != "https" ||
        !uri.Host.EndsWith(".services.ai.azure.com", StringComparison.OrdinalIgnoreCase) ||
        uri.Port != 443 || uri.UserInfo.Length != 0 || uri.Query.Length != 0 || uri.Fragment.Length != 0)
        return Emit("ENDPOINT_INVALID", method, detail: "Se requiere endpoint HTTPS de Foundry sin query ni credenciales.");
    var path = uri.AbsolutePath.TrimEnd('/');
    if (Regex.IsMatch(path, @"^/api/projects/[A-Za-z0-9._~-]+$"))
        path += "/agents/faro-control-accesos/endpoint/protocols/openai/responses";
    if (!Regex.IsMatch(path, @"^/api/projects/[A-Za-z0-9._~-]+/agents/faro-control-accesos/endpoint/protocols/openai/responses$"))
        return Emit("ENDPOINT_INVALID", method, detail: "La ruta no corresponde al agente faro-control-accesos.");
    using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { Timeout = TimeSpan.FromSeconds(60) };
    using var request = new HttpRequestMessage(HttpMethod.Post, $"https://{uri.Host}{path}?api-version=v1");
    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);
    request.Headers.Add("x-agent-version-override", "4");
    request.Content = new StringContent(JsonSerializer.Serialize(new {
        input = "¿Qué roles tiene el usasario qa-t052@example.invalid?",
        store = false, stream = false, tool_choice = "none"
    }), Encoding.UTF8, "application/json");
    // Exactamente una petición Responses; sin reintentos ni retorno al modelo.
    using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);
    int status = (int)response.StatusCode;
    if (status == 403) return Emit("PERMISSION_DENIED", method, status,
        detail: "Verificar Foundry Agent Consumer en scope de faro-control-accesos: Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action.");
    if (status == 401) return Emit("AUTHENTICATION_REJECTED", method, status,
        detail: "Verificar audiencia https://ai.azure.com, tenant y esquema AzureRbac/Entra del endpoint.");
    if (!response.IsSuccessStatusCode) return Emit("REQUEST_FAILED", method, status,
        detail: "Revisar endpoint, versión/protocolo habilitado o disponibilidad. Sin otra llamada.");
    var bytes = await response.Content.ReadAsByteArrayAsync();
    if (bytes.Length > 1024 * 1024) return Emit("INVALID_RESPONSE", method, status, detail: "Respuesta excede límite de diagnóstico.");
    try
    {
        using var doc = JsonDocument.Parse(bytes);
        var root = doc.RootElement;
        if (root.TryGetProperty("status", out var state) && state.GetString() != "completed")
            return Emit("INVALID_RESPONSE", method, status, detail: "Responses no terminó en completed.");
        var parts = new List<string>();
        if (root.TryGetProperty("output", out var output))
            foreach (var item in output.EnumerateArray())
            {
                var type = item.GetProperty("type").GetString();
                if (type != "message" && type != "reasoning")
                    return Emit("INVALID_RESPONSE", method, status, detail: "Salida contiene operación adicional no permitida en el preflight.");
                if (type == "message" && item.TryGetProperty("content", out var content))
                    foreach (var p in content.EnumerateArray())
                        if (p.TryGetProperty("type", out var t) && t.GetString() == "output_text") parts.Add(p.GetProperty("text").GetString()!);
            }
        if (parts.Count == 0 && root.TryGetProperty("output_text", out var text)) parts.Add(text.GetString()!);
        using var contract = JsonDocument.Parse(string.Concat(parts));
        var c = contract.RootElement;
        string? action = c.GetProperty("accion").GetString();
        var reform = c.GetProperty("consultaReformulada");
        string? reformulated = reform.ValueKind == JsonValueKind.Null ? null : reform.GetString();
        string? message = c.GetProperty("mensajeAlUsuario").GetString();
        if (action is not ("reintentar" or "aclarar" or "fuera_de_alcance") || !Plain(message, 2000) ||
            (action == "reintentar" && !Plain(reformulated, 2000)) ||
            (reformulated is not null && !Plain(reformulated, 2000)))
            return Emit("INVALID_RESPONSE", method, status, detail: "JSON no satisface accion/consultaReformulada/mensajeAlUsuario.");
        return Emit("PASS", method, status, action, Convert.ToHexString(SHA256.HashData(bytes)), "JSON válido; una invocación Responses v4 solicitada; cero consultas SQL del diagnóstico.");
    }
    catch { return Emit("INVALID_RESPONSE", method, status, detail: "No se pudo validar JSON del agente. Contenido omitido."); }
}
catch (OperationCanceledException) { return Emit("TIMEOUT", detail: "Plazo agotado; sin reintento."); }
catch { return Emit("PREFLIGHT_ERROR", detail: "Error controlado de diagnóstico. No se imprimen detalles sensibles."); }
