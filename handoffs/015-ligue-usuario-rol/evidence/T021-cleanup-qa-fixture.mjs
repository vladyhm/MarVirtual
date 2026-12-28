import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const fixture = JSON.parse(await readFile(process.argv[2], 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.task !== 'T020' || !/^[A-F0-9]{32}$/u.test(fixture.marker)) throw new Error('QA_FIXTURE_OWNERSHIP_REQUIRED');
const query = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @u1 UNIQUEIDENTIFIER='${fixture.userIdWithMembership}',@u2 UNIQUEIDENTIFIER='${fixture.userIdWithoutMembership}',@app UNIQUEIDENTIFIER='${fixture.applicationId}',@role INT=${fixture.roleId},@screen INT=${fixture.screenId};
IF (SELECT COUNT(*) FROM security.Users WHERE Id IN(@u1,@u2))<>2 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId IN(@u1,@u2))<>2 OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId IN(@u1,@u2))<>2 OR (SELECT COUNT(*) FROM security.Roles WHERE Id=@role AND ApplicationId=@app AND Name=N'SPEC015_${fixture.marker}')<>1 OR (SELECT COUNT(*) FROM security.Screens WHERE Id=@screen AND ApplicationId=@app AND Code=N'S15_${fixture.marker}')<>1 OR (SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@role AND ScreenId=@screen)<>1 THROW 51680,'QA_FIXTURE_COUNTS_UNEXPECTED',1;
IF EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId IN(@u1,@u2) AND NOT(ApplicationId=@app AND RoleId=@role)) OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId IN(@u1,@u2) AND ApplicationId<>@app) THROW 51681,'QA_FIXTURE_EXTERNAL_REFERENCE',1;
BEGIN TRY BEGIN TRANSACTION; DELETE security.UserRoles WHERE UserId IN(@u1,@u2) AND ApplicationId=@app AND RoleId=@role; DELETE security.ApplicationUsers WHERE UserId IN(@u1,@u2) AND ApplicationId=@app; DELETE security.RoleScreens WHERE RoleId=@role AND ScreenId=@screen; DELETE security.Screens WHERE Id=@screen AND ApplicationId=@app AND Code=N'S15_${fixture.marker}'; DELETE security.Roles WHERE Id=@role AND ApplicationId=@app AND Name=N'SPEC015_${fixture.marker}'; DELETE security.Users WHERE Id IN(@u1,@u2) AND UserName IN(N'qa015_${fixture.marker}',N'qa015b_${fixture.marker}') AND Email LIKE N'%${fixture.marker}@example.invalid'; IF EXISTS(SELECT 1 FROM security.Users WHERE Id IN(@u1,@u2)) OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId IN(@u1,@u2)) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId IN(@u1,@u2)) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@role) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@screen) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@role) THROW 51683,'QA_FIXTURE_CLEANUP_POSTCHECK_FAILED',1; COMMIT; SELECT N'CLEANUP|PASS'; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try { output = execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000 }); }
finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; credential.password=''; }
if (!output.includes('CLEANUP|PASS')) throw new Error('QA_FIXTURE_CLEANUP_NOT_CONFIRMED');
const evidence = { spec:'SPEC015', task:'T021', state:'PASS', action:'exact QA fixture cleanup', database:'MarVirtualDb_Dev', principal:'marvirtual_dev', marker:fixture.marker, deleted:{users:2,memberships:2,userRoles:2,roles:1,screens:1,roleScreens:1}, postcheck:'zero rows remain for all receipt IDs and marker-scoped catalog values', recordedAt:new Date().toISOString() };
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-cleanup-${fixture.marker}.json`);
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:evidence.state, deleted:evidence.deleted, evidence:target }));
