from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev'); staged=Path(__file__).parent
tests=root/'Mantarraya.Auth.Api.Tests'
shutil.copyfile(staged/'RagMarVirtualFoundryTests.cs',tests/'RagMarVirtualFoundryTests.cs')
p=tests/'Spec004FaultInjectionTests.cs'; s=p.read_text(encoding='utf-8-sig')
s=s.replace('Options.Create(new RagChatFoundryOptions { ApiKey = "test-only", Model = "faro-chat" }));','Options.Create(new RagChatFoundryOptions { ApiKey = "test-only", Model = "faro-chat" }), RagMarVirtualFoundryTests.Credential());')
s=s.replace('Task<RagChatIntent> ClassifyAsync','Task<RagChatAgentResponse> ClassifyAsync')
p.write_text(s,encoding='utf-8')
p=tests/'Spec005LocalChatTests.cs'; s=p.read_text(encoding='utf-8-sig')
s=s.replace('public Task<RagChatIntent> ClassifyAsync','public Task<RagChatAgentResponse> ClassifyAsync')
s=s.replace('            return Task.FromResult(Intent);','''            var intent = Intent;
            if (intent.Intent == "out_of_scope") return Task.FromResult(new RagChatAgentResponse("fuera_de_alcance", null, "Consulta fuera del alcance."));
            if (intent.NeedsClarification || intent.RelationCode == "NONE") return Task.FromResult(new RagChatAgentResponse("aclarar", null, intent.ClarificationText ?? "¿Qué entidad quieres consultar?"));
            string subject = intent.SubjectQuery ?? "";
            string app = intent.ApplicationQuery ?? "SPEC005PQA_APP_A";
            var forward = intent.DirectionCode == "LEFT_TO_RIGHT";
            string canonical = (intent.RelationCode, forward) switch
            {
                ("ROLE_USER", false) => $"Qué roles tiene {subject} en {app}",
                ("ROLE_USER", true) => $"Qué usuarios tienen el rol {subject}",
                ("APPLICATION_USER", true) => $"Dame los usuarios de la aplicación {app}",
                ("APPLICATION_USER", false) => $"Qué aplicaciones tiene acceso {subject}",
                ("APPLICATION_SCREEN", _) => $"Qué pantallas tiene {app}",
                ("SCREEN_ROLE", true) => $"A qué pantallas tiene acceso el rol {subject}",
                ("SCREEN_ROLE", false) => $"Qué roles tiene la pantalla {subject}",
                ("USER_DEVICE", true) => $"Qué dispositivos tiene registrados {subject}",
                ("USER_DEVICE", false) => $"A qué usuario corresponde el dispositivo {subject}",
                ("COMPANY_APPLICATION", _) => $"Dame las aplicaciones de la compañía {intent.CompanyQuery ?? "SPEC005PQA_CO_A"}",
                _ => "Consulta no catalogable"
            };
            return Task.FromResult(new RagChatAgentResponse("reintentar", canonical, intent.NoMatchText ?? "¿Puedes precisar la consulta?"));''')
# Q019 behavior intentionally superseded by Q020: valid zero never invokes agent.
s=s.replace('SPEC006 deterministic zero retries the same catalog once and displays Foundry no-match text','SPEC006 Q020 deterministic zero preserves result without calling agent')
s=s.replace('Check(model.Calls == calls + 1, "Una consulta determinista vacía debe tener una sola reformulación Foundry.");','Check(model.Calls == calls, "Una consulta determinista vacía no debe llamar al agente.");')
s=s.replace('result.Answer == model.Intent.NoMatchText','result.Answer == "No encontré registros activos que coincidan con esa consulta."')
s=s.replace('noMatch.Answer == model.Intent.NoMatchText','noMatch.Answer == "No encontré registros activos que coincidan con esa consulta."')
s=s.replace('model.Calls == callsBefore + 1,','model.Calls == callsBefore,')
old='''                Check(model.Calls == callsBefore + 2 && model.LastQuestion.Contains("Contexto estructurado vigente", StringComparison.Ordinal) &&
                    model.LastQuestion.Contains($"subjectQuery={user}", StringComparison.Ordinal),
                    "Foundry no recibió sólo el filtro estructurado mínimo del seguimiento.");'''
s=s.replace(old,'''                Check(model.Calls == callsBefore, "El seguimiento determinista sin filas no debe llamar al agente.");''')
s=s.replace('second.Answer == noMatch,','second.Answer == "No encontré registros activos que coincidan con esa consulta.",')
p.write_text(s,encoding='utf-8')
