import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const fixture = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'));
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
if (!guid.test(fixture.companyId) || !guid.test(fixture.applicationId)) throw new Error('FIXTURE_ID_INVALID');
const query = `SET NOCOUNT ON; SELECT 'COUNTS|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.GeneralCompanies WHERE Id='${fixture.companyId}' AND Code=N'${fixture.companyCode}')) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.Applications WHERE Id='${fixture.applicationId}' AND Code=N'${fixture.applicationCode}')) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.CompanyApplications WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}'));`;
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD:password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
const line = String(result.stdout ?? '').split(/\r?\n/).map((v) => v.trim()).find((v) => v.startsWith('COUNTS|'));
const counts = line?.split('|').slice(1) ?? [];
const state = !result.error && result.status === 0 && counts.length === 3 && counts.every((v) => v === '0') ? 'ABSENT' : counts.length === 3 ? 'PRESENT' : 'UNVERIFIED';
console.log(JSON.stringify({ state, companyRows:counts[0] ?? null, applicationRows:counts[1] ?? null, pairRows:counts[2] ?? null, readOnly:true, exitCode:result.status ?? null }));
if (state === 'UNVERIFIED') process.exitCode=1;
