from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev'); staged=Path(__file__).parent
shutil.copyfile(staged/'FoundryRagChatIntentClassifier.cs', root/'Mantarraya.Auth.Api/Services/FoundryRagChatIntentClassifier.cs')
p=root/'Mantarraya.Auth.Api.Tests/RagMarVirtualFoundryTests.cs';s=p.read_text(encoding='utf-8-sig')
s=s.replace('using Microsoft.Extensions.Options;', 'using Microsoft.Extensions.Options;\nusing Microsoft.Extensions.DependencyInjection;')
anchor='        ("SPEC006 Q020 malformed outer response shapes fail closed"'
i=s.index(anchor)
s=s[:i]+'''        ("SPEC006 Q020 typed client DI resolves and invokes with registered application credential", TypedClientResolution),
'''+s[i:]
anchor='    private static void InvalidShapes()'
i=s.index(anchor)
new='''    private static void TypedClientResolution()
    {
        // Reproduce la misma ruta ActivatorUtilities/typed HttpClient usada por el host.
        // Dos constructores compatibles producen HTTP500 incluso sin invocar Foundry.
        var handler=new Handler(HttpStatusCode.OK,JsonSerializer.Serialize(new{output_text=JsonSerializer.Serialize(new{accion="aclarar",consultaReformulada=(string?)null,mensajeAlUsuario="¿Qué usuario?"})}));
        var services=new ServiceCollection();
        services.AddLogging(); services.AddOptions(); services.AddHttpContextAccessor();
        services.AddSingleton<TokenCredential>(Credential());
        services.AddSingleton<Microsoft.Extensions.Hosting.IHostEnvironment>(new TestEnvironment{EnvironmentName="Development"});
        services.AddHttpClient<IRagChatIntentClassifier,FoundryRagChatIntentClassifier>().ConfigurePrimaryHttpMessageHandler(()=>handler);
        using var provider=services.BuildServiceProvider(new ServiceProviderOptions{ValidateOnBuild=true,ValidateScopes=true});
        var classifier=provider.GetRequiredService<IRagChatIntentClassifier>();
        if(!classifier.IsConfigured) throw new Exception("Typed client was not configured.");
        var result=classifier.ClassifyAsync("consulta",CancellationToken.None).GetAwaiter().GetResult();
        if(result.Accion!="aclarar" || handler.Calls!=1) throw new Exception("Typed client did not use injected application credential.");
        // Solo construye la cadena runtime; no adquiere token ni depende de una sesión personal.
        if(FoundryRagChatIntentClassifier.CreateApplicationCredential() is null) throw new Exception("Application credential chain unavailable.");
    }
'''
s=s[:i]+new+s[i:]
p.write_text(s,encoding='utf-8')
