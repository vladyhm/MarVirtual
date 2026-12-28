import{spawnSync}from'node:child_process';import{readDatabaseCredential}from'../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const{password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const sql=`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 identity mismatch.',1;
SELECT CONVERT(NVARCHAR(36),OperationId),CONVERT(NVARCHAR(36),ConversationId),CONVERT(NVARCHAR(36),ViewId),Revision,Status,CurrentStep,CONVERT(VARCHAR(33),CreatedAtUtc,126),Email,ResultUserId
FROM MARVIRTUAL.UserRegistrationOperations WHERE CreatedAtUtc>=CONVERT(DATETIME2(3),'2026-12-14T04:25:07.000') AND CreatedAtUtc<CONVERT(DATETIME2(3),'2026-12-14T04:25:12.000') AND Status='PENDING' AND Email IS NULL AND TargetApplicationId IS NULL AND TargetRoleId IS NULL ORDER BY CreatedAtUtc;
`;
const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(r.error||r.status!==0){console.log(JSON.stringify({state:'BLOCKED',code:r.error?.code??'SQLCMD_FAILED'}));process.exitCode=1}else{const rows=String(r.stdout??'').split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^[0-9a-f-]{36}\|/iu.test(x));console.log(JSON.stringify({state:rows.length===1?'UNIQUE_CANDIDATE':rows.length?'AMBIGUOUS':'NONE',count:rows.length,rows}));}
