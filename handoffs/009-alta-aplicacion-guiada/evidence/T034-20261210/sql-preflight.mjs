import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
let credential;
let childEnv;

try {
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const query = 'SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;';
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
    '-b', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  const match = stdout.split(/\r?\n/).some(line => /^\s*MarVirtualDb_Dev\s*\|\s*marvirtual_dev\s*$/.test(line));
  if (!match) throw new Error('SQL_PREFLIGHT_IDENTITY_MISMATCH');
  process.stdout.write('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0\n');
} catch (error) {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  const code = typeof error?.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : 'PREFLIGHT_FAILED';
  process.stderr.write(`SQL_PREFLIGHT=FAIL CODE=${code}\n`);
  process.exitCode = 1;
} finally {
  if (credential) credential.password = '';
}
