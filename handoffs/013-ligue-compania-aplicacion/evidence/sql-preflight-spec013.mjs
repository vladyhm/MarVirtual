import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const secretPath = '../../../.secrets/Credenciales.env';
const { password } = await readDatabaseCredential(new URL(secretPath, import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', [
  '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b',
  '-Q', 'SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;'
], { env, encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1024 * 1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state: 'BLOCKED', exitCode: result.status ?? null, error: result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode = 1;
} else {
  const lines = String(result.stdout ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const identity = lines.find((line) => line.includes('MarVirtualDb_Dev') && line.includes('marvirtual_dev'));
  console.log(JSON.stringify({ state: identity ? 'PASS' : 'FAIL', identity: identity ?? 'EXPECTED_IDENTITY_NOT_RETURNED', exitCode: result.status }));
}
