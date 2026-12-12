import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

let credential;
let childEnv;
try {
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const query = `SET NOCOUNT ON; SELECT (SELECT COUNT(*) FROM security.Applications a JOIN security.Screens s ON s.ApplicationId=a.Id WHERE a.IsActive=1 AND s.IsActive=1 AND (UPPER(a.Code)=N'RUTTO' OR UPPER(a.Name)=N'RUTTO WEB')) AS ActiveScreenCount, JSON_QUERY((SELECT s.Code,s.Title,s.Route FROM security.Applications a JOIN security.Screens s ON s.ApplicationId=a.Id WHERE a.IsActive=1 AND s.IsActive=1 AND (UPPER(a.Code)=N'RUTTO' OR UPPER(a.Name)=N'RUTTO WEB') ORDER BY s.Code FOR JSON PATH, INCLUDE_NULL_VALUES)) AS ActiveScreens FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;`;
  const output = execFileSync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-y','0','-w','65535','-Q',query], { env: childEnv, encoding: 'utf8', timeout: 30000 });
  const json = output.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('{') && line.endsWith('}'));
  if (!json) throw new Error('JSON_RESULT_NOT_FOUND');
  const result = JSON.parse(json);
  if (!Number.isInteger(result.ActiveScreenCount) || (result.ActiveScreenCount === 0 && result.ActiveScreens !== null && result.ActiveScreens !== '[]')) throw new Error('RESULT_SHAPE_INVALID');
  process.stdout.write(`T040_READ=PASS ACTIVE_SCREEN_COUNT=${result.ActiveScreenCount} DETAILS=${JSON.stringify(result.ActiveScreens ?? [])}\n`);
} catch (error) {
  const code = typeof error?.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : 'READ_FAILED';
  process.stderr.write(`T040_READ=FAIL CODE=${code}\n`);
  process.exitCode = 1;
} finally {
  if (childEnv) { childEnv.SQLCMDPASSWORD = ''; delete childEnv.SQLCMDPASSWORD; }
  childEnv = undefined;
  if (credential) credential.password = '';
}
