from pathlib import Path
import shutil
root=Path('D:/Proyectos/API_dev');staged=Path(__file__).parent
tests=root/'Mantarraya.Auth.Api.Tests'
shutil.copyfile(staged/'Spec006GeneralCatalogTests.cs',tests/'Spec006GeneralCatalogTests.cs')
p=tests/'Program.cs';s=p.read_text(encoding='utf-8-sig');anchor='tests.AddRange(Spec006SelectablePresentationTests.All);';assert anchor in s;s=s.replace(anchor,anchor+'\ntests.AddRange(Spec006GeneralCatalogTests.All);',1);p.write_text(s,encoding='utf-8')
p=tests/'Spec005LocalChatTests.cs';s=p.read_text(encoding='utf-8-sig')
s=s.replace('"007_SPEC005_RoleDescriptions.sql", "008_SPEC005_UserContactDetails.sql"','"007_SPEC005_RoleDescriptions.sql", "008_SPEC005_UserContactDetails.sql", "009_SPEC006_GeneralCatalogs.sql"',1)
s=s.replace('unscoped.Presentation?.Groups is { Count: > 0 },','unscoped.Presentation?.Items is { Count: > 0 },',1)
idx=s.index('            await Case("SPEC006 phrase users of HINEBA')
new='''            await Case("SPEC006 Q021 general catalogs include orphan company and app with zero Foundry", async () =>
            {
                await Exec(db,"""
                    INSERT security.GeneralCompanies(Id,Code,Name,IsActive,CreatedAt)
                    VALUES(NEWID(),N'SPEC006Q021_ORPHAN_CO',N'SPEC006Q021 Orphan Company',1,SYSUTCDATETIME());
                    INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt)
                    VALUES(NEWID(),N'SPEC006Q021_ORPHAN_APP',N'SPEC006Q021 Orphan Application',1,SYSUTCDATETIME());
                    """);
                foreach(var scenario in new[]{("Dame las compañías","SPEC006Q021 Orphan Company",RagChatEntityType.COMPANY),("Tráeme las aplicaciones","SPEC006Q021 Orphan Application",RagChatEntityType.APPLICATION)})
                {
                    var calls=model.Calls; var result=await Ask(ctrl,scenario.Item1);
                    Check(model.Calls==calls && result.Presentation?.Items?.Contains(scenario.Item2)==true &&
                        result.Presentation.SelectableContent?.Items?.Any(item=>item.Any(fragment=>fragment.Entity?.EntityType==scenario.Item3))==true,
                        "The general catalog lost an eligible orphan or invoked Foundry.");
                }
                foreach(var entity in Mantarraya.Auth.Api.Services.RagChatCatalogLanguage.Entities)
                {
                    var calls=model.Calls; var result=await Ask(ctrl,"Dame "+entity.Plural);
                    Check(model.Calls==calls && result.Presentation?.Items is {Count:>0},"A general catalog invoked Foundry or omitted eligible rows.");
                }
            });
            await Case("SPEC006 Q021 explicit global catalog overrides stored relational filter", async () =>
            {
                var first=await Ask(ctrl,"Qué roles tiene vladyhm.rev@example.test en REVANNCHA");
                var calls=model.Calls;
                var global=await Ask(ctrl,"Quiero ver aplicaciones",first.ConversationId);
                Check(model.Calls==calls && global.Presentation?.Items?.Contains("SPEC006Q021 Orphan Application")==true,
                    "Explicit global catalog inherited a previous user/application filter.");
                var expired=await Ask(ctrl,"Qué roles tiene vladyhm.rev@example.test en REVANNCHA");
                await Exec(db,$"UPDATE MARVIRTUAL.ChatConversationContext SET ExpiresAtUtc=DATEADD(minute,-1,SYSUTCDATETIME()) WHERE ConversationId='{expired.ConversationId}'");
                var explicitAfterExpiry=await Ask(ctrl,"Dame las aplicaciones",expired.ConversationId);
                Check(!explicitAfterExpiry.ClarificationRequired && explicitAfterExpiry.Presentation?.Items?.Contains("SPEC006Q021 Orphan Application")==true,
                    "An explicit new catalog request was mistaken for expired continuation.");
            });
            await Case("SPEC006 Q021 catalog SP authorizes operator and rejects unsupported entity", async () =>
            {
                bool denied=false;
                try { await repo.ListEntitiesAsync(Guid.NewGuid(),app,RagChatEntityType.COMPANY,CancellationToken.None); }
                catch(SqlException ex) when(ex.Number==51601){denied=true;}
                Check(denied,"Catalog SP accepted an unauthorized operator.");
                bool invalid=false;
                try { await Exec(db,$"EXEC MARVIRTUAL.Chat_ListEntities @OperatorUserId='{admin}',@OperatorApplicationId='{app}',@EntityType='PERMISSIONS'"); }
                catch(SqlException ex) when(ex.Number==51610){invalid=true;}
                Check(invalid,"Catalog SP accepted an unsupported entity.");
            });
'''
s=s[:idx]+new+s[idx:]
p.write_text(s,encoding='utf-8')
