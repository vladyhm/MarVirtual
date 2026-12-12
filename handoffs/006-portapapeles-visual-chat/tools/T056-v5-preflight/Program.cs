using Azure.Core;
using Azure.Identity;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

static string Env(string key) => Environment.GetEnvironmentVariable(key)?.Trim() ?? "";
static bool Has(string key) => Env(key).Length != 0;
static int Emit(string result, string? credential = null, int? http = null,
    string? action = null, bool? userPreserved = null, bool? appPreserved = null,
    string? responseHash = null, string? reason = null)
{
    Console.WriteLine(JsonSerializer.Serialize(new {
        prueba = "T056_V5_ENDPOINT_PREFLIGHT", fechaUtc = DateTimeOffset.UtcNow.ToString("O"),
        resultado = result, agente = "faro-control-accesos", versionSolicitada = "5",
        fijacion = "x-agent-version-override", credencial = credential, http,
        accion = action, identificadorSinteticoPreservado = userPreserved,
        filtroAplicacionPreservado = appPreserved, respuestaSha256 = responseHash,
        motivo = reason
    }));
    return result == "PASS" ? 0 : 2;
}
static bool Plain(string? value, int limit) => !string.IsNullOrWhiteSpace(value)
    && value.Length <= limit && !value.Any(char.IsControl) && !value.Contains('<') && !value.Contains('>');
static (string Action, string? Reformulated, string Message) ReadAgentContract(JsonElement root)
{
    if (root.TryGetProperty("status", out var state) &&
        (state.ValueKind != JsonValueKind.String || state.GetString() != "completed"))
        throw new JsonException("Responses is incomplete.");
    var texts = new List<string>();
    if (root.TryGetProperty("output", out var output) && output.ValueKind == JsonValueKind.Array)
    {
        foreach (var item in output.EnumerateArray())
        {
            if (!item.TryGetProperty("type", out var type) || type.ValueKind != JsonValueKind.String ||
                type.GetString() is not ("message" or "reasoning"))
                throw new JsonException("Responses contains a non-permitted output type.");
            if (type.GetString() == "message" && item.TryGetProperty("content", out var content))
            {
                if (content.ValueKind != JsonValueKind.Array) throw new JsonException("Message content is invalid.");
                foreach (var part in content.EnumerateArray())
                {
                    if (!part.TryGetProperty("type", out var partType)) continue;
                    if (partType.ValueKind != JsonValueKind.String) throw new JsonException("Message part type is invalid.");
                    if (partType.GetString() == "output_text")
                    {
                        if (!part.TryGetProperty("text", out var partText) || partText.ValueKind != JsonValueKind.String)
                            throw new JsonException("output_text has no valid text.");
                        texts.Add(partText.GetString()!);
                    }
                }
            }
        }
    }
    if (texts.Count == 0 && root.TryGetProperty("output_text", out var direct) && direct.ValueKind == JsonValueKind.String)
        texts.Add(direct.GetString()!);
    if (texts.Count == 0) throw new JsonException("Responses omitted message text.");
    using var contract = JsonDocument.Parse(string.Concat(texts));
    var value = contract.RootElement;
    if (value.ValueKind != JsonValueKind.Object) throw new JsonException("Expected an agent JSON object.");
    var properties = value.EnumerateObject().ToArray();
    if (properties.Select(x => x.Name).Distinct(StringComparer.Ordinal).Count() != properties.Length ||
        !value.TryGetProperty("accion", out var action) || action.ValueKind != JsonValueKind.String ||
        !value.TryGetProperty("consultaReformulada", out var reform) || reform.ValueKind is not (JsonValueKind.Null or JsonValueKind.String) ||
        !value.TryGetProperty("mensajeAlUsuario", out var message) || message.ValueKind != JsonValueKind.String)
        throw new JsonException("Agent JSON contract is incomplete or duplicated.");
    var actionValue = action.GetString()!;
    var reformValue = reform.ValueKind == JsonValueKind.Null ? null : reform.GetString();
    var messageValue = message.GetString()!;
    if (actionValue is not ("reintentar" or "aclarar" or "fuera_de_alcance") || !Plain(messageValue, 2000) ||
        (actionValue == "reintentar" && !Plain(reformValue, 2000)) ||
        (reformValue is not null && !Plain(reformValue, 2000)))
        throw new JsonException("Agent JSON contract is invalid.");
    return (actionValue, reformValue, messageValue);
}

try
{
    if (args.Length == 1 && args[0] == "--self-test")
    {
        const string sample = """{"status":"completed","output":[{"type":"reasoning","summary":[]},{"type":"message","content":[{"type":"output_text","text":"{\"accion\":\"reintentar\",\"consultaReformulada\":\"Qué roles tiene qa.chat68.carlos@example.test en REVANNCHA?\",\"mensajeAlUsuario\":\"Revisaré el catálogo.\"}"}]}]}""";
        using var responseDoc = JsonDocument.Parse(sample);
        var parsed = ReadAgentContract(responseDoc.RootElement);
        bool reasoningIgnored = responseDoc.RootElement.GetProperty("output")[0].GetProperty("type").GetString() == "reasoning";
        bool literalsPreserved = parsed.Reformulated?.Contains("qa.chat68.carlos@example.test", StringComparison.OrdinalIgnoreCase) == true &&
            parsed.Reformulated.Contains("REVANNCHA", StringComparison.OrdinalIgnoreCase);
        bool toolRejected = false;
        try
        {
            using var toolDoc = JsonDocument.Parse("""{"status":"completed","output":[{"type":"function_call"}],"output_text":"{}"}""");
            _ = ReadAgentContract(toolDoc.RootElement);
        }
        catch (JsonException) { toolRejected = true; }
        bool pass = parsed.Action == "reintentar" && reasoningIgnored && literalsPreserved && toolRejected;
        Console.WriteLine(JsonSerializer.Serialize(new { prueba = "T056_V5_PARSER_SELF_TEST", resultado = pass ? "PASS" : "FAIL", reasoningIgnorado = reasoningIgnored, tipoHerramientaRechazado = toolRejected, filtrosLiteralesPreservados = literalsPreserved }));
        return pass ? 0 : 2;
    }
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
            reason: "No se obtuvo token de aplicación; no hubo llamada a Foundry.");
    try
    {
        var part = token.Token.Split('.')[1].Replace('-', '+').Replace('_', '/');
        part = part.PadRight((part.Length + 3) / 4 * 4, '=');
        using var claims = JsonDocument.Parse(Convert.FromBase64String(part));
        if (claims.RootElement.TryGetProperty("scp", out _) ||
            (!claims.RootElement.TryGetProperty("appid", out _) && !claims.RootElement.TryGetProperty("azp", out _)))
            return Emit("IDENTITY_UNUSABLE", method, reason: "La credencial no acredita token app-only.");
    }
    catch { return Emit("IDENTITY_UNUSABLE", method, reason: "Token app-only no verificable localmente."); }

    const string endpoint = "https://marvi-mno3bsdf-eastus2.services.ai.azure.com/api/projects/marvi-mno3bsdf-eastus2-project/agents/faro-control-accesos/endpoint/protocols/openai/responses";
    const string email = "qa.chat68.carlos@example.test";
    const string application = "REVANNCHA";
    const string question = "Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?";
    using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { Timeout = TimeSpan.FromSeconds(60) };
    using var request = new HttpRequestMessage(HttpMethod.Post, endpoint + "?api-version=v1");
    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);
    request.Headers.Add("x-agent-version-override", "5");
    request.Content = new StringContent(JsonSerializer.Serialize(new {
        input = question, store = false, stream = false, tool_choice = "none"
    }), Encoding.UTF8, "application/json");
    using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);
    var status = (int)response.StatusCode;
    if (!response.IsSuccessStatusCode)
        return Emit(status == 403 ? "PERMISSION_DENIED" : status == 401 ? "AUTHENTICATION_REJECTED" : "REQUEST_FAILED",
            method, status, reason: "Una solicitud Responses v5 fue rechazada; sin reintento ni segunda llamada.");
    var bytes = await response.Content.ReadAsByteArrayAsync();
    if (bytes.Length > 1024 * 1024) return Emit("INVALID_RESPONSE", method, status, reason: "Respuesta excede el límite.");
    var hash = Convert.ToHexString(SHA256.HashData(bytes));
    try
    {
        using var doc = JsonDocument.Parse(bytes);
        var root = doc.RootElement;
        var parsedAgent = ReadAgentContract(root);
        var action = parsedAgent.Action;
        var reformulated = parsedAgent.Reformulated;
        var userPreserved = reformulated?.Contains(email, StringComparison.OrdinalIgnoreCase) == true;
        var appPreserved = reformulated?.Contains(application, StringComparison.OrdinalIgnoreCase) == true;
        var pass = action == "reintentar" && userPreserved && appPreserved;
        return Emit(pass ? "PASS" : "FAIL_EXPECTED_RETRY_OR_LITERAL_FILTERS", method, status,
            action, userPreserved, appPreserved, hash,
            pass ? "Una llamada directa al endpoint v5; JSON válido; correo y aplicación explícitos preservados. Sin SQL." : "JSON válido pero la acción o los filtros literales no cumplen el smoke; respuesta sin texto registrada.");
    }
    catch { return Emit("INVALID_RESPONSE", method, status, responseHash: hash, reason: "No se pudo validar el JSON; contenido omitido."); }
}
catch (OperationCanceledException) { return Emit("TIMEOUT", reason: "Plazo agotado; no se reintentó."); }
catch { return Emit("PREFLIGHT_ERROR", reason: "Error controlado; detalle y secretos omitidos."); }
