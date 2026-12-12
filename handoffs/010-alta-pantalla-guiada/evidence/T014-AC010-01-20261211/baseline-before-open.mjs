import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const appCode = 'HINEBA';
const suffix = randomUUID().replaceAll('-', '').toUpperCase();
const code = `QA010_${suffix}`;
const route = `/__qa/spec010/t014/${suffix.toLowerCase()}`;
const quote = value => value.replaceAll("'", "''");
const query = `SET NOCOUNT ON;
DECLARE @AppCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1);
DECLARE @AppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1);
SELECT CONCAT(N'APP|',@AppCount,N'|',COALESCE(CONVERT(varchar(36),@AppId),N''));
SELECT CONCAT(N'SCREEN_COLLISION|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@AppId AND (Code=N'${quote(code)}' OR Route=N'${quote(route)}')));
SELECT CONCAT(N'ROLESCREEN_COLLISION|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@AppId AND (s.Code=N'${quote(code)}' OR s.Route=N'${quote(route)}')));
SELECT CONCAT(N'OPERATION_COLLISION|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@AppId AND (Code=N'${quote(code)}' OR Route=N'${quote(route)}')));`;

let credential;
let env;
try {
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  env = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query,
  ], { env, windowsHide:true, encoding:'utf8', timeout:30000, maxBuffer:1024*1024 });
  const rows = stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
  const app = rows.find(line => line.startsWith('APP|'))?.split('|');
  const screen = rows.find(line => line.startsWith('SCREEN_COLLISION|'))?.split('|');
  const role = rows.find(line => line.startsWith('ROLESCREEN_COLLISION|'))?.split('|');
  const operation = rows.find(line => line.startsWith('OPERATION_COLLISION|'))?.split('|');
  if (!app || app.length !== 3 || app[1] !== '1' || !/^[0-9a-f-]{36}$/iu.test(app[2])) throw new Error('ACTIVE_APPLICATION_NOT_UNIQUE');
  if (screen?.[1] !== '0' || role?.[1] !== '0' || operation?.[1] !== '0') throw new Error('SYNTHETIC_BASELINE_COLLISION');
  process.stdout.write(`BASELINE=PASS APP=HINEBA APP_ID=${app[2].slice(0,8)}-…-${app[2].slice(-12)} ACTIVE_COUNT=1 SCREEN=0 ROLESCREEN=0 OPERATION=0 CODE_LENGTH=${code.length} ROUTE_LENGTH=${route.length}\n`);
  process.stdout.write(`FIXTURE_CODE=${code} FIXTURE_ROUTE=${route}\n`);
} catch (error) {
  const codeName = typeof error?.code === 'string' && /^[A-Z0-9_]{1,32}$/u.test(error.code) ? error.code : 'BASELINE_FAILED';
  process.stderr.write(`BASELINE=FAIL CODE=${codeName}\n`);
  process.exitCode = 1;
} finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
}
