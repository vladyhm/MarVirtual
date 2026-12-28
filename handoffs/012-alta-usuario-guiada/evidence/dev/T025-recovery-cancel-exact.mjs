import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const dir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev');
const out = resolve(dir, 'T025-recovery-cancel-exact-result.json');
const op = { operationId: 'f31c30a4-5476-4910-b36c-3e0d50ee7f7d', conversationId: '16a89c83-c5b1-4a00-9073-4b4077843a62', viewId: 'd9fca65b-99a2-469f-8595-2baa4084ed1c', revision: 1 };
const safe = { schemaVersion: 1, caseId: 'T025 exact recovery cancel after post-capture UI assertion failed', operation: op, state: 'RUNNING' };
const persist = async () => { await mkdir(dir, { recursive: true }); await writeFile(out, JSON.stringify(safe, null, 2) + '\n'); };
async function sql(query) {
  const { password } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: password };
  const r = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
  env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD;
  return r.error || r.status !== 0 ? { ok:false, code:r.error?.code ?? 'SQLCMD_FAILED' } : { ok:true, stdout:String(r.stdout ?? '') };
}
try {
  const before = await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;SELECT Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END,CASE WHEN Email IS NULL THEN 0 ELSE 1 END FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${op.operationId}' AND ConversationId='${op.conversationId}' AND ViewId='${op.viewId}';`);
  if (!before.ok) throw new Error(`PRECHECK_${before.code}`);
  const pre = before.stdout.replaceAll('\r','').split('\n').map(x=>x.trim()).filter(Boolean).find(x=>/^(PENDING|CANCELLED|COMMITTED|EXPIRED)\|/u.test(x));
  safe.precheck = pre ?? 'NO_EXACT_ROW';
  await persist();
  if (!pre?.startsWith('PENDING|')) throw new Error('EXACT_OPERATION_NOT_PENDING');
  await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints:['POST /api/RAG-MarVirtual/user-registration/v1/cancel'] }, async (page, session) => {
    safe.authentication = session.authentication; safe.loginStatus = session.loginStatus;
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
    const c = await page.evaluate(async state => {
      const component = window.ng.getComponent(document.querySelector('app-access-admin-page'));
      const result = await component.userRegistrationApi.cancel(state);
      return { status:result.status, currentStep:result.currentStep, sameOperation:result.operationId.toLowerCase()===state.operationId.toLowerCase() };
    }, op);
    safe.cancel = c;
  });
  const after = await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;SELECT Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END,CASE WHEN Email IS NULL THEN 0 ELSE 1 END FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${op.operationId}' AND ConversationId='${op.conversationId}' AND ViewId='${op.viewId}';SELECT COUNT(*) FROM security.Users WHERE Id=(SELECT ResultUserId FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${op.operationId}') AND Email IS NOT NULL;`);
  if (!after.ok) throw new Error(`POSTCHECK_${after.code}`);
  const lines=after.stdout.replaceAll('\r','').split('\n').map(x=>x.trim()).filter(Boolean);const row=lines.find(x=>/^(PENDING|CANCELLED|COMMITTED|EXPIRED)\|/u.test(x))?.split('|')??[];
  safe.postcheck={status:row[0]??null,stage:row[1]??null,hasResultUser:row[2]==='1',hasEmail:row[3]==='1',resultUserEmailRows:Number(lines.at(-1))};
  safe.state=row[0]==='CANCELLED'&&row[2]==='0'&&row[3]==='0'&&lines.at(-1)==='0'&&safe.cancel?.sameOperation?'CANCELLED_EXACT_POSTCHECK_ZERO':'PARTIAL';
} catch (e) { safe.state='PARTIAL'; safe.failureCode=/^[A-Z0-9_:-]{1,80}$/u.test(String(e?.message??''))?String(e.message):'SANITIZED_FAILURE'; }
safe.completedAt=new Date().toISOString();await persist();
console.log(JSON.stringify({ state:safe.state, failureCode:safe.failureCode??null, precheck:safe.precheck??null, cancel:safe.cancel??null, postcheck:safe.postcheck??null, evidence:out, sha256:createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase() }));
if (safe.state!=='CANCELLED_EXACT_POSTCHECK_ZERO') process.exitCode=1;
