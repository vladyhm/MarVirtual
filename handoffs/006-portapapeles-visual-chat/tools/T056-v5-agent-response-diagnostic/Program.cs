using Azure.Core;
using Azure.Identity;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

const string App = "REVANNCHA";
const string User = "qa.t056.absent@example.test";
const string Question = "Qué roles tiene el usasario qa.t056.absent@example.test en REVANNCHA?";
const string Fallback = "No encontré registros activos que coincidan con esa consulta.";
const string Endpoint = "https://marvi-mno3bsdf-eastus2.services.ai.azure.com/api/projects/marvi-mno3bsdf-eastus2-project/agents/faro-control-accesos/endpoint/protocols/openai/responses?api-version=v1";

static int Emit(string result, int? http=null, string? action=null, bool? generic=null,
    bool? natural=null, bool? filter=null, bool? identifier=null, string? hash=null)
{
    Console.WriteLine(JsonSerializer.Serialize(new {
        prueba="T056_V5_DIRECT_AGENT_DIAGNOSTIC", fechaUtc=DateTimeOffset.UtcNow.ToString("O"),
        resultado=result, agente="faro-control-accesos", versionSolicitada="5",
        fijacion="x-agent-version-override", credencial="EnvironmentCredential", http,
        accion=action, mensajeGenerico=generic, fraseSeguraDeclarativa=natural,
        preservaFiltro=filter, preservaIdentificador=identifier, respuestaSha256=hash
    }));
    return result == "COMPLETED" ? 0 : 2;
}
static bool Plain(string? s) => !string.IsNullOrWhiteSpace(s) && s.Length <= 300 && !s.Any(char.IsControl);
static bool SafeDeclarative(string? s)
{
    if (!Plain(s)) return false;
    return Regex.IsMatch(s!.Trim(), @"^No\b[^\r\n]{1,250}$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)
        && !Regex.IsMatch(s, @"https?://|www\.\s*|\b\d+\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)
        && Regex.Matches(s, @"(?<![\w.+-])[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}(?![\w-])", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)
            .All(m => Question.Contains(m.Value, StringComparison.OrdinalIgnoreCase));
}
static (string Action, string? Reformulated, string Message) Parse(JsonElement root)
{
    if (!root.TryGetProperty("status", out var status) || status.ValueKind != JsonValueKind.String || status.GetString() != "completed")
        throw new JsonException();
    var texts = new List<string>();
    if (!root.TryGetProperty("output", out var output) || output.ValueKind != JsonValueKind.Array) throw new JsonException();
    foreach (var item in output.EnumerateArray())
    {
        if (!item.TryGetProperty("type", out var t) || t.ValueKind != JsonValueKind.String || t.GetString() is not ("message" or "reasoning")) throw new JsonException();
        if (t.GetString() != "message" || !item.TryGetProperty("content", out var content) || content.ValueKind != JsonValueKind.Array) continue;
        foreach (var part in content.EnumerateArray())
            if (part.TryGetProperty("type", out var pt) && pt.ValueKind == JsonValueKind.String && pt.GetString() == "output_text")
            {
                if (!part.TryGetProperty("text", out var tx) || tx.ValueKind != JsonValueKind.String) throw new JsonException();
                texts.Add(tx.GetString()!);
            }
    }
    if (texts.Count == 0 && root.TryGetProperty("output_text", out var direct) && direct.ValueKind == JsonValueKind.String) texts.Add(direct.GetString()!);
    if (texts.Count == 0) throw new JsonException();
    using var contract = JsonDocument.Parse(string.Concat(texts));
    var value = contract.RootElement;
    if (value.ValueKind != JsonValueKind.Object ||
        value.EnumerateObject().Select(x => x.Name).Distinct(StringComparer.Ordinal).Count() != value.EnumerateObject().Count() ||
        !value.TryGetProperty("accion", out var action) || action.ValueKind != JsonValueKind.String ||
        !value.TryGetProperty("consultaReformulada", out var reform) || reform.ValueKind is not (JsonValueKind.Null or JsonValueKind.String) ||
        !value.TryGetProperty("mensajeAlUsuario", out var message) || message.ValueKind != JsonValueKind.String) throw new JsonException();
    var a = action.GetString()!; var r = reform.ValueKind == JsonValueKind.Null ? null : reform.GetString(); var m = message.GetString()!;
    if (a is not ("reintentar" or "aclarar" or "fuera_de_alcance") || !Plain(m) || (r is not null && (string.IsNullOrWhiteSpace(r) || r.Length > 2000 || r.Any(char.IsControl)))) throw new JsonException();
    return (a,r,m);
}

try
{
    var env = new EnvironmentCredentialOptions(); env.Retry.MaxRetries=0; env.Retry.NetworkTimeout=TimeSpan.FromSeconds(5);
    using var deadline = new CancellationTokenSource(TimeSpan.FromSeconds(15));
    AccessToken token;
    try { token = await new EnvironmentCredential(env).GetTokenAsync(new TokenRequestContext(["https://ai.azure.com/.default"]), deadline.Token); }
    catch { return Emit("IDENTITY_UNAVAILABLE"); }
    using (var claimDoc = JsonDocument.Parse(Convert.FromBase64String(token.Token.Split('.')[1].Replace('-','+').Replace('_','/').PadRight((token.Token.Split('.')[1].Length+3)/4*4,'='))))
    {
        var claims=claimDoc.RootElement;
        if (claims.TryGetProperty("scp", out _) || (!claims.TryGetProperty("appid", out _) && !claims.TryGetProperty("azp", out _))) return Emit("IDENTITY_NOT_APP_ONLY");
    }
    using var client=new HttpClient(new HttpClientHandler { AllowAutoRedirect=false }) { Timeout=TimeSpan.FromSeconds(60) };
    using var request=new HttpRequestMessage(HttpMethod.Post,Endpoint);
    request.Headers.Authorization=new AuthenticationHeaderValue("Bearer",token.Token);
    request.Headers.Add("x-agent-version-override","5");
    request.Content=new StringContent(JsonSerializer.Serialize(new { input=Question, store=false, stream=false, tool_choice="none" }),Encoding.UTF8,"application/json");
    using var response=await client.SendAsync(request,HttpCompletionOption.ResponseHeadersRead);
    var status=(int)response.StatusCode;
    if (!response.IsSuccessStatusCode) return Emit("HTTP_REJECTED",status);
    var bytes=await response.Content.ReadAsByteArrayAsync();
    var hash=Convert.ToHexString(SHA256.HashData(bytes));
    try
    {
        using var doc=JsonDocument.Parse(bytes); var parsed=Parse(doc.RootElement);
        var generic=string.Equals(parsed.Message,Fallback,StringComparison.Ordinal);
        var natural=SafeDeclarative(parsed.Message);
        var filter=parsed.Reformulated?.Contains(App,StringComparison.OrdinalIgnoreCase)==true;
        var identifier=parsed.Reformulated?.Contains(User,StringComparison.OrdinalIgnoreCase)==true;
        return Emit("COMPLETED",status,parsed.Action,generic,natural,filter,identifier,hash);
    }
    catch { return Emit("INVALID_RESPONSE",status,hash:hash); }
}
catch (OperationCanceledException) { return Emit("TIMEOUT"); }
catch { return Emit("CONTROLLED_ERROR"); }

