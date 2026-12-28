import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
const root=resolve(fileURLToPath(new URL('../../../',import.meta.url)));
const query=`SET NOCOUNT ON; SET LOCK_TIMEOUT 3000; IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51281,'T018 inspect destination mismatch.',1; SELECT N'OP|'+CONVERT(NVARCHAR(36),o.OperationId)+N'|'+o.Status+N'|'+COALESCE(CONVERT(NVARCHAR(20),o.ResultRoleId),N'NULL')+N'|'+o.Name FROM MARVIRTUAL.RoleRegistrationOperations o JOIN security.Users u ON u.Id=o.OperatorUserId JOIN security.Applications a ON a.Id=o.OperatorApplicationId WHERE u.Email=N'vladyhm@gmail.com' AND a.Code=N'ELFARO' AND o.CreatedAtUtc>=N'2026-12-12T18:15:00' AND o.Name LIKE N'SPEC011QA_RACE_%'; SELECT N'ROLE|'+CONVERT(NVARCHAR(20),r.Id)+N'|'+r.Name FROM security.Roles r WHERE r.ApplicationId='A22F433E-F36B-1410-89C6-007ABD9C3A9B' AND r.Name LIKE N'SPEC011QA_RACE_%';`;
const secret=await readDatabaseCredential(resolve(root,'.secrets/Credenciales.env'),'DB-DEV'); const env={...process.env,SQLCMDPASSWORD:secret.password}; secret.password='';
const result=spawnSync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r','1','-h','-1','-W','-s','|','-Q',query],{env,encoding:'utf8',windowsHide:true,timeout:8000,maxBuffer:65536}); delete env.SQLCMDPASSWORD;
if(result.error||result.status!==0){process.stderr.write(`INSPECT=FAILED EXIT=${result.status??'NONE'} ERROR=${result.error?.code??'SQL_ERROR'}\n`);process.exit(1);}
const lines=result.stdout.split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^(OP|ROLE)\|/u.test(x));
const safe={readAtUtc:new Date().toISOString(),rows:lines};
await writeFile(resolve(root,'handoffs/011-alta-rol-guiada/evidence/T018-race-recovery.json'),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
process.stdout.write(`T018_RECOVERY_ROWS=${lines.length}\n`);
