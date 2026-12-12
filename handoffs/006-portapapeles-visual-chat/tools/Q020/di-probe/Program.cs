using Mantarraya.Auth.Api.Services;
using Microsoft.Extensions.DependencyInjection;
try
{
    ActivatorUtilities.CreateFactory(typeof(FoundryRagChatIntentClassifier), [typeof(HttpClient)]);
    Console.WriteLine("TYPED_CLIENT_FACTORY=PASS");
}
catch(Exception ex)
{
    Console.WriteLine("TYPED_CLIENT_FACTORY=FAIL TYPE="+ex.GetType().Name+" MESSAGE="+ex.Message);
    Environment.ExitCode=1;
}
