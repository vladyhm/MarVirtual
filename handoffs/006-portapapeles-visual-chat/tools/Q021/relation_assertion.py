from pathlib import Path
p=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec006GeneralCatalogTests.cs')
s=p.read_text(encoding='utf-8-sig')
anchor='        var forward=Resolve("Dame las aplicaciones de la compañía HINEBA",null)!;'
new='''        foreach(var alias in new[]{"compañía","empresa"})
        {
            var exact=Resolve("Dame las aplicaciones de la "+alias+" SPEC006CHAT68QA_COMPANY",null)!;
            if(exact.CatalogEntityType is not null || exact.RelationCode!="COMPANY_APPLICATION" || exact.DirectionCode!="LEFT_TO_RIGHT" ||
                !string.Equals(exact.CompanyQuery,"SPEC006CHAT68QA_COMPANY",StringComparison.OrdinalIgnoreCase))
                throw new Exception("The explicit company alias became part of the company filter.");
        }
'''
assert anchor in s;s=s.replace(anchor,new+anchor,1);p.write_text(s,encoding='utf-8')
p=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs')
s=p.read_text(encoding='utf-8-sig')
anchor='            await Case("SPEC006 Q021 repeated migration never overwrites and rollback drops only catalog SP", async () =>'
new='''            await Case("SPEC006 Q021 explicit company relation preserves filter and returns visible application names", async () =>
            {
                foreach(var alias in new[]{"compañía","empresa"})
                {
                    var calls=model.Calls;
                    var result=await Ask(ctrl,"Dame las aplicaciones de la "+alias+" SPEC006CHAT68QA_COMPANY");
                    Check(model.Calls==calls && result.Intent=="COMPANY_APPLICATION" &&
                        result.Presentation?.Groups is {Count:1} groups && groups[0].Items.Contains("SPEC006CHAT68QA App A") &&
                        groups[0].Items.Contains("SPEC006CHAT68QA App B"),
                        "The explicit company relation lost its scope or visible application names.");
                    Check(!result.Answer.Contains("SPEC006CHAT68QA_APP_A",StringComparison.Ordinal) && !result.Answer.Contains("SPEC006CHAT68QA_APP_B",StringComparison.Ordinal),
                        "Default presentation exposed technical application codes.");
                    var serialized=System.Text.Json.JsonSerializer.Serialize(result);
                    Check(!serialized.Contains("D5E00668-0000-4000-8000-000000000101",StringComparison.OrdinalIgnoreCase) &&
                        !serialized.Contains("D5E00668-0000-4000-8000-000000000102",StringComparison.OrdinalIgnoreCase),
                        "The selected application exposed its source primary key.");
                }
            });
'''
assert anchor in s;s=s.replace(anchor,new+anchor,1);p.write_text(s,encoding='utf-8')
