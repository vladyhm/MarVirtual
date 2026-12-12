import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-02');
const privatePath = resolve(tmpdir(), 'spec010-t019-boundary-attempt-02-correlation.json');
const receiptPath = resolve(dir, 'postcheck-exact.json');
const execFileAsync = promisify(execFile);
const privateData = JSON.parse(await readFile(privatePath, 'utf8'));
const { ids, applicationId, code80, route200 } = privateData;
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
if (!ids || !Object.values(ids).every(guid) || !guid(applicationId) || typeof code80 !== 'string' || typeof route200 !== 'string') throw new Error('CORRELATION_SHAPE_INVALID');
const quote = value => value.replaceAll("'", "''");
const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
credential.password = '';
const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.applicationId ?? applicationId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'POSTCHECK_EXACT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${quote(code80)}' OR Route=N'${quote(route200)}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${quote(code80)}' OR s.Route=N'${quote(route200)}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
try {
  const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query], { env, windowsHide:true, encoding:'utf8', timeout:30000, maxBuffer:1024*1024 });
  const line = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK_EXACT|')) ?? 'NO_POSTCHECK_ROW';
  const counts = line.startsWith('POSTCHECK_EXACT|') ? line.slice('POSTCHECK_EXACT|'.length).split('|').map(Number) : [];
  const result = { observedAtUtc:new Date().toISOString(), preflight:'PASS_IN_SAME_ATTEMPT', postcheck:line, cancelledResultNull:counts[0] === 1, noScreen:counts[1] === 0, noRoleScreens:counts[2] === 0, noConversation:counts[3] === 0, noMessages:counts[4] === 0, pass:counts.length === 5 && counts[0] === 1 && counts.slice(1).every(value => value === 0) };
  result.sha256 = createHash('sha256').update(JSON.stringify(result)).digest('hex');
  await writeFile(receiptPath, `${JSON.stringify(result,null,2)}\n`, { flag:'wx' });
  process.stdout.write(`${JSON.stringify(result)}\n`);
  if (result.pass) await unlink(privatePath).catch(() => undefined);
} finally {
  delete env.SQLCMDPASSWORD;
}
