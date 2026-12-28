import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const fixture = JSON.parse(await readFile(process.argv[2], 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.state !== 'READY_FOR_TP015_01_02') throw new Error('FIXTURE_NOT_READY');
const q = `
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @u1 UNIQUEIDENTIFIER='${fixture.userIdWithMembership}', @u2 UNIQUEIDENTIFIER='${fixture.userIdWithoutMembership}', @app UNIQUEIDENTIFIER='${fixture.applicationId}', @role INT=${fixture.roleId}, @screen INT=${fixture.screenId}, @m NVARCHAR(32)=N'${fixture.marker}';
DECLARE @users int=(SELECT COUNT(*) FROM security.Users WHERE Id IN(@u1,@u2));
DECLARE @memberships int=(SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId IN(@u1,@u2) AND IsActive=1);
DECLARE @userRoles int=(SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@app AND RoleId=@role AND UserId IN(@u1,@u2));
DECLARE @screens int=(SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE rs.RoleId=@role AND s.Id=@screen AND s.ApplicationId=@app AND s.IsActive=1);
DECLARE @profiles int=(SELECT COUNT(*) FROM security.Users WHERE (Id=@u1 AND UserName=N'qa015_'+@m AND Email=N'spec015_'+@m+N'@example.invalid' AND Name=N'QA SPEC015 '+@m AND Phone=N'5550000151' AND CompanyId IS NULL AND SalesActivationStatus=1 AND EmailActivated=1) OR (Id=@u2 AND UserName=N'qa015b_'+@m AND Email=N'spec015b_'+@m+N'@example.invalid' AND Name=N'QA SPEC015 B '+@m AND Phone=N'5550000152' AND CompanyId IS NULL AND SalesActivationStatus=1 AND EmailActivated=1));
IF @users<>2 OR @memberships<>2 OR @userRoles<>2 OR @screens<>1 OR @profiles<>2 THROW 51610,'T020_POSTCHECK_FAILED',1;
SELECT CONCAT(N'POSTCHECK|',@users,N'|',@memberships,N'|',@userRoles,N'|',@screens,N'|',@profiles) AS Result;
`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try { output = execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q], { env, encoding:'utf8', windowsHide:true, timeout:30000 }); }
finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; credential.password=''; }
const line = output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('POSTCHECK|'));
if (!line) throw new Error('POSTCHECK_RECEIPT_MISSING');
const [,users,memberships,userRoles,screens,profiles] = line.split('|').map(Number);
const evidence = { spec:'SPEC015',task:'T020',fixture:fixture.marker,database:'MarVirtualDb_Dev',principal:'marvirtual_dev',state:'PASS',counts:{users,memberships,userRoles,activeRoleScreens:screens,unchangedSyntheticProfiles:profiles},savedAt:new Date().toISOString() };
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T020-postcheck-${fixture.marker}.json`);
await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:evidence.state,counts:evidence.counts,evidence:target}));
