import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const query=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; SELECT r.Id AS RoleId,r.Name AS RoleName,a.Code AS ApplicationCode,a.Name AS ApplicationName,a.IsActive AS ApplicationActive,COUNT(DISTINCT CASE WHEN s.IsActive=1 THEN s.Id END) AS ActiveScreens FROM security.Roles r JOIN security.Applications a ON a.Id=r.ApplicationId LEFT JOIN security.RoleScreens rs ON rs.RoleId=r.Id LEFT JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=r.ApplicationId WHERE r.Name LIKE N'%Operador%' OR a.Code=N'RUTTO' GROUP BY r.Id,r.Name,a.Code,a.Name,a.IsActive ORDER BY a.Code,r.Name,r.Id;`;
const credential=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');
const env={...process.env,SQLCMDPASSWORD:credential.password};
let output;
try{output=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-h','-1','-Q',query],{env,encoding:'utf8',windowsHide:true,timeout:30000});}
finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;credential.password='';}
const rows=output.split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
const target=resolve('handoffs/015-ligue-usuario-rol/evidence','T021-role-catalog-readonly.json');
await writeFile(target,`${JSON.stringify({spec:'SPEC015',task:'T021',state:'READ_ONLY_DIAGNOSTIC',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',query:'Roles whose name contains Operador plus all roles for application code RUTTO; active screen counts, no user data.',rows,recordedAt:new Date().toISOString()},null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:'READ_ONLY_DIAGNOSTIC',rows,evidence:target}));
