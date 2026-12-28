import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', [
  '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-i',
  new URL('./spec012-ddl-rollback-check.sql', import.meta.url).pathname.replace(/^\//u, '').replaceAll('/', '\\'),
], { env, encoding:'utf8', windowsHide:true, timeout:90000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
const hasAbsent = output.includes('ROLLBACK_TABLE_ABSENT') && output.includes('ROLLBACK_PROCEDURE_ABSENT');
console.log(JSON.stringify({ state:!result.error && result.status === 0 && hasAbsent ? 'PASS' : 'FAIL', exitCode:result.status ?? null, rollbackObjectsAbsent:hasAbsent, error:result.error?.code ?? null }));
if (result.error || result.status !== 0 || !hasAbsent) process.exitCode = 1;
