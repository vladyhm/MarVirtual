import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const evidenceDir = resolve(here, 'fixtures');
const stamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
const token = randomBytes(3).toString('hex').toUpperCase();
const tag = `${stamp}${token}`;
const companyIsActive = process.env.SPEC013_FIXTURE_COMPANY_ACTIVE === '0' ? 0 : 1;
const applicationIsActive = process.env.SPEC013_FIXTURE_APPLICATION_ACTIVE === '0' ? 0 : 1;
const fixture = {
  caseId: 'TP-013-01',
  companyId: randomUUID(), applicationId: randomUUID(),
  companyCode: `S13C${tag}`, applicationCode: `S13A${tag}`,
  companyName: `SPEC013 QA Company ${tag}`, applicationName: `SPEC013 QA Application ${tag}`,
  companyIsActive, applicationIsActive,
};
const path = resolve(evidenceDir, `T015-${tag}.json`);
const escapeSql = (value) => value.replaceAll("'", "''");
const query = `SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON; SET QUOTED_IDENTIFIER ON; SET NUMERIC_ROUNDABORT OFF;
SET NOCOUNT ON; SET XACT_ABORT ON; BEGIN TRANSACTION;
IF EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Code=N'${escapeSql(fixture.companyCode)}' OR FaroCodeKey=N'${escapeSql(fixture.companyCode)}' OR FaroNameKey=N'${escapeSql(fixture.companyName.toLocaleLowerCase())}')
   OR EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'${escapeSql(fixture.applicationCode)}')
BEGIN
  ;THROW 51901,'SPEC013_FIXTURE_COLLISION',1;
END;
INSERT security.GeneralCompanies(Id,Code,Name,IsActive)
VALUES('${fixture.companyId}',N'${escapeSql(fixture.companyCode)}',N'${escapeSql(fixture.companyName)}',${companyIsActive});
INSERT security.Applications(Id,Code,Name,IsActive)
VALUES('${fixture.applicationId}',N'${escapeSql(fixture.applicationCode)}',N'${escapeSql(fixture.applicationName)}',${applicationIsActive});
SELECT 'CREATED|' + CONVERT(varchar(36),c.Id) + '|' + CONVERT(varchar(36),a.Id)
FROM security.GeneralCompanies c CROSS JOIN security.Applications a
WHERE c.Id='${fixture.companyId}' AND a.Id='${fixture.applicationId}';
COMMIT TRANSACTION;`;
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
await mkdir(evidenceDir, { recursive:true });
await writeFile(path, `${JSON.stringify({ ...fixture, state:'CLAIMED', createdAt:new Date().toISOString() }, null, 2)}\n`, { flag:'wx' });
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-Q',query],
  { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD;
const match = String(result.stdout ?? '').split(/\r?\n/).map((line) => line.trim()).find((line) => line.startsWith('CREATED|'));
if (result.error || result.status !== 0 || !match) {
  const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  const sqlErrorNumber = output.match(/Msg\s+(\d+),\s+Level\s+\d+/i)?.[1] ?? null;
  fixture.state = 'SETUP_FAILED'; fixture.setupErrorNumber = sqlErrorNumber;
  await writeFile(path, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ state:'FIXTURE_FAILED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQL_SETUP_FAILED', sqlErrorNumber, fixtureFile:path }));
  process.exitCode = 1;
} else {
  fixture.state = 'READY'; fixture.observedCompanyId = match.split('|')[1]; fixture.observedApplicationId = match.split('|')[2];
  await writeFile(path, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ state:'READY', caseId:fixture.caseId, companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, companyIsActive, applicationIsActive, evidenceFile:path }));
}
