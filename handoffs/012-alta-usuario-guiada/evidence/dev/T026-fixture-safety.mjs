import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdir,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const out=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T026-fixture-safety.json');
const suffix=randomUUID().replaceAll('-','').slice(0,18).toUpperCase();
const roleName=`T26_${suffix}`,screenCode=`T26${suffix}`,route=`/spec012/t026/${suffix.toLowerCase()}`;
const quote=value=>`N'${String(value).replaceAll("'","''")}'`;
const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 identity mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1);
SELECT N'APP',COUNT(*),COALESCE(CONVERT(NVARCHAR(36),(SELECT TOP(1) Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1)),N'') FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1;
SELECT N'COLLISION_ROLE',COUNT(*) FROM security.Roles WHERE ApplicationId=@AppId AND Name=${quote(roleName)};
SELECT N'COLLISION_SCREEN',COUNT(*) FROM security.Screens WHERE ApplicationId=@AppId AND Code=${quote(screenCode)};
SELECT N'FK_ROLE',OBJECT_SCHEMA_NAME(fk.parent_object_id)+N'.'+OBJECT_NAME(fk.parent_object_id),fk.name FROM sys.foreign_keys fk WHERE fk.referenced_object_id=OBJECT_ID(N'security.Roles');
SELECT N'FK_SCREEN',OBJECT_SCHEMA_NAME(fk.parent_object_id)+N'.'+OBJECT_NAME(fk.parent_object_id),fk.name FROM sys.foreign_keys fk WHERE fk.referenced_object_id=OBJECT_ID(N'security.Screens');
SELECT N'UNIQUE_INDEX',t.name,i.name,c.name,ic.key_ordinal
FROM sys.indexes i JOIN sys.tables t ON t.object_id=i.object_id JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
WHERE s.name=N'security' AND t.name IN(N'Roles',N'Screens') AND i.is_unique=1 AND ic.is_included_column=0 ORDER BY t.name,i.name,ic.key_ordinal;`;
const{password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const result=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
const lines=result.error||result.status!==0?[]:String(result.stdout??'').split(/\r?\n/u).map(s=>s.trim()).filter(Boolean);
const app=lines.find(s=>s.startsWith('APP|'))?.split('|')??null;
const roleCollision=Number(lines.find(s=>s.startsWith('COLLISION_ROLE|'))?.split('|')[1]??-1);
const screenCollision=Number(lines.find(s=>s.startsWith('COLLISION_SCREEN|'))?.split('|')[1]??-1);
const foreignKeys=lines.filter(s=>/^FK_(ROLE|SCREEN)\|/u.test(s)).map(s=>{const [kind,table]=s.split('|');return{kind,referencingTable:table};});
const indexRows=lines.filter(s=>s.startsWith('UNIQUE_INDEX|')).map(s=>{const [,table,index,column,keyOrdinal]=s.split('|');return{table,index,column,keyOrdinal:Number(keyOrdinal)};});
const uniqueIndexes=[...new Map(indexRows.map(x=>[`${x.table}|${x.index}`,{table:x.table,index:x.index,columns:indexRows.filter(y=>y.table===x.table&&y.index===x.index).sort((a,b)=>a.keyOrdinal-b.keyOrdinal).map(y=>y.column).join(',')}])).values()];
const appOk=app?.[1]==='1'&&/^[0-9a-f-]{36}$/iu.test(app[2]);
const roleIndex=uniqueIndexes.some(x=>x.table==='Roles'&&/ApplicationId.*Name|Name.*ApplicationId/u.test(x.columns));
const screenIndex=uniqueIndexes.some(x=>x.table==='Screens'&&/ApplicationId.*Code|Code.*ApplicationId/u.test(x.columns));
const safe={schemaVersion:1,caseId:'SPEC012 T026 fixture preparation safety',state:result.error||result.status!==0?'BLOCKED':appOk&&roleCollision===0&&screenCollision===0&&foreignKeys.some(x=>x.kind==='FK_ROLE'&&x.referencingTable==='security.UserRoles')&&foreignKeys.some(x=>x.kind==='FK_ROLE'&&x.referencingTable==='security.RoleScreens')&&foreignKeys.some(x=>x.kind==='FK_SCREEN'&&x.referencingTable==='security.RoleScreens')&&roleIndex&&screenIndex?'PASS':'STOP_BEFORE_WRITE',startedAt:new Date().toISOString(),database:'MarVirtualDb_Dev',principal:'marvirtual_dev',applicationCode:'HINEBA',applicationId:appOk?app[2]:null,syntheticCodes:{roleName,screenCode,route},collisions:{role:roleCollision,screen:screenCollision},foreignKeys,uniqueIndexes,ownershipPlan:['Insert Role under HINEBA with unique synthetic Name','Insert active Screen under HINEBA with unique synthetic Code/Route','Insert exactly one RoleScreens mapping','Verify selected ApplicationId and IDs by readback','Cleanup transaction checks exact IDs/codes/app, no UserRoles grants, removes mapping before Role and Screen','No User is created in preparation']};
await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});
await writeFile(out,`${JSON.stringify(safe,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:safe.state,evidence:out,applicationCode:safe.applicationCode,roleName,screenCode,route,collisions:safe.collisions,foreignKeys,uniqueIndexes}));
if(safe.state!=='PASS')process.exitCode=1;
