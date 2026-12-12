from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev')
staged=Path(__file__).parent
api=root/'Mantarraya.Auth.Api'
shutil.copyfile(staged/'FoundryRagChatIntentClassifier.cs',api/'Services/FoundryRagChatIntentClassifier.cs')
p=api/'Services/IRagChatIntentClassifier.cs'
s=p.read_text(encoding='utf-8-sig').replace('Task<RagChatIntent>','Task<RagChatAgentResponse>')
p.write_text(s,encoding='utf-8')
p=api/'Models/RagMarVirtual/RagChatContracts.cs'
s=p.read_text(encoding='utf-8-sig').replace('public sealed record RagChatFoundryOptions','public sealed record RagChatAgentResponse(string Accion, string? ConsultaReformulada, string MensajeAlUsuario);\n\npublic sealed record RagChatFoundryOptions')
s=s.replace('public const string SectionName = "FaroChat:Foundry";', 'public string AgentEndpoint { get; init; } = "https://marvi-mno3bsdf-eastus2.services.ai.azure.com/api/projects/marvi-mno3bsdf-eastus2-project/agents/faro-control-accesos/endpoint/protocols/openai/responses";\n    public const string SectionName = "FaroChat:Foundry";')
p.write_text(s,encoding='utf-8')
p=api/'Program.cs'
s=p.read_text(encoding='utf-8-sig')
s=s.replace('builder.Services.AddHttpClient<IRagChatIntentClassifier, FoundryRagChatIntentClassifier>', 'builder.Services.AddSingleton<Azure.Core.TokenCredential>(_ => FoundryRagChatIntentClassifier.CreateApplicationCredential());\nbuilder.Services.AddHttpClient<IRagChatIntentClassifier, FoundryRagChatIntentClassifier>')
s=s.replace('    client.BaseAddress = new Uri(options.Endpoint.TrimEnd((char)47) + "/");\n','')
s=s.replace('client.Timeout = TimeSpan.FromSeconds(Math.Clamp(options.TimeoutSeconds, 1, 120));\n});','client.Timeout = TimeSpan.FromSeconds(Math.Clamp(options.TimeoutSeconds, 1, 120));\n}).ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });')
p.write_text(s,encoding='utf-8')
p=api/'Controllers/Rag/RagMarVirtualController.cs'
s=p.read_text(encoding='utf-8-sig')
start=s.index('            if(intent is null && !_classifier.IsConfigured)')
end=s.index('            if (intent.Intent == "query"',start)
new='''            string effectiveQuestion = question;
            if (intent is null)
            {
                if (!_classifier.IsConfigured) return StatusCode(503, new RagChatApiError("FARO_CHAT_NOT_CONFIGURED", "Faro Chat no configurado."));
                var agent = FoundryRagChatIntentClassifier.Validate(await _classifier.ClassifyAsync(question, ct));
                if (agent.Accion != "reintentar")
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario,
                        agent.Accion == "fuera_de_alcance" ? "out_of_scope" : "clarify", null, ct);
                effectiveQuestion = agent.ConsultaReformulada!;
                intent = ResolveDeterministicIntent(effectiveQuestion, context);
                if (intent is not null) intent = NormalizeNamedUserLookup(effectiveQuestion, intent);
                if (intent is not null) intent = NormalizeRoleUserLookup(effectiveQuestion, intent);
                if (intent is not null) intent = NormalizeEntityListing(effectiveQuestion, intent);
                if (intent is null || intent.Intent != "query" || intent.NeedsClarification || intent.RelationCode == "NONE" ||
                    HasIncompleteExplicitUserIdentifier(effectiveQuestion, intent) || !IsGroundedIntent(question, intent))
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);
                // El agente no puede ampliar los filtros de un seguimiento vigente.
                var contextual = TryFollowUp(question, context) ?? TryResolveCurrentContextQuestion(question, context);
                if (contextual is not null && !TryPreserveContextualFilters(intent, contextual, out intent))
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);
                await _repository.AssertFaroAdminAsync(userId, appId, ct);
            }
            else
            {
                intent = NormalizeNamedUserLookup(question, intent);
                intent = NormalizeRoleUserLookup(question, intent);
                intent = NormalizeEntityListing(question, intent);
            }
'''
s=s[:start]+new+s[end:]
start=s.index('            if (rows.Count == 0 && !usedFoundry')
end=s.index('\n            if (rows.Count == 0)',start)
s=s[:start]+s[end:]
p.write_text(s,encoding='utf-8')
