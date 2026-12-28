import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const resultPath = resolve('handoffs/014-ligue-rol-pantalla/evidence/DEV-T021-composite-search-result-r3.json');
const sql = `SET NOCOUNT ON;
CREATE TABLE #Roles(RoleId INT, Name NVARCHAR(MAX), Description NVARCHAR(MAX) NULL, ApplicationId UNIQUEIDENTIFIER, ApplicationName NVARCHAR(MAX), ApplicationCode NVARCHAR(MAX));
CREATE TABLE #Screens(ScreenId INT, Code NVARCHAR(MAX), Title NVARCHAR(MAX) NULL, Route NVARCHAR(MAX), ApplicationId UNIQUEIDENTIFIER, ApplicationName NVARCHAR(MAX), ApplicationCode NVARCHAR(MAX));
INSERT #Roles EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SEARCH_ROLES',@Query=N'CHOFER-RUTTO WEB';
INSERT #Screens EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SEARCH_SCREENS',@Query=N'Operadores y Unidades (Operadores) · RUTTO WEB (RUTTO)';
SELECT CONCAT('ROLE_MATCHES|',COUNT(*)) FROM #Roles;
SELECT CONCAT('SCREEN_MATCHES|',COUNT(*)) FROM #Screens;
SELECT CONCAT('SAME_APPLICATION|',CASE WHEN EXISTS(SELECT 1 FROM #Roles r JOIN #Screens s ON s.ApplicationId=r.ApplicationId) THEN '1' ELSE '0' END);
DELETE #Screens;
INSERT #Screens EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SEARCH_SCREENS',@Query=N'Operadores';
SELECT CONCAT('SCREEN_CANDIDATE|',COALESCE(Title,N''),'|',Code,'|',ApplicationName,'|',ApplicationCode) FROM #Screens;
`;

const credential = await readDatabaseCredential('secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
try {
  const child = spawn('sqlcmd.exe', ['-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-r1'], {
    env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stdout.setEncoding('utf8').on('data', value => { stdout += value; });
  child.stderr.setEncoding('utf8').on('data', value => { stderr += value; });
  child.stdin.end(sql);
  const exitCode = await new Promise((resolveExit, reject) => {
    child.once('error', reject);
    child.once('close', resolveExit);
  });
  if (exitCode !== 0) throw new Error(`SQL_READ_FAILED:${stderr.trim().slice(0, 300)}`);
  const lines = stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
  const count = prefix => Number(lines.find(line => line.startsWith(prefix))?.split('|')[1] ?? -1);
  const roleMatches = count('ROLE_MATCHES');
  const screenMatches = count('SCREEN_MATCHES');
  const sameApplication = lines.includes('SAME_APPLICATION|1');
  const screenCandidates = lines.filter(line => line.startsWith('SCREEN_CANDIDATE|')).map(line => line.slice('SCREEN_CANDIDATE|'.length));
  const record = {
    state: roleMatches > 0 && screenMatches > 0 && sameApplication ? 'PASS_FOCAL_DEV' : 'PARTIAL',
    query: 'composite selected role/screen labels from the reported capture',
    roleMatches,
    screenMatches,
    sameApplication,
    screenCandidates,
    effect: 'read-only stored-procedure searches; no save/status/fixture',
    completedAt: new Date().toISOString(),
  };
  await writeFile(resultPath, `${JSON.stringify(record, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify(record)}\n`);
  if (record.state !== 'PASS_FOCAL_DEV') process.exitCode = 1;
} catch {
  process.stderr.write('SPEC014_COMPOSITE_SEARCH_CHECK_FAILED_SANITIZED\n');
  process.exitCode = 1;
} finally {
  credential.password = '';
  credential.userName = '';
  env.SQLCMDPASSWORD = '';
  delete env.SQLCMDPASSWORD;
}
