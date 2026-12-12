from pathlib import Path
root=Path('D:/Proyectos/API_dev')
p=root/'Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs'
s=p.read_text(encoding='utf-8-sig')
anchor='                var agent = FoundryRagChatIntentClassifier.Validate(await _classifier.ClassifyAsync(question, ct));'
assert anchor in s
s=s.replace(anchor,anchor+'''
                // Solo valores enum/fijos; jamás la reformulación o el mensaje del agente.
                Response.Headers["X-Faro-Agent-Action"] = agent.Accion;
                Response.Headers["X-Faro-Catalog-Retry"] = "NOT_REQUESTED";''',1)
old='''                if (intent is null || intent.Intent != "query" || intent.NeedsClarification || intent.RelationCode == "NONE" ||
                    HasIncompleteExplicitUserIdentifier(effectiveQuestion, intent) || !PreservesAgentIdentifiers(question, effectiveQuestion, intent))
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);'''
new='''                Response.Headers["X-Faro-Catalog-Retry"] = "NO_MATCH";
                if (intent is null || intent.Intent != "query" || intent.NeedsClarification || intent.RelationCode == "NONE")
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);
                if (HasIncompleteExplicitUserIdentifier(effectiveQuestion, intent) || !PreservesAgentIdentifiers(question, effectiveQuestion, intent))
                {
                    Response.Headers["X-Faro-Catalog-Retry"] = "FILTER_REJECTED";
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);
                }'''
assert old in s
s=s.replace(old,new,1)
old='''                if (contextual is not null && !TryPreserveContextualFilters(intent, contextual, out intent))
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);
                await _repository.AssertFaroAdminAsync(userId, appId, ct);'''
new='''                if (contextual is not null && !TryPreserveContextualFilters(intent, contextual, out intent))
                {
                    Response.Headers["X-Faro-Catalog-Retry"] = "FILTER_REJECTED";
                    return await SaveAnswer(userId, appId, request.ConversationId, question, agent.MensajeAlUsuario, "clarify", null, ct);
                }
                Response.Headers["X-Faro-Catalog-Retry"] = "AUTHORIZATION_PENDING";
                await _repository.AssertFaroAdminAsync(userId, appId, ct);
                Response.Headers["X-Faro-Catalog-Retry"] = "ACCEPTED";'''
assert old in s
s=s.replace(old,new,1)
old='''        catch(SqlException ex) when(ex.Number==51601){return StatusCode(403,new RagChatApiError("FARO_ADMIN_REQUIRED","Esta función requiere una sesión administrativa de Faro vigente."));}'''
new='''        catch(SqlException ex) when(ex.Number==51601)
        {
            if (Response.Headers["X-Faro-Catalog-Retry"] == "AUTHORIZATION_PENDING") Response.Headers["X-Faro-Catalog-Retry"] = "AUTHORIZATION_REJECTED";
            return StatusCode(403,new RagChatApiError("FARO_ADMIN_REQUIRED","Esta función requiere una sesión administrativa de Faro vigente."));
        }'''
assert old in s
s=s.replace(old,new,1)
p.write_text(s,encoding='utf-8')
p=root/'Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs';s=p.read_text(encoding='utf-8-sig')
anchor='                Check(model.Calls == calls + 1, "La intención determinista incompleta debía pasar a Foundry.");'
assert anchor in s
s=s.replace(anchor,anchor+'''
                Check(ctrl.Response.Headers["X-Faro-Agent-Action"] == "reintentar" && ctrl.Response.Headers["X-Faro-Catalog-Retry"] == "ACCEPTED", "El diagnóstico no acredita la reformulación aceptada por catálogo.");''',1)
anchor='                var result = await Ask(ctrl, "¿Qué puedo averiguar?");'
assert anchor in s
s=s.replace(anchor,anchor+'''
                Check(ctrl.Response.Headers["X-Faro-Agent-Action"] == "aclarar" && ctrl.Response.Headers["X-Faro-Catalog-Retry"] == "NOT_REQUESTED", "La aclaración no debe aparentar un reintento de catálogo.");''',1)
s=s.replace('Check(result.Answer==message && result.ClarificationRequired && model.Calls==calls+1,"No-match agent text/call count changed.");','Check(result.Answer==message && result.ClarificationRequired && model.Calls==calls+1 && ctrl.Response.Headers["X-Faro-Catalog-Retry"]=="NO_MATCH" && ctrl.Response.Headers["X-Faro-Agent-Action"]=="reintentar","No-match agent text/call count changed.");')
s=s.replace('Check(result.Answer==message && result.ClarificationRequired && model.Calls==calls+1,"Agent altered explicit filters.");','Check(result.Answer==message && result.ClarificationRequired && model.Calls==calls+1 && ctrl.Response.Headers["X-Faro-Catalog-Retry"]=="FILTER_REJECTED","Agent altered explicit filters.");')
s=s.replace('Check(result is ObjectResult{StatusCode:403} && model.Calls==calls+1,"Revoked operator reached the proposed query.");','Check(result is ObjectResult{StatusCode:403} && model.Calls==calls+1 && ctrl.Response.Headers["X-Faro-Catalog-Retry"]=="AUTHORIZATION_REJECTED","Revoked operator reached the proposed query.");')
p.write_text(s,encoding='utf-8')
