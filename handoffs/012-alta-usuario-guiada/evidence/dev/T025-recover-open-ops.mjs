import { createHash, randomUUID } from 'node:crypto';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const evidenceDir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev');
const output = resolve(evidenceDir, 'T025-recover-open-ops-result.json');
const api = '/api/RAG-MarVirtual/user-registration/v1';
const allowedEndpoints = [`POST ${api}/cancel`, `POST ${api}/status`];
const safe = { schemaVersion: 1, caseId: 'T025 cleanup exacto de operación propia', state: 'RUNNING', sqlIdentity: 'DEV_CONFIRMED' };

function sqlRows() {
  return (async () => {
    const { password } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
    const query = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
      SELECT CONVERT(NVARCHAR(36),OperationId),CONVERT(NVARCHAR(36),ConversationId),CONVERT(NVARCHAR(36),ViewId),Revision,Status,CurrentStep
      FROM MARVIRTUAL.UserRegistrationOperations
      WHERE Email LIKE N'spec012-t025-%@example.invalid' AND Status='PENDING'
      ORDER BY CreatedAtUtc;`;
    const env = { ...process.env, SQLCMDPASSWORD: password };
    const r = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
    env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
    if (r.error || r.status !== 0) throw new Error(`RECOVERY_SQL_${r.error?.code ?? 'FAILED'}`);
    return String(r.stdout ?? '').split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^[0-9a-f-]{36}\|[0-9a-f-]{36}\|[0-9a-f-]{36}\|\d+\|PENDING\|/iu.test(x)).map(x=>{
      const [operationId,conversationId,viewId,revision,status,currentStep]=x.split('|');
      return {operationId,conversationId,viewId,revision:Number(revision),status,currentStep};
    });
  })();
}
async function call(page,path,body,bearer){
  return page.evaluate(async({path,body,bearer})=>{const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify(body),cache:'no-store',redirect:'manual'});let json=null;try{json=await response.json()}catch{}return{status:response.status,body:json}}, {path,body,bearer});
}

const ownOperations = await sqlRows();
safe.discoveredCount = ownOperations.length;
if (ownOperations.length > 3) throw new Error('OWN_OPERATION_COUNT_EXCEEDS_EXPECTED');
if (!ownOperations.length) {
  safe.state = 'NO_PENDING_OWN_OPERATIONS';
} else {
  let bearer='';
  await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
    safe.session={authentication:session.authentication,loginStatus:session.loginStatus};
    page.on('request',request=>{if(!bearer&&request.url().startsWith('http://localhost:4200/api/'))bearer=request.headers()['authorization']??'';});
    await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
    await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
    const deadline=Date.now()+10000;while(!bearer&&Date.now()<deadline)await new Promise(r=>setTimeout(r,100));
    if(!/^Bearer\s+\S+$/u.test(bearer))throw new Error('AUTH_BEARER_NOT_OBSERVED');
    safe.operations=[];
    for(const op of ownOperations){
      const body={operationId:op.operationId,conversationId:op.conversationId,viewId:op.viewId,revision:op.revision};
      const response=await call(page,`${api}/cancel`,body,bearer);
      const exact=response.status===200&&response.body?.status==='CANCELLED'&&response.body?.operationId===op.operationId;
      safe.operations.push({...op,cancelHttp:response.status,cancelState:response.body?.status??null,exactOperation:exact});
      if(!exact)throw new Error('EXACT_CANCEL_FAILED');
    }
  });
  safe.state='OWN_OPERATIONS_CANCELLED_EXACTLY';
}
safe.completedAt=new Date().toISOString();
await mkdir(evidenceDir,{recursive:true});
await writeFile(output,`${JSON.stringify(safe,null,2)}\n`,{flag:'wx'});
const digest=createHash('sha256').update(await readFile(output)).digest('hex').toUpperCase();
console.log(JSON.stringify({state:safe.state,discoveredCount:safe.discoveredCount,cancelledCount:safe.operations?.filter(x=>x.exactOperation).length??0,evidence:output,sha256:digest}));
