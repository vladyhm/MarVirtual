import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const sqlPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../../specs/013-ligue-compania-aplicacion/database/001_CompanyApplicationLink.sql');
const providerPath = 'D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC013/001_CompanyApplicationLink.sql';
const sql = await readFile(sqlPath, 'utf8');
const providerSql = await readFile(providerPath, 'utf8');
const canonical = (value) => value.replace(/\r\n/g, '\n');
const sha256 = createHash('sha256').update(canonical(sql)).digest('hex');
const providerSha256 = createHash('sha256').update(canonical(providerSql)).digest('hex');
if (sha256 !== providerSha256) {
  console.log(JSON.stringify({ state:'BLOCKED', stage:'SOURCE_HASH', packageSqlSha256:sha256, providerSqlSha256:providerSha256 }));
  process.exit(1);
}
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const run = (args) => {
  const env = { ...process.env, SQLCMDPASSWORD: password };
  const result = spawnSync('sqlcmd.exe', args, { env, encoding:'utf8', windowsHide:true, timeout:60000, maxBuffer:1024*1024 });
  env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
  return result;
};
const preflight = run(['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-Q',
  `SET NOCOUNT ON; SELECT DB_NAME(),USER_NAME(),HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE PROCEDURE'),HAS_PERMS_BY_NAME('MARVIRTUAL','SCHEMA','ALTER'),CASE WHEN SCHEMA_ID('MARVIRTUAL') IS NULL THEN 0 ELSE 1 END;`]);
const identityLine = String(preflight.stdout ?? '').split(/\r?\n/).map((s) => s.trim()).find((s) => s.includes('MarVirtualDb_Dev') && s.includes('marvirtual_dev'));
const identity = identityLine?.split('|').map((s) => s.trim()) ?? [];
if (preflight.error || preflight.status !== 0 || identity.length < 5 || identity[2] !== '1' || identity[3] !== '1' || identity[4] !== '1') {
  console.log(JSON.stringify({ state:'BLOCKED', stage:'PREFLIGHT', identity:identity.slice(0,2), permissions:identity.slice(2), sqlSha256:sha256, exitCode:preflight.status ?? null, error:preflight.error?.code ?? null }));
  process.exitCode=1;
} else {
  const applied = run(['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-i',sqlPath]);
  if (applied.error || applied.status !== 0) {
    const lines = String(applied.stdout ?? '') + '\n' + String(applied.stderr ?? '');
    const sqlErrors = lines.split(/\r?\n/).map((line) => line.trim()).filter((line) => /\bMsg \d+, Level \d+/.test(line) || /^Sqlcmd: Error:/i.test(line));
    console.log(JSON.stringify({ state:'FAILED', stage:'APPLY', identity:identity.slice(0,2), sqlSha256:sha256, exitCode:applied.status ?? null, error:applied.error?.code ?? 'SQLCMD_FAILED', sqlErrors }));
    process.exitCode=1;
  } else {
    const checked = run(['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-Q',
      `SET NOCOUNT ON; SELECT CASE WHEN OBJECT_ID(N'MARVIRTUAL.CompanyApplicationLink_v1',N'P') IS NULL THEN 'MISSING' ELSE 'PRESENT' END;`]);
    const present = String(checked.stdout ?? '').split(/\r?\n/).some((s) => s.trim() === 'PRESENT');
    console.log(JSON.stringify({ state:!checked.error && checked.status === 0 && present ? 'PASS' : 'VERIFY_FAILED', stage:'POSTCHECK', identity:identity.slice(0,2), procedure:present ? 'MARVIRTUAL.CompanyApplicationLink_v1' : 'NOT_CONFIRMED', sqlSha256:sha256, exitCode:checked.status ?? null, error:checked.error?.code ?? null }));
    if (checked.error || checked.status !== 0 || !present) process.exitCode=1;
  }
}
