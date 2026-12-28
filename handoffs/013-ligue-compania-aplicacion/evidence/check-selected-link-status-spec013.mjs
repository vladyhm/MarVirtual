import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const companyId = '777D433E-F36B-1410-89C5-007ABD9C3A9B';
const applicationId = '712F433E-F36B-1410-89C6-007ABD9C3A9B';
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const query = `SET NOCOUNT ON; EXEC MARVIRTUAL.CompanyApplicationLink_v1 @Action='STATUS',@CompanyId='${companyId}',@ApplicationId='${applicationId}';`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-Q',query],
  { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode=1;
} else {
  const lines = String(result.stdout ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const row = lines.find((line) => /^(MISSING|ACTIVE|INACTIVE)\|/.test(line));
  console.log(JSON.stringify({ state:row?.split('|')[0] ?? 'UNPARSEABLE', readOnly:true, exitCode:result.status }));
}
