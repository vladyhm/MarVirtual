from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev');staged=Path(__file__).parent
shutil.copyfile(staged/'RagChatCatalogLanguage.cs',root/'Mantarraya.Auth.Api/Services/RagChatCatalogLanguage.cs')
for name in ('009_SPEC006_GeneralCatalogs.sql','009_SPEC006_GeneralCatalogs.rollback.sql'):
    shutil.copyfile(staged/name,root/'DataBase/RAG-MarVirtual'/name)
p=root/'Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualSelectablePresentation.cs';s=p.read_text(encoding='utf-8-sig')
anchor='    private static RagChatEntityType? EntityTypeFor(RagChatIntent intent, bool useLeft)\n    {'
assert anchor in s;s=s.replace(anchor,anchor+'\n        if (intent.CatalogEntityType is { } catalogType) return useLeft ? catalogType : null;',1)
p.write_text(s,encoding='utf-8')
p=root/'Mantarraya.Auth.Api.Tests/Spec006GeneralCatalogTests.cs';s=p.read_text(encoding='utf-8-sig')
anchor='        ("SPEC006 Q021 general catalogs project all six typed selectable entities", PresentationContract)'
s=s.replace(anchor,anchor+',\n        ("SPEC006 Q021 global homonyms preserve application scope and hide source IDs", HomonymsAndSensitiveMetadata)')
anchor='    private static RagChatIntent? Resolve('
i=s.index(anchor)
method='''    private static void HomonymsAndSensitiveMetadata()
    {
        foreach(var type in new[]{RagChatEntityType.SCREEN,RagChatEntityType.ROLE})
        {
            var definition=RagChatCatalogLanguage.For(type);
            var intent=new RagChatCatalogLanguage.Request(definition,true).ToIntent();
            var rows=new[]{new RagExplorerRow("Duplicado","CODE",null,null,"Activa",null,null,null,"54321",null,"APP_A"),new RagExplorerRow("Duplicado","CODE",null,null,"Activa",null,null,null,"54322",null,"APP_B")};
            var presentation=(RagChatPresentation)typeof(RagMarVirtualController).GetMethod("ProjectAnswer",BindingFlags.NonPublic|BindingFlags.Static)!.Invoke(null,[intent,rows])!;
            var items=presentation.SelectableContent!.Items!;
            if(items.Count!=2 || items[0].Single().Entity!.EntityId==items[1].Single().Entity!.EntityId ||
                !items[0].Single().Text.Contains("APP_A",StringComparison.Ordinal) || !items[1].Single().Text.Contains("APP_B",StringComparison.Ordinal))
                throw new Exception("Global homonyms lost app distinction.");
            var json=System.Text.Json.JsonSerializer.Serialize(presentation);
            if(json.Contains("54321",StringComparison.Ordinal) || json.Contains("54322",StringComparison.Ordinal)) throw new Exception("Internal ID exposed.");
        }
        var deviceIntent=new RagChatCatalogLanguage.Request(RagChatCatalogLanguage.For(RagChatEntityType.DEVICE),true).ToIntent();
        var deviceRows=new[]{new RagExplorerRow("Registro de dispositivo (TEST)",null,null,null,"Registro activo",null,"Versión registrada QA",DateTime.UtcNow,"882233",null,null)};
        var devicePresentation=(RagChatPresentation)typeof(RagMarVirtualController).GetMethod("ProjectAnswer",BindingFlags.NonPublic|BindingFlags.Static)!.Invoke(null,[deviceIntent,deviceRows])!;
        var serialized=System.Text.Json.JsonSerializer.Serialize(devicePresentation);
        if(serialized.Contains("882233",StringComparison.Ordinal) || serialized.Contains("InstallationId",StringComparison.OrdinalIgnoreCase) || serialized.Contains("PushToken",StringComparison.OrdinalIgnoreCase)) throw new Exception("Device metadata escaped projection.");
        var userIntent=new RagChatCatalogLanguage.Request(RagChatCatalogLanguage.For(RagChatEntityType.USER),true).ToIntent();
        var userRows=new[]{new RagExplorerRow("Nombre QA","qa.user@example.test",null,null,"Activa",null,null,null,Guid.NewGuid().ToString(),null,null)};
        var userPresentation=(RagChatPresentation)typeof(RagMarVirtualController).GetMethod("ProjectAnswer",BindingFlags.NonPublic|BindingFlags.Static)!.Invoke(null,[userIntent,userRows])!;
        if(userPresentation.Items is not ["qa.user@example.test (Nombre QA)"] || userPresentation.SelectableContent?.Items?.Single().Single().Entity?.EntityType!=RagChatEntityType.USER)
            throw new Exception("User response lost email/name/type for the existing Angular clipboard normalizer.");
    }
'''
s=s[:i]+method+s[i:]
p.write_text(s,encoding='utf-8')
