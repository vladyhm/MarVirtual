from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev');staged=Path(__file__).parent
shutil.copyfile(staged/'FoundryRagChatIntentClassifier.cs',root/'Mantarraya.Auth.Api/Services/FoundryRagChatIntentClassifier.cs')
p=root/'Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs'
s=p.read_text(encoding='utf-8-sig')
old='        if (HttpContext.RequestServices?.GetService<IHostEnvironment>()?.IsDevelopment() == true) Response.Headers["X-Faro-Agent-Calls"] = "0";\n'
assert old in s
s=s.replace(old,'',1)
old='            await _repository.AssertFaroAdminAsync(userId,appId,ct);'
new='''            await _repository.AssertFaroAdminAsync(userId,appId,ct);
            HttpContext.Items[FoundryRagChatIntentClassifier.AuthorizedCounterKey] = 0;
            Response.Headers["X-Faro-Agent-Calls"] = "0";'''
assert old in s
s=s.replace(old,new,1)
p.write_text(s,encoding='utf-8')
p=root/'Mantarraya.Auth.Api.Tests/RagMarVirtualFoundryTests.cs'
s=p.read_text(encoding='utf-8-sig')
s=s.replace('SPEC006 Q020 invocation counter is present only in Development','SPEC006 Q020 invocation counter requires authorized chat context marker')
s=s.replace('foreach(var environment in new[]{"Development","Production"})','foreach(var authorized in new[]{true,false})')
s=s.replace('var accessor=new Microsoft.AspNetCore.Http.HttpContextAccessor{HttpContext=context};','var accessor=new Microsoft.AspNetCore.Http.HttpContextAccessor{HttpContext=context};\n            if(authorized) context.Items[FoundryRagChatIntentClassifier.AuthorizedCounterKey]=0;')
s=s.replace('Credential(),accessor,new TestEnvironment{EnvironmentName=environment})','Credential(),accessor)')
s=s.replace('if(environment=="Development" ? context.Response.Headers["X-Faro-Agent-Calls"]!="1" : context.Response.Headers.ContainsKey("X-Faro-Agent-Calls"))','if(authorized ? context.Response.Headers["X-Faro-Agent-Calls"]!="1" || (int)context.Items[FoundryRagChatIntentClassifier.AuthorizedCounterKey]! != 1 : context.Response.Headers.ContainsKey("X-Faro-Agent-Calls"))')
p.write_text(s,encoding='utf-8')
