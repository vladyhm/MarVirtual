import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const run = promisify(execFile);
const secretPath = resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env');
const credential = await readDatabaseCredential(secretPath, 'DB-DEV');
const syntheticName = 'SPEC009 AC06 e4d12943228649b4a3aff7fb';
const query = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'AC06_BASELINE|BLOCKED|DB_CONTEXT'; RETURN; END;
SELECT 'AC06_BASELINE|CODE='+CONVERT(VARCHAR(12),SUM(CASE WHEN Code=N'HINEBA' THEN 1 ELSE 0 END))
 +'|NAME='+CONVERT(VARCHAR(12),SUM(CASE WHEN Name=N'${syntheticName.replaceAll("'", "''")}' THEN 1 ELSE 0 END))
FROM security.Applications WHERE Code=N'HINEBA' OR Name=N'${syntheticName.replaceAll("'", "''")}';`;

try {
  if (credential.userName !== 'marvirtual_dev') throw new Error('EXPECTED_PRINCIPAL_MISMATCH');
  const { stdout } = await run('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', credential.userName, '-d', 'MarVirtualDb_Dev', '-b', '-Q', query,
  ], { env: { ...process.env, SQLCMDPASSWORD: credential.password }, windowsHide: true, encoding: 'utf8', timeout: 30000 });
  const markers = stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => /^AC06_BASELINE\|/u.test(line));
  const pass = markers.length === 1 && markers[0] === 'AC06_BASELINE|CODE=1|NAME=0';
  process.stdout.write(pass ? 'BASELINE=PASS HINEBA_MATCH=1 SYNTHETIC_NAME_MATCH=0\n' : 'BASELINE=BLOCKED RESULT_MISMATCH\n');
  if (!pass) process.exitCode = 1;
} catch {
  process.stdout.write('BASELINE=BLOCKED EXECUTION_FAILED\n');
  process.exitCode = 1;
} finally {
  credential.userName = '';
  credential.password = '';
}
