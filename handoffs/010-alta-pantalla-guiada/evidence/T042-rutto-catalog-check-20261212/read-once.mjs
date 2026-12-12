import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T042-rutto-catalog-check-20261212');
const execFileAsync = promisify(execFile);
const outcome = { task: 'T042 catalog distinction; one read-only query after fresh SQL preflight', observedAt: new Date().toISOString(), preflight: 'NOT_RUN', readStage: 'NOT_RUN', result: 'NOT_RUN', applicationMatches: null, activeScreenCount: null, screens: [], error: null };
let childEnv;

try {
  const pf = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  outcome.preflight = pf.stdout.split(/\r?\n/u).map(s => s.trim()).find(s => s.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (outcome.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');

  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const sql = `SET NOCOUNT ON; WITH A AS (SELECT Id,Name,Code FROM security.Applications WHERE IsActive=1 AND (Name=N'RUTTO WEB' OR Code=N'RUTTO')), C AS (SELECT COUNT_BIG(DISTINCT A.Id) AS AppCount,COUNT_BIG(S.Id) AS ScreenCount FROM A LEFT JOIN security.Screens S ON S.ApplicationId=A.Id AND S.IsActive=1) SELECT CONCAT(N'SUMMARY|',AppCount,N'|',ScreenCount,N'|||') FROM C UNION ALL SELECT CONCAT(N'SCREEN|',COALESCE(S.Code,N''),N'|',COALESCE(S.Title,N''),N'|',COALESCE(S.Route,N''),N'||') FROM A JOIN security.Screens S ON S.ApplicationId=A.Id AND S.IsActive=1;`;
  outcome.readStage = 'SQLCMD_ONE_SELECT';
  const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-s','|','-Q',sql], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  const lines = stdout.split(/\r?\n/u).map(s => s.trim()).filter(Boolean);
  const summaryLine = lines.find(s => s.startsWith('SUMMARY|')) ?? '';
  const summary = summaryLine.slice('SUMMARY|'.length).replace(/\|{3}$/u, '').split('|');
  if (summary.length !== 2 || !/^\d+$/u.test(summary[0]) || !/^\d+$/u.test(summary[1])) throw new Error('SQL_RESULT_NOT_PARSEABLE');
  outcome.applicationMatches = Number(summary[0]);
  outcome.activeScreenCount = Number(summary[1]);
  outcome.screens = lines.filter(s => s.startsWith('SCREEN|')).map(s => {
    const fields = s.slice('SCREEN|'.length).replace(/\|{2}$/u, '').split('|');
    return { code: fields[0] ?? '', title: fields[1] ?? '', route: fields.slice(2).join('|') };
  });
  if (outcome.screens.length !== outcome.activeScreenCount) throw new Error('SCREEN_ROWS_COUNT_MISMATCH');
  outcome.result = 'PASS_READ_ONLY';
} catch (error) {
  outcome.result = 'READ_FAILED';
  outcome.error = /^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'READ_ERROR_UNCLASSIFIED';
} finally {
  if (childEnv) { childEnv.SQLCMDPASSWORD = ''; delete childEnv.SQLCMDPASSWORD; }
  outcome.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, 'result-attempt-02.json'), `${JSON.stringify(outcome, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify(outcome)}\n`);
}
