using Azure;
using Azure.Core;
using System.Net;
using System.Text;
using System.Text.Json;
using Mantarraya.Auth.Api.Models.RagMarVirtual;
using Mantarraya.Auth.Api.Services;
using Microsoft.Extensions.Options;

internal static class RagMarVirtualFoundryTests
{
    public static IEnumerable<(string Name, Action Test)> All =>
    [
        ("SPEC005 Q020 Responses Entra pins agent v4 without model key", () => Valid("reintentar", "Qué roles tiene qa@example.test", "Voy a revisar los roles.")),
        ("SPEC006 Q020 clarification preserves agent text", () => Valid("aclarar", null, "¿Qué usuario quieres consultar?")),
        ("SPEC006 Q020 out of scope preserves agent text", () => Valid("fuera_de_alcance", null, "Puedo ayudarte con consultas de accesos.")),
        ("SPEC006 Q020 rejects unknown action", () => Invalid(new { accion="ejecutar_sql", consultaReformulada="Dame usuarios", mensajeAlUsuario="Revisaré." })),
        ("SPEC006 Q020 rejects empty retry", () => Invalid(new { accion="reintentar", consultaReformulada="", mensajeAlUsuario="Revisaré." })),
        ("SPEC006 Q020 rejects missing message", () => Invalid(new { accion="aclarar", consultaReformulada=(string?)null })),
        ("SPEC006 Q020 rejects markup message", () => Invalid(new { accion="aclarar", consultaReformulada=(string?)null, mensajeAlUsuario="<script>x</script>" })),
        ("SPEC006 Q020 rejects oversized message", () => Invalid(new { accion="aclarar", consultaReformulada=(string?)null, mensajeAlUsuario=new string('a',2001) })),
        ("SPEC006 Q020 rejects direct-model old schema", () => Invalid(new { intent="query",relationCode="ROLE_USER",directionCode="RIGHT_TO_LEFT" })),
        ("SPEC006 Q020 rejects duplicate contract property", () => Rejects("{\"accion\":\"aclarar\",\"accion\":\"reintentar\",\"consultaReformulada\":null,\"mensajeAlUsuario\":\"Pregunta\"}")),
        ("SPEC005 Q020 rate limit controlled with one call", () => Failure((HttpStatusCode)429, "FOUNDRY_RATE_LIMITED")),
        ("SPEC006 Q020 forbidden controlled with one call", () => Failure(HttpStatusCode.Forbidden, "FOUNDRY_REQUEST_REJECTED")),
        ("SPEC006 Q020 server failure controlled with one call", () => Failure(HttpStatusCode.ServiceUnavailable, "FOUNDRY_UNAVAILABLE"))
    ];
    internal static TokenCredential Credential() => new FakeCredential();
    private static FoundryRagChatIntentClassifier Create(HttpClient client) => new(client, Options.Create(new RagChatFoundryOptions { ApiKey="must-not-be-sent", Endpoint="https://old-model.invalid", Model="faro-chat" }), Credential());
    private static void Valid(string action, string? reformulated, string message)
    {
        var handler = new Handler(HttpStatusCode.OK, JsonSerializer.Serialize(new { output_text=JsonSerializer.Serialize(new { accion=action, consultaReformulada=reformulated, mensajeAlUsuario=message }) }));
        using var client = new HttpClient(handler);
        var result = Create(client).ClassifyAsync("consulta sintética", CancellationToken.None).GetAwaiter().GetResult();
        if (result != new RagChatAgentResponse(action,reformulated,message)) throw new Exception("Agent text changed.");
        if (handler.Calls != 1 || handler.Version != "4" || handler.ApiKey || handler.Authorization != "Bearer synthetic-app-token" ||
            handler.Uri != "https://marvi-mno3bsdf-eastus2.services.ai.azure.com/api/projects/marvi-mno3bsdf-eastus2-project/agents/faro-control-accesos/endpoint/protocols/openai/responses?api-version=v1") throw new Exception("Wrong provider request.");
        using var body = JsonDocument.Parse(handler.Body!);
        if (body.RootElement.GetProperty("input").GetString() != "consulta sintética" || body.RootElement.GetProperty("store").GetBoolean() || body.RootElement.GetProperty("tool_choice").GetString() != "none" || body.RootElement.TryGetProperty("model",out _) || body.RootElement.TryGetProperty("previous_response_id",out _)) throw new Exception("Input not minimal.");
    }
    private static void Invalid(object body) => Rejects(JsonSerializer.Serialize(body));
    private static void Rejects(string text)
    {
        var handler = new Handler(HttpStatusCode.OK,JsonSerializer.Serialize(new { output_text=text }));
        using var client = new HttpClient(handler);
        try { Create(client).ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult(); throw new Exception("Invalid contract accepted."); }
        catch(JsonException) { if(handler.Calls != 1) throw new Exception("Unexpected retry."); }
    }
    private static void Failure(HttpStatusCode status, string code)
    {
        var handler = new Handler(status,"{}"); using var client = new HttpClient(handler);
        try { Create(client).ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult(); throw new Exception("Failure accepted."); }
        catch(RagChatProviderException e) when(e.Code==code && e.StatusCode==(int)status) { if(handler.Calls!=1) throw new Exception("Unexpected retry."); }
    }
    private sealed class FakeCredential : TokenCredential
    {
        public override AccessToken GetToken(TokenRequestContext context,CancellationToken ct)
        { if(context.Scopes is not ["https://ai.azure.com/.default"]) throw new Exception("Wrong scope."); return new("synthetic-app-token",DateTimeOffset.UtcNow.AddMinutes(5)); }
        public override ValueTask<AccessToken> GetTokenAsync(TokenRequestContext context,CancellationToken ct) => new(GetToken(context,ct));
    }
    private sealed class Handler(HttpStatusCode status,string response) : HttpMessageHandler
    {
        public int Calls; public string? Version,Authorization,Uri,Body; public bool ApiKey;
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request,CancellationToken ct)
        { Calls++; Version=request.Headers.GetValues("x-agent-version-override").Single(); Authorization=request.Headers.Authorization?.ToString(); ApiKey=request.Headers.Contains("api-key"); Uri=request.RequestUri?.AbsoluteUri; Body=await request.Content!.ReadAsStringAsync(ct); return new(status){Content=new StringContent(response,Encoding.UTF8,"application/json")}; }
    }
}
