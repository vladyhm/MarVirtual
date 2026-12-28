import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const root = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const roleName = 'SPEC011QA_ROLE_20261212172931_B6F6A2';
const query = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51171,'T015 state reader destination mismatch.',1; SELECT CONVERT(VARCHAR(36),o.OperationId)+'|'+CONVERT(VARCHAR(36),o.ConversationId)+'|'+CONVERT(VARCHAR(36),o.ViewId)+'|'+o.Status+'|'+o.CurrentStep+'|'+CONVERT(VARCHAR(20),o.Revision)+'|'+COALESCE(CONVERT(VARCHAR(20),o.ResultRoleId),'NULL')+'|'+CONVERT(VARCHAR(10),COUNT(r.Id)) FROM MARVIRTUAL.RoleRegistrationOperations o JOIN security.Users u ON u.Id=o.OperatorUserId JOIN security.Applications sessionApp ON sessionApp.Id=o.OperatorApplicationId LEFT JOIN security.Roles r ON r.ApplicationId=o.TargetApplicationId AND r.Name=o.Name WHERE u.Email=N'vladyhm@gmail.com' AND sessionApp.Code=N'ELFARO' AND o.Name=N'${roleName}' AND o.CreatedAtUtc>='2026-12-12T17:50:00' GROUP BY o.OperationId,o.ConversationId,o.ViewId,o.Status,o.CurrentStep,o.Revision,o.ResultRoleId;`;
const secret = await readDatabaseCredential(resolve(root, '.secrets/Credenciales.env'), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: secret.password };
secret.password = '';
const result = spawnSync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r','1','-h','-1','-W','-s','|','-Q',query], { env, encoding:'utf8', windowsHide:true, maxBuffer: 256*1024 });
delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) { process.stderr.write(`T015_STATE_READ=FAILED EXIT=${result.status ?? 'NONE'} ERROR=${result.error?.code ?? 'SQL_ERROR'}\n`); process.exit(result.status ?? 70); }
const lines = result.stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
if (lines.length !== 1) { process.stderr.write(`T015_STATE_READ=AMBIGUOUS ROWS=${lines.length}\n`); process.exit(65); }
const fields = lines[0].split('|');
if (fields.length !== 8 || !guid.test(fields[0]) || !guid.test(fields[1]) || !guid.test(fields[2]) || !['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(fields[3]) || !['APPLICATION','NAME','DESCRIPTION','REVIEW','DONE'].includes(fields[4]) || !/^\d+$/u.test(fields[5]) || !/^(?:NULL|\d+)$/u.test(fields[6]) || !/^\d+$/u.test(fields[7])) { process.stderr.write('T015_STATE_READ=UNSAFE_ROW_FORMAT\n'); process.exit(66); }
const safe = { readAtUtc: new Date().toISOString(), caseId: 'AC-011-01', roleName, operationId: fields[0], conversationId: fields[1], viewId: fields[2], status: fields[3], currentStep: fields[4], revision: Number(fields[5]), resultRoleId: fields[6] === 'NULL' ? null : Number(fields[6]), exactRoleCount: Number(fields[7]) };
await writeFile(resolve(root, 'handoffs/011-alta-rol-guiada/evidence/T015-state-recovery.json'), `${JSON.stringify(safe, null, 2)}\n`, { flag:'wx' });
process.stdout.write(`T015_STATE_READ=1 STATUS=${safe.status} STEP=${safe.currentStep} ROLE_COUNT=${safe.exactRoleCount} RESULT_ID=${safe.resultRoleId ?? 'NONE'}\n`);
