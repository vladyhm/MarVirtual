import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixturePath = resolve(process.argv[2] ?? '');
if (!fixturePath.startsWith(resolve(here, 'fixtures') + '\\')) throw new Error('FIXTURE_PATH_OUT_OF_SCOPE');
const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
if (!['CLAIMED','SETUP_FAILED','READY'].includes(fixture.state) || !guid.test(fixture.companyId) || !guid.test(fixture.applicationId) ||
    (fixture.observedCompanyId && fixture.observedCompanyId.toLowerCase() !== fixture.companyId.toLowerCase()) || (fixture.observedApplicationId && fixture.observedApplicationId.toLowerCase() !== fixture.applicationId.toLowerCase()) ||
    !/^S13C[A-Z0-9]+$/.test(fixture.companyCode) || !/^S13A[A-Z0-9]+$/.test(fixture.applicationCode)) throw new Error('FIXTURE_CORRELATION_INVALID');
const escapeSql = (value) => value.replaceAll("'", "''");
const query = `SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON; SET QUOTED_IDENTIFIER ON; SET NUMERIC_ROUNDABORT OFF;
SET NOCOUNT ON; SET XACT_ABORT ON;
IF NOT EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Id='${fixture.companyId}') AND NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id='${fixture.applicationId}')
BEGIN
  SELECT 'CLEAN|0|0|0';
  RETURN;
END;
BEGIN TRANSACTION;
IF NOT EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Id='${fixture.companyId}' AND Code=N'${escapeSql(fixture.companyCode)}' AND Name=N'${escapeSql(fixture.companyName)}')
   OR NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id='${fixture.applicationId}' AND Code=N'${escapeSql(fixture.applicationCode)}' AND Name=N'${escapeSql(fixture.applicationName)}')
BEGIN
  ;THROW 51902,'SPEC013_FIXTURE_CORRELATION_MISMATCH',1;
END;
DELETE security.CompanyApplications WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}';
DELETE security.GeneralCompanies WHERE Id='${fixture.companyId}' AND Code=N'${escapeSql(fixture.companyCode)}' AND Name=N'${escapeSql(fixture.companyName)}';
IF @@ROWCOUNT<>1 THROW 51903,'SPEC013_COMPANY_CLEANUP_COUNT',1;
DELETE security.Applications WHERE Id='${fixture.applicationId}' AND Code=N'${escapeSql(fixture.applicationCode)}' AND Name=N'${escapeSql(fixture.applicationName)}';
IF @@ROWCOUNT<>1 THROW 51904,'SPEC013_APPLICATION_CLEANUP_COUNT',1;
COMMIT TRANSACTION;
SELECT 'CLEAN|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.GeneralCompanies WHERE Id='${fixture.companyId}')) + '|' +
 CONVERT(varchar(10),(SELECT COUNT(1) FROM security.Applications WHERE Id='${fixture.applicationId}')) + '|' +
 CONVERT(varchar(10),(SELECT COUNT(1) FROM security.CompanyApplications WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}'));`;
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-Q',query],
  { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD;
const line = String(result.stdout ?? '').split(/\r?\n/).map((value) => value.trim()).find((value) => value.startsWith('CLEAN|'));
const counts = line?.split('|').slice(1) ?? [];
const state = !result.error && result.status === 0 && counts.length === 3 && counts.every((value) => value === '0') ? 'CLEAN' : 'CLEANUP_FAILED';
const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
const sqlErrorNumber = output.match(/Msg\s+(\d+),\s+Level\s+\d+/i)?.[1] ?? null;
fixture.cleanup = { state, at:new Date().toISOString(), remainingCompany:counts[0] ?? null, remainingApplication:counts[1] ?? null, remainingPair:counts[2] ?? null };
if (sqlErrorNumber) fixture.cleanup.sqlErrorNumber = sqlErrorNumber;
await writeFile(fixturePath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ state, caseId:fixture.caseId, remainingCompany:counts[0] ?? null, remainingApplication:counts[1] ?? null, remainingPair:counts[2] ?? null, sqlErrorNumber }));
if (state !== 'CLEAN') process.exitCode = 1;
