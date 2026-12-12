import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const run = promisify(execFile);
const secretPath = resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env');
const credential = await readDatabaseCredential(secretPath, 'DB-DEV');

try {
  if (credential.userName !== 'marvirtual_dev') throw new Error('EXPECTED_PRINCIPAL_MISMATCH');
  const { stdout } = await run('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', credential.userName, '-d', 'MarVirtualDb_Dev', '-b',
    '-Q', "SET NOCOUNT ON; SELECT CONCAT('AC06_PREFLIGHT|',DB_NAME(),'|',USER_NAME(),'|',SUSER_SNAME());",
  ], {
    env: { ...process.env, SQLCMDPASSWORD: credential.password },
    windowsHide: true,
    encoding: 'utf8',
    timeout: 30000,
  });
  const markers = stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => /^AC06_PREFLIGHT\|/u.test(line));
  const pass = markers.length === 1 && markers[0] === 'AC06_PREFLIGHT|MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev';
  process.stdout.write(pass ? 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev\n' : 'SQL_PREFLIGHT=BLOCKED RESULT_MISMATCH\n');
  if (!pass) process.exitCode = 1;
} catch {
  process.stdout.write('SQL_PREFLIGHT=BLOCKED EXECUTION_FAILED\n');
  process.exitCode = 1;
} finally {
  credential.userName = '';
  credential.password = '';
}
