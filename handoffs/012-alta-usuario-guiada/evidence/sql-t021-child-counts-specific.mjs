import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const uid='c06393ab-cbb4-49b9-ae56-ef0249bd088f';
const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
DECLARE @u UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,N'${uid}');
SELECT
 (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@u) AS RefreshRows,
 (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@u AND RevokedAt IS NOT NULL) AS RevokedRefreshRows,
 (SELECT COUNT(*) FROM security.PasswordRecoveryCodes WHERE UserId=@u) AS RecoveryRows,
 (SELECT COUNT(*) FROM security.UserExternalIdentities WHERE UserId=@u) AS ExternalIdentityRows,
 (SELECT COUNT(*) FROM security.DeviceRegistrations WHERE UserId=@u) AS DeviceRows,
 (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE OwnerUserId=@u) AS ChatConversationRows,
 (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversationContext WHERE OwnerUserId=@u) AS ChatContextRows,
 (SELECT COUNT(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@u) AS ScreenOperationRows,
 (SELECT COUNT(*) FROM REFA.Cart WHERE users_id=@u) AS RefaCartRows,
 (SELECT COUNT(*) FROM REVANNCHA.Member WHERE UserId=@u) AS RevanchaMemberRows,
 (SELECT COUNT(*) FROM RUTTO.Operador WHERE UserId=@u) AS RuttoOperatorRows;`;
const {password}=await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const result=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(result.error||result.status!==0){console.log(JSON.stringify({state:'BLOCKED',exitCode:result.status??null,error:result.error?.code??'SQLCMD_FAILED'}));process.exitCode=1;}
else{const rows=String(result.stdout??'').split(/\r?\n/).map(s=>s.trim()).filter(s=>/^\d+(\|\d+){10}$/.test(s));console.log(JSON.stringify({state:rows.length===1?'PASS':rows.length?'AMBIGUOUS':'NOT_FOUND',rows}));}
