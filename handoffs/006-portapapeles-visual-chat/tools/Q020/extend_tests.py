from pathlib import Path
p=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/RagMarVirtualFoundryTests.cs')
s=p.read_text(encoding='utf-8-sig')
anchor='        ("SPEC005 Q020 Responses Entra pins agent v4 without model key"'
idx=s.index(anchor)
new='''        ("SPEC006 Q020 malformed outer response shapes fail closed", InvalidShapes),
        ("SPEC006 Q020 invocation counter is present only in Development", DevelopmentCounter),
        ("SPEC006 Q020 identity unavailable makes zero provider calls", IdentityFailure),
'''
s=s[:idx]+new+s[idx:]
anchor='    internal static TokenCredential Credential()'
idx=s.index(anchor)
new='''    private static void InvalidShapes()
    {
        foreach(var body in new[] { "null", "[]", "{\\"status\\":{}}", "{\\"output\\":[{\\"type\\":\\"message\\",\\"content\\":{}}]}", "{\\"output\\":[{\\"type\\":\\"function_call\\"}]}" })
        {
            var handler=new Handler(HttpStatusCode.OK,body); using var client=new HttpClient(handler);
            try { Create(client).ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult(); throw new Exception("Malformed shape accepted."); }
            catch(JsonException) { if(handler.Calls!=1) throw new Exception("Unexpected retry."); }
        }
    }
    private static void DevelopmentCounter()
    {
        foreach(var environment in new[]{"Development","Production"})
        {
            var context=new Microsoft.AspNetCore.Http.DefaultHttpContext();
            var accessor=new Microsoft.AspNetCore.Http.HttpContextAccessor{HttpContext=context};
            var handler=new Handler(HttpStatusCode.OK,JsonSerializer.Serialize(new{output_text=JsonSerializer.Serialize(new{accion="aclarar",consultaReformulada=(string?)null,mensajeAlUsuario="¿Qué usuario?"})}));
            using var client=new HttpClient(handler);
            var provider=new FoundryRagChatIntentClassifier(client,Options.Create(new RagChatFoundryOptions()),Credential(),accessor,new TestEnvironment{EnvironmentName=environment});
            provider.ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult();
            if(environment=="Development" ? context.Response.Headers["X-Faro-Agent-Calls"]!="1" : context.Response.Headers.ContainsKey("X-Faro-Agent-Calls")) throw new Exception("Wrong diagnostic exposure.");
        }
    }
    private static void IdentityFailure()
    {
        var handler=new Handler(HttpStatusCode.OK,"{}"); using var client=new HttpClient(handler);
        var provider=new FoundryRagChatIntentClassifier(client,Options.Create(new RagChatFoundryOptions()),new UnavailableCredential());
        try { provider.ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult(); throw new Exception("Missing identity accepted."); }
        catch(RagChatProviderException e) when(e.Code=="FOUNDRY_IDENTITY_UNAVAILABLE") { if(handler.Calls!=0) throw new Exception("Provider invoked without identity."); }
    }
    private sealed class UnavailableCredential : TokenCredential
    {
        public override AccessToken GetToken(TokenRequestContext context,CancellationToken ct)=>throw new Azure.Identity.CredentialUnavailableException("synthetic");
        public override ValueTask<AccessToken> GetTokenAsync(TokenRequestContext context,CancellationToken ct)=>throw new Azure.Identity.CredentialUnavailableException("synthetic");
    }
    private sealed class TestEnvironment : Microsoft.Extensions.Hosting.IHostEnvironment
    {
        public string EnvironmentName {get;set;}=""; public string ApplicationName {get;set;}="T054"; public string ContentRootPath {get;set;}="";
        public Microsoft.Extensions.FileProviders.IFileProvider ContentRootFileProvider {get;set;}=new Microsoft.Extensions.FileProviders.NullFileProvider();
    }
'''
s=s[:idx]+new+s[idx:]
p.write_text(s,encoding='utf-8')
p=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs');s=p.read_text(encoding='utf-8-sig')
idx=s.index('            foreach (var relation in new[]')
new='''            await Case("SPEC006 Q020 reformulation outside catalog displays agent message once", async () =>
            {
                const string message="¿Puedes indicar la entidad que quieres consultar?";
                model.Response=new("reintentar","Pregunta todavía no catalogable",message);
                var calls=model.Calls;
                try { var result=await Ask(ctrl,"Ayúdame a interpretar este pedido"); Check(result.Answer==message && result.ClarificationRequired && model.Calls==calls+1,"No-match agent text/call count changed."); }
                finally { model.Response=null; }
            });
            await Case("SPEC006 Q020 reformulation cannot remove original email or application", async () =>
            {
                foreach(var reformulation in new[]{"Dame las compañías", "Qué roles tiene otra.qa@example.test en REVANNCHA", "Qué roles tiene vladyhm.rev@example.test en HINEBA"})
                {
                    const string message="¿Puedes precisar el usuario y la aplicación?";
                    model.Response=new("reintentar",reformulation,message);
                    var calls=model.Calls;
                    try { var result=await Ask(ctrl,"Interpreta la relación para vladyhm.rev@example.test en REVANNCHA"); Check(result.Answer==message && result.ClarificationRequired && model.Calls==calls+1,"Agent altered explicit filters."); }
                    finally { model.Response=null; }
                }
            });
            await Case("SPEC006 Q020 invalid action is controlled and never retried", async () =>
            {
                model.Response=new("sql",null,"No ejecutar"); var calls=model.Calls;
                try { var result=await ctrl.Chat(new("Interpreta este pedido no catalogable",null),CancellationToken.None); Check(result is ObjectResult{StatusCode:502} && model.Calls==calls+1,"Invalid agent action did not fail closed."); }
                finally { model.Response=null; }
            });
            await Case("SPEC006 Q020 authorization is rechecked after agent proposal", async () =>
            {
                model.Response=new("reintentar","Qué roles tiene vladyhm.rev@example.test en REVANNCHA","Revisaré la consulta.");
                model.OnClassify=()=>Exec(db,$"UPDATE security.ApplicationUsers SET IsActive=0 WHERE UserId='{admin}' AND ApplicationId='{app}'").GetAwaiter().GetResult();
                var calls=model.Calls;
                try { var result=await ctrl.Chat(new("Interpreta la relación para vladyhm.rev@example.test en REVANNCHA",null),CancellationToken.None); Check(result is ObjectResult{StatusCode:403} && model.Calls==calls+1,"Revoked operator reached the proposed query."); }
                finally { model.Response=null; model.OnClassify=null; await Exec(db,$"UPDATE security.ApplicationUsers SET IsActive=1 WHERE UserId='{admin}' AND ApplicationId='{app}'"); }
            });
'''
s=s[:idx]+new+s[idx:]
s=s.replace('        public RagChatAgentResponse? Response { get; set; }','        public Action? OnClassify { get; set; }\n        public RagChatAgentResponse? Response { get; set; }')
s=s.replace('            Calls++;\n            LastQuestion = question;', '            Calls++;\n            OnClassify?.Invoke();\n            LastQuestion = question;')
p.write_text(s,encoding='utf-8')
