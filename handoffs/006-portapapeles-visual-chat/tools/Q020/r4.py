from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev'); staged=Path(__file__).parent
shutil.copyfile(staged/'FoundryRagChatIntentClassifier.cs',root/'Mantarraya.Auth.Api/Services/FoundryRagChatIntentClassifier.cs')
p=root/'Mantarraya.Auth.Api.Tests/RagMarVirtualFoundryTests.cs';s=p.read_text(encoding='utf-8-sig')
anchor='        ("SPEC006 Q020 typed client DI resolves'
i=s.index(anchor)
s=s[:i]+'''        ("SPEC006 Q020 identity diagnostic exposes only allowlisted code in authorized context", IdentityDiagnostic),
'''+s[i:]
anchor='    private static void TypedClientResolution()'
i=s.index(anchor)
method='''    private static void IdentityDiagnostic()
    {
        const string secret="SYNTHETIC_SECRET_MUST_NOT_APPEAR";
        foreach(var authorized in new[]{true,false})
        foreach(var scenario in new[]{"inner-aadsts","unknown","unavailable"})
        {
            var context=new Microsoft.AspNetCore.Http.DefaultHttpContext();
            if(authorized) context.Items[FoundryRagChatIntentClassifier.AuthorizedCounterKey]=0;
            var accessor=new Microsoft.AspNetCore.Http.HttpContextAccessor{HttpContext=context};
            Exception error=scenario switch
            {
                "inner-aadsts"=>new Azure.Identity.AuthenticationFailedException(secret,new AggregateException(new InvalidOperationException("AADSTS7000215: "+secret+" token=synthetic-token tenant=synthetic-tenant"))),
                "unavailable"=>new Azure.Identity.CredentialUnavailableException(secret),
                _=>new Azure.Identity.AuthenticationFailedException(secret)
            };
            string expected=scenario switch {"inner-aadsts"=>"AADSTS7000215", "unavailable"=>"CREDENTIAL_UNAVAILABLE", _=>"AUTHENTICATION_FAILED"};
            var handler=new Handler(HttpStatusCode.OK,"{}"); using var client=new HttpClient(handler);
            var classifier=new FoundryRagChatIntentClassifier(client,Options.Create(new RagChatFoundryOptions()),new FailingCredential(error),accessor);
            try { classifier.ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult(); throw new Exception("Invalid identity accepted."); }
            catch(RagChatProviderException e) when(e.Code=="FOUNDRY_IDENTITY_UNAVAILABLE")
            {
                if(e.Message.Contains(secret,StringComparison.Ordinal) || handler.Calls!=0) throw new Exception("Identity failed unsafely.");
                if(authorized ? context.Response.Headers["X-Faro-Identity-Error"]!=expected : context.Response.Headers.ContainsKey("X-Faro-Identity-Error")) throw new Exception("Diagnostic scope/code changed.");
                if(context.Response.Headers.Any(h=>h.Value.ToString().Contains(secret,StringComparison.Ordinal))) throw new Exception("Diagnostic leaked identity details.");
            }
        }
    }
    private sealed class FailingCredential(Exception error) : TokenCredential
    {
        public override AccessToken GetToken(TokenRequestContext context,CancellationToken ct)=>throw error;
        public override ValueTask<AccessToken> GetTokenAsync(TokenRequestContext context,CancellationToken ct)=>throw error;
    }
'''
s=s[:i]+method+s[i:]
p.write_text(s,encoding='utf-8')
