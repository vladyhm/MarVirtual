from pathlib import Path
p=Path('D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec005LocalChatTests.cs')
s=p.read_text(encoding='utf-8-sig')
anchor='''        }
        catch (Exception ex)
        {
            Console.WriteLine($"BLOCKED SPEC005 entorno SQL aislado'''
i=s.index(anchor)
new='''            await Case("SPEC006 Q021 shared fixture Load Reset Verify preserves orphan and rejects collisions", async () =>
            {
                var sharedPath=Path.Combine(Path.GetDirectoryName(Path.GetFullPath(source))!,"MarVirtualPlatform","specs","006-portapapeles-visual-chat","tests","fixtures","Chat68.SharedDev.sql");
                var fixture=await File.ReadAllTextAsync(sharedPath);
                // LocalDB efímera: se mantiene guard de DB/principal exactos, adaptando
                // únicamente los literales de destino del fixture DEV al proceso aislado.
                fixture=fixture.Replace("N'MarVirtualDb_Dev'",$"N'{name}'")
                    .Replace("USER_NAME()<>N'marvirtual_dev'","USER_NAME()<>N'dbo'")
                    .Replace("ORIGINAL_LOGIN()<>N'marvirtual_dev'","ORIGINAL_LOGIN()<>SUSER_SNAME()");
                await Exec(db,"""
                    IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'TURNNO')
                      INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt) VALUES(NEWID(),N'TURNNO',N'TURNNO QA',1,SYSUTCDATETIME());
                    IF NOT EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Code=N'MarV01')
                      INSERT security.GeneralCompanies(Id,Code,Name,IsActive,CreatedAt) VALUES(NEWID(),N'MarV01',N'HINEBA Soluciones H y N',1,SYSUTCDATETIME());
                    """);
                using var checksum=new SqlCommand("SELECT CONVERT(nvarchar(64),HASHBYTES('SHA2_256',CONCAT(Name,IsActive)),2) FROM security.Applications WHERE Code=N'SPEC006Q021_ORPHAN_APP'",db);
                var before=(string)(await checksum.ExecuteScalarAsync())!;
                foreach(var action in new[]{"Load","Reset","Verify"}) await Exec(db,fixture.Replace("$(Action)",action));
                await Exec(db,"UPDATE security.Applications SET Name=N'QA drift',IsActive=0 WHERE Code=N'SPEC006CHAT68QA_APP_ORPHAN'");
                bool driftRejected=false;
                try { await Exec(db,fixture.Replace("$(Action)","Load")); }
                catch(SqlException ex) when(ex.Number==52933){driftRejected=true;}
                Check(driftRejected,"Load did not reject changed reserved orphan row.");
                await Exec(db,fixture.Replace("$(Action)","Reset"));
                await Exec(db,fixture.Replace("$(Action)","Verify"));
                await Exec(db,"UPDATE security.Applications SET Code=N'SPEC006Q021_COLLISION' WHERE Id='D5E00668-0000-4000-8000-000000000103'");
                bool collisionRejected=false;
                try { await Exec(db,fixture.Replace("$(Action)","Reset")); }
                catch(SqlException ex) when(ex.Number==52931){collisionRejected=true;}
                Check(collisionRejected,"Reset did not reject reserved orphan key collision.");
                await Exec(db,"UPDATE security.Applications SET Code=N'SPEC006CHAT68QA_APP_ORPHAN' WHERE Id='D5E00668-0000-4000-8000-000000000103'");
                await Exec(db,fixture.Replace("$(Action)","Verify"));
                Check(before==(string)(await checksum.ExecuteScalarAsync())!,"The fixture changed a non-manifest row.");
            });
            await Case("SPEC006 Q021 repeated migration never overwrites and rollback drops only catalog SP", async () =>
            {
                bool existsRejected=false;
                try { await Apply(db,Path.Combine(dir,"RAG-MarVirtual","009_SPEC006_GeneralCatalogs.sql"),name); }
                catch(SqlException ex) when(ex.Number==51951){existsRejected=true;}
                Check(existsRejected,"Migration did not reject an existing catalog object.");
                await Apply(db,Path.Combine(dir,"RAG-MarVirtual","009_SPEC006_GeneralCatalogs.rollback.sql"),name);
                using var commands=new SqlCommand("SELECT IIF(OBJECT_ID(N'MARVIRTUAL.Chat_ListEntities') IS NULL AND OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess',N'P') IS NOT NULL,1,0)",db);
                Check((int)(await commands.ExecuteScalarAsync())! == 1,"Rollback altered an existing relational operation.");
            });
'''
s=s[:i]+new+s[i:];p.write_text(s,encoding='utf-8')
