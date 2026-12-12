from pathlib import Path
p=Path('D:/Proyectos/MarVirtualPlatform/specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql')
s=p.read_text(encoding='utf-8-sig')
anchor="DECLARE @AppB uniqueidentifier='D5E00668-0000-4000-8000-000000000102';"
assert anchor in s;s=s.replace(anchor,anchor+"\nDECLARE @AppOrphan uniqueidentifier='D5E00668-0000-4000-8000-000000000103';",1)
anchor="    IF EXISTS (SELECT 1 FROM @Users u JOIN security.Users d ON d.UserName=u.UserName AND d.Id<>u.UserId)"
i=s.index(anchor)
guard="""    -- Q021: la nueva fila huérfana no participa en @Apps ni en sus relaciones.
    IF EXISTS (SELECT 1 FROM security.Applications WHERE Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Id<>@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan AND Code<>N'SPEC006CHAT68QA_APP_ORPHAN')
       THROW 52931,N'Orphan application key collision; no fixture action was applied.',1;
    IF EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
       THROW 52932,N'Orphan application unexpectedly has relations; no fixture action was applied.',1;
"""
s=s[:i]+guard+s[i:]
anchor='    INSERT security.Users(Id,UserName,Email,PasswordHash'
i=s.index(anchor)
mutation="""    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan)
      INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt)
      VALUES(@AppOrphan,N'SPEC006CHAT68QA_APP_ORPHAN',N'SPEC006CHAT68QA App Orphan',1,SYSUTCDATETIME());
    ELSE IF @Action=N'Reset'
      UPDATE security.Applications SET Name=N'SPEC006CHAT68QA App Orphan',IsActive=1
      WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN';
    ELSE IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan' AND IsActive=1)
      THROW 52933,N'Orphan application drift detected; review reserved fixture row before Reset.',1;

"""
s=s[:i]+mutation+s[i:]
s=s.replace("(SELECT COUNT(*) FROM security.Applications WHERE Code LIKE N'SPEC006CHAT68QA%')<>2", "(SELECT COUNT(*) FROM security.Applications WHERE Code LIKE N'SPEC006CHAT68QA%')<>3")
anchor='    COMMIT TRANSACTION;'
check="""    IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan' AND IsActive=1)<>1
       OR EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
       THROW 52934,N'Orphan fixture verification failed; no fixture action was committed.',1;
"""
assert anchor in s;s=s.replace(anchor,check+'\n'+anchor,1)
anchor='SELECT CASE @Action WHEN'
i=s.index(anchor)
check="""IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan' AND IsActive=1)<>1
   OR EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
   OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
   OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
   OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
   THROW 52934,N'Orphan fixture verification failed; inspect reserved row before further actions.',1;

"""
s=s[:i]+check+s[i:]
s=s.replace('company=1;apps=2;users=4','company=1;apps=3;orphan_apps=1;users=4')
p.write_text(s,encoding='utf-8')
