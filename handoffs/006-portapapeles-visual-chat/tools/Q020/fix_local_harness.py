from pathlib import Path
p=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs')
s=p.read_text(encoding='utf-8-sig')
s=s.replace('private static async Task<RagChatResponse> Ask(', 'private static async Task<RagChatResponse> AskRaw(')
anchor='            var ctrl = Controller(repo, model, admin, app);'
new='''            var ctrl = Controller(repo, model, admin, app);
            // Las pruebas históricas de relaciones inyectaban intención desde un modelo doble.
            // Q020 exige recatalogar: preparar ahora un contexto real en LocalDB y proponer
            // "Todas" por el mismo resolver. Se preservan SP, autorización y asserts de salida.
            async Task<RagChatResponse> Ask(RagMarVirtualController controller, string question = "Consulta sintética", Guid? id = null)
            {
                if (question.StartsWith("Consulta", StringComparison.Ordinal) && controller == ctrl)
                {
                    var seed = model.Intent;
                    var conversation = await repo.SaveConversationTurnAsync(admin, app, null,
                        "Preparación de relación sintética", "Contexto sintético preparado", seed.RelationCode, CancellationToken.None);
                    await repo.SaveContextAsync(admin, app, conversation, seed with { ListEntityOnly = false }, DateTime.UtcNow.AddMinutes(5), CancellationToken.None);
                    model.Response = new RagChatAgentResponse("reintentar", "Todas", "¿Puedes precisar la consulta?");
                    try
                    {
                        var result = await AskRaw(controller, question, conversation);
                        await repo.SaveContextAsync(admin, app, result.ConversationId, seed, DateTime.UtcNow.AddMinutes(5), CancellationToken.None);
                        return result;
                    }
                    finally { model.Response = null; }
                }
                return await AskRaw(controller, question, id);
            }'''
assert anchor in s
s=s.replace(anchor,new)
s=s.replace('        public Task<RagChatAgentResponse> ClassifyAsync', '        public RagChatAgentResponse? Response { get; set; }\n        public Task<RagChatAgentResponse> ClassifyAsync')
s=s.replace('            var intent = Intent;', '            if (Response is not null) return Task.FromResult(Response);\n            var intent = Intent;')
p.write_text(s,encoding='utf-8')
