import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', [
  '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-i',
  'D:\\Proyectos\\API_dev\\DataBase\\RAG-MarVirtual\\SPEC012\\001_UserRegistration.sql',
], { env, encoding:'utf8', windowsHide:true, timeout:90000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
console.log(JSON.stringify({ state:!result.error && result.status === 0 ? 'APPLIED' : 'FAILED', exitCode:result.status ?? null, error:result.error?.code ?? null }));
if (result.error || result.status !== 0) process.exitCode = 1;
