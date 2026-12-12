import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential, readIdentity } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../');
const secretPath = resolve(projectRoot, '.secrets/Credenciales.env');
const sqlPath = resolve(projectRoot, 'handoffs/009-alta-aplicacion-guiada/evidence/T016-application-expiry-owned-20261209.sql');
const result = { scenario: 'AC-009-26-APPLICATION', stage: 'credential-read', sqlcmdExitCode: null, result: null, sqlMessages: [], errorCode: null };
let credential;
let identity;
let childEnv;
try {
  [credential, identity] = await Promise.all([
    readDatabaseCredential(secretPath, 'DB-DEV'),
    readIdentity(secretPath, 'A-CHAT'),
  ]);
  if (credential.userName !== 'marvirtual_dev' || identity.applicationCode !== 'ELFARO' ||
      typeof identity.userName !== 'string' || !/^[A-Za-z0-9@._+-]+$/u.test(identity.userName)) {
    result.stage = 'identity-gate';
    result.errorCode = 'IDENTITY_GUARD_FAILED';
    process.stdout.write(`${JSON.stringify(result)}\n`);
    process.exitCode = 3;
  } else {
    const source = await readFile(sqlPath, 'utf8');
    const token = '$(QaUserName)';
    if (source.split(token).length !== 2) throw new Error('SQL_TEMPLATE_GUARD_FAILED');
    const sql = source.replace(token, identity.userName.replaceAll("'", "''"));
    const args = ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','45'];
    childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
    result.stage = 'sqlcmd';
    const child = spawn('sqlcmd.exe', args, { windowsHide: true, stdio: ['pipe','pipe','pipe'], env: childEnv });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', value => { stdout += value; });
    child.stderr.on('data', value => { stderr += value; });
    child.stdin.end(sql);
    const exitCode = await new Promise((resolveExit, reject) => {
      child.once('error', reject);
      child.once('close', code => resolveExit(code ?? 1));
    });
    result.sqlcmdExitCode = exitCode;
    const combined = `${stdout}\n${stderr}`;
    const markers = combined.split(/\r?\n/u).map(line => line.trim()).filter(line => /^T016_RESULT=/u.test(line));
    const valid = markers.find(line => /^T016_RESULT=PASS\|BEFORE=OPEN\|AT_DEADLINE=EXPIRED\|CAPTURE_BLOCK=PASS\|SAVE_BLOCK=PASS\|DRAFT_PRESERVED=PASS\|HISTORY_PRESERVED=PASS\|CANCEL=DELETED\|RESET=PASS$/u.test(line) || /^T016_RESULT=FAIL\|ERROR=[A-Z0-9_]+\|RESET=(?:CLEAN|INCOMPLETE)$/u.test(line) || /^T016_RESULT=BLOCKED\|[A-Z_]+$/u.test(line));
    result.result = valid ?? (markers.length ? 'RESULT_MARKER_INVALID' : 'RESULT_MARKER_NOT_FOUND');
    result.sqlMessages = [...new Set([...combined.matchAll(/\bMsg\s+(\d{1,5})\b/gu)].map(match => Number(match[1])))];
    stdout = '';
    stderr = '';
    if (exitCode !== 0 || result.result !== 'T016_RESULT=PASS|BEFORE=OPEN|AT_DEADLINE=EXPIRED|CAPTURE_BLOCK=PASS|SAVE_BLOCK=PASS|DRAFT_PRESERVED=PASS|HISTORY_PRESERVED=PASS|CANCEL=DELETED|RESET=PASS') process.exitCode = 2;
  }
} catch (error) {
  result.errorCode = ['ENOENT','EACCES','ETIMEDOUT','ECONNRESET','ECONNREFUSED','EPIPE','SQL_TEMPLATE_GUARD_FAILED'].includes(error?.code ?? error?.message)
    ? (error?.code ?? error?.message) : 'RUNNER_FAILED';
  process.exitCode = 3;
} finally {
  if (credential) credential.password = '';
  if (identity) identity.password = '';
  if (childEnv?.SQLCMDPASSWORD) childEnv.SQLCMDPASSWORD = '';
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
}
process.stdout.write(`${JSON.stringify(result)}\n`);
