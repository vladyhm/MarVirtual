import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const sql = `SET PARSEONLY ON;\n${await readFile(new URL('./sql-t021-cleanup.sql', import.meta.url), 'utf8')}`;
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-Q',sql],
  { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
const errorText = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
const sqlErrorNumber = Number(errorText.match(/Msg\s+(\d+)/i)?.[1] ?? 0) || null;
console.log(JSON.stringify({state:result.error||result.status!==0?'PARSE_FAILED':'PARSE_PASS',exitCode:result.status??null,sqlErrorNumber}));
if(result.error||result.status!==0)process.exitCode=1;
